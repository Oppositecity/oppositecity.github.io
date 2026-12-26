// EXIT RAMP — a software raycaster with textured floors and ceilings, pooled light,
// fog, shaded sprites and particles. Five floors of Meta; the roof opens onto blue sky.
// hooks: friendsFor(ix,n) onFree(name) onFloorExit(ix, stats, totals) onPhone() onNote(s)

export const FLOORS = [
  { name: 'Lobby', title: 'Ask Meta for your file', cw: 6, ch: 4, rooms: 1, foes: { clone: 3 }, friends: 0, items: { bin: 2, turf: 1 }, decor: 6, walls: ['white', 'white', 'poster', 'white', 'poster2'], floor: 'concrete', ceil: 'tiles', fog: [226, 230, 236], fogD: 18, amb: .62, windows: true },
  { name: 'Archive', title: 'Load your file', cw: 7, ch: 5, rooms: 0, foes: { clone: 4, glasses: 2 }, friends: 2, items: { bin: 2, turf: 1, crate: 6 }, decor: 0, walls: ['rack', 'rack', 'rack2'], floor: 'raised', ceil: 'trays', fog: [4, 10, 24], fogD: 10, amb: .2, windows: false },
  { name: 'Graph', title: 'Find your people', cw: 8, ch: 6, rooms: 2, foes: { clone: 5, glasses: 2, avatar: 2 }, friends: 6, items: { bin: 3, turf: 2 }, decor: 14, walls: ['white', 'whiteboard', 'poster3', 'white', 'graph'], floor: 'carpet', ceil: 'tiles', fog: [36, 42, 54], fogD: 14, amb: .38, windows: true },
  { name: 'Feed', title: 'Move your posts', cw: 8, ch: 6, rooms: 2, foes: { clone: 4, glasses: 3, avatar: 3 }, friends: 3, items: { bin: 3, turf: 2 }, decor: 10, walls: ['screen', 'dark', 'screen', 'dark'], floor: 'darkcarpet', ceil: 'black', fog: [12, 8, 22], fogD: 11, amb: .28, windows: false },
  { name: 'Roof', title: 'Walk out', arena: true, foes: { clone: 2 }, friends: 0, items: { bin: 4, turf: 2 }, decor: 0, walls: ['parapet'], floor: 'roof', sky: true, fog: [250, 196, 150], fogD: 34, amb: 1, windows: false, boss: true }
];
const LURES = ['People you may know', 'You have 4 new memories', 'Your post is doing better than 90% of posts', 'Boost this post for $5', 'Someone you follow is live', 'You were tagged in a photo', 'Turn on notifications?', 'Confirm you are human', 'Your Reel is trending', 'See what you missed', 'A friend reacted to your story', 'We updated our Terms', 'Your memories from 7 years ago'];
const CRATES = ['Your messages', 'Your photos', 'Your comments', 'Your likes', 'Your search history', 'Your ad interests', 'Your location history', 'Your contacts', 'Your stories', 'Your face data'];
const FOES = ['clone', 'glasses', 'avatar', 'boss'];

/* ================= textures ================= */
const rng = (s => () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)(77);
function mk(fn, w = 64, h = 64) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); fn(x, w, h); return c }
function tex(c, em = false) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height); return { w: c.width, h: c.height, d: new Uint32Array(d.data.buffer), em, c } }
function speck(x, w, h, n, cols) { for (let i = 0; i < n; i++) { x.fillStyle = cols[rng() * cols.length | 0]; x.fillRect(rng() * w | 0, rng() * h | 0, 1, 1) } }
function rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h) }
function label(x, lines, cx, y, size, col, font = 'bold') { x.fillStyle = col; x.textAlign = 'center'; x.font = `${font} ${size}px Helvetica, Arial, sans-serif`; lines.forEach((l, i) => x.fillText(l, cx, y + i * (size + 1))) }

const SKY = mk((x, w, h) => {
  const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#2f6fd6'); g.addColorStop(.55, '#79b6f2'); g.addColorStop(.85, '#ffd3a8'); g.addColorStop(1, '#ffb37a'); x.fillStyle = g; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const cx = rng() * w, cy = 20 + rng() * h * .55, s = 10 + rng() * 26; x.fillStyle = `rgba(255,255,255,${.35 + rng() * .4})`; for (let j = 0; j < 6; j++) { x.beginPath(); x.ellipse(cx + (rng() - .5) * s * 2, cy + (rng() - .5) * s * .4, s * (.6 + rng() * .6), s * .35, 0, 0, 7); x.fill() } }
  x.fillStyle = '#3a4a66'; for (let i = 0; i < w; i += 3 + (rng() * 6 | 0)) { const bh = 6 + rng() * 22; x.fillRect(i, h - bh, 2 + rng() * 6, bh) }
}, 1024, 160);
const SKYD = SKY.getContext('2d').getImageData(0, 0, 1024, 160), SKYU = new Uint32Array(SKYD.data.buffer);

