/* WORD WORLD: everything is made of its words, at every scale.
   universe > galaxy > sun and planets > Earth > ground > buildings > walls of words >
   what each word is made of > ... > quarks > definitions > the word WORLD, whose O
   holds the universe again. The word CITY holds the endless city in its C.

   A node is a word, or a scene ('@earth', '@t:14/x/y', '@city', '@b:i,j' ...). Only what is
   on screen exists. Everything is measured from the node nearest the camera (the anchor),
   so numbers stay small enough to be exact from the edge of the universe to a quark. */
(() => {
'use strict';
const W0 = window.WW, {hex, R0, ADV, L, halfW, letterX, clamp, sst, dot, sub, add, mul, len, norm, cross, mv, tv, col, cols, mm, tr, I3, turn, ortho, toward, rng, mixSeed, wrap, segDist} = W0;
const {min, max, abs, sqrt, hypot, exp, log, sin, cos, tan, PI, round, floor} = Math, $ = id => document.getElementById(id), cv = $('c'), Y = [0, 1, 0];
const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'}); if (!gl) { $('fail').style.display = 'grid'; return; }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- what words mean ---------- */
const D = Object.create(null), DICT = new Map(), FORM = new Map(), HOME = Object.create(null), KIND = {p: 'place', b: 'built', l: 'living', s: 'stuff', g: 'land', i: 'idea', k: 'sky'};
for (const l of window.DICTIONARY.split('\n')) DICT.set(l.slice(0, l.indexOf(' ')).toUpperCase(), l); for (const l of window.FORMS.split('\n')) { const [a, b] = l.toUpperCase().split(' '); FORM.set(a, b); } for (const l of window.HOMEWARD.split('\n')) { const [a, n] = l.split(' '); HOME[a.toUpperCase()] = +n; }
const {MATTER} = window.THINGS_; const resolve = w => MATTER[w] || DICT.has(w) ? w : FORM.get(w) || null; const known = w => !!resolve(w); W0.known = known;
function def(k) {
  if (D[k]) return D[k]; let d; if (MATTER[k]) { const [kind, r, size] = MATTER[k].split('|').map(s => s.trim()), lst = r.toUpperCase().split(/\s+/).map(t => { const [a, n] = t.split('*'), [w, key] = a.split(':'); return {w, k: key || resolve(w) || 'NAME', n: +n || 1}; }); d = {kind, list: lst, parts: kind !== 'idea', size: size === undefined ? null : +size}; }
  else { const l = DICT.get(k); if (!l) { if (k !== 'NAME') return D[k] = def('NAME'); } const [, c, ...r] = l.split(' '); d = {kind: KIND[c[0]], list: r.map(t => { const w = t.toUpperCase(); return {w, k: resolve(w) || 'NAME', n: 1}; }), parts: c[1] === '1', size: null}; HOME[k] = parseInt(c[2], 36); }
  let s = 0; for (const p of d.list) p.c = s += p.n; d.sum = s; return D[k] = d;
}
const draw1 = (d, r) => { const x = r * d.sum; for (const p of d.list) if (x < p.c) return p; return d.list[d.list.length - 1]; };
const HUE = {place: ['#2a4a8c', '#1c3264'], built: ['#1b4fc4', '#123485'], living: ['#12794a', '#0b5232'], stuff: ['#7f33bd', '#561f85'], land: ['#7a4a22', '#573315'], sky: ['#3a37a8', '#23216e'], atom: ['#bb2464', '#821543'], particle: ['#0b7285', '#07505e'], idea: ['#000000', '#2b2b2b']}; for (const k in HUE) HUE[k] = HUE[k].map(hex);
const hueOf = n => HUE[def(n.key).kind][n.depth & 1];

/* ---------- nodes ---------- */
class Kids { constructor() { this.w = []; this.as = []; this.t = []; this.R = []; this.s = []; this.hw = []; this.of = []; this.at = {}; this.drift = []; this.main = 0; }
  put(w, t, R, s, of, as) { this.w.push(w); this.as.push(as || null); this.t.push(t); this.R.push(R); this.s.push(s); this.hw.push(w[0] === '@' ? 23 : halfW(w)); this.of.push(of || null); return this.w.length - 1; } }
const made = new Set(); let frame = 0;
const typeOf = w => w[0] === '@' ? w.split(':')[0].slice(1) : '';
class Node { constructor(word, key, seed, depth) { this.word = word; this.type = typeOf(word); this.scene = !!this.type; this.key = this.scene ? null : key || resolve(word) || 'NAME'; this.seed = seed; this.depth = depth; this.parent = null; this.ci = -1; this.kids = null; this.nodes = new Map(); this.t = 0; this.seen = 0; this.born = 0; } }

/* scenes: how near is near, how high the ground view starts */
const tileD = q => hypot(max(abs(q[0]) - 16, 0), q[1], max(abs(q[2]) - 16, 0)), cityZ = 24;
const S = {
universe: {r: 34, meters: 2.6e25, name: () => 'UNIVERSE', near: q => len(q) < 90, far: q => len(q) > 150, build: K => W0.universe(K, 11)},
galaxy: {r: 34, meters: 1.5e19, name: () => 'GALAXY', near: q => len(q) < 90, far: q => len(q) > 150, build: K => W0.galaxy(K, 12)},
solar: {r: 44, meters: 1e11, name: () => 'PLANETS', near: q => len(q) < 110, far: q => len(q) > 170, build: K => W0.solar(K, 13)},
earth: {r: 20, meters: 318500, name: () => 'EARTH', near: q => len(q) < 80, far: q => len(q) > 150, build: K => W0.globe(K)},
t: {r: 23, ground: true, name: n => (n.kids && n.kids.title) || 'EARTH', near: q => tileD(q) < 60, far: q => tileD(q) > 110, build: (K, n) => W0.ground(K, n.word, n.seed)},
city: {r: 40, ground: true, meters: .53, name: () => 'CITY', near: q => len(q) < 400 && abs(q[1]) < 70, far: q => q[1] > 130 || q[1] < -20, build: K => { K.near = cityNear; return K; }},
b: {r: cityZ, ground: true, meters: .53, name: () => 'STREET', near: q => abs(q[0]) < 16.5 && abs(q[2]) < 14.5 && q[1] < 36, far: q => abs(q[0]) > 19 || abs(q[2]) > 17 || q[1] > 44, build: (K, n) => { const [i, j] = n.word.slice(3).split(',').map(Number); return W0.block(K, i, j, mixSeed(i * 7919 + 13, j * 104729 + 7)); }}};
const metersOf = n => n.type === 't' ? W0.metres(n.word) : S[n.type].meters;
const cityAt = (i, j) => (i + 5000) * 10000 + (j + 5000);
function cityKid(K, i, j) { const k = cityAt(i, j); if (!K.w[k]) { K.w[k] = '@b:' + i + ',' + j; K.as[k] = null; K.t[k] = [i * W0.BW, 0, j * W0.BD]; K.R[k] = I3; K.s[k] = 1; K.hw[k] = 23; } return k; }
function cityNear(q) { const K = this, ci = round(q[0] / W0.BW), cj = round(q[2] / W0.BD), o = []; for (let a = -5; a <= 5; a++) for (let b = -8; b <= 3; b++) if (abs(ci + a) < 4999 && abs(cj + b) < 4999) o.push(cityKid(K, ci + a, cj + b)); return o; }   // blocks are made up as they are reached
function wordKids(node) {
  const K = new Kids(), d = def(node.key), rnd = rng(node.seed), self = d.parts && node.word.length > 1;
  for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = L[node.word.charCodeAt(i) - 65]; let n = 0, cur = null;
    const next = () => { let p; if (!d.parts) p = d.list[n++ % d.list.length]; else if (self && rnd() < .14) p = {w: node.word, k: node.key}; else p = draw1(d, rnd()); cur = p; return p.w; };
    const blocked = p => { for (const s of st) for (let j = 1; j < s.length; j++) if (segDist(p, s[j - 1], s[j]) < R0 * .985) return true; return false; };
    for (const s of st) wrap(s, R0, s.length > 2 ? .037 : .04, 10, next, (w, p, R, h) => K.put(w, [p[0] + ox, p[1], p[2]], R, h, null, cur.k), blocked); }
  K.main = K.w.length; if (node.word === 'CITY') K.inner = K.put('@city', [letterX('CITY', 0) + .05, -.12, 0], I3.slice(), .0068); if (node.word === 'WORLD') K.inner = K.put('@universe', [letterX('WORLD', 1), 0, 0], I3.slice(), .0052);
  return K;
}
function grow(n) { if (!n.kids) fill(n); return n.kids; }
function fill(n) {
  const K = n.kids = n.scene ? S[n.type].build(new Kids(), n) : wordKids(n); let c = 0, m = 0; if (!K.near) K.w.forEach((w, i) => { if (w[0] !== '@') { c += w.length; if (i < K.main) m += w.length; } });
  const a = new Float32Array(c * 10); let o = 0; const ord = K.w.map((_, i) => i); if (n.scene && K.main) for (let i = ord.length - 1, r = rng(5); i > K.main; i--) { const j = K.main + (r() * (i - K.main + 1) | 0); [ord[i], ord[j]] = [ord[j], ord[i]]; }   // ground words in a mixed order, so they thin out evenly
  if (!K.near) for (const i of ord) { const w = K.w[i]; if (w[0] === '@') continue; const R = K.R[i], s = K.s[i], t = K.t[i]; for (let j = 0; j < w.length; j++) { const x = letterX(w, j) * s; a[o] = t[0] + R[0] * x; a[o + 1] = t[1] + R[1] * x; a[o + 2] = t[2] + R[2] * x; for (let q = 0; q < 6; q++) a[o + 3 + q] = R[q] * s; a[o + 9] = w.charCodeAt(j) - 65 + (K.edge && K.edge.has(i) ? 32 : 0); o += 10; } }
  n.count = c; n.main = K.main ? m : c; n.vao = glyphs(a, n.buf = gl.createBuffer()); if (K.solid && K.solid.length) { n.sbuf = gl.createBuffer(); n.svao = gl.createVertexArray(); gl.bindVertexArray(n.svao); gl.bindBuffer(gl.ARRAY_BUFFER, n.sbuf); gl.bufferData(gl.ARRAY_BUFFER, K.solid, gl.STATIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, 12 * i); } n.sn = K.solid.length / 9; if (n.type !== 'earth') K.solid = null; } gl.bindVertexArray(null); n.seen = frame; made.add(n);
}
function free(n) { for (const b of ['buf', 'sbuf']) if (n[b]) gl.deleteBuffer(n[b]); for (const b of ['vao', 'svao']) if (n[b]) gl.deleteVertexArray(n[b]); n.buf = n.sbuf = n.vao = n.svao = null; n.sn = 0; n.kids = null; made.delete(n); }
function glyphs(a, b) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW); [[1, 3, 0], [2, 3, 12], [3, 3, 24], [4, 1, 36]].forEach(([l, z, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); return v; }
function child(n, k) { let c = n.nodes.get(k); if (c) return c; const K = grow(n), w = K.w[k]; c = new Node(w, K.as[k], w[0] === '@' ? 5 : mixSeed(n.seed, k + 1), n.depth + 1); tie(c, n, k); return c; }
function tie(c, n, k) { const K = grow(n); c.parent = n; c.ci = k; c.R = K.R[k]; c.s = K.s[k]; c.p = K.t[k]; n.nodes.set(k, c); }
function sceneAbove(w) { // which scene holds this one
  const t = typeOf(w); if (t === 'b') return '@city'; if (t === 'city') { const q = W0.tileAt(17, ...W0.CITY_AT); return W0.tileKey(17, q.x, q.y); } if (t === 't') { const [z, x, y] = W0.parse(w); return z > 5 ? W0.tileKey(z - 3, x >> 3, y >> 3) : '@earth'; } return {earth: '@solar', solar: '@galaxy', galaxy: '@universe'}[t] || null; }
const slot = (p, w) => { const K = grow(p); if (p.type === 'city') { const [i, j] = w.slice(3).split(',').map(Number); return cityKid(K, i, j); } if (p.type === 't' && typeOf(w) === 't') { const [, x, y] = W0.parse(w); return (y & 7) * 8 + (x & 7); } return K.w.indexOf(w); };
function above(n) { // outward has no end either
  if (n.parent) return n.parent; if (n.scene) { const w = sceneAbove(n.word); if (w) { const p = roots.get(w) || new Node(w, null, 5, n.depth - 1); roots.set(w, p); const k = slot(p, n.word); if (k < 0) return null; tie(n, p, k); p.t = 1; return p; } }
  const w = n.scene ? 'WORLD' : n.word; if (n.scene) { const p = new Node('WORLD', 'WORLD', 77, n.depth - 1); tie(n, p, grow(p).inner); p.t = 1; return p; }
  if (!used) { used = new Map(); const see = (w, k) => { if (w === k) return; const a = used.get(w); a ? a.push(k) : used.set(w, [k]); }; for (const [k, l] of DICT) { const t = l.toUpperCase().split(' '); for (let i = 2; i < t.length; i++) see(t[i], k); } for (const k in MATTER) for (const q of def(k).list) see(q.w, k); }
  const rnd = rng(mixSeed(n.seed, 77)), all = [...new Set(used.get(w) || [])].map(k => [(used.get(k) || []).length, k]).filter(a => a[0] > 8).sort((a, b) => b[0] - a[0]).slice(0, 6).map(a => a[1]);   // climb into the words most other words are made of
  for (const o of all.sort(() => rnd() - .5).slice(0, 6)) for (let a = 0; a < 3; a++) { const p = new Node(o, o, mixSeed(n.seed, 100 + a), n.depth - 1), K = grow(p); let k = -1, b = -9; K.w.forEach((x, i) => { if (x === w && K.R[i][8] + K.R[i][0] * .5 > b) { b = K.R[i][8] + K.R[i][0] * .5; k = i; } }); if (k < 0) { free(p); continue; } n.key = K.as[k] || n.key; tie(n, p, k); p.t = 1; return p; }
  return null;
}
let used = null; const roots = new Map(); // the one real world: each of its scenes once
function real(w) { let n = roots.get(w); if (!n) { n = new Node(w, null, 5, 1000); roots.set(w, n); } const u = sceneAbove(w); if (u) { const p = real(u), k = slot(p, w); n.depth = p.depth + 1; if (n.parent !== p || p.nodes.get(k) !== n) tie(n, p, k); p.t = 1; } return n; }
function tidy() { const keep = new Set(); for (let n = anchor; n; n = n.parent) keep.add(n); for (const n of made) if (frame - n.seen > (n.scene ? 400 : 150) && n !== anchor && n !== nearest) { free(n); n.t = 0; for (const [k, c] of n.nodes) if (!keep.has(c)) n.nodes.delete(k); } if (roots.size > 260) for (const [w, n] of roots) if (!n.kids && !keep.has(n) && w[1] !== 'e') roots.delete(w); }

/* ---------- drawing ---------- */
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return {p, u}; };
// the sky by the height of the sun: day, dusk toward the sun's side, night
const SKY = `uniform vec3 uBg,uUp,uSun;uniform float uSky,uHigh;uniform vec3 uFog;
vec3 back(vec3 d){d=normalize(d);float h=dot(d,uUp),t=smoothstep(-.02,.55,h),hi=uHigh;vec3 flat_=normalize(d-uUp*h+1e-5),sf=normalize(uSun-uUp*dot(uSun,uUp)+1e-5);float near=.5+.5*dot(flat_,sf);
vec3 day=mix(vec3(.17,.40,.66),vec3(.05,.20,.50),t),night=mix(vec3(.10,.10,.30),vec3(.015,.02,.10),t);vec3 dusk=mix(mix(vec3(.36,.16,.46),vec3(.66,.22,.36),near),vec3(.09,.13,.42),smoothstep(-.02,.5,h));
vec3 s=mix(night,dusk,smoothstep(-.32,-.06,hi));s=mix(s,day,smoothstep(.02,.3,hi));s=mix(s*.35,s,smoothstep(-.08,.0,h));return mix(uBg,s,uSky);}
vec3 far(vec3 c,vec3 v){float f=max(uFog.z,smoothstep(uFog.x,uFog.y,log(length(v))));return mix(c,back(v),f);}`;
const VIEW = `uniform mat3 uV;uniform vec3 uT;uniform vec4 uP;out vec3 v;vec4 put(vec3 p){v=uV*p+uT;return vec4(v.x*uP.x,v.y*uP.y,v.z*uP.z+uP.w,-v.z);}`;
const pSky = prog(`layout(location=0) in vec2 a;out vec2 q;void main(){q=a*1.6;gl_Position=vec4(a*1.6,.9999,1.);}`, `in vec2 q;out vec4 o;uniform vec4 uP;${SKY}void main(){o=vec4(back(vec3(q/uP.xy,-1.)),1.);}`);
const pGlyph = prog(`layout(location=0) in vec2 a;layout(location=1) in vec3 aP;layout(location=2) in vec3 aR;layout(location=3) in vec3 aU;layout(location=4) in float aG;
uniform vec3 uCam;uniform float uBig;out vec2 q;out vec2 uv;flat out float edge;${VIEW}void main(){q=a;edge=step(31.5,aG);float g=mod(aG,32.);vec2 c=vec2(mod(g,8.),floor(g/8.));uv=(c+vec2(a.x,-a.y)/1.25+.5)/vec2(8.,4.);
if(dot(normalize(cross(aR,aU)),normalize(uCam-aP))<.05||length(aU)>uBig*length(uCam-aP)){gl_Position=vec4(2.,2.,2.,1.);v=vec3(0.);return;}gl_Position=put(aP+aR*a.x+aU*a.y);}`,
`in vec2 q,uv;flat in float edge;in vec3 v;out vec4 o;uniform sampler2D uA;${SKY}void main(){float d=(texture(uA,uv).r-.5)*.4;vec2 f=fwidth(q);float w=max(length(f)*.75,1e-5);float a=clamp(d/w+.5,0.,1.);a=min(1.,a*(1.+.8*smoothstep(.05,.3,w)));float b=edge*clamp((d+.13)/w+.5,0.,1.);if(max(a,b)<.03)discard;o=vec4(far(vec3(edge>.5?a:1.),v),max(a,b));}`);
const pTube = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;uniform float uX;out vec3 nn;${VIEW}void main(){nn=n;gl_Position=put(a+vec3(uX,0.,0.));}`, `in vec3 nn,v;out vec4 o;uniform vec3 uC;uniform float uMix;${SKY}void main(){vec3 n=normalize(nn);float l=.66+.34*max(0.,dot(n,normalize(vec3(.25,.5,.83))));o=vec4(far(mix(vec3(1.),uC*l,uMix),v),1.);}`);
const pSolid = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 c;out vec3 cc;uniform vec3 uLight;uniform vec2 uLit;${VIEW}void main(){cc=c*(uLit.x+uLit.y*max(0.,dot(n,uLight))+.14*max(0.,n.z));gl_Position=put(a);}`, `in vec3 cc,v;out vec4 o;${SKY}void main(){o=vec4(far(cc,v),1.);}`);
const quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); { const h = .625; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-h, -h, h, -h, -h, h, h, h]), gl.STATIC_DRAW); }
const skyVao = gl.createVertexArray(); gl.bindVertexArray(skyVao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
{ const c = 80, Wd = c * 8, Ht = c * 4, px = new Uint8Array(Wd * Ht); for (let g = 0; g < 26; g++) for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) { const p = [((x + .5) / c - .5) * 1.25, -((y + .5) / c - .5) * 1.25, 0]; let d = 9; for (const s of L[g]) for (let j = 1; j < s.length; j++) d = min(d, segDist(p, s[j - 1], s[j])); px[((g >> 3) * c + y) * Wd + (g & 7) * c + x] = clamp(((R0 - d) / .4 + .5) * 255, 0, 255); }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, Wd, Ht, 0, gl.RED, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAX_LEVEL, 3], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
const MESH = L.map(strokes => { // each letter as solid tubes
  const V = [], N = 14, f = (A, B, k) => { const a = k * 2 * PI / N; return add(mul(A, cos(a)), mul(B, sin(a))); }, ball = o => { const g = (i, j) => { const a = i * PI / 7, b = j * 2 * PI / N; return [sin(a) * cos(b), sin(a) * sin(b), cos(a)]; }; for (let i = 0; i < 7; i++) for (let j = 0; j < N; j++) for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const e = g(i + p, j + q); V.push(...add(o, mul(e, R0 * 1.035)), ...e); } };
  for (const s of strokes) { const tan_ = i => norm(sub(s[min(i + 1, s.length - 1)], s[max(i - 1, 0)])), B = [0, 0, 1]; for (let i = 1; i < s.length; i++) { const A0 = norm(cross(tan_(i - 1), B)), A1 = norm(cross(tan_(i), B)); for (let k = 0; k < N; k++) { const a = f(A0, B, k), b = f(A0, B, k + 1), c = f(A1, B, k + 1), d = f(A1, B, k); for (const [o, e] of [[s[i - 1], a], [s[i - 1], b], [s[i], c], [s[i - 1], a], [s[i], c], [s[i], d]]) V.push(...add(o, mul(e, R0 * 1.035)), ...e); } } ball(s[0]); ball(s[s.length - 1]); }
  const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); return {vao, n: V.length / 6}; });
