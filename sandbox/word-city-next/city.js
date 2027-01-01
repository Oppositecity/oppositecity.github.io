/* WORD CITY, next: the city block of sandbox/word-city-infinite/, run on the shared
   engine in sandbox/word-engine/. This file is only the city: what its words are made of,
   their colours, the block itself, and how four substances are built out of words.
     BRICK  bricks of words laid in courses, mortar in the joints
     GLASS  a thin clear tube with a few thin words, the far ones read backwards through it
     WATER  words carried along the strokes, some rings faster than others
     STEEL  long lines of words, end to end, packed tight
     WOOD   long words along a wavy grain     CONCRETE  words at every angle, like stones in grit
     SAND   loose grains of words             AIR       a few words drifting
   The things mostly made of one (a WALL of brick, a WINDOW of glass) are built the same way.
   Every other word is tubes wrapped in words, or, with Level on, rows of words lying flat.
   The smallest particles hold the city again, at night, in the space inside their letters. */
(() => {
'use strict';
const W0 = window.WW, {R0, halfW, letterX, add, sub, mul, norm, cross, cols, I3, turn, rng, wrap, sst, len} = W0;
const {min, abs, sqrt, PI} = Math;

/* ---------- vocabulary ---------- */
const V = {};
for (const k in WORDS) { const [kind, r, size] = WORDS[k].split('|').map(x => x.trim()); V[k] = {kind, text: r, size: size === undefined ? null : +size, parts: r.toUpperCase().split(/\s+/).map(t => { const [a, n] = t.split('*'), [w, key] = a.split(':'); return {w, k: key || w, n: +n || 1}; })}; }
const LOOP = ['UPQUARK', 'DOWNQUARK', 'QUARK', 'GLUON', 'ELECTRON', 'PHOTON'];   // the particles that hold the city at night
const HOME = {CITY: 0}; for (const k of LOOP) HOME[k] = 1;   // steps from each word back to the city
{ const back = {}; for (const k in V) for (const p of V[k].parts) (back[p.k] = back[p.k] || []).push(k);
  const q = ['CITY', ...LOOP]; while (q.length) { const x = q.shift(); for (const y of back[x] || []) if (!(y in HOME)) { HOME[y] = HOME[x] + 1; q.push(y); } } }
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
const HUE = {place: ['#2a4a8c', '#1c3264'], built: ['#1b4fc4', '#123485'], living: ['#12794a', '#0b5232'], stuff: ['#7f33bd', '#561f85'],
  atom: ['#bb2464', '#821543'], particle: ['#0b7285', '#07505e'], idea: ['#000000', '#2b2b2b']};
for (const k in HUE) HUE[k] = HUE[k].map(hex);
const BUILDS = {   // a substance and how it is built, and the things mostly made of it
  BRICK: 'courses', WALL: 'courses', GLASS: 'glass', WINDOW: 'glass', MIRROR: 'glass', LENS: 'glass', WATER: 'water',
  STEEL: 'steel', BEAM: 'steel', NAIL: 'steel', BOLT: 'steel', WOOD: 'wood', TRUNK: 'wood', BRANCH: 'wood', SHELF: 'wood', BARK: 'wood',
  CONCRETE: 'concrete', PAVEMENT: 'concrete', CURB: 'concrete', STONE: 'concrete', GRAVEL: 'concrete', SAND: 'sand', DUST: 'sand', AIR: 'air', CLOUD: 'air'};
const NAMES = {UPQUARK: 'an up quark', DOWNQUARK: 'a down quark'};
const NUM = (x, u) => (x >= 100 ? Math.round(x).toLocaleString('en-US') : x >= 10 ? Math.round(x) : +x.toPrecision(2)) + ' ' + u;
const across = m => m >= 1e9 ? NUM(m / 1e9, 'million kilometers') : m >= 1000 ? NUM(m / 1000, 'kilometers') : m >= 1 ? NUM(m, 'meters') : m >= .01 ? NUM(m * 100, 'centimeters') : m >= .001 ? NUM(m * 1000, 'millimeters') : m >= 1e-6 ? NUM(m * 1e6, 'micrometers') : m >= 3e-11 ? NUM(m * 1e9, 'nanometers') : NUM(m * 1e15, 'femtometers');

/* ---------- the block ---------- */
const SCENE_S = .0024;
function block(K, night, seed = 0) {   // seed: each night city inside a particle is a different one
  const Vs = [], marks = [], rnd = rng(20261227), pick = a => a[rnd() * a.length | 0], lit = rng(31 + seed), glow = [1, .84, .42], pane = [.05, .13, .3];
  let cur = 'CITY'; const mark = w => { if (w !== cur) { marks.push([Vs.length / 9, w]); cur = w; } };   // which entry the surfaces drawn next are written in, at every scale
  const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], n = v => mul(v, -1);
  const tri = (p, q, r, nn, c) => { for (const v of [p, q, r]) Vs.push(...v, ...nn, ...c); };
  const quad = (o, u, v, c) => { const nn = norm(cross(u, v)), a = o, b = add(o, u), e = add(b, v), f = add(o, v); tri(a, b, e, nn, c); tri(a, e, f, nn, c); };
  const box = (x, y, z, w, h, d, c) => { quad([x, y, z + d], [w, 0, 0], [0, h, 0], c); quad([x + w, y, z], [-w, 0, 0], [0, h, 0], c); quad([x, y, z], [0, 0, d], [0, h, 0], c); quad([x + w, y, z + d], [0, 0, -d], [0, h, 0], c); quad([x, y + h, z + d], [w, 0, 0], [0, 0, -d], c); };
  const ball = (o, r, c) => { const g = (i, j) => { const a = i * PI / 5, b = j * PI / 5; return [Math.sin(a) * Math.cos(b), Math.cos(a), -Math.sin(a) * Math.sin(b)]; };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 10; j++) { const q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]; for (const f of [[0, 1, 2], [0, 2, 3]]) for (const e of f) Vs.push(...add(o, mul(q[e], r)), ...q[e], ...c); } };
  const tube = (P, r, c) => { for (let i = 1; i < P.length; i++) { const T = norm(sub(P[i], P[i - 1])), A = norm(cross(T, abs(T[1]) > .9 ? X : Y)), B = cross(T, A);
      for (let j = 0; j < 10; j++) { const f = k => { const a = k * PI / 5; return add(mul(A, Math.cos(a)), mul(B, Math.sin(a))); }, u = f(j), v = f(j + 1), p = P[i - 1], q = P[i];
        for (const [o, e] of [[p, u], [p, v], [q, v], [p, u], [q, v], [q, u]]) Vs.push(...add(o, mul(e, r)), ...e, ...c); } } for (const p of P) ball(p, r, c); };
  // one line of words set to exactly fill a width; returns its height
  const line = (ws, o, u, v, W, of, maxH, lift = .012) => { let units = 0; for (const w of ws) units += 2 * halfW(w); units += (ws.length - 1) * .55; const h = min(W / units, maxH || 9); let x = (W - h * units) / 2; const nn = cross(u, v), ids = [];
    for (const w of ws) { x += halfW(w) * h; ids.push(K.put(w, add(add(o, mul(u, x)), add(mul(v, h * .5), mul(nn, h * R0 + lift))), cols(u, v, nn), h, of)); x += (halfW(w) + .55) * h; } return [h, ids]; };
  const some = (pool, m) => { const a = []; while (a.length < m) { const w = pick(pool); if (w !== a[a.length - 1] || pool.length < 2) a.push(w); } return a; };
  const cb = HUE.built[1], cb2 = [.13, .12, .36], cg = HUE.living[1], cs = [.05, .14, .2], ct = [.03, .05, .1];
  const name = (w, x, y, z, h) => K.put(w, [x, y + h / 2, z], I3.slice(), h, null);
  const slab = (o, u, a, b, y0, y1, out, c) => { const nn = cross(u, Y), p0 = add(add(o, mul(u, a)), add(mul(Y, y0), mul(nn, out))), U = mul(u, b - a), H = [0, y1 - y0, 0], D = mul(nn, -out);
    quad(p0, U, H, c); quad(add(p0, D), mul(nn, out), H, c); quad(add(add(p0, U), D), H, mul(nn, out), c); quad(add(p0, H), U, D, c); };
  const panes = (ids, o, u) => { for (const i of ids) if (K.w[i] === 'WINDOW') { const h = K.s[i], hw = K.hw[i] * h, nn = cross(u, Y), c0 = sub(K.t[i], mul(nn, h * R0 + .012)), a = dot(sub(c0, o), u);
    const was = cur; mark('GLASS'); slab(o, u, a - hw * 1.08, a + hw * 1.08, c0[1] - h * .62, c0[1] + h * .62, .022, night && lit() < .72 ? glow : pane); mark(was); } };   // glass behind each WINDOW; lit at night
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

  // tower
  mark('WALL');
  { const x = -6.4, z = -6, w = 5, d = 5, H = 13; box(x, 0, z, w, H, d, cb);
    const faces = [[[x, 0, z + d], X, w], [[x + w, 0, z + d], n(Z), d], [[x + w, 0, z], n(X), w], [[x, 0, z], Z, d]];
    const bc = rng(7); faces.forEach(([o, u, W]) => { for (let k = 0, y = 0; y < H - .02; k++, y += .27) { const off = k & 1 ? .32 : 0; for (let a = -off; a < W; a += .64) { const t = .9 + .2 * bc(); slab(o, u, Math.max(a, 0) + .02, Math.min(a + .64, W) - .02, y + .02, Math.min(y + .27, H) - .02, .012, [.11 * t, .27 * t, .7 * t]); } } });   // the wall is laid in brick courses
    faces.forEach(([o, u, W], f) => { let y = .12, i = 0; const inset = .16; while (y < H - .55) { const ws = i === 0 ? ['DOOR', 'DOOR'] : i === 1 ? ['ELEVATOR', 'WALL'] : i % 3 === 0 ? ['FLOOR', 'WALL', 'FLOOR'] : ['WINDOW', 'WINDOW'];
      const [h, ids] = line(ws, add(add(o, mul(u, inset)), [0, y, 0]), u, Y, W - 2 * inset, 'TOWER', .6); panes(ids, o, u); if (f === 0 && y > 2 && y < 9) K.drift.push(...ids); y += h * 1.16; i++; } });
    let zz = z + d - .2; while (zz > z + .5) { const [h] = line(some(['ROOF'], 3), [x + .15, H, zz], X, n(Z), w - .3, 'TOWER'); zz -= h * 1.2; }
    K.at.TOWER = [[x + w / 2, 7, z + d], 15]; }
  // shop
  mark('WALL');
  { const x = 1.7, z = -5.4, w = 5.6, d = 4, H = 2.9; box(x, 0, z, w, H, d, cb2);
    [[[x, 0, z + d], X, w], [[x + w, 0, z + d], n(Z), d], [[x + w, 0, z], n(X), w], [[x, 0, z], Z, d]].forEach(([o, u, W], f) => { let y = .1; for (const ws of [['DOOR', 'SHELF', 'DOOR'], ['WINDOW', 'WINDOW'], ['SHELF', 'DOOR', 'SHELF'], ['WINDOW', 'WINDOW'], ['SIGN', 'SIGN', 'SIGN']]) { const [h, ids] = line(ws, add(add(o, mul(u, .14)), [0, y, 0]), u, Y, W - .28, 'SHOP', .56); panes(ids, o, u); if (!f) K.drift.push(...ids); y += h * 1.12; if (y > H - .3) break; } });
    K.at.SHOP = [[x + w / 2, 1.6, z + d], 8]; }
  // car: its body is the shape of a car, every face of it written in what a car is made of
  mark('STEEL');
  { const x = 2.4, z = 5.4, L = 4.3, D = 1.8, body = [.5, .08, .27], dark = [.06, .03, .08], wr = .36;
    const PR = [[0, .4], [4.3, .4], [4.3, .82], [4.16, .98], [3.62, 1.04], [3.12, 1.56], [1.95, 1.58], [1.4, 1.06], [.22, .98], [0, .84]];   // the side profile, front at 0
    const P3 = (q, zz) => [x + q[0], q[1], zz];
    { const c = [x + 2.1, .9]; for (const zz of [z, z + D]) for (let i = 0; i < PR.length; i++) { const a = PR[i], b = PR[(i + 1) % PR.length], nn = zz > z ? Z : n(Z);
        const t = [[c[0], c[1], zz], P3(a, zz), P3(b, zz)]; if (zz > z) tri(t[0], t[1], t[2], nn, body); else tri(t[0], t[2], t[1], nn, body); }
      for (let i = 0; i < PR.length; i++) { const a = PR[i], b = PR[(i + 1) % PR.length]; quad(P3(a, z + D), sub(P3(b, z + D), P3(a, z + D)), [0, 0, -D], i >= 4 && i <= 6 ? [.09, .12, .22] : body); } }
    mark('GLASS'); for (const [zz, nn] of [[z + D + .004, Z], [z - .004, n(Z)]]) { const G = [[1.5, 1.08], [3.55, 1.07], [3.08, 1.5], [1.99, 1.52]].map(q => P3(q, zz)); if (nn === Z) { tri(G[0], G[1], G[2], nn, dark); tri(G[0], G[2], G[3], nn, dark); } else { tri(G[0], G[2], G[1], nn, dark); tri(G[0], G[3], G[2], nn, dark); } }   // side glass
    const span = y => { const xs = []; for (let i = 0; i < PR.length; i++) { const a = PR[i], b = PR[(i + 1) % PR.length]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return xs.length < 2 ? null : [Math.min(...xs), Math.max(...xs)]; };
    // the two sides, row by row inside the outline: the body below the belt, glass above it
    for (const [zz, u] of [[z + D, X], [z, n(X)]]) { let y = .43; while (y < 1.5) { const top = y < 1.02 ? 1.0 : 1.53, s0 = span(y + .03), s1 = span(Math.min(y + .14, top)); if (!s0 || !s1) break; const a = Math.max(s0[0], s1[0]) + .04, b = Math.min(s0[1], s1[1]) - .04; if (b - a < .3) break;
        const glass = y >= 1.02, ws = glass ? ['WINDOW', 'MIRROR', 'WINDOW'] : some(['DOOR', 'ENGINE', 'SEAT', 'DOOR', 'STEEL'], 4), o = u === X ? [x + a, y, zz] : [x + b, y, zz];
        const [h, ids] = line(ws, o, u, Y, b - a, 'CAR', glass ? .16 : .13, .006); if (u === X) K.drift.push(...ids); y += h * 1.16; if (y < 1.02 && y + .12 > 1.02) y = 1.06; } }
    // the top: bonnet, windscreen, roof, back window, boot, each a band of words across the car
    for (let i = 2; i < 9; i++) { const a = PR[i], b = PR[i + 1], A = P3(b, z + D), B = P3(a, z + D), seg = sub(B, A), Ls = len(seg), u = norm(seg); if (Ls < .2) continue;
      const ws = i === 7 ? ['ENGINE', 'ENGINE'] : i === 5 || i === 3 ? ['WINDOW'] : i === 6 ? ['STEEL', 'STEEL'] : ['STEEL', 'SEAT']; let k = 0;
      for (let q = .05; q < D - .1;) { const [h] = line(ws, add(A, [0, 0, -q]), u, n(Z), Ls - .06, 'CAR', .2, .006); q += h * 1.2; if (++k > 12) break; } }
    for (const [xx, u, zz] of [[x, Z, z + .05], [x + L, n(Z), z + D - .05]]) { let y = .45; for (let k = 0; k < 3; k++) { const [h] = line(xx === x ? ['ENGINE', 'LAMP', 'ENGINE'] : ['STEEL', 'LAMP', 'STEEL'], [xx + (xx === x ? -.006 : .006), y, zz], u, Y, D - .1, 'CAR', .12, .004); y += h * 1.2; } }
    // the wheels: tyres in TIRE, hubs in WHEEL
    for (const wx of [x + .85, x + L - .85]) for (const f of [1, 0]) { const zz = f ? z + D + .04 : z - .04; mark('RUBBER'); tube([[wx, wr, f ? zz - .3 : zz + .3], [wx, wr, zz]], wr, [.06, .03, .08]);
      const u = f ? X : n(X), nn = f ? Z : n(Z); let y = .06; for (const [ws, W] of [[['TIRE'], .42], [['TIRE', 'WHEEL'], .66], [['WHEEL', 'TIRE'], .66], [['TIRE'], .42]]) { const [h] = line(ws, add([wx, y, zz], add(mul(u, -W / 2), mul(nn, wr))), u, Y, W, 'CAR', .16); y += h * 1.18; } }
    K.at.CAR = [[x + 2.1, 1, z + D], 6]; }
  // person
  mark('COAT');
  { const i0 = K.w.length, v0 = Vs.length, x = .1, z = 1, c = cg, seq = ws => { let i = 0; return () => ws[i++ % ws.length]; }, W = (P, r, h, k, ws) => { tube(P, r, c); wrap(P, r, h, k, seq(ws), (w, p, R, hh) => { const id = K.put(w, p, R, hh, 'PERSON'); if (R[8] > .9 && hh > .07) K.drift.push(id); }); };
    const y = .08; W([[x, y + 1.55, z], [x, y + .95, z]], .24, .1, 12, ['COAT', 'HEART', 'BUTTON']);
    W([[x - .12, y + .9, z], [x - .16, y + .06, z]], .1, .07, 8, ['COAT', 'SHOE', 'SKIN']); W([[x + .12, y + .9, z], [x + .16, y + .06, z]], .1, .07, 8, ['COAT', 'SKIN', 'SHOE']);
    W([[x - .3, y + 1.58, z], [x - .46, y + 1.1, z + .02], [x - .4, y + .78, z + .2]], .075, .055, 8, ['SKIN', 'COAT', 'HAND']); W([[x + .3, y + 1.58, z], [x + .5, y + 1.95, z + .05], [x + .56, y + 2.3, z + .1]], .075, .055, 8, ['SKIN', 'HAND', 'FINGER']);
    W([[x, y + 1.99, z], [x, y + 2.09, z]], .21, .1, 10, ['A']); for (let i = K.w.length - 1; i >= 0 && K.w[i] === 'A'; i--) { for (const a of [K.w, K.as, K.t, K.R, K.s, K.hw, K.of]) a.pop(); K.drift = K.drift.filter(q => q !== i); }   // the head is a ball; its words go on by hand
    ['HEAD', 'EYE', 'MIND', 'BRAIN', 'HEAD', 'SKIN'].forEach((w, i) => { for (const [dy, h] of [[.12, .08], [0, .1], [-.12, .08]]) { const a = i * PI / 3, O = [Math.sin(a), 0, Math.cos(a)], w2 = ['HEAD', 'EYE', 'MIND', 'BRAIN', 'SKIN', 'HEAD'][(i * 2 + (dy > 0 ? 0 : dy < 0 ? 2 : 1)) % 6], hh = min(h, .2 / halfW(w2) / 2 * 1.1); const id = K.put(w2, add([x, y + 2.04 + dy, z], mul(O, .235)), cols([Math.cos(a), 0, -Math.sin(a)], Y, O), hh, 'PERSON'); if (!i) K.drift.push(id); } });
    const g = 1.55; for (let i = i0; i < K.w.length; i++) { const t = K.t[i]; K.t[i] = [x + (t[0] - x) * g, t[1] * g, z + (t[2] - z) * g]; K.s[i] *= g; } for (let i = v0; i < Vs.length; i += 9) { Vs[i] = x + (Vs[i] - x) * g; Vs[i + 1] *= g; Vs[i + 2] = z + (Vs[i + 2] - z) * g; } K.at.PERSON = [[x, 1.9, z], 6]; }
  // tree
  mark('WOOD');
  { const x = 8.5, z = .9, g = [.04, .3, .19], b = [.17, .1, .3]; const W = (P, r, h, k, ws) => { tube(P, r, b); let i = 0; wrap(P, r, h, k, () => ws[i++ % ws.length], (w, p, R, hh) => K.put(w, p, R, hh, 'TREE')); };
    W([[x, 3.4, z], [x + .1, 1.6, z], [x, 0, z]], .32, .17, 9, ['BARK', 'TRUNK', 'WOOD']); W([[x, 3.1, z], [x - 1.1, 4.3, z + .3]], .15, .1, 8, ['BRANCH', 'WOOD']); W([[x, 3.1, z], [x + 1, 4.4, z - .2]], .15, .1, 8, ['BRANCH', 'WOOD']);
    for (const [cx, cy, cz, r] of [[0, 5.4, 0, 1.55], [-1.35, 4.7, .35, 1.1], [1.3, 4.75, -.2, 1.15], [.1, 6.7, -.1, 1]]) { const c = [x + cx, cy, z + cz]; mark('LEAF'); ball(c, r * .93, g);
      const N = Math.round(r * r * 62); for (let i = 0; i < N; i++) { const yy = 1 - 2 * (i + .5) / N, q = sqrt(1 - yy * yy), a = i * 2.39996, O = [q * Math.sin(a), yy, q * Math.cos(a)]; if (abs(yy) > .93) continue; const u = norm(cross(Y, O)), h = .17 + .09 * rnd(); const id = K.put('LEAF', add(c, mul(O, r + .02)), cols(u, cross(O, u), O), h, 'TREE'); if (O[2] > .9) K.drift.push(id); } }
    K.at.TREE = [[x, 4.2, z + 1.4], 9]; }
  // lamp
  mark('STEEL');
  { const x = -4.9, z = 2.2; let i = 0; const P = [[x, 4.6, z], [x, 0, z]]; tube(P, .1, cb); wrap(P, .1, .1, 6, () => ['LAMP', 'WIRE', 'STEEL'][i++ % 3], (w, p, R, h) => K.put(w, p, R, h, 'LAMP')); mark('GLASS'); ball([x, 4.95, z], .42, [.35, .18, .55]);
    for (let k = 0; k < 8; k++) for (const [dy, h] of [[-.17, .11], [0, .13], [.17, .11]]) { const a = k * PI / 4, O = [Math.sin(a), 0, Math.cos(a)], r = sqrt(.44 * .44 - dy * dy); K.put(dy ? 'BULB' : 'LIGHT', add([x, 4.95 + dy, z], mul(O, r + .02)), cols([Math.cos(a), 0, -Math.sin(a)], Y, O), h * .7, 'LAMP'); }
    K.at.LAMP = [[x, 4.6, z], 5]; }
  // ground: pavement, curb, street
  mark('CONCRETE');
  { const x0 = -27.5, W = 58; quad([x0, 0, 3.6], [W, 0, 0], [0, 0, -31], cs); mark('TAR'); quad([x0, 0, 15.4], [W, 0, 0], [0, 0, -11.8], ct); let z = 3.45, r = 0;
    while (z > -27) { const [h] = line(r++ % 3 === 0 ? some(['PAVEMENT'], 13) : some(['PAVEMENT', 'STONE', 'CONCRETE', 'SAND'], 16), [x0 + .1, 0, z], X, n(Z), W - .2, 'PAVEMENT', 0, .004); z -= h * 1.16; }
    const gr = rng(4242); for (let i = 0; i < 160; i++) { const h = .035 + .02 * gr(), a = gr() * 2 * PI, u = [Math.cos(a), 0, -Math.sin(a)]; K.put('GUM', [x0 + .6 + gr() * (W - 1.2), h * R0 + .03, 3.2 - gr() * 29], cols(u, cross(Y, u), Y), h, 'PAVEMENT'); }   // gum, pressed into the pavement, at the size of gum
    z = 15.3; r = 0; while (z > 3.9) { const [h, ids] = line(z < 4.5 ? some(['CURB'], 20) : some(r++ % 2 ? ['STREET'] : ['STREET', 'TAR', 'STONE', 'PAINT'], 13), [x0 + .1, 0, z], X, n(Z), W - .2, 'STREET', 0, .004); if (r === 6) K.drift.push(ids[5], ids[6]); z -= h * 1.16; }
    K.at.PAVEMENT = [[-1, 0, 2], 8]; K.at.STREET = [[0, 0, 7], 8]; }
  // the rest of the city: towers and houses all round the block, every face of them in words
  { const br = rng(1906 + seed), tw = (x, z, w, d, H, house, rh = .62) => { const c = house ? [.2, .1, .34].map(v => v * (.85 + .3 * br())) : [.1, .2, .5].map(v => v * (.8 + .4 * br())); mark(house ? 'BRICK' : 'CONCRETE'); box(x, 0, z, w, H, d, c);
      const faces = [[[x, 0, z + d], X, w]]; if (x + w < 1.6) faces.push([[x + w, 0, z + d], n(Z), d]); if (x > 1.6) faces.push([[x, 0, z], Z, d]);
      faces.forEach(([o, u, W]) => { let y = .1, i = 0; const m = Math.max(2, Math.round(W / (1.35 * rh / .62))); while (y < H - .4) {
        const ws = house ? (i === 0 ? ['DOOR', 'WINDOW'] : some(['WINDOW', 'WALL', 'WINDOW', 'ROOF'], Math.max(2, m - 1))) : i === 0 ? some(['DOOR', 'WALL', 'DOOR'], m) : i % 4 === 0 ? some(['FLOOR', 'WALL', 'OFFICE', 'BEAM'], m) : some(['WINDOW', 'WINDOW', 'OFFICE', 'WINDOW'], m);
        const [h, ids] = line(ws, add(add(o, mul(u, .12)), [0, y, 0]), u, Y, W - .24, house ? 'HOUSE' : 'SKYLINE', rh); panes(ids, o, u); y += h * 1.14; i++; } });
      let zz = z + d - .15; while (zz > z + .3) { const [h] = line(some(house ? ['ROOF', 'TILE', 'ROOF'] : ['ROOF', 'ANTENNA', 'ROOF', 'PIPE'], Math.max(2, Math.round(w / (1.4 * rh / .62)))), [x + .12, H, zz], X, n(Z), w - .24, house ? 'HOUSE' : 'SKYLINE', Math.max(.7, rh * .9)); zz -= h * 1.2; } };
    for (const [z0, z1, h0, h1, xa, xb] of [[-12.5, -16, 9, 18, -27, 27], [-19, -24, 13, 23, -24, 25]]) for (let x = xa; x < xb;) { const w = 3 + 2.2 * br(); tw(x, z0 - 4 - (z0 - z1) * br(), w, 4, h0 + (h1 - h0) * br(), false); x += w + .6 + br() * 1.2; }
    for (const [xa, xb] of [[-27, -8.2], [10.6, 27]]) for (let zz = 2.3; zz > -10;) { const d = 2.6 + 1.6 * br(), house = br() < .55; for (let x = xa; x < xb - 2;) { const w = Math.min(2.6 + 2 * br(), xb - x); if (w > 1.8) tw(x, zz - d, w, d, house ? 2.6 + 1.6 * br() : 5 + 7 * br(), house); x += w + .5 + br(); } zz -= d + .9 + br(); }
    for (const [r0, h0, h1, rh, A] of [[40, 9, 20, 1.5, 1.5], [53, 11, 25, 2, PI], [66, 13, 30, 2.6, PI], [82, 15, 36, 3.2, PI], [100, 17, 42, 3.8, PI]]) for (let a = -A; a < A;) { const rr = r0 + 4 * br(), x = 1.5 + rr * Math.sin(a), z = -6 - rr * Math.cos(a), w = 5 + 4 * br();   // and farther out, rings of towers all the way round, to the horizon
      if (A > 2 && Math.cos(a) < -.2 && rr < 60) { a += .2; continue; } tw(x - w / 2, z - w / 2, w, w, h0 + (h1 - h0) * br(), false, rh); a += (w + 2 + 3 * br()) / rr; }
    mark('PAVEMENT'); quad([-130, -.02, 130], [260, 0, 0], [0, 0, -260], cs);   // ground all the way out, all the way round
    K.at.HOUSE = [[-12, 2, 2.5], 7]; }
  // the sky: a dome of words over the whole city, written in what the sky is made of
  { const c = [1.5, 0, -6], Rs = 124, h = 2.7, pool = night ? ['STAR', 'SKY', 'STAR', 'LIGHT', 'AIR', 'STAR', 'SUN'] : ['SKY', 'AIR', 'LIGHT', 'CLOUD', 'BIRD', 'WIND', 'SUN', 'AIR', 'LIGHT', 'BIRD', 'SKY'], sk = rng(77 + seed);
    for (let e = .035; e < 1.08; e += h * 1.3 / Rs) { const ce = Math.cos(e), se = Math.sin(e), A = PI; let a = -A + sk() * .05;
      while (a < A) { const w = pool[sk() * pool.length | 0], step = (2 * halfW(w) * h) / (Rs * ce), am = a + step / 2, O = [ce * Math.sin(am), se, -ce * Math.cos(am)], u = norm([Math.cos(am), 0, Math.sin(am)]), nn = mul(O, -1), v = cross(nn, u);
        K.put(w, add(c, mul(O, Rs)), cols(u, v, nn), h, 'SKY'); a += step + .55 * h / (Rs * ce); } }
    K.at.SKY = [[1.5, 16, -18], 22]; }
  // the air: words hanging all round, at every height, so the street is full of language wherever you look
  { const ar = rng(5151 + seed), pool = night ? ['STAR', 'AIR', 'LIGHT', 'DUST', 'WIND', 'AIR'] : ['AIR', 'DUST', 'WIND', 'LIGHT', 'BIRD', 'FEATHER', 'AIR', 'LEAF', 'CLOUD'];
    for (let i = 0; i < 420; i++) { const r = 4 + 52 * Math.sqrt(ar()), a = ar() * 2 * PI, x = 1.5 + r * Math.sin(a), z = -6 + r * Math.cos(a), y = 1.2 + ar() * ar() * 22, h = .12 + .45 * ar() * ar() * (1 + r / 30), w = pool[ar() * pool.length | 0];
      const to = norm([1.6 - x, (7 - y) * .3, 34 - z]), yw = Math.atan2(to[0], to[2]) + (ar() - .5) * .9, u = [Math.cos(yw), 0, -Math.sin(yw)], nn = [Math.sin(yw), 0, Math.cos(yw)], tl = (ar() - .5) * .5, U = add(mul(u, Math.cos(tl)), mul(Y, Math.sin(tl))), V2 = cross(nn, U);
      K.put(V[w] ? w : 'AIR', [x, y, z], cols(U, V2, nn), h, 'SKY'); } }
  // clouds
  for (const [cx, cy, sc] of [[2.6, 14.5, 1], [-6.5, 18.2, .8], [7.5, 11.2, .7], [3.5, 20, .7]]) [[2, .1], [4, 0], [5, .1], [3, -.2]].forEach(([m, o], i) => { const h = .46 * sc, ws = some(['CLOUD', 'WATER', 'AIR', 'DUST', 'CLOUD'], m), u = ws.reduce((a, w) => a + 2 * halfW(w) + .5, 0) * h; line(ws, [cx - u / 2 + o, cy - i * h * 1.15, -9], X, Y, u, 'CLOUD', h); });
  K.at.CLOUD = [[2.6, 14, -9], 9];
  if (night) { const sr = rng(1859 + seed); for (let i = 0; i < 420; i++) { const y = .08 + .9 * sr(), q = Math.sqrt(1 - y * y), a = sr() * 2 * PI, O = [q * Math.sin(a), y, q * Math.cos(a)], d = 140 + 40 * sr(), u = norm(cross(Y, O)), h = .5 + 1.6 * sr() * sr();
    K.put('STAR', add([1.5, 0, 0], mul(O, d)), cols(mul(u, -1), cross(mul(O, -1), mul(u, -1)), mul(O, -1)), h, null); } }   // the night sky is made of STARs
  K.solid = Vs; K.marks = marks; return K;
}
const scenePose = (tanH, tanV) => { const d = Math.max(9.3 / tanH, 12.5 / tanV) + 2, a = .13; return {p: [1.6, 7.4 + d * Math.sin(a), d], R: turn([1, 0, 0], -a)}; };

