// The course: the real sections of the Dipsea in order. Full is 7.5 miles at real length, with grades worked out
// from the elevations below. Short squeezes the same sections 5.5 to 1.
export const MILES = 7.5, FULL = false;
const LONG = { start: 620, steps1: 125, street: 60, steps2: 190, windy: 505, down: 1500, creek: 190, dynamite: 1100, hogs: 1400, rain: 1250, cardiac: 330, swoop: 950, ravine: 620, insult: 330, moors: 2000, finish: 900, beach: 170 };
// hl / hr: how the ground runs away to the left (south) and right (north). can: tree cover. turf: 0 leaf litter, 1 grass.
// steps: tread length in metres (0 = none). el: real elevation in feet at the start of the section, approximate.
export const SECTIONS = [
  { key: 'start', name: 'Throckmorton Avenue', note: 'The sea is coming up the street. Go.', len: 64, sl: .015, w: 3.1, can: .62, turf: .35, hl: .05, hr: .08, asph: 1, red: 1.1, bay: 1, fern: .5, house: 1, el: 85, mi: 0 },
  { key: 'steps1', name: 'The first stairs', note: 'Three flights, nearly 700 steps in all. Get above it.', len: 46, sl: .47, w: 1.15, can: .74, turf: .1, hl: .16, hr: .34, steps: .36, red: .8, bay: 1.6, fern: 2, house: 1.2, el: 115, mi: .3 },
  { key: 'street', name: 'Marion Avenue', note: 'A few strides of flat road between flights.', len: 20, sl: .05, w: 2.6, can: .5, turf: .2, hl: .1, hr: .25, asph: 1, red: .4, bay: 1.4, fern: 1, house: 1.5, el: 296, mi: .5 },
  { key: 'steps2', name: 'The upper stairs', note: 'The last steps are rock, and the steepest.', len: 58, sl: .5, w: 1.1, can: .7, turf: .1, hl: .2, hr: .36, steps: .36, red: .7, bay: 1.7, fern: 2, house: 1, el: 306, mi: .55 },
  { key: 'windy', name: 'Windy Gap', note: 'High and dry. It will not last.', len: 78, sl: .07, w: 2.7, can: .06, turf: .9, hl: -.14, hr: -.06, asph: 1, bay: .35, fern: .2, grass: .8, shrub: 1.3, house: .4, el: 605, mi: 1 },
  { key: 'down', name: 'Down to Muir Woods', note: 'The only way on is down, back toward the water.', len: 168, sl: -.17, w: 1.05, can: .55, turf: .35, hl: -.3, hr: .34, red: .35, fir: .8, bay: 1.7, fern: 1.5, grass: .35, shrub: .7, root: .9, rock: .3, el: 760, mi: 1.2 },
  { key: 'creek', name: 'Redwood Creek', note: 'The water is already in the trees.', len: 96, sl: 0, w: 1.15, can: .86, turf: .02, hl: .05, hr: .10, red: 2.5, bay: .5, fern: 2.4, root: .5, bridge: 48, el: 160, mi: 2.1 },
  { key: 'dynamite', name: 'Dynamite', note: 'Named for what it does to the legs. The water does not get tired.', len: 200, sl: .24, w: .95, can: .8, turf: .03, hl: -.36, hr: .5, red: 1.7, bay: .8, fern: 3.4, root: 1.3, rock: .2, logs: 1, el: 170, mi: 2.2 },
  { key: 'hogs', name: 'The Hogsback', note: 'Open ridge, sea on both sides now.', len: 205, sl: .12, w: 1.05, can: 0, turf: 1, hl: -.24, hr: -.12, fir: .12, grass: 3, shrub: .9, rock: .3, el: 640, mi: 2.9 },
  { key: 'rain', name: 'The Rainforest', note: 'The last trees above water.', len: 232, sl: .10, w: .95, can: .9, turf: 0, hl: -.4, hr: .46, red: 1.1, fir: 1.9, bay: 1, fern: 2.7, root: 1.7, rock: .3, logs: 1.4, el: 1000, mi: 3.6 },
  { key: 'cardiac', name: 'Cardiac Hill', note: 'The top of the course, and the last of the land.', len: 150, sl: .13, w: 1.25, can: 0, turf: 1, hl: -.13, hr: -.05, grass: 3, shrub: .25, rock: .2, el: 1220, mi: 4.2 },
  { key: 'swoop', name: 'The Swoop', note: 'It was a trail this morning.', len: 190, sl: -.21, w: .95, can: .16, turf: .85, hl: -.34, hr: .16, fir: .22, bay: .5, grass: 2.3, shrub: 1.6, root: .7, rock: .8, el: 1360, mi: 4.6 },
  { key: 'ravine', name: 'Steep Ravine', note: 'Stone steps, going down into the dark.', len: 214, sl: -.30, w: 1, can: .88, turf: 0, hl: -.42, hr: .6, steps: .62, stone: 1, red: 2, bay: 1.1, fern: 2.8, rock: 1.6, root: .7, el: 900, mi: 5.3 },
  { key: 'insult', name: 'Insult Hill', note: 'Your lamp is the only daylight left.', len: 104, sl: .22, w: 1.05, can: .35, turf: .8, hl: -.16, hr: .22, bay: .9, fir: .3, fern: .7, grass: 2, shrub: 1.3, bridge: 8, el: 480, mi: 6 },
  { key: 'moors', name: 'The Moors', note: 'The commuter sub to Stinson runs along here.', len: 230, sl: -.13, w: 1.05, can: 0, turf: 1, hl: -.2, hr: .1, grass: 3.2, shrub: .7, rock: .3, el: 620, mi: 6.3 },
  { key: 'finish', name: 'Stinson Beach', note: 'The straight. Everyone who got here is waiting.', len: 130, sl: -.012, w: 2.4, can: .08, turf: .7, hl: .01, hr: .03, asph: 1, bay: .4, grass: 1.4, shrub: .8, house: .5, el: 30, mi: 7.1 },
  { key: 'beach', name: 'Stinson Beach', note: '', len: 170, sl: -.028, w: 9, can: 0, turf: 0, hl: 0, hr: 0, sand: 1, el: 8, mi: 7.5 }
];
const KEYS = ['w', 'can', 'turf', 'hl', 'hr', 'asph', 'sand', 'red', 'fir', 'bay', 'fern', 'grass', 'shrub', 'root', 'rock', 'logs', 'house'];
if (FULL) SECTIONS.forEach((c, i) => { c.len = LONG[c.key]; const n = SECTIONS[i + 1]; if (n && c.key !== 'finish') c.sl = (n.el - c.el) * .3048 / c.len; if (c.key === 'finish') c.sl = -.004; if (c.bridge > 20) c.bridge = c.len * .5; });
let s0 = 0;
for (const c of SECTIONS) { c.s0 = s0; s0 += c.len; c.s1 = s0; for (const k of KEYS) c[k] ??= 0; c.steps ??= 0; }
export const sec = k => SECTIONS.find(c => c.key === k);
export const TOTAL = s0, FINISH = SECTIONS.at(-1).s0, SCALE = MILES * 1609.34 / FINISH;
export const secAt = s => { for (const c of SECTIONS) if (s < c.s1) return c; return SECTIONS.at(-1); };