function letters(fn) { const a = []; fn((w, t, R, s) => { for (let j = 0; j < w.length; j++) { const x = letterX(w, j) * s; a.push(t[0] + R[0] * x, t[1] + R[1] * x, t[2] + R[2] * x, R[0] * s, R[1] * s, R[2] * s, R[3] * s, R[4] * s, R[5] * s, w.charCodeAt(j) - 65); } }); return {vao: glyphs(new Float32Array(a), gl.createBuffer()), n: a.length / 10}; }
const STARS = letters(put => W0.dome((w, v, R, h) => put(w, v, R, h))); let WAND = null, wandAt = -1e9;
function wander(d) { if (d - wandAt < .002) return; wandAt = d; WAND = W0.wanderers(d).map(([w, v, h]) => letters(put => { const f = mul(v, -1), n = norm(sub([0, 0, 1], mul(f, f[2]))); put(w, v, cols(cross(n, f), n, f), h); })); }

/* ---------- camera ---------- */
let ease = 1, slow = 0, cap = 2, W = 1, H = 1, dpr = 1, F = 1, tanV = .55, tanH = .3, anchor, p = [0, 0, 0], C = I3.slice(), focus = 10, nearest = null, drawn = [], bg = [0, 0, 0], skyW = 1, up = Y, sunV = Y, high = 0, stars = null, alt = 10, G = null, clockAdd = 0;
function size() { dpr = min(devicePixelRatio || 1, cap); W = cv.width = max(1, round(cv.clientWidth * dpr)); H = cv.height = max(1, round(cv.clientHeight * dpr)); tanV = W < H ? .6 : .5; tanH = tanV * W / H; F = H / 2 / tanV; }
size(); addEventListener('resize', size);
const pitchFor = m => { const x = Math.log10(max(m, .5)); const P = [[0, .06], [.8, .1], [1.4, .24], [2, .5], [3, .82], [4.5, 1.08], [6.2, 1.4], [9, 1.5]]; for (let i = 1; i < P.length; i++) if (x < P[i][0]) { const t = clamp((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), 0, 1); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; } return 1.5; };   // eye level in the street, straight down from space
const down = a => turn([1, 0, 0], -a);
function hover(n, x, z, h) { const m = h * metersOf(n), a = pitchFor(m); return {p: [x, h, z + h / tan(max(a, .14))], R: down(a), fit: h}; }   // a place to stand over some ground
function scenePose(n, at) {
  const t = n.type; if (at) return hover(n, at[0], at[1], at[2]);
  if (t === 'city') { const d = tanH < .4 ? 39 : 34; return {p: [1, 5.2, d], R: down(-.06), fit: 26}; } if (t === 'b') return {p: [2, 4.2, 25], R: down(.03), fit: 20}; if (t === 't') { const [z] = W0.parse(n.word); return hover(n, 0, 0, z === 17 ? 8 : 24); }
  const r = {earth: 21, solar: 27, galaxy: 33, universe: 34}[t], d = r * 1.12 / min(tanH, tanV), a = {earth: .35, solar: .75, galaxy: .75, universe: .1}[t]; const R = down(a); return {p: mul(col(R, 2), d), R, fit: d};
}
const into = (c, q) => mul(tv(c.R, sub(q, c.p)), 1 / c.s), outof = (c, q) => add(mul(mv(c.R, q), c.s), c.p), boxD = (q, hw) => hypot(max(abs(q[0]) - hw, 0), max(abs(q[1]) - .5, 0), q[2]);
const isNear = (c, q) => c.scene ? S[c.type].near(q) : boxD(q, halfW(c.word)) < 6, isFar = (c, q) => c.scene ? S[c.type].far(q) : boxD(q, halfW(c.word)) > 26;
function shift(c, inward) { if (inward) { p = into(c, p); C = mm(tr(c.R), C); if (fly && fly.from) fly.from = into(c, fly.from); anchor = c; } else { const q = above(c); if (!q) return false; p = outof(c, p); C = mm(c.R, C); if (fly && fly.from) fly.from = outof(c, fly.from); anchor = q; grow(q); if (!c.t) c.t = 1; } return true; }
const inside = (n, q) => n.type === 'earth' ? len(q) < 60 : n.type === 't' ? abs(q[0]) < 16.5 && abs(q[2]) < 16.5 && q[1] < 30 && q[1] > -2 : n.type === 'b' ? S.b.near(q) : n.type === 'city' ? q[1] > -1 && q[1] < 40 && abs(q[0]) < 30 && abs(q[2]) < 50 : len(q) < 45;
function rebase() { // follow the thing being flown to, or the nearest one
  const lead = fly ? (fly.g.k != null && fly.g.n.kids && (fly.g.n.kids.w[fly.g.k] || '')[0] === '@' ? child(fly.g.n, fly.g.k) : fly.g.n) : nearest, path = new Set(); for (let n = lead; n; n = n.parent) path.add(n);
  for (let g = 0; g < 60; g++) { const known_ = path.has(anchor); let c = null; if (known_) for (const n of anchor.nodes.values()) if (path.has(n) && (n.kids || n.scene) && isNear(n, into(n, p))) c = n; if (!c && !fly) for (const n of anchor.nodes.values()) if (n.scene && n.kids && inside(n, into(n, p))) c = n;
    if (c) { shift(c, true); grow(c); continue; } const holds = anchor.scene && !fly && (anchor.type === 't' || anchor.type === 'b' ? inside(anchor, p) || p[1] < 34 && inside(anchor, [p[0], 1, p[2]]) : true);
    if (!known_ && !holds && lead && anchor.parent || isFar(anchor, p)) { if (!shift(anchor, false)) return; continue; } return; }
}

