/* WORD WORLD: everything is made of its words, at every scale.
   universe > galaxy > sun and planets > Earth > ground > buildings > walls of words >
   what each word is made of > ... > quarks, and inside a quark, the universe again.

   This is Word World with the material of Word City (sandbox/word-engine/): substances built
   their own way, letters tiled and strewn with words, print on every surface at every scale,
   every word in WordNet, and zooming that heads for the word under the finger. The travel is
   its own: one real Earth, map tiles that arrive as you go, a sun that is where it is.

   A node is a word, or a scene ('@earth', '@t:14/x/y', '@city', '@b:i,j' ...). Only what is
   on screen exists. Everything is measured from the node nearest the camera (the anchor),
   so numbers stay small enough to be exact from the edge of the universe to a quark. */
(() => {
'use strict';
const W0 = window.WW, {hex, R0, ADV, L, halfW, letterX, clamp, sst, dot, sub, add, mul, len, norm, cross, mv, tv, col, cols, mm, tr, I3, turn, ortho, toward, rng, mixSeed, measure, at, wrap, segDist} = W0;
const {min, max, abs, sqrt, hypot, exp, log, sin, cos, tan, PI, round, floor} = Math, $ = id => document.getElementById(id), cv = $('c'), Y = [0, 1, 0];
const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'}); if (!gl) { $('fail').style.display = 'grid'; return; }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- what words mean ---------- */
const D = Object.create(null), DICT = new Map(), FORM = new Map(), HOME = Object.create(null), KIND = {p: 'place', b: 'built', l: 'living', s: 'stuff', g: 'land', i: 'idea', k: 'sky'};
for (const l of window.DICTIONARY.split('\n')) DICT.set(l.slice(0, l.indexOf(' ')).toUpperCase(), l); for (const l of window.FORMS.split('\n')) { const [a, b] = l.toUpperCase().split(' '); FORM.set(a, b); } for (const l of window.HOMEWARD.split('\n')) { const [a, n] = l.split(' '); HOME[a.toUpperCase()] = +n; }
const {MATTER} = window.THINGS_; const BIG = new Map(), resolve = w => MATTER[w] || DICT.has(w) ? w : FORM.get(w) || (BIG.has(w) ? w : null); const known = w => !!resolve(w); W0.known = known;
const ref = t => { const [w, k = w] = t.split(':'); return {w, k: resolve(k) || 'NAME', n: 1}; };
const alsoOf = k => { const l = BIG.get(k); if (!l) return null; const f = l.split('|'); return (f[1] === 'd' ? f[2] : f[3] || '').split(' ').filter(Boolean).map(ref); };   // a thing is also made of its definition
function def(k) {
  if (D[k]) return D[k]; let d;
  if (k[0] === '~') { const [ws, as] = k.slice(1).split('|'); d = {kind: 'place', list: ws.split(' ').map(w => ({w, k: as || resolve(w) || 'NAME', n: 1})), parts: true, size: null}; }   // what a stretch of ground or sea is written in
  else if (MATTER[k]) { const [kind, r, size] = MATTER[k].split('|').map(s => s.trim()), lst = r.toUpperCase().split(/\s+/).map(t => { const [a, n] = t.split('*'), [w, key] = a.split(':'); return {w, k: key || resolve(w) || 'NAME', n: +n || 1}; }); d = {kind, list: lst, parts: kind !== 'idea', size: size === undefined ? null : +size}; if (d.parts) d.also = alsoOf(k); }
  else if (DICT.has(k)) { const [, c, ...r] = DICT.get(k).split(' '); d = {kind: KIND[c[0]], list: r.map(t => { const w = t.toUpperCase(); return {w, k: resolve(w) || 'NAME', n: 1}; }), parts: c[1] === '1', size: null}; HOME[k] = parseInt(c[2], 36); if (d.parts) d.also = alsoOf(k); }
  else if (BIG.has(k)) { const [kind, mode, parts] = BIG.get(k).split('|'); d = {kind: HUE[kind] ? kind : 'idea', list: (parts || k).split(' ').map(ref), parts: mode === 'm', size: null}; if (d.parts) d.also = alsoOf(k); }
  else return k === 'NAME' ? D[k] = {kind: 'idea', list: [{w: 'NAME', k: 'NAME', n: 1, c: 1}], parts: false, size: null, sum: 1} : def('NAME');
  let s = 0; for (const p of d.list) p.c = s += p.n; d.sum = s; return D[k] = d;
}
const HUE = {place: ['#2a4a8c', '#1c3264'], built: ['#1b4fc4', '#123485'], living: ['#12794a', '#0b5232'], stuff: ['#7f33bd', '#561f85'], land: ['#7a4a22', '#573315'], sky: ['#3a37a8', '#23216e'], atom: ['#bb2464', '#821543'], particle: ['#0b7285', '#07505e'], idea: ['#000000', '#2b2b2b']}; for (const k in HUE) HUE[k] = HUE[k].map(hex);
const BUILDS = {   // a substance and how it is built, and the things mostly made of it, as in Word City
  BRICK: 'courses', WALL: 'courses', CHIMNEY: 'courses', GLASS: 'glass', WINDOW: 'glass', MIRROR: 'glass', LENS: 'glass', BOTTLE: 'glass', ICE: 'glass',
  WATER: 'water', SEA: 'water', OCEAN: 'water', RIVER: 'water', LAKE: 'water', WAVE: 'water', SEAWATER: 'water', RAIN: 'water',
  STEEL: 'steel', BEAM: 'steel', NAIL: 'steel', BOLT: 'steel', RAIL: 'steel', IRON: null, WOOD: 'wood', TRUNK: 'wood', BRANCH: 'wood', SHELF: 'wood', BARK: 'wood', FOREST: 'wood', TREE: 'wood',
  CONCRETE: 'concrete', PAVEMENT: 'concrete', CURB: 'concrete', STONE: 'concrete', ROCK: 'concrete', GRANITE: 'concrete', GRAVEL: 'concrete', ASPHALT: 'concrete', ROAD: 'concrete', HIGHWAY: 'concrete',
  SAND: 'sand', DUST: 'sand', DUNE: 'sand', SNOW: 'sand', AIR: 'air', CLOUD: 'air', WIND: 'air', SMOKE: 'air', FOG: 'air', GAS: 'air', NEBULA: 'air'};
const buildOf = n => BUILDS[n.key] || 'tile';
const STYLE = {   // how a build is drawn: tube radius, clear tubes, words seen from behind, thinner letters, shine, flow
  tube: {}, level: {}, tile: {}, steel: {shine: 1}, water: {flow: 1}, courses: {noTube: 1}, wood: {grain: 1}, concrete: {grit: 1},
  glass: {rad: 1, alpha: .26, back: 1, thin: .022, hide: 1}, sand: {noTube: 1, back: 1, hide: 1}, air: {noTube: 1, back: 1, hide: 1}};

/* ---------- nodes ---------- */
const hueOf = n => HUE[def(n.key).kind][n.depth & 1];

/* ---------- nodes ---------- */
class Kids { constructor() { this.w = []; this.as = []; this.t = []; this.R = []; this.s = []; this.hw = []; this.of = []; this.at = {}; this.drift = []; this.main = 0; }
  put(w, t, R, s, of, as) { this.w.push(w); this.as.push(as || null); this.t.push(t); this.R.push(R); this.s.push(s); this.hw.push(w[0] === '@' ? 23 : halfW(w)); this.of.push(of || null); return this.w.length - 1; } }
let job = null, ready = []; const made = new Set(); let frame = 0, time = 0;
const typeOf = w => w[0] === '@' ? w.split(':')[0].slice(1) : '';
class Node { constructor(word, key, seed, depth) { this.word = word; this.type = typeOf(word); this.scene = !!this.type; this.key = this.scene ? null : key || resolve(word) || 'NAME'; this.seed = seed; this.depth = depth; this.parent = null; this.ci = -1; this.kids = null; this.nodes = new Map(); this.t = 0; this.seen = 0; this.born = 0; this.build = null; this.style = STYLE.tube; } }

/* scenes: how near is near, how high the ground view starts */
const tileD = q => hypot(max(abs(q[0]) - 16, 0), q[1], max(abs(q[2]) - 16, 0)), cityZ = 24;
const S = {
universe: {r: 34, meters: 2.6e25, name: () => 'UNIVERSE', near: q => len(q) < 90, far: q => len(q) > 150, build: K => W0.universe(K, 11)},
galaxy: {r: 34, meters: 1.5e19, name: () => 'GALAXY', near: q => len(q) < 90, far: q => len(q) > 150, build: K => W0.galaxy(K, 12)},
solar: {r: 44, meters: 1e11, name: () => 'PLANETS', near: q => len(q) < 110, far: q => len(q) > 170, build: K => W0.solar(K, 13)},
earth: {r: 20, meters: 318500, name: () => 'EARTH', near: q => len(q) < 80, far: q => len(q) > 150, build: K => W0.globe(K)},
t: {r: 23, ground: true, name: n => placeName(n), near: q => tileD(q) < 60, far: q => tileD(q) > 110, build: (K, n) => { for (const _ of W0.ground(K, n.word, n.seed, true)); return K; }},
city: {r: 40, ground: true, meters: .53, name: () => 'CITY', near: q => len(q) < 400 && abs(q[1]) < 70, far: q => q[1] > 130 || q[1] < -20, build: K => { K.near = cityNear; return K; }},
b: {r: cityZ, ground: true, meters: .53, name: () => 'STREET', near: q => abs(q[0]) < 16.5 && abs(q[2]) < 14.5 && q[1] < 36, far: q => abs(q[0]) > 19 || abs(q[2]) > 17 || q[1] > 44, build: (K, n) => { const [i, j] = n.word.slice(3).split(',').map(Number); return W0.block(K, i, j, mixSeed(i * 7919 + 13, j * 104729 + 7)); }}};
S.k = {r: cityZ, ground: true, meters: .53, name: () => 'STREET', near: () => false, far: () => false, build: (K, n) => { const [i, j] = n.word.slice(3).split(',').map(Number); return W0.block(K, i, j, mixSeed(i * 7919 + 13, j * 104729 + 7), true); }};   // a block seen from far off: the same buildings in fewer, larger words, out to the horizon
const RW = W0.ROOM_W / 2, RD = W0.ROOM_D / 2, RH = W0.ROOM_H, roomD = q => hypot(max(abs(q[0]) - RW, 0), max(abs(q[1] - RH / 2) - RH / 2, 0), max(abs(q[2]) - RD, 0));
S.r = {r: 11, meters: .53, name: n => n && n.word ? n.word.split(':')[2] : 'ROOM', near: q => roomD(q) < 5, far: q => roomD(q) > 14, build: (K, n) => { const [, b, k] = n.word.split(':'); return W0.room(K, b, k, n.seed); }};   // indoors: rooms.js
const whereIn = n => { let c = n; while (c.parent && !c.scene) c = c.parent; return c.type === 'r' ? c.word.split(':')[2] : ''; };
function insideOf(n) { // which building a door belongs to, and so what is behind it
  let c = n; while (c.parent && !c.parent.scene) c = c.parent; const P = c.parent; if (!P) return 'HOUSE'; if (P.type === 'r') return P.word.split(':')[1]; return (P.kids && P.kids.of[c.ci]) || 'HOUSE'; }
function placeName(n) { // the town, district or country under the viewer, as fits this height
  const K = n.kids, [z] = W0.parse(n.word); if (!K || !anchor) return 'EARTH'; const f = frameOf(n); if (!f) return K.title || 'EARTH'; const q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), d = mv(tr(f.R), mul(col(C, 2), -1)), u = d[1] < -.05 ? min(q[1] / -d[1], 40) : 0, x = clamp(q[0] + d[0] * u, -16, 16), y = clamp(q[2] + d[2] * u, -16, 16), T = W0.parse(n.word), lat = W0.latOf(T[0], T[2] + y / 32 + .5), lon = W0.lonOf(T[0], T[1] + x / 32 + .5); if (z === 5 || !K.names || !K.names.length) return z === 5 ? W0.shore(lat, lon) : W0.whose(lat, lon);
  const want = {8: 2.6, 11: 3.4, 14: 5.4, 17: 7}[z]; let b = null, bs = 1e9; for (const [a, c, rk, r, nm] of K.names) { const s = hypot(a - x, c - y) / (z === 17 ? 9 : 3.5) + abs(rk - want) * 1.7 + min(r, 20) * .3; if (s < bs) { bs = s; b = nm; } } return b; }
const metersOf = n => n.type === 't' ? W0.metres(n.word) : S[n.type].meters;
const cityAt = (i, j) => (i + 5000) * 10000 + (j + 5000);
function cityKid(K, i, j) { const k = cityAt(i, j); if (!K.w[k]) { K.w[k] = '@b:' + i + ',' + j; K.as[k] = null; K.t[k] = [i * W0.BW, 0, j * W0.BD]; K.R[k] = I3; K.s[k] = 1; K.hw[k] = 23; } return k; }
const SKYLINE = 1e9, horizon = 13;
function farKid(K, i, j) { const k = SKYLINE + cityAt(i, j); if (!K.w[k]) { const b = cityKid(K, i, j); K.w[k] = '@k:' + i + ',' + j; K.as[k] = null; K.t[k] = K.t[b]; K.R[k] = I3; K.s[k] = 1; K.hw[k] = 23; } return k; }
function cityNear(q) { const K = this, key = round(q[0] / W0.BW) + ',' + round(q[2] / W0.BD) + (q[1] < 90); if (K.ids && K.idk === key) return K.ids; K.idk = key; return K.ids = cityIds.call(K, q); }
function cityIds(q) { const K = this, ci = round(q[0] / W0.BW), cj = round(q[2] / W0.BD), o = []; for (let a = -5; a <= 5; a++) for (let b = -6; b <= 6; b++) if (abs(ci + a) < 4999 && abs(cj + b) < 4999) o.push(cityKid(K, ci + a, cj + b)); if (q[1] < 90) for (let a = -horizon; a <= horizon; a++) for (let b = -horizon - 1; b <= horizon + 1; b++) if ((abs(a) > 2 || abs(b) > 2) && a * a * 1.28 + b * b < 215 && abs(ci + a) < 4999 && abs(cj + b) < 4999) o.push(farKid(K, ci + a, cj + b)); return o; }   // blocks are made up as they are reached
const LOOP = {UPQUARK: ['UP', 0, 0, .1], DOWNQUARK: ['DOWN', 0, .04, 0], QUARK: ['QUARK', 0, 0, 0], GLUON: ['GLUON', 3, 0, 0], ELECTRON: ['ELECTRON', 6, 0, 0], PHOTON: ['PHOTON', 2, 0, 0], WORLD: ['WORLD', 1, 0, 0]};   // the smallest things hold the universe, in the space inside one of their letters
/* a word's parts, drawn one at a time: a definition reads in order, a thing's parts come at random
   (about one in five is the word itself, so it never runs out) */
const STOP = new Set('A AN THE OF OR AND TO IN ON AT BY FOR AS IS ARE WAS WERE BE BEEN BEING THAT WHICH WHO WHOM WHOSE WHAT WHEN WHERE FROM ITS IT THIS THESE THOSE WITH INTO ONTO UPON THAN THEN SO SUCH NOT NO ANY SOME ONE HAS HAVE HAD DOES DO DID CAN MAY USED USUALLY OFTEN ESPECIALLY ALSO OTHER ETC VERY MORE MOST'.split(' '));   // little words stay in the print, but nothing is made of them
function parts(node, d, rnd) {
  const self = d.parts && d.list.every(p => p.k === node.key), al = (d.also || []).filter(p => !STOP.has(p.w) && p.w !== node.word), dl = d.parts ? null : d.list.filter(p => !STOP.has(p.w) && p.w !== node.word); let seq = dl && dl.length ? dl : d.list;
  let lone = false; if (!d.parts && !(dl && dl.length) || self && !al.length) for (let a = node.parent; a && !a.scene; a = a.parent) { const pd = def(a.key), l = (pd.parts ? [...(pd.also || []), ...pd.list] : pd.list).filter(p => !STOP.has(p.w) && p.w !== node.word && p.k !== node.key); if (l.length) { seq = l; lone = true; break; } }   // a word with no meaning of its own (THE, SOMETHING, UP) is made of the sentence it stands in
  return () => { let n = 0, m = 0, last = '', src = 0; const f = () => { let p; src = 0; if (lone && !(d.parts && rnd() < .12) || !d.parts) { p = seq[n++ % seq.length]; src = 1; } else if (node.word.length > 1 && rnd() < (self ? .12 : .07)) p = {w: node.word, k: node.key}; else if (al.length && (self || rnd() < .25)) { p = al[m++ % al.length]; src = 2; } else { let g = 0; do p = drawOne(d, rnd()); while (p.w === last && ++g < 3); } last = p.w; f.cur = p; return p; }; f.undo = () => { if (src === 1) n--; else if (src === 2) m--; }; return f; };
}
const drawOne = (d, r) => { const x = r * d.sum; for (const p of d.list) if (x < p.c) return p; return d.list[d.list.length - 1]; };
const strokesOf = (word, i) => L[word.charCodeAt(i) - 65];
const FIELD = new Map(), FN = 112, FW = 1.4;
function field(st) { let f = FIELD.get(st); if (f) return f; f = new Float32Array(FN * FN); const sg = []; for (const s of st) for (let k = 1; k < s.length; k++) { const A = s[k - 1], B = s[k], dx = B[0] - A[0], dy = B[1] - A[1], dz = (B[2] || 0) - (A[2] || 0); sg.push([A[0], A[1], A[2] || 0, dx, dy, dz, 1 / max(dx * dx + dy * dy + dz * dz, 1e-12)]); }
  for (let j = 0; j < FN; j++) { const y = (j / (FN - 1) - .5) * FW; for (let i = 0; i < FN; i++) { const x = (i / (FN - 1) - .5) * FW; let b = 81; for (const [ax, ay, az, dx, dy, dz, il] of sg) { const px = x - ax, py = y - ay, pz = -az, t = clamp((px * dx + py * dy + pz * dz) * il, 0, 1), ex = px - t * dx, ey = py - t * dy, ez = pz - t * dz, d = ex * ex + ey * ey + ez * ez; if (d < b) b = d; } f[j * FN + i] = sqrt(b); } }
  FIELD.set(st, f); return f; }   /* how far each point of a letter's square is from its strokes, once per letter; plain numbers, no arrays, so the first second does not stall */   // how far each point of a letter's square is from its strokes, once per letter
const nearStroke = st => { const f = field(st), k = (FN - 1) / FW; return (x, y) => { const u = clamp((x + FW / 2) * k, 0, FN - 1.001), v = clamp((y + FW / 2) * k, 0, FN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, o = j * FN + i; return (f[o] * (1 - a) + f[o + 1] * a) * (1 - b) + (f[o + FN] * (1 - a) + f[o + FN + 1] * a) * b; }; };
const blocker = (st, r) => { const near = nearStroke(st), R2 = r * .985 * r * .985; return p => { const d = near(p[0], p[1]); return d * d + p[2] * p[2] < R2; }; };
const SPANS = new Map();
function spans(w, i, near, y, r) { const k = w[i] + y.toFixed(4) + r.toFixed(4); let o = SPANS.get(k); if (!o) SPANS.set(k, o = spansAt(near, y, r)); return o; }
function spansAt(near, y, r) { const o = []; let a = null; const step = .006; for (let x = -.36; x <= .36; x += step) { const inn = near(x, y) < r; if (inn && a === null) a = x; if (!inn && a !== null) { o.push([a, x - step]); a = null; } } if (a !== null) o.push([a, .36]); return o; }

const BUILD = {
  tube(node, K, next) { // words wrapped round each stroke, in rings
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next(), bl = blocker(st, R0);
      for (const s of st) wrap(s, R0, s.length > 2 ? .029 : .031, 13, () => f().w, (w, p, R, h) => K.put(w, [p[0] + ox, p[1], p[2]], R, h, null, f.cur.k), bl, {gap: .55}); } },
  steel(node, K, next) { // long lines of words, end to end, packed tight round the stroke
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next(), bl = blocker(st, R0);
      for (const s of st) wrap(s, R0, .019, 21, () => f().w, (w, p, R, h) => K.put(w, [p[0] + ox, p[1], p[2]], R, h, null, f.cur.k), bl, {gap: .14}); } },
  glass(node, K, next) { // a thin clear tube, a few thin words round it, the far ones read backwards through it
    const r = R0 * .42; node.thinR = r;
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next(), bl = blocker(st, r);
      for (const s of st) wrap(s, r, .026, 6, () => f().w, (w, p, R, h) => K.put(w, [p[0] + ox, p[1], p[2]], R, h, null, f.cur.k), bl, {gap: 1.7}); } },
  level(node, K, next, rnd, N = 28, h0 = .029) { // from WORD PICTURE: each letter filled with level lines of words
    const r = R0 * .97, f = next();
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), near = nearStroke(strokesOf(node.word, i)), wl = node.word.length;
      const lo = i ? (letterX(node.word, i - 1) - ox) / 2 + .006 : -1, hi = i < wl - 1 ? (letterX(node.word, i + 1) - ox) / 2 - .006 : 1;   /* each letter keeps to its own side of the gap, so rows in two letters never run into one another */
      for (let k = 0; k < N; k++) { const y = .5 - (k + .5) / N;
        for (const [s0, s1] of spans(node.word, i, near, y, r)) { const x0 = max(s0, lo), x1 = min(s1, hi), w = x1 - x0; if (w < .035) continue; let u = x0, g = 0;
          while (g++ < 30) { const p = f(), l1 = 2 * halfW(p.w); let h = h0; if (u === x0 && l1 * h > w) h = w / l1; else if (u + l1 * h > x1 + .004) { f.undo(); break; }
            const c = u + l1 * h / 2; let z = R0; for (let e = -2; e < 3; e++) for (const o of [-.45, 0, .45]) z = min(z, near(c + l1 * h * .24 * e, y + o * h));
            K.put(p.w, [ox + c, y, sqrt(max(0, R0 * R0 - z * z)) + .0045], I3.slice(), h, null, p.k); u += l1 * h + h * .55; if (u > x1) break; } } } } },
  tile(node, K, next, rnd) { // neat and cluttered at once: each letter's face tiled with level rows of words, and loose words strewn round its sides and over it
    BUILD.level(node, K, next, rnd, 20, .036);
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next(), bl = blocker(st, R0);
      for (const s0 of st) { const S = measure(s0), Len = S[S.length - 1], n = Math.round(Len * 60);
        for (let q = 0; q < n; q++) { const u = rnd() * Len, a = at(s0, S, max(0, u - .01)), b = at(s0, S, min(Len, u + .01)), T = norm(sub(b, a)), Z = abs(T[2]) > .9 ? [0, 1, 0] : [0, 0, 1], N2 = norm(cross(T, Z)), Zp = cross(N2, T), th = rnd() * 2 * PI, O = add(mul(Zp, cos(th)), mul(N2, sin(th)));
          if (O[2] > .5 && rnd() < .75) continue; const p = f(), h = .016 + .034 * rnd() * rnd(), pos = add(at(s0, S, u), mul(O, R0 + h * R0 * 1.8 + .002)); if (bl(add(pos, mul(T, h)))) continue;
          const ang = (rnd() - .5) * (rnd() < .5 ? .5 : 2 * PI), X0 = norm(sub(T, mul(O, dot(T, O)))), Y0 = cross(O, X0), X = add(mul(X0, cos(ang)), mul(Y0, sin(ang))); K.put(p.w, [pos[0] + ox, pos[1], pos[2]], cols(X, cross(O, X), O), h, null, p.k); } } } },
  courses(node, K, next, rnd) { // bricks laid in courses, each brick a word; mortar in the joints
    const N = 26, ch = 1 / N, bl = ch * 2.25, j = ch * .17, V = [], f = next(), hb = hueOf(node), hm = HUE.stuff[node.depth + 1 & 1], back = [-1, 0, 0, 0, 1, 0, 0, 0, -1];
    const box = (x0, y0, x1, y1, z, c) => { const P = [[x0, y0, -z], [x1, y0, -z], [x1, y1, -z], [x0, y1, -z], [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], F = [[4, 5, 6, 7, [0, 0, 1]], [1, 0, 3, 2, [0, 0, -1]], [0, 4, 7, 3, [-1, 0, 0]], [5, 1, 2, 6, [1, 0, 0]], [7, 6, 2, 3, [0, 1, 0]], [0, 1, 5, 4, [0, -1, 0]]];
      for (const [a, b, e, g, nn] of F) for (const q of [a, b, e, a, e, g]) V.push(...P[q], ...nn, ...c); };
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), near = nearStroke(strokesOf(node.word, i));
      for (let k = 0; k < N; k++) { const y = .5 - (k + .5) / N, off = k & 1 ? bl / 2 : 0;
        for (const [x0, x1] of spans(node.word, i, near, y, R0)) { if (x1 - x0 < .012) continue;
          for (let m = Math.floor((x0 + .5 + off) / bl); ; m++) { const g0 = m * bl - .5 - off, a = max(x0, g0), b = min(x1, g0 + bl); if (a >= x1) break; if (b - a < .006) continue;
            const xc = (a + b) / 2, d = near(xc, y), zf = max(sqrt(max(0, R0 * R0 - d * d)), R0 * .35), sh = .9 + .2 * rnd(), c = hb.map(v => min(1, v * sh));
            box(ox + a + j / 2, y - ch / 2 + j / 2, ox + b - j / 2, y + ch / 2 - j / 2, zf, c); box(ox + a, y - ch / 2, ox + b, y + ch / 2, zf * .8, hm);   // the brick, and its mortar bed
            const bw = b - a - j; if (bw < bl * .32) continue; const p = f(), h = min((ch - j) * .66, bw * .86 / (2 * halfW(p.w)));
            K.put(p.w, [ox + xc, y, zf + .0016], I3.slice(), h, null, p.k); K.put(p.w, [ox + xc, y, -zf - .0016], back.slice(), h, null, p.k); } } } }
    K.solid = V; },
  wood(node, K, next) { // long words running with the grain, a little wavy, packed in a few wide bands
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next(), bl = blocker(st, R0);
      for (const s of st) wrap(s, R0, .024, 11, () => f().w, (w, p, R, h) => K.put(w, [p[0] + ox, p[1], p[2]], R, h, null, f.cur.k), bl, {gap: .3}); } },
  concrete(node, K, next, rnd) { // words set at every angle on the surface, big and small, like stones in grit
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next(), bl = blocker(st, R0);
      for (const s0 of st) { const S = measure(s0), Len = S[S.length - 1], n = Math.round(Len * 210);
        for (let q = 0; q < n; q++) { const u = rnd() * Len, a = at(s0, S, max(0, u - .01)), b = at(s0, S, min(Len, u + .01)), T = norm(sub(b, a)), Z = abs(T[2]) > .9 ? [0, 1, 0] : [0, 0, 1], N2 = norm(cross(T, Z)), Zp = cross(N2, T), th = rnd() * 2 * PI, O = add(mul(Zp, cos(th)), mul(N2, sin(th)));
          if (O[2] < -.35 && rnd() < .7) continue; const p = f(), h = .012 + .03 * rnd() * rnd(), pos = add(at(s0, S, u), mul(O, R0 + h * R0 * 1.8 + .001)); if (bl(add(pos, mul(T, h)))) continue;
          const ang = rnd() * 2 * PI, X0 = norm(sub(T, mul(O, dot(T, O)))), Y0 = cross(O, X0), X = add(mul(X0, cos(ang)), mul(Y0, sin(ang))); K.put(p.w, [pos[0] + ox, pos[1], pos[2]], cols(X, cross(O, X), O), h, null, p.k); } } } },
  sand(node, K, next, rnd) { // loose grains: words at random turns, heaped inside the letter, nothing holding them
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next();
      for (const s0 of st) { const S = measure(s0), Len = S[S.length - 1], n = Math.round(Len * 400);
        for (let q = 0; q < n; q++) { const u = rnd() * Len, c = at(s0, S, u), d = norm([rnd() - .5, rnd() - .5, rnd() - .5]), rr = R0 * Math.cbrt(rnd()) * 1.05, pos = add(c, mul(d, rr)); if (pos[1] < -.5) pos[1] = -.5 + rnd() * .02;
          const p = f(), X = norm([rnd() - .5, rnd() - .5, rnd() - .5]), O0 = norm([rnd() - .5, rnd() - .5, rnd() - .5]), O = norm(sub(O0, mul(X, dot(O0, X)))), h = .008 + .012 * rnd(); K.put(p.w, [pos[0] + ox, pos[1], pos[2]], cols(X, cross(O, X), O), h, null, p.k); } } } },
  air(node, K, next, rnd) { // a few words drifting about where the letter would be
    const items = K.flow = [];
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next();
      for (const s0 of st) { const S = measure(s0), Len = S[S.length - 1], n = Math.round(Len * 38);
        for (let q = 0; q < n; q++) { const c = at(s0, S, rnd() * Len), d = norm([rnd() - .5, rnd() - .5, (rnd() - .5) * .6]), pos = add(c, mul(d, R0 * (.4 + 1.6 * rnd()))), p = f(), a = rnd() * 2 * PI, X = [cos(a * .2), sin(a * .2), 0];
          const id = K.put(p.w, [pos[0] + ox, pos[1], pos[2]], cols(X, cross([0, 0, 1], X), [0, 0, 1]), .022 + .02 * rnd(), null, p.k); items.push({id, air: 1, t0: K.t[id].slice(), ph: rnd() * 9, amp: R0 * (.3 + .5 * rnd()), sp: still ? 0 : .3 + .4 * rnd()}); } } } },
  water(node, K, next, rnd) { // words carried along each stroke, faster in some rings than others
    const items = K.flow = [], h = .029, ring = 10;
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), st = strokesOf(node.word, i), f = next(), bl = blocker(st, R0);
      for (const s0 of st) { const P = s0.map(v => [v[0] + ox, v[1], v[2]]), S = measure(P), Len = S[S.length - 1], T0 = norm(sub(P[P.length - 1], P[0])), Z = abs(T0[2]) > .9 ? [0, 1, 0] : [0, 0, 1], T1 = norm(sub(at(P, S, Len * .6), at(P, S, Len * .4)));
        for (let k = 0; k < ring; k++) { const th = k * 2 * PI / ring, ct = cos(th), stt = sin(th), dir = abs(T1[0]) > .3 ? (T1[0] * (ct > -.3 ? 1 : -1) > 0 ? 1 : -1) : (T1[1] < 0 ? 1 : -1), speed = still ? 0 : .028 + .03 * rnd(), row = [];
          let u = rnd() * h, total = 0; while (u < Len + h * 2) { const p = f(), l = 2 * halfW(p.w) * h, id = K.put(p.w, [0, 0, 0], I3.slice(), h, null, p.k); row.push({id, u, l}); u += l + h * .9; } total = u;
          for (const r of row) items.push({id: r.id, u: r.u, l: r.l, P, S, Len, ct, st: stt, Z, dir, h, speed, loop: total, bl}); } } }
    for (const it of items) place(K, it); }
};
function place(K, it) { // where a flowing word stands now
  const {P, S, Len, l, h} = it, s0 = it.u - h * 1.5, f = sst(0, h * 1.2, s0) * sst(0, h * 1.2, Len - s0 - l), le = l * max(f, .02), c = s0 + l / 2;
  const a = at(P, S, clamp(c - le / 2, 0, Len)), b = at(P, S, clamp(c + le / 2, 0, Len)), m = at(P, S, clamp(c, 0, Len)), T = norm(sub(b, a)), N2 = norm(cross(T, it.Z)), Zp = cross(N2, T), O = add(mul(Zp, it.ct), mul(N2, it.st));
  const ctr = mul(add(a, b), .5), sag = max(0, dot(sub(m, ctr), O)), hs = h * f, pos = add(ctr, mul(O, R0 + sag + hs * R0 * 1.8)), X = mul(T, it.dir), R = cols(X, cross(O, X), O);
  const t = K.t[it.id], Rk = K.R[it.id]; for (let q = 0; q < 3; q++) t[q] = pos[q]; for (let q = 0; q < 9; q++) Rk[q] = R[q]; K.s[it.id] = f < .03 || it.bl(pos) ? 0 : hs;
}
function flow(n, dt) { // move the words of water on, except one being looked into
  const K = n.kids; if (!K.flow || n.flowed === frame) return; n.flowed = frame; if (still) return;
  const aim_ = fly && fly.g.n === n ? fly.g.k : -1; for (const it of K.flow) { const c = n.nodes.get(it.id); if (c && c.t > .2 || it.id === aim_) continue; if (it.air) { const t = K.t[it.id], w = time * it.sp + it.ph; t[0] = it.t0[0] + it.amp * sin(w); t[1] = it.t0[1] + it.amp * sin(w * .77 + 2); t[2] = it.t0[2] + it.amp * .6 * sin(w * .53 + 4); continue; } it.u = (it.u + it.speed * dt) % it.loop; place(K, it); }
  for (const [k, c] of n.nodes) c.s = K.s[k] || 1e-9; writeGlyphs(n); gl.bindBuffer(gl.ARRAY_BUFFER, n.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, n.gdata);
}

