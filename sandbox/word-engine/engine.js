/* WORD ENGINE: the part of WORD WORLD that every piece made of words shares.
   Pulled out of sandbox/word-world/engine.js, with level words from sandbox/word-picture/.

   One rule at every scale: a word's letters are tubes, and the tubes are wrapped in the
   words the thing is made of. Each word, once it is large enough on screen, is redrawn
   the same way, without end. Only what is on screen exists. Everything is measured from
   the node nearest the camera (the anchor), so numbers stay small enough to be exact.

   A piece hands the engine a world (see sandbox/word-city-next/city.js):
     def(key)        -> {kind, list: [{w, k, n}], parts}   what a word is made of
     resolve(word)   -> key, or null                       which entry a word is
     hue(kind, depth)-> [r, g, b]                          colour is a kind of thing
     build(key)      -> a build name, or null              how a substance is put together
     home(key)       -> steps back to the start            so drift can head home
     tell(word, key) -> the caption
     scenes: {type: {r, hw, near(q), far(q), sky(q), bg, floor, name, build(K, n),
                     pose(tanH, tanV), thing(name, tanH), first(K)}}
     inner: {WORD: {scene: '@type', at: [x, y, z], s}}       a scene held inside a word
     def(key).also   words a thing is also made of, in order (its definition): a quarter of its words come from here
     holder: {type: 'WORD'}                                   the word that holds a scene
     things: [...]     names a scene can step out to
     start: '@type'

   Builds: tube (words wrapped round the letters), level (rows lying flat, from WORD
   PICTURE), courses (bricks of words), glass (thin, clear, read through), water (words
   that flow along the strokes), steel (long tight lines of words), wood (long words along
   a wavy grain), concrete (words set at all angles like stones in grit), sand (loose
   grains of words, no tube), air (a few words drifting where the letter would be).
   inner is keyed by a word's entry (key), so a substance can hold a scene wherever it
   appears. holder may name a word and its entry: ['UP', 'UPQUARK']. A scene may set
   night: 1. world.onFrame(info) is called every frame with where you are.
   tour: [['THING:WORD', 'WORD', ...], ...]  drift's opening: each leg starts at a word on a
   thing of the scene and steps in word by word, rests there, then goes back to the scene for
   the next leg. Touching the page ends the tour; after it, drift wanders as usual. */
