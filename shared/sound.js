/* One audio engine for the sound pages: the output stage they share.

   Each piece keeps its own synthesis, because that is the piece. What they
   all need at the end of the chain is the same, so it lives here once:

     OCSound.out(ctx)        the bus a piece connects its last node to, in
                             place of ctx.destination. It passes the sound
                             through unchanged; the recorder listens here, so
                             a recording is exactly what was heard.
     OCSound.recorder(opts)  record / hear / to XIMEREMIX / save wav, drawn
                             into the piece's own controls.
     OCSound.toXimeremix(blob, name)
                             hand a sound to XIMEREMIX through this device's
                             storage (never a server), the way the clipper,
                             shellac and idiophone already do.
     OCSound.wav(channels, rate), OCSound.save(blob, filename)

   A recording stays on this device. It is never stored or posted unless the
   visitor saves it or takes it to XIMEREMIX. */
(function(){
  'use strict';
  if (window.OCSound) return;

  const MAX_SECONDS = 180;           // memory on a phone: 3 minutes, as idiophone
  const QUIET = 2e-4;                // below this a sample counts as silence
  const XMX = /-next\//.test(location.pathname) ? '/ximeremix-next/' : '/ximeremix/';
  const buses = new WeakMap();       // context -> its bus
  let lastCtx = null;
  const recorders = [];              // every recorder on the page, for the headless check

  function out(ctx){
    let bus = buses.get(ctx);
    if (!bus){
      bus = ctx.createGain();
      bus.gain.value = 1;
      bus.connect(ctx.destination);
      buses.set(ctx, bus);
    }
    lastCtx = ctx;
    return bus;
  }

  /* ---------- a tap on the bus that hands back what passed through ---------- */
  const WORKLET = `class OCTap extends AudioWorkletProcessor{
    constructor(){super();this.n=0;this.L=new Float32Array(4096);this.R=new Float32Array(4096);
      this.port.onmessage=e=>{if(e.data==='flush')this.flush()}}
    flush(){if(!this.n)return;const L=this.L.slice(0,this.n),R=this.R.slice(0,this.n);
      this.port.postMessage([L,R],[L.buffer,R.buffer]);this.n=0}
    process(ins){const i=ins[0];if(i&&i.length){const l=i[0],r=i[1]||i[0];
      for(let k=0;k<l.length;k++){this.L[this.n]=l[k];this.R[this.n]=r[k];if(++this.n===4096)this.flush()}}
      return true}}
  registerProcessor('oc-tap',OCTap);`;
  const worklets = new WeakMap();    // context -> Promise of module load

  async function tap(ctx, onChunk){
    const bus = out(ctx);
    const sink = ctx.createGain(); sink.gain.value = 0;
    let node;
    if (ctx.audioWorklet && window.AudioWorkletNode){
      try{
        if (!worklets.has(ctx)){
          const url = URL.createObjectURL(new Blob([WORKLET], {type:'text/javascript'}));
          worklets.set(ctx, ctx.audioWorklet.addModule(url));
        }
        await worklets.get(ctx);
        node = new AudioWorkletNode(ctx, 'oc-tap', {numberOfInputs:1, numberOfOutputs:1,
          outputChannelCount:[1], channelCount:2, channelCountMode:'explicit', channelInterpretation:'speakers'});
        node.port.onmessage = e => onChunk(e.data[0], e.data[1]);
      }catch(e){ node = null; }
    }
    if (!node){                      // older browsers: the same tap, on the main thread
      node = ctx.createScriptProcessor(4096, 2, 1);
      node.channelCount = 2; node.channelCountMode = 'explicit';
      node.onaudioprocess = e => {
        const b = e.inputBuffer;
        onChunk(new Float32Array(b.getChannelData(0)), new Float32Array(b.getChannelData(b.numberOfChannels > 1 ? 1 : 0)));
      };
    }
    bus.connect(node); node.connect(sink); sink.connect(ctx.destination);
    return {
      flush(){ if (node.port) node.port.postMessage('flush'); },
      stop(){
        try{ bus.disconnect(node); }catch(e){}
        if (node.port) node.port.onmessage = null; else node.onaudioprocess = null;
        node.disconnect(); sink.disconnect();
      }
    };
  }

  /* ---------- files ---------- */
  function wav(chs, sr){
    const n = chs[0].length, nc = chs.length, bytes = 44 + n*nc*2, v = new DataView(new ArrayBuffer(bytes));
    const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o+i, s.charCodeAt(i)); };
    w(0,'RIFF'); v.setUint32(4, bytes-8, true); w(8,'WAVE'); w(12,'fmt '); v.setUint32(16,16,true); v.setUint16(20,1,true);
    v.setUint16(22,nc,true); v.setUint32(24,sr,true); v.setUint32(28,sr*nc*2,true); v.setUint16(32,nc*2,true); v.setUint16(34,16,true);
    w(36,'data'); v.setUint32(40, n*nc*2, true);
    let o = 44;
    for (let i = 0; i < n; i++) for (let c = 0; c < nc; c++){
      const x = chs[c][i], s = x > 1 ? 1 : x < -1 ? -1 : x;
      v.setInt16(o, s < 0 ? s*0x8000 : s*0x7fff, true); o += 2;
    }
    return new Blob([v], {type:'audio/wav'});
  }
  function save(blob, name){
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 2000);
  }

  /* ---------- the hand-off XIMEREMIX already reads: ?clip=key in IndexedDB "ximeremix" ---------- */
  function clipDB(){
    return new Promise((ok, no) => {
      const r = indexedDB.open('ximeremix', 1);
      r.onupgradeneeded = () => r.result.createObjectStore('clips');
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
    });
  }
  /* Call straight from a tap, so the new tab is not taken for a pop-up.
     blob may be a promise of one, for a sound that is still being cut. */
  async function toXimeremix(blob, name){
    const win = window.open('about:blank', '_blank');
    try{
      blob = await blob;
      const db = await clipDB(), key = Date.now().toString(36);
      await new Promise((ok, no) => {
        const st = db.transaction('clips', 'readwrite').objectStore('clips');
        st.put({wav:blob, name:name || 'take'}, key);
        const k = st.getAllKeys(); k.onsuccess = () => { k.result.sort().slice(0, -12).forEach(x => st.delete(x)); };
        st.transaction.oncomplete = ok; st.transaction.onerror = () => no(st.transaction.error);
      });
      const url = XMX + '?clip=' + key;
      if (win) win.location = url; else location.href = url;
      return true;
    }catch(e){
      if (win) win.close();
      throw e;
    }
  }

  /* ---------- the recorder a piece draws into its controls ---------- */
  let styled = false;
  function style(){
    if (styled) return; styled = true;
    const s = document.createElement('style'); s.id = 'oc-sound';
    /* First in the head and inside :where(), so the piece's own button
       rules come after and win: the recorder takes the piece's look, and
       these are only the floor. */
    s.textContent = `
:where(.oc-rec){display:flex;flex-wrap:wrap;align-items:center;gap:.5em}
:where(.oc-rec) button{font:inherit;color:var(--oc-ink,#fff);background:transparent;border:1px solid currentColor;border-radius:0;padding:.3em .65em;cursor:pointer;touch-action:manipulation}
:where(.oc-rec) button[aria-pressed="true"]{background:var(--oc-ink,#fff);color:var(--oc-ground,#000)}
:where(.oc-rec) .oc-say{color:var(--oc-ink,#fff)}
.oc-rec [hidden]{display:none!important}`;
    document.head.insertBefore(s, document.head.firstChild);
  }
  const clock = s => Math.floor(s/60) + ':' + String(Math.floor(s%60)).padStart(2, '0');
  const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'take';

  /* opts: into     element or selector the controls go in
           name     the piece's name, or a function giving the take's name
           start    the piece's own audio start; must leave a context on OCSound.out
           cls      class for the buttons, so they take the piece's look
           words    {record, stop, again, hear, xmx, wav} to change a label */
  function recorder(opts){
    style();
    const box = typeof opts.into === 'string' ? document.querySelector(opts.into) : opts.into;
    if (!box) return null;
    box.classList.add('oc-rec');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'record what you hear');
    const W = Object.assign({record:'record what you hear', stop:'stop recording', again:'record again',
      hear:'hear', xmx:'to XIMEREMIX', wav:'save wav'}, opts.words || {});
    const mk = (k, label) => {
      const b = document.createElement('button'); b.type = 'button';
      if (opts.cls) b.className = opts.cls;
      b.dataset.oc = k; b.textContent = label; box.appendChild(b); return b;
    };
    const bRec = mk('rec', W.record), bHear = mk('hear', W.hear), bX = mk('xmx', W.xmx), bW = mk('wav', W.wav);
    bRec.setAttribute('aria-pressed', 'false'); bHear.setAttribute('aria-pressed', 'false');
    const say = document.createElement('span'); say.className = 'oc-say'; say.setAttribute('aria-live', 'polite');
    box.appendChild(say);

    let rec = null, take = null, play = null, tick = 0;
    const on = (b, yes) => {
      b.setAttribute('aria-pressed', yes ? 'true' : 'false');
      b.classList.toggle('on', yes); b.dataset.on = yes ? '1' : '0';
    };
    function paint(){
      const has = !!take && !rec;
      bHear.hidden = bX.hidden = bW.hidden = !has;
      if (rec){ bRec.textContent = W.stop + ' ' + clock(rec.n / rec.sr); on(bRec, true); }
      else { bRec.textContent = take ? W.again : W.record; on(bRec, false); }
      if (take){
        const len = clock(take.L.length / take.sr);
        bHear.textContent = play ? W.hear + ' ' + clock(Math.min(take.L.length / take.sr, play.ctx.currentTime - play.t0)) + ' of ' + len
                                 : W.hear + ' ' + len;
        on(bHear, !!play);
      }
    }
    const tell = t => { say.textContent = t || ''; };

    async function begin(){
      if (opts.start) await opts.start();
      const ctx = lastCtx;
      if (!ctx){ tell('The sound has not started yet. Play something, then record.'); return; }
      if (ctx.state === 'suspended') try{ await ctx.resume(); }catch(e){}
      stopHear();
      const r = rec = {ctx, sr:ctx.sampleRate, L:[], R:[], n:0, t:null, dead:false};
      paint(); tell('');
      try{
        r.t = await tap(ctx, (l, rr) => {
          if (r.dead) return;
          r.L.push(l); r.R.push(rr); r.n += l.length;
          if (rec === r && r.n >= r.sr * MAX_SECONDS){ end(); tell('It stops at ' + clock(MAX_SECONDS) + '.'); }
        });
      }catch(e){ rec = null; paint(); tell('This browser could not record: ' + (e.message || e)); return; }
      if (rec !== r){ r.dead = true; r.t.stop(); return; }
      tick = setInterval(paint, 250);
    }
    function end(){
      const r = rec; if (!r) return;
      rec = null; clearInterval(tick);
      if (r.t){ r.t.flush(); }
      // the last chunk arrives a moment after the flush
      setTimeout(() => {
        r.dead = true;
        if (r.t) r.t.stop();
        const n = r.n, L = new Float32Array(n), R = new Float32Array(n);
        let o = 0; for (let i = 0; i < r.L.length; i++){ L.set(r.L[i], o); R.set(r.R[i], o); o += r.L[i].length; }
        let a = 0, b = n;
        while (a < b && Math.abs(L[a]) < QUIET && Math.abs(R[a]) < QUIET) a++;
        while (b > a && Math.abs(L[b-1]) < QUIET && Math.abs(R[b-1]) < QUIET) b--;
        if (b - a < r.sr * 0.05){
          tell(take ? 'Nothing was heard. The last recording is still here.' : 'Nothing was heard.');
          paint(); return;
        }
        a = Math.max(0, a - Math.floor(r.sr * 0.02)); b = Math.min(n, b + Math.floor(r.sr * 0.05));
        const nm = typeof opts.name === 'function' ? opts.name() : opts.name;
        take = {L:L.slice(a, b), R:R.slice(a, b), sr:r.sr, ctx:r.ctx, name:slug(nm)};
        tell(clock(take.L.length / take.sr) + ' recorded. It stays on this device.');
        paint();
      }, 120);
      paint();
    }
    function stopHear(){
      if (!play) return;
      const p = play; play = null;
      try{ p.src.onended = null; p.src.stop(); }catch(e){}
      clearInterval(p.tick); paint();
    }
    bRec.onclick = () => { rec ? end() : begin(); };
    bHear.onclick = () => {
      if (!take) return;
      if (play){ stopHear(); return; }
      const ctx = take.ctx; if (ctx.state === 'suspended') ctx.resume();
      const b = ctx.createBuffer(2, take.L.length, take.sr);
      b.getChannelData(0).set(take.L); b.getChannelData(1).set(take.R);
      const s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination);  // straight out, so it is not recorded again
      const p = play = {src:s, ctx, t0:ctx.currentTime, tick:setInterval(paint, 250)};
      s.onended = () => { if (play === p){ play = null; clearInterval(p.tick); paint(); } };
      s.start(); paint();
    };
    bW.onclick = () => { if (take) save(wav([take.L, take.R], take.sr), take.name + '.wav'); };
    bX.onclick = () => {
      if (!take) return;
      tell('');
      toXimeremix(wav([take.L, take.R], take.sr), take.name)
        .catch(e => tell('Could not hand it over: ' + (e.message || e)));
    };
    paint();
    const handle = {get recording(){ return !!rec; }, get take(){ return take; }, stop:end};
    recorders.push(handle);
    return handle;
  }

  window.OCSound = {out, recorder, recorders, toXimeremix, wav, save, tap};
})();
