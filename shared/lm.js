/* Shared language model for Opposite City pages. No build step, no library.
   Load with <script src="/shared/lm.js"></script>; everything hangs off `lm`.

   GPT-2 small runs in a worker (/shared/lm-worker.js), from pentimento/'s
   verified engine. One call shape, context in, field out, so a remote engine
   can stand behind the same calls later (loom/BRIEF.md, "The engine contract").

     var e = lm.create();                 // GPT-2 small from Hugging Face
     e.saved().then(bool)                 // is the model already in this browser?
     e.load(onProgress).then(info)        // info: {V, C, L, names, cached}
     e.encode(text).then(ids)
     e.field(ids).then(field)             // the field after the last id
     e.fields(ids, from, onChunk).then(fields)

   A field: {at, top: Int32Array, ps: Float32Array, entropy, taken,
   takenRank, takenP, drawnP, total}. top holds the 512 likeliest ids, best
   first; entropy (bits) and takenRank are over the whole vocabulary.
   Calls run one at a time, in the order made.

   Used by loom/. Checked by scripts/lm-check.py. */
(function(){
'use strict';
var GPT2='https://huggingface.co/openai-community/gpt2/resolve/main/';
var CACHE='pentimento-gpt2-v1';           // shared with pentimento/
var SIZE_MB=548;                           // model.safetensors, fp32

function create(opt){
  opt=opt||{};
  var base=opt.base||GPT2, worker=null, chain=Promise.resolve(), run=0, handler=null, info=null;

  function start(){
    if(worker) return;
    worker=new Worker(opt.worker||'/shared/lm-worker.js');
    worker.onmessage=function(e){ if(handler) handler(e.data); };
    worker.onerror=function(e){ if(handler) handler({type:'error',text:e.message||'the model worker stopped'}); };
  }
  // queue one request; `on` gets every message for it and returns a value to finish
  function ask(msg,on){
    var p=chain.then(function(){
      start();
      return new Promise(function(res,rej){
        var id=++run; msg.run=id;
        handler=function(m){
          if(m.run!==undefined&&m.run!==id&&m.type!=='progress'&&m.type!=='status') return;
          if(m.type==='error'){ handler=null; rej(new Error(m.text)); return; }
          var done=on(m); if(done!==undefined){ handler=null; res(done); }
        };
        worker.postMessage(msg);
      });
    });
    chain=p.catch(function(){});
    return p;
  }

  return {
    base:base, sizeMB:SIZE_MB,
    get info(){ return info; },
    saved:function(){
      if(!self.caches) return Promise.resolve(false);
      return caches.open(CACHE).then(function(c){ return Promise.all([c.match('/bf16-index'),c.match('/bf16-arena')]); })
        .then(function(r){ return !!(r[0]&&r[1]); }).catch(function(){ return false; });
    },
    load:function(onProgress){
      if(info) return Promise.resolve(info);
      return ask({type:'load',base:base,persist:opt.persist!==false},function(m){
        if(m.type==='progress'||m.type==='status'){ if(onProgress) onProgress(m); return; }
        if(m.type==='ready'){ info={V:m.V,C:m.C,L:m.L,names:m.names,cached:m.cached}; return info; }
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

window.lm={create:create, GPT2:GPT2, SIZE_MB:SIZE_MB};
})();
