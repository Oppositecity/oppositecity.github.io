/* WORD CITY, infinite.
   One rule at every scale: a thing is a set of tubes, and the tubes are wrapped in
   the words the thing is made of. A word is a thing. So each word, once it is large
   enough on screen, is redrawn as tubes wrapped in smaller words, and so on.
   Only the scales on screen exist. The world is measured from the word nearest the
   camera (the "anchor"), so numbers never get too large or too small to be exact. */
(() => {
'use strict';
const $ = id => document.getElementById(id), cv = $('c');
const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'});
if (!gl) { $('fail').style.display = 'grid'; return; }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- vocabulary ---------- */
const D = {};
for (const k in WORDS) { const [kind, r] = WORDS[k].split('|'); D[k] = {kind: kind.trim(), list: r.trim().toUpperCase().split(/\s+/), text: r.trim()}; }
const HOME = {CITY: 0};                       // steps from each word back to CITY
{ const back = {}; for (const k in D) for (const w of D[k].list) (back[w] = back[w] || []).push(k);
  const q = ['CITY']; while (q.length) { const x = q.shift(); for (const y of back[x] || []) if (!(y in HOME)) { HOME[y] = HOME[x] + 1; q.push(y); } } }
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
const HUE = {place: ['#2a4a8c', '#1c3264'], built: ['#1b4fc4', '#123485'], living: ['#12794a', '#0b5232'], stuff: ['#7f33bd', '#561f85'],
  atom: ['#bb2464', '#821543'], particle: ['#0b7285', '#07505e'], idea: ['#000000', '#2b2b2b']};
for (const k in HUE) HUE[k] = HUE[k].map(hex);
const hueOf = (w, d) => HUE[D[w].kind][d & 1];

/* ---------- letters: centre lines of a fat, round-ended typewriter face ---------- */
const R0 = .07, BOX = .66, ADV = .82;
const arc = (cx, cy, rx, ry, a, b) => { const n = Math.max(4, Math.ceil(Math.abs(b - a) / 15)), o = []; for (let i = 0; i <= n; i++) { const t = (a + (b - a) * i / n) * Math.PI / 180; o.push([cx + rx * Math.cos(t), cy + ry * Math.sin(t)]); } return o; };
const bowlP = [[0, 1], [.5, 1], ...arc(.5, .74, .5, .26, 75, -75), [.5, .48], [0, .48]];
const FACE = {
A: [[[0, 0], [.5, 1]], [[.5, 1], [1, 0]], [[.17, .34], [.83, .34]]],
B: [[[0, 0], [0, 1]], [[0, 1], [.5, 1], ...arc(.5, .77, .42, .23, 75, -75), [.5, .54], [0, .54]], [[.5, .54], ...arc(.5, .27, .5, .27, 75, -75), [.5, 0], [0, 0]]],
C: [arc(.5, .5, .5, .5, 48, 312)],
D: [[[0, 0], [0, 1]], [[0, 1], [.4, 1], ...arc(.4, .5, .6, .5, 75, -75), [.4, 0], [0, 0]]],
E: [[[0, 0], [0, 1]], [[0, 1], [1, 1]], [[0, .52], [.78, .52]], [[0, 0], [1, 0]]],
F: [[[0, 0], [0, 1]], [[0, 1], [1, 1]], [[0, .52], [.78, .52]]],
G: [arc(.5, .5, .5, .5, 48, 340), [[.55, .42], [1, .42]]],
H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, .52], [1, .52]]],
I: [[[.5, 0], [.5, 1]], [[.12, 1], [.88, 1]], [[.12, 0], [.88, 0]]],
J: [[[.35, 1], [1, 1]], [[.72, 1], [.72, .3], ...arc(.36, .3, .36, .3, -15, -165)]],
K: [[[0, 0], [0, 1]], [[1, 1], [0, .4]], [[.34, .6], [1, 0]]],
L: [[[0, 0], [0, 1]], [[0, 0], [1, 0]]],
M: [[[0, 0], [0, 1]], [[0, 1], [.5, .35]], [[.5, .35], [1, 1]], [[1, 1], [1, 0]]],
N: [[[0, 0], [0, 1]], [[0, 1], [1, 0]], [[1, 0], [1, 1]]],
O: [arc(.5, .5, .5, .5, 90, 450)],
P: [[[0, 0], [0, 1]], bowlP],
Q: [arc(.5, .5, .5, .5, 90, 450), [[.6, .28], [1, -.02]]],
R: [[[0, 0], [0, 1]], bowlP, [[.5, .48], [1, 0]]],
S: [[...arc(.5, .755, .48, .245, 25, 255), ...arc(.5, .255, .5, .255, 75, -155)]],
T: [[[0, 1], [1, 1]], [[.5, 1], [.5, 0]]],
U: [[[0, 1], [0, .35], ...arc(.5, .35, .5, .35, 195, 345), [1, .35], [1, 1]]],
V: [[[0, 1], [.5, 0]], [[.5, 0], [1, 1]]],
W: [[[0, 1], [.22, 0]], [[.22, 0], [.5, .7]], [[.5, .7], [.78, 0]], [[.78, 0], [1, 1]]],
X: [[[0, 0], [1, 1]], [[0, 1], [1, 0]]],
Y: [[[0, 1], [.5, .48]], [[1, 1], [.5, .48]], [[.5, .48], [.5, 0]]],
Z: [[[0, 1], [1, 1]], [[1, 1], [0, 0]], [[0, 0], [1, 0]]]};
const L = [];                                  // letter -> strokes in units of letter height, centred
for (let i = 0; i < 26; i++) L.push(FACE[String.fromCharCode(65 + i)].map(s => s.map(([u, v]) => [(u - .5) * (BOX - 2 * R0), (v - .5) * (1 - 2 * R0), 0])));
const halfW = w => (w.length * ADV - (ADV - BOX)) / 2;
const letterX = (w, i) => (i - (w.length - 1) / 2) * ADV;

