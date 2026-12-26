/* The one language model for Opposite City pages. No build step, no library.
   Load with <script src="/shared/lm.js"></script>; everything hangs off `lm`.

   Every model runs in one worker (/shared/lm-worker.js), from pentimento/'s
   verified GPT-2 engine. One call shape, context in, field out, so another
   model, or a remote engine, can stand behind the same calls.

     var e = lm.create();                 // GPT-2 small, as before
     var e = lm.create({model:'gpt2-medium'});
     e.model                              // the chosen entry of lm.MODELS
     e.saved().then(bool)                 // is the model already in this browser?
     e.load(onProgress).then(info)        // info: {V, C, L, names, cached, lens, bos}
     e.encode(text).then(ids)
     e.field(ids).then(field)             // the field after the last id
     e.fields(ids, from, onChunk).then(fields)

   A field: {at, top: Int32Array, ps: Float32Array, entropy, taken,
   takenRank, takenP, drawnP, total}. top holds the 512 likeliest ids, best
   first; entropy (bits) and takenRank are over the whole vocabulary.
   Calls run one at a time, in the order made.

   The models (lm.MODELS). `native` runs our own GPT-2 pass and can show the
   layers (the logit lens, pentimento/); `tjs` runs a newer small model
   through transformers.js, on WebGPU where the browser has it and wasm where
   it does not, and gives fields only. `mb` is the download; `memMB` what
   the tab holds (bf16 weights and a full key/value cache).
   Keep anything meant for the Mac mini (8 GB) at 3B parameters or less,
   compressed.

   A remote engine: lm.create({remote:'https://…'}) posts the worker's own
   messages as JSON and expects back what the worker would send. Nothing
   serves that yet; the hook is here so pages need not change.

   Used by loom/, shed/ and pentimento/. Checked by scripts/lm-check.py. */
