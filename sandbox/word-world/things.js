/* Things that stand in the city: a pen that draws solids and wraps them in words,
   and the makers of buildings, people, vehicles and trees. Everything is chosen by
   place, so the same corner always holds the same things. */
(() => {
'use strict';
const {min, max, abs, sqrt, PI, sin, cos} = Math;
// wall words, by what a building is for: [colour, storeys low, high, ground floor, floors above, roof]
const B = {
TOWER: ['work', 14, 34, 'DOOR LOBBY DOOR', 'WINDOW WINDOW|WINDOW DESK|FLOOR WALL FLOOR|WINDOW WORKER', 'ROOF ANTENNA'],
OFFICE: ['work', 5, 14, 'DOOR LOBBY', 'WINDOW DESK|COMPUTER WINDOW|MEETING WINDOW|COFFEE DESK', 'ROOF PIGEON'],
APARTMENT: ['home', 4, 12, 'DOOR MAILBOX', 'WINDOW BED|NEIGHBOR WINDOW|KITCHEN WINDOW|FAMILY SLEEP|MUSIC WINDOW', 'ROOF WATER'],
HOUSE: ['home', 1, 2, 'DOOR WINDOW', 'BED WINDOW|MEMORY|FAMILY WINDOW', 'ROOF'],
HOTEL: ['trade', 6, 18, 'LOBBY KEY DOOR', 'ROOM ROOM|BED WINDOW|GUEST ROOM|PILLOW BED', 'ROOF FLAG'],
BANK: ['work', 3, 9, 'VAULT DOOR', 'MONEY MONEY|DEBT WINDOW|CLERK MONEY', 'ROOF'],
HOSPITAL: ['civic', 4, 10, 'DOOR NURSE', 'BED PATIENT|DOCTOR WINDOW|MEDICINE BED|HOPE WINDOW', 'ROOF HELICOPTER'],
SCHOOL: ['civic', 2, 4, 'DOOR BELL', 'DESK CHILD|BOOK TEACHER|WINDOW QUESTION', 'ROOF FLAG'],
LIBRARY: ['civic', 2, 5, 'DOOR SILENCE', 'BOOK BOOK BOOK|SHELF READER|PAGE BOOK', 'ROOF'],
MUSEUM: ['civic', 2, 4, 'DOOR TICKET', 'PAINTING STATUE|GUARD PAST|BONE VASE', 'DOME'],
THEATER: ['trade', 2, 4, 'TICKET DOOR', 'STAGE ACTOR|SEAT DARK SEAT|CURTAIN', 'ROOF'],
CINEMA: ['trade', 2, 3, 'POPCORN DOOR', 'SCREEN DARK|SEAT SEAT SEAT', 'ROOF'],
CHURCH: ['civic', 2, 3, 'DOOR', 'PRAYER CANDLE|PEW PEW|HYMN STONE', 'CROSS BELL'],
MOSQUE: ['civic', 2, 3, 'DOOR', 'PRAYER CARPET|STONE PRAYER', 'DOME'],
TEMPLE: ['civic', 2, 3, 'DOOR', 'INCENSE PRAYER|STONE ALTAR', 'ROOF'],
FACTORY: ['make', 2, 5, 'GATE MACHINE', 'MACHINE PIPE|WORKER STEEL|GEAR SMOKE', 'CHIMNEY SMOKE'],
WAREHOUSE: ['make', 1, 3, 'GATE FORKLIFT', 'BOX BOX BOX|SHELF DUST', 'ROOF RUST'],
GARAGE: ['make', 1, 2, 'GATE TOOL', 'ENGINE OIL|WHEEL TIRE', 'ROOF'],
STATION: ['civic', 1, 3, 'PLATFORM GATE', 'TRAIN TICKET|CLOCK PASSENGER|TIMETABLE', 'CLOCK'],
MARKET: ['food', 1, 2, 'FISH FRUIT BREAD', 'STALL SELLER|ONION PEPPER|CHEESE HONEY', 'ROOF'],
GROCERY: ['food', 1, 2, 'DOOR FRUIT', 'RICE BREAD MILK|SHELF BEAN', 'ROOF'],
CAFE: ['food', 1, 3, 'COFFEE DOOR', 'CUP TABLE CHAIR|CAKE WINDOW', 'ROOF'],
BAKERY: ['food', 1, 3, 'BREAD DOOR BREAD', 'FLOUR OVEN|CAKE BUTTER', 'ROOF CHIMNEY'],
RESTAURANT: ['food', 1, 3, 'MENU DOOR', 'TABLE PLATE|COOK KITCHEN|WINE SOUP', 'ROOF'],
TAQUERIA: ['food', 1, 2, 'TACO DOOR', 'SALSA TORTILLA|ONION LIME', 'ROOF'],
BAR: ['food', 1, 3, 'DOOR STOOL', 'BOTTLE BEER|WHISKEY SONG', 'ROOF'],
PHARMACY: ['shop', 1, 3, 'DOOR PILL', 'PILL BOTTLE PILL|COUGH FEVER', 'ROOF'],
LAUNDRY: ['shop', 1, 3, 'WASHER DOOR', 'SHIRT SOAP|SOCK SOCK|STEAM', 'ROOF'],
BOOKSHOP: ['shop', 1, 3, 'DOOR BOOK', 'BOOK POEM BOOK|NOVEL CAT', 'ROOF'],
SHOP: ['shop', 1, 4, 'DOOR WINDOW', 'SHELF SIGN|HAT SHOE|WINDOW MONEY', 'ROOF'],
GYM: ['shop', 1, 3, 'DOOR WEIGHT', 'SWEAT MIRROR|MUSCLE WEIGHT', 'ROOF'],
GALLERY: ['civic', 1, 2, 'DOOR WINE', 'PAINTING WALL|EYE PAINTING', 'ROOF'],
PRISON: ['civic', 3, 6, 'GATE LOCK', 'WALL WALL|PRISONER WINDOW|TIME WALL', 'GUARD'],
COURT: ['civic', 2, 4, 'DOOR', 'JUDGE LAW|WITNESS TRUTH', 'ROOF FLAG'],
STADIUM: ['civic', 2, 4, 'GATE TICKET GATE', 'SEAT SEAT SEAT|CROWD SONG|SCORE', 'FLAG'],
FARM: ['food', 1, 1, 'BARN GATE', 'HAY COW|SEED TRACTOR', 'ROOF'],
BUILDING: ['home', 2, 5, 'DOOR WINDOW', 'WINDOW WALL|WINDOW LAMP|ROOM WINDOW', 'ROOF']};
const HUES = {work: ['#1b4fc4', '#123c96', '#24449b'], home: ['#5b3ea8', '#6b2f8f', '#44388f'], trade: ['#a3245c', '#8f1f73', '#ad2f45'], civic: ['#0b6f78', '#17637f', '#0c5a63'], make: ['#4a4f63', '#3c4a5e', '#5c4a66'], food: ['#b0305a', '#a33a2e', '#96305f'], shop: ['#8a2f9c', '#7a2fb0', '#9c2f80']};
const PEOPLE = {POET: 'WORD PAPER HUNGER', NURSE: 'COAT PULSE SHOE', BAKER: 'FLOUR HAND BREAD', DRIVER: 'KEY ROAD HAND', CHILD: 'QUESTION SHOE PLAY', TEACHER: 'BOOK CHALK VOICE', THIEF: 'SHADOW COAT HAND', WAITER: 'PLATE SHIRT SHOE', SAILOR: 'ROPE SALT TATTOO', BOXER: 'FIST SWEAT MUSCLE', PRIEST: 'PRAYER COAT CANDLE', DANCER: 'MUSCLE MUSIC SHOE', PLUMBER: 'PIPE TOOL HAND', BANKER: 'MONEY COAT DEBT', WIDOW: 'MEMORY COAT RING', STUDENT: 'BOOK BAG SLEEP', TOURIST: 'MAP CAMERA HAT', COOK: 'KNIFE ONION SHIRT', JUDGE: 'LAW COAT WIG', DOCTOR: 'COAT PULSE HAND', MUSICIAN: 'SONG STRING HAND', FARMER: 'SOIL HAT HAND', PAINTER: 'PAINT EYE SHIRT', RUNNER: 'BREATH SHOE SWEAT', GRANDMOTHER: 'MEMORY WOOL BAG', LOVER: 'KISS HEART HAND', SOLDIER: 'BOOT FEAR COAT', GARDENER: 'SEED SOIL HAT', PERSON: 'COAT HEART SKIN'};
const CARS = {CAR: [4.2, 1, 1, 'ENGINE DOOR DOOR SEAT|WHEEL DOOR MIRROR', 'WINDOW', '#8f1545'], TAXI: [4.4, 1, 1, 'METER DOOR DOOR MONEY|DRIVER DOOR', 'WINDOW', '#6b4a00'], BUS: [10, 2, 0, 'PASSENGER DOOR PASSENGER DOOR|WHEEL DRIVER WHEEL|WINDOW WINDOW WINDOW WINDOW', '', '#0d5f9c'], TRUCK: [8.5, 2, 0, 'BOX BOX BOX ENGINE|WHEEL WHEEL DRIVER', '', '#4a4f63'], VAN: [5.4, 1.5, 0, 'BOX DOOR BOX|WINDOW DRIVER', '', '#155e4b'], AMBULANCE: [5.6, 1.6, 0, 'SIREN STRETCHER|NURSE DOOR HURRY', '', '#9c1f3a'], POLICE: [4.4, 1, 1, 'SIREN DOOR LAW|WHEEL DOOR', 'WINDOW', '#12305f'], TRAM: [14, 2.2, 0, 'PASSENGER WINDOW PASSENGER WINDOW BELL|WHEEL DOOR WHEEL DOOR', '', '#0b6f5a'], BICYCLE: [1.8, .1, 0, 'PEDAL CHAIN', '', '#333a55']};
const TREES = {OAK: [1.25, 'ACORN LEAF'], MAPLE: [1.05, 'LEAF SAP'], SYCAMORE: [1.3, 'LEAF BARK'], WILLOW: [1, 'LEAF BRANCH'], FIG: [.9, 'FRUIT LEAF'], PALM: [1.1, 'LEAF COCONUT'], PINE: [1.2, 'NEEDLE CONE'], CEDAR: [1.3, 'NEEDLE BARK'], JACARANDA: [1, 'PETAL PETAL LEAF'], TREE: [1, 'LEAF']};
const BITS = ['HYDRANT', 'BENCH', 'MAILBOX', 'TRASH', 'KIOSK', 'BICYCLE', 'FLOWER', 'FOUNTAIN', 'STATUE'];
const PETS = {DOG: 'FUR TAIL NOSE', CAT: 'FUR CLAW WHISKER', PIGEON: 'FEATHER WING', RAT: 'TAIL TOOTH'};
const GROUND = {pavement: 'PAVEMENT CONCRETE STONE GUM CRACK PAVEMENT', street: 'STREET ASPHALT STREET PAINT TAR MANHOLE', park: 'GRASS GRASS SOIL FLOWER WORM PATH'};
if (typeof module !== 'undefined') { const all = JSON.stringify([B, PEOPLE, CARS, TREES, BITS, PETS, GROUND]); module.exports = [...new Set(all.match(/\b[A-Z]{2,}\b/g))]; return; }

const {hex, norm, sub, add, mul, cross, len, dot, cols, mv, mm, turn, wrap, halfW, rng, I3} = window.WW;
const hue = h => HUES[h].map(hex), dk = (c, k) => c.map(x => x * k);
const X = [1, 0, 0], Y = [0, 1, 0], Z = [0, 0, 1], neg = v => mul(v, -1);
class Buf { // corners of surfaces, nine numbers each: place, facing, colour. Grows by doubling; an ordinary list this long is slow to fill
  constructor() { this.a = new Float32Array(9 * 512); this.length = 0; }
  nine(x, y, z, a, b, c, q) { let n = this.length, v = this.a; if (n + 9 > v.length) { v = new Float32Array(v.length * 2); v.set(this.a); this.a = v; } v[n] = x; v[n + 1] = y; v[n + 2] = z; v[n + 3] = a; v[n + 4] = b; v[n + 5] = c; v[n + 6] = q[0]; v[n + 7] = q[1]; v[n + 8] = q[2]; this.length = n + 9; }
  push(x, y, z, a, b, c, e, f, g) { this.nine(x, y, z, a, b, c, [e, f, g]); }
  done() { return this.a.slice(0, this.length); }
}
class Pen {
  constructor(K, rnd) { this.K = K; this.V = new Buf(); this.rnd = rnd; this.o = [0, 0, 0]; this.k = 1; this.M = I3; this.of = null; this.ink = null; this.fl = 0; this.cur = null; this.marks = K.marks = []; }
  mark() { const w = this.ink || this.of || 'CITY', id = w + this.fl; if (id !== this.cur) { this.marks.push([this.V.length / 9, w, this.fl]); this.cur = id; } }   // which entry the surfaces drawn next are written in, and what kind of surface they are: 1 a wall in courses, 2 a pane lit at night, 3 a dark one
  as(ink, fl, f) { const s = [this.ink, this.fl]; this.ink = ink; this.fl = fl; f(); [this.ink, this.fl] = s; }
  pick(a) { return a[this.rnd() * a.length | 0]; }
  some(a, n) { const o = []; while (o.length < n) { const w = this.pick(a); if (w !== o[o.length - 1] || a.length < 2) o.push(w); } return o; }
  in(o, k, yaw, f) { const s = [this.o, this.k, this.M]; this.o = this.pt(o); this.k *= k; this.M = mm(this.M, turn(Y, yaw)); f(); [this.o, this.k, this.M] = s; }
  pt(v) { return add(this.o, mul(mv(this.M, v), this.k)); }
  put(w, t, R, h, as) { return this.K.put(w, this.pt(t), mm(this.M, R), h * this.k, this.of, as); }
  tri(a, b, c, n, q) { this.mark(); const N = mv(this.M, n); for (const v of [a, b, c]) { const p = this.pt(v); this.V.nine(p[0], p[1], p[2], N[0], N[1], N[2], q); } }
  quad(o, u, v, c) { this.mark(); const N = mv(this.M, norm(cross(u, v))), p = this.pt(o), k = this.k, U = mv(this.M, u), W = mv(this.M, v), a = N[0], b = N[1], e = N[2], V = this.V, ux = U[0] * k, uy = U[1] * k, uz = U[2] * k, wx = W[0] * k, wy = W[1] * k, wz = W[2] * k, x = p[0], y = p[1], z = p[2]; V.nine(x, y, z, a, b, e, c); V.nine(x + ux, y + uy, z + uz, a, b, e, c); V.nine(x + ux + wx, y + uy + wy, z + uz + wz, a, b, e, c); V.nine(x, y, z, a, b, e, c); V.nine(x + ux + wx, y + uy + wy, z + uz + wz, a, b, e, c); V.nine(x + wx, y + wy, z + wz, a, b, e, c); }
  box(x, y, z, w, h, d, c) { this.quad([x, y, z + d], [w, 0, 0], [0, h, 0], c); this.quad([x + w, y, z], [-w, 0, 0], [0, h, 0], c); this.quad([x, y, z], [0, 0, d], [0, h, 0], c); this.quad([x + w, y, z + d], [0, 0, -d], [0, h, 0], c); this.quad([x, y + h, z + d], [w, 0, 0], [0, 0, -d], c); }
  ball(o, r, c, N = 8) { this.mark(); const g = (i, j) => { const a = i * PI / 5, b = j * 2 * PI / N; return [sin(a) * cos(b), cos(a), -sin(a) * sin(b)]; }; for (let i = 0; i < 5; i++) for (let j = 0; j < N; j++) { const q = [g(i, j), g(i + 1, j), g(i + 1, j + 1), g(i, j + 1)]; for (const f of [[0, 1, 2], [0, 2, 3]]) for (const e of f) this.V.push(...this.pt(add(o, mul(q[e], r))), ...mv(this.M, q[e]), ...c); } }
  tube(P, r, c, N = 7) { this.mark(); for (let i = 1; i < P.length; i++) { const T = norm(sub(P[i], P[i - 1])), A = norm(cross(T, abs(T[1]) > .9 ? X : Y)), Q = cross(T, A), f = k => add(mul(A, cos(k * 2 * PI / N)), mul(Q, sin(k * 2 * PI / N))); for (let j = 0; j < N; j++) { const u = f(j), v = f(j + 1), p = P[i - 1], q = P[i]; for (const [o, e] of [[p, u], [p, v], [q, v], [p, u], [q, v], [q, u]]) this.V.push(...this.pt(add(o, mul(e, r))), ...mv(this.M, e), ...c); } } }
  // one line of words set to fill a width; returns its height and the ids
  line(ws, o, u, v, W, maxH = 9, lift = .012, as) { let n = 0; for (const w of ws) n += 2 * halfW(w); n += (ws.length - 1) * .6; const h = min(W / n, maxH), N = cross(u, v), ids = []; let x = (W - h * n) / 2; for (const w of ws) { x += halfW(w) * h; ids.push(this.put(w, add(add(o, mul(u, x)), add(mul(v, h * .5), mul(N, h * .07 + lift))), cols(u, v, N), h, as)); if (w === 'WINDOW' && v[1] > .9) { const hw = halfW(w) * h * 1.06, q = add(add(o, mul(u, x - hw)), add(mul(v, -h * .1), mul(N, lift * .5))); this.as('GLASS', (this.pn = (this.pn || 0) * 16807 % 2147483647 + 17) % 100 < 70 ? 2 : 3, () => this.quad(q, mul(u, hw * 2), mul(v, h * 1.2), [.05, .13, .3])); } x += (halfW(w) + .6) * h; } return [h, ids]; }
  wrap(P, r, h, k, ws, c) { if (c) this.tube(P, r, c); let i = 0; wrap(P, r, h, k, () => ws[i++ % ws.length], (w, p, R, hh) => { const id = this.put(w, p, R, hh); if (R[8] > .9 && hh > .06) this.K.drift.push(id); }); }
  name(w, x, y, z, h, as) { return this.put(w, [x, y + h / 2, z], I3, h, as); }
  // four walls of words
  walls(x, z, w, d, y0, H, rows, step, ids) { const F = [[[x, 0, z + d], X, w], [[x + w, 0, z + d], neg(Z), d], [[x, 0, z], Z, d], [[x + w, 0, z], neg(X), w]]; F.forEach(([o, u, W], f) => { const t = W > 7 ? 2 : 1; let y = y0 + .12, i = 0; while (y < y0 + H - step * .5) { let ws = rows(i++); if (t > 1) ws = [...ws, ...ws]; const [h, q] = this.line(ws, add(add(o, mul(u, .15)), [0, y, 0]), u, Y, W - .3, step * .86); if (!f && ids) ids.push(...q); y += max(h * 1.14, step * .55); } }); }
}
function building(P, kind, x, z, w, d, floors, far) { const keep = P.rnd; P.rnd = rng(Math.round(x * 97 + z * 389 + w * 1741 + d * 53)); const y = raise(P, kind, x, z, w, d, floors, far); P.rnd = keep; return y; }   // each building draws its own luck, so the far view of it is the same building
function raise(P, kind, x, z, w, d, floors, far) {
  const [use, lo, hi, g, up, roof] = B[kind], r = P.rnd, c = P.pick(hue(use)); floors = floors || lo + Math.floor(r() * (hi - lo + 1)); const fh = .95; let H = floors * fh + .7, y = 0; const G = g.split(' '), U = up.split('|').map(s => s.split(' ')); P.of = kind; const ids = [];
  let W = w, D = d, X0 = x, Z0 = z; const steps = floors > 16 ? 3 : floors > 9 && r() < .5 ? 2 : 1; const top = H;
  for (let s = 0; s < steps; s++) { const hh = top / steps; P.as(null, 1, () => P.box(X0, y, Z0, W, hh, D, c)); const s0 = s; if (far) { if (top > 4) P.walls(X0, Z0, W, D, y, hh, i => U[(i + s0) % U.length], top > 12 ? 1.9 : 1.4); } else P.walls(X0, Z0, W, D, y, hh, i => i === 0 && s0 === 0 ? G : U[(i + s0) % U.length], fh, ids); y += hh; if (s < steps - 1) { const q = .1 + r() * .08; X0 += W * q; W *= 1 - 2 * q; Z0 += D * q * .4; D *= 1 - q * 1.6; } }
  if (far) { if (roof.includes('ANTENNA')) P.tube([[X0 + W / 2, y + 4, Z0 + D * .5], [X0 + W / 2, y, Z0 + D * .5]], .12, dk(c, .8), 5); P.of = null; return y; }
  P.K.drift.push(...ids.slice(0, 40)); const R = roof.split(' '), cx = X0 + W / 2, fz = Z0 + D;
  if (kind === 'HOUSE' || kind === 'CHURCH' || kind === 'FARM' || kind === 'TEMPLE') { const rh = W * (kind === 'CHURCH' ? .8 : .38), sl = Math.hypot(W / 2, rh); P.quad([X0, y, fz], [0, 0, -D], [W / 2, rh, 0], dk(c, .7)); P.quad([X0 + W, y, Z0], [0, 0, D], [-W / 2, rh, 0], dk(c, .7)); P.tri([X0, y, fz], [X0 + W, y, fz], [cx, y + rh, fz], Z, c); P.tri([X0 + W, y, Z0], [X0, y, Z0], [cx, y + rh, Z0], neg(Z), c);
    for (const [o, u, q] of [[[X0, y, Z0], Z, [W / 2 / sl, rh / sl, 0]], [[X0 + W, y, fz], neg(Z), [-W / 2 / sl, rh / sl, 0]]]) for (let t = .1; t < sl - .4;) { const [h] = P.line(['ROOF', 'ROOF'], add(o, mul(q, t)), u, q, D, .5); t += h * 1.15; } y += rh; if (kind === 'CHURCH') { P.box(cx - .5, y - 1, fz - 1.3, 1, 3.4, 1, c); P.walls(cx - .5, fz - 1.3, 1, 1, y - .8, 3, () => ['BELL'], .5); y += 2.4; } }
  else if (roof === 'DOME') { P.ball([cx, y, Z0 + D / 2], min(W, D) * .42, dk(c, 1.15), 12); y += min(W, D) * .42; }
  else { let t = Z0 + D - .2, i = 0; while (t > Z0 + .6 && i < 9) { const [h] = P.line([R[0], R[0]], [X0 + .15, y, t], X, neg(Z), W - .3, .9); t -= h * 1.25; i++; } if (R.includes('CHIMNEY')) { P.wrap([[X0 + W * .8, y + 2.6, Z0 + D * .4], [X0 + W * .8, y, Z0 + D * .4]], .32, .16, 9, ['BRICK', 'SMOKE'], dk(c, .8)); } if (R.includes('ANTENNA')) P.wrap([[cx, y + 4, Z0 + D * .5], [cx, y, Z0 + D * .5]], .08, .1, 6, ['ANTENNA', 'SIGNAL'], dk(c, .8)); }
  const nh = min(1.25, (W - .2) / 2 / halfW(kind)); P.name(kind, cx, y + .05, fz - .35, nh); P.K.at[kind] = [[cx, min(top * .5, 8), z + d], max(6, min(top, 16))]; P.of = null; return y;
}
function person(P, kind, x, z, yaw = 0, k = 1.5) {
  P.of = kind; const ws = PEOPLE[kind].split(' '), r = P.rnd, c = hex(P.pick(['#12794a', '#0f6a5c', '#2b6a1f', '#1b5c6b'])), st = (r() - .5) * .34, arm = r();
  P.in([x, 0, z], k * (kind === 'CHILD' ? .62 : .92 + r() * .16), yaw, () => { const y = .06;
    P.wrap([[0, y + 1.55, 0], [0, y + .95, 0]], .23, .1, 10, [ws[0], ws[2] || ws[0], 'HEART'], c); P.wrap([[-.11, y + .92, 0], [-.14, y + .04, st]], .1, .075, 7, [ws[0], 'SHOE'], c); P.wrap([[.11, y + .92, 0], [.14, y + .04, -st]], .1, .075, 7, ['SKIN', 'SHOE'], c);
    P.wrap([[-.29, y + 1.56, 0], [-.4, y + 1.12, -st * .6], [-.36, y + .8, .16]], .072, .058, 7, ['SKIN', ws[1], 'HAND'], c); P.wrap(arm < .3 ? [[.29, y + 1.56, 0], [.47, y + 1.9, .05], [.5, y + 2.26, .1]] : [[.29, y + 1.56, 0], [.4, y + 1.14, st * .6], [.3, y + .92, .24]], .072, .058, 7, ['SKIN', ws[1], 'HAND'], c);
    P.ball([0, y + 2.0, 0], .235, c); const HW = ['EYE', 'MIND', 'BRAIN', 'HAIR', 'EAR', 'MOUTH']; for (let i = 0; i < 6; i++) for (const [q, dy] of [[0, .1], [1, 0], [2, -.1]]) { const a = i * PI / 3, O = [sin(a), 0, cos(a)], w = HW[(i * 2 + q * (i ? 1 : 5)) % 6]; P.put(w, add([0, y + 2 + dy, 0], mul(O, .24)), cols([cos(a), 0, -sin(a)], Y, O), min(.085, .11 / halfW(w))); }
    P.name(kind, 0, y + 2.4, 0, .26); }); P.K.at[kind] = [[x, 1.8, z], 5]; P.of = null;
}
// a car in the shape of a car: a side profile, front at the left, every face of it written in its parts
const PR = [[0, .4], [4.3, .4], [4.3, .82], [4.16, .98], [3.62, 1.04], [3.12, 1.56], [1.95, 1.58], [1.4, 1.06], [.22, .98], [0, .84]];
function car(P, kind, x, z, yaw) {
  const [, , , rows, win, col] = CARS[kind], body = hex(col), D = 1.8, x0 = -2.15, z0 = -D / 2, z1 = D / 2, R = rows.split('|').map(q => q.split(' ')), at = (q, zz) => [x0 + q[0], q[1], zz], glass = [.07, .1, .2]; P.of = kind;
  P.in([x, 0, z], 1, yaw, () => {
    const c = [x0 + 2.1, .9]; for (const [zz, n] of [[z1, Z], [z0, neg(Z)]]) for (let i = 0; i < PR.length; i++) { const a = at(PR[i], zz), b = at(PR[(i + 1) % PR.length], zz), m = [c[0], c[1], zz]; n === Z ? P.tri(m, a, b, n, body) : P.tri(m, b, a, n, body); }
    for (let i = 0; i < PR.length; i++) { const a = at(PR[i], z1), b = at(PR[(i + 1) % PR.length], z1); P.as(i >= 4 && i <= 6 && i !== 5 ? 'GLASS' : null, 0, () => P.quad(a, sub(b, a), [0, 0, -D], i === 4 || i === 6 ? glass : body)); }
    P.as('GLASS', 0, () => { for (const [zz, n] of [[z1 + .004, Z], [z0 - .004, neg(Z)]]) { const G = [[1.5, 1.08], [3.55, 1.07], [3.08, 1.5], [1.99, 1.52]].map(q => at(q, zz)); n === Z ? (P.tri(G[0], G[1], G[2], n, glass), P.tri(G[0], G[2], G[3], n, glass)) : (P.tri(G[0], G[2], G[1], n, glass), P.tri(G[0], G[3], G[2], n, glass)); } });
    const span = y => { const xs = []; for (let i = 0; i < PR.length; i++) { const a = PR[i], b = PR[(i + 1) % PR.length]; if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) xs.push(a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1])); } return xs.length < 2 ? null : [min(...xs), max(...xs)]; };
    for (const [zz, u] of [[z1, X], [z0, neg(X)]]) { let y = .43, k = 0; while (y < 1.5) { const top = y < 1.02 ? 1 : 1.53, s0 = span(y + .03), s1 = span(min(y + .14, top)); if (!s0 || !s1) break; const a = max(s0[0], s1[0]) + .04, b = min(s0[1], s1[1]) - .04; if (b - a < .3) break; const up = y >= 1.02;   // row by row inside the outline: the body below the belt, glass above it
        const [h, ids] = P.line(up ? ['MIRROR', win, 'DRIVER'] : R[k++ % R.length], [x0 + (u === X ? a : b), y, zz], u, Y, b - a, up ? .3 : .24, .006); if (u === X) P.K.drift.push(...ids); y += h * 1.16; if (y < 1.02 && y + .12 > 1.02) y = 1.07; } }
    for (let i = 2; i < 9; i++) { const A = at(PR[i + 1], z1), B_ = at(PR[i], z1), sg = sub(B_, A), L = len(sg), u = norm(sg); if (L < .2) continue; const ws = i === 7 ? ['ENGINE'] : i === 5 ? [kind] : i === 4 || i === 6 ? ['GLASS'] : ['STEEL']; for (let q = .05, k = 0; q < D - .14 && k < 10; k++) { const [h] = P.line(ws, add(A, [0, 0, -q]), u, neg(Z), L - .06, .3, .006); q += h * 1.2; } }   // bonnet, windscreen, roof, back window, boot
    for (const [xx, u, zz, w] of [[x0 - .006, Z, z0 + .05, ['LIGHT', 'ENGINE', 'LIGHT']], [x0 + 4.306, neg(Z), z1 - .05, ['LIGHT', 'STEEL', 'LIGHT']]]) { let y = .45; for (let k = 0; k < 2; k++) { const [h] = P.line(w, [xx, y, zz], u, Y, D - .1, .18, .004); y += h * 1.25; } }
    for (const wx of [.85, 3.45]) for (const s of [1, -1]) { const zz = s * (D / 2 + .04), u = s > 0 ? X : neg(X); P.as('RUBBER', 0, () => P.tube([[x0 + wx, .36, zz - s * .3], [x0 + wx, .36, zz]], .36, [.06, .03, .08], 12)); for (let k = 0; k < 14; k++) { const a = k * PI / 7, b = a + PI / 7, e = t => [x0 + wx + .36 * cos(t) * u[0], .36 + .36 * sin(t), zz]; P.as(k % 2 ? 'TIRE' : 'RUBBER', 0, () => P.tri([x0 + wx, .36, zz], e(a), e(b), s > 0 ? Z : neg(Z), [.1, .06, .14])); } let y = .1; for (const [w, W] of [['TIRE', .44], ['WHEEL', .64], ['TIRE', .44]]) { const [h] = P.line([w], [x0 + wx - u[0] * W / 2, y, zz], u, Y, W, .2, .006); y += h * 1.2; } }
    P.name(kind, 0, 1.62, 0, .5); }); P.K.at[kind] = [[x, 1, z + 1], 5]; P.of = null;
}
function vehicle(P, kind, x, z, yaw = 0) {
  if (kind === 'CAR' || kind === 'TAXI' || kind === 'POLICE') return car(P, kind, x, z, yaw);
  const [w, h, cab, rows, win, col] = CARS[kind], c = hex(col); P.of = kind;
  P.in([x, 0, z], 1, yaw, () => { const y0 = .4, d = kind === 'BICYCLE' ? .2 : 1.8, hb = .8 * h; P.box(-w / 2, y0, -d / 2, w, hb, d, c); let y = y0 + hb; if (cab) { P.box(-w * .27, y, -d / 2 + .15, w * .55, .72, d - .3, dk(c, .75)); for (const [zz, u, s] of [[d / 2 - .15, X, 1], [-d / 2 + .15, neg(X), -1]]) P.line([win], [-s * w * .26, y + .08, zz], u, Y, w * .53, .55); y += .72; }
    const R = rows.split('|').map(q => q.split(' ')); for (const [zz, u, s] of [[d / 2, X, 1], [-d / 2, neg(X), -1]]) { let yy = y0 + .06; for (let i = 0; yy < y0 + hb - .15; i++) { const [hh, ids] = P.line(R[i % R.length], [-s * (w / 2 - .08), yy, zz], u, Y, w - .16, .55); if (s > 0) P.K.drift.push(...ids); yy += hh * 1.15; } }
    if (d > 1) { P.line(['ENGINE'], [-w / 2, y0 + .1, -d / 2 + .1], Z, Y, d - .2, .5); P.line(['LIGHT', 'LIGHT'], [w / 2, y0 + .1, d / 2 - .1], neg(Z), Y, d - .2, .5); }
    const nw = w > 7 ? [-.38, -.24, .24, .38] : [-.31, .31]; for (const q of nw) for (const s of d > 1 ? [1, -1] : [1]) { const zz = s * (d / 2 + .02); P.tube([[q * w, .4, zz - s * .3], [q * w, .4, zz]], .4, [.05, .03, .08], 10); P.line(['WHEEL'], [q * w - s * .36, .32, zz], s > 0 ? X : neg(X), Y, .72); }
    P.name(kind, 0, y + .06, 0, min(.8, w / 2.4 / halfW(kind))); }); P.K.at[kind] = [[x, 1, z + 1], max(5, w)]; P.of = null;
}
function tree(P, kind, x, z, k = 1) {
  const [sz, ws] = TREES[kind], L = ws.split(' '), r = P.rnd, bark = [.17, .1, .28], g = hex(P.pick(kind === 'JACARANDA' ? ['#5b2f9c'] : ['#0b4f30', '#17592a', '#0c5546'])); P.of = kind;
  P.in([x, 0, z], k * sz * (.8 + r() * .35), r() * .8 - .4, () => { const tall = kind === 'PALM' ? 5.4 : 3.2; P.wrap([[0, tall, 0], [.1, tall * .5, 0], [0, 0, 0]], .26, .17, 7, ['BARK', 'TRUNK', 'WOOD'], bark);
    const lobes = kind === 'PINE' || kind === 'CEDAR' ? [[0, 3, 0, 1.5], [0, 4.6, 0, 1.15], [0, 6, 0, .8], [0, 7, 0, .45]] : kind === 'PALM' ? [[0, 5.8, 0, 1], [-1, 5.5, .2, .6], [1, 5.5, -.2, .6]] : [[0, 5.1, 0, 1.5], [-1.3, 4.4, .35, 1.05], [1.25, 4.5, -.2, 1.1], [.1, 6.3, -.1, .95]]; let topY = 0;
    for (const [a, b, c, q] of lobes) { P.ball([a, b, c], q * .93, g); topY = max(topY, b + q); const N = Math.round(q * q * 34); for (let i = 0; i < N; i++) { const yy = 1 - 2 * (i + .5) / N, s = sqrt(1 - yy * yy), t = i * 2.39996, O = [s * sin(t), yy, s * cos(t)]; if (abs(yy) > .93) continue; const u = norm(cross(Y, O)), w = L[i % L.length]; const id = P.put(w, add([a, b, c], mul(O, q + .02)), cols(u, cross(O, u), O), (.24 + .1 * r()) * min(1, 4 / w.length)); if (O[2] > .9) P.K.drift.push(id); } }
    P.name(kind, 0, topY + .1, 0, .6); }); P.K.at[kind] = [[x, 4 * k, z + 1.2], 8]; P.of = null;
}
function bit(P, kind, x, z) {
  P.of = kind; const c = [.25, .1, .38], N = {HYDRANT: ['IRON', 'WATER', 'HYDRANT'], MAILBOX: ['LETTER', 'STEEL', 'LETTER'], TRASH: ['TRASH', 'PAPER', 'PLASTIC'], FLOWER: ['PETAL', 'STEM', 'POLLEN'], STATUE: ['BRONZE', 'NAME', 'STATUE'], FOUNTAIN: ['WATER', 'COIN', 'MARBLE'], KIOSK: ['NEWSPAPER', 'CANDY', 'MAGAZINE']}[kind];
  if (kind === 'BENCH') { P.box(x - 1, .5, z, 2, .1, .6, c); P.box(x - 1, .6, z, 2, .6, .1, c); P.line(['BENCH', 'WOOD'], [x - .95, .66, z + .1], X, Y, 1.9); } else if (kind === 'BICYCLE') vehicle(P, 'BICYCLE', x, z); else { const S = {STATUE: [.32, 2.6], FOUNTAIN: [.7, .9], KIOSK: [.7, 1.9], FLOWER: [.18, .7]}[kind] || [.27, .95]; P.wrap([[x, S[1], z], [x, 0, z]], S[0], S[0] * .42, 9, N, c); P.ball([x, S[1], z], S[0], c); P.name(kind, x, S[1] + S[0] + .05, z, .24); } P.of = null;
}
function lamp(P, x, z) { P.of = 'LAMP'; P.wrap([[x, 4.6, z], [x, 0, z]], .1, .11, 6, ['LAMP', 'WIRE', 'STEEL'], [.1, .16, .4]); P.ball([x, 4.9, z], .36, [.35, .18, .55]); for (let k = 0; k < 8; k++) for (const dy of [-.1, .08]) { const a = k * PI / 4, O = [sin(a), 0, cos(a)]; P.put('LIGHT', add([x, 4.9 + dy, z], mul(O, .37)), cols([cos(a), 0, -sin(a)], Y, O), .13); } P.of = null; }
function pet(P, kind, x, z) { const w = PETS[kind].split(' '), c = [.3, .15, .1], k = kind === 'DOG' ? 1.1 : kind === 'CAT' ? .8 : .5; P.of = kind; P.in([x, 0, z], k, P.rnd() * .8 - .4, () => { P.wrap([[-.45, .5, 0], [.45, .5, 0]], .2, .11, 9, w, c); P.ball([.62, .72, 0], .2, c); P.put(w[2] || w[0], [.62, .72, .21], I3, .08); for (const [a, b] of [[-.35, .1], [-.35, -.1], [.35, .1], [.35, -.1]]) P.tube([[a, .4, b], [a, 0, b]], .05, c, 5); P.name(kind, 0, .95, 0, .3); }); P.of = null; }

