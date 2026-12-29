/* Letters, small maths, and how words are wrapped along a tube: shared by the word engine
   and every piece that runs on it. Copied from sandbox/word-world/core.js; wrap() takes one
   optional last argument, o.gap, the space between words as a share of their height. Positions are lists of 3 numbers; 3x3 matrices are 9, column by column. */
(() => {
'use strict';
const hex = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16) / 255);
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

function measure(P) { const s = [0]; for (let i = 1; i < P.length; i++) s.push(s[i - 1] + len(sub(P[i], P[i - 1]))); return s; }
function at(P, S, s) { let i = 1; while (i < P.length - 1 && S[i] < s) i++; const t = (s - S[i - 1]) / (S[i] - S[i - 1] || 1), a = P[i - 1], b = P[i]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
function wrap(P, r, h, K, next, emit, blocked, o) {
  const S = measure(P), Len = S[S.length - 1], gap = h * (o && o.gap != null ? o.gap : .8), lift = h * R0 * 1.8, h0 = h;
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
      const bend = (s, e) => { const d = Math.min(.01, (e - s) / 4), t1 = norm(sub(at(P, S, s + d), at(P, S, s))), t2 = norm(sub(at(P, S, e), at(P, S, e - d))); return dot(t1, t2); };
      for (let q = 0; q < 3 && h > h0 * .45; q++) { const e0 = dir > 0 ? u : Len - u - l; if (bend(max(0, e0), min(Len, e0 + l)) > .8) break; h *= .72; l = 2 * halfW(w) * h; }   // round a tight bend a word gets smaller, so none of its letters sink into the tube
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

window.WW = {hex, R0, BOX, ADV, L, halfW, letterX, clamp, sst, dot, sub, add, mul, len, norm, cross, mv, tv, col, cols, mm, tr, I3, turn, ortho, toward, rng, mixSeed, measure, at, wrap, segDist};
})();