function wordKids(node) {
  const K = new Kids(), d = def(node.key), rnd = rng(node.seed); node.build = buildOf(node); node.style = STYLE[node.build] || STYLE.tube;
  BUILD[node.build](node, K, parts(node, d, rnd), rnd); K.main = K.w.length;
  if (node.word === 'CITY') K.inner = K.put('@city', [letterX('CITY', 0) + .05, -.12, 0], I3.slice(), .0068); if (node.key === 'DOOR' || node.key === 'ROOM') { const o = letterX(node.word, 1), b = insideOf(node); K.inner = K.put('@r:' + b + ':' + W0.roomIn(b, node.seed, whereIn(node)), [o, -RH / 2 * .0105, -.009], I3.slice(), .0105); } const lp = LOOP[node.key]; if (lp && lp[0] === node.word) K.inner = K.put('@universe', [letterX(lp[0], lp[1]) + lp[2], lp[3], 0], I3.slice(), .0044);
  return K;
}
function grow(n) { if (!n.kids) fill(n); return n.kids; }
function writeGlyphs(n, K = n.kids, a = n.gdata) { for (let i = 0; i < K.w.length; i++) { const w = K.w[i]; if (w[0] === '@') continue; let o = K.go[i] * 11; const R = K.R[i], s = K === n.kids && n.hidden && n.hidden.has(i) ? 0 : K.s[i], t = K.t[i], key = keyIx(K.as[i] || resolve(w)), eg = K.edge && K.edge.has(i) ? 32 : 0; for (let j = 0; j < w.length; j++) { const x = letterX(w, j) * s; a[o] = t[0] + R[0] * x; a[o + 1] = t[1] + R[1] * x; a[o + 2] = t[2] + R[2] * x; for (let q = 0; q < 6; q++) a[o + 3 + q] = R[q] * s; a[o + 9] = w.charCodeAt(j) - 65 + eg; a[o + 10] = key; o += 11; } } }
function fill(n) { for (const _ of making(n, n.kids = n.scene ? S[n.type].build(new Kids(), n) : wordKids(n))); }
function* making(n, K) { // lay a word or a scene out and send it to the graphics chip; a big one stops for breath on the way
  let c = 0, m = 0; K.go = [];
  if (!K.near) { const ord = K.w.map((_, i) => i); if (n.scene && K.main) for (let i = ord.length - 1, r = rng(5); i > K.main; i--) { const j = K.main + (r() * (i - K.main + 1) | 0); [ord[i], ord[j]] = [ord[j], ord[i]]; }   // ground words in a mixed order, so they thin out evenly
    for (const i of ord) { K.go[i] = c; if (K.w[i][0] !== '@') { c += K.w[i].length; if (i < K.main) m += K.w[i].length; } } }
  const gdata = new Float32Array(c * 11); if (!K.near) writeGlyphs(n, K, gdata); yield; const solid = K.solid && K.solid.length ? yield* pack(K.solid, K.marks, keyIx(n.scene ? 'CITY' : n.key)) : null; yield;
  if (n.kids !== K) { const nodes = n.nodes; free(n); n.kids = K; for (const [k, q] of nodes) if (!q.scene && q !== anchor) nodes.delete(k); }   // the finished square takes the stand-in's place in one go
  n.count = c; n.main = K.main ? m : c; n.gdata = gdata; n.vao = glyphs(n.gdata, n.buf = gl.createBuffer()); n.hidden = new Set(); n.big = 0; if (!K.near) for (let i = 0; i < K.s.length; i++) if (K.s[i] > n.big && K.w[i][0] !== '@') n.big = K.s[i];
  if (solid) { n.sbuf = gl.createBuffer(); n.svao = gl.createVertexArray(); gl.bindVertexArray(n.svao); gl.bindBuffer(gl.ARRAY_BUFFER, n.sbuf); gl.bufferData(gl.ARRAY_BUFFER, solid, gl.STATIC_DRAW); [[3, gl.FLOAT, false, 0], [3, gl.BYTE, true, 12], [3, gl.UNSIGNED_BYTE, true, 16], [1, gl.FLOAT, false, 20], [1, gl.UNSIGNED_BYTE, false, 19]].forEach(([c, t, nm, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, t, nm, 24, o); }); n.sn = K.solid.length / 9; K.solid = null; } gl.bindVertexArray(null); n.seen = frame; made.add(n);
}
function* pack(S, marks, k0) { const n = S.length / 9, b = new ArrayBuffer(n * 24), f = new Float32Array(b), s = new Int8Array(b), u = new Uint8Array(b); let mi = 0, key = k0, fl = 0; for (let i = 0, j = 0; i < n; i++, j += 9) { if (!(i & 8191) && i) yield; while (marks && mi < marks.length && marks[mi][0] <= i) { key = keyIx(marks[mi][1]); fl = marks[mi++][2] || 0; } f[i * 6 + 5] = key; u[i * 24 + 19] = fl; f[i * 6] = S[j]; f[i * 6 + 1] = S[j + 1]; f[i * 6 + 2] = S[j + 2]; for (let k = 0; k < 3; k++) { s[i * 24 + 12 + k] = S[j + 3 + k] * 127; u[i * 24 + 16 + k] = min(255, S[j + 6 + k] * 255); } } return b; }   // 24 bytes a corner: place, facing, colour, what kind of surface, which entry it is written in
function free(n) { for (const b of ['buf', 'sbuf']) if (n[b]) gl.deleteBuffer(n[b]); for (const b of ['vao', 'svao']) if (n[b]) gl.deleteVertexArray(n[b]); n.buf = n.sbuf = n.vao = n.svao = null; n.sn = 0; n.kids = null; n.gdata = null; made.delete(n); if (job && job.n === n) job = null; }
function glyphs(a, b) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); [[1, 3, 0], [2, 3, 12], [3, 3, 24], [4, 1, 36], [5, 1, 40]].forEach(([l, z, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 44, off); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); return v; }
function hideWord(n, i, on) { // a clear word's flat letters give way to the word itself
  if (!n.buf || n.hidden.has(i) === on) return; on ? n.hidden.add(i) : n.hidden.delete(i); const K = n.kids, w = K.w[i], o = K.go[i] * 11, a = n.gdata.subarray(o, o + w.length * 11);
  if (on) { for (let j = 0; j < w.length; j++) for (let q = 3; q < 9; q++) a[j * 11 + q] = 0; } else { const R = K.R[i], s = K.s[i]; for (let j = 0; j < w.length; j++) for (let q = 0; q < 6; q++) a[j * 11 + 3 + q] = R[q] * s; }
  gl.bindBuffer(gl.ARRAY_BUFFER, n.buf); gl.bufferSubData(gl.ARRAY_BUFFER, o * 4, a);
}
function hideWord(n, i, on) { // a clear word's flat letters give way to the word itself
  if (!n.buf || n.hidden.has(i) === on) return; on ? n.hidden.add(i) : n.hidden.delete(i); const K = n.kids, w = K.w[i], o = K.go[i] * 11, a = n.gdata.subarray(o, o + w.length * 11);
  if (on) { for (let j = 0; j < w.length; j++) for (let q = 3; q < 9; q++) a[j * 11 + q] = 0; } else { const R = K.R[i], s = K.s[i]; for (let j = 0; j < w.length; j++) for (let q = 0; q < 6; q++) a[j * 11 + 3 + q] = R[q] * s; }
  gl.bindBuffer(gl.ARRAY_BUFFER, n.buf); gl.bufferSubData(gl.ARRAY_BUFFER, o * 4, a);
}
function child(n, k) { let c = n.nodes.get(k); if (c) return c; const K = grow(n), w = K.w[k]; c = new Node(w, K.as[k], w[0] === '@' && w[1] !== 'r' ? 5 : mixSeed(n.seed, k + 1), n.depth + 1); tie(c, n, k); return c; }
function tie(c, n, k) { const K = grow(n); c.parent = n; c.ci = k; c.R = K.R[k]; c.s = K.s[k]; c.p = K.t[k]; n.nodes.set(k, c); }
function sceneAbove(w) { // which scene holds this one
  const t = typeOf(w); if (t === 'b') return '@city'; if (t === 'city') { const q = W0.tileAt(17, ...W0.CITY_AT); return W0.tileKey(17, q.x, q.y); } if (t === 't') { const [z, x, y] = W0.parse(w); return z > 5 ? W0.tileKey(z - 3, x >> 3, y >> 3) : '@earth'; } return {earth: '@solar', solar: '@galaxy', galaxy: '@universe'}[t] || null; }
