/* ASH: the page's working parts, shared by /ash/ and /norvid/.
   <body data-open> is the phrase it opens on; data-whole runs that phrase as one. */
'use strict';
const $=q=>document.querySelector(q),A=ASH,G=A.G;
const HUE=['#000','#ff6b6b','#ffd84a','#4fe08c','#5bb8ff','#d79bff','#ff9f45','#5ff2ea','#ff92d0','#fff'];
const cv=$('#field'),cx=cv.getContext('2d');
let SH=[],ID={},SIGS=[],SIG=new Map(),W2=new Map(),RANK=new Map(),FONT={};

/* ---- letters to cells ---- */
async function needFont(s){const bl=new Set();for(const ch of s){const c=ch.codePointAt(0);if(c<65536)bl.add(c>>10)}
  await Promise.all([...bl].filter(b=>!(b in FONT)).map(async b=>{
    try{const r=await fetch('/ash/font/'+b.toString(16).padStart(2,'0')+'.bin');FONT[b]=r.ok?new Uint8Array(await r.arrayBuffer()):null}catch(e){}}))}
/* a phrase longer than 16 letters breaks between words, one font height (16 cells) per line, the same on every screen */
function wrap(s){const L=[''];for(const w of s.split(' ')){const l=L[L.length-1];if(l&&[...l].length+1+[...w].length>16)L.push(w);else L[L.length-1]=l?l+' '+w:w}return L}
function cells(s){const o=[];let n=0,wide=0;
  wrap(s).forEach((l,row)=>{let x0=0;
    if(/[\u0590-\u08ff]/.test(l))l=[...l].reverse().join(''); /* right-to-left scripts, letters unjoined */
    for(const ch of l){const c=ch.codePointAt(0);if(c===32){x0+=8;continue}
      const F=c<65536&&FONT[c>>10];if(!F)continue;const p=(c&1023)*33,wd=F[p];if(!wd)continue;
      if(x0+wd>640)break;
      for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(F[p+1+y*2+(x>>3)]>>(7-(x&7))&1)o.push([x+x0,y+row*16,n%8+1]);
      x0+=wd;n++}
    wide=Math.max(wide,x0)});
  return {c:o,w:wide}}

/* ---- names ---- */
const NUM=['no','a','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const plural=n=>{const m=n.match(/^(\S+)( with .*| on .*| siamese .*)$/);if(m)return plural(m[1])+m[2];
  return n.replace(/loaf$/,'loaves').replace(/bakery$/,'bakeries').replace(/(?<!loaves|bakeries)$/,'s')};
const say=(id,k)=>{const n=(ID[id]||{name:'shape with no name'}).name;return (k===1?(/^[aeiou]/.test(n)?'an':'a'):k<13?NUM[k]:k)+' '+(k===1?n:plural(n))};
const list=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const parts=ash=>Object.entries(ash).sort((a,b)=>b[1]-a[1]||(ID[a[0]]?.n??99)-(ID[b[0]]?.n??99));
const flies=id=>ID[id]?.kind==='flies';
const q=s=>'\u201c'+s+'\u201d';
function sentence(w,ash){const P=parts(ash),st=P.filter(p=>!flies(p[0])),fl=P.filter(p=>flies(p[0]));
  let s=q(w)+' leaves '+(st.length?list(st.map(p=>say(...p))):'nothing')+'.';
  if(fl.length){const f=list(fl.map(p=>say(...p)));s+=' '+f[0].toUpperCase()+f.slice(1)+(fl.length===1&&fl[0][1]===1?' flies':' fly')+' away.'}
  return s}
function pic(id,s=5){const d=ID[id];if(!d)return '';const p=A.pts(d.pic),w=Math.max(...p.map(a=>a[0]))+1,h=Math.max(...p.map(a=>a[1]))+1;
  return `<svg width="${w*s}" height="${h*s}" viewBox="0 0 ${w*s} ${h*s}" aria-hidden="true">${p.map(([x,y])=>`<rect x="${x*s}" y="${y*s}" width="${s-.7}" height="${s-.7}"/>`).join('')}</svg>`}
const strip=ash=>{const P=parts(ash);return `<span class="s">${P.length?P.map(([id,k])=>`<span title="${ID[id]?.name||''}">${pic(id)}${k>1?k:''}</span>`).join(''):'nothing'}</span>`};

