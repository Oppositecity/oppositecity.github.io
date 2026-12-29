/* The voices of WORD CITY. Off until Sound is pressed. Each substance has its own voice, and
   the pitch follows how deep you are, stepping through a seven-limit just scale (no equal
   temperament): BRICK knocks, GLASS rings, WATER burbles, STEEL hums in partials that are not
   whole multiples, WOOD is hollow, CONCRETE and SAND hiss, AIR breathes, the city drones.
   The definitions at the bottom of the words go quiet and high. */
(() => {
'use strict';
const STEP = [1, 8 / 7, 7 / 6, 4 / 3, 3 / 2, 14 / 9, 7 / 4];   // a seven-limit scale
let ac = null, on = false, parts = null, last = 0, knockAt = 0, cur = {};
const btn = document.getElementById('sound');
function start() {
  ac = new (window.AudioContext || window.webkitAudioContext)(); const out = ac.createGain(); out.gain.value = 0; out.connect(ac.destination);
  const noise = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = ac.createBufferSource(); src.buffer = noise; src.loop = true; src.start();
  const g = () => { const x = ac.createGain(); x.gain.value = 0; x.connect(out); return x; };
  const osc = (type, to) => { const o = ac.createOscillator(); o.type = type; o.connect(to); o.start(); return o; };
  const band = (q, to) => { const f = ac.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q; src.connect(f); f.connect(to); return f; };
  const pad = g(), ring = g(), hum = g(), hiss = g(), burble = g(), breath = g(), hollow = g(), knock = g();
  parts = {out, pad, ring, hum, hiss, burble, breath, hollow, knock,
    o: {pad: [osc('sine', pad), osc('sine', pad), osc('triangle', pad)], ring: [osc('sine', ring), osc('sine', ring)], hum: [osc('sine', hum), osc('sine', hum), osc('sine', hum)]},
    f: {hiss: band(.7, hiss), burble: band(9, burble), breath: band(.4, breath), hollow: band(18, hollow), knock: band(6, knock)}};
  parts.f.hiss.type = 'highpass';
}
const SET = { // which voices each build wakes, and how loud
  scene: {pad: .5}, tube: {pad: .45}, level: {pad: .4}, courses: {pad: .25, knock: .9}, glass: {ring: .35, pad: .15}, water: {burble: .55, pad: .2},
  steel: {hum: .32, pad: .1}, wood: {hollow: .6, pad: .2}, concrete: {hiss: .22, pad: .25}, sand: {hiss: .3, pad: .1}, air: {breath: .5, pad: .15}};
function frame(h) {
  if (!on || !ac) return; const now = ac.currentTime; if (now - last < .1) return; last = now;
  const idea = h.kind === 'idea', depth = Math.max(0, h.depth), oct = Math.floor(depth / 7) % 3, f0 = 55 * STEP[depth % 7] * (1 << oct) * (idea ? 4 : 1) * (h.night > .5 ? .75 : 1);
  const want = SET[h.build] || SET.tube, T = .35, P = parts;
  for (const k of ['pad', 'ring', 'hum', 'hiss', 'burble', 'breath', 'hollow']) P[k].gain.setTargetAtTime((want[k] || 0) * (idea ? .4 : 1), now, T);
  const set = (o, f) => o.frequency.setTargetAtTime(f, now, .2);
  set(P.o.pad[0], f0); set(P.o.pad[1], f0 * 3 / 2); set(P.o.pad[2], f0 * 2);
  set(P.o.ring[0], f0 * 8); set(P.o.ring[1], f0 * 8 * 7 / 4); P.ring.gain.setTargetAtTime((want.ring || 0) * (.6 + .4 * Math.sin(now * 5)), now, .05);
  set(P.o.hum[0], f0 * 2); set(P.o.hum[1], f0 * 2 * 2.76); set(P.o.hum[2], f0 * 2 * 5.4);
  P.f.burble.frequency.setTargetAtTime(f0 * 6 * (1 + .45 * Math.sin(now * 3.1) * Math.sin(now * 1.3)), now, .05); P.f.hollow.frequency.setTargetAtTime(f0 * 3, now, .2);
  P.f.hiss.frequency.setTargetAtTime(f0 * 40, now, .2); P.f.breath.frequency.setTargetAtTime(f0 * 10 * (1 + .3 * Math.sin(now * .7)), now, .3);
  if (want.knock && now > knockAt) { knockAt = now + .45 + Math.random() * .5; P.f.knock.frequency.setValueAtTime(f0 * 4, now); P.knock.gain.cancelScheduledValues(now); P.knock.gain.setValueAtTime(want.knock, now); P.knock.gain.exponentialRampToValueAtTime(.0001, now + .09); }
  P.out.gain.setTargetAtTime(h.moving ? .2 : .14, now, .5); cur = {f0, build: h.build};
}
btn.onclick = async () => { if (!ac) start(); on = !on; btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'Sound on' : 'Sound off'; if (on) await ac.resume(); else { parts.out.gain.setTargetAtTime(0, ac.currentTime, .1); setTimeout(() => !on && ac.suspend(), 400); } };
window.VOICE = {frame, state: () => ({on, ...cur})};
})();