const slot = (p, w) => { const K = grow(p); if (p.type === 'city') { const [i, j] = w.slice(3).split(',').map(Number); return cityKid(K, i, j); } if (p.type === 't' && typeOf(w) === 't') { const [, x, y] = W0.parse(w); return (y & 7) * 8 + (x & 7); } return K.w.indexOf(w); };
function above(n) { // outward has no end either
  if (n.parent) return n.parent; if (n.scene) { const w = sceneAbove(n.word); if (w) { const p = roots.get(w) || new Node(w, null, 5, n.depth - 1); roots.set(w, p); const k = slot(p, n.word); if (k < 0) return null; tie(n, p, k); p.t = 1; return p; } }
  const w = n.word; if (n.scene) { const p = new Node('UP', 'UPQUARK', 77, n.depth - 1); tie(n, p, grow(p).inner); p.t = 1; p.up = ['PROTON', 'SODIUM', 'SODA', 'GLASS', 'WINDOW', '@city']; return p; }   /* the universe sits in a quark, and outward from it runs the drift's dive backwards: proton, sodium, soda, glass, a window; past the window you are back in the city (a fade, not a parent: a parent would make a ring the code could walk forever) */
  if (n.up) { const [o, ...rest] = n.up; if (o === '@city') return null; const p = holdIn(n, o, 5); if (p) { p.up = rest; return p; } }
  if (!used) { used = new Map(); const see = (w, k) => { if (w === k) return; const a = used.get(w); a ? a.push(k) : used.set(w, [k]); }; for (const [k, l] of DICT) { const t = l.toUpperCase().split(' '); for (let i = 2; i < t.length; i++) see(t[i], k); } for (const k in MATTER) for (const q of def(k).list) see(q.w, k); }
  if (MATTER[n.key]) { const o = Object.keys(MATTER).filter(k => k !== n.key && def(k).parts && def(k).list.some(q => q.w === w && q.k === n.key)).map(k => [def(k).size > 0 ? log(def(k).size) : -50, k]).sort((a, b) => b[0] - a[0]).slice(0, 5); const r = rng(mixSeed(n.seed, 78)); if (o.length) { const k = holdIn(n, o[r() * o.length | 0][1], 5); if (k) return k; for (const [, q] of o) { const p = holdIn(n, q, 3); if (p) return p; } } }   // matter goes outward to the bigger things made of it
  const rnd = rng(mixSeed(n.seed, 77)), all = [...new Set(used.get(w) || [])].map(k => [(used.get(k) || []).length, k]).filter(a => a[0] > 8).sort((a, b) => b[0] - a[0]).slice(0, 6).map(a => a[1]);   // climb into the words most other words are made of
  for (const o of all.sort(() => rnd() - .5).slice(0, 6)) { const p = holdIn(n, o, 3); if (p) return p; }
  return null;
}
function holdIn(n, o, tries) { for (let a = 0; a < tries; a++) { const p = new Node(o, o, mixSeed(n.seed, 100 + a), n.depth - 1), K = grow(p); let k = -1, b = -9; K.w.forEach((x, i) => { if (x === n.word && K.s[i] > 0 && K.R[i][8] + K.R[i][0] * .5 > b) { b = K.R[i][8] + K.R[i][0] * .5; k = i; } }); if (k < 0) { free(p); continue; } n.key = K.as[k] || n.key; tie(n, p, k); p.t = 1; return p; } return null; }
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
const FINE = `uniform sampler2D uA;uniform highp usampler2D uStr;uniform float uRow,uUnit,uDpr,uLv,uTop;
vec4 st(int x,float key){int k=int(key);return vec4(texelFetch(uStr,ivec2(x+64*(k/4096),k%4096),0));}
float hsh(float x){return fract(sin(x*12.9898)*43758.5453);}
float szOf(float key,float dflt){float b=st(62,key).r;return b<.5?dflt:pow(10.,b/8.-20.);}
float fineAt(vec2 u,float px,float key,float unit){ // print at every scale on a surface: rows of what it is made of. Each word keeps its own patch, and the finer print inside it is that word's parts, whole words only; it goes down a level only once the rows are smaller than the parts really are
  px=max(px,1e-12);float ink=0.,rowH=uRow,k0=key,S=szOf(key,unit*8.),x0=0.,x1=0.,y0=0.;bool open=true;
  for(int k=0;k<12;k++){float pr=rowH/px/uDpr;if(pr<1.7||float(k)>=uLv)break;
    float cw=rowH*.656,row=floor((u.y-y0)/rowH),fy=fract((u.y-y0)/rowH),L=max(st(63,k0).r,1.);
    float sh=floor(hsh(row+k0*7.31)*L);sh-=st(int(sh),k0).a;
    float xi=(u.x-x0)/cw,i=floor(xi),fx=fract(xi);vec4 t=st(int(mod(i+sh,L)),k0);
    bool fits=t.r<26.&&(open||(i>=0.&&i+t.b<=floor((x1-x0)/cw+.001)));
    if(pr<54.&&fits){float vis=smoothstep(1.7,3.6,pr)*(1.-smoothstep(uTop*.48,uTop,pr));vec2 l=vec2((fx-.5)*.82,(fy-.5)*1.25);vec2 cuv=(vec2(mod(t.r,8.),floor(t.r/8.))+vec2(l.x,-l.y)/1.25+.5)/vec2(8.,4.);
      float lu=px*1.25/rowH,d=(textureLod(uA,cuv,max(0.,log2(80.*px/rowH))).r-.5)*.4+.012;ink=max(ink,clamp(d/(lu*.8)+.5,0.,1.)*vis);}
    if(fits){float Sg=szOf(t.g,S/6.);if(rowH*.25*unit<Sg*.7&&t.g!=k0){k0=t.g;S=Sg;float a=x0+(i-t.a)*cw;x0=a;x1=a+(t.a+t.b)*cw;y0+=row*rowH;open=false;}}
    rowH*=.25;}
  return ink;}
float fine(vec3 p,vec3 n,float key,float unit){vec3 an=abs(n);vec2 u=an.y>max(an.x,an.z)?p.xz*vec2(1.,-1.):an.x>an.z?vec2(p.z*sign(-n.x),p.y):vec2(p.x*sign(n.z),p.y);return fineAt(u,length(fwidth(u)),key,unit);}
float wall(vec3 p,vec3 n,float key,float unit){   // real walls stand at any angle: the print runs along each one
  vec2 h=n.xz;float l=length(h);vec2 u=abs(n.y)>.72||l<.01?p.xz*vec2(1.,-1.):vec2(dot(p.xz,vec2(h.y,-h.x)/l),p.y);return fineAt(u,length(fwidth(u)),key,unit);}
float globe(vec3 p,float key,float unit){   // on the Earth it follows the parallels
  float r=length(p),la=asin(clamp(p.y/r,-1.,1.))*r,b=(floor(la/uRow)+.5)*uRow/r;return fineAt(vec2(atan(p.x,p.z)*r*cos(b),la),length(fwidth(p)),key,unit);}`;