/* ---------- small maths: 3x3 matrices are 9 numbers, column by column ---------- */
const {hypot, min, max, exp, abs, sqrt, PI} = Math, clamp = (x, a, b) => x < a ? a : x > b ? b : x;
const sst = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], len = a => hypot(a[0], a[1], a[2]), norm = a => mul(a, 1 / (len(a) || 1));
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const mv = (m, v) => [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]];
const tv = (m, v) => [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]];
const col = (m, i) => [m[3 * i], m[3 * i + 1], m[3 * i + 2]], cols = (a, b, c) => [...a, ...b, ...c];
const mm = (a, b) => cols(mv(a, col(b, 0)), mv(a, col(b, 1)), mv(a, col(b, 2))), tr = m => [m[0], m[3], m[6], m[1], m[4], m[7], m[2], m[5], m[8]];
const I3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const turn = (ax, a) => { const [x, y, z] = ax, c = Math.cos(a), s = Math.sin(a), k = 1 - c; return [c + x * x * k, y * x * k + z * s, z * x * k - y * s, x * y * k - z * s, c + y * y * k, z * y * k + x * s, x * z * k + y * s, y * z * k - x * s, c + z * z * k]; };
const ortho = m => { const z = norm(col(m, 2)), x = norm(cross(col(m, 1), z)); return cols(x, cross(z, x), z); };
function toward(C, T, f) {                     // turn C a fraction f of the way to T
  const M = mm(T, tr(C)), a = Math.acos(clamp((M[0] + M[4] + M[8] - 1) / 2, -1, 1)); if (a < 1e-4) return T.slice();
  let ax = [M[5] - M[7], M[6] - M[2], M[1] - M[3]]; if (len(ax) < 1e-3) ax = col(C, 2);
  return ortho(mm(turn(norm(ax), a * f), C));
}
const rng = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mixSeed = (a, b) => { let h = Math.imul(a ^ b + 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return h ^ h >>> 16; };

/* ---------- wrapping words along a tube ---------- */
function measure(P) { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + len(sub(P[i], P[i - 1]))); return s; }
function at(P, S, s) { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function wrap(P, r, h, K, next, emit, blocked) {
  const S = measure(P), Len = S[S.length - 1], gap = h * .8, lift = h * R0 * 1.8, h0 = h;
  const T0 = norm(sub(P[P.length - 1], P[0])), Z = abs(T0[2]) > .9 ? [0, 1, 0] : [0, 0, 1];
  for (let k = 0; k < K; k++) {
    const th = k * 2 * PI / K, ct = Math.cos(th), st = Math.sin(th);
    const T1 = norm(sub(at(P, S, Len * .6), at(P, S, Len * .4)));
    const dir = abs(T1[0]) > .3 ? (T1[0] * (ct > -.3 ? 1 : -1) > 0 ? 1 : -1) : (T1[1] < 0 ? 1 : -1);
    let u = k % 2 ? h * .4 : 0, tries = 0;
    while (u < Len && tries < 400) {
      tries++;
      const w = next(k); let h = h0, l = 2 * halfW(w) * h;
      const room = Len + r * .5 - u; if (l > room) { h *= room / l; l = room; if (h < h0 * .4) break; }   // the last word in a row shrinks to fit
      const s0 = dir > 0 ? u : Len - u - l, a = at(P, S, max(0, s0)), b = at(P, S, min(Len, s0 + l)), m = at(P, S, clamp(s0 + l / 2, 0, Len));
      const T = norm(sub(b, a)), N2 = norm(cross(T, Z)), Zp = cross(N2, T), O = add(mul(Zp, ct), mul(N2, st));
      const c = mul(add(a, b), .5), sag = max(0, dot(sub(m, c), O)), pos = add(c, mul(O, r + sag + lift));
      let ok = true;
      if (blocked) for (const q of [-.46, -.2, .1, .46]) if (blocked(add(pos, mul(T, q * l)))) { ok = false; break; }
      if (ok) { const X = mul(T, dir); emit(w, pos, cols(X, cross(O, X), O), h); u += l + gap; } else u += h * .9;
    }
  }
}
function segDist(p, a, b) { const d = sub(b, a), e = sub(p, a), t = clamp(dot(e, d) / dot(d, d), 0, 1); return len(sub(e, mul(d, t))); }

/* ---------- what a word is made of ---------- */
class Kids { constructor() { this.w = []; this.t = []; this.R = []; this.s = []; this.hw = []; this.of = []; }
  put(w, t, R, s, of) { this.w.push(w); this.t.push(t); this.R.push(R); this.s.push(s); this.hw.push(w === '@' ? 11 : halfW(w)); this.of.push(of || null); return this.w.length - 1; } }
const SCENE_S = .0105;
function wordKids(node) {
  const K = new Kids(), d = D[node.word], rnd = rng(node.seed), idea = d.kind === 'idea';
  for (let i = 0; i < node.word.length; i++) {
    const ox = letterX(node.word, i), st = L[node.word.charCodeAt(i) - 65];
    let n = 0, last = '';
    const next = idea ? () => d.list[n++ % d.list.length]          // a definition reads in order
      : () => { if (rnd() < .2) return last = node.word; let w, g = 0; do w = d.list[rnd() * d.list.length | 0]; while (w === last && ++g < 3); return last = w; };
    const blocked = p => { for (const s of st) for (let j = 1; j < s.length; j++) if (segDist(p, s[j - 1], s[j]) < R0 * .985) return true; return false; };
    for (const s of st) wrap(s, R0, s.length > 2 ? .037 : .04, 10, next, (w, p, R, h) => K.put(w, [p[0] + ox, p[1], p[2]], R, h), blocked);
  }
  if (node.word === 'CITY') K.scene = K.put('@', [letterX('CITY', 0) + .07, -.06, 0], I3.slice(), SCENE_S);   // the whole city stands in the mouth of its C
  return K;
}

/* ---------- the block ---------- */
let sceneCache = null;
function scene() {
  if (sceneCache) return sceneCache;
  const K = new Kids(), V = [], rnd = rng(20261227), pick = a => a[rnd() * a.length | 0]; K.at = {}; K.drift = [];
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], n = v => mul(v, -1);
  const tri = (p, q, r, nn, c) => { for (const v of [p, q, r]) V.push(...v, ...nn, ...c); };
  const quad = (o, u, v, c) => { const nn = norm(cross(u, v)), a = o, b = add(o, u), e = add(b, v), f = add(o, v); tri(a, b, e, nn, c); tri(a, e, f, nn, c); };
  const box = (x, y, z, w, h, d, c) => { quad([x, y, z + d], [w, 0, 0], [0, h, 0], c); quad([x + w, y, z], [-w, 0, 0], [0, h, 0], c); quad([x, y, z], [0, 0, d], [0, h, 0], c); quad([x + w, y, z + d], [0, 0, -d], [0, h, 0], c); quad([x, y + h, z + d], [w, 0, 0], [0, 0, -d], c); };
  const ball = (o, r, c) => { const g = (i, j) => { const a = i * PI / 5, b = j * PI / 5; return [Math.sin(a) * Math.cos(b), Math.cos(a), -Math.sin(a) * Math.sin(b)]; };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 10; j++) { const q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]; for (const f of [[0, 1, 2], [0, 2, 3]]) for (const e of f) V.push(...add(o, mul(q[e], r)), ...q[e], ...c); } };
  const tube = (P, r, c) => { for (let i = 1; i < P.length; i++) { const T = norm(sub(P[i], P[i - 1])), A = norm(cross(T, abs(T[1]) > .9 ? X : Y)), B = cross(T, A);
      for (let j = 0; j < 10; j++) { const f = k => { const a = k * PI / 5; return add(mul(A, Math.cos(a)), mul(B, Math.sin(a))); }, u = f(j), v = f(j + 1), p = P[i - 1], q = P[i];
        for (const [o, e] of [[p, u], [p, v], [q, v], [p, u], [q, v], [q, u]]) V.push(...add(o, mul(e, r)), ...e, ...c); } } for (const p of P) ball(p, r, c); };
  // one line of words set to exactly fill a width; returns its height
  const line = (ws, o, u, v, W, of, maxH, lift = .012) => { let units = 0; for (const w of ws) units += 2 * halfW(w); units += (ws.length - 1) * .55; const h = min(W / units, maxH || 9); let x = (W - h * units) / 2; const nn = cross(u, v), ids = [];
    for (const w of ws) { x += halfW(w) * h; ids.push(K.put(w, add(add(o, mul(u, x)), add(mul(v, h * .5), mul(nn, h * R0 + lift))), cols(u, v, nn), h, of)); x += (halfW(w) + .55) * h; } return [h, ids]; };
  const some = (pool, m) => { const a = []; while (a.length < m) { const w = pick(pool); if (w !== a[a.length - 1] || pool.length < 2) a.push(w); } return a; };
  const cb = HUE.built[1], cb2 = [.13, .12, .36], cg = HUE.living[1], cs = [.05, .14, .2], ct = [.03, .05, .1];
  const name = (w, x, y, z, h) => K.put(w, [x, y + h / 2, z], I3.slice(), h, null);

  // tower
  { const x = -6.4, z = -6, w = 5, d = 5, H = 13; box(x, 0, z, w, H, d, cb);
    const faces = [[[x, 0, z + d], X, w], [[x + w, 0, z + d], n(Z), d], [[x + w, 0, z], n(X), w], [[x, 0, z], Z, d]];
    faces.forEach(([o, u, W], f) => { let y = .12, i = 0, inset = .16; while (y < H - .55) { const ws = i === 0 ? ['DOOR', 'DOOR'] : i === 1 ? ['ELEVATOR', 'WALL'] : i % 3 === 0 ? ['FLOOR', 'WALL', 'FLOOR'] : ['WINDOW', 'WINDOW'];
      const [h, ids] = line(ws, add(add(o, mul(u, inset)), [0, y, 0]), u, Y, W - 2 * inset, 'TOWER', .6); if (f === 0 && y > 2 && y < 9) K.drift.push(...ids); y += h * 1.16; i++; } });
    let zz = z + d - .2; while (zz > z + .5) { const [h] = line(some(['ROOF'], 3), [x + .15, H, zz], X, n(Z), w - .3, 'TOWER'); zz -= h * 1.2; }
    name('TOWER', x + w / 2, H + .06, z + d - .4, 1.15); K.at.TOWER = [[x + w / 2, 7, z + d], 15]; }
  // shop
  { const x = 1.7, z = -5.4, w = 5.6, d = 4, H = 2.9; box(x, 0, z, w, H, d, cb2);
    [[[x, 0, z + d], X, w], [[x + w, 0, z + d], n(Z), d], [[x + w, 0, z], n(X), w], [[x, 0, z], Z, d]].forEach(([o, u, W], f) => { let y = .1; for (const ws of [['DOOR', 'SHELF', 'DOOR'], ['WINDOW', 'WINDOW'], ['SHELF', 'DOOR', 'SHELF'], ['WINDOW', 'WINDOW'], ['SIGN', 'SIGN', 'SIGN']]) { const [h, ids] = line(ws, add(add(o, mul(u, .14)), [0, y, 0]), u, Y, W - .28, 'SHOP', .56); if (!f) K.drift.push(...ids); y += h * 1.12; if (y > H - .3) break; } });
    name('SHOP', x + w / 2, H + .05, z + d - .4, 1.1); K.at.SHOP = [[x + w / 2, 1.6, z + d], 8]; }
  // car
  { const x = 2.4, z = 5.4, w = 4.2, y0 = .42; box(x, y0, z, w, .78, 1.8, [.5, .08, .27]); box(x + .95, y0 + .78, z + .15, 2.3, .72, 1.5, [.36, .05, .2]);
    const side = (o, u, W, ws, hh) => { const [h, ids] = line(ws, o, u, Y, W, 'CAR', hh); if (u === X) K.drift.push(...ids); return h; };
    for (const [zz, u, x0, x1] of [[z + 1.8, X, x, x + .95], [z, n(X), x + w, x + 3.25]]) { const s = u === X ? 1 : -1;
      let y = y0 + .05; y += side([x0 + s * .08, y, zz], u, w - .16, ['ENGINE', 'DOOR', 'DOOR', 'SEAT']) * 1.15; side([x0 + s * .08, y, zz], u, w - .16, ['ENGINE', 'DOOR', 'MIRROR']); 
      const zc = u === X ? zz - .15 : zz + .15; side([x1 + s * .06, y0 + .84, zc], u, 2.18, ['WINDOW']); }
    side([x, y0 + .1, z + .1], Z, 1.6, ['ENGINE']); side([x + w, y0 + .1, z + 1.7], n(Z), 1.6, ['ENGINE']);
    for (const wx of [x + .8, x + w - .8]) for (const f of [1, 0]) { const zz = f ? z + 1.82 : z - .02; tube([[wx, .42, f ? zz - .3 : zz + .3], [wx, .42, zz]], .42, [.06, .03, .08]);
      const u = f ? X : n(X); let y = .08; for (const [ws, W] of [[['TIRE'], .5], [['WHEEL'], .72], [['TIRE'], .5]]) { const [h] = line(ws, add([wx, y, zz], add(mul(u, -W / 2), mul(cross(u, Y), .42))), u, Y, W, 'CAR'); y += h * 1.35; } }
    name('CAR', x + 2.1, y0 + 1.52, z + .9, .85); K.at.CAR = [[x + 2.1, 1, z + 1.8], 6]; }
  // person
  { const i0 = K.w.length, v0 = V.length, x = .1, z = 1, c = cg, seq = ws => { let i = 0; return () => ws[i++ % ws.length]; }, W = (P, r, h, k, ws) => { tube(P, r, c); wrap(P, r, h, k, seq(ws), (w, p, R, hh) => { const id = K.put(w, p, R, hh, 'PERSON'); if (R[8] > .9 && hh > .07) K.drift.push(id); }); };
    const y = .08; W([[x, y + 1.55, z], [x, y + .95, z]], .24, .1, 12, ['COAT', 'HEART', 'BUTTON']);
    W([[x - .12, y + .9, z], [x - .16, y + .06, z]], .1, .07, 8, ['COAT', 'SHOE', 'SKIN']); W([[x + .12, y + .9, z], [x + .16, y + .06, z]], .1, .07, 8, ['COAT', 'SKIN', 'SHOE']);
    W([[x - .3, y + 1.58, z], [x - .46, y + 1.1, z + .02], [x - .4, y + .78, z + .2]], .075, .055, 8, ['SKIN', 'COAT', 'HAND']); W([[x + .3, y + 1.58, z], [x + .5, y + 1.95, z + .05], [x + .56, y + 2.3, z + .1]], .075, .055, 8, ['SKIN', 'HAND', 'FINGER']);
    W([[x, y + 1.99, z], [x, y + 2.09, z]], .21, .1, 10, ['A']); for (let i = K.w.length - 1; i >= 0 && K.w[i] === 'A'; i--) { K.w.pop(); K.t.pop(); K.R.pop(); K.s.pop(); K.hw.pop(); K.of.pop(); K.drift = K.drift.filter(q => q !== i); }
    ['HEAD', 'EYE', 'MIND', 'BRAIN', 'HEAD', 'SKIN'].forEach((w, i) => { for (const [dy, h] of [[.12, .08], [0, .1], [-.12, .08]]) { const a = i * PI / 3, O = [Math.sin(a), 0, Math.cos(a)], w2 = ['HEAD', 'EYE', 'MIND', 'BRAIN', 'SKIN', 'HEAD'][(i * 2 + (dy > 0 ? 0 : dy < 0 ? 2 : 1)) % 6], hh = min(h, .2 / halfW(w2) / 2 * 1.1); const id = K.put(w2, add([x, y + 2.04 + dy, z], mul(O, .235)), cols([Math.cos(a), 0, -Math.sin(a)], Y, O), hh, 'PERSON'); if (!i) K.drift.push(id); } });
    name('PERSON', x, y + 2.55, z, .34); const g = 1.55; for (let i = i0; i < K.w.length; i++) { const t = K.t[i]; K.t[i] = [x + (t[0] - x) * g, t[1] * g, z + (t[2] - z) * g]; K.s[i] *= g; } for (let i = v0; i < V.length; i += 9) { V[i] = x + (V[i] - x) * g; V[i + 1] *= g; V[i + 2] = z + (V[i + 2] - z) * g; } K.at.PERSON = [[x, 1.9, z], 6]; }
  // tree
  { const x = 8.5, z = .9, g = [.04, .3, .19], b = [.17, .1, .3]; const W = (P, r, h, k, ws) => { tube(P, r, b); let i = 0; wrap(P, r, h, k, () => ws[i++ % ws.length], (w, p, R, hh) => K.put(w, p, R, hh, 'TREE')); };
    W([[x, 3.4, z], [x + .1, 1.6, z], [x, 0, z]], .32, .17, 9, ['BARK', 'TRUNK', 'WOOD']); W([[x, 3.1, z], [x - 1.1, 4.3, z + .3]], .15, .1, 8, ['BRANCH', 'WOOD']); W([[x, 3.1, z], [x + 1, 4.4, z - .2]], .15, .1, 8, ['BRANCH', 'WOOD']);
    for (const [cx, cy, cz, r] of [[0, 5.4, 0, 1.55], [-1.35, 4.7, .35, 1.1], [1.3, 4.75, -.2, 1.15], [.1, 6.7, -.1, 1]]) { const c = [x + cx, cy, z + cz]; ball(c, r * .93, g);
      const N = Math.round(r * r * 62); for (let i = 0; i < N; i++) { const yy = 1 - 2 * (i + .5) / N, q = sqrt(1 - yy * yy), a = i * 2.39996, O = [q * Math.sin(a), yy, q * Math.cos(a)]; if (abs(yy) > .93) continue; const u = norm(cross(Y, O)), h = .17 + .09 * rnd(); const id = K.put('LEAF', add(c, mul(O, r + .02)), cols(u, cross(O, u), O), h, 'TREE'); if (O[2] > .9) K.drift.push(id); } }
    name('TREE', x, 7.95, z, .8); K.at.TREE = [[x, 4.2, z + 1.4], 9]; }
  // lamp
  { const x = -4.9, z = 2.2; let i = 0; const P = [[x, 4.6, z], [x, 0, z]]; tube(P, .1, cb); wrap(P, .1, .1, 6, () => ['LAMP', 'WIRE', 'STEEL'][i++ % 3], (w, p, R, h) => K.put(w, p, R, h, 'LAMP')); ball([x, 4.95, z], .42, [.35, .18, .55]);
    for (let k = 0; k < 8; k++) for (const [dy, h] of [[-.17, .11], [0, .13], [.17, .11]]) { const a = k * PI / 4, O = [Math.sin(a), 0, Math.cos(a)], r = sqrt(.44 * .44 - dy * dy); K.put(dy ? 'BULB' : 'LIGHT', add([x, 4.95 + dy, z], mul(O, r + .02)), cols([Math.cos(a), 0, -Math.sin(a)], Y, O), h * .7, 'LAMP'); }
    K.at.LAMP = [[x, 4.6, z], 5]; }
  // ground: pavement, curb, street
  { const x0 = -11.5, W = 26; quad([x0, 0, 3.6], [W, 0, 0], [0, 0, -13], cs); quad([x0, 0, 15.4], [W, 0, 0], [0, 0, -11.8], ct); let z = 3.45, r = 0;
    while (z > -9) { const [h] = line(r++ % 3 === 0 ? some(['PAVEMENT'], 6) : some(['PAVEMENT', 'STONE', 'CONCRETE', 'SAND', 'GUM'], 7), [x0 + .1, 0, z], X, n(Z), W - .2, 'PAVEMENT', 0, .004); z -= h * 1.16; }
    z = 15.3; r = 0; while (z > 3.9) { const [h, ids] = line(z < 4.5 ? some(['CURB'], 9) : some(r++ % 2 ? ['STREET'] : ['STREET', 'TAR', 'STONE', 'PAINT'], 6), [x0 + .1, 0, z], X, n(Z), W - .2, 'STREET', 0, .004); if (r === 6) K.drift.push(ids[2], ids[3]); z -= h * 1.16; }
    K.at.PAVEMENT = [[-1, 0, 2], 8]; K.at.STREET = [[0, 0, 7], 8]; }
  // clouds
  for (const [cx, cy, sc] of [[2.6, 14.5, 1], [-6.5, 18.2, .8], [7.5, 11.2, .7], [3.5, 20, .7]]) [[2, .1], [4, 0], [5, .1], [3, -.2]].forEach(([m, o], i) => { const h = .46 * sc, ws = some(['CLOUD', 'WATER', 'AIR', 'DUST', 'CLOUD'], m), u = ws.reduce((a, w) => a + 2 * halfW(w) + .5, 0) * h; line(ws, [cx - u / 2 + o, cy - i * h * 1.15, -9], X, Y, u, 'CLOUD', h); });
  K.at.CLOUD = [[2.6, 14, -9], 9];
  K.solid = new Float32Array(V); return sceneCache = K;
}