/* ---------- what exists this frame ---------- */
const around = () => { for (let n = anchor, i = 0; n && i < 8; n = n.parent, i++) if (n.scene) return n.type; return ''; };   // the scene we are in, even from inside one of its words
function look(dt) {
  drawn = []; let births = 3, builds = 2, near = 1e30, scenes = 0; const cd = dpr * ease, e0 = 50 * cd, e1 = 170 * cd, lim = 84 / ease, sH = 1 / hypot(1, tanH), sV = 1 / hypot(1, tanV);
  { const a = above(anchor); if (a && !a.scene) above(a); }
  let top = anchor, tp = p, tC = C, U = 1, n4 = 0; const A = around(), sealed = n => (n.type === 'city' && skyW > .995) || n.type === 'universe' || (n.type === 'galaxy' && A !== 'galaxy') || (n.type === 'solar' && A !== 'solar') || (n.type === 'earth' && A !== 'earth');   // each view shows one scale beyond itself
  while (n4 < 4 && top.parent && !sealed(top)) { const c = top; tp = outof(c, tp); tC = mm(c.R, tC); U /= c.s; top = c.parent; n4++; if (!top.kids) grow(top); }
  const chain = new Set(); for (let n = anchor; n; n = n.parent) chain.add(n); const fadeOut = c => { if (!chain.has(c)) c.t = max(0, c.t - 3 * dt); };
  const walk = (n, q, M, U, outer) => {
    const K = grow(n); n.seen = frame; if (n.type === 't' && K.waiting) { W0.want(K.src.k); if (K.src.state > 1 && builds > 0) { builds--; const old = n.nodes; free(n); n.nodes = old; fill(n); n.born = frame; return walk(n, q, M, U, outer); } }
    const e = {n, p: q, C: M, U, outer, hide: null, lod: 1}; drawn.push(e); if (n.scene) scenes++; const list = [], T = n.type;
    if (S[T] && S[T].ground && (T === 'city' || T === 'b' || abs(q[0]) < 16 && abs(q[2]) < 16)) near = min(near, max(q[1], .05) * U); if (T === 'earth' || SPACE.has(T) && T !== around()) { const d = (T === 'earth' ? max(len(q) - 20, .05) : max(len(q) - S[T].r, .5)) * U; if (d < near) { near = d; nearest = n; } }
    const bx = M[6], by = M[7], bz = M[8], rx = M[0], ry = M[1], rz = M[2], ux = M[3], uy = M[4], uz = M[5], ids = K.near ? K.near(q) : null, cnt = ids ? ids.length : K.w.length, globe = T === 'earth', air = globe || T === 't' && !n.word.startsWith('@t:17') || (T === 'solar' || T === 'galaxy' || T === 'universe') && T !== around(); e.air = T === 't' && air; if (T === 't') e.lod = clamp(32 * F / max(tileD(q), 1) / (900 * cd), .5, 1);   // seen from the air, words stay flat: the smaller map takes their place
    for (let a = 0; a < cnt; a++) { const i = ids ? ids[a] : a, t = K.t[i], s = K.s[i], hw = K.hw[i], sc = K.w[i][0] === '@'; if (air && !sc) continue; const rad = sc ? s * S[typeOf(K.w[i])].r * 1.5 : s * (hw + .55), x = t[0] - q[0], y = t[1] - q[1], z = t[2] - q[2];
      const c = n.nodes.get(i), z1 = -(x * bx + y * by + z * bz); if (z1 < -rad || globe && dot(t, q) < 20 * 19.6) { if (c) fadeOut(c); continue; }
      const cdv = sqrt(x * x + y * y + z * z), inView = (abs(x * rx + y * ry + z * rz) - z1 * tanH) * sH < rad && (abs(x * ux + y * uy + z * uz) - z1 * tanV) * sV < rad; if (!inView && !(c && chain.has(c))) { if (c) fadeOut(c); continue; }
      const far = max(cdv - rad, 1e-12), wide = sc ? (K.w[i][1] === 't' ? 32 * F * s / far < 340 * cd : K.w[i][1] === 'b' ? far > 150 / ease : F * s * 40 / far < 14 * cd) : F * s / far < e0;
      if (wide && cdv > rad) { if (!sc && far * U < near) { near = far * U; nearest = n; } if (c) fadeOut(c); continue; }
      const R = K.R[i], lq = [-(R[0] * x + R[1] * y + R[2] * z) / s, -(R[3] * x + R[4] * y + R[5] * z) / s, -(R[6] * x + R[7] * y + R[8] * z) / s], d = sc ? max(far / s, .5) : max(boxD(lq, hw), 1e-3); if (!sc && max(d, .02) * s * U < near) { near = max(d, .02) * s * U; nearest = n; } list.push([i, F / d, lq, sc]); }
    list.sort((a, b) => b[1] - a[1]);
    for (const [i, px, lq, sc] of list) { const goal = sc ? 1 : sst(e0, e1, px); let c = n.nodes.get(i); if (goal <= 0) { if (c) fadeOut(c); continue; } if (drawn.length > lim || sc && scenes > 44 / ease) break;
      if (!c || !c.kids) { if (births <= 0 && !(c && chain.has(c))) continue; births -= sc ? 1.5 : 1; if (sc && K.w[i][1] !== 'b' && roots.has(K.w[i]) && roots.get(n.word) === n) { c = roots.get(K.w[i]); tie(c, n, i); } else c = child(n, i); if (sc && roots.get(n.word) === n) roots.set(c.word, c); grow(c); c.born = frame; }
      c.t += clamp(goal - c.t, -3 * dt, (sc ? 1.4 : 3) * dt); if (chain.has(c) && c !== anchor && goal > .9) c.t = max(c.t, goal); if (c.t <= .002) continue; if (K.cells && i < 64 && c.t > .3 && c.kids && !c.kids.waiting) (e.hide = e.hide || new Set()).add(i);
      walk(c, lq, mm(tr(c.R), M), U * c.s, outer && c.type !== 'city'); if (c.type === 'b') drawn[drawn.length - 1].n === c && 0; }
    if (T === 'b') { const d = max(0, hypot(q[0], q[2] + 0, q[1]) - 24); e.lod = clamp(1.35 - d / 70, .12, 1); }
  };
  walk(top, tp, tC, U, n4 > 0 && anchorIn('city') && top.type !== 'city'); focus = near < 1e29 ? near : focus;
  // the ground, the height, the sun
  let q = p, M = C, n = anchor, Ug = 1; G = null; for (let i = 0; i < 4 && n; i++) { if (n.scene) { G = {n, p: q, C: M, U: Ug, deep: i}; break; } if (!n.parent) break; q = outof(n, q); M = mm(n.R, M); Ug /= n.s; n = n.parent; }
  let want = 0, geo = null; if (G) { const T = G.n.type; if (S[T].ground) { up = tv(G.C, Y); alt = max(G.p[1], .02) * metersOf(G.n); geo = T === 't' ? W0.middle(G.n.word) : W0.CITY_AT; want = T === 'city' || T === 'b' ? 1 - sst(70, 120, G.p[1]) : 1 - sst(2500, 30000, alt); } else { alt = (len(G.p) - (T === 'earth' ? 20 : 0)) * metersOf(G.n); if (T === 'earth') geo = 'globe'; } }
  skyW += clamp(want - skyW, -dt * 1.4, dt * 1.4); const now = Date.now() + clockAdd, d = W0.day(now); wander(d); stars = null; const sun = W0.sunDir(d);
  if (G) { const E = geo && geo !== 'globe' ? mm(tr(W0.standing(...geo)), W0.toGlobe(d)) : geo === 'globe' ? W0.toGlobe(d) : I3; const s = mv(E, sun); G.sun = s; high = geo && geo !== 'globe' ? s[1] : 0; sunV = tv(G.C, s); stars = mm(tr(G.C), E); }
  const k = 1 - exp(-dt * 2.2); let s = anchor; for (let i = 0; i < 1 && s.parent && !s.parent.scene; i++) s = s.parent; const g = s.scene || G && !S[G.n.type].ground ? [0, 0, 0] : hueOf(s); for (let i = 0; i < 3; i++) bg[i] += (g[i] - bg[i]) * k;
}
const anchorIn = t => { for (let n = anchor, i = 0; n && i < 6; n = n.parent, i++) if (n.type === t) return true; return false; };