const VIEW = `uniform mat3 uV;uniform vec3 uT;uniform vec4 uP;out vec3 v;vec4 put(vec3 p){v=uV*p+uT;return vec4(v.x*uP.x,v.y*uP.y,v.z*uP.z+uP.w,-v.z);}`;
const pSky = prog(`layout(location=0) in vec2 a;out vec2 q;void main(){q=a*1.6;gl_Position=vec4(a*1.6,.9999,1.);}`, `in vec2 q;out vec4 o;uniform vec4 uP;${SKY}void main(){o=vec4(back(vec3(q/uP.xy,-1.)),1.);}`);
const pGlyph = prog(`layout(location=0) in vec2 a;layout(location=1) in vec3 aP;layout(location=2) in vec3 aR;layout(location=3) in vec3 aU;layout(location=4) in float aG;layout(location=5) in float aK;
uniform vec3 uCam;uniform float uBig,uBack;flat out float gk;out vec2 q;out vec2 uv;flat out float edge;${VIEW}void main(){q=a;gk=aK;edge=step(31.5,aG);float g=mod(aG,32.);vec2 c=vec2(mod(g,8.),floor(g/8.));uv=(c+vec2(a.x,-a.y)/1.25+.5)/vec2(8.,4.);
if(dot(aU,aU)<1e-30||uBack<.5&&dot(normalize(cross(aR,aU)),normalize(uCam-aP))<.05||length(aU)>uBig*length(uCam-aP)){gl_Position=vec4(2.,2.,2.,1.);v=vec3(0.);return;}gl_Position=put(aP+aR*a.x+aU*a.y);}`,
`in vec2 q,uv;flat in float edge,gk;in vec3 v;out vec4 o;uniform float uThin;${SKY}${FINE}void main(){float d=(texture(uA,uv).r-.5)*.4-uThin;vec2 f=fwidth(q);float w=max(length(f)*.75,1e-5);float a=clamp(d/w+.5,0.,1.);a=min(1.,a*(1.+.8*smoothstep(.05,.3,w)));float b=edge*clamp((d+.13)/w+.5,0.,1.);if(max(a,b)<.03)discard;o=vec4(far(vec3(edge>.5?a:1.)*(1.-fine(vec3(q,0.),vec3(0.,0.,1.),gk,szOf(gk,1.))*.4),v),max(a,b));}`);
const pTube = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;uniform float uX;out vec3 nn;out vec3 ap;${VIEW}void main(){nn=n;ap=a+vec3(uX,0.,0.);gl_Position=put(ap);}`,
`in vec3 nn,v,ap;out vec4 o;uniform vec3 uC;uniform float uMix,uAlpha,uShine,uFlow,uGrain,uGrit,uKey;${SKY}${FINE}void main(){vec3 n=normalize(nn),lt=normalize(vec3(.25,.5,.83));float l=.66+.34*max(0.,dot(n,lt));
vec3 c=uC*l;if(uFlow>0.){float r=sin(ap.x*38.+ap.y*55.-uFlow*2.6)*sin(ap.y*29.-ap.x*17.+uFlow*1.9);c*=1.+.22*r;}
if(uGrain>0.)c*=.84+.16*sin(ap.x*70.+ap.y*9.+sin(ap.y*31.+ap.x*7.)*2.6);if(uGrit>0.){vec3 g=floor(ap*900.);c*=.82+.32*fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5);}
if(uShine>0.){vec3 h=normalize(lt+vec3(0.,0.,1.));c+=uShine*.55*pow(max(0.,dot(n,h)),28.)+uShine*.12*pow(1.-abs(n.z),3.);}
if(uAlpha>.99)c=mix(c,vec3(1.),fine(ap,n,uKey,uUnit)*.7);
o=vec4(far(mix(vec3(1.),c,uMix),v),mix(1.,uAlpha,uMix));}`);
const pSolid = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in float k;layout(location=4) in float w;out vec3 cc,sp;out float lt;flat out vec3 sn;flat out float sk,sw;uniform vec3 uLight;uniform vec2 uLit;${VIEW}void main(){lt=uLit.x+uLit.y*max(0.,dot(n,uLight))+.14*max(0.,n.z);cc=c*lt;sp=a;sn=n;sk=k;sw=w;gl_Position=put(a);}`,
`in vec3 cc,v,sp;in float lt;flat in vec3 sn;flat in float sk,sw;out vec4 o;uniform float uMix,uGlobe,uBrick;${SKY}${FINE}void main(){vec3 c=cc;
if(sw>.5&&sw<1.5&&abs(sn.y)<.5&&uBrick>0.){vec2 h=normalize(sn.xz),u=vec2(dot(sp.xz,vec2(h.y,-h.x)),sp.y)/uBrick;float row=floor(u.y),x=u.x/2.4+.5*mod(row,2.),e=length(fwidth(u)),id=hsh(row*7.7+floor(x)*3.1);float j=1.-min(smoothstep(.04,.04+e,min(fract(u.y),1.-fract(u.y))),smoothstep(.017,.017+e*.5,min(fract(x),1.-fract(x))));float bev=(smoothstep(.72,.93,fract(u.y))-smoothstep(.28,.07,fract(u.y)))*(1.-j)+.6*(smoothstep(.12,.04,fract(x))-smoothstep(.88,.96,fract(x)))*(1.-j);c*=mix(1.,(.84+.32*id)*(1.-.5*j)*(1.+.3*bev),1.-smoothstep(.25,.7,e));}   // walls are laid in courses
if(sw>1.5){float on=sw<2.5?1.-smoothstep(-.1,.06,uHigh):0.;c=mix(vec3(.05,.13,.3)*lt,vec3(.66,.25,.08),on);}   // panes: lit after sunset
float f=uGlobe>.5?globe(sp,sk,uUnit):wall(sp,sn,sk,uUnit);c=mix(c,vec3(1.),f*.7);o=vec4(far(mix(vec3(1.),c,uMix),v),1.);}`);
const quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); { const h = .625; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-h, -h, h, -h, -h, h, h, h]), gl.STATIC_DRAW); }
const skyVao = gl.createVertexArray(); gl.bindVertexArray(skyVao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
{ const c = 80, Wd = c * 8, Ht = c * 4, px = new Uint8Array(Wd * Ht); for (let g = 0; g < 26; g++) for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) { const p = [((x + .5) / c - .5) * 1.25, -((y + .5) / c - .5) * 1.25, 0]; let d = 9; for (const s of L[g]) for (let j = 1; j < s.length; j++) d = min(d, segDist(p, s[j - 1], s[j])); px[((g >> 3) * c + y) * Wd + (g & 7) * c + x] = clamp(((R0 - d) / .4 + .5) * 255, 0, 255); }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, Wd, Ht, 0, gl.RED, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAX_LEVEL, 3], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
const unitOf = k => { const d = def(k); return d.size > 0 ? d.size : d.kind === 'stuff' ? 1e-6 : 1; };
// what each entry is made of, spelled out for the print at every scale: one row per entry, handed out as entries are drawn (any word in the dictionary can get one).
// x 0-61: letter, the row of the entry that letter belongs to, letters left in its word, letters before it; x 62: real size as a code; x 63: length
const SW = 64, SH = 4096, SC = 8, ROW = new Map(), ROWD = [], ROWPX = new Uint16Array(SW * SC * SH * 4), dirty = new Set(), strTex = gl.createTexture(); let nextRow = 0, rowsFull = false;
gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, strTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16UI, SW * SC, SH, 0, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, null);
for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.activeTexture(gl.TEXTURE0);
function rowOf(k, depth = 2) { // the row of an entry, filled in so the print can go `depth` levels below it; 32,768 rows, sent to the graphics chip together before each frame
  if (!k) k = 'NAME'; let r = ROW.get(k); if (r == null) { if (nextRow >= SH * SC) { rowsFull = true; return 0; } r = nextRow++; ROW.set(k, r); ROWD[r] = -1; }
  if (ROWD[r] >= depth) return r; ROWD[r] = depth;
  const d = def(k), px = new Uint16Array(SW * 4); let o = 0; const put = (c, g, rem = 0, off = 0) => { if (o < 62) { px.set([c, g, rem, off], o * 4); o++; } };
  for (const p of d.list) { const w = p.w; if (o + w.length + 1 > 62) continue; const g = depth > 0 ? rowOf(p.k, depth - 1) : ROW.get(p.k) ?? r; [...w].forEach((ch, j) => put(ch.charCodeAt(0) - 65, g, w.length - j, j)); put(26, g); }
  if (!o) { const w = k.replace(/[^A-Z]/g, '').slice(0, 20); [...w].forEach((ch, j) => put(ch.charCodeAt(0) - 65, r, w.length - j, j)); put(26, r); }
  px[62 * 4] = sizeCode(k, d); px[63 * 4] = o; ROWPX.set(px, r * SW * 4); dirty.add(r); return r;
}
function sendRows() { if (!dirty.size) return; gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, strTex); const a = [...dirty].sort((x, y) => x - y); dirty.clear(); for (let i = 0; i < a.length;) { let j = i; while (j + 1 < a.length && a[j + 1] === a[j] + 1 && a[j + 1] % SH) j++; const r = a[i], n = j - i + 1; gl.texSubImage2D(gl.TEXTURE_2D, 0, (r / SH | 0) * SW, r % SH, SW, n, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, ROWPX.subarray(r * SW * 4, (r + n) * SW * 4)); i = j + 1; } gl.activeTexture(gl.TEXTURE0); }
function freshRows() { // the table of fine print is full, after an hour or more: blink, hand every row out again, and rebuild what is on screen with its new rows
  rowsFull = false; if (renewing) return; renewing = true; cv.style.opacity = 0; setTimeout(() => { ROW.clear(); ROWD.length = 0; nextRow = 0; rowOf('NAME'); for (const n of [...made]) free(n); for (let n = anchor; n; n = n.parent) grow(n); if (fly) grow(fly.g.n); rowsFull = renewing = false; cv.style.opacity = 1; }, 260);
}
let renewing = false;
const keyIx = k => rowOf(k || 'NAME');
const sizeCode = (k, d) => { const z = d.size > 0 ? d.size : d.kind === 'stuff' ? 1e-6 : 0; return z ? max(1, min(255, round((Math.log10(z) + 20) * 8))) : 0; };   // real size, as a code: 0 is not known
rowOf('NAME');
for (const g of [pSolid, pTube, pGlyph]) { gl.useProgram(g.p); gl.uniform1i(gl.getUniformLocation(g.p, 'uStr'), 1); gl.uniform1i(gl.getUniformLocation(g.p, 'uA'), 0); }
const mesh = k => L.map(strokes => { // each letter as solid tubes, k times the usual thickness
  const V = [], N = 14, r = R0 * 1.035 * k, f = (A, B, q) => { const a = q * 2 * PI / N; return add(mul(A, cos(a)), mul(B, sin(a))); }, ball = o => { const g = (i, j) => { const a = i * PI / 7, b = j * 2 * PI / N; return [sin(a) * cos(b), sin(a) * sin(b), cos(a)]; }; for (let i = 0; i < 7; i++) for (let j = 0; j < N; j++) for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const e = g(i + p, j + q); V.push(...add(o, mul(e, r)), ...e); } };
  for (const s of strokes) { const tan_ = i => norm(sub(s[min(i + 1, s.length - 1)], s[max(i - 1, 0)])), B = [0, 0, 1]; for (let i = 1; i < s.length; i++) { const A0 = norm(cross(tan_(i - 1), B)), A1 = norm(cross(tan_(i), B)); for (let q = 0; q < N; q++) { const a = f(A0, B, q), b = f(A0, B, q + 1), c = f(A1, B, q + 1), d = f(A1, B, q); for (const [o, e] of [[s[i - 1], a], [s[i - 1], b], [s[i], c], [s[i - 1], a], [s[i], c], [s[i], d]]) V.push(...add(o, mul(e, r)), ...e); } } ball(s[0]); ball(s[s.length - 1]); }
  const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); return {vao, n: V.length / 6}; });
const MESH = [mesh(1), mesh(.42)];

function letters(fn) { const a = []; fn((w, t, R, s) => { const k = keyIx(resolve(w)); for (let j = 0; j < w.length; j++) { const x = letterX(w, j) * s; a.push(t[0] + R[0] * x, t[1] + R[1] * x, t[2] + R[2] * x, R[0] * s, R[1] * s, R[2] * s, R[3] * s, R[4] * s, R[5] * s, w.charCodeAt(j) - 65, k); } }); return {vao: glyphs(new Float32Array(a), gl.createBuffer()), n: a.length / 11}; }
const NIGHT = [], LAMPS = [], skyBuf = gl.createBuffer(), skyData = new Float32Array(11 * 6000), skyWords = glyphs(skyData, skyBuf); W0.dome((w, v, R, h, as) => NIGHT.push([w, v, h, as, keyIx(resolve(w))]));
function upright(list, c, from, vis) { // the words of the night sky, each standing the right way up for whoever is looking; what is seen is kept, so it can be tapped
  const u0 = col(c, 1), fw = mul(col(c, 2), -1), a = skyData; let o = 0; for (const e of list) { const [w, v, h, , k] = e; if (dot(v, fw) < .3 || o + w.length * 11 > a.length) { e.seen = null; continue; } const n = mul(v, -1), r = norm(cross(u0, n)), u = cross(n, r); e.seen = vis > .35 ? [r, u] : null; for (let j = 0; j < w.length; j++) { const x = letterX(w, j) * h; for (let q = 0; q < 3; q++) { a[o + q] = v[q] + r[q] * x; a[o + 3 + q] = r[q] * h; a[o + 6 + q] = u[q] * h; } a[o + 9] = w.charCodeAt(j) - 65; a[o + 10] = k; o += 11; } }
  gl.bindBuffer(gl.ARRAY_BUFFER, skyBuf); gl.bufferData(gl.ARRAY_BUFFER, a.subarray(0, max(o, 11)), gl.DYNAMIC_DRAW); return o / 11;
}
const DAYSKY = letters(put => { const pool = ['SKY', 'AIR', 'LIGHT', 'CLOUD', 'BIRD', 'WIND', 'AIR', 'LIGHT', 'BLUE', 'BIRD', 'SKY'], sk = rng(77), h = .0165; let i = 0;   // by day the sky is a dome of words too
  for (let e = .03; e < 1.5; e += h * 1.35) { const ce = cos(e), se = sin(e); let a = -PI + sk() * .05; while (a < PI) { const w = pool[sk() * pool.length | 0], st = 2 * halfW(w) * h / ce, am = a + st / 2; if (am + st / 2 > PI) break; const O = [ce * sin(am), se, -ce * cos(am)], u = [cos(am), 0, sin(am)], nn = mul(O, -1); put(w, O, cols(u, cross(nn, u), nn), h); a += st + .55 * h / ce; } } });
let wandAt = -1e9;
function wander(d) { if (d - wandAt < .002) return; wandAt = d; LAMPS.length = 0; for (const [w, v, h] of W0.wanderers(d)) LAMPS.push([w, v, h, 'LAMP', keyIx(resolve(w))]); }

/* ---------- camera ---------- */
let ease = 1, slow = 0, cap = 2, W = 1, H = 1, dpr = 1, F = 1, tanV = .55, tanH = .3, anchor, p = [0, 0, 0], C = I3.slice(), focus = 10, nearest = null, drawn = [], bg = [0, 0, 0], skyW = 1, up = Y, sunV = Y, high = 0, stars = null, alt = 10, G = null, clockAdd = 0;
function size() { dpr = min(devicePixelRatio || 1, cap); W = cv.width = max(1, round(cv.clientWidth * dpr)); H = cv.height = max(1, round(cv.clientHeight * dpr)); tanV = W < H ? .74 : .6; tanH = tanV * W / H; F = H / 2 / tanV; }
size(); addEventListener('resize', size);
const pitchFor = m => { const x = Math.log10(max(m, .5)); const P = [[0, .06], [.8, .1], [1.4, .24], [1.95, .52], [2.5, .98], [3.1, 1.28], [4.2, 1.42], [6.2, 1.46], [9, 1.5]]; for (let i = 1; i < P.length; i++) if (x < P[i][0]) { const t = clamp((x - P[i - 1][0]) / (P[i][0] - P[i - 1][0]), 0, 1); return P[i - 1][1] + (P[i][1] - P[i - 1][1]) * t; } return 1.5; };   // eye level in the street, straight down from space
const down = a => turn([1, 0, 0], -a);
function hover(n, x, z, h) { const m = h * metersOf(n), a = pitchFor(m); return {p: [x, h, z + h / tan(max(a, .14))], R: down(a), fit: h}; }   // a place to stand over some ground
function scenePose(n, at) {
  const t = n.type; if (at) return hover(n, at[0], at[1], at[2]);
  if (t === 'r') return {p: [0, 2.9, RD + (tanH < .4 ? 3 : -.6)], R: down(.07), fit: 7}; if (t === 'city') { const d = tanH < .4 ? 39 : 34; return {p: [1, 5.2, d], R: down(-.06), fit: 26}; } if (t === 'b') return {p: [2, 4.2, 25], R: down(.03), fit: 20}; if (t === 't') { const [z] = W0.parse(n.word); return hover(n, 0, 0, z === 17 ? 8 : 24); }
  const r = {earth: 21, solar: 27, galaxy: 33, universe: 34}[t], d = r * 1.12 / min(tanH, tanV), a = {earth: .35, solar: .75, galaxy: .75, universe: .1}[t]; const R = down(a); return {p: mul(col(R, 2), d), R, fit: d};
}
const into = (c, q) => mul(tv(c.R, sub(q, c.p)), 1 / c.s), outof = (c, q) => add(mul(mv(c.R, q), c.s), c.p), boxD = (q, hw) => hypot(max(abs(q[0]) - hw, 0), max(abs(q[1]) - .5, 0), q[2]);
const isNear = (c, q) => c.scene ? S[c.type].near(q) : boxD(q, halfW(c.word)) < 6, isFar = (c, q) => c.scene ? S[c.type].far(q) : boxD(q, halfW(c.word)) > 26;
function shift(c, inward) { if (inward) { p = into(c, p); C = mm(tr(c.R), C); if (fly && fly.from) fly.from = into(c, fly.from); anchor = c; } else { const q = above(c); if (!q) return false; p = outof(c, p); C = mm(c.R, C); if (fly && fly.from) fly.from = outof(c, fly.from); anchor = q; grow(q); if (!c.t) c.t = 1; } return true; }
const inside = (n, q) => n.type === 'earth' ? len(q) < 60 : n.type === 't' ? max(abs(q[0]), abs(q[2])) < (n.word.startsWith('@t:5') ? 17.6 : 16.05) /* the biggest squares part a little on the round Earth, so over a join either one will do */ && q[1] < 30 && q[1] > -2 : n.type === 'k' ? false : n.type === 'r' ? roomD(q) < 4 : n.type === 'b' ? S.b.near(q) : n.type === 'city' ? q[1] > -1 && q[1] < 40 && abs(q[0]) < 30 && abs(q[2]) < 50 : len(q) < 45;
function rebase() { // follow the thing being flown to, or the nearest one
  const lead = fly ? (fly.g.k != null && fly.g.n.kids && (fly.g.n.kids.w[fly.g.k] || '')[0] === '@' ? child(fly.g.n, fly.g.k) : fly.g.n) : nearest, path = new Set(); for (let n = lead; n; n = n.parent) path.add(n);
  let fo = focus; for (let g = 0; g < 60; g++) { const known_ = path.has(anchor); let c = null; if (known_) for (const n of anchor.nodes.values()) if (path.has(n) && (n.kids || n.scene) && isNear(n, into(n, p))) c = n; if (!c && !fly && !(!known_ && anchor.type === 't' && fo < p[1] * .15)) for (const n of anchor.nodes.values()) if (n.scene && n.kids && inside(n, into(n, p))) c = n;
    if (c) { shift(c, true); fo /= c.s; grow(c); continue; } const holds = anchor.scene && !fly && (anchor.type === 't' && fo < p[1] * .15 ? false : anchor.type === 't' || anchor.type === 'b' ? inside(anchor, p) || p[1] < 34 && inside(anchor, [p[0], 1, p[2]]) : true);
    if (!known_ && !holds && lead && anchor.parent || isFar(anchor, p)) { const c0 = anchor; if (!shift(c0, false)) return; fo *= c0.s; continue; } return; }
}

/* The Earth is round and its map squares are flat, so far up they only meet at the middle. Close to
   the ground the squares around the one underfoot are laid out level with it, edge to edge; higher up they
   fold back onto the globe. */
let fold = null;
function unfold() {
  let a = null; for (let n = anchor; n; n = n.parent) if (n.type === 't' && n.parent && n.parent.type === 'earth') a = n; const e = a ? a.parent : fold && anchor === fold.e ? fold.e : null; if (!a && e) a = fold.a;
  const K = e && e.kids; let w = 0; if (K && a) { let q = p; for (let n = anchor; n !== e; n = n.parent) q = outof(n, q); w = 1 - sst(2.4, 3.7, dot(sub(q, K.t[a.ci]), col(K.R[a.ci], 1))); }   // 750 to 1170 km up
  if (fold && (fold.e !== e || fold.a !== a || fold.K !== K || w === 0)) { fold.old.forEach((o, i) => pose(fold.e, fold.K, i, ...o)); fold = null; }
  if (!w) return; if (!fold) { fold = {e, a, K, old: new Map(), w: -1}; const [, x, y] = W0.parse(a.word); for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) { if (!i && !j || y + j < 0 || y + j > 31) continue; const k = (y + j) * 32 + (x + i + 32) % 32; fold.old.set(k, [K.t[k], K.R[k], K.s[k], i, j]); } }
  if (abs(w - fold.w) < 1e-4) return; fold.w = w; const t0 = K.t[a.ci], R0 = K.R[a.ci], s0 = K.s[a.ci]; fold.old.forEach(([t, R, s, i, j], k) => { const u = add(t0, mul(mv(R0, [32 * i, 0, 32 * j]), s0)); pose(e, K, k, add(mul(t, 1 - w), mul(u, w)), w > .9999 ? R0 : toward(R, R0, w), s * (1 - w) + s0 * w); });
}
function pose(e, K, k, t, R, s) { K.t[k] = t; K.R[k] = R; K.s[k] = s; const c = e.nodes.get(k); if (c) { c.p = t; c.R = R; c.s = s; } }

/* ---------- what exists this frame ---------- */
const around = () => { for (let n = anchor, i = 0; n && i < 8; n = n.parent, i++) if (n.scene) return n.type; return ''; };   // the scene we are in, even from inside one of its words
const near_ = (n, i) => { const b = n.nodes.get(i); return b && b.kids && b.t > .9 && b.seen >= frame - 1; };   // the real block is standing: no need for the far view of it
/* Map squares are read and built a slice at a time, never more than a few thousandths of a second in one frame;
   until one is finished the square under it shows. The one we are in goes first, then the widest. */