/* ---------- the tree of things, made as it is seen ---------- */
const made = new Set();
class Node { constructor(word, seed, depth) { this.word = word; this.seed = seed; this.depth = depth; this.parent = null; this.ci = -1; this.kids = null; this.nodes = new Map(); this.buf = null; this.t = 0; this.seen = 0; this.scene = word === '@'; } }
function grow(n) {
  if (n.kids) return n.kids;
  n.kids = n.scene ? scene() : wordKids(n); const K = n.kids; let c = 0; for (const w of K.w) if (w !== '@') c += w.length;
  const a = new Float32Array(c * 10); let o = 0;
  for (let i = 0; i < K.w.length; i++) { const w = K.w[i]; if (w === '@') continue; const R = K.R[i], s = K.s[i], t = K.t[i]; for (let j = 0; j < w.length; j++) { const x = letterX(w, j) * s; a.set([t[0] + R[0] * x, t[1] + R[1] * x, t[2] + R[2] * x, R[0] * s, R[1] * s, R[2] * s, R[3] * s, R[4] * s, R[5] * s, w.charCodeAt(j) - 65], o); o += 10; } }
  n.buf = gl.createBuffer(); n.count = c; n.vao = gl.createVertexArray(); gl.bindVertexArray(n.vao);
  gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, n.buf); gl.bufferData(gl.ARRAY_BUFFER, a, gl.STATIC_DRAW);
  [[1, 3, 0], [2, 3, 12], [3, 3, 24], [4, 1, 36]].forEach(([l, z, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 40, off); gl.vertexAttribDivisor(l, 1); });
  gl.bindVertexArray(null); made.add(n); return K;
}
function child(n, k) { let c = n.nodes.get(k); if (c) return c; const K = grow(n); c = new Node(K.w[k], mixSeed(n.seed, k + 1), n.depth + 1); c.parent = n; c.ci = k; c.R = K.R[k]; c.s = K.s[k]; c.p = K.t[k]; n.nodes.set(k, c); return c; }
function above(n) {                            // outward has no end either: find a word that contains this one
  if (n.parent) return n.parent;
  const w = n.scene ? 'CITY' : n.word, opts = n.scene ? ['CITY'] : Object.keys(D).filter(k => k !== w && D[k].list.includes(w)); const rnd = rng(mixSeed(n.seed, 77)), order = opts.sort(() => rnd() - .5);
  for (const o of order) for (let a = 0; a < 6; a++) { const p = new Node(o, mixSeed(n.seed, 100 + a), n.depth - 1), K = grow(p); let k = -1, best = -1; K.w.forEach((x, i) => { if (x === (n.scene ? '@' : w)) { const q = K.R[i][8] + K.R[i][0] * .5; if (q > best) { best = q; k = i; } } }); if (k < 0) continue; n.parent = p; n.ci = k; n.R = K.R[k]; n.s = K.s[k]; n.p = K.t[k]; p.nodes.set(k, n); p.t = 1; return p; }
  return null;
}
function tidy(frame) { const chain = new Set(); for (let n = anchor; n; n = n.parent) chain.add(n);
  for (const n of made) if (frame - n.seen > 150 && n !== anchor && n !== nearest) { gl.deleteBuffer(n.buf); gl.deleteVertexArray(n.vao); n.kids = null; n.buf = null; n.t = 0; for (const [k, c] of n.nodes) if (!chain.has(c)) n.nodes.delete(k); made.delete(n); } }