(() => {
'use strict';
const W0 = window.WW, {R0, L, halfW, letterX, clamp, sst, dot, sub, add, mul, len, norm, cross, mv, tv, col, cols, mm, tr, I3, turn, ortho, toward, rng, mixSeed, measure, at, wrap, segDist} = W0;
const {min, max, abs, sqrt, hypot, exp, sin, cos, PI, round} = Math;

window.WordEngine = function (world) {
const $ = id => document.getElementById(id), cv = $('c');
const gl = cv.getContext('webgl2', {antialias: true, alpha: false, powerPreference: 'high-performance'});
if (!gl) { $('fail').style.display = 'grid'; return null; }
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SC = world.scenes;

/* ---------- what words mean ---------- */
const D = Object.create(null);
function def(k) { if (D[k]) return D[k]; const f = world.def(k), d = f || world.def(world.fallback); let s = 0; for (const p of d.list) p.c = s += p.n || 1; d.sum = s; if (f) D[k] = d; return d; }   // a word not known yet is not remembered as unknown: a dictionary may still arrive
const resolve = w => world.resolve(w) || world.fallback;
const hueOf = n => world.hue(def(n.key).kind, n.depth);
let level = !!world.level;
const buildOf = n => (world.build && world.build(n.key)) || (level ? 'level' : 'tile');
const STYLE = {   // how a build is drawn: tube radius, clear tubes, words seen from behind, thinner letters, shine, flow
  tube: {}, level: {}, tile: {}, steel: {shine: 1}, water: {flow: 1}, courses: {noTube: 1}, wood: {grain: 1}, concrete: {grit: 1},
  glass: {rad: 1, alpha: .26, back: 1, thin: .022, hide: 1}, sand: {noTube: 1, back: 1, hide: 1}, air: {noTube: 1, back: 1, hide: 1}};

/* ---------- nodes ---------- */
class Kids { constructor() { this.w = []; this.as = []; this.t = []; this.R = []; this.s = []; this.hw = []; this.of = []; this.at = {}; this.drift = []; this.main = 0; }
  put(w, t, R, s, of, as) { this.w.push(w); this.as.push(as || null); this.t.push(t); this.R.push(R); this.s.push(s); this.hw.push(w[0] === '@' ? 11 : halfW(w)); this.of.push(of || null); return this.w.length - 1; } }
const typeOf = w => w[0] === '@' ? w.slice(1).split(':')[0] : '';
class Node { constructor(word, key, seed, depth) { this.word = word; this.type = typeOf(word); this.scene = !!this.type; this.key = this.scene ? null : key || resolve(word); this.seed = seed; this.depth = depth; this.parent = null; this.ci = -1; this.kids = null; this.nodes = new Map(); this.t = 0; this.seen = 0; this.build = null; this.style = STYLE.tube; } }
const made = new Set(); let frame = 0, time = 0;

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
const blocker = (st, r) => p => { for (const s of st) for (let j = 1; j < s.length; j++) if (segDist(p, s[j - 1], s[j]) < r * .985) return true; return false; };
const nearStroke = st => (x, y) => { let b = 9; for (const s of st) for (let j = 1; j < s.length; j++) b = min(b, segDist([x, y, 0], s[j - 1], s[j])); return b; };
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
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), near = nearStroke(strokesOf(node.word, i));
      for (let k = 0; k < N; k++) { const y = .5 - (k + .5) / N;
        for (const [x0, x1] of spansAt(near, y, r)) { const w = x1 - x0; if (w < .035) continue; let u = x0, g = 0;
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
    const N = 26, ch = 1 / N, bl = ch * 2.25, j = ch * .17, V = [], f = next(), hb = world.hue(def(node.key).kind, node.depth), hm = world.hue('stuff', node.depth + 1), back = [-1, 0, 0, 0, 1, 0, 0, 0, -1];
    const box = (x0, y0, x1, y1, z, c) => { const P = [[x0, y0, -z], [x1, y0, -z], [x1, y1, -z], [x0, y1, -z], [x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], F = [[4, 5, 6, 7, [0, 0, 1]], [1, 0, 3, 2, [0, 0, -1]], [0, 4, 7, 3, [-1, 0, 0]], [5, 1, 2, 6, [1, 0, 0]], [7, 6, 2, 3, [0, 1, 0]], [0, 1, 5, 4, [0, -1, 0]]];
      for (const [a, b, e, g, nn] of F) for (const q of [a, b, e, a, e, g]) V.push(...P[q], ...nn, ...c); };
    for (let i = 0; i < node.word.length; i++) { const ox = letterX(node.word, i), near = nearStroke(strokesOf(node.word, i));
      for (let k = 0; k < N; k++) { const y = .5 - (k + .5) / N, off = k & 1 ? bl / 2 : 0;
        for (const [x0, x1] of spansAt(near, y, R0)) { if (x1 - x0 < .012) continue;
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
  const inn = world.inner && (world.inner[node.key] || world.inner[node.word]); if (inn) K.inner = K.put(inn.scene, inn.at.slice(), I3.slice(), inn.s);
  return K;
}
function grow(n) { if (!n.kids) fill(n); return n.kids; }
function writeGlyphs(n) { const K = n.kids, a = n.gdata; let o = 0; for (let i = 0; i < K.w.length; i++) { const w = K.w[i]; if (w[0] === '@') continue; const R = K.R[i], s = n.hidden && n.hidden.has(i) ? 0 : K.s[i], t = K.t[i]; for (let j = 0; j < w.length; j++) { const x = letterX(w, j) * s; a[o] = t[0] + R[0] * x; a[o + 1] = t[1] + R[1] * x; a[o + 2] = t[2] + R[2] * x; for (let q = 0; q < 6; q++) a[o + 3 + q] = R[q] * s; a[o + 9] = w.charCodeAt(j) - 65; a[o + 10] = keyIx(K.as[i] || resolve(w)); o += 11; } } }
function fill(n) {
  const K = n.kids = n.scene ? SC[n.type].build(new Kids(), n) : wordKids(n); let c = 0; K.go = []; for (let i = 0; i < K.w.length; i++) { K.go.push(c); if (K.w[i][0] !== '@') c += K.w[i].length; }
  n.count = c; n.gdata = new Float32Array(c * 11); writeGlyphs(n); n.rowEp = rowEpoch; n.vao = glyphs(n.gdata, n.buf = gl.createBuffer()); n.hidden = new Set();
  if (K.solid && K.solid.length) { n.sbuf = gl.createBuffer(); n.svao = gl.createVertexArray(); gl.bindVertexArray(n.svao); gl.bindBuffer(gl.ARRAY_BUFFER, n.sbuf); gl.bufferData(gl.ARRAY_BUFFER, pack(K.solid, K.marks, (r => r > 255 ? 0 : r)(keyIx(n.scene ? world.fallback : n.key))), gl.STATIC_DRAW); [[3, gl.FLOAT, false, 0], [3, gl.BYTE, true, 12], [3, gl.UNSIGNED_BYTE, true, 16], [1, gl.UNSIGNED_BYTE, false, 19]].forEach(([q, t, nm, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, q, t, nm, 20, o); }); n.sn = K.solid.length / 9; K.solid = null; }
  gl.bindVertexArray(null); n.seen = frame; made.add(n);
}
function pack(S, marks, k0) { const n = S.length / 9, b = new ArrayBuffer(n * 20), f = new Float32Array(b), s = new Int8Array(b), u = new Uint8Array(b); let mi = 0, key = k0; for (let i = 0, j = 0; i < n; i++, j += 9) { while (marks && mi < marks.length && marks[mi][0] <= i) { key = keyIx(marks[mi++][1]); if (key > 255) key = k0; } u[i * 20 + 19] = key; f[i * 5] = S[j]; f[i * 5 + 1] = S[j + 1]; f[i * 5 + 2] = S[j + 2]; for (let k = 0; k < 3; k++) { s[i * 20 + 12 + k] = S[j + 3 + k] * 127; u[i * 20 + 16 + k] = min(255, S[j + 6 + k] * 255); } } return b; }   // 20 bytes a corner instead of 36
function free(n) { for (const b of ['buf', 'sbuf']) if (n[b]) gl.deleteBuffer(n[b]); for (const b of ['vao', 'svao']) if (n[b]) gl.deleteVertexArray(n[b]); n.buf = n.sbuf = n.vao = n.svao = null; n.sn = 0; n.kids = null; n.gdata = null; made.delete(n); }
function glyphs(a, b) { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, a, gl.DYNAMIC_DRAW); [[1, 3, 0], [2, 3, 12], [3, 3, 24], [4, 1, 36], [5, 1, 40]].forEach(([l, z, off]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, z, gl.FLOAT, false, 44, off); gl.vertexAttribDivisor(l, 1); }); gl.bindVertexArray(null); return v; }
function hideWord(n, i, on) { // a clear word's flat letters give way to the word itself
  if (!n.buf || n.hidden.has(i) === on) return; on ? n.hidden.add(i) : n.hidden.delete(i); const K = n.kids, w = K.w[i], o = K.go[i] * 11, a = n.gdata.subarray(o, o + w.length * 11);
  if (on) { for (let j = 0; j < w.length; j++) for (let q = 3; q < 9; q++) a[j * 11 + q] = 0; } else { const R = K.R[i], s = K.s[i]; for (let j = 0; j < w.length; j++) for (let q = 0; q < 6; q++) a[j * 11 + 3 + q] = R[q] * s; }
  gl.bindBuffer(gl.ARRAY_BUFFER, n.buf); gl.bufferSubData(gl.ARRAY_BUFFER, o * 4, a);
}
function child(n, k) { let c = n.nodes.get(k); if (c) return c; const K = grow(n), w = K.w[k]; c = new Node(w, K.as[k], mixSeed(n.seed, k + 1), n.depth + 1); tie(c, n, k); return c; }
function tie(c, n, k) { const K = grow(n); c.parent = n; c.ci = k; c.R = K.R[k]; c.s = K.s[k]; c.p = K.t[k]; n.nodes.set(k, c); }
let used = null;
function above(n) { // outward has no end either: find a word that holds this one
  if (n.parent) return n.parent;
  if (n.scene) { const hd = world.holder[n.type]; if (!hd) return null; const [w, hk] = Array.isArray(hd) ? hd : [hd, resolve(hd)], p = new Node(w, hk, mixSeed(n.seed, 100), n.depth - 1), K = grow(p); if (K.inner == null) { free(p); return null; } tie(n, p, K.inner); p.t = 1; return p; }
  if (!used) { used = new Map(); for (const k of world.words) for (const q of def(k).list) { if (q.w === k) continue; const a = used.get(q.w); a ? a.includes(k) || a.push(k) : used.set(q.w, [k]); } }
  const w = n.word, rnd = rng(mixSeed(n.seed, 77)), opts = (used.get(w) || []).slice().map(o => [o, (d => d.kind === 'idea' ? -1e9 : d.size > 0 ? Math.log10(d.size) : -50)(def(o)) + rnd()]).sort((a, b) => b[1] - a[1]).map(a => a[0]);   // outward goes to the bigger things first, the ideas last
  for (const o of opts) for (let a = 0; a < 6; a++) { const p = new Node(o, o, mixSeed(n.seed, 100 + a), n.depth - 1), K = grow(p); let k = -1, b = -9; K.w.forEach((x, i) => { if (x === w && K.s[i] > 0 && K.R[i][8] + K.R[i][0] * .5 > b) { b = K.R[i][8] + K.R[i][0] * .5; k = i; } }); if (k < 0) { free(p); continue; } n.key = K.as[k] || n.key; tie(n, p, k); p.t = 1; return p; }
  return null;
}
function tidy() { const keep = new Set(); for (let n = anchor; n; n = n.parent) keep.add(n); for (const n of made) if (frame - n.seen > 150 && !keep.has(n) && n !== nearest) { free(n); n.t = 0; for (const [k, c] of n.nodes) if (!keep.has(c)) n.nodes.delete(k); } }

/* ---------- drawing ---------- */
const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const o = gl.createShader(t); gl.shaderSource(o, '#version 300 es\nprecision highp float;\n' + s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(o)); gl.attachShader(p, o); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const n = gl.getActiveUniform(p, i).name; u[n] = gl.getUniformLocation(p, n); } return {p, u}; };
const SKY = `uniform vec3 uBg,uUp;uniform float uSky,uNight;uniform vec3 uFog;
${world.skyGLSL || 'vec3 sky(float h){return vec3(.1,.15,.4);}'}
vec3 back(vec3 d){return mix(uBg,sky(dot(normalize(d),uUp)),uSky);}
vec3 far(vec3 c,vec3 v){float f=max(uFog.z,smoothstep(uFog.x,uFog.y,log(length(v))));return mix(c,back(v),f);}`;
const FINE = `uniform sampler2D uA;uniform highp usampler2D uStr;uniform float uRow,uUnit;
vec4 st(int x,float key){return vec4(texelFetch(uStr,ivec2(x,int(key)),0));}
float hsh(float x){return fract(sin(x*12.9898)*43758.5453);}
float szOf(float key,float dflt){float b=st(62,key).r;return b<.5?dflt:pow(10.,b/8.-20.);}
float fine(vec3 p,vec3 n,float key,float unit){ // print at every scale on a surface: rows of what it is made of. Each word keeps its own patch, and the finer print inside it is that word's parts, whole words only; it goes down a level only once the rows are smaller than the parts really are
  vec3 an=abs(n);vec2 u=an.y>max(an.x,an.z)?p.xz*vec2(1.,-1.):an.x>an.z?vec2(p.z*sign(-n.x),p.y):vec2(p.x*sign(n.z),p.y);
  float px=max(length(fwidth(u)),1e-12),ink=0.,rowH=uRow,k0=key,S=szOf(key,unit*8.),x0=0.,x1=0.,y0=0.;bool open=true;
  for(int k=0;k<12;k++){float pr=rowH/px;if(pr<2.4)break;
    float cw=rowH*.656,row=floor((u.y-y0)/rowH),fy=fract((u.y-y0)/rowH),L=max(st(63,k0).r,1.);
    float sh=floor(hsh(row+k0*7.31)*L);sh-=st(int(sh),k0).a;
    float xi=(u.x-x0)/cw,i=floor(xi),fx=fract(xi);vec4 t=st(int(mod(i+sh,L)),k0);
    bool fits=t.r<26.&&(open||(i>=0.&&i+t.b<=floor((x1-x0)/cw+.001)));
    if(pr<64.&&fits){float vis=smoothstep(2.4,5.,pr)*(1.-smoothstep(30.,64.,pr));vec2 l=vec2((fx-.5)*.82,(fy-.5)*1.25);vec2 cuv=(vec2(mod(t.r,8.),floor(t.r/8.))+vec2(l.x,-l.y)/1.25+.5)/vec2(8.,4.);
      float lu=px*1.25/rowH,d=(textureLod(uA,cuv,max(0.,log2(80.*px/rowH))).r-.5)*.4+.012;ink=max(ink,clamp(d/(lu*.8)+.5,0.,1.)*vis);}
    if(fits){float Sg=szOf(t.g,S/6.);if(rowH*.25*unit<Sg*.7&&t.g!=k0){k0=t.g;S=Sg;float a=x0+(i-t.a)*cw;x0=a;x1=a+(t.a+t.b)*cw;y0+=row*rowH;open=false;}}
    rowH*=.25;}
  return ink;}`;
const VIEW = `uniform mat3 uV;uniform vec3 uT;uniform vec4 uP;out vec3 v;vec4 put(vec3 p){v=uV*p+uT;return vec4(v.x*uP.x,v.y*uP.y,v.z*uP.z+uP.w,-v.z);}`;
const pSky = prog(`layout(location=0) in vec2 a;out vec2 q;void main(){q=a*1.6;gl_Position=vec4(a*1.6,.9999,1.);}`, `in vec2 q;out vec4 o;uniform vec4 uP;${SKY}void main(){o=vec4(back(vec3(q/uP.xy,-1.)),1.);}`);
const pGlyph = prog(`layout(location=0) in vec2 a;layout(location=1) in vec3 aP;layout(location=2) in vec3 aR;layout(location=3) in vec3 aU;layout(location=4) in float aG;layout(location=5) in float aK;
uniform vec3 uCam;uniform float uBack;out vec2 q;out vec2 uv;flat out float gk;${VIEW}void main(){q=a;gk=aK;vec2 c=vec2(mod(aG,8.),floor(aG/8.));uv=(c+vec2(a.x,-a.y)/1.25+.5)/vec2(8.,4.);
if(dot(aU,aU)<1e-30||uBack<.5&&dot(normalize(cross(aR,aU)),normalize(uCam-aP))<.07){gl_Position=vec4(2.,2.,2.,1.);v=vec3(0.);return;}gl_Position=put(aP+aR*a.x+aU*a.y);}`,
`in vec2 q,uv;in vec3 v;flat in float gk;out vec4 o;uniform float uThin;${SKY}${FINE}void main(){float d=(texture(uA,uv).r-.5)*.4-uThin;vec2 f=fwidth(q);float w=max(length(f)*.75,1e-5);float a=clamp(d/w+.5,0.,1.);a=min(1.,a*(1.+.8*smoothstep(.05,.3,w)));if(a<.03)discard;o=vec4(far(vec3(1.)-fine(vec3(q,0.),vec3(0.,0.,1.),gk,szOf(gk,1.))*.4,v),a);}`);
const pTube = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;uniform float uX;out vec3 nn;out vec3 ap;${VIEW}void main(){nn=n;ap=a+vec3(uX,0.,0.);gl_Position=put(ap);}`,
`in vec3 nn,v,ap;out vec4 o;uniform vec3 uC;uniform float uMix,uAlpha,uShine,uFlow,uGrain,uGrit,uKey;${SKY}${FINE}void main(){vec3 n=normalize(nn),lt=normalize(vec3(.25,.5,.83));float l=.66+.34*max(0.,dot(n,lt));
vec3 c=uC*l;if(uFlow>0.){float r=sin(ap.x*38.+ap.y*55.-uFlow*2.6)*sin(ap.y*29.-ap.x*17.+uFlow*1.9);c*=1.+.22*r;}
if(uGrain>0.)c*=.84+.16*sin(ap.x*70.+ap.y*9.+sin(ap.y*31.+ap.x*7.)*2.6);if(uGrit>0.){vec3 g=floor(ap*900.);c*=.82+.32*fract(sin(dot(g,vec3(12.9898,78.233,37.719)))*43758.5);}
if(uShine>0.){vec3 h=normalize(lt+vec3(0.,0.,1.));c+=uShine*.55*pow(max(0.,dot(n,h)),28.)+uShine*.12*pow(1.-abs(n.z),3.);}
if(uAlpha>.99)c=mix(c,vec3(1.),fine(ap,n,uKey,uUnit)*.7);
o=vec4(far(mix(vec3(1.),c,uMix),v),mix(1.,uAlpha,uMix));}`);
const pSolid = prog(`layout(location=0) in vec3 a;layout(location=1) in vec3 n;layout(location=2) in vec3 c;layout(location=3) in float k;out vec3 cc,sp,sn;flat out float sk;${VIEW}void main(){cc=c*(.6+.4*max(0.,dot(n,normalize(vec3(.5,.55,.67)))));sp=a;sn=n;sk=k;gl_Position=put(a);}`, `in vec3 cc,v,sp,sn;flat in float sk;out vec4 o;uniform float uMix;${SKY}${FINE}void main(){vec3 c=mix(cc,vec3(1.),fine(sp,normalize(sn),sk,uUnit)*.7);o=vec4(far(mix(vec3(1.),c,uMix),v),1.);}`);
const quadBuf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quadBuf); { const h = .625; gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-h, -h, h, -h, -h, h, h, h]), gl.STATIC_DRAW); }
const skyVao = gl.createVertexArray(); gl.bindVertexArray(skyVao); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
{ // letter atlas: distance from each pixel to the edge of the stroke
  const c = 80, Wd = c * 8, Ht = c * 4, px = new Uint8Array(Wd * Ht); for (let g = 0; g < 26; g++) for (let y = 0; y < c; y++) for (let x = 0; x < c; x++) { const p = [((x + .5) / c - .5) * 1.25, -((y + .5) / c - .5) * 1.25, 0]; let d = 9; for (const s of L[g]) for (let j = 1; j < s.length; j++) d = min(d, segDist(p, s[j - 1], s[j])); px[((g >> 3) * c + y) * Wd + (g & 7) * c + x] = clamp(((R0 - d) / .4 + .5) * 255, 0, 255); }
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture()); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, Wd, Ht, 0, gl.RED, gl.UNSIGNED_BYTE, px); gl.generateMipmap(gl.TEXTURE_2D); for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_MAX_LEVEL, 3], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, b); }
// what each entry is made of, spelled out, for the print at every scale: one row per entry, letters in R, the entry each letter belongs to in G, the length at the end
const unitOf = k => { const d = def(k); return d.size > 0 ? d.size : d.kind === 'stuff' ? 1e-6 : 1; };
// what each entry is made of, spelled out for the print at every scale: one row per entry, handed out as entries are drawn (any word in the dictionary can get one).
// x 0-61: letter, the row of the entry that letter belongs to, letters left in its word, letters before it; x 62: real size as a code; x 63: length
const SW = 64, SH = 4096, ROW = new Map(), ROWD = [], strTex = gl.createTexture(); let nextRow = 0, rowsFull = false, rowEpoch = 0, rowAt = 0;
gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, strTex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16UI, SW, SH, 0, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, null);
for (const [a, b] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST]]) gl.texParameteri(gl.TEXTURE_2D, a, b); gl.activeTexture(gl.TEXTURE0);
function rowOf(k, depth = 3) { // the row of an entry, filled in so the print can go `depth` levels below it
  if (!k) k = world.fallback; let r = ROW.get(k); if (r == null) { if (nextRow >= SH) { rowsFull = true; return ROW.get(world.fallback) || 0; } r = nextRow++; ROW.set(k, r); ROWD[r] = -1; }
  if (ROWD[r] >= depth) return r; ROWD[r] = depth;
  const d = def(k), px = new Uint16Array(SW * 4); let o = 0;
  const put = (c, g, rem = 0, off = 0) => { if (o < 62) { px.set([c, g, rem, off], o * 4); o++; } };
  for (const p of d.list) { const w = p.w.toUpperCase().replace(/[^A-Z]/g, ''); if (!w || o + w.length + 1 > 62) continue; const g = depth > 0 ? rowOf(p.k, depth - 1) : ROW.get(p.k) ?? r; [...w].forEach((ch, j) => put(ch.charCodeAt(0) - 65, g, w.length - j, j)); put(26, g); }
  if (!o) { const w = k.replace(/[^A-Z]/g, '').slice(0, 20); [...w].forEach((ch, j) => put(ch.charCodeAt(0) - 65, r, w.length - j, j)); put(26, r); }
  px[62 * 4] = sizeCode(k, d); px[63 * 4] = o;
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, strTex); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, r, SW, 1, gl.RGBA_INTEGER, gl.UNSIGNED_SHORT, px); gl.activeTexture(gl.TEXTURE0); return r;
}
const keyIx = k => rowOf(k || world.fallback, 2);   // two levels of fine print below each word drawn; the city's own entries have five
const sizeCode = (k, d) => { const z = d.size > 0 ? d.size : d.kind === 'stuff' ? 1e-6 : 0; return z ? Math.max(1, Math.min(255, Math.round((Math.log10(z) + 20) * 8))) : 0; };   // real size, as a code: 0 is not known
const seedRows = () => { for (const k of world.words.slice(0, 250)) rowOf(k, 5); };   // the city's own entries first, so a surface can name its entry in one byte
seedRows(); const coreRows = nextRow;
function freshRows() { // the table is full: keep the city's own entries where they are, hand every other row out again, and write every word drawn now with its new row
  rowsFull = false; if (frame - rowAt < 600) return; rowAt = frame; rowEpoch++;   // at most once every ten seconds or so; meanwhile new words print as the city
  for (const [k, r] of [...ROW]) if (r >= coreRows) ROW.delete(k); ROWD.length = coreRows; ROWD.fill(-1); nextRow = coreRows; seedRows();
  for (const e of drawn) rowsOf(e.n);
}
function rowsOf(n) { if (n.rowEp === rowEpoch) return; n.rowEp = rowEpoch; if (n.gdata && n.buf) { writeGlyphs(n); gl.bindBuffer(gl.ARRAY_BUFFER, n.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, n.gdata); } }   // a word drawn again after the table started over gets its rows again
for (const g of [pSolid, pTube, pGlyph]) { gl.useProgram(g.p); gl.uniform1i(gl.getUniformLocation(g.p, 'uStr'), 1); gl.uniform1i(gl.getUniformLocation(g.p, 'uA'), 0); }
const mesh = k => L.map(strokes => { // each letter as solid tubes, k times the usual thickness
  const V = [], N = 14, r = R0 * 1.035 * k, f = (A, B, q) => { const a = q * 2 * PI / N; return add(mul(A, cos(a)), mul(B, sin(a))); }, ball = o => { const g = (i, j) => { const a = i * PI / 7, b = j * 2 * PI / N; return [sin(a) * cos(b), sin(a) * sin(b), cos(a)]; }; for (let i = 0; i < 7; i++) for (let j = 0; j < N; j++) for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const e = g(i + p, j + q); V.push(...add(o, mul(e, r)), ...e); } };
  for (const s of strokes) { const tan_ = i => norm(sub(s[min(i + 1, s.length - 1)], s[max(i - 1, 0)])), B = [0, 0, 1]; for (let i = 1; i < s.length; i++) { const A0 = norm(cross(tan_(i - 1), B)), A1 = norm(cross(tan_(i), B)); for (let q = 0; q < N; q++) { const a = f(A0, B, q), b = f(A0, B, q + 1), c = f(A1, B, q + 1), d = f(A1, B, q); for (const [o, e] of [[s[i - 1], a], [s[i - 1], b], [s[i], c], [s[i - 1], a], [s[i], c], [s[i], d]]) V.push(...add(o, mul(e, r)), ...e); } } ball(s[0]); ball(s[s.length - 1]); }
  const vao = gl.createVertexArray(), b = gl.createBuffer(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(V), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 24, 0); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 24, 12); return {vao, n: V.length / 6}; });
const MESH = [mesh(1), mesh(.42)];

/* ---------- camera ---------- */
let ease = 1, slow = 0, cap = 2, W = 1, H = 1, dpr = 1, F = 1, tanV = .55, tanH = .3, anchor = null, p = [0, 0, 0], C = I3.slice(), focus = 10, nearest = null, drawn = [], bg = [0, 0, 0], skyW = 1, nightW = 0, up = [0, 1, 0];
function size() { dpr = min(devicePixelRatio || 1, cap); W = cv.width = max(1, round(cv.clientWidth * dpr)); H = cv.height = max(1, round(cv.clientHeight * dpr)); tanV = W < H ? .74 : .6; tanH = tanV * W / H; F = H / 2 / tanV; }
size(); addEventListener('resize', size);
const into = (c, q) => mul(tv(c.R, sub(q, c.p)), 1 / c.s), outof = (c, q) => add(mul(mv(c.R, q), c.s), c.p), boxD = (q, hw) => hypot(max(abs(q[0]) - hw, 0), max(abs(q[1]) - .5, 0), q[2]);
const isNear = (c, q) => c.scene ? SC[c.type].near(q) : boxD(q, halfW(c.word)) < 6, isFar = (c, q) => c.scene ? SC[c.type].far(q) : boxD(q, halfW(c.word)) > 26;
function rebase() { // follow the word being flown to, or the nearest one
  const lead = fly ? fly.g.n : nearest, path = new Set(); for (let n = lead; n; n = n.parent) path.add(n);
  for (let g = 0; g < 40; g++) {
    const known = path.has(anchor); let c = null;
    if (known) for (const n of anchor.nodes.values()) if (path.has(n) && n.kids && isNear(n, into(n, p))) c = n;
    if (c) { p = into(c, p); C = mm(tr(c.R), C); if (fly && fly.from) fly.from = into(c, fly.from); anchor = c; continue; }
    if (!known && lead && anchor.parent || isFar(anchor, p)) { const q = above(anchor); if (!q) return; c = anchor; p = outof(c, p); C = mm(c.R, C); if (fly && fly.from) fly.from = outof(c, fly.from); anchor = q; if (!c.t) c.t = 1; grow(q); continue; }
    return;
  }
}

/* ---------- what exists this frame ---------- */
function look(dt) {
  drawn = []; let births = 3, near = 1e30; const cd = dpr * ease, e0 = 50 * cd, e1 = 170 * cd;
  let top = anchor, tp = p, tC = C, U = 1, up3 = 0; if (!anchor.scene || len(p) > 34) { const a = above(anchor); if (a) above(a); }
  while (up3 < 3 && top.parent) { const c = top; if (c.scene && skyW > .995) break; tp = outof(c, tp); tC = mm(c.R, tC); U /= c.s; top = c.parent; up3++; if (!top.kids) grow(top); }
  const sH = 1 / hypot(1, tanH), sV = 1 / hypot(1, tanV), chain = new Set(), aimPath = new Set(); for (let n = anchor; n; n = n.parent) chain.add(n); if (aimAt) for (let n = aimAt.n; n; n = n.parent) aimPath.add(n);   // the word being zoomed into is always drawn, and so is the way to it
  const fade = c => { if (!chain.has(c)) c.t = max(0, c.t - 3 * dt); };
  const walk = (n, q, M, U, outer) => {
    const K = grow(n); n.seen = frame; if (rowEpoch) rowsOf(n); if (K.flow) flow(n, dt); drawn.push({n, p: q, C: M, U, outer}); const list = [];
    const bx = M[6], by = M[7], bz = M[8], rx = M[0], ry = M[1], rz = M[2], ux = M[3], uy = M[4], uz = M[5];
    for (let i = 0; i < K.w.length; i++) {
      const t = K.t[i], s = K.s[i]; if (!s) continue; const hw = K.hw[i], sc = K.w[i][0] === '@', rad = sc ? s * SC[typeOf(K.w[i])].r : s * (hw + .55), x = t[0] - q[0], y = t[1] - q[1], z = t[2] - q[2];
      const z1 = -(x * bx + y * by + z * bz), c = n.nodes.get(i); if (z1 < -rad) { if (c) fade(c); continue; }
      const cdv = sqrt(x * x + y * y + z * z), inView = (abs(x * rx + y * ry + z * rz) - z1 * tanH) * sH < rad && (abs(x * ux + y * uy + z * uz) - z1 * tanV) * sV < rad;
      if (!inView && !(c && chain.has(c)) && !(aimAt && aimAt.n === n && aimAt.k === i)) { if (c) fade(c); continue; }
      if (F * s / max(cdv - rad, 1e-12) < (sc ? .3 * cd : e0) && cdv - rad > 0) { if (cdv - rad < near / U) { near = (cdv - rad) * U; nearest = n; } if (c) fade(c); continue; }
      const R = K.R[i], lq = [-(R[0] * x + R[1] * y + R[2] * z) / s, -(R[3] * x + R[4] * y + R[5] * z) / s, -(R[6] * x + R[7] * y + R[8] * z) / s];
      const d = sc ? max(len(lq) - SC[typeOf(K.w[i])].r * .82, .5) : max(boxD(lq, hw), 1e-3); if (!sc && max(d, .02) * s * U < near) { near = max(d, .02) * s * U; nearest = n; }
      list.push([i, F / d, lq, sc]);
    }
    const isAim = i => aimAt && aimAt.n === n && aimAt.k === i, pri = i => { const c = n.nodes.get(i); return c && (chain.has(c) || aimPath.has(c)) || isAim(i) ? 1 : 0; }; list.sort((a, b) => pri(b[0]) - pri(a[0]) || b[1] - a[1]);   // the way in, and the word being zoomed into, before anything else
    for (const [i, px, lq, sc] of list) { const goal = sc ? 1 : sst(e0, e1, px); let c = n.nodes.get(i);
      if (goal <= 0) { if (c) { fade(c); if (c.style.hide) hideWord(n, i, false); } continue; } const must = isAim(i) || c && aimPath.has(c); if (drawn.length > 80 / ease && !must) { if (pri(i)) continue; break; }
      if (!c || !c.kids) { if (births <= 0 && !(c && chain.has(c)) && !must) continue; births--; c = child(n, i); grow(c); }
      c.t += clamp(goal - c.t, -3 * dt, 3 * dt); if (chain.has(c) && c !== anchor && goal > .9) c.t = max(c.t, goal); if (c.style.hide) hideWord(n, i, c.t > .35);
      if (c.t > .002) walk(c, lq, mm(tr(c.R), M), U * c.s, outer && !c.scene); }
    if (n.hidden && n.hidden.size) for (const i of n.hidden) { const c = n.nodes.get(i); if (!c || !c.kids || c.t <= .35) hideWord(n, i, false); }
  };
  let inScene = false; for (let n = anchor, i = 0; n && i < 4; n = n.parent, i++) if (n.scene) inScene = true;
  walk(top, tp, tC, U, inScene && !top.scene); focus = near < 1e29 ? near : focus;
  // the backdrop: sky while a scene is near, otherwise the colour of what surrounds you
  let want = 0, wn = nightW, q = p, M = C, n = anchor; for (let i = 0; i < 3 && n; i++) { if (n.scene) { up = tv(M, [0, 1, 0]); want = i === 0 ? SC[n.type].sky(q) : 1; wn = SC[n.type].night ? 1 : 0; break; } if (!n.parent) break; q = outof(n, q); M = mm(n.R, M); n = n.parent; }
  const k = 1 - exp(-dt * 2.2); skyW += clamp(want - skyW, -dt * 1.4, dt * 1.4); nightW += clamp(wn - nightW, -dt * .8, dt * .8);
  let s = anchor; for (let i = 0; i < 1 && s.parent && !s.parent.scene; i++) s = s.parent; const g = s.scene ? SC[s.type].bg : hueOf(s); for (let i = 0; i < 3; i++) bg[i] += (g[i] - bg[i]) * k;
}

function draw() {
  gl.viewport(0, 0, W, H); const nr = max(focus * .12, 1e-9), fr = focus * 6e4, P = [1 / tanH, 1 / tanV, -(fr + nr) / (fr - nr), -2 * fr * nr / (fr - nr)];
  gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
  const fx = Math.log(focus * 2500), fy = Math.log(focus * 3e4);
  const begin = g => { gl.useProgram(g.p); gl.uniform4f(g.u.uP, ...P); gl.uniform3f(g.u.uBg, ...bg); gl.uniform3f(g.u.uUp, ...up); gl.uniform1f(g.u.uSky, skyW); gl.uniform1f(g.u.uNight, nightW); };
  const place = (g, e) => { const c = e.C, U = e.U, T = tv(c, e.p); gl.uniformMatrix3fv(g.u.uV, false, [c[0] * U, c[3] * U, c[6] * U, c[1] * U, c[4] * U, c[7] * U, c[2] * U, c[5] * U, c[8] * U]); gl.uniform3f(g.u.uT, -T[0] * U, -T[1] * U, -T[2] * U); gl.uniform3f(g.u.uFog, fx, fy, e.outer ? skyW : 0); };
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.depthMask(false); begin(pSky); gl.bindVertexArray(skyVao); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);
  begin(pSolid); for (const e of drawn) if (e.n.svao) { place(pSolid, e); gl.uniform1f(pSolid.u.uMix, e.n.scene ? 1 : e.n.t); gl.uniform1f(pSolid.u.uRow, e.n.scene ? (SC[e.n.type].row || .12) : .011); gl.uniform1f(pSolid.u.uUnit, e.n.scene ? 1 : unitOf(e.n.key)); gl.bindVertexArray(e.n.svao); gl.drawArrays(gl.TRIANGLES, 0, e.n.sn); }
  const tubes = clear => { begin(pTube); for (const e of drawn) { const st = e.n.style; if (e.n.scene || st.noTube || !!st.alpha !== clear) continue; place(pTube, e); const w = e.n.word; gl.uniform3f(pTube.u.uC, ...hueOf(e.n)); gl.uniform1f(pTube.u.uMix, e.n.t); gl.uniform1f(pTube.u.uAlpha, st.alpha || 1); gl.uniform1f(pTube.u.uShine, st.shine || 0); gl.uniform1f(pTube.u.uFlow, st.flow && !still ? time : 0); gl.uniform1f(pTube.u.uGrain, st.grain || 0); gl.uniform1f(pTube.u.uGrit, st.grit || 0); gl.uniform1f(pTube.u.uKey, keyIx(e.n.key)); gl.uniform1f(pTube.u.uRow, .011); gl.uniform1f(pTube.u.uUnit, unitOf(e.n.key));
    const set = MESH[st.rad || 0]; for (let i = 0; i < w.length; i++) { const m = set[w.charCodeAt(i) - 65]; gl.uniform1f(pTube.u.uX, letterX(w, i)); gl.bindVertexArray(m.vao); gl.drawArrays(gl.TRIANGLES, 0, m.n); } } };
  tubes(false);
  gl.enable(gl.SAMPLE_ALPHA_TO_COVERAGE); begin(pGlyph); for (const e of drawn) { place(pGlyph, e); gl.uniform3f(pGlyph.u.uCam, ...e.p); gl.uniform1f(pGlyph.u.uBack, e.n.style.back ? 1 : 0); gl.uniform1f(pGlyph.u.uThin, e.n.style.thin || 0); gl.uniform1f(pGlyph.u.uRow, .052); gl.bindVertexArray(e.n.vao); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, e.n.count); }
  gl.disable(gl.SAMPLE_ALPHA_TO_COVERAGE); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); tubes(true); gl.depthMask(true); gl.disable(gl.BLEND);
  gl.bindVertexArray(null);
}

/* ---------- pointing at words ---------- */
const ray = (x, y) => norm([(x / cv.clientWidth * 2 - 1) * tanH, (1 - y / cv.clientHeight * 2) * tanV, -1]), mid = () => [cv.clientWidth / 2, cv.clientHeight / 2];
function onStroke(w, a, b, r) { for (let i = 0; i < w.length; i++) { const dx = a - letterX(w, i); if (abs(dx) > .5) continue; for (const st of strokesOf(w, i)) for (let j = 1; j < st.length; j++) if (segDist([dx, b, 0], st[j - 1], st[j]) < r) return true; } return false; }
function onLetter(h) { // the nearest point of the word's own letters to where the finger meets its plane, as a step from the eye
  const K = grow(h.n), w = K.w[h.k], s = K.s[h.k], R = K.R[h.k], t = K.t[h.k]; let best = null, bd = 1e30;
  for (let i = 0; i < w.length; i++) { const ox = letterX(w, i); for (const st of strokesOf(w, i)) for (let j = 1; j < st.length; j++) { const A = st[j - 1], B = st[j], D = sub(B, A), q = [h.a - ox, h.b, 0], tt = clamp(dot(sub(q, A), D) / max(dot(D, D), 1e-12), 0, 1), c = add(A, mul(D, tt)), dd = hypot(c[0] - q[0], c[1] - q[1]); if (dd < bd) { bd = dd; best = [c[0] + ox, c[1]]; } } }
  if (!best) return null; const N = col(R, 2), dp = max(dot(sub(h.e.p, t), N) / s, R0 * 2), P = add(t, mul(add(add(mul(col(R, 0), best[0]), mul(col(R, 1), best[1])), mul(N, dp)), s)), v = sub(P, h.e.p); return mul(mv(C, tv(h.e.C, v)), h.e.U);   // kept in front of the letter, never inside its stroke
}
function pick(x, y, minPx, pad = 0, maxPx = 1e30) {
  const r = ray(x, y); let best = null;
  for (const e of drawn) { const K = e.n.kids, d = mv(e.C, r); if (!K) continue; for (let i = 0; i < K.w.length; i++) { if (K.w[i][0] === '@' || !K.s[i]) continue; const R = K.R[i], dn = R[6] * d[0] + R[7] * d[1] + R[8] * d[2]; if (dn > -.02) continue; const t = K.t[i], v = [t[0] - e.p[0], t[1] - e.p[1], t[2] - e.p[2]], u = (R[6] * v[0] + R[7] * v[1] + R[8] * v[2]) / dn; if (u <= 0 || best && u * e.U >= best.d) continue;
      const s = K.s[i], px = F * s / u / dpr; if (px < minPx || px > maxPx) continue; const h = [d[0] * u - v[0], d[1] * u - v[1], d[2] * u - v[2]], a = (R[0] * h[0] + R[1] * h[1] + R[2] * h[2]) / s, b = (R[3] * h[0] + R[4] * h[1] + R[5] * h[2]) / s, g = pad / px; if (abs(a) > K.hw[i] + .2 + g || abs(b) > .6 + g) continue; best = {n: e.n, k: i, d: u * e.U, px, a, b, e, dp: -u * dn / s}; } }
  if (best) best.gap = !onStroke(grow(best.n).w[best.k], best.a, best.b, R0 * 1.4);   // between the letters of the word, not on one
  return best;
}
function frameOf(n) { // a node's frame, measured from the anchor
  const path = new Set(); for (let a = anchor; a; a = a.parent) path.add(a);
  let R = I3, s = 1, t = [0, 0, 0]; while (n && !path.has(n)) { if (!n.parent) return null; t = add(mul(mv(n.R, t), n.s), n.p); R = mm(n.R, R); s *= n.s; n = n.parent; } if (!n) return null;
  const dn = []; for (let a = anchor; a !== n; a = a.parent) dn.push(a); while (dn.length) { const c = dn.pop(); t = mul(tv(c.R, sub(t, c.p)), 1 / c.s); R = mm(tr(c.R), R); s /= c.s; } return {R, s, t};
}
function poseOf(g) { // where to stand to read something
  const f = frameOf(g.n); if (!f) return null; let R, q; const s = f.s, inS = (o, M) => { R = mm(f.R, M); q = add(mul(mv(f.R, o), s), f.t); };
  if (g.thing) { const v = SC[g.n.type].thing(g.thing, tanH, grow(g.n)); if (!v) return null; inS(v.p, v.R); return {p: q, R, fit: v.fit * s}; }
  if (g.k == null) { const v = SC[g.n.type].pose(tanH, tanV); inS(v.p, v.R); return {p: q, R, fit: 20 * s}; }
  const K = grow(g.n), w = K.w[g.k]; if (w[0] === '@') { const v = SC[typeOf(w)].pose(tanH, tanV), M = K.R[g.k]; inS(add(K.t[g.k], mul(mv(M, v.p), K.s[g.k])), mm(M, v.R)); return {p: q, R, fit: 20 * s * K.s[g.k]}; }
  const full = max(K.hw[g.k] * 1.12 / tanH, 1 / tanV), d = (g.a == null ? full : min(full, F / dpr / 270)) * (K.s[g.k] || 1e-9); inS(add(add(K.t[g.k], mul(col(K.R[g.k], 0), (g.a || 0) * K.s[g.k])), mul(col(K.R[g.k], 2), d)), K.R[g.k]); return {p: q, R, fit: d * s};
}
function closest(x, y, minDepth = -1e9, maxPx = 150) { // nothing under the finger: the word nearest to it on screen
  let best = null, bd = 1e30; const [fx, fy] = mid(), g = F / dpr;
  for (const e of drawn) { const K = e.n.kids; if (!K || e.n.depth < minDepth) continue; for (let i = 0; i < K.w.length; i++) { if (!K.s[i]) continue; const v = sub(K.t[i], e.p), R = K.R[i]; if (K.w[i][0] !== '@' && R[6] * v[0] + R[7] * v[1] + R[8] * v[2] >= 0) continue; const q = tv(e.C, v), z = -q[2]; if (z <= 0 || g * K.s[i] / z < 2 || g * K.s[i] / z > maxPx) continue; const d = hypot(fx + q[0] / z * g - x, fy - q[1] / z * g - y) + 60 * max(0, Math.log2(z * e.U / max(focus, 1e-12)) - 3); if (d < bd) { bd = d; best = {n: e.n, k: i, px: g * K.s[i] / z, to: mul(mv(C, q), e.U)}; } } }
  return best;
}
function deeper(h, x, y) { // the word under a finger fills the view: the word inside it nearest the finger, and inside that, down to one that still looks small
  let out = null; const g = F / dpr;
  for (let lv = 0; lv < 6 && h && h.px > 150; lv++) { const c = h.n.nodes.get(h.k), e = c && c.kids && drawn.find(q => q.n === c); if (!e) break; const K = c.kids; let best = null, bd = 1e30;
    for (let i = 0; i < K.w.length; i++) { if (!K.s[i] || K.w[i][0] === '@') continue; const v = sub(K.t[i], e.p), R = K.R[i]; if (R[6] * v[0] + R[7] * v[1] + R[8] * v[2] >= 0) continue; const q = tv(e.C, v), z = -q[2]; if (z <= 0) continue; const px = g * K.s[i] / z; if (px < 1.5) continue;
      const d = hypot(cv.clientWidth / 2 + q[0] / z * g - x, cv.clientHeight / 2 - q[1] / z * g - y); if (d < bd) { bd = d; best = {n: c, k: i, px, to: mul(mv(C, q), e.U)}; } }
    if (!best) break; out = h = best; }
  return out;
}
function aim(x, y) { // level words, from WORD PICTURE: the word under a finger, then the word inside it, down to the smallest that can be seen
  const e = drawn.find(q => q.n === anchor); if (!e || anchor.scene) return null; let n = anchor, out = null; const d = mv(e.C, ray(x, y)); if (d[2] >= -1e-6 || e.p[2] <= 0) return null; let q = add(e.p, mul(d, -e.p[2] / d[2])), z = e.p[2];
  for (let g = 0; g < 6; g++) { const K = grow(n); let b = -1, bd = 1e30; for (let i = 0; i < K.w.length; i++) { if (!K.s[i] || K.R[i][8] < .9) continue; const t = K.t[i], s = K.s[i], sc = K.w[i][0] === '@', dx = max(abs(q[0] - t[0]) - (sc ? .12 : K.hw[i] * s), 0), dy = max(abs(q[1] - t[1]) - (sc ? .2 : .5 * s), 0), v = dx * dx + dy * dy + 1e-7 * ((q[0] - t[0]) ** 2 + (q[1] - t[1]) ** 2); if (v < bd) { bd = v; b = i; } } if (b < 0) return out;
    const t = K.t[b], s = K.s[b], hw = K.hw[b] * s, on = [clamp(q[0], t[0] - hw * .85, t[0] + hw * .85), clamp(q[1], t[1] - s * .4, t[1] + s * .4), t[2]], f = frameOf(n); if (!f) return out; if (K.w[b][0] === '@') return add(mul(mv(f.R, t), f.s), f.t); out = add(mul(mv(f.R, on), f.s), f.t); if (F * s / max(z, 1e-12) / dpr < 45) return out; q = mul(sub(q, t), 1 / s); q[2] = 0; z = (z - t[2]) / s; if (z <= 0) return out; n = child(n, b); }
  return out;
}

/* ---------- moving ---------- */
let tiltStep = () => {}, aimAt = null, drift = !still && world.drift !== false, fly = null, idle = 0, rest = 0, recent = [], seenW = new Map(), wander = 0, dive = false, held = false, back = null, home = null;
let tour = world.tour && world.tour.length ? world.tour.map(l => l.slice()) : null, leg = 0, legAt = 0, legDone = false, legEnd = null, held_ = null;   // held_: the word a leg rests on, named in the caption   // the opening tour
const goTo = g => { back = null; const from = fly && poseOf(fly.g); fly = {g, w: 0, from: from ? from.p : null}; };
function tourPick(n, K) { // the tour's next word inside n, if it is there
  if (!tour || !drift || legDone || leg >= tour.length) return null; const L = tour[leg]; if (legAt >= L.length) return null;
  let [of, w] = L[legAt].includes(':') ? L[legAt].split(':') : [null, L[legAt]]; if (!n.scene) of = null;
  const f = n.scene ? null : frameOf(n), q = n.scene ? p : f && mul(tv(f.R, sub(p, f.t)), 1 / f.s), fwd = n.scene ? mul(col(C, 2), -1) : null; let best = -1, bs = -1e9;
  const N = n.scene ? K.w.length : K.main; for (let i = 0; i < N; i++) { if (!K.s[i] || (K.w[i] !== w && K.as[i] !== w) || (of && K.of[i] !== of)) continue;
    let sc; if (n.scene) { const d = sub(K.t[i], q); sc = dot(norm(d), fwd) * 4 - len(d) * .15 + (K.drift.includes(i) ? 1 : 0); } else { if (K.R[i][8] < .35) continue; const t = K.t[i]; sc = -hypot(t[0] - q[0], t[1] - q[1]) + K.s[i] * 3 + K.R[i][8] * 2; }
    if (sc > bs) { bs = sc; best = i; } }
  if (best < 0) { if (!n.scene && legAt > 0) legDone = true; return null; } legAt++; if (legAt >= L.length) legDone = true; return best;
}
function choose(n) { // the next word to fall into
  const K = grow(n);
  { const t = tourPick(n, K); if (t != null) return t; }
  if (n.scene) { const S = SC[n.type]; if (frame < 300 && S.first) { const f = S.first(K); if (f != null) return f; } const c = K.drift.filter(i => !recent.includes(K.w[i])), a = c.length ? c : K.drift; return a[Math.random() * a.length | 0]; }
  if (K.inner != null && (dive || wander > 14 || Math.random() < .2)) { dive = false; return K.inner; }   // the city inside the smallest things: now and then, not every time
  const f = frameOf(n), q = mul(tv(f.R, sub(p, f.t)), 1 / f.s), Cn = mm(tr(f.R), C); let best = -1, bs = -1e9; const d = def(n.key);
  for (let i = 0; i < K.main; i++) { const w = K.w[i], R = K.R[i], t = K.t[i]; if (!K.s[i] || w === n.word || R[8] < .9 || w.length < 2) continue;
    let s = Math.random() * 1.6 - hypot(t[0] - q[0], t[1] - q[1]) * .9 - 7 * (1 - dot(col(R, 0), col(Cn, 0))); if (recent.includes(w)) s -= 1.2; s -= .7 * min(4, seenW.get(w) || 0);   // somewhere new, as long as there is somewhere new
    if (!d.parts) s += ((world.home(n.key) ?? 9) - (world.home(K.as[i] || resolve(w)) ?? 9)) * (wander > 14 ? 1.3 : .2); else if (world.build && world.build(K.as[i] || resolve(w))) s += 1.1;   // drift seeks out the substances with builds of their own
    if (s > bs) { bs = s; best = i; } }
  return best < 0 ? 0 : best;
}
function advance(g) { const n = child(g.n, g.k); grow(n);
  if (tour && legDone && leg < tour.length) { legEnd = n; held_ = g; fly = null; rest = 0; idle = -3.2; return; }   // the end of a leg: rest on it
  if (n.scene) { recent = []; wander = 0; } else { recent.push(n.word); if (recent.length > 7) recent.shift(); seenW.set(n.word, (seenW.get(n.word) || 0) + 1); wander++; } goTo({n, k: choose(n)}); }
function move(dt) {
  if (!fly) { idle += dt; if (!held && !drift && idle > .12) settle(dt); if (drift && !held && tour && legDone && idle > 0) { nextLeg(); return; } if (drift && !held && idle > (frame < 90 ? 1.2 : 1.6)) { const h = anchor.scene && len(p) < 60 ? null : pick(...mid(), 26, 20); goTo(h ? {n: h.n, k: h.k} : {n: anchor, k: choose(anchor)}); } return; }
  idle = 0; if (rest > 0) { rest -= dt; return; } const g = poseOf(fly.g); if (!g) { fly = null; return; }
  fly.w = min(1, fly.w + dt / 1.6); const e = sst(0, 1, fly.w), P = fly.from ? add(mul(fly.from, 1 - e), mul(g.p, e)) : g.p;
  const v = sub(P, p), l = len(v), fast = fly.user ? 1.5 : .75, step = min(l * (1 - exp(-fast * (fly.from ? 1 : .1 + .9 * e) * dt)), focus * (exp(2.4 * dt) - 1) * (fly.user ? 1.6 : 1) + g.fit * .02 * dt);
  if (l > 0) p = add(p, mul(v, step / l)); C = toward(C, g.R, 1 - exp(-dt * (fly.user ? 2 : 1.3)));
  const left = len(sub(g.p, p)) / g.fit;
  if (left < (drift && !fly.stay ? .07 : .02) && fly.w >= .6) { if (drift && !fly.stay && fly.g.k != null) { advance(fly.g); if (fly) { fly.from = null; rest = 1.5; } } else { fly = null; idle = -2; } }
}
const center = () => pick(...mid(), 0);
function wider(g) { // the thing that this thing is part of
  if (g.thing) return {n: g.n, k: null};
  if (g.n.scene && g.k != null) { const of = grow(g.n).of[g.k]; return world.things.includes(of) ? {n: g.n, thing: of} : {n: g.n, k: null}; }
  let n = g.n; if (n.scene) n = above(n); const q = n && above(n); if (n && !n.kids) grow(n); return q ? {n: q, k: n.ci} : null;
}
const sceneName = n => SC[n.type].name;
const nameOf = g => g.thing || (g.k == null ? sceneName(g.n) : (w => w[0] === '@' ? SC[typeOf(w)].name : w)(grow(g.n).w[g.k]));
function outward(g = trail[0] && trail[0].g) { // the first wider view that is really further back than here
  for (let i = 0; g && i < 40; i++) { const q = poseOf(g); if (q && dot(sub(q.p, p), col(q.R, 2)) > q.fit * .15) return g; g = wider(g); } return g;
}
function zoom(f, x, y) {
  if (f > 1) { // backing out retraces the way in, and levels the view as it goes
    const g = back = outward(back || undefined), q = g && poseOf(g); if (!q) return; const v = sub(q.p, p), l = len(v), off = q.fit - dot(v, col(q.R, 2));
    const st = min(l, max(off, focus, q.fit * .004) * (f - 1) * 1.3); if (l > 0) p = add(p, mul(v, st / l)); C = toward(C, q.R, clamp(st / l * 1.4, 0, 1)); return;
  }
  back = null;
  if (level) { const t = aim(x, y); if (t) { p = add(p, mul(sub(t, p), 1 - f)); const fr = frameOf(anchor); if (fr) C = toward(C, fr.R, .2); return; } }   // level words: in without turning
  let h = pick(x, y, 0) || closest(x, y, anchor.depth, 1e9);   // nothing under the finger: the nearest word on screen, here or further in, never back out
  if (h && (h.px > 150 || (h.gap && h.px > 20))) { const g = deeper(h, x, y); if (g) h = g; else if ((h.gap || h.dp < R0 * 1.5) && h.e) { const v = onLetter(h); if (v && len(v) > h.d * .03) h = Object.assign({}, h, {to: v, slide: true}); } }   // a slide onto a letter that is already under the finger is done: go in   // surfaces are the way in: a word that fills the view leads to the nearest word written on it, and a finger between its letters is steered onto a letter, never past it to what is behind
  aimAt = h && (h.px > 60 || !h.n.nodes.get(h.k)) ? {n: h.n, k: h.k} : null;   // also make a word too small to see yet, so the way in is there when you reach it
  if (h) { const v = h.to || mul(mv(C, ray(x, y)), h.d), l = len(v), st = min(l * (1 - f), h.slide ? 1e30 : max(0, l - l * h.px / 320), anchor.scene ? 1e30 : 4 * (1 - f)); if (l > 0) p = add(p, mul(v, st / l)); }   // never closer than a word can be read whole (320 pixels tall) until the words inside it are there, and inside a word never a lurch through a gap to something far behind
  else p = add(p, mul(mv(C, ray(x, y)), max(focus, 1e-9) * .5 * (1 - f)));
  if (h) { const fr = frameOf(h.n); if (fr) { const N = mv(fr.R, col(h.n.kids.R[h.k], 2)), X = sub(col(C, 0), mul(N, dot(N, col(C, 0)))); if (len(X) > .3) { const x1 = norm(X); C = toward(C, cols(x1, cross(N, x1), N), clamp((1 - f) * .5, 0, .2)); } } }   // face it, without rolling
}
function settle(dt) { // hands off: come level with the word being read
  const t = trail[0] && trail[0].g; if (!t || t.k == null || t.thing || !t.n.kids || !t.n.kids.s[t.k]) return; const f = frameOf(t.n); if (!f) return;
  const h = center(), d = h ? h.d : focus, C1 = toward(C, mm(f.R, t.n.kids.R[t.k]), 1 - exp(-1.8 * dt)), Q = add(p, mul(col(C, 2), -d)); p = add(Q, mul(col(C1, 2), d)); C = C1;
}
function sceneOf() { let c = anchor; while (c && !c.scene) c = c.parent; return c; }
function nextLeg() { held_ = null; leg++; legAt = 0; legDone = false; idle = 0; if (leg >= tour.length) { tour = null; if (legEnd) { dive = true; goTo({n: legEnd, k: choose(legEnd)}); } return; } const c = sceneOf() || home; if (c === anchor && !fly) return; jump(c); }
function jump(c) { // back to a scene's own view, through a short fade, keeping the wheel as it is
  idle = -1; cv.style.opacity = 0; setTimeout(() => { for (let n = c; n.parent; n = n.parent) n.parent.nodes.set(n.ci, n); fly = null; rest = 0; anchor = c; c.t = 1; grow(c); const q = SC[c.type].pose(tanH, tanV); p = q.p; C = q.R; skyW = 1; nightW = SC[c.type].night ? 1 : 0; nearest = c; back = null; idle = .6; shown = ''; cv.style.opacity = 1; }, 260); }
function goHome() { // straight back to the start, with no rush of zooming
  const c = sceneOf() || home, land = () => { for (let n = c; n.parent; n = n.parent) n.parent.nodes.set(n.ci, n); fly = null; rest = 0; anchor = c; c.t = 1; grow(c); const q = SC[c.type].pose(tanH, tanV); p = q.p; C = q.R; skyW = 1; nightW = SC[c.type].night ? 1 : 0; nearest = c; back = null; idle = 0; shown = ''; cv.style.opacity = 1; };
  hands(); cv.style.opacity = 0; setTimeout(land, 260);
}
function remake() { // the same place, its words laid the other way: everything is made again, from the scene down
  let c = sceneOf(), q = null, M = null; if (c) { q = p; M = C; for (let a = anchor; a !== c; a = a.parent) { q = outof(a, q); M = mm(a.R, M); } } else c = home;
  for (const m of [...made]) { free(m); m.t = 0; m.nodes.clear(); } c.parent = null; c.ci = -1; grow(c); c.t = 1; home = anchor = nearest = c;
  fly = null; rest = 0; idle = 0; back = null; trail = []; shown = '';
  if (q) { p = q; C = ortho(M); const fl = SC[c.type].floor; if (fl != null && p[1] < fl) p[1] = fl; } else { const v = SC[c.type].pose(tanH, tanV); p = v.p; C = v.R; }
}
function orbit(dx, dy) { const h = center(), d = h ? h.d : max(focus, 1e-9) * 3, Q = add(p, mul(col(C, 2), -d)), a = 2.6 / min(cv.clientWidth, cv.clientHeight), yAx = anchor.scene ? [0, 1, 0] : col(C, 1), M = mm(turn(yAx, -dx * a), turn(col(C, 0), -dy * a)), q = add(Q, mv(M, sub(p, Q)));
  if (h) { const f = frameOf(h.n), nn = mv(f.R, col(h.n.kids.R[h.k], 2)); if (dot(norm(sub(q, Q)), nn) < .22 && dot(norm(sub(p, Q)), nn) > dot(norm(sub(q, Q)), nn)) return; } const fl = anchor.scene && SC[anchor.type].floor; if (fl != null && fl !== false && q[1] < fl) return; p = q; C = ortho(mm(M, C)); }
function pan(dx, dy) { const h = center(), d = (h ? h.d : max(focus, 1e-9) * 3) / F * dpr; p = add(p, add(mul(col(C, 0), -dx * d), mul(col(C, 1), dy * d))); const fl = anchor.scene && SC[anchor.type].floor; if (fl != null && fl !== false && p[1] < fl) p[1] = fl; }

/* ---------- hands ---------- */
const pts = new Map(); let moved = 0, downAt = 0;
const showDrift = () => $('drift').setAttribute('aria-pressed', drift), hands = () => { if (drift) { drift = false; showDrift(); } rest = 0; tour = null; held_ = null; }, take = () => { hands(); fly = null; idle = 0; };   // touching it takes the wheel
cv.addEventListener('pointerdown', e => { back = null; cv.setPointerCapture(e.pointerId); if (!pts.size) { moved = 0; downAt = e.timeStamp; } else moved = 99; pts.set(e.pointerId, [e.clientX, e.clientY]); held = true; });
cv.addEventListener('pointermove', e => { const a = pts.get(e.pointerId); if (!a) return; const n = [e.clientX, e.clientY], dx = n[0] - a[0], dy = n[1] - a[1];
  if (pts.size === 1) { moved += hypot(dx, dy); if (moved > 7) { take(); e.shiftKey || e.buttons === 2 ? pan(dx, dy) : anchor.scene && focus > .5 ? orbit(dx, dy) : pan(dx, dy); } }
  else if (pts.size === 2) { take(); const o = [...pts].find(q => q[0] !== e.pointerId)[1], d0 = hypot(a[0] - o[0], a[1] - o[1]), d1 = hypot(n[0] - o[0], n[1] - o[1]); if (d0 > 5 && d1 > 5) zoom(clamp(Math.pow(d0 / d1, 1.35), .5, 2), (n[0] + o[0]) / 2, (n[1] + o[1]) / 2); pan(dx / 2, dy / 2); }
  pts.set(e.pointerId, n); });
function tapAt(x, y) { const h = pick(x, y, 11, 6) || pick(x, y, 4, 10), c = (!h || h.px > 150) && closest(x, y); if (c || h) hands(); if (c) { goTo({n: c.n, k: c.k, a: 0}); fly.user = true; fly.from = null; } else if (h) { goTo({n: h.n, k: h.k, a: clamp(h.a, -h.n.kids.hw[h.k], h.n.kids.hw[h.k])}); fly.user = true; fly.from = null; } }
const lift = e => { if (!pts.delete(e.pointerId)) return; if (!pts.size) { held = false; idle = 0; if (e.type === 'pointerup' && moved <= 7 && e.timeStamp - downAt < 500) tapAt(e.clientX, e.clientY); } };
cv.addEventListener('pointerup', lift); cv.addEventListener('pointercancel', lift); cv.addEventListener('contextmenu', e => e.preventDefault());
cv.addEventListener('wheel', e => { e.preventDefault(); take(); zoom(exp(clamp(e.deltaY * (e.deltaMode ? 16 : 1) * (e.ctrlKey ? 4 : 1), -160, 160) * .0022), e.clientX, e.clientY); }, {passive: false});
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault());
cv.addEventListener('keydown', e => { const k = e.key, s = 40, [cx, cy] = mid(); if (k === '+' || k === '=') { take(); zoom(.8, cx, cy); } else if (k === '-') { take(); zoom(1.25, cx, cy); } else if (k === 'Enter') tapAt(cx, cy); else if (k === ' ') $('drift').click(); else if (k === 'Escape' || k === 'Backspace') $('out').click(); else if (k === 'Home') goHome(); else if (k === 'l' || k === 'L') $('level').click(); else if (/^Arrow/.test(k)) { take(); pan(k === 'ArrowLeft' ? s : k === 'ArrowRight' ? -s : 0, k === 'ArrowUp' ? s : k === 'ArrowDown' ? -s : 0); } else return; e.preventDefault(); });
{ // tilt the phone to look around: the view turns with the phone, about where you stand
  const tb = $('tilt'); let on = false, last = null, yaw = 0, pitch = 0;
  const show = () => { if (tb) { tb.setAttribute('aria-pressed', on); tb.textContent = on ? 'Tilt on' : 'Tilt off'; } };
  const feel = e => { if (e.alpha == null && e.beta == null) return; const a = e.alpha || 0, b = e.beta || 0; if (last && !held) { let da = a - last[0]; da -= Math.round(da / 360) * 360; yaw += clamp(da, -20, 20) * PI / 180; pitch += clamp(b - last[1], -20, 20) * PI / 180; } last = [a, b]; };
  tiltStep = () => { if (!on || (!yaw && !pitch)) return; if (fly) fly = null; C = ortho(mm(turn(anchor.scene ? [0, 1, 0] : col(C, 1), yaw), mm(turn(col(C, 0), pitch), C))); yaw = pitch = 0; };
  if (tb) { if (!('DeviceOrientationEvent' in window)) tb.style.display = 'none'; tb.onclick = async () => { if (!on && DeviceOrientationEvent.requestPermission) { try { if (await DeviceOrientationEvent.requestPermission() !== 'granted') return; } catch (_) { return; } } on = !on; last = null; on ? addEventListener('deviceorientation', feel) : removeEventListener('deviceorientation', feel); if (on) hands(); show(); }; show(); }
}
showDrift(); $('drift').onclick = () => { drift = !drift; rest = 0; if (drift) idle = 9; else fly = null; showDrift(); };
const visit = g => { hands(); goTo(g); fly.user = fly.stay = true; fly.from = null; };
$('out').onclick = () => { let g = outward(); if (fly && fly.stay && g && nameOf(g) === nameOf(fly.g)) g = wider(fly.g) || g; if (g) visit(g); };   // tap again before it lands to go another step
$('home').onclick = goHome;
const showLevel = () => $('level').setAttribute('aria-pressed', level); showLevel(); $('level').onclick = () => { level = !level; showLevel(); hands(); remake(); };

/* ---------- reading ---------- */
let trail = [], shown = '';
function read() {
  let h = fly && fly.g.k != null && fly.g.n.kids && fly.g.n.kids.w[fly.g.k][0] !== '@' ? fly.g : null; if (h && !fly.user) { const K = h.n; h = K.parent && !K.scene ? {n: K.parent, k: K.ci} : anchor.scene && focus > 1.5 ? null : h; if (h && h.n.kids && h.n.kids.w[h.k][0] === '@') h = null; }
  if (!fly) h = held_ || pick(...mid(), 60);
  trail = []; if (h && h.n.kids) { const word = h.n.kids.w[h.k]; trail.push({w: word, key: h.n.kids.as[h.k] || resolve(word), g: {n: h.n, k: h.k}}); let n = h.n;
    while (trail.length < 6) { if (n.scene) { const of = n.kids && n.kids.of[trail[trail.length - 1].g.k]; if (of && of !== trail[trail.length - 1].w && n.kids.at[of]) trail.push({w: of, g: {n, thing: of}}); trail.push({w: sceneName(n), g: {n, k: null}}); break; } trail.push({w: n.word, key: n.key, g: null}); if (!n.parent) break; const t = trail[trail.length - 1]; t.g = {n: n.parent, k: n.ci}; n = n.parent; if (!n.kids) { grow(n); n.seen = frame; } } }
  else { const c = sceneOf(); trail.push({w: c ? sceneName(c) : anchor.word, g: c ? {n: c, k: null} : {n: anchor, k: 0}}); }
  trail = trail.filter(t => t.g); const w = back || outward(), to = w ? 'Out to ' + nameOf(w).toLowerCase() : 'Out'; if ($('out').textContent !== to) $('out').textContent = to;
  const top = trail[0], key = trail.map(t => t.w).join('>'); if (key === shown) return; shown = key;
  const el = $('path'); el.textContent = ''; const box = document.createElement('span'); box.className = 'g'; el.append(box); [...trail].reverse().slice(-5).forEach((t, i) => { if (i) box.append(' > '); const b = document.createElement('button'); b.textContent = t.w.toLowerCase(); b.onclick = () => visit(t.g); box.append(b); });
  $('cap').textContent = world.tell(top.w, top.key || resolve(top.w), def(top.key || resolve(top.w)));
}

/* ---------- time ---------- */
function step(dt) { frame++; time += dt; tiltStep(); move(dt); rebase(); look(dt); if (rowsFull) freshRows(); if (frame % 10 === 1) read(); if (frame % 40 === 0) tidy(); if (world.onFrame) world.onFrame(here); }
const here = {}; Object.defineProperties(here, {depth: {get: () => anchor.depth - 1000}, build: {get: () => anchor.scene ? 'scene' : anchor.build}, kind: {get: () => anchor.scene ? 'place' : def(anchor.key).kind}, night: {get: () => nightW}, moving: {get: () => !!fly}, word: {get: () => anchor.word}});
home = anchor = new Node(world.start, null, 1227, 1000); grow(anchor); anchor.t = 1; nearest = anchor; { const s = SC[anchor.type].pose(tanH, tanV); p = s.p; C = s.R; }
let last = 0, stop = false;
function tick(t) { if (stop) return; const gap = t - last, dt = min(.05, gap / 1000 || .016); last = t; step(dt); draw();
  slow += ((gap > 24 && gap < 400 ? 1 : 0) - slow) * .03; if (slow > .6 && frame > 60) { slow = .2; if (ease < 1.9) ease += .3; else if (cap > 1.25) { cap = 1.25; size(); } }   // a slower phone gets fewer words at once
  requestAnimationFrame(tick); }
requestAnimationFrame(tick);
cv.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 300); });
const api = {step, draw, visit, goHome, zoom(f, x, y) { take(); zoom(f, x, y); }, tap: tapAt, halt() { stop = true; }, resume() { if (stop) { stop = false; requestAnimationFrame(tick); } },
  setLevel(v) { if (level !== v) $('level').click(); },
  refresh() { used = null; for (const k in D) delete D[k]; },   // a dictionary arrived: the next look outward reads it
  find(word) { for (const e of drawn) { const K = e.n.kids; if (!K) continue; const i = K.w.indexOf(word); if (i >= 0 && K.s[i]) return {n: e.n, k: i}; } return null; },
  state: () => ({rows: nextRow, lg: (() => { let l = 0; for (let n = anchor; n.parent; n = n.parent) l += Math.log10(n.s); return l + Math.log10(Math.max(focus, 1e-300)); })(), tour: tour ? leg : -1, level: anchor.depth - 1000, word: anchor.word, scene: anchor.type, night: nightW, build: anchor.build, focus, drawn: drawn.length, builds: [...new Set(drawn.map(e => e.n.build).filter(Boolean))], glyphs: drawn.reduce((a, e) => a + e.n.count, 0), made: made.size, skyW, out: $('out').textContent, fly: fly && fly.g.n.kids && fly.g.k != null ? fly.g.n.kids.w[fly.g.k] : null, trail: trail.map(t => t.w).join('<'), cap: $('cap').textContent, ease})};
return api;
};
})();