function draw() {
  gl.viewport(0, 0, W, H); const nr = max(focus * .12, 1e-9), fr = focus * 6e4, P = [1 / tanH, 1 / tanV, -(fr + nr) / (fr - nr), -2 * fr * nr / (fr - nr)]; gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const fx = log(focus * 2500), fy = log(focus * 3e4); let hz = null; if (G && S[G.n.type].ground) { const city = G.n.type !== 't', a = max(G.p[1], .5); hz = city ? [log(95 * G.U + a * 2 * G.U), log(230 * G.U + a * 6 * G.U)] : [log(max(a * 9, 260 / max(1, metersOf(G.n))* 7.6) * G.U), log(max(a * 60, 1500 / max(1, metersOf(G.n)) * 7.6) * G.U)]; }
  const begin = g => { gl.useProgram(g.p); gl.uniform4f(g.u.uP, ...P); gl.uniform3f(g.u.uBg, ...bg); gl.uniform3f(g.u.uUp, ...up); gl.uniform3f(g.u.uSun, ...sunV); gl.uniform1f(g.u.uSky, skyW); gl.uniform1f(g.u.uHigh, high); };
  const view = (g, c, q, U) => { const T = tv(c, q); gl.uniformMatrix3fv(g.u.uV, false, [c[0] * U, c[3] * U, c[6] * U, c[1] * U, c[4] * U, c[7] * U, c[2] * U, c[5] * U, c[8] * U]); gl.uniform3f(g.u.uT, -T[0] * U, -T[1] * U, -T[2] * U); }, place = (g, e) => { view(g, e.C, e.p, e.U); const h = hz && e.n.scene ? hz : null; gl.uniform3f(g.u.uFog, h ? min(h[0], fx) : fx, h ? min(h[1], fy) : fy, e.outer ? skyW : 0); };
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.depthMask(false); begin(pSky); gl.bindVertexArray(skyVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  if (stars) { const nightly = max(1 - skyW, 1 - sst(-.2, -.02, high)); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.DEPTH_TEST); begin(pGlyph); gl.uniform1f(pGlyph.u.uBig, 1e9); const c = tr(stars), U = focus * 100; view(pGlyph, c, [0, 0, 0], U); gl.uniform3f(pGlyph.u.uCam, 0, 0, 0); if (nightly > .01 && !(G.n.type === 'universe')) { gl.uniform3f(pGlyph.u.uFog, 90, 91, 1 - nightly); gl.bindVertexArray(STARS.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, STARS.n); } if (G.n.type === 't' || G.n.type === 'city' || G.n.type === 'b' || G.n.type === 'earth') WAND.forEach((w, i) => { const f = i < 2 ? 1 : nightly; if (f > .01) { gl.uniform3f(pGlyph.u.uFog, 90, 91, 1 - f); gl.bindVertexArray(w.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, w.n); } }); gl.enable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
  gl.depthMask(true); begin(pSolid); for (const e of drawn) if (e.n.svao) { place(pSolid, e); const T = e.n.type, g = S[T].ground, day = g ? sst(-.15, .25, high) : 0; let l = [.5, .55, .67]; if (G && G.sun && (T === 'earth' || g)) { l = T === 'earth' ? tv(I3, e.n === G.n ? G.sun : mv(W0.toGlobe(W0.day(Date.now() + clockAdd)), W0.sunDir(W0.day(Date.now() + clockAdd)))) : day > .1 ? G.sun : l; } gl.uniform3f(pSolid.u.uLight, ...norm(l)); gl.uniform2f(pSolid.u.uLit, T === 'earth' ? .4 : g ? .56 + .12 * day : .6, T === 'earth' ? .75 : g ? .26 + .2 * day : .4); gl.bindVertexArray(e.n.svao);
    if (e.hide && e.n.kids.cells) { gl.drawArrays(gl.TRIANGLES, 0, e.n.kids.flat); e.n.kids.cells.forEach((c, i) => { if (c && !e.hide.has(i)) gl.drawArrays(gl.TRIANGLES, c[0], c[1]); }); } else gl.drawArrays(gl.TRIANGLES, 0, e.n.sn); }
  begin(pTube); for (const e of drawn) if (!e.n.scene) { place(pTube, e); const w = e.n.word; gl.uniform3f(pTube.u.uC, ...hueOf(e.n)); gl.uniform1f(pTube.u.uMix, e.n.t); for (let i = 0; i < w.length; i++) { const m = MESH[w.charCodeAt(i) - 65]; gl.uniform1f(pTube.u.uX, letterX(w, i)); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); } }
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); begin(pGlyph); for (const e of drawn) { const c = round(e.n.scene ? e.n.count * min(1, e.n.t * 1.02) * e.lod : e.n.count); if (!c) continue; place(pGlyph, e); gl.uniform1f(pGlyph.u.uBig, (e.air ? 60 : e.n.type !== around() && (e.n.type === 'solar' || e.n.type === 'galaxy' || e.n.type === 'universe') ? 20 : 1e9) * dpr / F); gl.uniform3f(pGlyph.u.uCam, ...e.p); gl.bindVertexArray(e.n.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, c); } gl.bindVertexArray(null);
}