const STREET = {   // the block at dusk, where you start
  name: 'CITY', r: 124, row: .26, floor: .25, bg: HUE.place[1],
  near: q => len(q) < 190, far: q => len(q) > 290, sky: q => 1 - sst(150, 230, len(q)),
  build: K => block(K), pose: scenePose,
  thing: (name, tanH, K) => { const a = K.at[name]; if (!a) return null; const [o, d] = a, flat = name === 'PAVEMENT' || name === 'STREET', M = turn([1, 0, 0], flat ? -.7 : -.08); return {p: add(o, mul([M[6], M[7], M[8]], d * Math.max(1, .5 / tanH))), R: M, fit: d}; },
  first: K => { const w = K.drift.filter(i => K.w[i] === 'WINDOW' && K.of[i] === 'TOWER'); return w.length ? w[w.length >> 1] : null; }};

/* ---------- every other word: dictionary.js, every word in WordNet, read after the city opens ---------- */
const BIG = new Map(), WORDLIST = Object.keys(V);
const ref = t => { const [w, k = w] = t.split(':'); return {w, k: V[k] || BIG.has(k) ? k : 'CITY', n: 1}; }, alsoOf = k => { const l = BIG.get(k); if (!l) return null; const f = l.split('|'); return (f[1] === 'd' ? f[2] : f[3] || '').split(' ').filter(Boolean).map(ref); };   // a word is also made of its definition
const big = k => { if (V[k]) return null; const l = BIG.get(k); if (l == null) return null; const [kind, mode, parts] = l.split('|'), ws = parts ? parts.split(' ') : [k];
  return {kind, mode, text: ws.map(t => t.split(':')[0]).join(' ').toLowerCase(), size: null, parts: mode === 'm', list: ws.map(ref), also: mode === 'm' ? alsoOf(k) : null}; };