/* ---------- drawing ---------- */
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
  const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return {p, u}; };
const SKY = `uniform vec3 uBg,uUp;uniform float uSky;uniform vec3 uFog;
vec3 back(vec3 d){float h=dot(normalize(d),uUp);vec3 s=mix(vec3(.62,.2,.47),vec3(.36,.2,.6),smoothstep(-.02,.22,h));s=mix(s,vec3(.09,.15,.45),smoothstep(.2,.75,h));s=mix(vec3(.05,.07,.16),s,smoothstep(-.06,.0,h));return mix(uBg,s,uSky);}
vec3 far(vec3 c,vec3 v){float f=max(uFog.z,smoothstep(uFog.x,uFog.y,log(length(v))));return mix(c,back(v),f);}`;
const VIEW = `uniform mat3 uV;uniform vec3 uT;uniform vec4 uP;out vec3 v;vec4 put(vec3 p){v=uV*p+uT;return vec4(v.x*uP.x,v.y*uP.y,v.z*uP.z+uP.w,-v.z);}`;
const pSky = prog(`layout(location=0) in vec2 a;out vec2 q;void main(){q=a*1.6;gl_Position=vec4(a*1.6,.9999,1.);}`, `in vec2 q;out vec4 o;uniform vec4 uP;${SKY}void main(){o=vec4(back(vec3(q/uP.xy,-1.)),1.);}`);
const pGlyph = prog(`layout(location=0) in vec2 a;layout(location=1) in vec3 aP;layout(location=2) in vec3 aR;layout(location=3) in vec3 aU;layout(location=4) in float aG;
uniform vec3 uCam;out vec2 q;out vec2 uv;${VIEW}void main(){q=a;vec2 c=vec2(mod(aG,8.),floor(aG/8.));uv=(c+vec2(a.x,-a.y)/1.25+.5)/vec2(8.,4.);
if(dot(normalize(cross(aR,aU)),normalize(uCam-aP))<.07){gl_Position=vec4(2.,2.,2.,1.);v=vec3(0.);return;}gl_Position=put(aP+aR*a.x+aU*a.y);}`,
`in vec2 q,uv;in vec3 v;out vec4 o;uniform sampler2D uA;${SKY}void main(){float d=(texture(uA,uv).r-.5)*.4;vec2 f=fwidth(q);float w=max(length(f)*.75,1e-5);float a=clamp(d/w+.5,0.,1.);a=min(1.,a*(1.+.8*smoothstep(.05,.3,w)));if(a<.03)discard;o=vec4(far(vec3(1.),v),a);}`);
const pTube = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;uniform float uX;out vec3 nn;${VIEW}void main(){nn=n;gl_Position=put(a+vec3(uX,0.,0.));}`,
`in vec3 nn,v;out vec4 o;uniform vec3 uC;uniform float uMix;${SKY}void main(){vec3 n=normalize(nn);float l=.66+.34*max(0.,dot(n,normalize(vec3(.25,.5,.83))));o=vec4(far(mix(vec3(1.),uC*l,uMix),v),1.);}`);
const pSolid = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 c;out vec3 cc;${VIEW}void main(){cc=c*(.6+.4*max(0.,dot(n,normalize(vec3(.5,.55,.67)))));gl_Position=put(a);}`, `in vec3 cc,v;out vec4 o;${SKY}void main(){o=vec4(far(cc,v),1.);}`);
const quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); { const h = .625; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-h, -h, h, -h, -h, h, h, h]), gl.STATIC_DRAW); }
const skyVao = gl.createVertexArray(); gl.bindVertexArray(skyVao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
{ // letter atlas: distance from each pixel to the edge of the stroke
  const c = 80, W = c * 8, H = c * 4, px = new Uint8Array(W * H);
  for (let g = 0; g < 26; g++) for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) { const p = [((x + .5) / c - .5) * 1.25, -((y + .5) / c - .5) * 1.25, 0]; let d = 9; for (const s of L[g]) for (let j = 1; j < s.length; j++) d = min(d, segDist(p, s[j - 1], s[j])); px[((g >> 3) * c + y) * W + (g & 7) * c + x] = clamp(((R0 - d) / .4 + .5) * 255, 0, 255); }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, W, H, 0, gl.RED, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 3); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
}
const MESH = L.map(strokes => { // each letter as solid tubes
  const V = [], N = 14; const f = (A, B, k) => { const a = k * 2 * PI / N; return add(mul(A, Math.cos(a)), mul(B, Math.sin(a))); };
  const ball = o => { const g = (i, j) => { const a = i * PI / 7, b = j * 2 * PI / N; return [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)]; }; for (let i = 0; i < 7; i++) for (let j = 0; j < N; j++) for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const e = g(i + p, j + q); V.push(...add(o, mul(e, R0 * 1.035)), ...e); } };
  for (const s of strokes) { const tan = i => norm(sub(s[min(i + 1, s.length - 1)], s[max(i - 1, 0)])), B = [0, 0, 1];
    for (let i = 1; i < s.length; i++) { const A0 = norm(cross(tan(i - 1), B)), A1 = norm(cross(tan(i), B)); for (let k = 0; k < N; k++) { const a = f(A0, B, k), b = f(A0, B, k + 1), c = f(A1, B, k + 1), d = f(A1, B, k); for (const [o, e] of [[s[i - 1], a], [s[i - 1], b], [s[i], c], [s[i - 1], a], [s[i], c], [s[i], d]]) V.push(...add(o, mul(e, R0 * 1.035)), ...e); } }
    ball(s[0]); ball(s[s.length - 1]); }
  const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); return {vao, n: V.length / 6};
});
let solidVao = null, solidN = 0;
function solid() { if (solidVao) return; const S = scene().solid; solidVao = gl.createVertexArray(); gl.bindVertexArray(solidVao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, S, gl.STATIC_DRAW); for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 36, 12 * i); } solidN = S.length / 9; }