/* one block of the endless city: 34 wide, 30 deep, street along its south side, avenue on its west */
const BW = 34, BD = 30, DIST = {center: 'TOWER TOWER OFFICE BANK HOTEL TOWER THEATER COURT STATION OFFICE', home: 'APARTMENT HOUSE HOUSE APARTMENT SCHOOL LAUNDRY CHURCH BAKERY HOUSE MOSQUE', trade: 'SHOP CAFE BOOKSHOP MARKET RESTAURANT BAR TAQUERIA PHARMACY CINEMA GALLERY GROCERY BAKERY', make: 'FACTORY WAREHOUSE GARAGE WAREHOUSE FACTORY PRISON STATION', civic: 'LIBRARY MUSEUM HOSPITAL SCHOOL TEMPLE COURT STADIUM GYM'};
function block(K, i, j, seed, distant) {   // distant: only its buildings and ground, in fewer and larger words
  const rnd = rng(seed), P = new Pen(K, rnd), far = Math.hypot(i, j), wave = sin(i * 1.7 + j * .6) + cos(j * 1.3 - i * .4); const first = !i && !j, square = !i && j === 1, high = rnd() < .24;
  const park = square || !first && rnd() < .13, zone = first || high ? 'center' : far < 2.5 ? P.pick(['center', 'center', 'trade']) : wave > .9 ? 'home' : wave > .1 ? 'trade' : wave > -.8 ? P.pick(['home', 'civic', 'trade']) : wave > -1.4 ? 'make' : 'center';
  const x0 = -BW / 2, z1 = BD / 2, inX = x0 + 7, W = BW - 7, street = z1 - 9;    // buildings stand north of the street
  const later = [];
  if (park) { P.as('~GRASS SOIL FLOWER WORM ROOT', 0, () => P.quad([inX - 1, .01, street - 1], [W + 1, 0, 0], [0, 0, -(BD - 10)], [.03, .2, .12])); const T = P.pick(Object.keys(TREES)); for (let k = 0; k < 7; k++) { const a = square ? (k % 2 ? 9.5 + rnd() * 6 : -8.6 + rnd()) : inX + 2 + rnd() * (W - 4), b = street - 3 - rnd() * (BD - 15); later.push(() => tree(P, rnd() < .7 ? T : P.pick(Object.keys(TREES)), a, b)); } later.push(() => bit(P, 'FOUNTAIN', inX + W / 2 - (square ? 1 : 0), street - 12), () => bit(P, 'STATUE', inX + 5, street - 5), () => pet(P, 'DOG', inX + 9, street - 4), () => person(P, 'CHILD', inX + 11, street - 4)); if (!square) P.name('PARK', inX + W / 2, 8, street - 15, .9); }
  else { const kinds = DIST[zone].split(' '); let x = inX, k = 0; const list = first ? [['TOWER', 7, 22], ['CAFE', 5, 2], ['OFFICE', 6.5, 11], ['BOOKSHOP', 5, 2]] : null;
    while (x < x0 + BW - 4) { let q = list ? list[k] : null; if (list && !q) break; const kind = q ? q[0] : P.pick(kinds), wide = q ? q[1] : min(x0 + BW - x, (/STADIUM|WAREHOUSE|FACTORY|STATION|MUSEUM/.test(kind) ? 11 : /HOUSE|CAFE|BAR|SHOP|TAQUERIA/.test(kind) ? 4.6 : 6) + rnd() * 2.6); const dp = 6 + rnd() * 5; building(P, kind, x, street - 1.4 - dp, wide - .5, dp, q && q[2], distant); if (!first && rnd() < .6 && zone !== 'make') building(P, P.pick(kinds), x, street - BD + 9.5, wide - .5, 5, 0, distant); x += wide; k++; } }
  if (distant) { P.as('PAVEMENT', 0, () => P.quad([x0 + 6, 0, z1 - 6], [BW - 6, 0, 0], [0, 0, -(park ? 4 : BD - 6)], [.045, .12, .19])); /* pavement only where no street or park lies on it: two prints on one spot flicker into each other deep in */ P.as('STREET', 0, () => { P.quad([x0, .02, z1], [BW, 0, 0], [0, 0, -6], [.02, .035, .08]); P.quad([x0, .02, z1], [6, 0, 0], [0, 0, -BD], [.02, .035, .08]); }); K.main = K.w.length; K.solid = P.V.done(); return K; }
  // people, vehicles and street things
  const folk = Object.keys(PEOPLE), nP = first ? 4 : 1 + (rnd() * 3 | 0); for (let k = 0; k < nP; k++) { const a = inX + 1 + rnd() * (W - 2), kind = first ? ['POET', 'BAKER', 'CHILD', 'WIDOW'][k] : P.pick(folk); later.push(() => person(P, kind, first ? [-7.5, 3, 5.2, 12][k] : a, street + .6 + (k % 2) * .9, rnd() - .5)); }
  const nC = first ? 2 : 1 + (rnd() * 2 | 0); for (let k = 0; k < nC; k++) { const kind = first ? ['TAXI', 'BUS'][k] : P.pick('CAR CAR TAXI BUS VAN TRUCK CAR TRAM AMBULANCE POLICE'.split(' ')), a = first ? [2, -8][k] : inX - 4 + rnd() * (W - 6); later.push(() => vehicle(P, kind, a, z1 - (k % 2 ? 4.6 : 1.9))); }
  later.push(() => vehicle(P, P.pick(['CAR', 'VAN', 'TAXI']), x0 + 2.4, -4 + rnd() * 8, PI / 2)); for (const a of [inX + .6, inX + W * .52]) later.push(() => lamp(P, a, street + 2.2)); if (!park) for (let k = 0; k < 2; k++) { const a = inX + 4 + k * 13 + rnd() * 4; later.push(() => tree(P, P.pick(Object.keys(TREES)), a, street + 1.9, .62)); }
  later.push(() => bit(P, P.pick(BITS), inX + 3 + rnd() * 18, street + 1.8)); if (rnd() < .6) later.push(() => pet(P, P.pick(Object.keys(PETS)), inX + 2 + rnd() * 20, street + 1.2)); later.forEach(f => f());
  // ground last: it is the first thing to thin out with distance
  P.as('PAVEMENT', 0, () => P.quad([x0 + 6, 0, z1 - 6], [BW - 6, 0, 0], [0, 0, -(park ? 4 : BD - 6)], [.045, .12, .19]))   /* pavement only where no street or park lies on it: two prints on one spot flicker into each other deep in */; P.as('STREET', 0, () => { P.quad([x0, .004, z1], [BW, 0, 0], [0, 0, -6], [.02, .035, .08]); P.quad([x0, .004, z1], [6, 0, 0], [0, 0, -BD], [.02, .035, .08]); }); K.main = K.w.length;
  // the air over the streets: words hanging at every height, readable from both sides
  { const ar = rng(5151 + seed), pool = 'AIR AIR DUST WIND LIGHT BIRD FEATHER LEAF CLOUD SOUND POLLEN AIR SEED SMOKE'.split(' '); for (let n = 0; n < 80; n++) { const along = ar() < .6, x = along ? x0 + ar() * BW : x0 + .4 + ar() * 5.2, z = along ? z1 - .4 - ar() * 5.2 : z1 - ar() * BD, y = 2.6 + ar() * ar() * 34, h = .12 + .38 * ar() * ar() + y * .012, w = pool[ar() * pool.length | 0], yaw = (ar() * 4 | 0) * PI / 2 + (ar() - .5) * .8, roll = (ar() - .5) * .4;
    for (const q of [0, PI]) { const a = yaw + q, N = [sin(a), 0, cos(a)], u = [cos(a), 0, -sin(a)], U = add(mul(u, cos(roll)), mul([0, 1, 0], sin(q ? -roll : roll))); K.put(w, add([x, y, z], mul(N, .01)), cols(U, cross(N, U), N), h); } } }
  const fill = (x, w, za, zb, pool, h) => { for (let z = za; z > zb + h;) { const [q] = P.line(P.some(pool, max(2, Math.round(w / h / 5.6))), [x, .005, z], X, neg(Z), w, h, .004); z -= q * 1.2; } };
  P.of = 'STREET'; fill(x0 + .1, BW - .2, z1 - .15, z1 - 5.9, GROUND.street.split(' '), .85); fill(x0 + .1, 5.7, z1 - 6.2, -z1 + .3, GROUND.street.split(' '), .7); P.of = park ? 'PARK' : 'PAVEMENT'; fill(inX - .8, W + .7, z1 - 6.2, park ? -z1 + 1 : street - 1.3, (park ? GROUND.park : GROUND.pavement).split(' '), .5); P.of = null; K.at.STREET = [[4, 0, z1 - 3], 9]; K.at.PAVEMENT = [[4, 0, street + 1], 6];
  K.solid = P.V.done(); return K;
}
Object.assign(window.WW, {Pen, B, HUES, building, person, vehicle, tree, bit, lamp, block, BW, BD, PEOPLE, TREES, CARS});
})();
