/* ASH engine: Conway's Life (B3/S23) on a sparse 1024 x 1024 field.
   Runs in the page and in node, where scripts/ash-build.py checks it against
   a second engine. The standard it implements is written out in index.html. */
(function(root){
const G=1024,EDGE=8,PER=60,CAP=40000,MIX=9;
const D=[-G-1,-G,-G+1,-1,1,G-1,G,G+1];
const N2=[];for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(a||b)N2.push([a*G+b,Math.max(Math.abs(a),Math.abs(b))]);
const col=new Uint8Array(G*G),cnt=new Uint8Array(G*G);
const hash=i=>{let x=Math.imul(i^(i>>>9),0x9E3779B1);x^=x>>>15;x=Math.imul(x,0x85EBCA77);return (x^(x>>>13))|0};
const hash2=i=>{let x=Math.imul(i+77,0xC2B2AE3D);x^=x>>>14;x=Math.imul(x,0x27D4EB2F);return (x^(x>>>15))|0};
function hsum(L){let a=0,b=0;for(const i of L){a=(a+hash(i))|0;b=(b+hash2(i))|0}return a+':'+b}

/* one generation. list: live cells; col[] holds each cell's letter number */
let T=new Int32Array(G*64);
function step(L){
  let n=0;
  for(let k=0;k<L.length;k++)for(let d=0;d<8;d++){const j=L[k]+D[d];if(cnt[j]===0)T[n++]=j;cnt[j]++}
  const out=[],oc=[];
  for(let k=0;k<n;k++){const j=T[k],c=cnt[j];cnt[j]=0;
    if(col[j]){if(c===2||c===3){out.push(j);oc.push(col[j])}}
    else if(c===3){let p=0,q=0,r=0;for(let d=0;d<8;d++){const v=col[j+D[d]];if(v){if(!p)p=v;else if(!q)q=v;else r=v}}
      out.push(j);oc.push(p===q||p===r?p:q===r?q:MIX)}}
  for(let k=0;k<L.length;k++)col[L[k]]=0;
  for(let k=0;k<out.length;k++)col[out[k]]=oc[k];
  return out;
}
/* groups of cells within r of each other */
const mark=new Uint8Array(G*G);
function groups(L,r){
  for(const i of L)mark[i]=1;const o=[];
  for(const s of L){if(!mark[s])continue;mark[s]=0;const g=[s];
    for(let k=0;k<g.length;k++)for(const [d,m] of N2)if(m<=r){const j=g[k]+d;if(mark[j]){mark[j]=0;g.push(j)}}
    o.push(g)}
  return o;
}
function norm(pts){
  let best=null;
  for(let f=0;f<8;f++){let q=pts.map(([x,y])=>{x=f&1?-x:x;y=f&2?-y:y;return f&4?[y,x]:[x,y]});
    const a=Math.min(...q.map(p=>p[0])),b=Math.min(...q.map(p=>p[1]));
    q=q.map(p=>(p[1]-b)*64+p[0]-a).sort((u,v)=>u-v).join(' ');if(best===null||q<best)best=q}
  return best;
}
const pts=s=>{const o=[];s.split('/').forEach((r,y)=>[...r].forEach((c,x)=>{if(c==='#')o.push([x,y])}));return o};
const xy=g=>g.map(i=>[i%G,(i/G)|0]);
let BOOK=null,GL=null,FLY=new Set();
function setShapes(S){BOOK=new Map();GL=new Set();
  for(const s of S)for(const pic of [s.pic].concat(s.also||[])){const k=norm(pts(pic));BOOK.set(k,s.id);if(s.kind==='flies'){GL.add(k);FLY.add(s.id)}}}
const isGl=g=>g.length<19&&GL.has(norm(xy(g)));
/* a group is one named shape, or else falls into named shapes lying one cell apart */
function split(g){
  const k=BOOK.get(norm(xy(g)));if(k)return [{id:k,g}];
  const ps=groups(g,1);if(ps.length<2)return null;
  for(let i=0;i<ps.length;i++){const n=BOOK.get(norm(xy(ps[i])));if(!n)continue;
    const out=[{id:n,g:ps[i]}];let ok=true;
    for(const h of groups([].concat(...ps.filter((_,j)=>j!==i)),2)){const r=split(h);if(!r){ok=false;break}out.push(...r)}
    if(ok)return out}
  return null;
}
const calm=L=>{const o=[];for(const g of groups(L,2))if(!isGl(g))for(const i of g)o.push(i);return o};
const box=L=>{let a=G,b=0,c=G,d=0;for(const i of L){const x=i%G,y=(i/G)|0;if(x<a)a=x;if(x>b)b=x;if(y<c)c=y;if(y>d)d=y}return L.length?[a,c,b,d]:null};

/* cells: [[x,y,letter 1..8]], w: width of the setting. full: keep what the picture needs */
function run(cells,w,full){
  const ox=(G-w)>>1,oy=504;let L=[];
  for(const [x,y,c] of cells){const i=(y+oy)*G+x+ox;if(!col[i]){col[i]=c||1;L.push(i)}}
  const H=[],snaps=[],ring=[];const away={};let odd=0,t=0,ok=false;
  for(;t<CAP;t++){
    const h=hsum(L);H.push(h);
    if(full&&t%16===0)snaps.push({t,L:Int32Array.from(L),c:Uint8Array.from(L,i=>col[i])});
    if(full){ring[t%PER]=L}
    if(!L.length||(t>=PER&&H[t-PER]===h)){ok=true;break}
    if(L.some(i=>{const x=i%G,y=(i/G)|0;return x<EDGE||y<EDGE||x>=G-EDGE||y>=G-EDGE})){
      const gone=new Set();
      for(const g of groups(L,2))if(g.some(i=>{const x=i%G,y=(i/G)|0;return x<EDGE||y<EDGE||x>=G-EDGE||y>=G-EDGE})){
        const f=split(g);
        if(f&&f.every(o=>FLY.has(o.id)))for(const o of f)away[o.id]=(away[o.id]||0)+1;
        else if(g.length%5===0)away.glider=(away.glider||0)+g.length/5;else odd++;
        for(const i of g){gone.add(i);col[i]=0}}
      L=L.filter(i=>!gone.has(i))}
    L=step(L);
  }
  const ash={};const add=k=>ash[k]=(ash[k]||0)+1;const objs=[];
  for(const g of groups(L,2))for(const o of split(g)||[{id:'other',g}]){add(o.id);objs.push(o)}
  for(const k in away)ash[k]=(ash[k]||0)+away[k];
  const R={ok,ash,objs,end:t,odd};
  if(full){
    /* still: the first generation after which only blinking and leaving gliders remain */
    const ref={},at=s=>{const m=((t-s)%PER+PER)%PER,f=t-m;return ref[m]||(ref[m]=hsum(calm(f>=0?ring[f%PER]:[])))};
    let k=snaps.length-1;while(k>=0&&hsum(calm(snaps[k].L))===at(snaps[k].t))k--;
    let q=0;for(const i of L)col[i]=0;
    if(k>=0&&t>0){let M=load(snaps[k]);q=snaps[k].t;const lim=q+16;while(q<lim&&hsum(calm(M))!==at(q)){M=step(M);q++}clear(M)}
    R.still=q;
    let bb=null;R.boxes=[];for(const s of snaps){if(s.t>q+16)break;const b=box(calm(s.L));if(b)bb=bb?[Math.min(bb[0],b[0]),Math.min(bb[1],b[1]),Math.max(bb[2],b[2]),Math.max(bb[3],b[3])]:b;R.boxes.push(bb)}
    R.snaps=snaps;
  } else for(const i of L)col[i]=0;
  return R;
}
function load(s){for(let k=0;k<s.L.length;k++)col[s.L[k]]=s.c[k];return Array.from(s.L)}
function clear(L){for(const i of L)col[i]=0}
/* a player owns col[] between open() and close() */
function player(R){let L=[],t=0,open=false;
  return {get t(){return t},get L(){return L},col,G,
    open(at){this.close();const s=R.snaps[Math.min(R.snaps.length-1,Math.floor(at/16))];L=load(s);t=s.t;open=true;while(t<at&&t<R.end){L=step(L);t++}},
    step(){if(!open)return;L=step(L);t++;
      const far=L.filter(i=>{const x=i%G,y=(i/G)|0;return x<EDGE||y<EDGE||x>=G-EDGE||y>=G-EDGE});
      if(far.length){for(const i of far)col[i]=0;L=L.filter(i=>col[i])}},
    close(){if(open)clear(L);L=[];open=false}}}
root.ASH={G,run,player,setShapes,norm,pts,MIX};
})(typeof module!=='undefined'?module.exports:self);