/* ---------- camera ---------- */
let ease = 1, slow = 0, cap = 2, W = 1, H = 1, dpr = 1, F = 1, tanV = .55, tanH = .3;
let anchor = new Node('@', 1227, 1000), p = [0, 0, 0], C = I3.slice(), focus = 10, frame = 0, nearest = null, drawn = [], bg = [0, 0, 0], skyW = 1, up = [0, 1, 0];
const levels = () => anchor.depth - 1000;
function size() { dpr = min(devicePixelRatio || 1, cap); W = cv.width = Math.round(cv.clientWidth * dpr); H = cv.height = Math.round(cv.clientHeight * dpr); tanV = W < H ? .6 : .5; tanH = tanV * W / H; F = H / 2 / tanV; }
function scenePose() { const d = max(9.3 / tanH, 12.5 / tanV) + 2, a = .13; return {p: [1.6, 7.4 + d * Math.sin(a), d], R: turn([1, 0, 0], -a)}; }
size(); addEventListener('resize', size); { const s = scenePose(); p = s.p; C = s.R; }

function rebase() {                           // follow the word being flown to, or the nearest one
  const lead = fly ? fly.g.n : nearest, path = new Set(); for (let n = lead; n; n = n.parent) path.add(n);
  for (let g = 0; g < 40; g++) {
    const known = path.has(anchor); let c = null;
    if (known) for (const n of anchor.nodes.values()) if (path.has(n) && n.kids && dist(n, p) < (n.scene ? 70 : 6)) c = n;
    if (c) { p = into(c, p); C = mm(tr(c.R), C); if (fly && fly.from) fly.from = into(c, fly.from); anchor = c; continue; }
    if (!known && lead && anchor.parent || (anchor.scene ? len(p) > 110 : boxD(p, halfW(anchor.word)) > 26)) { const q = above(anchor); if (!q) return; c = anchor; p = add(mul(mv(c.R, p), c.s), c.p); C = mm(c.R, C); if (fly && fly.from) fly.from = add(mul(mv(c.R, fly.from), c.s), c.p); anchor = q; if (!c.t) c.t = 1; grow(q); continue; }
    return;
  }
}
const into = (c, q) => mul(tv(c.R, sub(q, c.p)), 1 / c.s), dist = (c, q) => { q = into(c, q); return c.scene ? len(q) : boxD(q, halfW(c.word)); };
const boxD = (q, hw) => hypot(max(abs(q[0]) - hw, 0), max(abs(q[1]) - .5, 0), q[2]);