/* ---- readings ---- */
const cache=new Map();
const toSig=ash=>Object.entries(ash).map(([id,k])=>[ID[id]?ID[id].n:SH.length,k]).sort((a,b)=>a[0]-b[0]).map(p=>p.join('.')).join(' ');
const toAsh=v=>Object.fromEntries(v.map(([n,k])=>[SH[n].id,k]));
function ashOf(w){
  if(W2.has(w))return toAsh(SIGS[W2.get(w)].v);
  if(!cache.has(w)){const at=hush();const {c,w:wd}=cells(w);cache.set(w,A.run(c,wd,false).ash);wake(at)}
  return cache.get(w)}

/* ---- the field ---- */
let R=null,P=null,cur='',idx=0,playing=true,speed=.25,acc=0,held=0,last=0,V=null,words=[],text='',whole=false,W=0,H=0;
const hush=()=>{const t=P?P.t:0;if(P)P.close();return t},wake=t=>{if(P)P.open(t)};
function size(){const r=cv.getBoundingClientRect(),d=Math.min(devicePixelRatio||1,3);W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);if(R)V=fit(target(P.t));draw()}
function fit(b){const pad=3,w=b[2]-b[0]+1+pad*2,h=b[3]-b[1]+1+pad*2,s=Math.min(W/w,H/h,40);return {x:(b[0]+b[2]+1)/2,y:(b[1]+b[3]+1)/2,s}}
function target(t){const B=R.boxes;return B[Math.min(B.length-1,Math.ceil((t+20)/16))]||[G/2-8,504,G/2+8,520]}
function show(w,i){cur=w;idx=i;hush();P=null;const {c,w:wd}=cells(w);
  R=c.length?A.run(c,wd,true):null;held=0;acc=0;
  if(R){P=A.player(R);P.open(0);V=fit(R.boxes[0]);cache.set(w,R.ash)}
  paintLine();paintKin();draw()}
function draw(){cx.fillStyle='#000';cx.fillRect(0,0,W,H);
  if(!R||!P){$('#gen').textContent='';return}
  const s=V.s,ox=W/2-V.x*s,oy=H/2-V.y*s,g=s>5?1:s>3?.6:0,by=[[],[],[],[],[],[],[],[],[],[]];
  for(const i of P.L)by[P.col[i]].push(i);
  for(let k=1;k<10;k++){if(!by[k].length)continue;cx.fillStyle=HUE[k];
    for(const i of by[k])cx.fillRect(ox+(i%G)*s,oy+((i/G)|0)*s,Math.max(1,s-g),Math.max(1,s-g))}
  $('#gen').textContent=P.t<R.still?(W<500?'gen ':'generation ')+P.t+' of '+R.still:'still after '+R.still}
function frame(now){const dt=Math.min(.1,(now-last)/1000);last=now;
  if(R&&P&&!document.hidden){let moved=false;
    if(playing&&!drag){const done=P.t>=R.still,rate=(done?5:Math.max(14,Math.min(R.still/8,14+P.t*.35))) /* starts slow whatever the length, gathers pace on long runs */*(done?1:speed);
      acc+=dt*(P.t===0&&held<.9?0:rate);if(P.t===0&&held<.9)held+=dt;
      let n=0;while(acc>=1&&n<60){P.step();acc-=1;n++;moved=true;if(!done&&P.t>=R.still){acc=0;held=1;break}}
      if(done){held+=dt;if(held>4)next()}}
    if(R){const b=fit(target(P.t));if(b.s<V.s-1e-4||Math.abs(b.x-V.x)+Math.abs(b.y-V.y)>.02){const k=1-Math.exp(-dt*3.2);V.s+=(b.s-V.s)*k;V.x+=(b.x-V.x)*k;V.y+=(b.y-V.y)*k;moved=true}}
    if(moved)draw()}
  requestAnimationFrame(frame)}
function next(){if(!whole&&idx>=0&&words.length>1){const n=(idx+1)%words.length;show(words[n],n)}
  else{P.close();P.open(0);V=fit(R.boxes[0]);held=0;acc=0;draw()}}

/* drag across the field to move through time; tap to pause */
let drag=null;
cv.addEventListener('pointerdown',e=>{if(!R)return;drag={x:e.clientX,t:Math.min(P.t,R.still),far:false};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!drag||!R)return;const d=e.clientX-drag.x;if(Math.abs(d)>6)drag.far=true;
  if(drag.far){const t=Math.max(0,Math.min(R.still,Math.round(drag.t+d/(W*.8)*Math.max(R.still,8))));if(t!==P.t){P.open(t);V=fit(target(t));held=t?1:0;draw()}}});