function work() {
  const end = performance.now() + 5, late = () => performance.now() > end; W0.unpack(late);
  while (!late()) {
    if (job && frame - job.n.seen > 20) job = null; if (!job) { let b = null; for (const q of ready) if (q[2].kids && q[2].kids.waiting && (!b || q[0] * 99 + q[1] < b[0] * 99 + b[1])) b = q; if (!b) break; const n = b[2]; job = {n, g: raise(n)}; }
    const j = job; if (j.g.next().done) { j.n.born = frame; if (job === j) job = null; } }
  ready = [];
}
function* raise(n) { const K = new Kids(); yield* W0.ground(K, n.word, n.seed); if (!K.waiting) yield* making(n, K); }
function look(dt) {
  drawn = []; let births = 3, t0 = 0, spent = 0;
  const allow = () => spent < 5, timed = f => { const a = performance.now(); f(); spent += performance.now() - a; }; let  near = 1e30, scenes = 0, off = 0; const cd = dpr * ease, e0 = 66 * cd, e1 = 190 * cd, lim = 84 / ease, sH = 1 / hypot(1, tanH), sV = 1 / hypot(1, tanV);
  { const a = above(anchor); if (a && !a.scene) above(a); }
  unfold(); let top = anchor, tp = p, tC = C, U = 1, n4 = 0; const A = around(), sealed = n => (n.type === 'city' && skyW > .995) || n.type === 'universe' || (n.type === 'galaxy' && A !== 'galaxy') || (n.type === 'solar' && A !== 'solar') || (n.type === 'earth' && A !== 'earth');   // each view shows one scale beyond itself
  let shut = false; while ((n4 < 4 || top.type === 't' && max(abs(tp[0]), abs(tp[2])) > 14) && top.parent && !shut && !sealed(top)) { const c = top; shut = c.type === 'r'; tp = outof(c, tp); tC = mm(c.R, tC); U /= c.s; top = c.parent; n4++; if (!top.kids) grow(top); }
  const chain = new Set(), aimPath = new Set(); for (let n = anchor; n; n = n.parent) chain.add(n); if (aimAt) for (let n = aimAt.n; n; n = n.parent) aimPath.add(n); const fadeOut = c => { if (!chain.has(c)) c.t = max(0, c.t - 3 * dt); };
  const walk = (n, q, M, U, outer) => {
    const K = grow(n); n.seen = frame; if (n.type === 't' && K.waiting) { const src = W0.want(K.src.k); /* ask by name each time: a dropped request is made again */ if (src.state === 2) ready.push([chain.has(n) ? 0 : 1, W0.parse(n.word)[0], n]); }
    if (K.flow) flow(n, dt); const e = {n, p: q, C: M, U, outer, hide: null, lod: 1, wait: n.type === 't' && K.waiting && n !== top}; drawn.push(e); if (n.type === 'k') off++; else if (n.scene) scenes++; const list = [], T = n.type;
    if (S[T] && S[T].ground && (T === 'city' || T === 'b' || abs(q[0]) < 16 && abs(q[2]) < 16)) near = min(near, max(q[1], .05) * U); if (T === 'earth' || SPACE.has(T) && T !== around()) { const d = (T === 'earth' ? max(len(q) - 20, .05) : max(len(q) - S[T].r, .5)) * U; if (d < near) { near = d; nearest = n; } }
    const bx = M[6], by = M[7], bz = M[8], rx = M[0], ry = M[1], rz = M[2], ux = M[3], uy = M[4], uz = M[5], ids = K.near ? K.near(q) : null, cnt = ids ? ids.length : K.w.length, globe = T === 'earth', air = globe || T === 't' && !n.word.startsWith('@t:17') || (T === 'solar' || T === 'galaxy' || T === 'universe') && T !== around(); e.air = T === 't' && air; const quiet = !ids && (T === 't' && !air && K.w[0] !== '@city' && !chain.has(n) && F * n.big / max(hypot(max(abs(q[0]) - 16, 0), max(q[1] - 40, 0), max(abs(q[2]) - 16, 0)), .01) < e0 || T === 'k' || T === 'b' && F * n.big / max(hypot(max(abs(q[0]) - 18, 0), max(q[1] - 34, 0), max(abs(q[2]) - 16, 0)), .01) < e0); /* too far for any word here to open */ if (quiet && n.nodes.size) for (const c of n.nodes.values()) fadeOut(c); if (T === 't') e.lod = air ? clamp(32 * F / max(tileD(q), 1) / (900 * cd), .5, 1) : clamp(26 / max(tileD(q), 1), n.count ? min(1, n.main / n.count + .06) : .1, 1); /* in the street, words on far ground thin out first */   // seen from the air, words stay flat: the smaller map takes their place
    for (let a = quiet ? cnt : 0; a < cnt; a++) { const i = ids ? ids[a] : a, t = K.t[i], s = K.s[i], hw = K.hw[i], sc = K.w[i][0] === '@'; if (air && !sc || !s) continue; const rad = sc ? s * S[typeOf(K.w[i])].r * 1.5 : s * (hw + .55), x = t[0] - q[0], y = t[1] - q[1], z = t[2] - q[2];
      const c = n.nodes.get(i), z1 = -(x * bx + y * by + z * bz); if (z1 < -rad || globe && dot(t, q) < 20 * 19.6) { if (c) fadeOut(c); continue; }
      const cdv = sqrt(x * x + y * y + z * z), inView = (abs(x * rx + y * ry + z * rz) - z1 * tanH) * sH < rad && (abs(x * ux + y * uy + z * uz) - z1 * tanV) * sV < rad; if (!inView && !(c && chain.has(c)) && !(aimAt && aimAt.n === n && aimAt.k === i)) { if (c) fadeOut(c); continue; }
      const far = max(cdv - rad, 1e-12), wide = sc ? (K.w[i][1] === 't' ? 32 * F * s / far < (K.w[i][4] === '7' ? 480 : 340) * cd /* streets open nearer: beyond that their words are too small to see, and the square beneath has the same buildings */ : K.w[i][1] === 'b' ? far > 92 / ease : K.w[i][1] === 'r' ? F * s * 40 / far < 60 * cd : K.w[i][1] === 'k' ? far > 420 / ease || far < 72 / ease || near_(n, i - SKYLINE) : F * s * 40 / far < 14 * cd) : F * s / far < e0;
      if (wide && cdv > rad) { if (!sc && far * U < near) { near = far * U; nearest = n; } if (c) fadeOut(c); continue; }
      const R = K.R[i], lq = [-(R[0] * x + R[1] * y + R[2] * z) / s, -(R[3] * x + R[4] * y + R[5] * z) / s, -(R[6] * x + R[7] * y + R[8] * z) / s], d = sc ? max(far / s, .5) : max(boxD(lq, hw), 1e-3); if (!sc && max(d, .02) * s * U < near) { near = max(d, .02) * s * U; nearest = n; } list.push([i, F / d, lq, sc]); }
    const isAim = i => aimAt && aimAt.n === n && aimAt.k === i, pri = i => { const c = n.nodes.get(i); return c && (chain.has(c) || aimPath.has(c)) || isAim(i) ? 1 : 0; }; list.sort((a, b) => pri(b[0]) - pri(a[0]) || b[1] - a[1]);   // the way in, and the word being zoomed into, before anything else
    for (const [i, px, lq, sc] of list) { const goal = sc ? 1 : sst(e0, e1, px); let c = n.nodes.get(i); if (goal <= 0) { if (c) { fadeOut(c); if (c.style.hide) hideWord(n, i, false); } continue; } const must = isAim(i) || c && aimPath.has(c); const fk = sc && K.w[i][1] === 'k'; if (fk && off > 170 / ease) continue; if (!fk && !must && (drawn.length - off > lim || sc && scenes > 44 / ease)) { if (pri(i) || sc) continue; break; }
      if (!c || !c.kids) { if ((births <= 0 || !allow()) && !(c && chain.has(c)) && !(must && spent < 12)) continue; births -= sc ? 3 : 1; /* one scene a frame: a block or a room is a big build */ if (sc && K.w[i][1] !== 'b' && !fk && roots.has(K.w[i]) && roots.get(n.word) === n) { c = roots.get(K.w[i]); tie(c, n, i); } else c = child(n, i); if (sc && !fk && roots.get(n.word) === n) roots.set(c.word, c); timed(() => grow(c)); c.born = frame; }
      c.t += clamp(goal - c.t, -3 * dt, (sc ? 1.4 : 3) * dt); if (chain.has(c) && c !== anchor && goal > .9) c.t = max(c.t, goal); if (c.style.hide) hideWord(n, i, c.t > .35); if (c.t <= .002) continue; if (K.cells && i < 64 && c.t > .3 && c.kids && !c.kids.waiting) (e.hide = e.hide || new Set()).add(i);
      walk(c, lq, mm(tr(c.R), M), U * c.s, outer && c.type !== 'city'); if (c.type === 'b') drawn[drawn.length - 1].n === c && 0; }
    if (n.hidden && n.hidden.size) for (const i of n.hidden) { const c = n.nodes.get(i); if (!c || !c.kids || c.t <= .35) hideWord(n, i, false); }
    if (T === 'b') { const d = max(0, hypot(q[0], q[2] + 0, q[1]) - 24); e.lod = max(clamp(1.35 - d / 70, .12, 1), n.count ? n.main / n.count : 1); }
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

const ROWS = {r: .15, b: .26, k: 1.04, earth: .3, solar: .12, galaxy: .12, universe: .12};   // how tall the first rows of print are, in each scene's own units
const tileRow = n => (W0.parse(n.word)[0] - 5) / 3 % 2 ? 1.28 : 2.56;   // a map square is 8 times smaller than the one above it and print shrinks by 4s: starting every other level at double size keeps the lines the same height on both sides of a join
function draw() {
  sendRows();
  gl.viewport(0, 0, W, H); const nr = max(focus * .12, 1e-9), fr = focus * 6e4, P = [1 / tanH, 1 / tanV, -(fr + nr) / (fr - nr), -2 * fr * nr / (fr - nr)]; gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL);
  const fx = log(focus * 2500), fy = log(focus * 3e4); let hz = null; if (G && S[G.n.type].ground) { const city = G.n.type !== 't', a = max(G.p[1], .5); hz = city ? [log((210 / ease + a * 2) * G.U), log((440 / ease + a * 6) * G.U)] : [log(max(a * 9, 260 / max(1, metersOf(G.n))* 7.6) * G.U), log(max(a * 60, 1500 / max(1, metersOf(G.n)) * 7.6) * G.U)]; }
  const begin = g => { gl.useProgram(g.p); gl.uniform4f(g.u.uP, ...P); gl.uniform3f(g.u.uBg, ...bg); gl.uniform3f(g.u.uUp, ...up); gl.uniform3f(g.u.uSun, ...sunV); gl.uniform1f(g.u.uSky, skyW); gl.uniform1f(g.u.uHigh, high); gl.uniform1f(g.u.uDpr, dpr); if (g.u.uTop) gl.uniform1f(g.u.uTop, 54); if (g.u.uLv) gl.uniform1f(g.u.uLv, ease > 1.55 ? 4 : ease > 1.25 ? 6 : 12);   /* a phone that is falling behind prints fewer levels of fine print */ if (g === pGlyph) { gl.uniform1f(g.u.uBack, 0); gl.uniform1f(g.u.uThin, 0); gl.uniform1f(g.u.uRow, .052); } };
  const view = (g, c, q, U) => { const T = tv(c, q); gl.uniformMatrix3fv(g.u.uV, false, [c[0] * U, c[3] * U, c[6] * U, c[1] * U, c[4] * U, c[7] * U, c[2] * U, c[5] * U, c[8] * U]); gl.uniform3f(g.u.uT, -T[0] * U, -T[1] * U, -T[2] * U); }, place = (g, e) => { view(g, e.C, e.p, e.U); const h = hz && e.n.scene ? hz : null; gl.uniform3f(g.u.uFog, h ? min(h[0], fx) : fx, h ? min(h[1], fy) : fy, e.outer ? skyW : 0); };
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.depthMask(false); begin(pSky); gl.bindVertexArray(skyVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  if (stars) { const nightly = max(1 - skyW, 1 - sst(-.2, -.02, high)); gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.disable(gl.DEPTH_TEST); begin(pGlyph); gl.uniform1f(pGlyph.u.uBig, 1e9); const c = tr(stars), U = focus * 100; gl.uniform3f(pGlyph.u.uCam, 0, 0, 0); const daily = S[G.n.type].ground ? skyW * sst(-.1, .12, high) : 0; if (daily > .01) { view(pGlyph, G.C, [0, 0, 0], U); gl.uniform3f(pGlyph.u.uFog, 90, 91, 1 - daily * .8); gl.bindVertexArray(DAYSKY.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, DAYSKY.n); } view(pGlyph, c, [0, 0, 0], U); for (const e of NIGHT) e.seen = null; for (const e of LAMPS) e.seen = null; const T = G.n.type, home_ = S[T].ground || T === 'earth';   // from the galaxy outward our own sky means nothing
    const put = (list, f) => { if (f <= .01) return; const n = upright(list, c, 0, f); if (!n) return; gl.uniform3f(pGlyph.u.uFog, 90, 91, 1 - f); gl.bindVertexArray(skyWords); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); };
    if (home_ || T === 'solar') put(NIGHT, nightly); if (home_) { put(LAMPS.slice(0, 2), 1); put(LAMPS.slice(2), nightly); } gl.enable(gl.DEPTH_TEST); gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); }
  gl.depthMask(true); begin(pSolid); for (const e of drawn) if (e.n.svao && !e.wait) { place(pSolid, e); const T = e.n.type, sc = e.n.scene, g = sc && S[T].ground; gl.uniform1f(pSolid.u.uMix, sc ? 1 : e.n.t); gl.uniform1f(pSolid.u.uGlobe, T === 'earth' ? 1 : 0); gl.uniform1f(pSolid.u.uRow, !sc ? .011 : T === 't' ? tileRow(e.n) : ROWS[T] || .16); if (pSolid.u.uTop) gl.uniform1f(pSolid.u.uTop, T === 't' ? 54 - 30 * sst(60, 400, alt) : 54); /* from the air the ground's print stays smaller than the words lying on it, so the map reads */ gl.uniform1f(pSolid.u.uUnit, sc ? metersOf(e.n) : unitOf(e.n.key)); gl.uniform1f(pSolid.u.uBrick, T === 'b' || T === 'k' ? .27 : T === 't' ? max(.02, 1.2 / metersOf(e.n)) : 0); const day = g ? sst(-.15, .25, high) : 0; let l = [.5, .55, .67]; if (G && G.sun && (T === 'earth' || g)) { l = T === 'earth' ? tv(I3, e.n === G.n ? G.sun : mv(W0.toGlobe(W0.day(Date.now() + clockAdd)), W0.sunDir(W0.day(Date.now() + clockAdd)))) : day > .1 ? G.sun : l; } gl.uniform3f(pSolid.u.uLight, ...norm(l)); gl.uniform2f(pSolid.u.uLit, T === 'earth' ? .4 : g ? .56 + .12 * day : .6, T === 'earth' ? .75 : g ? .26 + .2 * day : .4); gl.bindVertexArray(e.n.svao);
    if (e.hide && e.n.kids.cells) { gl.drawArrays(gl.TRIANGLES, 0, e.n.kids.flat); e.n.kids.cells.forEach((c, i) => { if (c && !e.hide.has(i)) gl.drawArrays(gl.TRIANGLES, c[0], c[1]); }); } else gl.drawArrays(gl.TRIANGLES, 0, e.n.sn); }
  const tubes = clear => { begin(pTube); for (const e of drawn) { const st = e.n.style; if (e.n.scene || st.noTube || !!st.alpha !== clear) continue; place(pTube, e); const w = e.n.word; gl.uniform3f(pTube.u.uC, ...hueOf(e.n)); gl.uniform1f(pTube.u.uMix, e.n.t); gl.uniform1f(pTube.u.uAlpha, st.alpha || 1); gl.uniform1f(pTube.u.uShine, st.shine || 0); gl.uniform1f(pTube.u.uFlow, st.flow && !still ? time : 0); gl.uniform1f(pTube.u.uGrain, st.grain || 0); gl.uniform1f(pTube.u.uGrit, st.grit || 0); gl.uniform1f(pTube.u.uKey, keyIx(e.n.key)); gl.uniform1f(pTube.u.uRow, .011); gl.uniform1f(pTube.u.uUnit, unitOf(e.n.key));
    const set = MESH[st.rad || 0]; for (let i = 0; i < w.length; i++) { const m = set[w.charCodeAt(i) - 65]; gl.uniform1f(pTube.u.uX, letterX(w, i)); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); } } };
  tubes(false);
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); begin(pGlyph); for (const e of drawn) { const c = round(e.n.scene ? (e.n.type === 'galaxy' && around() !== 'galaxy' ? e.n.main : e.n.count) * min(1, e.n.t * 1.02) * e.lod : e.n.count); if (!c) continue; place(pGlyph, e); gl.uniform1f(pGlyph.u.uBig, (e.air ? 60 : e.n.type !== around() && (e.n.type === 'solar' || e.n.type === 'galaxy' || e.n.type === 'universe') ? 20 : 1e9) * dpr / F); gl.uniform3f(pGlyph.u.uCam, ...e.p); gl.uniform1f(pGlyph.u.uBack, e.n.style.back ? 1 : 0); gl.uniform1f(pGlyph.u.uThin, e.n.style.thin || 0); gl.bindVertexArray(e.n.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, c); }
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); tubes(true); gl.depthMask(true); gl.disable(gl.BLEND); gl.bindVertexArray(null);
}