const WALL = {
  white: tex(mk((x) => { x.fillStyle = '#e8eaee'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 300, ['#dfe2e7', '#f1f2f5']); x.fillStyle = '#5b6270'; x.fillRect(0, 58, 64, 6); x.fillStyle = '#cfd3da'; x.fillRect(0, 56, 64, 2); x.fillStyle = '#d4d8de'; x.fillRect(0, 0, 1, 64) }))
};
Object.assign(WALL, {
  poster: tex(mk((x) => { x.drawImage(WALLC('white'), 0, 0); x.fillStyle = '#1877f2'; x.fillRect(12, 10, 40, 34); label(x, ['MOVE', 'FAST'], 32, 24, 10, '#fff') })),
  poster2: tex(mk((x) => { x.drawImage(WALLC('white'), 0, 0); x.fillStyle = '#d9342b'; x.fillRect(10, 8, 44, 38); label(x, ['DONE IS', 'BETTER', 'THAN', 'PERFECT'], 32, 17, 7, '#fff') })),
  poster3: tex(mk((x) => { x.drawImage(WALLC('white'), 0, 0); x.fillStyle = '#111'; x.fillRect(10, 8, 44, 38); label(x, ['WHAT', 'WOULD YOU', 'DO IF YOU', "WEREN'T", 'AFRAID?'], 32, 15, 6, '#ffd84a') })),
  whiteboard: tex(mk((x) => { x.drawImage(WALLC('white'), 0, 0); x.fillStyle = '#9aa1ab'; x.fillRect(5, 9, 54, 38); x.fillStyle = '#fbfcfd'; x.fillRect(6, 10, 52, 36); x.strokeStyle = '#2a5bd7'; x.lineWidth = 1; x.beginPath(); for (let i = 0; i < 7; i++) { x.moveTo(10 + rng() * 44, 14 + rng() * 28); x.lineTo(10 + rng() * 44, 14 + rng() * 28) } x.stroke(); x.fillStyle = '#d9342b'; x.fillRect(12, 38, 20, 1); x.fillRect(12, 41, 14, 1) })),
  graph: tex(mk((x) => { x.fillStyle = '#1463c9'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 200, ['#1259b6', '#1a6fdc']); const N = Array.from({ length: 9 }, () => [6 + rng() * 52, 6 + rng() * 46]); x.strokeStyle = 'rgba(255,255,255,.55)'; x.beginPath(); N.forEach((a, i) => { const b = N[(i * 3 + 1) % 9], c = N[(i + 4) % 9]; x.moveTo(a[0], a[1]); x.lineTo(b[0], b[1]); x.moveTo(a[0], a[1]); x.lineTo(c[0], c[1]) }); x.stroke(); x.fillStyle = '#fff'; N.forEach(([a, b]) => { x.beginPath(); x.arc(a, b, 2, 0, 7); x.fill() }); x.fillStyle = '#3a414d'; x.fillRect(0, 58, 64, 6) })),
  window: tex(mk((x) => { x.drawImage(SKY, 300, 30, 120, 120, 0, 0, 64, 64); x.fillStyle = 'rgba(200,225,255,.18)'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#6b7380'; x.fillRect(0, 0, 64, 3); x.fillRect(0, 54, 64, 10); x.fillRect(0, 0, 3, 64); x.fillRect(31, 0, 2, 54); x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(8, 50); x.lineTo(24, 4); x.lineTo(28, 4); x.lineTo(12, 50); x.fill() }), true),
  rack: [0, 1].map(f => tex(mk((x) => { x.fillStyle = '#0d0f13'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#20242c'; x.fillRect(0, 0, 4, 64); x.fillRect(60, 0, 4, 64); for (let y = 3; y < 62; y += 6) { x.fillStyle = '#171a20'; x.fillRect(6, y, 52, 5); x.fillStyle = '#2b3039'; x.fillRect(6, y, 52, 1); for (let i = 0; i < 12; i++) { x.fillStyle = '#05070a'; x.fillRect(22 + i * 3, y + 2, 2, 2) } for (let i = 0; i < 3; i++) if (((y * 7 + i * 13 + f * 5) % 7) < 3) { x.fillStyle = i === 2 ? '#ffb020' : '#3bff8a'; x.fillRect(9 + i * 4, y + 2, 2, 2) } } }), true)),
  rack2: [0, 1].map(f => tex(mk((x) => { x.fillStyle = '#101319'; x.fillRect(0, 0, 64, 64); for (let i = 0; i < 64; i += 4) { x.fillStyle = '#1c2029'; x.fillRect(i, 0, 2, 64) } for (let k = 0; k < 18; k++) { const on = ((k * 11 + f * 3) % 5) < 2; x.fillStyle = on ? '#58a6ff' : '#14304f'; x.fillRect(6 + (k % 6) * 9, 8 + (k / 6 | 0) * 18, 3, 2) } }), true)),
  screen: tex(mk((x) => { x.fillStyle = '#0a0a0c'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#f3f4f6'; x.fillRect(4, 6, 56, 46); for (let y = 9; y < 50; y += 11) { x.fillStyle = '#1877f2'; x.beginPath(); x.arc(10, y + 3, 3, 0, 7); x.fill(); x.fillStyle = '#9aa0aa'; x.fillRect(16, y + 1, 36, 2); x.fillRect(16, y + 5, 24, 2) } x.fillStyle = '#e0245e'; x.fillRect(48, 44, 6, 5) }), true),
  dark: tex(mk((x) => { x.fillStyle = '#23252c'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 500, ['#1c1e24', '#2a2d35']); for (let i = 0; i < 64; i += 16) { x.fillStyle = '#17191e'; x.fillRect(i, 0, 1, 64) } })),
  parapet: tex(mk((x) => { x.fillStyle = '#9ea2a8'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 900, ['#8d9197', '#b0b4ba', '#7f838a']); for (let y = 0; y < 64; y += 16) { x.fillStyle = '#80858c'; x.fillRect(0, y, 64, 1); for (let i = (y / 16) % 2 * 16; i < 64; i += 32) x.fillRect(i, y, 1, 16) } x.fillStyle = 'rgba(60,50,40,.2)'; x.fillRect(0, 44, 64, 20) })),
  hvac: tex(mk((x) => { x.fillStyle = '#c3c7cd'; x.fillRect(0, 0, 64, 64); for (let y = 8; y < 60; y += 4) { x.fillStyle = '#8b9097'; x.fillRect(6, y, 52, 2) } x.fillStyle = '#7b8088'; x.fillRect(0, 0, 64, 4); x.fillRect(0, 60, 64, 4) })),
  exit: tex(mk((x) => { x.fillStyle = '#e8eaee'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#9ba3ae'; x.fillRect(8, 14, 48, 50); x.fillStyle = '#c9ced5'; x.fillRect(10, 16, 21, 48); x.fillRect(33, 16, 21, 48); x.fillStyle = '#6e7682'; x.fillRect(28, 38, 2, 6); x.fillRect(34, 38, 2, 6); x.fillStyle = '#0a8a3c'; x.fillRect(18, 2, 28, 10); label(x, ['EXIT'], 32, 10, 8, '#eaffef') }), true)
});
function WALLC(k) { return WALL[k].c }
const FLR = {
  concrete: tex(mk(x => { x.fillStyle = '#9b9a96'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 1400, ['#a6a5a1', '#908f8b', '#b0afab']); x.fillStyle = '#86857f'; x.fillRect(0, 0, 64, 1); x.fillRect(0, 0, 1, 64) })),
  raised: tex(mk(x => { x.fillStyle = '#5d636d'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#4b5059'; x.fillRect(0, 0, 64, 2); x.fillRect(0, 0, 2, 64); for (let i = 6; i < 60; i += 6) for (let j = 6; j < 60; j += 6) { x.fillStyle = '#3d424a'; x.fillRect(i, j, 2, 2) } })),
  carpet: tex(mk(x => { x.fillStyle = '#4b5566'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 2200, ['#566174', '#414a59', '#5d6a80']); x.fillStyle = 'rgba(24,119,242,.25)'; for (let i = 0; i < 64; i += 16) x.fillRect(i, 0, 1, 64) })),
  darkcarpet: tex(mk(x => { x.fillStyle = '#26242e'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 2200, ['#2f2c38', '#1d1b23', '#352a44']) })),
  roof: tex(mk(x => { x.fillStyle = '#5f5e5b'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 2600, ['#6e6c68', '#504f4c', '#7a7873', '#45443f']) }))
};
const CEIL = {
  tiles: tex(mk(x => { x.fillStyle = '#d9dbdf'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 700, ['#cfd2d7', '#e3e5e8']); x.fillStyle = '#a9adb4'; x.fillRect(0, 0, 64, 1); x.fillRect(0, 32, 64, 1); x.fillRect(0, 0, 1, 64); x.fillRect(32, 0, 1, 64) }))
};
Object.assign(CEIL, {
  lamp: tex(mk(x => { x.drawImage(CEILC('tiles'), 0, 0); x.fillStyle = '#ffffff'; x.fillRect(8, 20, 48, 24); x.fillStyle = '#f4f8ff'; for (let i = 10; i < 56; i += 6) x.fillRect(i, 20, 1, 24) }), true),
  trays: tex(mk(x => { x.fillStyle = '#16181d'; x.fillRect(0, 0, 64, 64); x.fillStyle = '#2b2f37'; x.fillRect(0, 22, 64, 20); x.fillStyle = '#e8c547'; for (let i = 0; i < 64; i += 8) x.fillRect(i, 30, 4, 4) })),
  black: tex(mk(x => { x.fillStyle = '#0e0e12'; x.fillRect(0, 0, 64, 64); speck(x, 64, 64, 300, ['#16161b']) })),
  blamp: tex(mk(x => { x.fillStyle = '#0e0e12'; x.fillRect(0, 0, 64, 64); const g = x.createRadialGradient(32, 32, 2, 32, 32, 22); g.addColorStop(0, '#ff7ad9'); g.addColorStop(1, 'rgba(120,40,200,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64) }), true)
});
CEIL.traylamp = tex(mk(x => { x.drawImage(CEILC('trays'), 0, 0); x.fillStyle = '#bfe2ff'; x.fillRect(4, 4, 56, 8) }), true);
function CEILC(k) { return CEIL[k].c }
function CEILLAMP(k) { return k === 'tiles' ? CEIL.lamp : k === 'trays' ? CEIL.traylamp : CEIL.blamp }
let PHOTOS = [];

/* ================= people and things ================= */
const SKINS = ['#f1c9a8', '#e0ac85', '#c68863', '#9b6644', '#6e452b', '#f5d6bd'];
const HAIRS = ['#1b1410', '#3b2617', '#6b4423', '#b07a3c', '#d8c07a', '#8c8c8c', '#a3321f'];
const CLOTH = ['#e2574c', '#f2b134', '#2fa86b', '#3f7be0', '#8e5bd6', '#ef7fb0', '#1f1f1f', '#f3f3f3', '#2bb3c0'];
function person(o) {
  const W = 48, H = o.avatar ? 74 : 96;
  return mk((x) => {
    const cx = W / 2, lo = o.legs === 1 ? 3 : o.legs === 2 ? -3 : 0;
    const sh = (col, a) => { x.fillStyle = `rgba(0,0,0,${a})`; return col };
    if (!o.avatar) {
      x.fillStyle = o.pants; x.fillRect(cx - 10 + lo, 58, 9, 30); x.fillRect(cx + 1 - lo, 58, 9, 30);
      x.fillStyle = 'rgba(0,0,0,.22)'; x.fillRect(cx + 1 - lo + 5, 58, 4, 30); x.fillRect(cx - 10 + lo + 6, 58, 3, 30);
      x.fillStyle = o.shoes; rr(x, cx - 13 + lo, 86, 13, 7, 3); x.fill(); rr(x, cx + 1 - lo, 86, 13, 7, 3); x.fill();
      x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(cx - 13 + lo, 91, 13, 2); x.fillRect(cx + 1 - lo, 91, 13, 2);
    }
    // torso and arms
    x.fillStyle = o.shirt; rr(x, cx - 15, 30, 30, o.avatar ? 40 : 32, 6); x.fill();
    if (o.hoodie) { x.fillStyle = 'rgba(0,0,0,.25)'; rr(x, cx - 9, 46, 18, 9, 3); x.fill(); x.fillStyle = '#ddd'; x.fillRect(cx - 4, 31, 1, 10); x.fillRect(cx + 3, 31, 1, 10) }
    x.fillStyle = o.shirt; rr(x, cx - 21, 32, 7, 24, 3); x.fill(); rr(x, cx + 14, 32, 7, 24, 3); x.fill();
    x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(cx + 5, 31, 10, o.avatar ? 38 : 31); x.fillRect(cx + 17, 32, 4, 24);
    x.fillStyle = o.skin; x.beginPath(); x.arc(cx - 17.5, 58, 3.5, 0, 7); x.arc(cx + 17.5, 58, 3.5, 0, 7); x.fill();
    if (o.avatar) { const g = x.createLinearGradient(0, 56, 0, 74); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,1)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = g; x.fillRect(0, 56, W, 18); x.globalCompositeOperation = 'source-over' }
    // neck and head
    x.fillStyle = o.skin; x.fillRect(cx - 4, 24, 8, 8); x.fillStyle = 'rgba(0,0,0,.18)'; x.fillRect(cx - 4, 27, 8, 2);
    if (o.hoodie) { x.fillStyle = o.shirt; x.beginPath(); x.ellipse(cx, 18, 14, 15, 0, 0, 7); x.fill(); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.ellipse(cx, 18, 12, 13, 0, 0, 7); x.fill() }
    const hr = o.avatar ? 13 : 10, vr = o.avatar ? 14 : 12;
    x.fillStyle = o.skin; x.beginPath(); x.ellipse(cx, 15, hr, vr, 0, 0, 7); x.fill();
    x.beginPath(); x.ellipse(cx - hr, 16, 2.5, 3.5, 0, 0, 7); x.ellipse(cx + hr, 16, 2.5, 3.5, 0, 0, 7); x.fill();
    x.fillStyle = 'rgba(120,60,30,.18)'; x.beginPath(); x.ellipse(cx + 4, 16, hr - 4, vr - 2, 0, -1.2, 1.4); x.fill();
    // hair
    x.fillStyle = o.hair;
    if (o.style === 'caesar') { x.beginPath(); x.ellipse(cx, 9, hr + .5, 7, 0, Math.PI, 0); x.fill(); x.fillRect(cx - hr, 8, hr * 2, 4); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(cx - hr, 11, hr * 2, 1) }
    else if (o.style === 'long') { x.beginPath(); x.ellipse(cx, 10, hr + 2, 9, 0, Math.PI, 0); x.fill(); x.fillRect(cx - hr - 2, 9, 4, 22); x.fillRect(cx + hr - 2, 9, 4, 22) }
    else if (o.style === 'curly') { for (let i = 0; i < 9; i++) { x.beginPath(); x.arc(cx - 9 + i * 2.3, 5 + Math.sin(i) * 1.5, 4, 0, 7); x.fill() } }
    else if (o.style === 'bald') { }
    else { x.beginPath(); x.ellipse(cx, 8, hr + 1, 7, 0, Math.PI, 0); x.fill() }
    // face
    if (o.face === 'pie') {
      x.fillStyle = '#fff6dc'; x.beginPath(); x.ellipse(cx, 15, hr + 2, vr, 0, 0, 7); x.fill();
      for (let i = 0; i < 5; i++) { x.beginPath(); x.ellipse(cx - 8 + i * 4, 26 + (i % 2) * 3, 2, 4, 0, 0, 7); x.fill() }
      x.fillStyle = '#b9bec6'; x.beginPath(); x.ellipse(cx, 3, hr + 3, 3, 0, 0, 7); x.fill();
    } else {
      const ey = o.avatar ? 14 : 15, ew = o.avatar ? 5 : 4;
      x.fillStyle = '#fff'; x.beginPath(); x.ellipse(cx - 4.5, ey, ew, o.avatar ? 4 : 2.6, 0, 0, 7); x.ellipse(cx + 4.5, ey, ew, o.avatar ? 4 : 2.6, 0, 0, 7); x.fill();
      x.fillStyle = o.avatar ? '#2a64c8' : '#5a7a8c'; x.beginPath(); x.arc(cx - 4, ey, o.avatar ? 2.6 : 1.5, 0, 7); x.arc(cx + 5, ey, o.avatar ? 2.6 : 1.5, 0, 7); x.fill();
      x.fillStyle = '#111'; x.fillRect(cx - 4.5, ey - .5, 1, 1); x.fillRect(cx + 4.5, ey - .5, 1, 1);
      x.fillStyle = 'rgba(0,0,0,.45)'; x.fillRect(cx - 8, ey - 4, 6, 1); x.fillRect(cx + 2, ey - 4, 6, 1);
      x.fillStyle = 'rgba(120,60,30,.35)'; x.fillRect(cx, 18, 2, 3);
      x.fillStyle = '#8a3f36'; x.fillRect(cx - 4, 22, 8, 1); x.fillStyle = 'rgba(138,63,54,.5)'; x.fillRect(cx - 5, 21, 1, 1); x.fillRect(cx + 4, 21, 1, 1);
      if (o.glasses) { x.strokeStyle = '#0b0b0b'; x.lineWidth = 2; x.strokeRect(cx - 9.5, 12, 8, 6); x.strokeRect(cx + 1.5, 12, 8, 6); x.fillStyle = '#0b0b0b'; x.fillRect(cx - 2, 14, 4, 1.5); x.fillRect(cx - 12, 13, 3, 1.5); x.fillRect(cx + 9, 13, 3, 1.5); x.fillStyle = '#fff'; x.fillRect(cx + 8, 12, 1, 1) }
    }
    if (o.booth) {
      x.fillStyle = 'rgba(150,200,230,.22)'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2e36'; x.fillRect(0, 0, W, 3); x.fillRect(0, 0, 3, H); x.fillRect(W - 3, 0, 3, H); x.fillRect(0, H - 3, W, 3);
      x.fillStyle = 'rgba(255,255,255,.35)'; x.beginPath(); x.moveTo(6, H - 10); x.lineTo(18, 6); x.lineTo(22, 6); x.lineTo(10, H - 10); x.fill();
      x.fillStyle = '#d9342b'; x.fillRect(W / 2 - 9, 42, 18, 6); x.fillStyle = '#fff'; x.font = 'bold 5px Arial'; x.textAlign = 'center'; x.fillText('IN USE', W / 2, 47);
    }
  }, W, H);
}
function rot(c) { return mk((x) => { x.translate(c.height, 0); x.rotate(Math.PI / 2); x.drawImage(c, 0, 0) }, c.height, c.width) }
function netOver(c) { return mk((x) => { x.drawImage(c, 0, 0); x.strokeStyle = 'rgba(226,207,148,.9)'; x.lineWidth = 1; x.beginPath(); for (let i = -c.height; i < c.width; i += 6) { x.moveTo(i, 0); x.lineTo(i + c.height, c.height); x.moveTo(i + c.height, 0); x.lineTo(i, c.height) } x.stroke() }, c.width, c.height) }
const CLONE = { skin: '#f0c9ad', hair: '#4a2f1d', style: 'caesar', shirt: '#8d9199', pants: '#2c3a55', shoes: '#ecedef' };
const KIND = {
  clone: { ...CLONE }, glasses: { ...CLONE, glasses: true }, avatar: { skin: '#f6d2b8', hair: '#5a3a22', style: 'caesar', shirt: '#3d6fd6', avatar: true },
  boss: { ...CLONE, shirt: '#3a3d44', hoodie: true }
};
const SPR = {};
for (const [k, o] of Object.entries(KIND)) {
  SPR[k] = [0, 1, 2].map(l => tex(person({ ...o, legs: o.avatar ? 0 : l })));
  SPR[k + '_hit'] = tex(mk((x) => { x.drawImage(SPR[k][0].c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(255,255,255,.7)'; x.fillRect(0, 0, 99, 99) }, SPR[k][0].w, SPR[k][0].h));
  SPR[k + '_pied'] = tex(rot(person({ ...o, face: 'pie' })));
  SPR[k + '_knocked'] = tex(rot(person(o)));
  SPR[k + '_netted'] = tex(netOver(person(o)));
}
function friendLook(name) { let h = 0; for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0; const p = a => a[(h = (h * 1103515245 + 12345) >>> 0) % a.length]; return { skin: p(SKINS), hair: p(HAIRS), style: p(['short', 'long', 'curly', 'bald', 'short', 'long']), shirt: p(CLOTH), pants: p(['#2c3a55', '#1f1f1f', '#6b5b45', '#3d5c3a', '#7a2f2f']), shoes: p(['#ecedef', '#111', '#8a5a2b', '#d9342b']) } }
const friendTex = new Map();
function friendSpr(name, caged) { const key = name + caged; if (!friendTex.has(key)) friendTex.set(key, tex(person({ ...friendLook(name), booth: caged, legs: 0 }))); return friendTex.get(key) }
const THING = {
  cart: tex(mk(x => { x.fillStyle = '#9aa2ad'; x.fillRect(4, 18, 56, 3); x.fillRect(4, 34, 56, 3); x.fillRect(6, 18, 3, 26); x.fillRect(55, 18, 3, 26); x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(10, 46, 3, 0, 7); x.arc(54, 46, 3, 0, 7); x.fill(); for (let i = 0; i < 4; i++) { x.fillStyle = '#c0c4ca'; x.beginPath(); x.ellipse(14 + i * 12, 16, 6, 2.5, 0, 0, 7); x.fill(); x.fillStyle = '#fff6dc'; x.beginPath(); x.ellipse(14 + i * 12, 13, 5, 3, 0, Math.PI, 0); x.fill() } for (let i = 0; i < 3; i++) { x.fillStyle = '#fff6dc'; x.beginPath(); x.ellipse(18 + i * 13, 31, 5, 3, 0, Math.PI, 0); x.fill() } }, 64, 50)),
  bin: tex(mk(x => { x.fillStyle = '#3a3f48'; x.beginPath(); x.moveTo(4, 14); x.lineTo(44, 14); x.lineTo(40, 34); x.lineTo(8, 34); x.fill(); x.fillStyle = '#2a2e35'; x.fillRect(4, 14, 40, 3); for (let i = 0; i < 7; i++) { const px = 7 + i * 5.2, py = 4 + (i % 3) * 2; x.save(); x.translate(px + 3, py + 6); x.rotate((i - 3) * .18); x.fillStyle = '#111'; rr(x, -3, -6, 7, 12, 1.5); x.fill(); x.fillStyle = ['#3b8cff', '#1877f2', '#e0245e', '#0aa34a'][i % 4]; x.fillRect(-2, -5, 5, 9); x.restore() } x.fillStyle = '#fff'; x.font = 'bold 6px Arial'; x.textAlign = 'center'; x.fillText('PHONES', 24, 28) }, 48, 36)),
  turf: tex(mk(x => { x.fillStyle = '#b56a3c'; x.beginPath(); x.moveTo(6, 16); x.lineTo(26, 16); x.lineTo(23, 30); x.lineTo(9, 30); x.fill(); x.fillStyle = 'rgba(0,0,0,.2)'; x.fillRect(16, 16, 8, 14); for (let i = 0; i < 40; i++) { x.strokeStyle = ['#3fa34d', '#57c463', '#2d7d39'][i % 3]; x.beginPath(); const a = 7 + rng() * 18; x.moveTo(a, 16); x.lineTo(a + (rng() - .5) * 8, 2 + rng() * 8); x.stroke() } }, 32, 32)),
  netroll: tex(mk(x => { x.fillStyle = '#d8c38a'; x.beginPath(); x.ellipse(16, 14, 14, 9, 0, 0, 7); x.fill(); x.strokeStyle = '#9c8650'; for (let i = 3; i < 30; i += 4) { x.beginPath(); x.moveTo(i, 6); x.lineTo(i + 3, 22); x.stroke() } }, 32, 24)),
  crate: tex(mk(x => { x.fillStyle = '#b8874f'; x.fillRect(2, 4, 36, 28); x.fillStyle = '#a3763f'; x.fillRect(2, 4, 36, 6); x.fillStyle = '#d8b27c'; x.fillRect(18, 4, 4, 28); x.fillStyle = '#fff'; x.fillRect(6, 16, 10, 8); x.fillStyle = '#1877f2'; x.fillRect(7, 17, 8, 2) }, 40, 34)),
  dropped: tex(mk(x => { x.fillStyle = '#111'; rr(x, 1, 1, 10, 16, 2); x.fill(); x.fillStyle = '#3b8cff'; x.fillRect(2, 3, 8, 11) }, 12, 18), true),
  pie: tex(mk(x => { x.fillStyle = '#b9bec6'; x.beginPath(); x.ellipse(12, 10, 11, 4, 0, 0, 7); x.fill(); x.fillStyle = '#fff6dc'; x.beginPath(); x.ellipse(12, 7, 10, 5, 0, Math.PI, 0); x.fill() }, 24, 14)),
  net: tex(mk(x => { x.strokeStyle = '#e2cf94'; x.lineWidth = 1; for (let i = 0; i < 30; i += 5) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 30); x.moveTo(0, i); x.lineTo(30, i); x.stroke() } }, 30, 30)),
  phone: tex(mk(x => { x.fillStyle = '#111'; rr(x, 1, 1, 10, 16, 2); x.fill(); x.fillStyle = '#3b8cff'; x.fillRect(2, 3, 8, 11) }, 12, 18), true),
  notif: tex(mk(x => { const g = x.createRadialGradient(10, 10, 2, 10, 10, 10); g.addColorStop(0, 'rgba(255,90,80,1)'); g.addColorStop(.7, 'rgba(255,59,48,1)'); g.addColorStop(1, 'rgba(255,59,48,0)'); x.fillStyle = g; x.fillRect(0, 0, 20, 20); x.fillStyle = '#fff'; x.font = 'bold 11px Arial'; x.textAlign = 'center'; x.fillText('1', 10, 14) }, 20, 20), true),
  desk: tex(mk(x => { x.fillStyle = '#e9e4da'; x.fillRect(0, 26, 72, 5); x.fillStyle = '#7d828a'; x.fillRect(3, 31, 3, 19); x.fillRect(66, 31, 3, 19); x.fillStyle = '#111'; x.fillRect(20, 2, 32, 20); x.fillStyle = '#3d6fd6'; x.fillRect(22, 4, 28, 16); x.fillStyle = '#fff'; x.fillRect(24, 6, 10, 2); x.fillRect(24, 10, 20, 1); x.fillStyle = '#333'; x.fillRect(34, 22, 4, 4); x.fillStyle = '#ccc'; x.fillRect(26, 24, 20, 2) }, 72, 50)),
  chair: tex(mk(x => { x.fillStyle = '#1f2228'; rr(x, 6, 2, 20, 22, 4); x.fill(); x.fillRect(4, 24, 24, 6); x.fillStyle = '#555'; x.fillRect(15, 30, 2, 10); x.fillRect(6, 40, 20, 2) }, 32, 44)),
  ficus: tex(mk(x => { x.fillStyle = '#e9e9e9'; x.fillRect(10, 46, 20, 18); for (let i = 0; i < 60; i++) { x.fillStyle = ['#2d7d39', '#3fa34d', '#246b30'][i % 3]; x.beginPath(); x.ellipse(20 + (rng() - .5) * 26, 6 + rng() * 40, 3, 5, rng() * 3, 0, 7); x.fill() } x.fillStyle = '#5a3a22'; x.fillRect(19, 28, 2, 18) }, 40, 64)),
  cooler: tex(mk(x => { x.fillStyle = '#e8eaee'; x.fillRect(4, 22, 20, 42); x.fillStyle = 'rgba(120,180,255,.7)'; x.beginPath(); x.ellipse(14, 12, 9, 12, 0, 0, 7); x.fill(); x.fillStyle = '#c33'; x.fillRect(8, 32, 3, 3); x.fillStyle = '#33c'; x.fillRect(17, 32, 3, 3) }, 28, 64)),
  splat: tex(mk(x => { x.fillStyle = '#fff6dc'; x.fillRect(0, 0, 3, 3) }, 3, 3)),
  glass: tex(mk(x => { x.fillStyle = '#9fd0ff'; x.fillRect(0, 0, 2, 2) }, 2, 2), true)
};
const HELD = { phone: THING.phone.c };

/* ================= sound ================= */
let AC = null, hum = null;
const ac = () => { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC };
function tone(f, d = .12, type = 'triangle', v = .06, glide = .5, when = 0) { try { const a = ac(), o = a.createOscillator(), g = a.createGain(), t = a.currentTime + when; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f * glide), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + .02) } catch (e) { } }
function noise(d = .18, f = 900, v = .45, type = 'lowpass') { try { const a = ac(), n = a.sampleRate * d | 0, b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0); for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3; const s = a.createBufferSource(), fl = a.createBiquadFilter(), g = a.createGain(); fl.type = type; fl.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(fl); fl.connect(g); g.connect(a.destination); s.start() } catch (e) { } }
const F0 = 196;
const SFX = {
  throw: () => noise(.12, 2400, .18, 'bandpass'),
  splat: () => { noise(.25, 700, .6); tone(F0 / 2, .12, 'sine', .08, .5) },
  net: () => noise(.3, 3000, .18, 'highpass'),
  phone: () => { noise(.1, 4000, .35, 'highpass'); tone(F0 * 6, .05, 'square', .02, 1) },
  ding: () => { tone(F0 * 4, .25, 'sine', .07, 1); tone(F0 * 4 * 5 / 4, .3, 'sine', .05, 1, .07) },
  pick: () => tone(F0 * 9 / 4, .09, 'sine', .07, 1),
  free: () => [1, 5 / 4, 3 / 2, 7 / 4, 2].forEach((r, i) => tone(F0 * 2 * r, .3, 'sine', .06, 1, i * .07)),
  exit: () => [1, 9 / 8, 5 / 4, 11 / 8, 3 / 2].forEach((r, i) => tone(F0 * r, .6, 'triangle', .06, 1, i * .12)),
  boss: () => { tone(F0 / 2, .3, 'square', .06, .5); noise(.2, 400, .4) },
  step: () => noise(.05, 300 + Math.random() * 200, .12),
  lost: () => [1, 15 / 16, 7 / 8, 13 / 16].forEach((r, i) => tone(F0 * r, .5, 'sawtooth', .05, .95, i * .2))
};
function startHum(kind) {
  if (!AC) return;
  try {
    const a = ac(); if (hum) { hum.g.gain.setTargetAtTime(0, a.currentTime, .3); const old = hum; setTimeout(() => old.nodes.forEach(n => n.stop?.()), 1500) }
    const g = a.createGain(); g.gain.value = 0; g.connect(a.destination); const nodes = [];
    if (kind === 'roof') { const n = a.sampleRate * 2, b = a.createBuffer(1, n, a.sampleRate), ch = b.getChannelData(0); let l = 0; for (let i = 0; i < n; i++) { l = l * .995 + (Math.random() * 2 - 1) * .05; ch[i] = l } const s = a.createBufferSource(); s.buffer = b; s.loop = true; s.connect(g); s.start(); nodes.push(s) }
    else for (const r of kind === 'Archive' ? [1, 3 / 2, 7 / 4] : [1, 5 / 4]) { const o = a.createOscillator(); o.type = 'sine'; o.frequency.value = 60 * r; o.connect(g); o.start(); nodes.push(o) }
    g.gain.setTargetAtTime(kind === 'roof' ? .5 : .025, a.currentTime, 1); hum = { g, nodes };
  } catch (e) { }
}

/* ================= the game ================= */
export function createGame(view, hud, hooks = {}) {
  const ctx = view.getContext('2d'), hx = hud.getContext('2d');
  let W = 480, H = 270, PROJ = 360, img, buf, Z, dpr = 1;
  let MAP = [], LM = null, LMW = 0, lampAt = null, seen = [], P = { x: 1.5, y: 1.5, a: 0 }, ents = [], shots = [], parts = [], notes = [];
  let floorIx = 0, phase = 'title', phaseT = 0, keys = {}, joy = null, firing = null, cool = 0, last = 0, t = 0, exitTile = [0, 0], spawnT = 0, showMap = false, paused = false, hurtT = 0, stepT = 0, throwT = 0, bob = 0;
  let ammo = { phone: 10 }, sel = 'phone', will = 100, totals = { pied: 0, netted: 0, knocked: 0, freed: 0, crates: 0 }, floorStats = null, floorStart = null;
  let touchUI = matchMedia('(pointer: coarse)').matches, locked = false;
  let seed = 1; const rnd = () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296;
  const cell = (x, y) => (y < 0 || y >= MAP.length || x < 0 || x >= MAP[0].length) ? 1 : MAP[y][x];
  const open = (x, y) => !cell(Math.floor(x), Math.floor(y));
  const solidDecor = (x, y, r) => ents.some(e => e.solid && Math.hypot(e.x - x, e.y - y) < r + e.solid);
  const can = (x, y, r = .22) => open(x - r, y - r) && open(x + r, y - r) && open(x - r, y + r) && open(x + r, y + r) && !solidDecor(x, y, r);
  function los(ax, ay, bx, by) { const d = Math.hypot(bx - ax, by - ay), n = Math.ceil(d / .15); for (let i = 1; i < n; i++) if (!open(ax + (bx - ax) * i / n, ay + (by - ay) * i / n)) return false; return true }
  const note = (s, life = 2.6) => { notes.unshift({ s, life }); notes.length = Math.min(notes.length, 3); hooks.onNote?.(s) };

  function resize() {
    dpr = Math.min(2, devicePixelRatio || 1);
    const vw = innerWidth, vh = innerHeight, a = vw / vh;
    const base = vw * vh > 700000 ? 300 : 260;
    if (a >= 1) { H = base; W = Math.round(H * a) } else { W = 300; H = Math.round(W / a) }
    PROJ = Math.min(W, H * 1.6) * .75;
    view.width = W; view.height = H; img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer); Z = new Float32Array(W);
    hud.width = Math.round(vw * dpr); hud.height = Math.round(vh * dpr);
  }
  addEventListener('resize', resize); resize();

  function build(ix) {
    const F = FLOORS[ix]; seed = 1000 + ix * 7919 + (hooks.seed?.() || 0);
    ents = []; shots = []; parts = []; notes = []; spawnT = 7;
    if (F.arena) {
      const w = 17, h = 17; MAP = Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => (x === 0 || y === 0 || x === w - 1 || y === h - 1) ? 1 : 0));
      [[4, 4], [12, 4], [4, 12], [12, 12], [8, 9]].forEach(([x, y]) => MAP[y][x] = 4);
      exitTile = [8, 0]; MAP[0][8] = 2; P = { x: 8.5, y: 15.3, a: -Math.PI / 2 };
    } else {
      const cw = F.cw, ch = F.ch, w = cw * 2 + 1, h = ch * 2 + 1;
      MAP = Array.from({ length: h }, () => Array(w).fill(1));
      const vis = new Set(['0,0']), st = [[0, 0]]; MAP[1][1] = 0;
      while (st.length) { const [cx, cy] = st[st.length - 1]; const nb = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([a, b]) => [cx + a, cy + b]).filter(([a, b]) => a >= 0 && b >= 0 && a < cw && b < ch && !vis.has(a + ',' + b)); if (!nb.length) { st.pop(); continue } const [nx, ny] = nb[Math.floor(rnd() * nb.length)]; vis.add(nx + ',' + ny); MAP[ny * 2 + 1][nx * 2 + 1] = 0; MAP[cy + ny + 1][cx + nx + 1] = 0; st.push([nx, ny]) }
      for (let i = 0; i < cw * ch / 3; i++) { const x = 1 + Math.floor(rnd() * (w - 2)), y = 1 + Math.floor(rnd() * (h - 2)); if ((x + y) % 2 === 1) MAP[y][x] = 0 }
      for (let r = 0; r < F.rooms; r++) { const rx = 1 + 2 * Math.floor(rnd() * (cw - 2)), ry = 1 + 2 * Math.floor(rnd() * (ch - 2)); for (let y = ry; y < ry + 5 && y < h - 1; y++) for (let x = rx; x < rx + 5 && x < w - 1; x++) MAP[y][x] = 0 }
      const dist = bfs(1, 1); let far = [1, 1], fd = 0;
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const d = dist[y][x]; if (d > fd && (x === 1 || y === 1 || x === w - 2 || y === h - 2)) { fd = d; far = [x, y] } }
      const [fx, fy] = far; exitTile = fx === w - 2 ? [w - 1, fy] : fy === h - 2 ? [fx, h - 1] : fx === 1 ? [0, fy] : [fx, 0];
      MAP[exitTile[1]][exitTile[0]] = 2;
      P = { x: 1.5, y: 1.5, a: 0 }; for (const a of [0, Math.PI / 2]) if (!cell(1 + Math.round(Math.cos(a)), 1 + Math.round(Math.sin(a)))) { P.a = a; break }
    }
    // pick a texture for every wall tile once
    const mh = MAP.length, mw = MAP[0].length;
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      const v = MAP[y][x]; if (v !== 1) continue;
      const edge = x === 0 || y === 0 || x === mw - 1 || y === mh - 1;
      MAP[y][x] = { k: F.windows && edge && rnd() < .7 ? 'window' : F.walls[rnd() * F.walls.length | 0], photo: rnd() * 1e6 | 0 };
    }
    // lamps and a light map (4 samples per tile)
    lampAt = MAP.map((r, y) => r.map((v, x) => !v && ((x + y * 3) % 3 === 0)));
    if (F.arena) lampAt = MAP.map(r => r.map(() => false));
    LMW = mw * 4; LM = new Float32Array(LMW * mh * 4);
    const lamps = []; lampAt.forEach((r, y) => r.forEach((on, x) => on && lamps.push([x + .5, y + .5])));
    for (let j = 0; j < mh * 4; j++) for (let i = 0; i < LMW; i++) { const wx = (i + .5) / 4, wy = (j + .5) / 4; let l = F.amb; for (const [lx, ly] of lamps) { const d2 = (lx - wx) ** 2 + (ly - wy) ** 2; if (d2 < 16) l += .85 / (1 + d2 * 1.4) } LM[j * LMW + i] = Math.min(1.35, l) }
    seen = MAP.map(r => r.map(() => 0));
    // where things go
    const spots = []; for (let y = 1; y < mh - 1; y++) for (let x = 1; x < mw - 1; x++) if (!MAP[y][x] && Math.hypot(x + .5 - P.x, y + .5 - P.y) > 2.5 && !(x === exitTile[0] && y === exitTile[1])) spots.push({ x: x + .5, y: y + .5, dead: [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !cell(x + a, y + b)).length === 1, d: Math.hypot(x - P.x, y - P.y), open: [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([a, b]) => !cell(x + a, y + b)).length });
    const take = pref => { if (!spots.length) return null; let i = pref ? spots.findIndex(pref) : -1; if (i < 0) i = Math.floor(rnd() * spots.length); return spots.splice(i, 1)[0] };
    spots.sort((a, b) => (b.dead - a.dead) || (b.d - a.d));
    (hooks.friendsFor?.(ix, F.friends) || []).forEach(n => { const s = take(sp => sp.dead) || take(); if (s) ents.push({ k: 'friend', x: s.x, y: s.y, n, st: 'caged', label: n }) });
    for (const [k, c] of Object.entries(F.items)) for (let i = 0; i < c; i++) { const s = take(); if (s) ents.push({ k, x: s.x + (rnd() - .5) * .3, y: s.y + (rnd() - .5) * .3, label: k === 'crate' ? CRATES[i % CRATES.length] : null }) }
    for (let i = 0; i < F.decor; i++) { const s = take(sp => sp.open >= 3); if (!s) break; const k = ['desk', 'desk', 'chair', 'ficus', 'cooler'][i % 5]; ents.push({ k, x: s.x + (rnd() - .5) * .2, y: s.y + (rnd() - .5) * .2, solid: k === 'desk' ? .38 : .22 }) }
    for (const [k, c] of Object.entries(F.foes)) for (let i = 0; i < c + Math.floor(ix / 2); i++) { const s = take(sp => sp.d > 5) || take(); if (s) ents.push(foe(k, s.x, s.y)) }
    if (F.boss) ents.push(Object.assign(foe('boss', 8.5, 4), { hp: 12, max: 12 }));
    floorStart = { ammo: { ...ammo } }; will = 100;
    floorStats = { pied: 0, netted: 0, knocked: 0, freed: [], crates: 0 };
    startHum(F.arena ? 'roof' : F.name);
  }
  function foe(k, x, y) { return { k, x, y, st: 'up', hp: 1, cd: 1 + rnd(), wa: rnd() * 6.3, slow: 0, bob: rnd() * 6, walk: 0, flash: 0, fall: 0 } }
  function bfs(sx, sy) { const d = MAP.map(r => r.map(() => -1)), q = [[sx, sy]]; d[sy][sx] = 0; while (q.length) { const [x, y] = q.shift(); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + a, ny = y + b; if (!cell(nx, ny) && d[ny][nx] < 0) { d[ny][nx] = d[y][x] + 1; q.push([nx, ny]) } } } return d }
  const light = (x, y) => { const i = Math.floor(x * 4), j = Math.floor(y * 4); return LM[Math.max(0, Math.min(LM.length - 1, j * LMW + i))] || 1 };

  /* ---------- actions ---------- */
  function throwIt() {
    if (phase === 'title' || paused || phase !== 'play' || cool > 0) return;
    if (ammo.phone <= 0) { note('Out of phones. Find a bin of phones.'); return }
    ammo.phone--; cool = .5; throwT = .3; hooks.onAmmo?.();
    let dx = Math.cos(P.a), dy = Math.sin(P.a), best = null, bd = 10;
    for (const e of ents) { if (e.st !== 'up' || !FOES.includes(e.k)) continue; const ex = e.x - P.x, ey = e.y - P.y, d = Math.hypot(ex, ey); let da = Math.atan2(ey, ex) - P.a; da = Math.atan2(Math.sin(da), Math.cos(da)); if (Math.abs(da) < .2 && d < bd && los(P.x, P.y, e.x, e.y)) { bd = d; best = e } }
    if (best) { const d = Math.hypot(best.x - P.x, best.y - P.y); dx = (best.x - P.x) / d; dy = (best.y - P.y) / d }
    shots.push({ k: 'phone', x: P.x + dx * .3, y: P.y + dy * .3, vx: dx * 6.5, vy: dy * 6.5, life: 2.6, age: 0, mine: true, spin: rnd() * 6 }); SFX.throw();
  }
  function burst(x, y, z, n, k) { for (let i = 0; i < n; i++) parts.push({ x, y, z, vx: (rnd() - .5) * 3, vy: (rnd() - .5) * 3, vz: rnd() * 2.5, life: .8 + rnd() * .6, k }) }
  function hit(e, k) {
    e.flash = .12;
    if (e.k === 'boss') {
      e.hp -= 1; e.slow = .6; SFX.boss(); SFX.phone(); burst(e.x, e.y, .9, 12, 'glass');
      if (e.hp <= 0) { e.st = 'knocked'; e.fall = 1; totals.knocked++; floorStats.knocked++; note('The Founder is logged out', 5); SFX.free(); ents.filter(x => x.st === 'up' && FOES.includes(x.k)).forEach(x => { x.st = 'knocked'; x.fall = 1 }) }
      else if (e.hp === 6) note('The Founder is getting angry');
      return;
    }
    e.st = 'knocked'; e.fall = 1; SFX.phone(); noise(.15, 500, .4); burst(e.x, e.y, .7, 10, 'glass'); totals.knocked++; floorStats.knocked++; note(['Knocked flat', 'Logged out', 'Disconnected', 'Signal lost'][(rnd() * 4) | 0])
    if (rnd() < .6) ents.push({ k: 'dropped', x: e.x + .25, y: e.y + .1 });
  }
  function hurt(n) { will -= n; hurtT = .5; SFX.ding(); note(LURES[Math.floor(rnd() * LURES.length)]); if (will <= 0) { phase = 'lost'; phaseT = 3.4; SFX.lost() } }

  /* ---------- update ---------- */
  function update(dt) {
    t += dt; cool = Math.max(0, cool - dt); hurtT = Math.max(0, hurtT - dt); throwT = Math.max(0, throwT - dt);
    for (const n of notes) n.life -= dt; notes = notes.filter(n => n.life > 0);
    if (phase === 'title') { P.a += dt * .18; return }
    if (paused) return;
    if (phase === 'lost') { phaseT -= dt; if (phaseT <= 0) { ammo = { ...floorStart.ammo }; build(floorIx); phase = 'play' } return }
    if (phase !== 'play') return;
    if (firing && cool <= 0) throwIt();
    let turn = 0, fwd = 0, side = 0;
    if (keys.ArrowLeft || (!locked && keys.KeyA)) turn--; if (keys.ArrowRight || (!locked && keys.KeyD)) turn++;
    if (keys.ArrowUp || keys.KeyW) fwd++; if (keys.ArrowDown || keys.KeyS) fwd--;
    if (keys.KeyQ || (locked && keys.KeyA)) side--; if (keys.KeyE || (locked && keys.KeyD)) side++;
    if (joy) { const k = (UI.r || 40) * 1.15 / dpr, jx = (joy.x - joy.ox) / k, jy = (joy.y - joy.oy) / k, dz = v => Math.abs(v) < .16 ? 0 : Math.max(-1, Math.min(1, v)); turn += dz(jx) * .85; fwd += dz(-jy) }
    P.a += turn * 1.7 * dt;
    const sp = (keys.ShiftLeft ? 2.9 : 2.1) * dt, ca = Math.cos(P.a), sa = Math.sin(P.a);
    const nx = P.x + (ca * fwd - sa * side) * sp, ny = P.y + (sa * fwd + ca * side) * sp;
    const moving = fwd || side; if (can(nx, P.y)) P.x = nx; if (can(P.x, ny)) P.y = ny;
    if (moving) { bob += dt * 7; stepT -= dt; if (stepT <= 0) { stepT = .52; SFX.step() } }
    for (let y = Math.floor(P.y) - 2; y <= Math.floor(P.y) + 2; y++) for (let x = Math.floor(P.x) - 2; x <= Math.floor(P.x) + 2; x++) if (seen[y]?.[x] !== undefined) seen[y][x] = 1;

    const F = FLOORS[floorIx];
    let trail = P;
    for (const e of ents) {
      const d = Math.hypot(e.x - P.x, e.y - P.y);
      if (e.k === 'friend') {
        if (e.st === 'caged' && d < .75) {
          e.st = 'free'; e.label = e.n; totals.freed++; floorStats.freed.push(e.n); SFX.free(); note('Freed ' + e.n, 3);
          Promise.resolve(hooks.onFree?.(e.n)).then(s => { if (s) e.label = e.n + ' · ' + s }).catch(() => { });
        }
        if (e.st === 'free') { const fx = trail.x - e.x, fy = trail.y - e.y, fd = Math.hypot(fx, fy); if (fd > .8) { const v = Math.min(fd - .75, 3.3 * dt); const mx = e.x + fx / fd * v, my = e.y + fy / fd * v; if (open(mx, e.y)) e.x = mx; if (open(e.x, my)) e.y = my; e.walk += dt * 8; if (fd > 4) { e.x = trail.x; e.y = trail.y } } trail = e }
        continue;
      }
      if (d > .6 || e.used) continue;
      if (e.k === 'bin') { e.used = 1; ammo.phone = Math.min(30, ammo.phone + 6); SFX.pick(); note('Phones +6'); hooks.onAmmo?.() }
      if (e.k === 'dropped') { e.used = 1; ammo.phone = Math.min(30, ammo.phone + 1); SFX.pick(); note('Picked up their phone'); hooks.onAmmo?.() }
      if (e.k === 'turf' && will < 100) { e.used = 1; will = Math.min(100, will + 30); SFX.pick(); note('Touched grass. Will +30') }
      if (e.k === 'crate') { e.used = 1; totals.crates++; floorStats.crates++; SFX.pick(); note('Carried out: ' + e.label) }
    }
    ents = ents.filter(e => !e.used);

    const boss = ents.find(e => e.k === 'boss');
    for (const e of ents) {
      if (!FOES.includes(e.k)) continue;
      e.flash = Math.max(0, e.flash - dt); e.fall = Math.max(0, e.fall - dt * 3);
      if (e.st !== 'up') continue;
      e.slow = Math.max(0, e.slow - dt); e.cd -= dt;
      const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || .01, see = d < 10 && los(e.x, e.y, P.x, P.y);
      const v = { clone: .72, glasses: .62, avatar: 1.2, boss: boss && boss.hp <= 6 ? .9 : .62 }[e.k] * (1 + floorIx * .05) * dt * (e.slow > 0 ? .25 : 1);
      let mx = 0, my = 0;
      if (see) {
        if (e.k === 'glasses') { const want = d < 3 ? -1 : d > 5 ? 1 : 0; mx = dx / d * v * want; my = dy / d * v * want; if (e.cd <= 0) { e.cd = 2.8; shots.push({ k: 'notif', x: e.x, y: e.y, vx: dx / d * 2.9, vy: dy / d * 2.9, life: 4, age: 0 }) } }
        else { mx = dx / d * v; my = dy / d * v }
        if (e.k === 'avatar') { const w = Math.sin(t * 5 + e.bob) * .6; mx += -dy / d * v * w; my += dx / d * v * w }
        if (e.k === 'boss' && e.cd <= 0) { e.cd = e.hp <= 6 ? 2.2 : 3.2; const base = Math.atan2(dy, dx); for (let i = -2; i <= 2; i++) { const a = base + i * .22; shots.push({ k: 'notif', x: e.x, y: e.y, vx: Math.cos(a) * 2.7, vy: Math.sin(a) * 2.7, life: 5, age: 0 }) } }
      } else { if (rnd() < dt * .7) e.wa += rnd() * 3 - 1.5; mx = Math.cos(e.wa) * v * .5; my = Math.sin(e.wa) * v * .5 }
      const r = e.k === 'boss' ? .45 : .25;
      if (can(e.x + mx, e.y, r)) e.x += mx; else e.wa += 1.7;
      if (can(e.x, e.y + my, r)) e.y += my; else e.wa += 1.7;
      if (mx || my) e.walk += dt * 7;
      if (e.k !== 'glasses' && d < (e.k === 'boss' ? 1.05 : .62) && e.cd <= 0) {
        e.cd = 1.6; hurt(e.k === 'boss' ? 18 : e.k === 'avatar' ? 8 : 11);
        const bx = P.x + dx / d * .35, by = P.y + dy / d * .35; if (can(bx, by)) { P.x = bx; P.y = by }
        if (phase !== 'play') return;
      }
    }
    if (boss && boss.st === 'up') { spawnT -= dt; if (spawnT <= 0) { spawnT = 12; if (ents.filter(e => (e.k === 'clone' || e.k === 'avatar') && e.st === 'up').length < 4) { ents.push(foe(rnd() < .5 ? 'clone' : 'avatar', boss.x, boss.y + .9)); note('The Founder calls for help') } } }

    for (const s of shots) {
      s.age += dt; s.life -= dt;
      const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
      if (!open(nx, ny)) { s.life = 0; if (s.mine && s.k === 'pie') { SFX.splat(); burst(s.x, s.y, .4, 8, 'splat') } if (s.mine && s.k === 'phone') { SFX.phone(); burst(s.x, s.y, .4, 6, 'glass') } continue }
      s.x = nx; s.y = ny;
      if (s.mine) { for (const e of ents) if (e.st === 'up' && FOES.includes(e.k) && Math.hypot(e.x - s.x, e.y - s.y) < (e.k === 'boss' ? .7 : .45)) { hit(e, s.k); s.life = 0; break } }
      else if (Math.hypot(P.x - s.x, P.y - s.y) < .35) { s.life = 0; hurt(boss ? 10 : 8); if (phase !== 'play') return }
    }
    shots = shots.filter(s => s.life > 0);
    for (const p of parts) { p.life -= dt; p.vz -= 9 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.z < 0) { p.z = 0; p.vx *= .5; p.vy *= .5; p.vz = 0 } }
    parts = parts.filter(p => p.life > 0);

    const [ex, ey] = exitTile;
    if (Math.hypot(ex + .5 - P.x, ey + .5 - P.y) < 1.15) {
      const freed = ents.filter(e => e.k === 'friend' && e.st === 'free').length;
      if (F.friends >= 6 && !freed) { if (!notes.length) note('Free at least one friend first') }
      else if (F.boss && boss && boss.st === 'up') { if (!notes.length) note('The Founder is blocking the way out') }
      else { phase = 'out'; SFX.exit(); hooks.onFloorExit?.(floorIx, { ...floorStats, will: Math.round(will) }, totals) }
    }
  }

  /* ---------- rendering ---------- */
  function render() {
    const F = FLOORS[floorIx], [FR, FG, FB] = F.fog, FD = F.fogD, half = H / 2, hb = (Math.sin(bob) * 1.5) | 0;
    const dx = Math.cos(P.a), dy = Math.sin(P.a), px = -dy * .66, py = dx * .66;
    const shade = (c, l, f) => { let r = (c & 255) * l, g = ((c >> 8) & 255) * l, b = ((c >> 16) & 255) * l; r = r + (FR - r) * f; g = g + (FG - g) * f; b = b + (FB - b) * f; return 0xff000000 | ((b > 255 ? 255 : b) << 16) | ((g > 255 ? 255 : g) << 8) | (r > 255 ? 255 : r) };
    const fogOf = d => { const f = d / FD; return f >= 1 ? 1 : f * f };
    // floor and ceiling (or sky)
    const ft = FLR[F.floor], ftd = ft.d, ct = F.sky ? null : CEIL[F.ceil], cl = F.sky ? null : CEILLAMP(F.ceil);
    const r0x = dx - px, r0y = dy - py, r1x = dx + px, r1y = dy + py;
    for (let y = 0; y < H; y++) {
      const isF = y > half + hb; const p = isF ? y - half - hb : half + hb - y; if (p < 1) { for (let x = 0; x < W; x++) buf[y * W + x] = 0xff000000 | (FB << 16) | (FG << 8) | FR; continue }
      if (!isF && F.sky) { const sy = Math.min(159, Math.max(0, ((y / (half + hb)) * 150) | 0)); const a0 = (P.a / (Math.PI * 2)) * 1024 * 2; for (let x = 0; x < W; x++) { const sx = ((a0 + (x - W / 2) * 1.2) % 1024 + 1024) % 1024 | 0; buf[y * W + x] = SKYU[sy * 1024 + sx] } continue }
      const rd = (.5 * PROJ) / p, sxs = rd * (r1x - r0x) / W, sys = rd * (r1y - r0y) / W; let fx = P.x + rd * r0x, fy = P.y + rd * r0y; const fog = fogOf(rd), row = y * W;
      for (let x = 0; x < W; x++, fx += sxs, fy += sys) {
        const cx = fx | 0, cy = fy | 0, tx = ((fx - cx) * 64) & 63, ty = ((fy - cy) * 64) & 63;
        const l = LM[(((fy * 4) | 0) * LMW + ((fx * 4) | 0))] || F.amb;
        if (isF) buf[row + x] = shade(ftd[ty * 64 + tx], l, fog);
        else { const lamp = lampAt[cy]?.[cx], tt = lamp ? cl : ct; buf[row + x] = shade(tt.d[ty * 64 + tx], lamp ? 1.15 : l * .9, fog) }
      }
    }
    // walls
    for (let x = 0; x < W; x++) {
      const cam = 2 * x / W - 1, rx = dx + px * cam, ry = dy + py * cam;
      let mx = Math.floor(P.x), my = Math.floor(P.y); const ddx = Math.abs(1 / rx), ddy = Math.abs(1 / ry);
      let sx, sy, sdx, sdy;
      if (rx < 0) { sx = -1; sdx = (P.x - mx) * ddx } else { sx = 1; sdx = (mx + 1 - P.x) * ddx }
      if (ry < 0) { sy = -1; sdy = (P.y - my) * ddy } else { sy = 1; sdy = (my + 1 - P.y) * ddy }
      let side = 0, v = 0; for (let i = 0; i < 100; i++) { if (sdx < sdy) { sdx += ddx; mx += sx; side = 0 } else { sdy += ddy; my += sy; side = 1 } v = cell(mx, my); if (v) break }
      const d = Math.max(.04, side ? sdy - ddy : sdx - ddx); Z[x] = d;
      let wx = side ? P.x + d * rx : P.y + d * ry; wx -= Math.floor(wx); if ((side === 0 && rx < 0) || (side === 1 && ry > 0)) wx = 1 - wx;
      let T;
      if (v === 2) T = WALL.exit; else if (v === 4) T = WALL.hvac;
      else { const k = v.k; T = WALL[k]; if (Array.isArray(T)) T = T[((t * 2) | 0) % 2 ^ ((mx + my) & 1)]; if (k === 'screen' && PHOTOS.length && v.photo % 3) T = PHOTOS[v.photo % PHOTOS.length] }
      const tx = Math.min(63, (wx * 64) | 0), lh = PROJ / d, top = half + hb - lh / 2, y0 = Math.max(0, top | 0), y1 = Math.min(H, (top + lh) | 0);
      const lx = side ? P.x + d * rx : mx + (sx < 0 ? 1.02 : -.02), ly = side ? my + (sy < 0 ? 1.02 : -.02) : P.y + d * ry;
      const l = T.em ? 1 : light(lx, ly) * (side ? .82 : 1), fog = fogOf(d), step = 64 / lh; let ty = (y0 - top) * step;
      for (let y = y0; y < y1; y++, ty += step) buf[y * W + x] = shade(T.d[((ty | 0) & 63) * 64 + tx], l, fog);
    }
    // sprites
    const list = [];
    for (const e of ents) {
      let T, w, h, el = 0;
      if (e.k === 'friend') { T = friendSpr(e.n, e.st === 'caged'); w = .48; h = .96; if (e.st === 'free' && Math.sin(e.walk) > .5) el = .02 }
      else if (FOES.includes(e.k)) {
        const big = e.k === 'boss' ? 1.55 : 1;
        if (e.st === 'up') { T = e.flash > 0 ? SPR[e.k + '_hit'] : SPR[e.k][e.k === 'avatar' ? 0 : (Math.sin(e.walk) > .3 ? 1 : Math.sin(e.walk) < -.3 ? 2 : 0)]; w = T.w / 100 * big; h = T.h / 100 * big; el = e.k === 'avatar' ? .22 + Math.sin(t * 3 + e.bob) * .04 : 0 }
        else if (e.st === 'netted') { T = SPR[e.k + '_netted']; w = T.w / 100 * big; h = T.h / 100 * big }
        else { T = SPR[e.k + '_' + e.st]; w = T.w / 100 * big; h = T.h / 100 * big; el = e.fall * .3 }
      } else if (THING[e.k]) { T = THING[e.k]; w = T.w / 100; h = T.h / 100 }
      if (T) list.push({ x: e.x, y: e.y, T, w, h, el, e });
    }
    for (const s of shots) { const T = THING[s.k]; list.push({ x: s.x, y: s.y, T, w: T.w / 100 * (s.k === 'notif' ? 1.4 : 1), h: T.h / 100 * (s.k === 'notif' ? 1.4 : 1), el: s.mine ? .45 - s.age * .15 : .45 }) }
    for (const p of parts) { const T = THING[p.k]; list.push({ x: p.x, y: p.y, T, w: .035, h: .035, el: p.z }) }
    const inv = 1 / (px * dy - dx * py), labels = [];
    for (const s of list) { const rx = s.x - P.x, ry = s.y - P.y; s.ty = inv * (-py * rx + px * ry); s.tx = inv * (dy * rx - dx * ry) }
    list.sort((a, b) => b.ty - a.ty);
    for (const s of list) {
      if (s.ty < .12) continue;
      const unit = PROJ / s.ty, cx = W / 2 * (1 + s.tx / s.ty), wp = unit * s.w, hp = unit * s.h, bottom = half + hb + unit * (.5 - s.el), top = bottom - hp, left = cx - wp / 2;
      const c0 = Math.max(0, Math.ceil(left)), c1 = Math.min(W - 1, Math.floor(left + wp)), y0 = Math.max(0, Math.ceil(top)), y1 = Math.min(H - 1, Math.floor(bottom));
      if (c0 > c1 || y0 > y1) continue;
      const T = s.T, l = T.em ? 1 : light(s.x, s.y), fog = fogOf(s.ty), sxs = T.w / wp, sys = T.h / hp;
      for (let c = c0; c <= c1; c++) { if (s.ty >= Z[c]) continue; const txp = Math.min(T.w - 1, ((c - left) * sxs) | 0); let typ = (y0 - top) * sys; for (let y = y0; y <= y1; y++, typ += sys) { const px2 = T.d[Math.min(T.h - 1, typ | 0) * T.w + txp]; if ((px2 >>> 24) > 127) buf[y * W + c] = shade(px2, l, fog) } }
      const ci = Math.round(cx); if (s.e?.label && s.ty < 7 && ci >= 0 && ci < W && s.ty < Z[ci]) labels.push([s.e.label, cx, top, s.e]);
    }
    ctx.putImageData(img, 0, 0);
    drawHud(labels);
  }

  /* ---------- HUD (sharp, on its own canvas) ---------- */
  const UI = {};
  function layout() { const w = hud.width, h = hud.height, u = Math.min(w, h) / 100; Object.assign(UI, { w, h, u, stick: [w * .13 + 10 * u, h - 22 * u], fire: [w - (w * .13 + 10 * u), h - 22 * u], swap: [w - (w * .13 + 10 * u), h - 42 * u], phone: [w - 13 * u, 10 * u], map: [w - 31 * u, 10 * u], r: 13 * u }) }
  function T_(s, x, y, size, align = 'left', col = '#fff', font = 'Silkscreen') { hx.font = `${size}px "${font}", "Courier New", monospace`; hx.textAlign = align; hx.lineWidth = Math.max(2, size / 5); hx.strokeStyle = 'rgba(0,0,0,.85)'; hx.strokeText(s, x, y); hx.fillStyle = col; hx.fillText(s, x, y) }
  function drawHud(labels) {
    layout(); const { w, h, u } = UI, sxr = w / W, syr = h / H;
    hx.clearRect(0, 0, w, h); hx.imageSmoothingEnabled = false;
    if (phase === 'title') return;
    // hurt vignette
    if (hurtT > 0) { const g = hx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .3, w / 2, h / 2, Math.max(w, h) * .7); g.addColorStop(0, 'rgba(255,40,30,0)'); g.addColorStop(1, `rgba(255,40,30,${hurtT * .9})`); hx.fillStyle = g; hx.fillRect(0, 0, w, h) }
    // labels over people
    for (const [s, x, y, e] of labels) { const fs = Math.max(11 * dpr, 3.2 * u); T_(s, x * sxr, Math.max(y * syr - 6 * dpr, 30 * u), fs, 'center', e.k === 'friend' ? '#7dffb0' : '#fff', 'Inter') }
    // held item
    const held = HELD.phone; if (held && ammo.phone > 0) { const s = 14 * u / held.width, lift = throwT > 0 ? -throwT * 50 * u : Math.sin(bob) * 1.2 * u; hx.drawImage(held, w * .5 + 6 * u, h - held.height * s * 1.05 + lift, held.width * s, held.height * s) }
    // crosshair
    hx.fillStyle = '#fff'; hx.fillRect(w / 2 - 6 * dpr, h / 2 - dpr, 12 * dpr, 2 * dpr); hx.fillRect(w / 2 - dpr, h / 2 - 6 * dpr, 2 * dpr, 12 * dpr);
    // will
    const bw = 34 * u; hx.fillStyle = 'rgba(0,0,0,.55)'; hx.fillRect(4 * u, 4 * u, bw + 2 * dpr, 4 * u); hx.fillStyle = will > 35 ? '#7dffb0' : '#ff5a4f'; hx.fillRect(4 * u + dpr, 4 * u + dpr, bw * Math.max(0, will) / 100, 4 * u - 2 * dpr);
    T_('WILL ' + Math.max(0, will | 0), 4 * u, 13.5 * u, 3.4 * u);
    T_(`FLOOR ${floorIx + 1} · ${FLOORS[floorIx].name.toUpperCase()}`, 4 * u, 18.5 * u, 3 * u, 'left', '#cfe4ff');
    // compass to the exit
    const [ex, ey] = exitTile, ra = Math.atan2(ey + .5 - P.y, ex + .5 - P.x) - P.a, rr2 = Math.atan2(Math.sin(ra), Math.cos(ra));
    hx.save(); hx.translate(w / 2, 7 * u); hx.rotate(rr2 - Math.PI / 2 + Math.PI / 2); hx.fillStyle = '#0aff6c'; hx.strokeStyle = '#000'; hx.lineWidth = dpr * 2; hx.beginPath(); hx.moveTo(4 * u, 0); hx.lineTo(-2.5 * u, -2.5 * u); hx.lineTo(-2.5 * u, 2.5 * u); hx.closePath(); hx.stroke(); hx.fill(); hx.restore();
    T_('EXIT', w / 2, 14.5 * u, 2.6 * u, 'center', '#0aff6c');
    // boss bar
    const boss = ents.find(e => e.k === 'boss' && e.st === 'up'); if (boss) { const bw2 = 50 * u; hx.fillStyle = 'rgba(0,0,0,.6)'; hx.fillRect(w / 2 - bw2 / 2, 18 * u, bw2, 3 * u); hx.fillStyle = '#ff5a4f'; hx.fillRect(w / 2 - bw2 / 2, 18 * u, bw2 * boss.hp / boss.max, 3 * u); T_('THE FOUNDER', w / 2, 26 * u, 3 * u, 'center') }
    // notifications
    notes.forEach((n, i) => { const y = h * (touchUI ? .62 : .78) - i * 6 * u; const fs = 3.6 * u; hx.font = `600 ${fs}px Inter, Arial`; const tw = hx.measureText(n.s).width + 6 * u; hx.globalAlpha = Math.min(1, n.life * 2); hx.fillStyle = 'rgba(20,20,24,.82)'; rr(hx, w / 2 - tw / 2, y - fs * 1.1, tw, fs * 1.6, fs * .5); hx.fill(); hx.fillStyle = '#ff3b30'; hx.beginPath(); hx.arc(w / 2 - tw / 2 + 2.6 * u, y - fs * .3, 1.1 * u, 0, 7); hx.fill(); hx.fillStyle = '#fff'; hx.textAlign = 'center'; hx.fillText(n.s, w / 2 + u, y); hx.globalAlpha = 1 });
    // ammo
    if (!touchUI) T_(`PHONES ${ammo.phone}`, 4 * u, h - 4 * u, 3.4 * u);
    // phone and map buttons
    btn(UI.phone, 'PHONE', true); btn(UI.map, 'MAP', showMap);
    if (showMap) drawMap();
    if (touchUI && phase === 'play') {
      const [sx, sy] = joy ? [joy.cx0, joy.cy0] : UI.stick, R = UI.r * 1.15;
      hx.strokeStyle = 'rgba(255,255,255,.9)'; hx.lineWidth = 2 * dpr; hx.beginPath(); hx.arc(sx, sy, R, 0, 7); hx.stroke();
      const kx = joy ? sx + Math.max(-R, Math.min(R, joy.x * dpr - joy.ox * dpr)) : sx, ky = joy ? sy + Math.max(-R, Math.min(R, joy.y * dpr - joy.oy * dpr)) : sy;
      hx.fillStyle = joy ? '#fff' : 'rgba(255,255,255,.55)'; hx.beginPath(); hx.arc(kx, ky, R * .4, 0, 7); hx.fill();
      if (!joy) T_('MOVE', sx, sy - R - 2 * u, 2.6 * u, 'center');
      const [fx, fy] = UI.fire; hx.fillStyle = firing ? 'rgba(255,255,255,.95)' : 'rgba(0,0,0,.45)'; hx.beginPath(); hx.arc(fx, fy, UI.r, 0, 7); hx.fill(); hx.strokeStyle = '#fff'; hx.stroke();
      const ic = HELD.phone, s2 = UI.r * .75 / ic.height; hx.drawImage(ic, fx - ic.width * s2 / 2, fy - ic.height * s2 / 2 - 2 * u, ic.width * s2, ic.height * s2);
      T_(`${ammo.phone}`, fx, fy + UI.r * .66, 3 * u, 'center', firing ? '#000' : '#fff');
    }
    if (phase === 'lost') { hx.fillStyle = 'rgba(0,0,0,.75)'; hx.fillRect(0, 0, w, h); T_('YOU SCROLLED FOR 3 HOURS', w / 2, h / 2, 6 * u, 'center', '#ff5a4f'); T_('Back to the start of this floor', w / 2, h / 2 + 8 * u, 3.4 * u, 'center', '#fff', 'Inter') }
    if (phase === 'out') { hx.fillStyle = 'rgba(0,0,0,.4)'; hx.fillRect(0, 0, w, h) }
  }
  function btn([x, y], s, on) { const u = UI.u, fs = 2.8 * u; hx.font = `${fs}px Silkscreen, monospace`; const tw = hx.measureText(s).width + 4 * u, bh = 6.5 * u; hx.fillStyle = on ? '#fff' : 'rgba(0,0,0,.55)'; hx.fillRect(x - tw / 2, y - bh / 2, tw, bh); hx.strokeStyle = '#fff'; hx.lineWidth = dpr; hx.strokeRect(x - tw / 2, y - bh / 2, tw, bh); hx.fillStyle = on ? '#000' : '#fff'; hx.textAlign = 'center'; hx.fillText(s, x, y + fs * .38); UI['hit_' + s] = [x - tw / 2, y - bh / 2, tw, bh] }
  function inBtn(s, x, y) { const b = UI['hit_' + s]; return b && x >= b[0] - 6 && x <= b[0] + b[2] + 6 && y >= b[1] - 6 && y <= b[1] + b[3] + 6 }
  function drawMap() {
    const { w, u } = UI, mw = MAP[0].length, mh = MAP.length, s = Math.floor(Math.min(36 * u / mw, 36 * u / mh)), ox = w - mw * s - 4 * u, oy = 17 * u;
    hx.fillStyle = 'rgba(0,0,0,.8)'; hx.fillRect(ox - 4, oy - 4, mw * s + 8, mh * s + 8);
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) { const v = MAP[y][x]; if (!seen[y][x] && v !== 2) continue; hx.fillStyle = v === 2 ? '#0aff6c' : v ? '#1877f2' : '#3a404c'; hx.fillRect(ox + x * s, oy + y * s, s, s) }
    for (const e of ents) if (e.k === 'friend' && seen[Math.floor(e.y)]?.[Math.floor(e.x)]) { hx.fillStyle = '#7dffb0'; hx.fillRect(ox + e.x * s - 2, oy + e.y * s - 2, 4, 4) }
    hx.fillStyle = '#fff'; hx.beginPath(); hx.arc(ox + P.x * s, oy + P.y * s, Math.max(2, s * .35), 0, 7); hx.fill();
  }

  let fpsAcc = 0, fpsN = 0;
  function frame(ts) {
    const dt = Math.min(.05, (ts - last) / 1000 || .016); last = ts;
    const t0 = performance.now(); update(dt); render(); const ms = performance.now() - t0;
    fpsAcc += ms; if (++fpsN === 60) { if (fpsAcc / 60 > 22 && H > 180) { H = Math.round(H * .85); W = Math.round(W * .85); PROJ *= .85; view.width = W; view.height = H; img = ctx.createImageData(W, H); buf = new Uint32Array(img.data.buffer); Z = new Float32Array(W) } fpsAcc = 0; fpsN = 0 }
    requestAnimationFrame(frame);
  }

  /* ---------- input ---------- */
  const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  addEventListener('keydown', e => {
    if (typing(e)) return; keys[e.code] = true;
    if (e.code === 'Space') { e.preventDefault(); if (phase === 'play') throwIt() }
    if (e.code === 'KeyM') toggleMap();
    if (e.code === 'KeyP' || e.code === 'Tab') { e.preventDefault(); hooks.onPhone?.() }
    if (e.code.startsWith('Arrow')) e.preventDefault();
  });
  addEventListener('keyup', e => { keys[e.code] = false });
  addEventListener('blur', () => { keys = {}; firing = null; joy = null });
  const toHud = e => { const r = hud.getBoundingClientRect(); return [(e.clientX - r.left) * dpr, (e.clientY - r.top) * dpr] };
  hud.addEventListener('pointerdown', e => {
    ac(); if (e.pointerType === 'touch') touchUI = true;
    const [x, y] = toHud(e); e.preventDefault();
    if (inBtn('PHONE', x, y)) return hooks.onPhone?.();
    if (inBtn('MAP', x, y)) return toggleMap();
    if (phase !== 'play' || paused) return;
        hud.setPointerCapture(e.pointerId);
    if (e.pointerType !== 'touch' && !touchUI) { if (!locked) hud.requestPointerLock?.()?.catch?.(() => { }); firing = e.pointerId; throwIt(); return }
    if (x < UI.w * .5 && !joy) { const near = Math.hypot(x - UI.stick[0], y - UI.stick[1]) < UI.r * 2.5; const [cx0, cy0] = near ? UI.stick : [x, y]; joy = { id: e.pointerId, ox: cx0 / dpr + hud.getBoundingClientRect().left, oy: cy0 / dpr + hud.getBoundingClientRect().top, x: e.clientX, y: e.clientY, cx0, cy0 }; return }
    firing = e.pointerId; throwIt();
  });
  hud.addEventListener('pointermove', e => { if (joy && e.pointerId === joy.id) { joy.x = e.clientX; joy.y = e.clientY } });
  addEventListener('mousemove', e => { if (locked && phase === 'play' && !paused) P.a += e.movementX * .0026 });
  document.addEventListener('pointerlockchange', () => { locked = document.pointerLockElement === hud });
  const endP = e => { if (joy && e.pointerId === joy.id) joy = null; if (firing === e.pointerId) firing = null };
  hud.addEventListener('pointerup', endP); hud.addEventListener('pointercancel', endP);
  function setAmmo(k) { sel = k; hooks.onAmmo?.() }
  const nextAmmo = () => { const o = ['pie', 'net', 'phone']; for (let i = 1; i <= 3; i++) { const k = o[(o.indexOf(sel) + i) % 3]; if (ammo[k] > 0) return k } return sel };
  function toggleMap() { showMap = !showMap }

  build(0); requestAnimationFrame(frame);
  return {
    throwIt, setAmmo, toggleMap,
    start() { ac(); phase = 'play'; paused = false; startHum(FLOORS[floorIx].arena ? 'roof' : FLOORS[floorIx].name); note(floorIx === 0 ? 'Find the green EXIT sign' : FLOORS[floorIx].name) },
    pause(v) { paused = v; keys = {}; firing = null; joy = null; if (v && document.pointerLockElement) document.exitPointerLock() },
    get ammo() { return ammo }, get sel() { return sel }, get floor() { return floorIx }, get totals() { return totals }, get phase() { return phase },
    next() { floorIx = (floorIx + 1) % FLOORS.length; build(floorIx); phase = 'play'; paused = false; note('Floor ' + (floorIx + 1) + ': ' + FLOORS[floorIx].name) },
    goto(i) { floorIx = i; build(i); phase = 'play' },
    rebuild() { build(floorIx) },
    setPhotos(imgs) { PHOTOS = imgs.slice(0, 16).map(b => tex(mk(x => { x.fillStyle = '#0a0a0c'; x.fillRect(0, 0, 64, 64); x.imageSmoothingEnabled = true; const s = Math.min(b.width, b.height); x.drawImage(b, (b.width - s) / 2, (b.height - s) / 2, s, s, 4, 4, 56, 52) }), true)) },
    restore(s) { if (s?.totals) totals = Object.assign(totals, s.totals); ammo = { phone: Math.max(10, s?.ammo?.phone | 0) }; if (Number.isInteger(s?.floor)) { floorIx = s.floor % FLOORS.length; build(floorIx) } },
    snapshot() { return { totals, ammo, floor: floorIx } },
    get _P() { return P }, get _ents() { return ents }, get _MAP() { return MAP }, set _will(v) { will = v }
  };
}