// value noise, used by the ground
const h2 = (x, y) => { let n = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
export function noise(x, y) { const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = h2(i, j), b = h2(i + 1, j), c = h2(i, j + 1), d = h2(i + 1, j + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; }
export const rng = seed => { let a = seed * 2654435761 >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
export const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
export const smooth = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

// one sample per metre, blended across section edges
const N = Math.ceil(TOTAL) + 2, box = (src, r) => { const o = new Float32Array(N); for (let i = 0; i < N; i++) { let t = 0, n = 0; for (let k = -r; k <= r; k++) { const j = clamp(i + k, 0, N - 1); t += src[j]; n++; } o[i] = t / n; } return o; };
const P = {};
for (const k of [...KEYS, 'sl', 'el', 'mi']) P[k] = new Float32Array(N);
for (let i = 0; i < N; i++) { const c = secAt(i), n = SECTIONS[Math.min(SECTIONS.indexOf(c) + 1, SECTIONS.length - 1)], t = clamp((i - c.s0) / c.len); for (const k of [...KEYS, 'sl']) P[k][i] = c[k]; P.el[i] = lerp(c.el, n.el, t); P.mi[i] = lerp(c.mi, n.mi, t); }
// Cardiac climbs, then levels off at the top
const car = sec('cardiac'), flat = car.s0 + car.len * (FULL ? .7 : .47); for (let i = Math.floor(car.s0); i < car.s1; i++) P.sl[i] = i > flat ? .015 : FULL ? car.sl * 1.36 : car.sl;
if (FULL) for (let i = 0; i < N; i++) P.mi[i] = Math.min(MILES, i / 1609.34);
for (const k of KEYS) P[k] = box(P[k], k === 'can' ? 7 : k === 'asph' || k === 'sand' ? 1 : 5);
P.sl = box(P.sl, 5); P.el = box(P.el, 6);
const Y = new Float32Array(N), HX = new Float32Array(N), X = new Float32Array(N), Z = new Float32Array(N);
for (let i = 0; i < N; i++) { const e = smooth(50, 130, i) * (1 - smooth(FINISH - 170, FINISH - 60, i)); HX[i] = e * (.4 * Math.sin(i / 90) + .15 * Math.sin(i / 26 + 1)); }
for (let i = 1; i < N; i++) { Y[i] = Y[i - 1] + P.sl[i - 1]; X[i] = X[i - 1] + Math.sin(HX[i - 1]); Z[i] = Z[i - 1] - Math.cos(HX[i - 1]); }
const at = (A, s) => { s = clamp(s, 0, N - 1.001); const i = s | 0; return A[i] + (A[i + 1] - A[i]) * (s - i); };
export const par = (k, s) => at(P[k], s), yAt = s => at(Y, s), heading = s => at(HX, s);
// Two real forks. The straight line is the old steep way; the marked trail swings out to the right and comes back.
export const FORKS = [{ c: sec('down'), a: .22, b: .9, left: 'The old line', right: 'Dipsea Trail', amp: FULL ? 6 : 4 }, { c: sec('swoop'), a: .1, b: .93, left: 'The Swoop', right: 'Gail Scott Trail', amp: FULL ? 6.5 : 4 }].map(f => ({ ...f, s0: f.c.s0 + f.a * f.c.len, s1: f.c.s0 + f.b * f.c.len }));
export const forkAt = s => FORKS.find(f => s > f.s0 && s < f.s1);
// how far right of the straight line the marked trail runs
export function branch(s) { const f = forkAt(s); if (!f) return 0; const e = smooth(f.s0, f.s0 + 24, s) * (1 - smooth(f.s1 - 24, f.s1, s)); return e * (12.5 + f.amp * Math.sin((s - f.s0) / 8.5)); }
export const SEA = Y[Math.floor(FINISH + 62)];
export const BRIDGES = SECTIONS.filter(c => c.bridge).map(c => ({ s0: c.s0 + c.bridge, s1: c.s0 + c.bridge + 9 }));
export const onBridge = s => BRIDGES.some(b => s > b.s0 && s < b.s1);
export function place(s, u, o = {}) { const h = heading(s), over = s < 0 ? s : 0; o.x = at(X, s) + Math.cos(h) * u; o.z = at(Z, s) + Math.sin(h) * u - over; o.h = h; return o; }
const q = {};
// ground height at distance s along the course and u metres to the right of its centre line
export function ground(s, u) {
  place(s, u, q); const w = par('w', s), a = Math.abs(u), d = Math.max(0, a - w), hill = u < 0 ? par('hl', s) : par('hr', s);
  let y = yAt(s) + hill * (hill > 0 ? 26 : 60) * (1 - Math.exp(-d / (hill > 0 ? 26 : 60))) * smooth(0, 2.2, d);
  const bl = branch(s); if (bl > .4) { const hb = yAt(s) + hill * (hill > 0 ? 26 : 60) * (1 - Math.exp(-Math.max(0, bl - w) / (hill > 0 ? 26 : 60))) * smooth(0, 2.2, bl - w); y = lerp(y, hb - .05, u < 0 ? 0 : 1 - smooth(w * .8, w + 2.4, Math.abs(u - bl))); }
  const soft = 1 - Math.max(par('asph', s), par('sand', s) * .8);
  y += (noise(q.x * .11, q.z * .11) - .5) * Math.min(d * .22, 3.2) + (noise(q.x * .6, q.z * .6) - .5) * Math.min(d * .3, .5);
  y += soft * ((noise(q.x * 1.9, q.z * 1.9) - .5) * .10 + (noise(q.x * 5, q.z * 5) - .5) * .045 - .08 * Math.max(0, 1 - (u / w) ** 2));
  if (a > 60) { const mid = smooth(60, 500, s) * (1 - smooth(FINISH - 420, FINISH - 60, s)); y += u > 0 ? mid * Math.min((a - 60) * .34, 130) + (1 - mid) * Math.min((a - 60) * .12, 40) : -mid * Math.min((a - 60) * .2, 60) + (1 - mid) * (s < sec('windy').s1 ? Math.min((a - 60) * .15, 40) : 0); }
  for (const b of BRIDGES) if (s > b.s0 - 1.5 && s < b.s1 + 1.5) { const m = (b.s0 + b.s1) / 2, k = 1 - smooth(1.6, 5.2, Math.abs(s - m + u * .25)); y -= k * 1.35; }
  return y;
}
// where a foot lands: step treads and bridge planks sit above the ground
export function foot(s, u) {
  const c = secAt(s); if (Math.abs(u) > c.w + .15) return ground(s, u); if (onBridge(s)) return yAt(s) + .05;
  if (c.steps && s < c.s1 - .5) { const i = Math.floor((s - c.s0) / c.steps); return yAt(c.s0 + (i + .5) * c.steps) + .07; }
  return ground(s, u);
}
// things to hop or steer round
export const HAZARDS = [];
{ const r = rng(77); for (const c of SECTIONS) { if (c.key === 'beach') continue; let s = c.s0 + 14; while (s < c.s1 - 8) { const dens = c.root * .6 + c.logs * .5 + c.rock * .45; if (!dens) break; s += 5 + r() * 15 / Math.max(.35, dens); if (s > c.s1 - 6 || (c.key === 'cardiac' && s > c.s0 + c.len * .33) || BRIDGES.some(b => Math.abs(s - b.s0 - 4.5) < 9)) continue; const t = r() * (c.root * 1.2 + c.logs * .35 + c.rock * .7); const kind = t < c.root * 1.2 ? 'root' : t < c.root * 1.2 + c.logs * .35 ? 'log' : 'rock'; const side = r() < .5 ? -1 : 1; HAZARDS.push({ s, kind, u: kind === 'log' ? 0 : side * c.w * (.25 + r() * .35), hw: kind === 'log' ? 3 : kind === 'root' ? c.w * .62 : .24, rot: r() * 6.28, k: r() }); } } }

// The flood. low(s): the lowest ground still to come before the last of the land, which is as high as the sea can stand without cutting you off.
export const DIVE = sec('cardiac').s1 - 7, TOP = yAt(DIVE);
const LOW = new Float32Array(Math.ceil(DIVE) + 2); { let m = TOP; for (let i = LOW.length - 1; i >= 0; i--) { m = Math.min(m, yAt(Math.min(i, DIVE))); LOW[i] = m; } }
export const seaAt = p => { const q = clamp(p, 0, DIVE), i = q | 0; return lerp(LOW[i], LOW[Math.min(i + 1, LOW.length - 1)], q - i) - lerp(.25, 1.1, smooth(20, 90, q)) + smooth(DIVE - 40, DIVE, q) * .75; };
export const LEVEL = seaAt(DIVE), depthFt = s => Math.max(0, 1360 - par('el', s));