/* ---------- pointing ---------- */
const ray = (x, y) => norm([(x / cv.clientWidth * 2 - 1) * tanH, (1 - y / cv.clientHeight * 2) * tanV, -1]), mid = () => [cv.clientWidth / 2, cv.clientHeight / 2];
function onStroke(w, a, b, r) { for (let i = 0; i < w.length; i++) { const dx = a - letterX(w, i); if (abs(dx) > .5) continue; for (const st of strokesOf(w, i)) for (let j = 1; j < st.length; j++) if (segDist([dx, b, 0], st[j - 1], st[j]) < r) return true; } return false; }
function onLetter(h) { // the nearest point of the word's own letters to where the finger meets its plane, as a step from the eye
  const K = grow(h.n), w = K.w[h.k], s = K.s[h.k], R = K.R[h.k], t = K.t[h.k]; let best = null, bd = 1e30;
  for (let i = 0; i < w.length; i++) { const ox = letterX(w, i); for (const st of strokesOf(w, i)) for (let j = 1; j < st.length; j++) { const A = st[j - 1], B = st[j], D = sub(B, A), q = [h.a - ox, h.b, 0], tt = clamp(dot(sub(q, A), D) / max(dot(D, D), 1e-12), 0, 1), c = add(A, mul(D, tt)), dd = hypot(c[0] - q[0], c[1] - q[1]); if (dd < bd) { bd = dd; best = [c[0] + ox, c[1]]; } } }
  if (!best) return null; const N = col(R, 2), dp = max(dot(sub(h.e.p, t), N) / s, R0 * 2), P = add(t, mul(add(add(mul(col(R, 0), best[0]), mul(col(R, 1), best[1])), mul(N, dp)), s)), v = sub(P, h.e.p); return mul(mv(C, tv(h.e.C, v)), h.e.U);   // kept in front of the letter, never inside its stroke
}
const indoorsAt = () => { for (let n = anchor; n; n = n.parent) if (n.scene) return n.type === 'r' ? n.depth : -1e9; return -1e9; };   // inside a room, only what is in it can be touched
function pick(x, y, minPx, pad = 0) {
  const wallsIn = indoorsAt();
  const r = ray(x, y); let best = null; for (const e of drawn) { const K = e.n.kids; if (!K || K.near || e.n.depth < wallsIn) continue; const d = mv(e.C, r), T_ = e.n.type; if (T_ === 'k' && minPx !== 1 || (T_ === 'b' || T_ === 'k') && F * e.n.big / max(hypot(max(abs(e.p[0]) - 18, 0), max(e.p[1] - 34, 0), max(abs(e.p[2]) - 16, 0)), .01) / dpr < max(minPx, 3)) continue; const away = SPACE.has(e.n.type) && e.n.type !== around(), N = away && e.n.type === 'galaxy' ? K.main : K.w.length; for (let i = 0; i < N; i++) { if (K.w[i][0] === '@' || !K.s[i]) continue; const R = K.R[i], dn = R[6] * d[0] + R[7] * d[1] + R[8] * d[2]; if (dn > -.02) continue; const t = K.t[i], v = [t[0] - e.p[0], t[1] - e.p[1], t[2] - e.p[2]], u = (R[6] * v[0] + R[7] * v[1] + R[8] * v[2]) / dn; if (u <= 0 || best && u * e.U >= best.d) continue; const s = K.s[i], px = F * s / u / dpr; if (px < minPx || e.air && px > 58 || away && px > 18) continue; const h = [d[0] * u - v[0], d[1] * u - v[1], d[2] * u - v[2]], a = (R[0] * h[0] + R[1] * h[1] + R[2] * h[2]) / s, b = (R[3] * h[0] + R[4] * h[1] + R[5] * h[2]) / s, g = pad / px; if (abs(a) > K.hw[i] + .2 + g || abs(b) > .6 + g) continue; best = {n: e.n, k: i, d: u * e.U, px, a, b, e, dp: -u * dn / s}; } }
  if (best) best.gap = !onStroke(grow(best.n).w[best.k], best.a, best.b, R0 * 1.4);   // between the letters of the word, not on one
 
  const g = soil(x, y); if (g && best && g.d < best.d * .9) return null; return best;
}
function skyAt(x, y) { // a name in the night sky under the finger
  if (!stars) return null; const d = mv(tr(stars), ray(x, y)), pad = 12 / (F / dpr); /* the finger has to land on the name, not near it */ let b = null, bd = 9; for (const e of [...LAMPS, ...NIGHT]) { if (!e.seen || e[3] === undefined || e[0] === 'STAR') continue; const t = dot(d, e[1]); if (t < .3) continue; const q = sub(mul(d, 1 / t), e[1]), a = max(0, abs(dot(q, e.seen[0])) - halfW(e[0]) * e[2]), c = max(0, abs(dot(q, e.seen[1])) - e[2] * .5), m = hypot(a, c); if (m < pad && m < bd) { bd = m; b = e; } } return b; }
function voyage(w, find) { // to a body in the sky: a short fade, then the last stretch flown
  hands(); fly = null; cv.style.opacity = 0; setTimeout(() => { const n = real(w), K = grow(n), g = find(n, K); n.t = 1; anchor = n; nearest = n; rest = 0; idle = 0; back = null; trail = []; shown = ''; aimAt = null; skyW = 0; bg = [0, 0, 0]; const q = poseOf(g); C = q.R; p = add(q.p, mul(col(q.R, 2), q.fit * 5)); for (let i = 0; i < 3; i++) above(anchor); goTo(g); fly.user = fly.stay = true; fly.from = null; cv.style.opacity = 1; }, 260); }
function toSky(e) { const w = e[0]; if (e[3] === 'LAMP') voyage('@solar', n => ({n, thing: w})); else voyage('@galaxy', (n, K) => { let k = -1; for (let i = K.main; i < K.w.length; i++) if (K.w[i] === w) k = i; return k < 0 ? {n, k: null} : {n, k}; }); }
function soil(x, y) { // where a finger meets the ground, or the globe
  const r = ray(x, y); let best = null; for (const e of drawn) { const T = e.n.type; if (T !== 't' && T !== 'city' && T !== 'earth' && T !== 'r') continue; const d = mv(e.C, r); if (T === 'earth') { const b = dot(e.p, d), c = dot(e.p, e.p) - 400, D2 = b * b - c; if (D2 < 0) continue; const u = -b - sqrt(D2); if (u > 0 && (!best || u * e.U < best.d)) best = {e, at: add(e.p, mul(d, u)), d: u * e.U}; continue; } if (d[1] > -.01) continue; const u = -e.p[1] / d[1]; if (u <= 0) continue; const a = add(e.p, mul(d, u)); if (T === 't' && (abs(a[0]) > 16 || abs(a[2]) > 16) || T === 'r' && (abs(a[0]) > RW || abs(a[2]) > RD)) continue; if (!best || u * e.U <= best.d * 1.02) best = {e, at: a, d: u * e.U}; } return best; }
function closest(x, y, minDepth = -1e9, maxPx = 150) { minDepth = max(minDepth, indoorsAt()); let best = null, bd = 1e30; const [fx, fy] = mid(), g = F / dpr; for (const e of drawn) { const K = e.n.kids; if (!K || K.near || e.n.depth < minDepth || e.air) continue; for (let i = 0; i < K.w.length; i++) { if (!K.s[i]) continue; const v = sub(K.t[i], e.p), R = K.R[i]; if (K.w[i][0] === '@' || R[6] * v[0] + R[7] * v[1] + R[8] * v[2] >= 0) continue; const q = tv(e.C, v), z = -q[2]; if (z <= 0 || z * e.U > focus * 80 || g * K.s[i] / z < 2 || g * K.s[i] / z > maxPx) continue; const d = hypot(fx + q[0] / z * g - x, fy - q[1] / z * g - y) + 60 * max(0, Math.log2(z * e.U / max(focus, 1e-12)) - 3); if (d < bd) { bd = d; best = {n: e.n, k: i, px: g * K.s[i] / z, to: mul(mv(C, q), e.U)}; } } } return best; }
function deeper(h, x, y) { // the word under a finger fills the view: the word inside it nearest the finger, and inside that, down to one that still looks small
  let out = null; const g = F / dpr;
  for (let lv = 0; lv < 6 && h && h.px > 150; lv++) { const c = h.n.nodes.get(h.k), e = c && c.kids && drawn.find(q => q.n === c); if (!e) break; const K = c.kids; let best = null, bd = 1e30;
    for (let i = 0; i < K.w.length; i++) { if (!K.s[i] || K.w[i][0] === '@') continue; const v = sub(K.t[i], e.p), R = K.R[i]; if (R[6] * v[0] + R[7] * v[1] + R[8] * v[2] >= 0) continue; const q = tv(e.C, v), z = -q[2]; if (z <= 0) continue; const px = g * K.s[i] / z; if (px < 1.5) continue;
      const d = hypot(cv.clientWidth / 2 + q[0] / z * g - x, cv.clientHeight / 2 - q[1] / z * g - y); if (d < bd) { bd = d; best = {n: c, k: i, px, to: mul(mv(C, q), e.U)}; } }
    if (!best) break; out = h = best; }
  return out;
}

function frameOf(n) { const path = new Set(); for (let a = anchor; a; a = a.parent) path.add(a); let R = I3, s = 1, t = [0, 0, 0]; while (n && !path.has(n)) { if (!n.parent) return null; t = add(mul(mv(n.R, t), n.s), n.p); R = mm(n.R, R); s *= n.s; n = n.parent; } if (!n) return null; const dn = []; for (let a = anchor; a !== n; a = a.parent) dn.push(a); while (dn.length) { const c = dn.pop(); t = mul(tv(c.R, sub(t, c.p)), 1 / c.s); R = mm(tr(c.R), R); s /= c.s; } return {R, s, t}; }
function poseOf(g) {
  const f = frameOf(g.n); if (!f) return null; const inS = (q, k = 1, R0_ = I3, t0 = [0, 0, 0]) => ({p: add(mul(mv(f.R, add(t0, mul(mv(R0_, q.p), k))), f.s), f.t), R: mm(f.R, mm(R0_, q.R)), fit: q.fit * f.s * k});
  if (g.eye) return inS({p: g.eye, R: g.look, fit: g.fit});
  if (g.thing) { const [o, d] = grow(g.n).at[g.thing] || [[0, 0, 0], 20], R = down(g.n.type === 'solar' ? .3 : .06); return inS({p: add(o, mul(col(R, 2), d * max(1, .5 / tanH))), R, fit: d}); }
  if (g.k == null) return inS(scenePose(g.n, g.at)); const K = grow(g.n), w = K.w[g.k]; if (w[0] === '@') return inS(scenePose(child(g.n, g.k), g.at), K.s[g.k], K.R[g.k], K.t[g.k]);
  const full = max(K.hw[g.k] * 1.12 / tanH, 1 / tanV), d = (g.a == null ? full : min(full, F / dpr / 270)); return inS({p: [g.a || 0, 0, d], R: I3, fit: d}, K.s[g.k], K.R[g.k], K.t[g.k]);
}

/* ---------- moving ---------- */
let aimAt = null, drift = false /* opens standing in the city; Drift starts the dive */, fly = null, idle = 0, rest = 0, recent = [], held = false, back = null, dest = null; const cities = window.WORLD.cities.split(';').map(s => s.split(','));
const goTo = g => { back = null; const from = fly && poseOf(fly.g); fly = {g, w: 0, from: from ? from.p : null}; };
let tour = ['WINDOW', 'GLASS', 'SODA', 'SODIUM', 'PROTON', 'UP'];   // drift opens with one whole dive: a window, down through glass to a quark, and the universe inside it
function next(n, K) { const w = tour.shift(), f = frameOf(n), q = f ? mul(tv(f.R, sub(p, f.t)), 1 / f.s) : [0, 0, 1], N = n.scene ? K.w.length : K.main, fw = f ? tv(f.R, mul(col(C, 2), -1)) : [0, 0, -1]; let best = -1, bs = -1e9; for (let i = 0; i < N; i++) { if (K.w[i] !== w || !K.s[i] || K.R[i][8] < .35 || n.scene && (K.t[i][1] < 4 || !/TOWER|OFFICE/.test(K.of[i]))) continue; const d = sub(K.t[i], q), s = n.scene ? dot(norm(d), fw) * 9 - len(d) * .12 : K.R[i][8] * 2 + K.s[i] * 3 - hypot(d[0], d[1]); if (s > bs) { bs = s; best = i; } } if (best < 0) tour = []; return best; }
function choose(n) { // the next thing to fall into
  const K = grow(n), T = n.type; if (tour.length && (!n.scene || T === 'b')) { const i = next(n, K); if (i >= 0) return i; } if (T === 'universe' || T === 'galaxy' || T === 'solar') return K.home; if (T === 'earth') { let c; const f = frameOf(n), v = f ? norm(tv(f.R, sub(p, f.t))) : null; for (let i = 0; i < 60; i++) { /* a city on the side facing us */ c = cities[Math.random() * cities.length | 0]; if (!v || dot(W0.onGlobe(+c[2], +c[3]), v) > .45) break; } dest = [+c[2], +c[3]]; } if (T === 'earth' || T === 't') { const z = T === 'earth' ? 5 : W0.parse(n.word)[0] + 3; if (z < 18) { if (!dest) dest = W0.middle(n.word); const q = W0.tileAt(z, ...dest), i = slot(n, W0.tileKey(z, q.x, q.y)); if (i >= 0 && K.w[i] === W0.tileKey(z, q.x, q.y)) return i; dest = W0.middle(n.word); const q2 = W0.tileAt(z, ...dest); return slot(n, W0.tileKey(z, q2.x, q2.y)); } dest = null; }
  if (T === 'r') { const o = [], d = []; for (let i = 0; i < K.main; i++) { const w = K.w[i]; if (w === 'DOOR') d.push(i); else if (w[0] !== '@' && K.R[i][8] > .5 && K.s[i] > .16 && K.of[i] !== 'WALL' && K.of[i] !== 'CEILING' && !recent.includes(w)) o.push(i); } const a = Math.random() < .4 || !o.length ? d : o; if (a.length) return a[Math.random() * a.length | 0]; }   // indoors: look at something, or go on through the next door
  if (T === 'city') { const f = frameOf(n), q = mul(tv(f.R, sub(p, f.t)), 1 / f.s); return cityKid(K, round(q[0] / W0.BW), round((q[2] - (q[2] > 20 ? 34 : 14)) / W0.BD)); }
  if (n.scene) { const c = K.drift.filter(i => !recent.includes(K.w[i])), a = c.length ? c : K.drift; if (frame < 400) { const w = a.filter(i => K.w[i] === 'WINDOW'); if (w.length) return w[w.length >> 1]; } return a.length ? a[Math.random() * a.length | 0] : max(0, K.w.findIndex(w => w[0] !== '@')); }
  if (K.inner != null) return K.inner; const f = frameOf(n), q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), Cn = mm(tr(f.R), C); let best = 0, bs = -1e9; const d = def(n.key);
  for (let i = 0; i < K.main; i++) { const w = K.w[i], R = K.R[i], t = K.t[i]; if (!K.s[i] || w === n.word || R[8] < .9 || w.length < 2) continue; let s = Math.random() * 1.6 - hypot(t[0] - q[0], t[1] - q[1]) * .9 - 7 * (1 - dot(col(R, 0), col(Cn, 0))); if (recent.includes(w)) s -= 1.2; if (!d.parts) { def(K.as[i]); s += ((HOME[n.key] ?? 9) - (HOME[K.as[i]] ?? 9)) * 1.3; } else if (BUILDS[K.as[i] || resolve(w)]) s += 1.1; if (s > bs) { bs = s; best = i; } } return best;
}
function advance(g) { const n = child(g.n, g.k); grow(n); if (n.scene) recent = []; else { recent.push(n.word); if (recent.length > 7) recent.shift(); } goTo({n, k: choose(n)}); }
function course(g) { // travel first, turn last: straight at the thing with the view held still, and only close to it swing round to face it
  const T = sub(g.p, mul(col(g.R, 2), g.fit)), v = sub(p, T), d = len(v), rem = len(sub(g.p, p)) / g.fit; if (fly.g.eye) return {P: g.p, k: 1}; if (fly.r0 == null) { fly.r0 = max(rem, 1e-6); fly.out = d < g.fit * 1.02; }
  const k = fly.out ? sst(.55, .95, 1 - rem / fly.r0) : 1 - sst(1.5, 3.2, d / g.fit), q = tv(C, sub(T, p)), seen = q[2] < 0 && abs(q[0] / q[2]) < tanH * 1.05 && abs(q[1] / q[2]) < tanV * 1.05, a = seen || fly.out ? k : max(k, .8);   // something out of sight is turned to straight away
  if (fly.out || d < 1e-12) return {P: g.p, k: a}; const n = mul(v, 1 / d), m = add(mul(n, 1 - k), mul(col(g.R, 2), k)); return {P: k > .999 || len(m) < .05 ? g.p : add(T, mul(norm(m), g.fit * (1 + .4 * (1 - k)))), k: a}; }