/* ---------- pointing ---------- */
const ray = (x, y) => norm([(x / cv.clientWidth * 2 - 1) * tanH, (1 - y / cv.clientHeight * 2) * tanV, -1]), mid = () => [cv.clientWidth / 2, cv.clientHeight / 2];
function pick(x, y, minPx, pad = 0) {
  const r = ray(x, y); let best = null; for (const e of drawn) { const K = e.n.kids; if (!K || K.near) continue; const d = mv(e.C, r); for (let i = 0; i < K.w.length; i++) { if (K.w[i][0] === '@') continue; const R = K.R[i], dn = R[6] * d[0] + R[7] * d[1] + R[8] * d[2]; if (dn > -.02) continue; const t = K.t[i], v = [t[0] - e.p[0], t[1] - e.p[1], t[2] - e.p[2]], u = (R[6] * v[0] + R[7] * v[1] + R[8] * v[2]) / dn; if (u <= 0 || best && u * e.U >= best.d) continue; const s = K.s[i], px = F * s / u / dpr; if (px < minPx) continue; const h = [d[0] * u - v[0], d[1] * u - v[1], d[2] * u - v[2]], a = (R[0] * h[0] + R[1] * h[1] + R[2] * h[2]) / s, b = (R[3] * h[0] + R[4] * h[1] + R[5] * h[2]) / s, g = pad / px; if (abs(a) > K.hw[i] + .2 + g || abs(b) > .6 + g) continue; best = {n: e.n, k: i, d: u * e.U, px, a}; } }
  const g = soil(x, y); if (g && best && g.d < best.d * .9) return null; return best;
}
function soil(x, y) { // where a finger meets the ground, or the globe
  const r = ray(x, y); let best = null; for (const e of drawn) { const T = e.n.type; if (T !== 't' && T !== 'city' && T !== 'earth') continue; const d = mv(e.C, r); if (T === 'earth') { const b = dot(e.p, d), c = dot(e.p, e.p) - 400, D2 = b * b - c; if (D2 < 0) continue; const u = -b - sqrt(D2); if (u > 0 && (!best || u * e.U < best.d)) best = {e, at: add(e.p, mul(d, u)), d: u * e.U}; continue; } if (d[1] > -.01) continue; const u = -e.p[1] / d[1]; if (u <= 0) continue; const a = add(e.p, mul(d, u)); if (T === 't' && (abs(a[0]) > 16 || abs(a[2]) > 16)) continue; if (!best || u * e.U <= best.d * 1.02) best = {e, at: a, d: u * e.U}; } return best; }
function closest(x, y) { let best = null, bd = 1e30; const [fx, fy] = mid(), g = F / dpr; for (const e of drawn) { const K = e.n.kids; if (!K || K.near) continue; for (let i = 0; i < K.w.length; i++) { const v = sub(K.t[i], e.p), R = K.R[i]; if (K.w[i][0] === '@' || R[6] * v[0] + R[7] * v[1] + R[8] * v[2] >= 0) continue; const q = tv(e.C, v), z = -q[2]; if (z <= 0 || z * e.U > focus * 80 || g * K.s[i] / z < 2 || g * K.s[i] / z > 150) continue; const d = hypot(fx + q[0] / z * g - x, fy - q[1] / z * g - y) + 60 * max(0, Math.log2(z * e.U / max(focus, 1e-12)) - 3); if (d < bd) { bd = d; best = {n: e.n, k: i, to: mul(mv(C, q), e.U)}; } } } return best; }
function frameOf(n) { const path = new Set(); for (let a = anchor; a; a = a.parent) path.add(a); let R = I3, s = 1, t = [0, 0, 0]; while (n && !path.has(n)) { if (!n.parent) return null; t = add(mul(mv(n.R, t), n.s), n.p); R = mm(n.R, R); s *= n.s; n = n.parent; } if (!n) return null; const dn = []; for (let a = anchor; a !== n; a = a.parent) dn.push(a); while (dn.length) { const c = dn.pop(); t = mul(tv(c.R, sub(t, c.p)), 1 / c.s); R = mm(tr(c.R), R); s /= c.s; } return {R, s, t}; }
function poseOf(g) {
  const f = frameOf(g.n); if (!f) return null; const inS = (q, k = 1, R0_ = I3, t0 = [0, 0, 0]) => ({p: add(mul(mv(f.R, add(t0, mul(mv(R0_, q.p), k))), f.s), f.t), R: mm(f.R, mm(R0_, q.R)), fit: q.fit * f.s * k});
  if (g.thing) { const [o, d] = grow(g.n).at[g.thing] || [[0, 0, 0], 20], R = down(g.n.type === 'solar' ? .3 : .06); return inS({p: add(o, mul(col(R, 2), d * max(1, .5 / tanH))), R, fit: d}); }
  if (g.k == null) return inS(scenePose(g.n, g.at)); const K = grow(g.n), w = K.w[g.k]; if (w[0] === '@') return inS(scenePose(child(g.n, g.k), g.at), K.s[g.k], K.R[g.k], K.t[g.k]);
  const full = max(K.hw[g.k] * 1.12 / tanH, 1 / tanV), d = (g.a == null ? full : min(full, F / dpr / 270)); return inS({p: [g.a || 0, 0, d], R: I3, fit: d}, K.s[g.k], K.R[g.k], K.t[g.k]);
}

