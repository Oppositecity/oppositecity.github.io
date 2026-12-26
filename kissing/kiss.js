/* The picture for KISSING NUMBERS. Shared by /kissing/ and the "Sixteen sequences" artifact.
   Coral = the word in the middle, or the neighbour being read. White = a word. Blue = a place no word fills.
   Every arrangement is the real one: A1, A2, D3, D4, E8 and the Leech lattice's shortest vectors. */
const KISS=(()=>{
const DIM=[1,2,3,4,8,24],NUM=[2,6,12,24,240,196560],WHITE='#fff',NOW='#ff9580',OUT='#86c5ff',S2=Math.SQRT1_2;
const FONT='"Courier Prime","Courier New",monospace';
const seq=(k,f)=>Array.from({length:k},(_,i)=>f(i));
const dotp=(a,b)=>{let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s};

/* ---- the arrangements ---- */
const pairs=d=>{const o=[];for(let i=0;i<d;i++)for(let j=i+1;j<d;j++)for(const a of[1,-1])for(const b of[1,-1]){const v=Array(d).fill(0);v[i]=a;v[j]=b;o.push(v)}return o};
const D3=pairs(3).map(v=>v.map(x=>x*S2));
const OCT=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]].map(v=>v.map(x=>x*S2));
let e8=null,leech=null;
const E8=()=>{if(e8)return e8;
  const R=pairs(8);for(let m=0;m<256;m++){let c=0;const v=seq(8,i=>{const s=m>>i&1;c+=s;return s?-.5:.5});if(c%2===0)R.push(v)}
  // the plane turned a thirtieth at a time by the Coxeter element: eight rings of thirty
  const S=[[.5,-.5,-.5,-.5,-.5,-.5,-.5,.5],[1,1,0,0,0,0,0,0],...seq(6,i=>{const v=Array(8).fill(0);v[i]=-1;v[i+1]=1;return v})];
  const w=v=>{for(const s of S){const k=dotp(v,s);v=v.map((x,i)=>x-k*s[i])}return v};
  let v=[.3,.7,-.2,.5,.1,.9,-.4,.6],a=Array(8).fill(0);for(let j=0;j<30;j++){const c=Math.cos(j*Math.PI/15);a=a.map((x,i)=>x+c*v[i]);v=w(v)}
  let b=w(a);const k=dotp(a,b)/dotp(a,a);b=b.map((x,i)=>x-k*a[i]);const la=Math.sqrt(dotp(a,a)),lb=Math.sqrt(dotp(b,b));
  let P=R.map(r=>({v:r,x:dotp(r,a)/la,y:dotp(r,b)/lb}));P.forEach(p=>{p.r=Math.hypot(p.x,p.y);p.a=(Math.atan2(p.x,-p.y)+2*Math.PI+1e-6)%(2*Math.PI)});
  P.sort((p,q)=>Math.abs(p.r-q.r)>1e-6?p.r-q.r:p.a-q.a);const m=P[239].r;P.forEach(p=>{p.x/=m;p.y/=m});return e8=P};
const LEECH=()=>{if(leech)return leech;
  const Q=[1,2,3,4,6,8,9,12,13,16,18];let basis=[];
  for(let s=0;s<23;s++){let c=1<<23;for(const q of Q)c|=1<<((q+s)%23);for(const b of basis)c=Math.min(c,c^b);if(c){basis.push(c);basis.sort((a,b)=>b-a)}}
  let code=[0];for(const b of basis)code=code.concat(code.map(c=>c^b));
  const N=196560,V=new Int8Array(N*24);let n=0;const bits=c=>{const o=[];for(let i=0;i<24;i++)if(c>>i&1)o.push(i);return o};
  for(const c of code){const b=bits(c);if(b.length===8)for(let m=0;m<128;m++){let p=0;for(let i=0;i<7;i++){const s=m>>i&1;p^=s;V[n*24+b[i]]=s?-2:2}V[n*24+b[7]]=p?-2:2;n++}
    for(let i=0;i<24;i++){for(let j=0;j<24;j++)V[n*24+j]=(j===i?-3:1)*(c>>j&1?-1:1);n++}}
  for(let i=0;i<24;i++)for(let j=i+1;j<24;j++)for(const a of[4,-4])for(const b of[4,-4]){V[n*24+i]=a;V[n*24+j]=b;n++}
  // the plane turned a twenty-third at a time by the code's own cycle
  const C=seq(24,j=>j<23?Math.cos(2*Math.PI*j/23):0),S=seq(24,j=>j<23?Math.sin(2*Math.PI*j/23):0),x=new Float32Array(N),y=new Float32Array(N),r=new Float32Array(N);
  for(let i=0;i<N;i++){let a=0,b=0;for(let j=0;j<24;j++){const t=V[i*24+j];a+=t*C[j];b+=t*S[j]}x[i]=a;y[i]=-b;r[i]=Math.hypot(a,b)}
  const order=new Uint32Array(N).map((_,i)=>i).sort((a,b)=>r[a]-r[b]||a-b);
  // each point keeps its direction and its place in line from the middle; the distances are evened out so none hides another
  for(let q=0;q<N;q++){const i=order[q],k=Math.sqrt((q+.5)/N)/(r[i]||1);x[i]*=k;y[i]*=k}
  return leech={n,V,x,y,order,words:code.length}};