function move(dt) {
  if (!fly) { idle += dt; if (drift && !held && idle > (frame < 90 ? 1.4 : 1.6)) { const h = anchor.scene ? null : pick(...mid(), 26, 20); const st = roots.get('@b:0,0'), at0 = !h && tour.length === 6 && (anchor.type === 'b' || anchor.type === 'city') && st && st.kids && frameOf(st) ? st : anchor; goTo(h ? {n: h.n, k: h.k} : {n: at0, k: choose(at0)}); } else if (!held && !tiltOn && idle > .45) settle(dt); return; }
  idle = 0; if (rest > 0) { rest -= dt; return; } const g = poseOf(fly.g); if (!g) { fly = null; return; } fly.w = min(1, fly.w + dt / 1.6); const e = sst(0, 1, fly.w), go = course(g), P = fly.from ? add(mul(fly.from, 1 - e), mul(go.P, e)) : go.P, v = sub(P, p), l = len(v), sc = fly.g.k != null && fly.g.n.kids && (fly.g.n.kids.w[fly.g.k] || '')[0] === '@', fast = fly.user ? (sc ? 2.5 : 1.8) : sc ? 1.05 : .75, step = min(l * (1 - exp(-fast * (fly.from ? 1 : .1 + .9 * e) * dt)), focus * (exp(2.4 * dt) - 1) * (fly.user ? (sc ? 2.6 : 1.8) : 1) + g.fit * .02 * dt);
  if (l > 0) p = add(p, mul(v, step / l)); C = toward(C, g.R, 1 - exp(-dt * go.k * (fly.user ? 2.6 : 1.7))); const left = len(sub(g.p, p)) / g.fit; if (left < (drift && !fly.stay ? .07 : .02) && fly.w >= .6) { if (drift && !fly.stay && fly.g.k != null) { advance(fly.g); fly.from = null; rest = sc ? .5 : 1.5; } else { fly = null; idle = -1; } }
}
const center = () => { const h = pick(...mid(), 0), s = soil(...mid()); return h && s ? (h.d < s.d ? h : s) : h || s; };
const THINGS = new Set(['SUN', 'MERCURY', 'VENUS', 'MARS', 'JUPITER', 'SATURN', 'URANUS', 'NEPTUNE']), overGround = () => G && S[G.n.type].ground && (G.deep === 0 || (trail[0] && trail[0].g.k == null));
const wordy = n => n.type === 'b' || n.type === 't';
function wider(g) { // the thing this thing is part of
  if (g.thing) return {n: g.n, k: null}; if (g.n.scene && g.k != null) { const K = grow(g.n), of = K.of[g.k]; if (K.w[g.k][0] !== '@' && of && K.at[of] && !['STREET', 'PAVEMENT', 'PARK', 'WALL', 'FLOOR', 'CEILING', 'DOOR'].includes(of) && (THINGS.has(of) || g.n.type === 'b' || g.n.type === 'r')) return {n: g.n, thing: of}; return stand(g.n); }
  let n = g.n; if (n.scene) { if (n.type === 'b') return {n: above(n), k: null}; const q = above(n); if (!q) return null; if (q.scene) return stand(q, n); n = q; const r = above(n); return r ? {n: r, k: n.ci} : null; } const q = above(n); return q ? {n: q, k: n.ci} : null;
}
function stand(n, from) { // over the same spot, higher
  if (n.type !== 't') return {n, k: null}; const f = frameOf(n); if (!f) return {n, k: null}; const q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), d = mv(tr(f.R), mul(col(C, 2), -1)), u = d[1] < -.05 ? min(q[1] / -d[1], 30) : 4, [z] = W0.parse(n.word); return {n, k: null, at: [clamp(q[0] + d[0] * u, -15, 15), clamp(q[2] + d[2] * u, -15, 15), z === 17 ? 8 : 22]}; }
const nameOf = g => g.thing || (g.k == null ? S[g.n.type].name(g.n) : (w => w[0] === '@' ? S[typeOf(w)].name(child(g.n, g.k)) : w)(grow(g.n).w[g.k]));
function outward(g = trail[0] && trail[0].g) { for (let i = 0; g && i < 40; i++) { const q = poseOf(g), low = g.at && G && S[G.n.type].ground && G.deep === 0 && g.at[2] * metersOf(g.n) < alt * 1.4; if (q && !low && dot(sub(q.p, p), col(q.R, 2)) > q.fit * .15) return g; g = wider(g); } return g; }
function tilt(f, d) { // face the ground the way this height calls for, without losing the spot in the middle
  if (!G || !S[G.n.type].ground && G.n.type !== 'earth') return; let R; if (G.n.type === 'earth') { const u = norm(G.p), e = norm(cross(Y, u)); R = mm(cols(e, cross(u, e), u), down(-.0)); } else { const x = col(G.C, 0), h = norm([x[0], 0, x[2]]), yaw = Math.atan2(-h[2], h[0]) * (alt > 4000 ? .9 : 1); R = mm(turn(Y, yaw), down(pitchFor(alt))); }
  const f0 = frameOf(G.n), T = mm(f0.R, R), C1 = gently(C, T, f), Q = add(p, mul(col(C, 2), -d)); if (G.n.type === 'earth') { C = C1; return; } const p1 = add(Q, mul(col(C1, 2), d)); p = p1; C = C1;
}
const gently = (C, T, f) => { let t = 0; for (let i = 0; i < 9; i++) t += C[i] * T[i]; const a = Math.acos(clamp((t - 1) / 2, -1, 1)); return toward(C, T, min(f, .028 / max(a, 1e-6))); };   // under a finger the view never turns faster than about a degree and a half a step
const nigh = () => G && G.n.type === 'earth' ? 1 - sst(2, 10, len(G.p) - 20) : 1;   // over the globe, turn only once near it
function settle(dt) { // hands off: come level with what is being read
  const c = center(), d = c ? min(c.d, focus * (G && G.deep === 0 && S[G.n.type].ground ? 60 : 5)) : focus, t = trail[0] && trail[0].g; if (t && t.k != null && !t.thing && !(G && G.deep === 0 && S[G.n.type].ground && !(c && c.px > 80)) && t.n.kids && t.n.kids.s[t.k] && t.n.kids.w[t.k][0] !== '@') { if (c && c.px && c.px < 80) return; const f = frameOf(t.n); if (!f) return; const C1 = toward(C, mm(f.R, t.n.kids.R[t.k]), 1 - exp(-1.8 * dt)), Q = add(p, mul(col(C, 2), -d)); p = add(Q, mul(col(C1, 2), d)); C = C1; } else tilt((1 - exp(-1.6 * dt)) * nigh(), d);
}
const SPACE = new Set(['solar', 'galaxy', 'universe']), HOLD = {solar: 9, galaxy: 4, universe: 12}, facing = v => { const z = norm(v), x = norm(cross(abs(z[1]) > .97 ? [0, 0, -1] : Y, z)); return cols(x, cross(z, x), z); };
function zoom(f, x, y) {
  if (!(f > 0 && f < Infinity)) return; f = clamp(f, .2, 5);   // two fingers on one spot give no ratio: do nothing rather than break the numbers
  if (G && G.deep === 0 && HOLD[G.n.type]) { // among the stars, hold on to the place you came from, or the body nearest the finger
    const K = G.n.kids, T = G.n.type, h = K.t[K.home], v = sub(p, h), l = len(v); if (f > 1 && l < HOLD[T]) { back = null; p = add(p, mul(v, f - 1)); C = gently(C, facing(v), .18); return; }
    if (f < 1) { let best = null, bd = T === 'solar' ? 1e9 : 80; const g = F / dpr, [cx, cy] = mid(); for (const [o, r] of T === 'solar' ? Object.keys(K.at).map(a => [K.at[a][0], K.rad[a]]) : [[h, 0]]) { /* whatever the finger is on, or nearest to */ const q = tv(C, sub(o, p)); if (q[2] >= 0) continue; const d = max(0, hypot(cx - q[0] / q[2] * g - x, cy + q[1] / q[2] * g - y) - r / -q[2] * g) - r * .01; if (d < bd) { bd = d; best = [o, r]; } } if (best) { back = null; const w = sub(best[0], p), d = len(w); if (d > best[1] * (best[0] === h ? 0 : 1.7)) { p = add(p, mul(w, 1 - f)); C = gently(C, facing(mul(w, -1)), .12 * (1 - sst(4, 9, d / max(best[1], .4)))); return; } } } }
  if (f > 1) { if (overGround()) { back = null; const a = pitchFor(alt) + .35, d = max(min(G.p[1] * G.U / sin(min(a, PI / 2)), focus * 30), focus), /* the height grows by the same share at every step */ u = tv(tr(frameOf(G.n).R), Y), w = mv(frameOf(G.n).R, Y), h = norm(sub(col(C, 2), mul(w, dot(w, col(C, 2))))); p = add(p, add(mul(w, sin(min(a, PI / 2)) * d * (f - 1)), mul(h, cos(min(a, PI / 2)) * d * (f - 1)))); tilt(clamp((f - 1) * 1.2, 0, .3), d); return; }
    if (G && G.n.type === 'earth' && G.deep === 0 && len(p) < 64) { back = null; const h = max(len(p) - 20, .02); p = add(p, mul(norm(p), h * (f - 1) * 1.1)); tilt(clamp((f - 1) * 2, 0, .4), 1); return; }
    const g = back = outward(back || undefined), q = g && poseOf(g); if (!q) { home(); return; }   /* nothing bigger to go out to: back to the city */ const v = sub(q.p, p), l = len(v), off = q.fit - dot(v, col(q.R, 2)), st = min(l, max(off, focus, q.fit * .004) * (f - 1) * 1.3, max(focus, 1e-12) * 14 * (f - 1)); if (l > 0) p = add(p, mul(v, st / l)); C = gently(C, q.R, clamp(st / l * 1.4, 0, 1)); return; }
  if (!G || G.deep) for (const e of drawn) { const K = e.n.kids; if (!K || K.inner == null) continue; const q = tv(e.C, sub(K.t[K.inner], e.p)), z = -q[2], [cx, cy] = mid(), g = F / dpr; if (z > 0 && g / z > 40 && hypot(cx + q[0] / z * g - x, cy - q[1] / z * g - y) < max(50, g / z * .22)) { back = null; p = add(p, mul(mul(mv(C, q), e.U), 1 - f)); C = gently(C, mm(tr(e.C), I3), .1); return; } }   // the way into the universe, or the city
  if (G && G.n.type === 'earth' && !G.deep && !soil(x, y)) { const d = mv(G.C, ray(x, y)), t = max(0, -dot(G.p, d)), u = mul(norm(add(G.p, mul(d, t))), 20), v = sub(u, G.p); back = null; p = add(p, mul(mv(frameOf(G.n).R, v), (1 - f) * G.U)); tilt(clamp((1 - f) * .8, 0, .25) * nigh(), 1); return; }   // beside the globe: toward its nearest edge
  back = null; let h = pick(x, y, 0), s = soil(x, y), c; if (h && h.d > focus * 80 || h && G && !G.deep && SPACE.has(G.n.type) && h.n.depth < G.n.depth) h = null;   // never leap to something far behind
  if (s && (!h || s.d < h.d * 1.02 || h.px < 60 && alt > 400) && overGround() || s && G && !G.deep && G.n.type === 'earth' || s && s.e.n.type === 'earth') { const d = h && alt < 400 ? min(h.d, s.d) : s.d; /* from the air the ground sets the pace, not a sign standing on it */ p = add(p, mul(mv(C, ray(x, y)), d * (1 - f))); tilt(clamp((1 - f) * .8, 0, .25) * nigh(), max(focus, d * f * .6)); return; }
  h = h || closest(x, y, anchor.depth, 1e9);   // nothing under the finger: the nearest word on screen, here or further in, never back out
  if (h && (h.px > 150 || h.gap && h.px > 20)) { const g = deeper(h, x, y); if (g) h = g; else if ((h.gap || h.dp < R0 * 1.5) && h.e) { const v = onLetter(h); if (v && len(v) > h.d * .03) /* a slide onto a letter already under the finger is done: go in */ h = Object.assign({}, h, {to: v, slide: true}); } }   // surfaces are the way in: a word that fills the view leads to the nearest word written on it, and a finger between its letters is steered onto a letter, never past it to what is behind
  aimAt = h && (h.px > 60 || h.px > 2 && !h.n.nodes.get(h.k)) ? /* also build a word still too small to see, so the way in is there on arrival */ {n: h.n, k: h.k} : null;
  if (h) { const v = h.to || mul(mv(C, ray(x, y)), h.d), l = len(v), st = min(l * (1 - f), h.slide ? 1e30 : max(l * (1 - f) * .22, l - l * h.px / 320), anchor.scene ? 1e30 : 4 * (1 - f)); if (l > focus * .05) p = add(p, mul(v, max(st, min(l, focus) * (1 - f) * .2) / l)); else p = add(p, mul(mv(C, ray(x, y)), focus * .4 * (1 - f))); }   // never closer than a word can be read whole (320 pixels tall) until the words inside it are there, and inside a word never a lurch through a gap to something far behind
  else p = add(p, mul(mv(C, ray(x, y)), max(focus, 1e-9) * .5 * (1 - f)));
  if (h && (h.px || 0) > 80) { const fr = frameOf(h.n); if (fr) { const N = mv(fr.R, col(h.n.kids.R[h.k], 2)), X = sub(col(C, 0), mul(N, dot(N, col(C, 0)))); if (len(X) > .3) { const x1 = norm(X); C = gently(C, cols(x1, cross(N, x1), N), clamp((1 - f) * .8, 0, .3) * sst(80, 240, h.px)); } } }   /* turn to face the word you are going into, sooner and more firmly, so a deep zoom does not end looking edge-on past it into empty space */
}
const indoors = () => G && G.n.type === 'r' && !G.deep, looking = () => overGround() && alt < 45 || indoors();
function orbit(dx, dy) { const a = 1.9 / min(cv.clientWidth, cv.clientHeight), f = frameOf(G.n), w = mv(f.R, Y), M = mm(turn(w, dx * a), turn(col(C, 0), dy * a)), C1 = ortho(mm(M, C)); if (abs(dot(col(C1, 2), w)) < .95) C = C1; }
function pan(dx, dy) {
  const c = center(), d = min(c ? c.d : focus * 3, focus * 80) / F * dpr; if (G && G.deep === 0 && G.n.type === 'earth') { const k = max(len(p) - 20, .1) / 20 / F * dpr, M = mm(turn(col(C, 1), -dx * k), turn(col(C, 0), -dy * k)); p = mv(M, p); C = mm(M, C); tilt(.25, 1); return; }
  if (overGround()) { const w = mv(frameOf(G.n).R, Y), r = norm(sub(col(C, 0), mul(w, dot(w, col(C, 0))))), fw = cross(w, r); p = add(p, add(mul(r, -dx * d), mul(fw, dy * d * min(3, 1 / max(.35, abs(dot(col(C, 2), w))))))); return; } p = add(p, add(mul(col(C, 0), -dx * d), mul(col(C, 1), dy * d))); }
function floorIt() { if (!G || !S[G.n.type].ground || G.deep) return; const lo = G.n.type === 't' ? .35 / metersOf(G.n) + .03 : .3; if (G.p[1] < lo) { const w = mv(frameOf(G.n).R, Y); p = add(p, mul(w, (lo - G.p[1]) * G.U)); } }
function arrive(w, at) { hands(); fly = null; cv.style.opacity = 0; setTimeout(() => { const n = real(w); grow(n); n.t = 1; anchor = n; const q = scenePose(n, at); p = q.p; C = q.R; nearest = n; rest = 0; idle = 0; back = null; trail = []; shown = ''; skyW = S[n.type].ground ? 1 : 0; bg = [0, 0, 0]; for (let i = 0; i < 3; i++) above(anchor); cv.style.opacity = 1; }, 260); }
let homing = 0; function home() { if (time - homing < 1) return; homing = time; arrive('@city'); }   // the end of the way out is the city you started in
function goPlace(lat, lon) { const q = W0.tileAt(17, lat, lon); arrive(W0.tileKey(17, q.x, q.y), [q.px, q.pz, 11]); }

/* ---------- hands ---------- */
const pts = new Map(); let moved = 0, downAt = 0, touched = 0; addEventListener('pointerdown', () => { touched = performance.now(); }, true); addEventListener('pointermove', e => { if (e.pointerType === 'mouse') touched = performance.now(); }, true); addEventListener('keydown', () => { touched = performance.now(); }, true); const hands = () => { if (drift) { drift = false; showDrift(); } rest = 0; tour = []; }, take = () => { hands(); fly = null; idle = 0; };
cv.addEventListener('pointerdown', e => { back = null; cv.setPointerCapture(e.pointerId); if (!pts.size) { moved = 0; downAt = e.timeStamp; } else moved = 99; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; if (document.activeElement !== cv) document.activeElement.blur(); });
cv.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY], dx = n[0] - a[0], dy = n[1] - a[1]; if (pts.size === 1) { moved += hypot(dx, dy); if (moved > 7) { take(); looking() && !e.shiftKey && e.buttons !== 2 ? orbit(dx, dy) : pan(dx, dy); } } else if (pts.size === 2) { take(); const o = [...pts].find(q => q[0] !== e.pointerId)[1], d0 = hypot(a[0] - o[0], a[1] - o[1]), d1 = hypot(n[0] - o[0], n[1] - o[1]); if (d0 > 5 && d1 > 5) zoom(clamp(Math.pow(d0 / d1, 1.35), .5, 2), (n[0] + o[0]) / 2, (n[1] + o[1]) / 2); pan(dx / 2, dy / 2); } pts.set(e.pointerId, n); });
function bodyAt(x, y) { // a planet, the moon or the sun near the finger; small ones are given room, and the smallest close by wins
  const e = drawn.find(q => q.n.type === 'solar'); if (!e || around() !== 'solar' && around() !== 'earth') return null; const K = e.n.kids, g = F / dpr, [cx, cy] = mid(); let b = null, bs = 1e9;
  for (const w in K.rad) { if (w === 'EARTH' && around() === 'earth') continue; const q = tv(e.C, sub(K.at[w][0], e.p)); if (q[2] >= 0) continue; const R = K.rad[w] * g / -q[2], d = hypot(cx - q[0] / q[2] * g - x, cy + q[1] / q[2] * g - y), out = max(0, d - R); if (out > 34 || R > cx * .75) continue; const m = out + min(R, 60) * .6; if (m < bs) { bs = m; b = {n: e.n, thing: w}; } } return b; }
const LYING = new Set(['STREET', 'PAVEMENT', 'PARK', 'FLOOR', 'RUG', 'CARPET']);
function lies(h) { // is this word, or the word it is written on, part of the ground
  let n = h.n, k = h.k; for (let i = 0; i < 6 && n && !n.scene; i++) { k = n.ci; n = n.parent; } if (!n || !n.kids || n.type === 'k') return false; const K = n.kids; return LYING.has(K.of[k]) || K.R[k] && abs(K.R[k][7]) > .8 && K.t[k][1] < .12; }