/* ---------- moving ---------- */
let drift = !still, fly = null, idle = 0, rest = 0, recent = [], held = false, back = null, dest = null; const cities = window.WORLD.cities.split(';').map(s => s.split(','));
const goTo = g => { back = null; const from = fly && poseOf(fly.g); fly = {g, w: 0, from: from ? from.p : null}; };
function choose(n) { // the next thing to fall into
  const K = grow(n), T = n.type; if (T === 'universe' || T === 'galaxy' || T === 'solar') return K.home; if (T === 'earth') { const c = cities[Math.random() * cities.length | 0]; dest = [+c[2], +c[3]]; } if (T === 'earth' || T === 't') { const z = T === 'earth' ? 5 : W0.parse(n.word)[0] + 3; if (z < 18) { if (!dest) dest = W0.middle(n.word); const q = W0.tileAt(z, ...dest), i = slot(n, W0.tileKey(z, q.x, q.y)); if (i >= 0 && K.w[i] === W0.tileKey(z, q.x, q.y)) return i; dest = W0.middle(n.word); const q2 = W0.tileAt(z, ...dest); return slot(n, W0.tileKey(z, q2.x, q2.y)); } dest = null; }
  if (T === 'city') { const f = frameOf(n), q = mul(tv(f.R, sub(p, f.t)), 1 / f.s); return cityKid(K, round(q[0] / W0.BW), round((q[2] - (q[2] > 20 ? 34 : 14)) / W0.BD)); }
  if (n.scene) { const c = K.drift.filter(i => !recent.includes(K.w[i])), a = c.length ? c : K.drift; if (frame < 400) { const w = a.filter(i => K.w[i] === 'WINDOW'); if (w.length) return w[w.length >> 1]; } return a.length ? a[Math.random() * a.length | 0] : max(0, K.w.findIndex(w => w[0] !== '@')); }
  if (K.inner != null) return K.inner; const f = frameOf(n), q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), Cn = mm(tr(f.R), C); let best = 0, bs = -1e9; const d = def(n.key);
  for (let i = 0; i < K.main; i++) { const w = K.w[i], R = K.R[i], t = K.t[i]; if (w === n.word || R[8] < .9 || w.length < 2) continue; let s = Math.random() * 1.6 - hypot(t[0] - q[0], t[1] - q[1]) * .9 - 7 * (1 - dot(col(R, 0), col(Cn, 0))); if (recent.includes(w)) s -= 1.2; if (!d.parts) { def(K.as[i]); s += ((HOME[n.key] ?? 9) - (HOME[K.as[i]] ?? 9)) * 1.3; } if (s > bs) { bs = s; best = i; } } return best;
}
function advance(g) { const n = child(g.n, g.k); grow(n); if (n.scene) recent = []; else { recent.push(n.word); if (recent.length > 7) recent.shift(); } goTo({n, k: choose(n)}); }
function move(dt) {
  if (!fly) { idle += dt; if (drift && !held && idle > (frame < 90 ? 1.4 : 1.6)) { const h = anchor.scene ? null : pick(...mid(), 26, 20); goTo(h ? {n: h.n, k: h.k} : {n: anchor, k: choose(anchor)}); } else if (!held && idle > .12) settle(dt); return; }
  idle = 0; if (rest > 0) { rest -= dt; return; } const g = poseOf(fly.g); if (!g) { fly = null; return; } fly.w = min(1, fly.w + dt / 1.6); const e = sst(0, 1, fly.w), P = fly.from ? add(mul(fly.from, 1 - e), mul(g.p, e)) : g.p, v = sub(P, p), l = len(v), sc = fly.g.k != null && fly.g.n.kids && (fly.g.n.kids.w[fly.g.k] || '')[0] === '@', fast = fly.user ? 1.5 : sc ? 1.05 : .75, step = min(l * (1 - exp(-fast * (fly.from ? 1 : .1 + .9 * e) * dt)), focus * (exp(2.4 * dt) - 1) * (fly.user ? 1.6 : 1) + g.fit * .02 * dt);
  if (l > 0) p = add(p, mul(v, step / l)); C = toward(C, g.R, 1 - exp(-dt * (fly.user ? 2 : 1.3))); const left = len(sub(g.p, p)) / g.fit; if (left < (drift && !fly.stay ? .07 : .02) && fly.w >= .6) { if (drift && !fly.stay && fly.g.k != null) { advance(fly.g); fly.from = null; rest = sc ? .5 : 1.5; } else { fly = null; idle = -1; } }
}
const center = () => { const h = pick(...mid(), 0), s = soil(...mid()); return h && s ? (h.d < s.d ? h : s) : h || s; };
const THINGS = new Set(['SUN', 'MERCURY', 'VENUS', 'MARS', 'JUPITER', 'SATURN', 'URANUS', 'NEPTUNE']), overGround = () => G && S[G.n.type].ground && (G.deep === 0 || (trail[0] && trail[0].g.k == null));
const wordy = n => n.type === 'b' || n.type === 't';
function wider(g) { // the thing this thing is part of
  if (g.thing) return {n: g.n, k: null}; if (g.n.scene && g.k != null) { const K = grow(g.n), of = K.of[g.k]; if (K.w[g.k][0] !== '@' && of && K.at[of] && !['STREET', 'PAVEMENT', 'PARK'].includes(of) && (THINGS.has(of) || g.n.type === 'b')) return {n: g.n, thing: of}; return stand(g.n); }
  let n = g.n; if (n.scene) { if (n.type === 'b') return {n: above(n), k: null}; const q = above(n); if (!q) return null; if (q.scene) return stand(q, n); n = q; const r = above(n); return r ? {n: r, k: n.ci} : null; } const q = above(n); return q ? {n: q, k: n.ci} : null;
}
function stand(n, from) { // over the same spot, higher
  if (n.type !== 't') return {n, k: null}; const f = frameOf(n); if (!f) return {n, k: null}; const q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), d = mv(tr(f.R), mul(col(C, 2), -1)), u = d[1] < -.05 ? min(q[1] / -d[1], 30) : 4, [z] = W0.parse(n.word); return {n, k: null, at: [clamp(q[0] + d[0] * u, -15, 15), clamp(q[2] + d[2] * u, -15, 15), z === 17 ? 8 : 22]}; }