const touch24=i=>{const{V,n}=LEECH(),o=[],a=i*24;for(let k=0,p=0;k<n;k++){let s=0;for(let j=0;j<24;j++)s+=V[p++]*V[a+j];if(s===16)o.push(k)}return o};

/* ---- drawing ---- */
let g,W,H,D,hits=[];
const T=(s,x,y,z,c=WHITE,b=z>=20)=>{g.font=(b?'700 ':'')+z+'px '+FONT;g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.fillText(s,x,y+z*.06)};
const fit=(s,mw,z)=>Math.min(z,mw/(s.length*.61));
const disc=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
const ring=(x,y,r,c,l,dash)=>{g.strokeStyle=c;g.lineWidth=l;g.setLineDash(dash||[]);g.beginPath();g.arc(x,y,r,0,7);g.stroke();g.setLineDash([])};
const tag=(s,x,y,z,c,bg)=>{const w=s.length*z*.61+(bg==='#000'?4:14),h=z*(bg==='#000'?1.05:1.5);x=Math.min(Math.max(x,w/2),W-w/2);g.fillStyle=bg;g.fillRect(x-w/2,y-h/2,w,h);T(s,x,y,z,c,bg!=='#000')};
const rot=(v,[a,b,c])=>{let[x,y,z]=v,k=Math.cos(a),s=Math.sin(a);[y,z]=[k*y-s*z,s*y+k*z];k=Math.cos(b);s=Math.sin(b);[x,z]=[k*x+s*z,-s*x+k*z];k=Math.cos(c);s=Math.sin(c);return[k*x-s*y,s*x+k*y,z]};
// the turn in which the fewest words print over each other
const memo=new Map();
const view=(name,vs,ws,s,z,mid)=>{const key=[name,ws.join(),s|0,mid].join('|');if(memo.has(key))return memo.get(key);if(memo.size>40)memo.clear();
  let best=null,bs=1e9,q=7;const r=()=>(q=Math.imul(q,1103515245)+12345&0x7fffffff)/0x7fffffff;
  for(let n=0;n<900;n++){const a=[r()*6.28,r()*6.28,r()*6.28],p=vs.map((v,i)=>{const t=rot(v,a);return[t[0]*s,t[1]*s,ws[i].length*z*.31]});if(mid)p.push([0,0,mid.length*z*.31+6]);let c=0;
    for(let i=0;i<p.length;i++)for(let j=0;j<i;j++){const ox=p[i][2]+p[j][2]+6-Math.abs(p[i][0]-p[j][0]),oy=z*1.35-Math.abs(p[i][1]-p[j][1]);if(ox>0&&oy>0)c+=Math.min(ox,oy*3)}
    if(c<bs){bs=c;best=a;if(!c)break}}memo.set(key,best);return best};
// solid = in front of the middle, dashed = behind it
const cluster=(name,vs,ws,cx,cy,s,o,mid)=>{const z=Math.max(12,Math.min(20,s*.17)),a=view(name,vs,ws,s,z,mid),t=[a[0]+(o.tilt?.[1]||0),a[1]+(o.tilt?.[0]||0),a[2]];
  if(o.t!=null&&!o.still){t[0]+=.07*Math.sin(o.t*.5);t[1]+=.07*Math.cos(o.t*.4)}
  const p=vs.map((v,i)=>{const q=rot(v,t);return{x:cx+q[0]*s,y:cy+q[1]*s,z:q[2],w:ws[i]}}).sort((a,b)=>a.z-b.z),r=s/2-1;
  if(mid)disc(cx,cy,r,NOW);
  for(const q of p)ring(q.x,q.y,r,WHITE,q.z>=0?2:1.3,q.z>=0?null:[4,5]);
  if(mid)tag(mid,cx,cy,z+2,'#000',NOW);
  for(const q of p){tag(q.w,q.x,q.y,z,WHITE,'#000');hits.push({x:q.x,y:q.y,w:q.w,z:q.z})}};