const known = w => !!(V[w] || BIG.has(w));

/* ---------- the world, handed to the engine ---------- */
window.CITY = WordEngine({
  words: WORDLIST, fallback: 'CITY', start: '@city', level: false, drift: false,   // opens standing in the city; Drift starts the tour
  def: k => { const v = V[k]; if (!v) return big(k); return {kind: v.kind, text: v.text, size: v.size, parts: v.kind !== 'idea', list: v.parts.map(p => ({w: p.w, k: known(p.k) ? p.k : 'CITY', n: p.n})), also: v.kind === 'idea' ? null : alsoOf(k)}; },
  resolve: w => known(w) ? w : null,
  hue: (kind, depth) => (HUE[kind] || HUE.idea)[depth & 1],
  build: k => BUILDS[k] || null,
  home: k => HOME[k],
  tell: (w, k, d) => { if (d.kind === 'idea' || d.mode === 'd') return w + ': ' + d.text; const self = d.list.every(p => p.k === k), name = k !== w ? w + ' is ' + (NAMES[k] || 'a ' + k.toLowerCase()) : w, counts = d.sum > d.list.length;
    const l = d.list.map(p => { const nm = p.k !== p.w && NAMES[p.k] ? NAMES[p.k].replace(/^an? /, '') : p.w.toLowerCase(); return counts && p.n > 1 ? p.n + ' ' + nm + (/s$/.test(nm) ? '' : 's') : nm; }), made = l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1] : l[0];
    let s = self ? name + (k !== w ? '' : ' is made of nothing smaller') + '.' : name + (k !== w ? ', made of ' : ' is made of ') + made + '.'; if (d.size) s += ' About ' + across(d.size) + ' across.'; else if (d.size === 0) s += ' No size anyone has found.'; return s; },
  onFrame: h => window.VOICE && window.VOICE.frame(h),
  inner: {CITY: {scene: '@city', at: [letterX('CITY', 0) + .07, -.06, 0], s: SCENE_S},   // the whole city stands in the mouth of its C
    UPQUARK: {scene: '@night', at: [letterX('UP', 0), .1, 0], s: SCENE_S}, DOWNQUARK: {scene: '@night', at: [letterX('DOWN', 0) + .04, 0, 0], s: SCENE_S},   // and at night, inside the smallest things
    QUARK: {scene: '@night', at: [letterX('QUARK', 0), 0, 0], s: SCENE_S}, GLUON: {scene: '@night', at: [letterX('GLUON', 3), 0, 0], s: SCENE_S},
    ELECTRON: {scene: '@night', at: [letterX('ELECTRON', 6), 0, 0], s: SCENE_S}, PHOTON: {scene: '@night', at: [letterX('PHOTON', 2), 0, 0], s: SCENE_S}},
  holder: {city: 'CITY', night: ['UP', 'UPQUARK']},
  things: ['TOWER', 'SHOP', 'CAR', 'PERSON', 'TREE'],
  tour: [['TOWER:WALL'], ['CLOUD:CLOUD', 'WATER'], ['SHOP:SHELF'], ['TOWER:FLOOR', 'BEAM'], ['TOWER:FLOOR', 'CONCRETE'], ['PAVEMENT:SAND'], ['TOWER:WINDOW', 'GLASS', 'SODIUM', 'PROTON', 'UP']],   // opening: each substance, then down into the night city
  scenes: {city: STREET, night: Object.assign({}, STREET, {night: 1, bg: [.02, .03, .08], build: (K, n) => block(K, true, n ? n.seed % 100003 : 0), first: null})},
  skyGLSL: 'vec3 sky(float h){vec3 s=mix(vec3(.62,.2,.47),vec3(.36,.2,.6),smoothstep(-.02,.22,h));s=mix(s,vec3(.09,.15,.45),smoothstep(.2,.75,h));vec3 n=mix(vec3(.05,.06,.16),vec3(.01,.012,.05),smoothstep(-.02,.6,h));s=mix(s,n,uNight);return mix(vec3(.05,.07,.16)*(1.-.7*uNight),s,smoothstep(-.06,.0,h));}'
});

{ const s = document.createElement('script'); s.src = 'dictionary.js'; s.async = true;   // every other word arrives after the city is already moving
  s.onload = () => { const A = window.ALLWORDS || ''; let i = 0; while (i < A.length) { let j = A.indexOf('\n', i); if (j < 0) j = A.length; const b = A.indexOf('|', i); if (b > i && b < j) { const w = A.slice(i, b); BIG.set(w, A.slice(b + 1, j)); if (!V[w] && A.charCodeAt(A.indexOf('|', b + 1) + 1) === 109) WORDLIST.push(w); } i = j + 1; }
    window.ALLWORDS = null; window.CITY.refresh(); };
  document.head.appendChild(s); }
})();