cv.addEventListener('pointerup',()=>{if(drag&&!drag.far)toggle();drag=null});
cv.addEventListener('pointercancel',()=>drag=null);
function toggle(){playing=!playing;$('#play').textContent=playing?'pause':'play'}
$('#play').onclick=toggle;
const SP=[.25,.5,1,2,4];$('#speed').onclick=()=>{speed=SP[(SP.indexOf(speed)+1)%SP.length];$('#speed').textContent='speed '+({.25:'\u00bc',.5:'\u00bd'}[speed]||speed)+'\u00d7'};
let auto=false; /* an opening phrase can run as one; typing goes back to word by word */
function setWhole(v){whole=v;$('#mode').setAttribute('aria-pressed',v)}
$('#mode').onclick=()=>{auto=false;setWhole(!whole);begin()};

/* ---- the line and its reading ---- */
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* how many other words leave exactly the same */
function kinCount(w){if(!SIGS.length||!cells(w).c.length)return '';const i=SIG.get(toSig(ashOf(w))),n=i===undefined?0:SIGS[i].w.filter(x=>x!==w).length;
  return `<span class="k">${n?n+(n===1?' match':' matches'):'no match'}</span>`}
function paintLine(){const L=$('#line');
  L.innerHTML=whole?'':words.map((w,i)=>`<button class="w" data-i="${i}" aria-pressed="${i===idx}"><b>${esc(w)}</b>${strip(ashOf(w))}${kinCount(w)}</button>`).join('');
  $('#say').textContent=R?sentence(cur,R.ash):cur?'Unifont has no drawing for '+q(cur)+'.':''}
$('#line').onclick=e=>{const b=e.target.closest('.w');if(b){const i=+b.dataset.i;show(words[i],i)}};
function near(ash){const v=new Map(Object.entries(ash).map(([id,k])=>[ID[id]?ID[id].n:-1,k]));let tot=0;for(const k of v.values())tot+=k;
  let best=1e9,out=[];
  SIGS.forEach((s,i)=>{let d=0,seen=0;for(const [n,k] of s.v){const h=v.get(n)||0;d+=Math.abs(h-k);seen+=h}d+=tot-seen;
    if(d>0&&d<best){best=d;out=[i]}else if(d===best)out.push(i)});
  return {d:best,i:out}}
const wordBtns=(a,n)=>`<div class="words">${a.slice(0,n).map(w=>`<button class="w" data-w="${esc(w)}">${esc(w)}</button>`).join('')}</div>${a.length>n?`<button class="more">all ${a.length}</button>`:''}`;
function paintKin(){const K=$('#kin');if(!R||!SIGS.length){K.innerHTML='';return}
  const i=SIG.get(toSig(R.ash)),same=(i===undefined?[]:SIGS[i].w).filter(w=>w!==cur);let h='',a=same;
  if(same.length)h=`<h2>${same.length===1?'One word leaves':'Words that leave'} the same</h2>`;
  else{const n=near(R.ash);a=n.i.flatMap(j=>SIGS[j].w).filter(w=>w!==cur).sort((x,y)=>RANK.get(x)-RANK.get(y));
    h=`<h2>No other word leaves the same</h2><p>Closest, ${n.d<13?(n.d===1?'one shape':NUM[n.d]+' shapes'):n.d+' shapes'} apart:</p>`}
  const p=whole||idx<0?'':`<p>Tap one to put it in place of ${esc(q(cur))}.</p>`;
  const draw=n=>{K.innerHTML=h+p+wordBtns(a,n);const m=K.querySelector('.more');if(m)m.onclick=()=>draw(1e9)};draw(24)}
$('#kin').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const w=b.dataset.w;
  if(whole||idx<0)return show(w,-1);
  words[idx]=w;text=words.join(' ');$('#text').value=text;keep();show(w,idx)};

/* ---- shapes to words ---- */
const pick=new Set();let allShapes=false;
function paintShapes(){const S=SH.filter(s=>s.words).sort((a,b)=>b.words-a.words),show=allShapes?S:S.slice(0,14);
  $('#shapes').innerHTML=show.map(s=>`<button data-s="${s.id}" aria-pressed="${pick.has(s.id)}">${pic(s.id)}${s.name}</button>`).join('')+(allShapes?'':`<button data-all>all ${S.length} shapes</button>`)}