function walkTo(s) { // walk to a spot on the ground: stop a few steps short, at eye level, still facing the same way
  const n = s.e.n, u = 1 / metersOf(n), f = frameOf(n); if (!f) return false; const q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), near_l = hypot(s.at[0] - q[0], s.at[2] - q[2]) < .5 * u; if (near_l) { const b = mv(tr(f.R), col(C, 2)), t = norm([b[0], 0, b[2]]); s = {e: s.e, at: [q[0] - t[0] * .02 * u, 0, q[2] - t[2] * .02 * u]}; }   // tapped at your own feet: stand up where you are
  const v = [s.at[0] - q[0], 0, s.at[2] - q[2]], l = len(v); if (!l) return false; const h = mul(v, 1 / l), eye = n.type === 'r' ? 2.9 : 1.75 * u, far_ = min(l * .35, 2.6 * u), tight = c => { for (const e of drawn) { if (e.n.type !== 'b' && e.n.type !== 'r' && e.n.type !== 't') continue; const f2 = e.n === n ? null : frameOf(e.n); if (e.n !== n && !f2) continue; const w = f2 ? mul(tv(f2.R, sub(add(mul(mv(f.R, c), f.s), f.t), f2.t)), 1 / f2.s) : c, m = f2 ? 1.75 / metersOf(e.n) : eye, K = e.n.kids; if (abs(w[0]) > 24 || abs(w[2]) > 24) continue; for (let i = 0; i < K.main; i++) { const t = K.t[i]; if (t && t[1] > .15 * m && t[1] < 1.5 * m && hypot(t[0] - w[0], t[2] - w[2]) < .55 * m + K.hw[i] * K.s[i] * .5) return true; } } return false; };
  let back = far_; for (const b of [far_, 0, 5 * u, 8 * u]) { back = b; if (!tight([s.at[0] - h[0] * b, eye, s.at[2] - h[2] * b])) break; }   // not inside a car or a table
  const c = [s.at[0] - h[0] * back, eye, s.at[2] - h[2] * back], z = mul(h, -1), x = [z[2], 0, -z[0]]; if (n.type === 'r') { c[0] = clamp(c[0], -RW + 1, RW - 1); c[2] = clamp(c[2], -RD + 1, RD + 2); }
  goTo({n, k: null, eye: c, look: mm(cols(x, Y, z), down(.05)), fit: 2.2 * u}); fly.user = fly.stay = true; fly.from = null; return true; }
function tapAt(x, y) { // a word is entered; ground seen from the air is flown down to
  const h = pick(x, y, 11, 6) || pick(x, y, 4, 10) || pick(x, y, 1, 4), s = soil(x, y); hands(); const bd = !s || G && G.n.type === 'solar' ? bodyAt(x, y) : null; if (bd && G && !G.deep) { goTo(bd); fly.user = fly.stay = true; fly.from = null; return; }
  if (s && G && !G.deep && (s.e.n.type === 'r' || s.e.n.type === 'city' || s.e.n.type === 't' && alt < 60) && (!h || h.px < 300 && lies(h)) && alt < 60 && walkTo(s)) return;   // tap the ground and walk there; a word big enough to read is entered
  if (h && h.n.type === 'k') { const [i, j] = h.n.word.slice(3).split(',').map(Number), c = h.n.parent; goTo({n: c, k: cityKid(c.kids, i, j)}); fly.user = true; fly.from = null; return; }   // a far tower: go to its street
  const T = G && G.n.type; if (s && G && G.deep === 0 && (T === 'earth' || T === 't' && alt > 400)) { let e = s.e, at = s.at; if (e.n.type === 'earth') { const u = norm(at), q = W0.tileAt(5, Math.asin(u[1]) * 180 / PI, Math.atan2(u[0], u[2]) * 180 / PI); goTo({n: child(real2(e.n), slot(e.n, W0.tileKey(5, q.x, q.y))), k: null, at: [q.px, q.pz, 20]}); } else { const z = W0.parse(e.n.word)[0], h1 = max(e.p[1] / 7, z === 17 ? 5 : .5); goTo({n: e.n, k: null, at: [at[0], at[2], h1]}); } fly.user = fly.stay = true; fly.from = null; return; }
  const deep = !G || G.deep; if (!deep && !s && (!h || h.px < 46)) { const e = skyAt(x, y); if (e && (!overGround() || dot(ray(x, y), tv(G.C, Y)) > .45)) { toSky(e); return; }   /* from the ground, only a name high in the sky, looked up at, flies you out there */ if (h && G && SPACE.has(G.n.type) && h.n.depth < G.n.depth) return; }   // a name in the sky: go there; what lies beyond this view does not catch the finger
  if (!h && T === 'earth' && !deep) return;
  const c = h ? h.px > 150 && (deeper(h, x, y) || closest(x, y, h.n.depth + 1)) : closest(x, y); /* a word that fills the view leads to a word written on it, never to one behind */ if (c && (!h || h.px > 150)) goTo({n: c.n, k: c.k, a: 0}); else if (h) { const w = h.n.kids.w[h.k], key = h.n.kids.as[h.k] || resolve(w); if ((key === 'DOOR' || key === 'ROOM') && w[1] === 'O' && h.px > 14) { const c0 = child(h.n, h.k), K0 = grow(c0); if (K0.inner != null) { goTo({n: c0, k: K0.inner}); fly.user = fly.stay = true; fly.from = null; return; } } goTo({n: h.n, k: h.k, a: clamp(h.a, -h.n.kids.hw[h.k], h.n.kids.hw[h.k])}); } else return; fly.user = true; fly.from = null; }
const real2 = n => { if (!n.kids) grow(n); return n; };
const lift = e => { if (!pts.delete(e.pointerId) || pts.size) return; held = false; idle = 0; if (e.type === 'pointerup' && moved <= 7 && e.timeStamp - downAt < 500) tapAt(e.clientX, e.clientY); };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); awake(); take(); zoom(exp(clamp(e.deltaY * (e.deltaMode ? 16 : 1) * (e.ctrlKey ? 4 : 1), -160, 160) * .0022), e.clientX, e.clientY); }, {passive: false}); for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault());
cv.addEventListener('keydown', e => { const k = e.key, s = 40, [cx, cy] = mid(); if (k === '+' || k === '=') { take(); zoom(.8, cx, cy); } else if (k === '-') { take(); zoom(1.25, cx, cy); } else if (k === 'Enter') tapAt(cx, cy); else if (k === ' ') $('drift').click(); else if (k === 'Escape' || k === 'Backspace') $('out').click(); else if (k === '/') $('go').click(); else if (/^Arrow/.test(k)) { take(); pan(k === 'ArrowLeft' ? s : k === 'ArrowRight' ? -s : 0, k === 'ArrowUp' ? s : k === 'ArrowDown' ? -s : 0); } else return; e.preventDefault(); });
/* tilt the phone to look around: the view turns as the phone turns, from where you stand */
let tiltOn = false, tiltWas = null, tiltYaw = 0, tiltUp = 0;
function feel(e) { if (e.alpha == null || e.beta == null) return; const a = e.alpha * PI / 180, b = e.beta * PI / 180, g = (e.gamma || 0) * PI / 180, x = -(cos(a) * sin(g) + sin(a) * sin(b) * cos(g)), y = -(sin(a) * sin(g) - cos(a) * sin(b) * cos(g)), z = -cos(b) * cos(g); /* where the back of the phone points, in the room */
  const now = [hypot(x, y) > .12 ? Math.atan2(y, x) : tiltWas ? tiltWas[0] : 0, Math.asin(clamp(z, -1, 1))]; if (tiltWas && !held) { let d = now[0] - tiltWas[0]; d -= round(d / (2 * PI)) * 2 * PI; if (abs(d) < .6) tiltYaw += d; tiltUp += clamp(now[1] - tiltWas[1], -.6, .6); } tiltWas = now; }
function tiltStep() { if (!tiltOn || abs(tiltYaw) + abs(tiltUp) < 1e-4) return; const ky = tiltYaw * .4, kx = tiltUp * .4; tiltYaw -= ky; tiltUp -= kx; /* eased, so an unsteady hand does not shake the view */ if (fly && abs(ky) + abs(kx) < .004) return; if (fly && !fly.user) fly = null; if (fly) return;
  const f = G && (S[G.n.type].ground) && frameOf(G.n), w = f ? mv(f.R, Y) : col(C, 1), C1 = ortho(mm(mm(turn(w, ky), turn(col(C, 0), kx)), C)); if (!f || abs(dot(col(C1, 2), w)) < .97) C = C1; }
{ const b = $('tilt'), show = () => { b.setAttribute('aria-pressed', tiltOn); b.textContent = tiltOn ? 'Tilt on' : 'Tilt off'; }; b.hidden = !('DeviceOrientationEvent' in window) || !matchMedia('(pointer: coarse)').matches; show();
  b.onclick = async () => { if (!tiltOn && DeviceOrientationEvent.requestPermission) { try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch (_) { return; } } tiltOn = !tiltOn; tiltWas = null; tiltYaw = tiltUp = 0; tiltOn ? addEventListener('deviceorientation', feel) : removeEventListener('deviceorientation', feel); if (tiltOn) hands(); show(); }; }
const showDrift = () => $('drift').setAttribute('aria-pressed', drift); showDrift(); $('drift').onclick = () => { drift = !drift; rest = 0; if (drift) idle = 9; else fly = null; showDrift(); };
const visit = g => { hands(); goTo(g); fly.user = fly.stay = true; fly.from = null; };
$('out').onclick = () => { let g = outward(); if (fly && fly.stay && g && nameOf(g) === nameOf(fly.g)) g = wider(fly.g) || g; if (g) visit(g); else home(); }; $('city').onclick = () => arrive('@city'); $('earth').onclick = () => arrive('@earth');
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
let lastMove = 0, calm = false; const awake = () => { lastMove = performance.now(); };
function chrome_() { const busy = pts.size > 0 && moved > 7 || performance.now() - lastMove < 700 || fly && fly.user, c = !!(busy || drift && frame > 420 && performance.now() - touched > 5000) && $('find').hidden; if (c !== calm) document.body.classList.toggle('calm', calm = c); document.body.classList.toggle('drifting', drift && !busy); }
function read() {
  let h = null; if (fly && fly.g.k != null && fly.g.n.kids && !fly.g.thing) { const w = fly.g.n.kids.w[fly.g.k] || ''; if (fly.user && w[0] !== '@') h = fly.g; else if (fly.g.n.parent && !fly.g.n.scene) h = {n: fly.g.n.parent, k: fly.g.n.ci}; } if (!fly) h = pick(...mid(), 60); if (h && G && G.deep === 0 && S[G.n.type].ground && alt > 60 && !fly) h = null; if (h && (h.n.kids ? h.n.kids.w[h.k] || '@' : '@')[0] === '@') h = null;
  trail = []; let word = null, key = null; if (h) { word = h.n.kids.w[h.k]; key = h.n.kids.as[h.k] || resolve(word) || 'NAME'; } let g = h ? {n: h.n, k: h.k} : G ? stand(G.n) : above(anchor) ? {n: anchor.parent, k: anchor.ci} : null; let last = ''; for (let i = 0; g && i < 14 && trail.length < 7; i++) { const nm = nameOf(g); if (nm !== last) trail.push({w: nm, g}); last = nm; if (g.k == null && !g.thing && g.n.type === 'solar') break; g = wider(g); }
  const bd = !fly && !h && G && !G.deep && G.n.type === 'solar' ? bodyAt(...mid()) : null; if (bd) { trail.unshift({w: bd.thing, g: bd}); word = bd.thing; key = resolve(bd.thing) || 'PLANET'; }
  const w = back || outward(), to = w ? 'Out to ' + low(nameOf(w)) : 'Out to city'; if ($('out').textContent !== to) $('out').textContent = to; const onMap = G && G.n.type === 't'; $('credit').hidden = !onMap;
  const T = G && G.n.type; let say = word ? tell(word, key) : !T ? '' : T === 'universe' ? tell('UNIVERSE', 'UNIVERSE') + ' It sits inside a letter of UP, a quark: zoom out and the words get small again, through proton, soda and glass, back to the city.' : T === 'galaxy' ? 'MILKY WAY, a galaxy. ' + tell('GALAXY', 'GALAXY') : T === 'solar' ? 'The planets where they are today. Their sizes and distances are squeezed to fit.' : T === 'earth' ? tell('EARTH', 'EARTH') : T === 'r' ? (k => tell(k, resolve(k) || 'ROOM'))(G.n.word.split(':')[2]) : T === 't' ? (G.n.kids && G.n.kids.src && G.n.kids.src.state === 3 ? 'The map did not load here. ' : '') + dist(alt) + ' above ' + proper(placeName(G.n)) + '.' : tell('CITY', 'CITY');
  const id = trail.map(t => t.w).join('>') + say; if (id === shown) return; shown = id; const el = $('path'); el.textContent = ''; const box = document.createElement('span'); box.className = 'g'; el.append(box); [...trail].reverse().slice(-5).forEach((t, i) => { if (i) box.append(' > '); const b = document.createElement('button'); b.textContent = low(t.w); b.onclick = () => visit(t.g); box.append(b); }); $('cap').textContent = say;
}

/* ---------- time ---------- */
function step(dt) { frame++; time += dt; if (frame < 27) field(L[frame - 1]); tiltStep(); work(); move(dt); floorIt(); rebase(); look(dt); if (rowsFull) freshRows(); if (frame % 10 === 1) read(); if (frame % 6 === 0) chrome_(); if (frame % 40 === 0) tidy(); }
anchor = real('@city'); grow(anchor); anchor.t = 1; nearest = anchor; { const q = scenePose(anchor); p = q.p; C = q.R; } let last = 0, stop = false;
function tick(t) { if (stop) return; const gap = t - last, dt = min(.05, gap / 1000 || .016); last = t; step(dt); draw(); pace(t, gap); requestAnimationFrame(tick); }
/* a slower phone gets fewer words at once; they come back once it keeps up again. If fewer words do not help, the
   frames are being held back by something else (a phone saving power draws 30 a second), so nothing is taken away. */
let usual = 16, before = 16, limit = 24, cutAt = 0, triedAt = -1e9, patience = 5000;
function pace(t, gap) { if (gap <= 0 || gap > 400) return; usual += (gap - usual) * .04; slow += ((gap > limit ? 1 : 0) - slow) * .03; if (frame < 90) return;
  if (slow > .6) { slow = .2; if (t - triedAt < 8000) patience = min(patience * 2, 240000); cutAt = t; if (ease < 1.01) before = usual; if (ease < 1.85) ease += .3; else if (usual > before * .88) { limit = usual * 1.4; ease = 1; slow = 0; } else if (cap > 1.25) { cap = 1.25; size(); } }
  else if (slow < .06 && ease > 1.01 && t - max(cutAt, triedAt) > patience) { ease = max(1, ease - .3); triedAt = t; } }
requestAnimationFrame(tick); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
{ const s = document.createElement('script'); s.src = '../word-engine/dictionary.js'; s.async = true;   // every word in WordNet, read after the world is already moving; without it, this world's own 27,000 words still stand
  s.onload = () => { const A = window.ALLWORDS || ''; let i = 0; while (i < A.length) { let j = A.indexOf('\n', i); if (j < 0) j = A.length; const b = A.indexOf('|', i); if (b > i && b < j) BIG.set(A.slice(i, b), A.slice(b + 1, j)); i = j + 1; } window.ALLWORDS = null; for (const k in D) delete D[k]; }; document.head.append(s); }
window.WC = {pace(t, g) { pace(t, g); return +ease.toFixed(2); }, bodies() { const e = drawn.find(q => q.n.type === "solar"), o = []; if (!e) return o; const g = F / dpr, [cx, cy] = mid(); for (const w in e.n.kids.rad) { const q = tv(e.C, sub(e.n.kids.at[w][0], e.p)); if (q[2] < 0) { const x = cx - q[0] / q[2] * g, y = cy + q[1] / q[2] * g; if (x > 5 && x < 2 * cx - 20 && y > 5 && y < 2 * cy - 20) o.push([w, round(x), round(y), round(e.n.kids.rad[w] * g / -q[2])]); } } return o; }, enter(g) { hands(); const c = child(g.n, g.k), K = grow(c); goTo({n: c, k: K.inner == null ? 0 : K.inner}); fly.user = fly.stay = true; fly.from = null; }, door(i = 0) { let n = anchor; while (n && n.type !== 'r') n = n.parent; if (!n) return WC.find('DOOR'); const o = []; n.kids.w.forEach((w, k) => { if (w === 'DOOR') o.push({n, k}); }); return o[i % o.length]; }, words(t) { let n = anchor; while (n && n.type !== t) n = n.parent; return n ? [...new Set(n.kids.of.map((o, i) => o + ':' + n.kids.w[i]))].slice(0, 400) : null; }, sky: () => { const o = [], [cx, cy] = mid(), g = F / dpr; for (const e of [...LAMPS, ...NIGHT]) if (e.seen && e[0] !== 'STAR') { const q = tv(tr(stars), e[1]); const x = cx - q[0] / q[2] * g, y = cy + q[1] / q[2] * g; if (x > 20 && y > 20 && x < 2 * cx - 20 && y < 2 * cy - 20) o.push([e[0], round(x), round(y)]); } return o; }, step, big: () => BIG.size, rows: () => nextRow, find(word) { for (const e of drawn) { const K = e.n.kids; if (!K || K.near || e.air) continue; const i = K.w.indexOf(word); if (i >= 0 && K.s[i]) return {n: e.n, k: i}; } return null; }, tap: tapAt, draw, arrive, goPlace, visit, zoom(f, x, y) { take(); zoom(f, x, y); }, clock(h) { clockAdd = h * 36e5; wandAt = -1e9; }, halt() { stop = true; }, state: () => ({lg: (() => { let l = 0; for (let n = anchor; n.parent; n = n.parent) l += Math.log10(n.s); return l + Math.log10(max(focus, 1e-300)); })(), word: anchor.word, build: anchor.build, builds: [...new Set(drawn.map(e => e.n.build).filter(Boolean))], depth: anchor.depth, focus, alt, drawn: drawn.length, scenes: drawn.filter(e => e.n.scene).length, glyphs: round(drawn.reduce((a, e) => a + e.n.count * e.lod, 0)), solids: drawn.reduce((a, e) => a + (e.n.sn || 0), 0), made: made.size, roots: roots.size, skyW, high, p, C, ease, fly: fly && fly.g.n.kids && fly.g.k != null ? fly.g.n.kids.w[fly.g.k] : null, trail: trail.map(t => t.w).join('<'), out: $('out').textContent, cap: $('cap').textContent})};
})();