function look(dt) {                            // decide what exists this frame
  drawn = []; let births = 3, near = 1e30; const cd = dpr * ease, e0 = 50 * cd, e1 = 170 * cd;
  let top = anchor, tp = p, tC = C, U = 1, up3 = 0; if (!anchor.scene || len(p) > 34) { const a = above(anchor); if (a) above(a); }
  while (up3 < 3 && top.parent) { const c = top; if (c.scene && skyW > .995) break; tp = add(mul(mv(c.R, tp), c.s), c.p); tC = mm(c.R, tC); U /= c.s; top = c.parent; up3++; if (!top.kids) grow(top); }
  const sH = 1 / hypot(1, tanH), sV = 1 / hypot(1, tanV);
  const chain = new Set(); for (let n = anchor; n; n = n.parent) chain.add(n);
  const walk = (n, q, M, U, outer) => {
    const K = grow(n); n.seen = frame; drawn.push({n, p: q, C: M, U, outer}); const list = [];
    const bx = M[6], by = M[7], bz = M[8], rx = M[0], ry = M[1], rz = M[2], ux = M[3], uy = M[4], uz = M[5];
    for (let i = 0; i < K.w.length; i++) {
      const t = K.t[i], s = K.s[i], hw = K.hw[i], sc = K.w[i] === '@', rad = sc ? s * 17 : s * (hw + .55), x = t[0] - q[0], y = t[1] - q[1], z = t[2] - q[2];
      const z1 = -(x * bx + y * by + z * bz); if (z1 < -rad) { if (n.nodes.has(i)) fade(n.nodes.get(i), dt, chain); continue; }
      const cdv = sqrt(x * x + y * y + z * z), inView = (abs(x * rx + y * ry + z * rz) - z1 * tanH) * sH < rad && (abs(x * ux + y * uy + z * uz) - z1 * tanV) * sV < rad;
      const c = n.nodes.get(i); if (!inView && !(c && chain.has(c))) { if (c) fade(c, dt, chain); continue; }
      if (F * s / max(cdv - rad, 1e-12) < (sc ? .3 * cd : e0) && cdv - rad > 0) { if (cdv - rad < near / U) { near = (cdv - rad) * U; nearest = n; } if (c) fade(c, dt, chain); continue; }
      const R = K.R[i], lq = [-(R[0] * x + R[1] * y + R[2] * z) / s, -(R[3] * x + R[4] * y + R[5] * z) / s, -(R[6] * x + R[7] * y + R[8] * z) / s];
      const d = sc ? max(len(lq) - 14, .5) : max(boxD(lq, hw), 1e-3); if (!sc && max(d, .02) * s * U < near) { near = max(d, .02) * s * U; nearest = n; }
      list.push([i, F / d, lq, sc]);
    }
    list.sort((a, b) => b[1] - a[1]);
    for (const [i, px, lq, sc] of list) { const goal = sc ? 1 : sst(e0, e1, px); let c = n.nodes.get(i);
      if (goal <= 0) { if (c) fade(c, dt, chain); continue; } if (drawn.length > 80 / ease) break;
      if (!c || !c.kids) { if (births <= 0 && !(c && chain.has(c))) continue; births--; c = child(n, i); grow(c); }
      c.t += clamp(goal - c.t, -3 * dt, 3 * dt); if (chain.has(c) && c !== anchor && goal > .9) c.t = max(c.t, goal);
      if (c.t > .002) walk(c, lq, mm(tr(c.R), M), U * c.s, outer && !c.scene); }
  };
  let inScene = false; for (let n = anchor, i = 0; n && i < 4; n = n.parent, i++) if (n.scene) inScene = true;
  walk(top, tp, tC, U, inScene && !top.scene);
  focus = near < 1e29 ? near : focus;
  // the backdrop: sky while a city is near, otherwise the colour of what surrounds you
  let want = 0, q = p, M = C, n = anchor; for (let i = 0; i < 3 && n; i++) { if (n.scene) { up = tv(M, [0, 1, 0]); want = i === 0 ? 1 - sst(48, 75, len(q)) : 1; break; } if (!n.parent) break; q = add(mul(mv(n.R, q), n.s), n.p); M = mm(n.R, M); n = n.parent; }
  const k = 1 - exp(-dt * 2.2); skyW += clamp(want - skyW, -dt * 1.4, dt * 1.4);
  let s = anchor; for (let i = 0; i < 1 && s.parent && !s.parent.scene; i++) s = s.parent; const g = s.scene ? HUE.place[1] : hueOf(s.word, s.depth); for (let i = 0; i < 3; i++) bg[i] += (g[i] - bg[i]) * k;
}
function fade(c, dt, chain) { if (!chain.has(c)) c.t = max(0, c.t - 3 * dt); }

function draw() {
  gl.viewport(0, 0, W, H); const nr = max(focus * .12, 1e-9), fr = focus * 6e4, P = [1 / tanH, 1 / tanV, -(fr + nr) / (fr - nr), -2 * fr * nr / (fr - nr)];
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const fx = Math.log(focus * 2500), fy = Math.log(focus * 3e4);
  const begin = g => { gl.useProgram(g.p); gl.uniform4f(g.u.uP, ...P); gl.uniform3f(g.u.uBg, ...bg); gl.uniform3f(g.u.uUp, ...up); gl.uniform1f(g.u.uSky, skyW); };
  const place = (g, e) => { const c = e.C, U = e.U, T = tv(c, e.p); gl.uniformMatrix3fv(g.u.uV, false, [c[0] * U, c[3] * U, c[6] * U, c[1] * U, c[4] * U, c[7] * U, c[2] * U, c[5] * U, c[8] * U]); gl.uniform3f(g.u.uT, -T[0] * U, -T[1] * U, -T[2] * U); gl.uniform3f(g.u.uFog, fx, fy, e.outer ? skyW : 0); };
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.depthMask(false); begin(pSky); gl.bindVertexArray(skyVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
  for (const e of drawn) if (e.n.scene) { solid(); begin(pSolid); place(pSolid, e); gl.bindVertexArray(solidVao); gl.drawArrays(gl.TRIANGLES, 0, solidN); }
  begin(pTube); for (const e of drawn) if (!e.n.scene) { place(pTube, e); const w = e.n.word; gl.uniform3f(pTube.u.uC, ...hueOf(w, e.n.depth)); gl.uniform1f(pTube.u.uMix, e.n.t); for (let i = 0; i < w.length; i++) { const m = MESH[w.charCodeAt(i) - 65]; gl.uniform1f(pTube.u.uX, letterX(w, i)); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); } }
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); begin(pGlyph); for (const e of drawn) { place(pGlyph, e); gl.uniform3f(pGlyph.u.uCam, ...e.p); gl.bindVertexArray(e.n.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, e.n.count); }
  gl.bindVertexArray(null);
}

/* ---------- pointing at words ---------- */
const ray = (x, y) => norm([(x / cv.clientWidth * 2 - 1) * tanH, (1 - y / cv.clientHeight * 2) * tanV, -1]);
function pick(x, y, minPx, pad = 0) {
  const r = ray(x, y); let best = null;
  for (const e of drawn) { const K = e.n.kids, d = mv(e.C, r); if (!K) continue; for (let i = 0; i < K.w.length; i++) { if (K.w[i] === '@') continue; const R = K.R[i], dn = R[6] * d[0] + R[7] * d[1] + R[8] * d[2]; if (dn > -.02) continue; const t = K.t[i], v = [t[0] - e.p[0], t[1] - e.p[1], t[2] - e.p[2]], u = (R[6] * v[0] + R[7] * v[1] + R[8] * v[2]) / dn; if (u <= 0 || best && u * e.U >= best.d) continue;
      const s = K.s[i], px = F * s / u / dpr; if (px < minPx) continue; const h = [d[0] * u - v[0], d[1] * u - v[1], d[2] * u - v[2]], a = (R[0] * h[0] + R[1] * h[1] + R[2] * h[2]) / s, b = (R[3] * h[0] + R[4] * h[1] + R[5] * h[2]) / s, g = pad / px; if (abs(a) > K.hw[i] + .2 + g || abs(b) > .6 + g) continue; best = {n: e.n, k: i, d: u * e.U, px, a}; } }
  return best;
}
function frameOf(n) {                          // a node's frame, measured from the anchor
  const path = new Map(); let i = 0; for (let a = anchor; a; a = a.parent) path.set(a, i++);
  let R = I3, s = 1, t = [0, 0, 0]; while (n && !path.has(n)) { t = add(mul(mv(n.R, t), n.s), n.p); R = mm(n.R, R); s *= n.s; n = n.parent; } if (!n) return null;
  const down = []; for (let a = anchor; a !== n; a = a.parent) down.push(a); while (down.length) { const c = down.pop(); t = mul(tv(c.R, sub(t, c.p)), 1 / c.s); R = mm(tr(c.R), R); s /= c.s; } return {R, s, t};
}
function poseOf(g) {                           // where to stand to read something
  const f = frameOf(g.n); if (!f) return null; let R, q, s = f.s;
  const inS = (o, M) => { R = mm(f.R, M); q = add(mul(mv(f.R, o), s), f.t); };
  if (g.thing) { const [o, d] = g.n.kids.at[g.thing], flat = g.thing === 'PAVEMENT' || g.thing === 'STREET'; const M = turn([1, 0, 0], flat ? -.7 : -.08); inS(add(o, mul(col(M, 2), d * max(1, .5 / tanH))), M); return {p: q, R, fit: d * s}; }
  if (g.k == null) { const v = scenePose(); inS(v.p, v.R); return {p: q, R, fit: 20 * s}; }
  const K = grow(g.n); if (K.w[g.k] === '@') { const v = scenePose(), M = K.R[g.k]; inS(add(K.t[g.k], mul(mv(M, v.p), K.s[g.k])), mm(M, v.R)); return {p: q, R, fit: 20 * s * K.s[g.k]}; }
  const full = max(K.hw[g.k] * 1.12 / tanH, 1 / tanV), d = (g.a == null ? full : min(full, F / dpr / 270)) * K.s[g.k]; inS(add(add(K.t[g.k], mul(col(K.R[g.k], 0), (g.a || 0) * K.s[g.k])), mul(col(K.R[g.k], 2), d)), K.R[g.k]); return {p: q, R, fit: d * s};
}