const nameOf = g => g.thing || (g.k == null ? S[g.n.type].name(g.n) : (w => w[0] === '@' ? S[typeOf(w)].name(child(g.n, g.k)) : w)(grow(g.n).w[g.k]));
function outward(g = trail[0] && trail[0].g) { for (let i = 0; g && i < 40; i++) { const q = poseOf(g), low = g.at && G && S[G.n.type].ground && G.deep === 0 && g.at[2] * metersOf(g.n) < alt * 1.4; if (q && !low && dot(sub(q.p, p), col(q.R, 2)) > q.fit * .15) return g; g = wider(g); } return g; }
function tilt(f, d) { // face the ground the way this height calls for, without losing the spot in the middle
  if (!G || !S[G.n.type].ground && G.n.type !== 'earth') return; let R; if (G.n.type === 'earth') { const u = norm(G.p), e = norm(cross(Y, u)); R = mm(cols(e, cross(u, e), u), down(-.0)); } else { const x = col(G.C, 0), h = norm([x[0], 0, x[2]]), yaw = Math.atan2(-h[2], h[0]) * (alt > 4000 ? .9 : 1); R = mm(turn(Y, yaw), down(pitchFor(alt))); }
  const f0 = frameOf(G.n), T = mm(f0.R, R), C1 = toward(C, T, f), Q = add(p, mul(col(C, 2), -d)); if (G.n.type === 'earth') { C = C1; return; } const p1 = add(Q, mul(col(C1, 2), d)); p = p1; C = C1;
}
function settle(dt) { // hands off: come level with what is being read
  const c = center(), d = c ? min(c.d, focus * (G && G.deep === 0 && S[G.n.type].ground ? 60 : 5)) : focus, t = trail[0] && trail[0].g; if (t && t.k != null && !t.thing && !(G && G.deep === 0 && S[G.n.type].ground && !(c && c.px > 130)) && t.n.kids && t.n.kids.w[t.k][0] !== '@') { const f = frameOf(t.n); if (!f) return; const C1 = toward(C, mm(f.R, t.n.kids.R[t.k]), 1 - exp(-1.8 * dt)), Q = add(p, mul(col(C, 2), -d)); p = add(Q, mul(col(C1, 2), d)); C = C1; } else tilt(1 - exp(-1.6 * dt), d);
}
const SPACE = new Set(['solar', 'galaxy', 'universe']), HOLD = {solar: 9, galaxy: 4, universe: 12}, facing = v => { const z = norm(v), x = norm(cross(abs(z[1]) > .97 ? [0, 0, -1] : Y, z)); return cols(x, cross(z, x), z); };
function zoom(f, x, y) {
  if (G && G.deep === 0 && HOLD[G.n.type]) { // among the stars, hold on to the place you came from, or the body nearest the finger
    const K = G.n.kids, T = G.n.type, h = K.t[K.home], v = sub(p, h), l = len(v); if (f > 1 && l < HOLD[T]) { back = null; p = add(p, mul(v, f - 1)); C = toward(C, facing(v), .18); return; }
    if (f < 1) { let best = null, bd = 170; const g = F / dpr, [cx, cy] = mid(); for (const [o, r] of [[h, 0], ...Object.values(K.at).map(a => [a[0], a[1] * .22])]) { const q = tv(C, sub(o, p)); if (q[2] >= 0) continue; const d = hypot(cx - q[0] / q[2] * g - x, cy + q[1] / q[2] * g - y) - (r ? 0 : 60); if (d < bd) { bd = d; best = [o, r]; } } if (best) { back = null; const w = sub(best[0], p), d = len(w); if (d > best[1] * 1.6) { p = add(p, mul(w, 1 - f)); C = toward(C, facing(mul(w, -1)), .12); return; } } } }
  if (f > 1) { if (overGround()) { back = null; const c = center(), d = max(c ? min(c.d, focus * 30) : focus * 1.5, focus), a = pitchFor(alt) + .35, u = tv(tr(frameOf(G.n).R), Y), w = mv(frameOf(G.n).R, Y), h = norm(sub(col(C, 2), mul(w, dot(w, col(C, 2))))); p = add(p, add(mul(w, sin(a) * d * (f - 1)), mul(h, cos(a) * d * (f - 1)))); tilt(clamp((f - 1) * 1.2, 0, .3), d); return; }
    if (G && G.n.type === 'earth' && G.deep === 0 && len(p) < 64) { back = null; const h = max(len(p) - 20, .02); p = add(p, mul(norm(p), h * (f - 1) * 1.1)); tilt(clamp((f - 1) * 2, 0, .4), 1); return; }
    const g = back = outward(back || undefined), q = g && poseOf(g); if (!q) return; const v = sub(q.p, p), l = len(v), off = q.fit - dot(v, col(q.R, 2)), st = min(l, max(off, focus, q.fit * .004) * (f - 1) * 1.3); if (l > 0) p = add(p, mul(v, st / l)); C = toward(C, q.R, clamp(st / l * 1.4, 0, 1)); return; }
  if (!G || G.deep) for (const e of drawn) { const K = e.n.kids; if (!K || K.inner == null) continue; const q = tv(e.C, sub(K.t[K.inner], e.p)), z = -q[2], [cx, cy] = mid(), g = F / dpr; if (z > 0 && g / z > 40 && hypot(cx + q[0] / z * g - x, cy - q[1] / z * g - y) < max(50, g / z * .22)) { back = null; p = add(p, mul(mul(mv(C, q), e.U), 1 - f)); C = toward(C, mm(tr(e.C), I3), .1); return; } }   // the way into the universe, or the city
  back = null; let h = pick(x, y, 0), s = soil(x, y), c; if (h && h.d > focus * 80) h = null;   // never leap to something far behind if (s && (!h || s.d < h.d * 1.02 || h.px < 60 && overGround()) && overGround() || s && s.e.n.type === 'earth') { const d = h ? min(h.d, s.d) : s.d; p = add(p, mul(mv(C, ray(x, y)), d * (1 - f))); tilt(clamp((1 - f) * .8, 0, .25), max(focus, d * f * .6)); return; }
  if ((!h || h.px > 150) && (c = closest(x, y)) && (h = c)) p = add(p, mul(h.to, 1 - f)); else p = add(p, mul(mv(C, ray(x, y)), (h ? h.d : max(focus, 1e-9) * .5) * (1 - f)));
  if (h && (h.px || 0) > 30) { const fr = frameOf(h.n); if (fr) { const N = mv(fr.R, col(h.n.kids.R[h.k], 2)), X = sub(col(C, 0), mul(N, dot(N, col(C, 0)))); if (len(X) > .3) { const x1 = norm(X); C = toward(C, cols(x1, cross(N, x1), N), clamp((1 - f) * .5, 0, .2)); } } }
}
const looking = () => overGround() && alt < 45;
function orbit(dx, dy) { const a = 1.9 / min(cv.clientWidth, cv.clientHeight), f = frameOf(G.n), w = mv(f.R, Y), M = mm(turn(w, dx * a), turn(col(C, 0), dy * a)), C1 = ortho(mm(M, C)); if (abs(dot(col(C1, 2), w)) < .95) C = C1; }
function pan(dx, dy) {
  const c = center(), d = min(c ? c.d : focus * 3, focus * 80) / F * dpr; if (G && G.deep === 0 && G.n.type === 'earth') { const k = max(len(p) - 20, .1) / 20 / F * dpr, M = mm(turn(col(C, 1), -dx * k), turn(col(C, 0), -dy * k)); p = mv(M, p); C = mm(M, C); tilt(.25, 1); return; }
  if (overGround()) { const w = mv(frameOf(G.n).R, Y), r = norm(sub(col(C, 0), mul(w, dot(w, col(C, 0))))), fw = cross(w, r); p = add(p, add(mul(r, -dx * d), mul(fw, dy * d * min(3, 1 / max(.35, abs(dot(col(C, 2), w))))))); return; } p = add(p, add(mul(col(C, 0), -dx * d), mul(col(C, 1), dy * d))); }
function floorIt() { if (!G || !S[G.n.type].ground || G.deep) return; const lo = G.n.type === 't' ? .35 / metersOf(G.n) + .03 : .3; if (G.p[1] < lo) { const w = mv(frameOf(G.n).R, Y); p = add(p, mul(w, (lo - G.p[1]) * G.U)); } }
function arrive(w, at) { hands(); fly = null; cv.style.opacity = 0; setTimeout(() => { const n = real(w); grow(n); n.t = 1; anchor = n; const q = scenePose(n, at); p = q.p; C = q.R; nearest = n; rest = 0; idle = 0; back = null; trail = []; shown = ''; skyW = S[n.type].ground ? 1 : 0; bg = [0, 0, 0]; for (let i = 0; i < 3; i++) above(anchor); cv.style.opacity = 1; }, 260); }
function goPlace(lat, lon) { const q = W0.tileAt(17, lat, lon); arrive(W0.tileKey(17, q.x, q.y), [q.px, q.pz, 11]); }

/* ---------- hands ---------- */
const pts = new Map(); let moved = 0, downAt = 0; const hands = () => { if (drift) { drift = false; showDrift(); } rest = 0; }, take = () => { hands(); fly = null; idle = 0; };
cv.addEventListener('pointerdown', e => { back = null; cv.setPointerCapture(e.pointerId); if (!pts.size) { moved = 0; downAt = e.timeStamp; } else moved = 99; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; if (document.activeElement !== cv) document.activeElement.blur(); });
cv.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY], dx = n[0] - a[0], dy = n[1] - a[1]; if (pts.size === 1) { moved += hypot(dx, dy); if (moved > 7) { take(); looking() && !e.shiftKey && e.buttons !== 2 ? orbit(dx, dy) : pan(dx, dy); } } else if (pts.size === 2) { take(); const o = [...pts].find(q => q[0] !== e.pointerId)[1], d0 = hypot(a[0] - o[0], a[1] - o[1]), d1 = hypot(n[0] - o[0], n[1] - o[1]); if (d0 > 5 && d1 > 5) zoom(clamp(Math.pow(d0 / d1, 1.35), .5, 2), (n[0] + o[0]) / 2, (n[1] + o[1]) / 2); pan(dx / 2, dy / 2); } pts.set(e.pointerId, n); });
function tapAt(x, y) { // a word is entered; ground seen from the air is flown down to
  const h = pick(x, y, 11, 6) || pick(x, y, 4, 10), s = soil(x, y); hands(); const T = G && G.n.type; if (s && G && G.deep === 0 && (T === 'earth' || T === 't' && alt > 400)) { let e = s.e, at = s.at; if (e.n.type === 'earth') { const u = norm(at), q = W0.tileAt(5, Math.asin(u[1]) * 180 / PI, Math.atan2(u[0], u[2]) * 180 / PI); goTo({n: child(real2(e.n), slot(e.n, W0.tileKey(5, q.x, q.y))), k: null, at: [q.px, q.pz, 20]}); } else { const z = W0.parse(e.n.word)[0], h1 = max(e.p[1] / 7, z === 17 ? 5 : .5); goTo({n: e.n, k: null, at: [at[0], at[2], h1]}); } fly.user = fly.stay = true; fly.from = null; return; }
  const c = (!h || h.px > 150) && closest(x, y); if (c && (!h || h.px > 150)) goTo({n: c.n, k: c.k, a: 0}); else if (h) goTo({n: h.n, k: h.k, a: clamp(h.a, -h.n.kids.hw[h.k], h.n.kids.hw[h.k])}); else return; fly.user = true; fly.from = null; }