(function(){
'use strict';
var HF='https://huggingface.co/';
var MODELS={
  'gpt2':        {label:'GPT-2 small',  params:'124M', kind:'native', base:HF+'openai-community/gpt2/resolve/main/',        cache:'pentimento-gpt2-v1',   nHead:12, mb:548,  layers:12, memMB:330},
  'gpt2-medium': {label:'GPT-2 medium', params:'355M', kind:'native', base:HF+'openai-community/gpt2-medium/resolve/main/', cache:'oc-lm-gpt2-medium-v1', nHead:16, mb:1520, layers:24, memMB:920},
  'gpt2-large':  {label:'GPT-2 large',  params:'774M', kind:'native', base:HF+'openai-community/gpt2-large/resolve/main/',  cache:'oc-lm-gpt2-large-v1',  nHead:20, mb:3250, layers:36, memMB:1930},
  'distilgpt2':  {label:'DistilGPT-2',  params:'82M',  kind:'tjs', repo:'Xenova/distilgpt2', mb:50, C:1024, device:'wasm',
                  dtypes:{webgpu:['q8'], wasm:['q8']}},
  'smollm2-360m':{label:'SmolLM2 360M', params:'360M', kind:'tjs', repo:'HuggingFaceTB/SmolLM2-360M-Instruct', mb:260, C:2048,
                  dtypes:{webgpu:['q4f16','fp16','q4'], wasm:['q4','q8']}},
  'qwen2.5-0.5b':{label:'Qwen2.5 0.5B', params:'494M', kind:'tjs', repo:'onnx-community/Qwen2.5-0.5B-Instruct', mb:480, C:4096,
                  dtypes:{webgpu:['q4f16','fp16','q4'], wasm:['q4','q8']}}
};
var ORDER=['distilgpt2','gpt2','gpt2-medium','gpt2-large','smollm2-360m','qwen2.5-0.5b'];
var GPT2=MODELS.gpt2.base, SIZE_MB=MODELS.gpt2.mb;

// The model a page opens with: ?model= on the address, then the one the
// visitor picked last on any page, then the page's own default. `allow`
// limits it to the models a page can use (pentimento needs the layers).
function pick(fallback,allow){
  var ok=function(id){ return MODELS[id]&&(!allow||allow(MODELS[id])); };
  var q=null; try{ q=new URLSearchParams(location.search).get('model'); }catch(e){}
  var s=null; try{ s=localStorage.getItem('oc-lm-model'); }catch(e){}
  if(ok(q)) return q; if(ok(s)) return s;
  return ok(fallback)?fallback:'gpt2';
}
function remember(id){ try{ localStorage.setItem('oc-lm-model',id); }catch(e){} }

function create(opt){
  opt=opt||{};
  var id=MODELS[opt.model]?opt.model:'gpt2', M=MODELS[id];
  var base=opt.base||M.base, worker=null, chain=Promise.resolve(), run=0, handler=null, info=null;

  function start(){
    if(worker) return;
    worker=new Worker(opt.worker||'/shared/lm-worker.js');
    worker.onmessage=function(e){ if(handler) handler(e.data); };
    worker.onerror=function(e){ if(handler) handler({type:'error',text:e.message||'the model worker stopped'}); };
  }
  // queue one request; `on` gets every message for it and returns a value to finish
  function ask(msg,on){
    var p=chain.then(function(){
      if(opt.remote) return remote(msg,on);
      start();
      return new Promise(function(res,rej){
        var n=++run; msg.run=n;
        handler=function(m){
          if(m.run!==undefined&&m.run!==n&&m.type!=='progress'&&m.type!=='status') return;
          if(m.type==='error'){ handler=null; rej(new Error(m.text)); return; }
          var done=on(m); if(done!==undefined){ handler=null; res(done); }
        };
        worker.postMessage(msg);
      });
    });
    chain=p.catch(function(){});
    return p;
  }
  // the same messages, answered over the network
  function remote(msg,on){
    return fetch(opt.remote,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(msg)})
      .then(function(r){ if(!r.ok) throw new Error('the remote engine answered '+r.status); return r.json(); })
      .then(function(list){
        var out; (Array.isArray(list)?list:[list]).forEach(function(m){
          if(out!==undefined) return;
          if(m.type==='error') throw new Error(m.text);
          out=on(m);
        });
        return out;
      });
  }

  return {
    id:id, model:M, base:base, sizeMB:M.mb,
    get info(){ return info; },
    saved:function(){
      if(!self.caches||M.kind!=='native') return Promise.resolve(false);
      return caches.open(M.cache).then(function(c){ return Promise.all([c.match('/bf16-index'),c.match('/bf16-arena')]); })
        .then(function(r){ return !!(r[0]&&r[1]); }).catch(function(){ return false; });
    },
    load:function(onProgress){
      if(info) return Promise.resolve(info);
      var msg=M.kind==='tjs'
        ? {type:'load',kind:'tjs',repo:M.repo,dtypes:M.dtypes,C:M.C,device:opt.device||M.device}
        : {type:'load',kind:'native',base:base,cache:M.cache,nHead:M.nHead,persist:opt.persist!==false,map:!!opt.map};
      return ask(msg,function(m){
        if(m.type==='progress'||m.type==='status'){ if(onProgress) onProgress(m); return; }
        if(m.type==='ready'){ info={V:m.V,C:m.C,L:m.L,cfg:m.cfg,map:m.map,names:m.names,cached:m.cached,lens:m.lens,device:m.device,dtype:m.dtype,bos:m.bos}; return info; }
      });
    },
    encode:function(text){ return ask({type:'encode',text:String(text)},function(m){ if(m.type==='ids') return m.ids; }); },
    field:function(ids){ return ask({type:'field',ids:ids.slice()},function(m){ if(m.type==='field') return m.field; }); },
    fields:function(ids,from,onChunk){
      var all=[];
      return ask({type:'fields',ids:ids.slice(),from:from||0,chunk:opt.chunk||8},function(m){
        if(m.type!=='fields') return;
        all.push.apply(all,m.fields); if(onChunk) onChunk(m.fields,m.upto,m.of,m.ms);
        if(m.upto>=m.of) return all;
      });
    }
  };
}

window.lm={create:create, MODELS:MODELS, ORDER:ORDER, pick:pick, remember:remember, GPT2:GPT2, SIZE_MB:SIZE_MB};
})();