/* ---------- moving ---------- */
let drift = !still, fly = null, idle = 0, rest = 0, recent = [];
const goTo = g => { back = null; const from = fly && poseOf(fly.g); fly = {g, w: 0, from: from ? from.p : null}; };
function choose(n) {                           // the next word to fall into
  const K = grow(n);
  if (n.scene) { if (frame < 300) { const w = K.drift.filter(i => K.w[i] === 'WINDOW' && K.of[i] === 'TOWER'); return w[w.length >> 1]; } const c = K.drift.filter(i => !recent.includes(K.w[i])); return (c.length ? c : K.drift)[Math.random() * (c.length || K.drift.length) | 0]; }
  if (K.scene != null) return K.scene;
  const f = frameOf(n), q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), Cn = mm(tr(f.R), C); let best = -1, bs = -1e9;
  for (let i = 0; i < K.w.length; i++) { const w = K.w[i], R = K.R[i], t = K.t[i]; if (w === n.word || R[8] < .9 || w.length < 2) continue;
    let s = Math.random() * 1.6 - hypot(t[0] - q[0], t[1] - q[1]) * .9 - 7 * (1 - dot(col(R, 0), col(Cn, 0))); if (recent.includes(w)) s -= 1.2; if (D[n.word].kind === 'idea') s += (HOME[n.word] - HOME[w]) * 1.3; if (s > bs) { bs = s; best = i; } }
  return best < 0 ? 0 : best;
}
function advance(g) { const K = g.n.kids || grow(g.n), n = child(g.n, g.k); if (n.scene) recent = []; else { recent.push(K.w[g.k]); if (recent.length > 7) recent.shift(); } goTo({n, k: choose(n)}); }
function move(dt) {
  if (!fly) { idle += dt; if (!held && !drift && idle > .12) settle(dt); if (drift && !held && idle > (frame < 90 ? 1.2 : 1.6)) { const h = anchor.scene && len(p) < 60 ? null : pick(cv.clientWidth / 2, cv.clientHeight / 2, 26, 20); goTo(h ? {n: h.n, k: h.k} : {n: anchor, k: choose(anchor)}); } return; }
  idle = 0; if (rest > 0) { rest -= dt; return; } const g = poseOf(fly.g); if (!g) { fly = null; return; }
  fly.w = min(1, fly.w + dt / 1.6); const e = sst(0, 1, fly.w), P = fly.from ? add(mul(fly.from, 1 - e), mul(g.p, e)) : g.p;
  const v = sub(P, p), l = len(v), fast = fly.user ? 1.5 : .75, step = min(l * (1 - exp(-fast * (fly.from ? 1 : .1 + .9 * e) * dt)), focus * (exp(2.4 * dt) - 1) * (fly.user ? 1.6 : 1) + g.fit * .02 * dt);
  if (l > 0) p = add(p, mul(v, step / l)); C = toward(C, g.R, 1 - exp(-dt * (fly.user ? 2 : 1.3)));
  const left = len(sub(g.p, p)) / g.fit;
  if (left < (drift && !fly.stay ? .07 : .02) && fly.w >= .6) { if (drift && !fly.stay && fly.g.k != null) { advance(fly.g); fly.from = null; rest = 1.5; } else { fly = null; idle = -2; } }
}
const center = () => pick(cv.clientWidth / 2, cv.clientHeight / 2, 0) ;
function closest(x, y) {                       // nothing under the finger: the word nearest to it on screen
  let best = null, bd = 1e30; const fx = cv.clientWidth / 2, fy = cv.clientHeight / 2, g = F / dpr;
  for (const e of drawn) { const K = e.n.kids; if (!K) continue; for (let i = 0; i < K.w.length; i++) { const v = sub(K.t[i], e.p), R = K.R[i]; if (K.w[i] !== '@' && R[6] * v[0] + R[7] * v[1] + R[8] * v[2] >= 0) continue; const q = tv(e.C, v), z = -q[2]; if (z <= 0 || g * K.s[i] / z < 2 || g * K.s[i] / z > 150) continue; const d = hypot(fx + q[0] / z * g - x, fy - q[1] / z * g - y) + 60 * max(0, Math.log2(z * e.U / max(focus, 1e-12)) - 3); if (d < bd) { bd = d; best = {n: e.n, k: i, to: mul(mv(C, q), e.U)}; } } }
  return best; }
const THINGS = ['TOWER', 'SHOP', 'CAR', 'PERSON', 'TREE'];
function wider(g) {                            // the thing that this thing is part of
  if (g.thing) return {n: g.n, k: null};
  if (g.n.scene && g.k != null) { const of = grow(g.n).of[g.k]; return THINGS.includes(of) ? {n: g.n, thing: of} : {n: g.n, k: null}; }
  let n = g.n; if (n.scene) n = above(n); const q = n && above(n); if (n && !n.kids) grow(n); return q ? {n: q, k: n.ci} : null;
}
const nameOf = g => g.thing || (g.k == null ? 'CITY' : grow(g.n).w[g.k]);
let back = null;                               // the view being backed out to, held until it is reached
function outward(g = trail[0] && trail[0].g) { // the first wider view that is really further back than here
  for (let i = 0; g && i < 40; i++) { const q = poseOf(g); if (q && dot(sub(q.p, p), col(q.R, 2)) > q.fit * .15) return g; g = wider(g); } return g;
}
function zoom(f, x, y) {
  if (f > 1) {                                 // backing out retraces the way in, and levels the view as it goes
    const g = back = outward(back || undefined), q = g && poseOf(g); if (!q) return; const v = sub(q.p, p), l = len(v), off = q.fit - dot(v, col(q.R, 2));   // off: how far this is from the surface being left
    const st = min(l, max(off, focus, q.fit * .004) * (f - 1) * 1.3); if (l > 0) p = add(p, mul(v, st / l)); C = toward(C, q.R, clamp(st / l * 1.4, 0, 1)); return;
  }
  back = null;
  let h = pick(x, y, 0), c; if ((!h || h.px > 150) && (c = closest(x, y)) && (h = c)) p = add(p, mul(h.to, 1 - f)); else p = add(p, mul(mv(C, ray(x, y)), (h ? h.d : max(focus, 1e-9) * .5) * (1 - f)));
  if (h) { const fr = frameOf(h.n); if (fr) { const N = mv(fr.R, col(h.n.kids.R[h.k], 2)), X = sub(col(C, 0), mul(N, dot(N, col(C, 0)))); if (len(X) > .3) { const x1 = norm(X); C = toward(C, cols(x1, cross(N, x1), N), clamp((1 - f) * .5, 0, .2)); } } }   // face it, without rolling
}
function settle(dt) {                          // hands off: come level with the word being read
  const t = trail[0] && trail[0].g; if (!t || t.k == null || t.thing || !t.n.kids) return; const f = frameOf(t.n); if (!f) return;
  const h = center(), d = h ? h.d : focus, C1 = toward(C, mm(f.R, t.n.kids.R[t.k]), 1 - exp(-1.8 * dt)), Q = add(p, mul(col(C, 2), -d)); p = add(Q, mul(col(C1, 2), d)); C = C1;
}
let home = anchor;
function goCity() {                            // straight back to the street, with no rush of zooming
  let c = anchor; while (c && !c.scene) c = c.parent; c = c || home; const land = () => { for (let n = c; n.parent; n = n.parent) n.parent.nodes.set(n.ci, n); fly = null; rest = 0; anchor = c; c.t = 1; grow(c); const q = scenePose(); p = q.p; C = q.R; skyW = 1; nearest = c; back = null; idle = 0; shown = ''; cv.style.opacity = 1; };
  hands(); cv.style.opacity = 0; setTimeout(land, 260);
}
function orbit(dx, dy) { const h = center(), d = h ? h.d : max(focus, 1e-9) * 3, Q = add(p, mul(col(C, 2), -d)), a = 2.6 / min(cv.clientWidth, cv.clientHeight), yAx = anchor.scene ? [0, 1, 0] : col(C, 1), M = mm(turn(yAx, -dx * a), turn(col(C, 0), -dy * a)), q = add(Q, mv(M, sub(p, Q)));
  if (h) { const f = frameOf(h.n), nn = mv(f.R, col(h.n.kids.R[h.k], 2)); if (dot(norm(sub(q, Q)), nn) < .22 && dot(norm(sub(p, Q)), nn) > dot(norm(sub(q, Q)), nn)) return; } if (anchor.scene && q[1] < .25) return; p = q; C = ortho(mm(M, C)); }