const real2 = n => { if (!n.kids) grow(n); return n; };
const lift = e => { if (!pts.delete(e.pointerId) || pts.size) return; held = false; idle = 0; if (e.type === 'pointerup' && moved <= 7 && e.timeStamp - downAt < 500) tapAt(e.clientX, e.clientY); };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); take(); zoom(exp(clamp(e.deltaY * (e.deltaMode ? 16 : 1) * (e.ctrlKey ? 4 : 1), -160, 160) * .0022), e.clientX, e.clientY); }, {passive: false}); for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault());
cv.addEventListener('keydown', e => { const k = e.key, s = 40, [cx, cy] = mid(); if (k === '+' || k === '=') { take(); zoom(.8, cx, cy); } else if (k === '-') { take(); zoom(1.25, cx, cy); } else if (k === 'Enter') tapAt(cx, cy); else if (k === ' ') $('drift').click(); else if (k === 'Escape' || k === 'Backspace') $('out').click(); else if (k === '/') $('go').click(); else if (/^Arrow/.test(k)) { take(); pan(k === 'ArrowLeft' ? s : k === 'ArrowRight' ? -s : 0, k === 'ArrowUp' ? s : k === 'ArrowDown' ? -s : 0); } else return; e.preventDefault(); });
const showDrift = () => $('drift').setAttribute('aria-pressed', drift); showDrift(); $('drift').onclick = () => { drift = !drift; rest = 0; if (drift) idle = 9; else fly = null; showDrift(); };
const visit = g => { hands(); goTo(g); fly.user = fly.stay = true; fly.from = null; };
$('out').onclick = () => { let g = outward(); if (fly && fly.stay && g && nameOf(g) === nameOf(fly.g)) g = wider(fly.g) || g; if (g) visit(g); }; $('city').onclick = () => arrive('@city'); $('earth').onclick = () => arrive('@earth');
let places = null; function loadPlaces() { if (places) return Promise.resolve(); return new Promise(r => { const s = document.createElement('script'); s.src = 'places.js'; s.onload = () => { places = window.PLACES.split(';').map(q => q.split(',')); window.PLACES = null; r(); }; s.onerror = () => r(); document.head.append(s); }); }
const LANDS = {}; const land = c => { if (!LANDS[c]) try { LANDS[c] = new Intl.DisplayNames(['en'], {type: 'region'}).of(c); } catch (e) { LANDS[c] = c; } return LANDS[c]; }, proper = s => s.toLowerCase().replace(/(^| )[a-z]/g, m => m.toUpperCase());
function list() { const el = $('hits'), q = W0.plain($('where').value); el.textContent = ''; if (!places) return; const hit = q ? [...places.filter(c => c[0].startsWith(q)).slice(0, 7)] : []; if (q && hit.length < 7) hit.push(...places.filter(c => !c[0].startsWith(q) && (' ' + c[0]).includes(' ' + q)).slice(0, 7 - hit.length)); if (q && !hit.length) { el.textContent = 'No town of 15,000 people or more by that name.'; return; } for (const c of hit) { const b = document.createElement('button'); b.textContent = proper(c[0]) + ', ' + land(c[1]); b.onclick = () => { panel(false); goPlace(+c[2], +c[3]); }; el.append(b); } }
const panel = on => { $('find').hidden = !on; $('go').setAttribute('aria-pressed', on); if (on) { $('where').value = ''; $('hits').textContent = ''; $('where').focus(); loadPlaces().then(list); } else cv.focus(); }; $('go').onclick = () => panel($('find').hidden); $('where').oninput = list; $('where').onkeydown = e => { if (e.key === 'Enter') { const b = $('hits').querySelector('button'); if (b) b.click(); } else if (e.key === 'Escape') panel(false); };
$('any').onclick = () => loadPlaces().then(() => { const c = places ? places[Math.random() * places.length | 0] : cities[Math.random() * cities.length | 0]; panel(false); goPlace(+c[2], +c[3]); });

/* ---------- reading ---------- */
let trail = [], shown = '';
const NUM = (x, u) => (x >= 100 ? round(x).toLocaleString('en-US') : x >= 10 ? round(x) : +x.toPrecision(2)) + ' ' + u, dist = m => m >= 9.46e15 * 1e9 ? NUM(m / 9.46e24, 'billion light years') : m >= 9.46e15 ? NUM(m / 9.46e15, 'light years') : m >= 1e10 ? NUM(m / 1e9, 'million kilometers') : m >= 1000 ? NUM(m / 1000, 'kilometers') : m >= 1 ? NUM(m, 'meters') : m >= .01 ? NUM(m * 100, 'centimeters') : m >= .001 ? NUM(m * 1000, 'millimeters') : m >= 1e-6 ? NUM(m * 1e6, 'micrometers') : m >= 1e-10 * .3 ? NUM(m * 1e9, 'nanometers') : NUM(m * 1e15, 'femtometers');
const join = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a[0], low = s => s.toLowerCase();
function tell(w, k) { const d = def(k), counts = d.kind === 'atom' || d.kind === 'particle' || d.kind === 'stuff', named = k !== w && !(resolve(w) === k) && MATTER[k] && d.kind !== 'idea'; let s = named ? w + ' is a ' + low(k) + ', made of ' : d.parts ? w + ' is made of ' : w + ': '; s += d.parts ? join(d.list.map(p => (counts && d.sum > d.list.length ? p.n + ' ' : '') + low(p.w))) + '.' : low(d.list.map(p => p.w).join(' ')) + '.'; if (d.size) s += ' About ' + dist(d.size) + ' across.'; else if (d.size === 0) s += ' No size anyone has found.'; return s; }
function read() {
  let h = null; if (fly && fly.g.k != null && fly.g.n.kids && !fly.g.thing) { const w = fly.g.n.kids.w[fly.g.k] || ''; if (fly.user && w[0] !== '@') h = fly.g; else if (fly.g.n.parent && !fly.g.n.scene) h = {n: fly.g.n.parent, k: fly.g.n.ci}; } if (!fly) h = pick(...mid(), 60); if (h && G && G.deep === 0 && S[G.n.type].ground && alt > 60 && !fly) h = null; if (h && (h.n.kids ? h.n.kids.w[h.k] || '@' : '@')[0] === '@') h = null;
  trail = []; let word = null, key = null; if (h) { word = h.n.kids.w[h.k]; key = h.n.kids.as[h.k] || resolve(word) || 'NAME'; } let g = h ? {n: h.n, k: h.k} : G ? stand(G.n) : above(anchor) ? {n: anchor.parent, k: anchor.ci} : null; let last = ''; for (let i = 0; g && i < 14 && trail.length < 7; i++) { const nm = nameOf(g); if (nm !== last) trail.push({w: nm, g}); last = nm; if (g.k == null && !g.thing && g.n.type === 'solar') break; g = wider(g); }
  const w = back || outward(), to = w ? 'Out to ' + low(nameOf(w)) : 'Out'; if ($('out').textContent !== to) $('out').textContent = to; const onMap = G && G.n.type === 't'; $('credit').hidden = !onMap;
  const T = G && G.n.type; let say = word ? tell(word, key) : !T ? '' : T === 'universe' ? tell('UNIVERSE', 'UNIVERSE') : T === 'galaxy' ? 'MILKY WAY, a galaxy. ' + tell('GALAXY', 'GALAXY') : T === 'solar' ? 'The planets where they are today. Their sizes and distances are squeezed to fit.' : T === 'earth' ? tell('EARTH', 'EARTH') : T === 't' ? (G.n.kids && G.n.kids.src && G.n.kids.src.state === 3 ? 'The map did not load here. ' : '') + dist(alt) + ' above ' + proper(G.n.kids ? G.n.kids.title : '') + '.' : tell('CITY', 'CITY');
  const id = trail.map(t => t.w).join('>') + say; if (id === shown) return; shown = id; const el = $('path'); el.textContent = ''; const box = document.createElement('span'); box.className = 'g'; el.append(box); [...trail].reverse().slice(-5).forEach((t, i) => { if (i) box.append(' > '); const b = document.createElement('button'); b.textContent = low(t.w); b.onclick = () => visit(t.g); box.append(b); }); $('cap').textContent = say;
}

/* ---------- time ---------- */
function step(dt) { frame++; move(dt); floorIt(); rebase(); look(dt); if (frame % 10 === 1) read(); if (frame % 40 === 0) tidy(); }
anchor = real('@city'); grow(anchor); anchor.t = 1; nearest = anchor; { const q = scenePose(anchor); p = q.p; C = q.R; } let last = 0, stop = false;
function tick(t) { if (stop) return; const gap = t - last, dt = min(.05, gap / 1000 || .016); last = t; step(dt); draw(); slow += ((gap > 24 && gap < 400 ? 1 : 0) - slow) * .03; if (slow > .6 && frame > 90) { slow = .2; if (ease < 1.9) ease += .3; else if (cap > 1.25) { cap = 1.25; size(); } } requestAnimationFrame(tick); }   // a slower phone gets fewer words at once
requestAnimationFrame(tick); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
window.WC = {step, draw, arrive, goPlace, visit, zoom(f, x, y) { take(); zoom(f, x, y); }, clock(h) { clockAdd = h * 36e5; wandAt = -1e9; }, halt() { stop = true; }, state: () => ({word: anchor.word, focus, alt, drawn: drawn.length, scenes: drawn.filter(e => e.n.scene).length, glyphs: round(drawn.reduce((a, e) => a + e.n.count * e.lod, 0)), solids: drawn.reduce((a, e) => a + (e.n.sn || 0), 0), made: made.size, roots: roots.size, skyW, high, p, C, ease, fly: fly && fly.g.n.kids && fly.g.k != null ? fly.g.n.kids.w[fly.g.k] : null, trail: trail.map(t => t.w).join('<'), out: $('out').textContent, cap: $('cap').textContent})};
})();
