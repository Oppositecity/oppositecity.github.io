/* Builds ash/words.txt: every word in ash/lexicon.txt run through ash/life.js and
   filed under the shapes it leaves. Run from the repo root: node scripts/ash-words.cjs
   (about ten minutes on one core). Each line: shape.count pairs, a tab, then word:rank.
   Shape numbers are positions in ash/shapes.json, so only add shapes at the end. */
const fs=require('fs'),{ASH}=require('../ash/life.js');
const S=JSON.parse(fs.readFileSync('ash/shapes.json')),N={};S.forEach((s,i)=>N[s.id]=i);ASH.setShapes(S);
const B=fs.readFileSync('ash/font/00.bin');
function cells(w){const o=[];let x0=0;[...w].forEach((ch,n)=>{const p=ch.codePointAt(0)*33;for(let y=0;y<16;y++)for(let x=0;x<16;x++)if(B[p+1+y*2+(x>>3)]>>(7-(x&7))&1)o.push([x+x0,y,n%8+1]);x0+=B[p]});return [o,x0]}
const done=process.argv[2]?new Map(fs.readFileSync(process.argv[2],'utf8').trim().split('\n').map(l=>{const a=l.split('\t');return [a[0],JSON.parse(a[1])]})):new Map();
const C=new Map();fs.readFileSync('ash/lexicon.txt','utf8').trim().split('\n').forEach((w,r)=>{
  const ash=done.get(w)||ASH.run(...cells(w),false).ash;
  if('other' in ash)return console.log('unnamed shape, left out:',w);
  const k=Object.entries(ash).map(([id,n])=>[N[id],n]).sort((a,b)=>a[0]-b[0]).map(p=>p.join('.')).join(' ');
  if(!C.has(k))C.set(k,[]);C.get(k).push(w+':'+r)});
fs.writeFileSync('ash/words.txt',[...C].map(([k,w])=>k+'\t'+w.join(' ')).join('\n')+'\n');
console.log(C.size,'sets of shapes');