function pan(dx, dy) { const h = center(), d = (h ? h.d : max(focus, 1e-9) * 3) / F * dpr; p = add(p, add(mul(col(C, 0), -dx * d), mul(col(C, 1), dy * d))); if (anchor.scene && p[1] < .25) p[1] = .25; }

/* ---------- hands ---------- */
const pts = new Map(); let held = false, moved = 0, downAt = 0;
const hands = () => { if (drift) { drift = false; showDrift(); } rest = 0; }, take = () => { hands(); fly = null; idle = 0; };   // touching it takes the wheel
cv.addEventListener('pointerdown', e => { back = null; cv.setPointerCapture(e.pointerId); if (!pts.size) { moved = 0; downAt = e.timeStamp; } else moved = 99; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; });
cv.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY], dx = n[0] - a[0], dy = n[1] - a[1];
  if (pts.size === 1) { moved += hypot(dx, dy); if (moved > 7) { take(); e.shiftKey || e.buttons === 2 ? pan(dx, dy) : anchor.scene && focus > .5 ? orbit(dx, dy) : pan(dx, dy); } }
  else if (pts.size === 2) { take(); const o = [...pts].find(q => q[0] !== e.pointerId)[1], d0 = hypot(a[0] - o[0], a[1] - o[1]), d1 = hypot(n[0] - o[0], n[1] - o[1]); if (d0 > 5 && d1 > 5) zoom(clamp(Math.pow(d0 / d1, 1.35), .5, 2), (n[0] + o[0]) / 2, (n[1] + o[1]) / 2); pan(dx / 2, dy / 2); }
  pts.set(e.pointerId, n); });
const lift = e => { if (!pts.delete(e.pointerId)) return; if (!pts.size) { held = false; idle = 0; if (e.type === 'pointerup' && moved <= 7 && e.timeStamp - downAt < 500) { const h = pick(e.clientX, e.clientY, 11, 6) || pick(e.clientX, e.clientY, 4, 10), c = (!h || h.px > 150) && closest(e.clientX, e.clientY); if (c || h) hands(); if (c) { goTo({n: c.n, k: c.k, a: 0}); fly.user = true; fly.from = null; } else if (h) { goTo({n: h.n, k: h.k, a: clamp(h.a, -h.n.kids.hw[h.k], h.n.kids.hw[h.k])}); fly.user = true; fly.from = null; } } } };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); take(); zoom(exp(clamp(e.deltaY * (e.deltaMode ? 16 : 1) * (e.ctrlKey ? 4 : 1), -160, 160) * .0022), e.clientX, e.clientY); }, {passive: false});
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault());
cv.addEventListener('keydown', e => { const k = e.key, s = 40, cx = cv.clientWidth / 2, cy = cv.clientHeight / 2; if (k === '+' || k === '=') { take(); zoom(.8, cx, cy); } else if (k === '-') { take(); zoom(1.25, cx, cy); } else if (k === 'Enter') { const h = pick(cx, cy, 11, 20); if (h) { hands(); goTo({n: h.n, k: h.k}); fly.user = true; } } else if (k === ' ') $('drift').click(); else if (k === 'Escape' || k === 'Backspace') $('out').click(); else if (k === 'Home') goCity(); else if (/^Arrow/.test(k)) { take(); pan(k === 'ArrowLeft' ? s : k === 'ArrowRight' ? -s : 0, k === 'ArrowUp' ? s : k === 'ArrowDown' ? -s : 0); } else return; e.preventDefault(); });
const showDrift = () => $('drift').setAttribute('aria-pressed', drift); showDrift();
$('drift').onclick = () => { drift = !drift; rest = 0; if (drift) idle = 9; else fly = null; showDrift(); };
const visit = g => { hands(); goTo(g); fly.user = fly.stay = true; fly.from = null; };
$('out').onclick = () => { let g = outward(); if (fly && fly.stay && g && nameOf(g) === nameOf(fly.g)) g = wider(fly.g) || g; if (g) visit(g); };   // tap again before it lands to go another step
$('city').onclick = goCity;

/* ---------- reading ---------- */
let trail = [], shown = '';
function read() {
  let h = fly && fly.g.k != null && fly.g.n.kids && fly.g.n.kids.w[fly.g.k] !== '@' ? fly.g : null; if (h && !fly.user) { const K = h.n; h = K.parent && !K.scene ? {n: K.parent, k: K.ci} : anchor.scene && focus > 1.5 ? null : h; if (h && h.n.kids && h.n.kids.w[h.k] === '@') h = null; }
  if (!fly) h = pick(cv.clientWidth / 2, cv.clientHeight / 2, 60);
  trail = []; let word = null; if (h && h.n.kids) { word = h.n.kids.w[h.k]; trail.push({w: word, g: {n: h.n, k: h.k}}); let n = h.n, k = h.k;
    while (trail.length < 6) { if (n.scene) { const of = n.kids && n.kids.of[k]; if (of && of !== n.kids.w[k] && n.kids.at[of]) trail.push({w: of, g: {n, thing: of}}); trail.push({w: 'CITY', g: {n, k: null}}); if (!n.parent) break; break; } trail.push({w: n.word, g: null, n}); if (!n.parent) break; const t = trail[trail.length - 1]; t.g = {n: n.parent, k: n.ci}; k = n.ci; n = n.parent; if (!n.kids) { grow(n); n.seen = frame; } } }
  else trail.push({w: 'CITY', g: {n: anchor, k: anchor.scene ? null : 0}});
  trail = trail.filter(t => t.g); if (anchor.scene) home = anchor; const w = back || outward(), to = w ? 'Out to ' + nameOf(w).toLowerCase() : 'Out'; if ($('out').textContent !== to) $('out').textContent = to;
  const top = trail[0] ? trail[0].w : 'CITY', key = trail.map(t => t.w).join('>'); if (key === shown) return; shown = key;
  const el = $('path'); el.textContent = ''; const box = document.createElement('span'); box.className = 'g'; el.append(box); [...trail].reverse().slice(-5).forEach((t, i) => { if (i) box.append(' > '); const b = document.createElement('button'); b.textContent = t.w.toLowerCase(); b.onclick = () => visit(t.g); box.append(b); });
  const d = D[top], l = d.text.split(/\s+/); $('cap').textContent = d.kind === 'idea' ? top + ': ' + d.text : top + ' is made of ' + (l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' : '') + l[l.length - 1];
}

/* ---------- time ---------- */
function step(dt) { frame++; move(dt); rebase(); look(dt); if (frame % 10 === 1) read(); if (frame % 40 === 0) tidy(frame); }
grow(anchor); let last = 0, stop = false;
function tick(t) { if (stop) return; const dt = min(.05, (t - last) / 1000 || .016); last = t; step(dt); draw();
  slow += ((dt > .024 ? 1 : 0) - slow) * .03; if (slow > .6 && frame > 60) { slow = .2; if (ease < 1.9) ease += .3; else if (cap > 1.25) { cap = 1.25; size(); } }   // a slower phone gets fewer words at once
  requestAnimationFrame(tick); }
requestAnimationFrame(tick);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
window.WC = {step, draw, halt() { stop = true; }, state: () => ({level: levels(), word: anchor.word, focus, drawn: drawn.length, glyphs: drawn.reduce((a, e) => a + e.n.count, 0), made: made.size, skyW, p, roll: C[0], C, out: $('out').textContent, fly: fly && fly.g.n.kids && fly.g.k != null ? fly.g.n.kids.w[fly.g.k] : null, trail: trail.map(t => t.w).join('<')})};
})();