let cache={};
const draw=(ctx,w,h,d,k,o)=>{g=ctx;W=w;H=h;D=d;hits=[];const near=o.near,f=o.word,cx=W/2,cy=H/2,nw=i=>near[i%near.length]||'';
  if(k<3){const s=Math.min(W/3.04,H/(k===1?1.1:2.8)),r=s/2-1;disc(cx,cy,r,NOW);T(f,cx,cy,fit(f,r*1.8,34),'#000',true);
    for(let i=0;i<NUM[k-1];i++){const a=k===1?i*Math.PI:i*Math.PI/3,x=cx+s*Math.cos(a),y=cy+s*Math.sin(a);disc(x,y,r,WHITE);T(nw(i),x,y,fit(nw(i),r*1.8,26),'#000',true);hits.push({x,y,w:nw(i),z:0})}return}
  if(k===3)return cluster('3',D3,seq(12,nw),cx,cy,Math.min(W/3.05,H/3.05,230),o,f);
  if(k===4){const cap=22,row=Math.min(W/8.1,(H-cap)/3.05,200),tri=Math.min(W/4.95,(H-cap*2)/5.5,200),ws=seq(24,nw),n=['6 one step back','12 level with it','6 one step on'];
    const c=row>tri?[[W/2-2.75*row,row],[W/2,row],[W/2+2.75*row,row]].map(([x])=>[x,H/2-cap/2]):[[W/2-1.23*tri,1.23*tri],[W/2,2.46*tri+cap+1.52*tri],[W/2+1.23*tri,1.23*tri]],s=Math.max(row,tri);
    cluster('b',OCT,ws.slice(12,18),c[0][0],c[0][1],s,o);cluster('m',D3,ws.slice(0,12),c[1][0],c[1][1],s,o,f);cluster('a',OCT,ws.slice(18),c[2][0],c[2][1],s,o);
    n.forEach((t,i)=>T(t,c[i][0],c[i][1]+s*(i===1?1.53:1.24)+cap/2,14,WHITE));return}
  const R=Math.min(W,H)/2-14;
  if(k===5){const P=E8(),i=(o.sel||0)%240,p=P[i],X=q=>cx+q.x*R,Y=q=>cy+q.y*R,z=Math.max(2.6,Math.min(6,R*.017));
    g.strokeStyle=NOW;g.lineWidth=1.2;g.beginPath();for(const q of P)if(Math.abs(dotp(p.v,q.v)-1)<1e-6){g.moveTo(X(p),Y(p));g.lineTo(X(q),Y(q))}g.stroke();
    P.forEach((q,j)=>{const t=Math.abs(dotp(p.v,q.v)-1)<1e-6;disc(X(q),Y(q),z+(t?1.2:0),t||j===i?NOW:WHITE);hits.push({x:X(q),y:Y(q),w:nw(j),i:j,z:0})});
    disc(X(p),Y(p),z*2.2,NOW);tag(f,cx,cy,Math.max(16,z*4),'#000',NOW);const up=p.y>0?1:-1;tag(nw(i),X(p),Math.min(H-16,Math.max(16,Y(p)+up*(z*2+18))),18,WHITE,'#000');return}
  const L=LEECH(),all=o.all||near,m=Math.min(all.length,L.n),i=(o.sel||0)%m,gi=L.order[i],dw=Math.round(W*D),dh=Math.round(H*D),key=[dw,dh,m].join();
  const A=W/2-4,B=H/2-4,px=j=>Math.round(dw/2+L.x[j]*A*D),py=j=>Math.round(dh/2+L.y[j]*B*D);
  if(cache.key!==key){const im=g.createImageData(dw,dh),u=new Uint32Array(im.data.buffer),c=new Uint16Array(dw*dh),big=A*B*Math.PI*D*D/L.n>3;
    for(let q=0;q<L.n;q++)c[py(L.order[q])*dw+px(L.order[q])]++;
    for(let q=0;q<u.length;q++)if(c[q]){u[q]=0xffffc586;if(big)u[q+1]=0xffffc586}
    for(let q=0;q<m;q++){const a=py(L.order[q])*dw+px(L.order[q]);u[a]=0xffffffff;if(big)u[a+1]=u[a+dw]=u[a+dw+1]=0xffffffff}
    const cv=document.createElement('canvas');cv.width=dw;cv.height=dh;cv.getContext('2d').putImageData(im,0,0);cache={key,cv}}
  if(cache.gi!==gi){cache.gi=gi;cache.t=touch24(gi)}
  g.drawImage(cache.cv,0,0,W,H);g.fillStyle=NOW;const e=Math.max(1.4,Math.sqrt(A*B)*.008);for(const q of cache.t)g.fillRect(cx+L.x[q]*A-e/2,cy+L.y[q]*B-e/2,e,e);
  const X=cx+L.x[gi]*A,Y=cy+L.y[gi]*B;disc(X,Y,7,'#000');disc(X,Y,5,NOW);hits={leech:true,A,B,cx,cy,m,all};
  tag(all[i],X,Y+(L.y[gi]>0?1:-1)*24,18,WHITE,'#000')};
// what is under a tap: {word, i}
const hit=(x,y)=>{if(hits.leech){const L=LEECH(),{A,B,cx,cy,m,all}=hits;let b=-1,bd=1e9;for(let q=0;q<m;q++){const j=L.order[q],d=(cx+L.x[j]*A-x)**2+(cy+L.y[j]*B-y)**2;if(d<bd){bd=d;b=q}}return b<0?null:{w:all[b],i:b}}
  let b=null,bd=1e9;for(const h of hits){const d=(h.x-x)**2+(h.y-y)**2;if(d<bd){bd=d;b=h}}return b&&bd<(b.i==null?70:44)**2?b:null};
return{DIM,NUM,draw,hit,E8,LEECH,touch24}})();
