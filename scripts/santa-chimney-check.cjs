// Santa Claustrophobia: generates 4,000 chimneys at each level and checks the rules that keep them passable.
// node scripts/santa-chimney-check.cjs [path/to/index.html]
const fs=require('fs');
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const S={house:1};const crypto=require('crypto').webcrypto;
const page=fs.readFileSync(process.argv[2]||'santa-claustrophobia-next/index.html','utf8'),src=page.slice(page.indexOf('const SH={'),page.indexOf('// ---------- the state ----------'));
eval(src+';globalThis.G={gen,build,newCode,parseCode,get H(){return H},NAME,SH};');
const POSE=[[42,33],[35,38],[47,28]];const NEED={a:[0,0],b:[2,0],c:[2,1],e:[0,1],o:[1,-1]};
const body=(p,t)=>{const b=POSE[p];return t?[b[1],b[0]]:b};
let bad=0;const fails={};const stats={};
for(let lv=1;lv<=9;lv++){const st={n:0,tall:0,max:0,min:99,fork:0,bends:0,C:0,narrow:99,pin:0,dark:0,listen:0,sq:0};
 for(let i=0;i<4000;i++){const code=G.newCode(lv),D=G.gen(code);st.n++;
  for(const br of D.branch?[0,1]:[0]){G.build(D,br);const H=G.H,fail=m=>{if(bad++<15)console.log('FAIL',code,br,m);fails[m.split(' ')[0]]=(fails[m.split(' ')[0]]||0)+1};
   const sq=H.seq.filter(s=>s.k!=='P'&&s.k!=='C');
   // each squeeze has a pose whose empty body fits
   for(const s of H.seq){if(s.k==='P')continue;const k=s.k==='C'?null:s.k;
     const mid=(s.a+s.b)/2,w=[H.Wx(mid),H.Wz(mid)];
     if(k){const n=NEED[k],t=n[1]<0?0:n[1],b=body(n[0],t),m=Math.min(w[0]-b[0],w[1]-b[1]);if(m<-1.2)fail('tight '+k+' '+m.toFixed(2));st.narrow=Math.min(st.narrow,Math.min(...w))}
     else{const prev=H.seq[H.seq.indexOf(s)-1],n=NEED[prev.k],b=body(n[0],n[1]<0?0:n[1]);if(Math.min(w[0]-b[0],w[1]-b[1])<0.5)fail('corridor');if(Math.min(...w)>=48.5)fail('corridor roomy');const nx=H.seq[H.seq.indexOf(s)+1];if(nx.k!==prev.k)fail('chain shape')}}
   // between two squeezes of different shape there's a place where you can change pose
   for(let j=1;j<sq.length;j++){if(sq[j].k===sq[j-1].k)continue;let ok=false;for(let d=sq[j-1].b-.6;d<sq[j].a;d+=.01){if([.24,.38,.52].every(o=>Math.min(H.Wx(d+o),H.Wz(d+o))>48.5)){ok=true;break}}
     // the fork chamber counts too
     if(!ok)fail('no room between '+sq[j-1].k+' and '+sq[j].k+' at '+sq[j].a.toFixed(2))}
   // jogs: straight at the fork and the throat; never steep
   let ms=0;for(let d=0;d<H.L;d+=.01){const sx=Math.abs(H.X(d+.01)-H.X(d))/.01,sz=Math.abs(H.Z(d+.01)-H.Z(d))/.01;ms=Math.max(ms,sx,sz)}
   if(ms>.75)fail('steep '+ms.toFixed(2));
   if(H.F&&Math.abs(H.Z(H.F.top))+Math.abs(H.X(H.F.top))>1e-6)fail('bent at fork');
   if(!H.dead&&(Math.abs(H.Z(H.L-1))>1e-6||Math.abs(H.X(H.L-1))>1e-6))fail('bent at throat');
   if(!H.dead&&H.off&&!(H.off<H.on&&H.on<H.other))fail('dark order');
   if(H.F&&H.pinAt&&H.pinAt>H.F.top-.4&&H.pinAt<H.F.bot-.1)fail('pin in fork');
   if(!H.dead&&br===(D.good??0)){st.tall+=H.L-.62;st.max=Math.max(st.max,H.L-.62);st.min=Math.min(st.min,H.L-.62);st.sq+=sq.length;st.C+=H.seq.filter(s=>s.k==='C').length;if(H.pinAt)st.pin++;if(H.off)st.dark++;if(H.ev)st.listen++}
  }
  if(D.branch)st.fork++;st.bends+=D.bends;
  if(G.gen(code).card!==D.card)console.log('NONDET',code);
 }
 stats[lv]={tall:(st.tall/st.n).toFixed(1)+' ('+st.min.toFixed(1)+'-'+st.max.toFixed(1)+')',squeezes:(st.sq/st.n).toFixed(1),corridors:(st.C/st.n).toFixed(2),fork:(st.fork/st.n).toFixed(2),jogs:(st.bends/st.n).toFixed(2),pin:(st.pin/st.n).toFixed(2),dark:(st.dark/st.n).toFixed(2),listen:(st.listen/st.n).toFixed(2),narrowest:st.narrow.toFixed(1)}}
console.table(stats);console.log('failures',bad,fails);if(bad)process.exitCode=1;
const D=G.gen('K7QF-3');G.build(D,D.good??0);D.card=D.card.replace('%TALL%',(G.H.L-.62).toFixed(1));console.log(D.card);