$('#shapes').onclick=e=>{const b=e.target.closest('button');if(!b)return;if('all' in b.dataset){allShapes=true;return paintShapes()}
  const s=b.dataset.s;pick.has(s)?pick.delete(s):pick.add(s);paintShapes();find()};
function find(){const F=$('#found');if(!pick.size){F.innerHTML='';return}
  const want=[...pick].map(s=>ID[s].n),names=list([...pick].map(s=>plural(ID[s].name)));
  const has=SIGS.filter(s=>want.every(n=>s.v.some(p=>p[0]===n))),only=has.filter(s=>s.v.length===want.length);
  const tot=s=>s.v.reduce((a,p)=>a+p[1],0),use=(only.length?only:has).sort((a,b)=>tot(a)-tot(b));
  const a=use.flatMap(s=>s.w);
  const h=`<p style="margin-top:14px">${!a.length?'No word here leaves '+names+' together.':(only.length?(a.length===1?'One word leaves':a.length+' words leave')+' only '+names:'Nothing leaves only '+names+'. '+(a.length===1?'One word leaves':a.length+' words leave')+' them with other shapes')+', fewest shapes first. Tap one to add it to the line.'}</p>`;
  const draw=n=>{F.innerHTML=h+wordBtns(a,n);const m=F.querySelector('.more');if(m)m.onclick=()=>draw(1500)};draw(40)}
$('#found').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;text=(text.trim()+' '+b.dataset.w).trim();$('#text').value=text;keep();begin(words.length)};

/* ---- the text ---- */
function keep(){history.replaceState(null,'','#'+encodeURIComponent(text))}
async function begin(at=0){const t=text.normalize('NFC').trim().replace(/\s+/g,' ');await needFont(t+' ');if(t!==text.normalize('NFC').trim().replace(/\s+/g,' '))return;
  words=t?t.split(' '):[];
  if(!t){hush();P=R=null;cur='';$('#line').innerHTML='';$('#kin').innerHTML='';$('#say').textContent='';return draw()}
  if(whole)show(t.slice(0,80),0);else{at=Math.min(at,words.length-1);show(words[at],at)}}
let tm;$('#text').addEventListener('input',e=>{const old=words;text=e.target.value;if(auto){auto=false;setWhole(false)}clearTimeout(tm);tm=setTimeout(()=>{keep();const w=text.trim().split(/\s+/);let i=0;while(i<w.length-1&&w[i]===old[i])i++;begin(i)},350)});
$('#text').addEventListener('keydown',e=>{if(e.key==='Enter')e.target.blur()});
addEventListener('hashchange',()=>{read();begin()});
function read(){try{text=decodeURIComponent(location.hash.slice(1)).slice(0,400)}catch(e){text=''}if(!text){text=document.body.dataset.open;if('whole' in document.body.dataset)setWhole(auto=true)}$('#text').value=text}

(async()=>{
  SH=await (await fetch('/ash/shapes.json')).json();SH.forEach((s,n)=>{s.n=n;s.words=0;ID[s.id]=s});A.setShapes(SH);
  read();await needFont('a');new ResizeObserver(size).observe(cv);size();await begin();requestAnimationFrame(t=>{last=t;frame(t)});
  $('#letters').innerHTML=[...'abcdefghijklmnopqrstuvwxyz'].map(c=>`<button class="w" data-c="${c}"><b>${c}</b>${strip(ashOf(c))}</button>`).join('');
  $('#letters').onclick=e=>{const b=e.target.closest('[data-c]');if(b)show(b.dataset.c,-1)};
  const T=(await (await fetch('/ash/words.txt')).text()).trim().split('\n');let n=0;
  T.forEach((l,i)=>{const [a,b]=l.split('\t'),v=a?a.split(' ').map(x=>x.split('.').map(Number)):[],w=b.split(' ');
    SIGS.push({v,w:w.map(x=>{const [y,r]=x.split(':');W2.set(y,i);RANK.set(y,+r);return y})});SIG.set(a,i);n+=w.length;for(const [k] of v)SH[k].words+=w.length});
  $('#count').textContent=n.toLocaleString('en')+' English words have been read so far. They leave '+T.length.toLocaleString('en')+' different sets of shapes.';
  paintShapes();paintLine();paintKin();
})();
