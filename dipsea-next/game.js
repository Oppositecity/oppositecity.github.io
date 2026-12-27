import * as T from './lib/three.module.js';
import { GLTFLoader } from './lib/loaders/GLTFLoader.js';
import { clone } from './lib/utils/SkeletonUtils.js';
import { FULL, FORKS, branch, forkAt, sec, SECTIONS, TOTAL, FINISH, SCALE, HAZARDS, BRIDGES, par, yAt, heading, place, ground, foot, secAt, onBridge, rng, clamp, smooth, lerp } from './course.js';
import { U, NR, lit } from './light.js';
import { makeDeep } from './deep.js';
const DIRECT = true;
import { buildWorld, loader } from './world.js';
import { runnerMaterial } from './runner.js';
import { makeSound } from './sound.js';

const $ = i => document.getElementById(i), store = { get(k) { try { return localStorage.getItem('deepsea-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('deepsea-' + k, v); } catch { } } };
let detail = store.get('detail') || 'auto'; const coarse = matchMedia('(pointer:coarse)').matches, high = detail === 'high' || (detail === 'auto' && !coarse), Q = { high, min: detail === 'lowest' };
const R = new T.WebGLRenderer({ canvas: $("c"), antialias: DIRECT, powerPreference: 'high-performance' }); R.toneMapping = T.NoToneMapping; R.outputColorSpace = T.LinearSRGBColorSpace; R.shadowMap.enabled = !DIRECT; R.shadowMap.type = T.PCFShadowMap; R.setClearColor(0x01060a, 1);
const scene = new T.Scene(), cam = new T.PerspectiveCamera(75, 1, .07, 7000), post = { u: { uExp: {}, uFade: U.uFade, uSpeed: {}, uHurt: {}, uPulse: {}, uVP: { value: new T.Vector2() } }, size(w, h) { cam.pxh = h; }, render(a, b) { R.render(a, b); } }, snd = makeSound();
const sun = new T.DirectionalLight(0xffe2b8, 5.6), hemi = new T.HemisphereLight(0xb9d2ee, 0x5a4c36, 1.75); hemi.intensity = .05; hemi.color.set(0x4f9fc0); hemi.groundColor.set(0x0a2028); scene.add(hemi); const deep = makeDeep(scene, Q); sun.castShadow = !DIRECT; sun.shadow.mapSize.setScalar(Q.high ? 2048 : 1024); Object.assign(sun.shadow.camera, { left: -24, right: 24, top: 24, bottom: -24, near: 1, far: 130 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .05;
loader.onProgress = (u, a, b) => { if (!ready) $('go').textContent = `Loading ${Math.round(a / b * 90)}%`; };
const world = buildWorld(scene, Q);

// ---------- people
const SK = [0xc99072, 0x8a5a3c, 0xd9a585, 0x6b4430, 0xb57f5e, 0xe0b094], TOP = [0x2f6f8f, 0xb8c4c0, 0xa83c2c, 0x1f3f2f, 0xd8a93a, 0x3a3a48, 0x7fa3b8, 0xc4642e, 0x5a2f4a], SH = [0x16161c, 0x20304a, 0x2b2b2b, 0x3c1f22, 0x2a3a2a], HA = [0x120c08, 0x4a3018, 0x8c8a86, 0x2a1a10, 0xa07840, 0xb9b6b0], SO = [0xb0422a, 0x4a7090, 0x6f8f3a, 0x8a8a8a, 0xc08020];
const people = [], bodies = []; let me, gl;
const pick = (a, r) => a[Math.floor(r() * a.length)];
function body(o) { const g = clone(gl.scene); let mesh; g.traverse(q => { if (q.isSkinnedMesh) mesh = q; }); mesh.material = lit(runnerMaterial(o), 'run', {}); mesh.frustumCulled = false; mesh.castShadow = !Q.min; mesh.receiveShadow = true; const m = new T.AnimationMixer(g), a = {}; for (const c of gl.animations) { a[c.name] = m.clipAction(c); a[c.name].play(); a[c.name].setEffectiveWeight(c.name === 'run' ? 1 : 0); } const bones = {}; g.traverse(q => { if (q.isBone) bones[q.name.replace(/^mixamorig:?/, '')] = q; }); return { g, mesh, m, a, bones }; }
const gait = (b, v) => { const run = smooth(1.1, 2.3, v), idle = 1 - smooth(.05, .5, v); b.a.run.setEffectiveWeight(run); b.a.idle.setEffectiveWeight(idle * (1 - run)); b.a.walk.setEffectiveWeight((1 - idle) * (1 - run)); b.a.run.timeScale = .72 + v * .072; b.a.walk.timeScale = .6 + v * .5; };
const FIELD = FULL ? 240 : 60, DR = FULL ? .33 : 1;
function cast() {
  people.length = 0; const r = rng(2026);
  // the field: slower runners with head starts, spread up the trail
  const F = FIELD - 1; for (let i = 0; i < F; i++) { const q = i / F; people.push({ lane: r() < .55 ? 1 : 0, run: 1, s: 5 + Math.pow(q, 1.25) * (FULL ? 3400 : 640) + r() * 5, u: (r() - .3) * .9, v0: 2.95 + q * .62 + r() * .5, v: 0, side: 0, ask: 0, t: r() * 9, k: i, past: 0 }); }
  const crowd = (a, b, n, off) => { for (let i = 0; i < n; i++) { const s = lerp(a, b, (i + r() * .8) / n), sd = r() < .5 ? -1 : 1, u = sd * (par('w', s) + off + r() * 1.1); people.push({ s, u, sd, t: r() * 9, k: 100 + people.length, cheer: r() < .6 ? 1 + (r() * 2 | 0) : 0 }); } };
  crowd(6, 46, 13, .6); crowd(60, 64, 3, 1); { const c = sec('cardiac'); crowd(c.s0 + c.len * .72, c.s0 + c.len * .72 + 20, 7, .5); if (FULL) { crowd(sec('steps1').s0 - 30, sec('steps1').s0 - 4, 8, .7); crowd(sec('windy').s0 + 60, sec('windy').s0 + 90, 8, .6); crowd(sec('creek').s0 + 10, sec('creek').s0 + 40, 8, .7); crowd(sec('insult').s1 - 20, sec('insult').s1, 6, .5); } } crowd(FINISH - 60, FINISH + 7, 44, .4);
}
const S = { s: 0, u: .4, v: 0, eff: .6, tu: .4, acc: 0, lane: 0, off: 0, hr: 96, legs: 1, y: 0, air: 0, vy: 0, hop: 0, phase: 0, step: 0, clock: 0, stum: 0, fall: 0, roll: 0, pitch: 0, look: 0, mode: 'title', place: 60, passed: 0, tq: 0, exp: 2, from: 0, t: 0, call: -9, ping: -99, sec: null, hits: 0, fade: 1, cy: 0, blocked: 0 };
let ready = false;
const pt = {}, pv = new T.Vector3();
function attach(dt) { // hand the few available bodies to whoever is closest
  const lim = Q.high ? 95 : 65, near = people.filter(p => p.s > S.s - 5 && p.s < S.s + lim).sort((a, b) => Math.abs(a.s - S.s) - Math.abs(b.s - S.s)).slice(0, bodies.length), keep = new Set(near);
  for (const b of bodies) if (b.p && !keep.has(b.p)) { b.p.b = null; b.p = null; b.g.visible = false; }
  for (const p of near) if (!p.b) { const b = bodies.find(b => !b.p); if (!b) break; b.p = p; p.b = b; b.g.visible = true; const r = rng(p.k + 7), k = b.mesh.material.userData.u; k.uSkin.value.set(pick(SK, r)); k.uTop.value.set(pick(TOP, r)); k.uShort.value.set(pick(SH, r)); k.uHair.value.set(pick(HA, r)); k.uShoe.value.set(pick(SO, r)); k.uTee.value = p.run ? (r() < .35 ? 1 : 0) : r() < .8 ? 1 : 0; k.uCap.value = r() < .35 ? 1 : 0; const w = .92 + r() * .16, h = .93 + r() * .12; b.g.scale.set(w * h, h, w * h); b.m.setTime(p.t); }
  for (const p of near) { const b = p.b; if (!b) continue; place(p.s, p.u, pt); const y = p.run ? foot(p.s, p.u) : ground(p.s, p.u); p.y = p.y == null || Math.abs(p.y - y) > 1.5 ? y : lerp(p.y, y, 1 - Math.exp(-dt * 13)); b.g.position.set(pt.x, p.y, pt.z); b.g.rotation.set(0, p.run ? Math.PI - pt.h - (p.dir || 0) : -pt.h + (p.sd > 0 ? -Math.PI / 2 : Math.PI / 2) - p.sd * .5, 0); if (p.run) b.g.rotation.order = 'YXZ', b.g.rotation.x = .06 + par('sl', p.s) * .22; gait(b, p.run ? p.v : 0); b.m.update(dt * (p.run ? 1 : 1)); if (p.cheer) { const w = Math.sin(S.t * 9 + p.k) * .22, B = b.bones; for (const n of p.cheer > 1 ? ['Left', 'Right'] : ['Right']) { const sg = n === 'Left' ? 1 : -1; B[n + 'Arm'].rotation.set(-.2, 0, sg * (.75 + w)); B[n + 'ForeArm'].rotation.set(0, 0, sg * (.5 - w)); } } }
}
// ---------- running
function hop() { if (S.mode === 'run' && !S.fall && S.y < .02) { S.vy = 2.35; S.hop = 1; S.hopped = 1; navigator.vibrate?.(8); } }
function call() { if (S.mode !== 'run') return; S.call = S.t; S.ping = S.t; snd.ping(); $('left').classList.add('on'); setTimeout(() => $('left').classList.remove('on'), 500); for (const p of people) if (p.run && !p.past && p.s > S.s && p.s < S.s + 9) p.ask = S.t + .25 + (p.k % 5) * .09; }
function sim(dt, auto) {
  S.t += dt; const sl = par('sl', S.s), w = par('w', S.s), c = secAt(S.s);
  if (auto) { S.eff = .55; S.tu = Math.sin(S.t * .23) * w * .35; }
  let base = (2.5 + S.eff * 3.9) * (FULL ? .94 : 1); base *= .55 + .45 * Math.sqrt(S.legs); const g = sl > 0 ? 1 / (1 + 2.2 * sl) : 1 + Math.min(.62, -sl * 1.9) * (.35 + S.eff * .9); let want = base * g; if (c.steps) want *= sl > 0 ? .92 : .84;
  if (S.s > FINISH) want = Math.max(0, 3.2 - (S.s - FINISH) * .22);
  if (S.stum > 0) { S.stum -= dt; want *= .5; } if (S.fall > 0) { S.fall -= dt; want = 0; }
  S.blocked = 0; for (const p of people) if (p.run) { const d = p.s - S.s; if (d > 0 && d < 1.25 && Math.abs(p.u - S.u) < (p.ask && S.t > p.ask + .5 && S.t < p.ask + 5 ? .34 : .56)) { want = Math.min(want, p.v * .97); S.blocked = 1; if (d < .6) S.v = Math.min(S.v, p.v); } if (auto && d > 0 && d < 7) { p.ask ||= S.t; } }
  if (S.mode === 'count') want = 0;
  const bl0 = branch(S.s), k0 = (heading(S.s + 1) - heading(S.s - 1)) / 2; S.lane = bl0 > .2 && S.u > bl0 / 2 ? 1 : 0;
  S.off = Math.max(0, Math.min(Math.abs(S.u), bl0 > .2 ? Math.abs(S.u - bl0) : 1e9) - w); const wet = BRIDGES.some(b => S.s > b.s0 + 2 && S.s < b.s1 - 2) && Math.abs(S.u) > .95;
  if (S.off > .15 && !auto) { want *= lerp(.68, .86, par('turf', S.s)) * (1 - .12 * smooth(2, 10, S.off)); if (wet) want *= .6; }
  S.v = lerp(S.v, want, 1 - Math.exp(-dt * (want < S.v ? 2.6 : 1.5))); { const db = S.lane ? (branch(S.s + 1) - branch(S.s - 1)) / 2 : 0, len = Math.max(.35, Math.hypot(1 - S.u * k0, db)), b0 = branch(S.s); S.s = Math.min(S.s + S.v * dt / len, TOTAL - 45); if (S.lane) { const d = branch(S.s) - b0; S.u += d; S.tu += d; S.acc += d; } S.dir = lerp(S.dir || 0, Math.atan(db), 1 - Math.exp(-dt * 5)); }
  const rail = secAt(S.s).steps && !secAt(S.s).stone; S.tu = auto ? clamp(S.tu, -w + .18, w - .18) : clamp(S.tu, rail ? -w + .1 : -38, 38); const pu = S.u; S.u += clamp(S.tu - S.u, -dt * 3, dt * 3) * (S.fall > 0 ? 0 : 1); S.roll = lerp(S.roll, -(S.u - pu) / Math.max(dt, .001) * .03, 1 - Math.exp(-dt * 6));
  if (!auto && S.mode === 'run') { let bump = 0; world.hit(S.s, S.u, (ds, du, R) => { const push = Math.sqrt(Math.max(0, R * R - ds * ds)) - Math.abs(du), sg = du > 0 ? -1 : 1; if (ds > 0 && Math.abs(du) < R * .45) bump = 1; S.u += sg * Math.min(push, dt * 5 + .02); S.tu = sg > 0 ? Math.max(S.tu, S.u) : Math.min(S.tu, S.u); });
    if (bump && S.v > 1.6 && S.t - (S.bt || -9) > .8) { S.bt = S.t; S.hits++; snd.hit(); navigator.vibrate?.(60); S.pitch -= .07; S.roll += .08; if (S.v > 5) { S.fall = 1.3; say('Ran into a trunk', 'Up. Keep moving.'); } S.v *= .25; S.legs = clamp(S.legs - .03); } else if (bump) S.v = Math.min(S.v, 1.1);
    const cell = Math.floor(S.s / 1.3) * 91 + Math.floor(S.u / 1.1); if (S.off > .5 && cell !== S.cell && S.y < .05) { const h = Math.abs(Math.sin(cell * 12.9898) * 43758.5453) % 1; if (h < .035 && S.v > 3.6) { S.stum = .6; S.v *= .6; S.pitch -= .07; S.roll += (h < .017 ? -.09 : .09); S.legs = clamp(S.legs - .02); S.hits++; snd.hit(); } } S.cell = cell; }
  // heart and legs
  const load = clamp(S.v / Math.max(.1, base * g), .3, 1), goal = clamp(92 + S.eff * 74 * load + Math.max(0, sl) * 95 - Math.max(0, -sl) * 45, 92, 197); S.hr = lerp(S.hr, S.v < .5 ? 96 : goal, 1 - Math.exp(-dt / 7)); S.legs = clamp(S.legs - (S.off > .15 && !auto ? dt * .004 * DR : 0) - Math.max(0, S.hr - 168) * dt * .00125 * DR + Math.max(0, 158 - S.hr) * dt * .0007 * Math.sqrt(DR) - Math.max(0, S.v - 6) * Math.max(0, -sl) * dt * .02 * DR);
  // hop and hazards
  if (S.y > 0 || S.vy > 0) { S.vy -= 3.6 * dt; S.y += S.vy * dt; if (S.y <= 0) { S.y = 0; S.vy = 0; S.pitch -= .035; snd.step(surf(), 6); S.cy = -.07; } }
  const adv = S.v * dt; for (const h of HAZARDS) if (h.s > S.s - adv - .001 && h.s <= S.s && Math.abs(S.u - h.u) < h.hw + .1 && !S.lane && !auto) { if (S.y > .10 || S.v < (h.kind === 'root' ? 3.0 : 1.7)) continue; S.hits++; if (S.v > 6.6 || (h.kind === 'log' && S.v > 4)) { S.fall = 1.5; S.legs = clamp(S.legs - .10); S.v *= .2; say(h.kind === 'root' ? 'Caught a root' : h.kind === 'log' ? 'Clipped a log' : 'Turned on a rock', 'Up. Keep moving.'); } else { S.stum = .7; S.v *= .62; S.legs = clamp(S.legs - .035); } snd.hit(); navigator.vibrate?.([40, 30, 60]); S.pitch -= .10; S.roll += (Math.random() - .5) * .18; }
  // the field
  let ahead = 0; for (const p of people) if (p.run) { const ps = par('sl', p.s), pw = par('w', p.s); p.v = lerp(p.v || 0, S.mode === 'count' ? 0 : p.v0 * (ps > 0 ? 1 / (1 + 2.9 * ps) : 1 - ps * .8) * (p.ask && S.t > p.ask && S.t < p.ask + 2.6 ? .6 : 1) * (p.past ? .86 : 1), 1 - Math.exp(-dt * 2)); { const db = p.lane ? (branch(p.s + 1) - branch(p.s - 1)) / 2 : 0; p.s += p.v * dt / Math.hypot(1, db); p.dir = Math.atan(db); } if (p.s > FINISH + 30) { p.s = FINISH + 30; p.v = 0; p.u = lerp(p.u, 3.2, dt); } p.u -= p.b0 || 0; const lane = p.ask && S.t > p.ask && S.t < p.ask + 4.5 ? pw - .12 : Math.sin(p.t + p.s * .05) * pw * .28 + pw * .22; p.u += clamp(lane - p.u, -dt * 1.1, dt * 1.1); p.b0 = p.lane ? branch(p.s) : 0; p.u += p.b0; if (p.s > S.s) ahead++; else if (!p.past && S.mode === 'run') { p.past = 1; if (p.start) S.passed++; } p.start = p.start || p.s > S.s; }
  S.place = ahead + 1; if (S.mode === 'run') { S.clock += dt * (FULL ? 1 : SCALE); if (S.s >= FINISH) finish(); }
  // stride: a footfall every half cycle
  const cad = S.v > .2 ? (S.v < 2.1 ? .9 : 1.28) + S.v * .045 : 0; S.phase += cad * dt; const st = Math.floor(S.phase * 2); if (st !== S.step) { S.step = st; if (S.y < .02 && S.v > .6) { snd.step(surf(), S.v); S.jolt = .010 + S.v * .0034 + Math.max(0, -sl) * .03; S.jr = (Math.random() - .5) * .012; } }
  for (const f of FORKS) if (S.mode === 'run' && S.fk !== f && S.s > f.s0 - 26 && S.s < f.s0 + 6) { S.fk = f; say('The trail forks', `Left: ${f.left}, short and steep. Right: ${f.right}, longer and smoother.`); }
  if (S.mode === 'run' && c !== S.sec) { S.sec = c; peek = S.t + 4.5; if (c.note) say(c.name, c.note); if (FULL && S.t - (S.sv || -99) > 8) save(); }
  if (FULL && S.mode === 'run' && S.t - (S.sv || 0) > 20) save();
}
function save() { S.sv = S.t; store.set('run', JSON.stringify({ s: S.s, clock: S.clock, legs: S.legs, hr: S.hr, passed: S.passed, hits: S.hits, from: S.from, p: people.filter(p => p.run).map(p => Math.round(p.s * 10) / 10 + (p.past ? 'p' : '')) })); }
const surf = () => S.off > .2 ? BRIDGES.some(b => S.s > b.s0 + 1 && S.s < b.s1 - 1) ? 'water' : 'brush' : onBridge(S.s) ? 'wood' : par('asph', S.s) > .5 || (secAt(S.s).steps && !secAt(S.s).stone) ? 'road' : 'dirt';
const fwd = new T.Vector3(), eul = new T.Euler(0, 0, 0, 'YXZ');
function view(dt) {
  const s = S.s, u = S.u; place(s, u, pt); const fy = foot(s, u); S.fy = S.fy == null || Math.abs(S.fy - fy) > 2 ? fy : lerp(S.fy, fy, 1 - Math.exp(-dt * 9)); S.cy = lerp(S.cy, 0, 1 - Math.exp(-dt * 7));
  const k = smooth(.2, 2.5, S.v) * (S.y > .02 ? .2 : 1), a = S.phase * Math.PI * 2, bob = (Math.abs(Math.sin(a)) - .6) * (.030 + S.v * .003) * k, sway = Math.sin(a) * .026 * k; const fd = S.fall > 0 ? Math.sin(clamp(S.fall / 1.5) * Math.PI) : 0;
  const slA = (S.off > .3 || S.lane ? ground(s + 5.5, u + Math.tan(S.dir || 0) * 5.5) - ground(s, u) : foot(s + 5.5, u * .8) - foot(s, u)) / 5.5, h0 = heading(s), h1 = heading(s + 9) + (S.dir || 0), portrait = innerHeight > innerWidth; S.look = lerp(S.look, slA, 1 - Math.exp(-dt * 2.5)); S.pitch = lerp(S.pitch, 0, 1 - Math.exp(-dt * 4)); S.yaw = lerp(S.yaw ?? h1, h1, 1 - Math.exp(-dt * 3));
  S.jolt = (S.jolt || 0) * Math.exp(-dt * 11); S.jr = (S.jr || 0) * Math.exp(-dt * 8); const br = Math.sin(S.t * (1.6 + (S.hr - 90) * .035)) * smooth(110, 190, S.hr); S.turn = lerp(S.turn || 0, S.tu - S.u, 1 - Math.exp(-dt * 7)); const ex = Math.cos(pt.h) * sway, ez = Math.sin(pt.h) * sway; cam.position.set(pt.x + ex, S.fy + 1.66 + bob + S.y + S.cy - S.jolt * (1.5 + Math.min(1.5, S.off)) + br * .006 - fd * .95, pt.z + ez);
  eul.set(Math.atan(S.look) * .72 - .135 + S.pitch - S.jolt * .75 + br * .005 - Math.abs(Math.cos(a)) * .012 * k - fd * .55, -S.yaw - S.turn * .13 + Math.sin(a) * .008 * k, S.roll - S.turn * .035 + S.jr - Math.sin(a) * .011 * k + fd * .35); cam.quaternion.setFromEuler(eul); cam.fov = (portrait ? 79 : 62) + S.v * .9; cam.updateProjectionMatrix();
  const hu = smooth(172, 196, S.hr) + (1 - S.legs) * .35; post.u.uHurt.value = clamp(hu) * .8; post.u.uPulse.value = clamp(hu) * (.35 + .65 * Math.pow(.5 + .5 * Math.sin(S.t * S.hr / 60 * 6.283), 3)); post.u.uSpeed.value = S.v / 5.5; post.u.uVP.value.set(.5, .5 - S.look * .1); post.u.uFade.value = S.fade;
  const cn = par('can', clamp(s + 3, 0, TOTAL)); S.exp = lerp(S.exp, lerp(.80, 3.05, smooth(.05, .8, cn)), 1 - Math.exp(-dt * .95)); post.u.uExp.value = S.exp; 
  if (me) { me.g.position.set(pt.x - Math.sin(S.yaw) * .10, S.fy + S.y + S.cy * .7 - fd * .95 + .045, pt.z + Math.cos(S.yaw) * .10); me.g.rotation.set(.07, Math.PI - S.yaw, 0, 'YXZ'); gait(me, S.v); const run = me.a.run; run.timeScale = 0; run.time = ((S.phase + .12) % 1) * run.getClip().duration; me.a.walk.timeScale = 0; me.a.walk.time = (S.phase % 1) * me.a.walk.getClip().duration; me.m.update(dt); me.g.visible = fd < .15; }
  U.uTime.value = S.t; attach(dt);
  cam.updateMatrixWorld(); cam.getWorldDirection(U.uLamp.value); U.uLamp.value.y -= .10; U.uLamp.value.normalize(); place(s, u, pt); U.uMe.value.set(pt.x, S.fy + .5, pt.z); U.uPing.value = S.t - S.ping < 5 ? (S.t - S.ping) * 24 : -99;
  let n = 0; for (const p of people.filter(p => p.run && p.s > S.s - 5 && p.s < S.s + 60).sort((a, b) => Math.abs(a.s - S.s) - Math.abs(b.s - S.s)).slice(0, NR)) { place(p.s + .5, p.u, pt); U.uRun.value[n++].set(pt.x, (p.y ?? foot(p.s, p.u)) + 1.6, pt.z, 1); } while (n < NR) U.uRun.value[n++].set(0, -999, 0, 0);
  deep.update(S.s, U.uMe.value, people, cam);
}
// ---------- readouts
const fmt = t => { t = Math.floor(t); const h = t / 3600 | 0, m = (t / 60 | 0) % 60, s = String(t % 60).padStart(2, '0'); return h ? `${h}:${String(m).padStart(2, '0')}:${s}` : `${m}:${s}`; };
let sayT; function say(a, b) { const e = $('say'); e.children[0].textContent = a; e.children[1].textContent = b; e.classList.add('show'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('show'), 3300); }
let tipN = 0; const tip = t => { if ($('tip').textContent !== t) $('tip').textContent = t; };
let peek = 0; const coach = [['Drag sideways to steer', () => S.moved], ['Drag up to push harder, down to ease off', () => S.pushed], ['Tap to hop. You come down slowly', () => S.hopped]]; let ci = +store.get('coach') || 0;
function hud() {
  const near = people.some(p => p.run && !p.past && p.s > S.s && p.s < S.s + 7), show = S.t < peek || paused || S.hr > 182 || S.legs < .35; $('hud').classList.toggle('calm', !show); $('left').classList.toggle('off', !near); if (S.t % .2 > .05 && !paused && !show) { tips(); return; }
  $('mi').textContent = par('mi', S.s).toFixed(1); $('el').textContent = (10000 - Math.round(par('el', S.s))).toLocaleString('en-US') + ' ft'; $('ck').textContent = fmt(S.clock); $('pl').textContent = S.place + (FULL ? '/' + FIELD : ''); $('hr').textContent = Math.round(S.hr); $('lg').textContent = Math.round(S.legs * 100) + '%'; $('eff').textContent = `Effort ${Math.round(S.eff * 100)}%`;
  const c = $('prof'), d = Math.min(2, devicePixelRatio), W = c.clientWidth, H = c.clientHeight; if (c.width !== W * d) { c.width = W * d; c.height = H * d; } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, W, H); const X = s => 2 + s / FINISH * (W - 4), Y = s => H - 5 - par('el', s) / 1360 * (H - 12); x.shadowColor = '#000'; x.shadowBlur = 4;
  for (const [a, b, lw] of [[0, S.s, 3], [S.s, FINISH, 1.2]]) { x.beginPath(); for (let s = a; s < b; s += FINISH / 270) s === a ? x.moveTo(X(s), Y(s)) : x.lineTo(X(s), Y(s)); x.lineWidth = lw; x.strokeStyle = '#fff'; x.stroke(); } x.beginPath(); x.arc(X(Math.min(S.s, FINISH)), Y(Math.min(S.s, FINISH)), 4.5, 0, 7); x.fillStyle = '#fff'; x.fill();
  tips(); }
function tips() { if (S.mode === 'run' && ci < 3) { if (coach[ci][1]()) { ci++; store.set('coach', ci); S.moved = S.pushed = S.hopped = 0; } else { tip(coarse ? coach[ci][0] : ['A and D steer, or drag', 'W pushes, S eases off', 'Space to hop. You come down slowly'][ci]); return; } }
  const hz = HAZARDS.find(h => h.s > S.s + 2 && h.s < S.s + 2 + S.v * 1.7 && Math.abs(S.u - h.u) < h.hw + .1); tip(S.blocked && S.t - S.call > 1.2 ? 'Runner ahead. Call “On your left”' : hz && S.hits + tipN < 5 && S.v > 2.6 ? 'Tap to hop' : S.off > 2.5 ? 'Off the trail. It is to your ' + ((S.lane ? branch(S.s) : 0) > S.u ? 'right' : 'left') : S.hr > 182 ? 'Over the limit. Drag down to ease off' : ''); }
// ---------- flow
function begin(from, saved) { if (from > 0 || !saved) S.fk = null; snd.start(); cast(); const c = SECTIONS[from], s = from ? c.s0 + 1 : 2; Object.assign(S, { acc: 0, lane: 0, off: 0, dir: 0, sv: S.t, s, u: .3, tu: .3, v: from ? 2.5 : 0, eff: .6, hr: from ? 140 : 98, legs: 1, y: 0, vy: 0, clock: 0, stum: 0, fall: 0, mode: from ? 'run' : 'count', passed: 0, from, sec: null, hits: 0, fade: 1, fy: null, yaw: null, call: -9, ct: 0, moved: 0, pushed: 0, hopped: 0 }); peek = S.t + 5; 
  if (from) { let i = 0; for (const p of people) if (p.run) { p.s = s + 9 + i++ * (FULL ? 22 : 14) + (p.k % 3) * 3; p.start = 1; } } if (saved) { Object.assign(S, { s: saved.s, clock: saved.clock, legs: saved.legs, hr: saved.hr, passed: saved.passed, hits: saved.hits, mode: 'run', v: 2 }); people.filter(p => p.run).forEach((p, i) => { const q = saved.p[i]; if (q != null) { p.s = parseFloat(q); p.past = /p$/.test(q) ? 1 : 0; p.start = 1; } }); }
  world.warm(S.s); S.exp = lerp(.80, 3.05, smooth(.05, .8, par('can', s))); $('title').hidden = $('done').hidden = $('cont').hidden = true; $('hud').hidden = false; if (!from && !saved) say('Throckmorton Avenue', 'White lights are runners. They got a head start. Every other light is alive.'); }
function finish() { S.mode = 'done'; store.set('run', ''); const full = !S.from; let best = +store.get(FULL ? 'best-full' : 'best') || 0; const nb = full && (!best || S.clock < best); if (nb) store.set(FULL ? 'best-full' : 'best', S.clock); snd.hush(1); setTimeout(() => { if (S.mode !== 'done') return; $('hud').hidden = true; $('done').hidden = false; $('dh').textContent = full ? 'Stinson Beach. Race clock' : `Stinson Beach, from ${SECTIONS[S.from].name}`; $('dt').textContent = fmt(S.clock); $('dp').textContent = `Place ${S.place} of ${FIELD}. You passed ${S.passed} ${S.passed === 1 ? 'runner' : 'runners'} and hit ${S.hits} ${S.hits === 1 ? 'obstacle' : 'obstacles'}.` + (full ? nb ? ' That is your best on this device.' : ` Your best is ${fmt(best)}.` : ''); }, 3600); }
function title() { cast(); for (const p of people) if (p.run) p.s += sec('creek').s0 + 45; const c = SECTIONS.find(c => c.key === 'creek'); Object.assign(S, { mode: 'title', s: c.s0 + 8, v: 2.6, eff: .5, hr: 120, legs: 1, y: 0, fall: 0, stum: 0, fy: null, yaw: null, fade: 1 }); $('title').hidden = false; $('hud').hidden = $('done').hidden = true; if (ready) world.warm(S.s); }
let paused = false; const pause = v => { if (S.mode !== 'run' && S.mode !== 'count' && v) return; paused = v; $('pause').textContent = v ? 'Resume' : 'Pause'; $('pause').classList.toggle('on', v); snd.hush(!v); };
$('go').onclick = () => ready && (window.dipsea.stale ? location.reload() : begin(window.dipsea.from)); $('cont').onclick = () => { const v = window.dipsea.saved; if (ready && v) begin(v.from, v); }; $('again').onclick = () => begin(S.from); $('menu').onclick = title; $('pause').onclick = () => pause(!paused); $('left').onclick = call;
if (window.dipsea.mute) snd.toggle(); $('snd').onclick = () => { $('snd').textContent = snd.toggle() ? 'Sound on' : 'Sound off'; }; $('det').textContent = 'Detail ' + detail; $('det').onclick = () => { store.set('detail', { auto: 'high', high: 'low', low: 'lowest', lowest: 'auto' }[detail]); location.reload(); };
document.addEventListener('visibilitychange', () => document.hidden && pause(true));
{ const c = $('c'); let id = null, a0 = 0, x0, y0, u0, e0, t0, mv; c.addEventListener('pointerdown', e => { snd.start(); if (id != null) { hop(); return; } id = e.pointerId; x0 = e.clientX; y0 = e.clientY; u0 = S.u; a0 = S.acc; S.tu = S.u; e0 = S.eff; t0 = performance.now(); mv = 0; try { c.setPointerCapture(id); } catch { } });
  c.addEventListener('pointermove', e => { if (e.pointerId !== id || S.mode !== 'run') return; const dx = e.clientX - x0, dy = e.clientY - y0; mv = Math.max(mv, Math.hypot(dx, dy)); if (mv > 7) { if (Math.abs(dx) > 30) S.moved = 1; if (Math.abs(dy) > 40) { S.pushed = 1; peek = S.t + 2.5; } S.tu = u0 + S.acc - a0 + dx / Math.min(innerWidth, 520) * 5.4; if (Math.abs(dy) > 12) S.eff = clamp(e0 - (dy - Math.sign(dy) * 12) / (innerHeight * .32)); } });
  const up = e => { if (e.pointerId !== id) return; id = null; if (mv < 9 && performance.now() - t0 < 320) hop(); }; c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); }
const keys = {}; addEventListener('keydown', e => { if (e.repeat && !/Arrow|Key[WASD]/.test(e.code)) return; keys[e.code] = 1; if (S.mode === 'run' || S.mode === 'count') { if (e.code === 'Space') { e.preventDefault(); hop(); } if (e.code === 'KeyE') call(); if (e.code === 'KeyP' || e.code === 'Escape') pause(!paused); } }); addEventListener('keyup', e => delete keys[e.code]);
const held = dt => { const x = (keys.KeyD || keys.ArrowRight ? 1 : 0) - (keys.KeyA || keys.ArrowLeft ? 1 : 0), y = (keys.KeyW || keys.ArrowUp ? 1 : 0) - (keys.KeyS || keys.ArrowDown ? 1 : 0); if (x) { S.tu = S.u + x * .5; S.moved = 1; } if (y) { S.eff = clamp(S.eff + y * dt * .7); S.pushed = 1; peek = S.t + 2; } };
// ---------- frame
let pr = Math.min(devicePixelRatio, Q.high ? 1.5 : Q.min ? .7 : 1.1), ema = 16, tune = 0; const minP = detail === 'high' ? 1 : .6;
function size() { const w = innerWidth, h = innerHeight; R.setPixelRatio(pr); R.setSize(w, h, false); post.size(Math.round(w * pr), Math.round(h * pr)); cam.aspect = w / h; cam.updateProjectionMatrix(); } addEventListener('resize', size);
function frame(dt, draw = 1) {
  if (!paused) { S.fade = Math.max(0, S.fade - dt * 1.1);
    if (S.mode === 'count') { S.ct += dt; if (S.ct > 3.2) { S.mode = 'run'; say('Go', ''); } }
    held(dt); sim(dt, S.mode === 'title'); if (S.mode === 'title' && S.s > SECTIONS.find(c => c.key === 'dynamite').s1 - 12) { title(); }
    view(dt); world.update(S.s, 1); if (S.mode === 'run' || S.mode === 'done' || S.mode === 'count') { hud(); }
    let cr = 0; for (const b of BRIDGES) cr = Math.max(cr, 1 - Math.abs(S.s - b.s0 - 4) / 34); snd.tick({ hr: S.hr, v: S.v, can: par('can', S.s), creek: clamp(cr), crowd: clamp(smooth(75, 40, S.s) + smooth(FINISH - 100, FINISH - 30, S.s)) }); }
  if (draw) post.render(scene, cam);
}
let last = 0; function loop(t) { requestAnimationFrame(loop); if (window.__hold) return; const raw = Math.min(t - last, 400); last = t; if (S.fade > 0) S.fade = Math.max(0, S.fade - raw / 900); ema = lerp(ema, raw, .08); tune += raw; if (tune > (ema > 45 ? 700 : 1800) && !paused) { tune = 0; const p = pr; if (ema > 24) pr = Math.max(ema > 45 && detail !== 'high' ? .42 : minP, pr * (ema > 45 ? .7 : .86)); else if (ema < 17.6 && pr < Math.min(devicePixelRatio, Q.high ? 1.75 : Q.min ? .8 : 1.35)) pr = pr * 1.05; if (Math.abs(p - pr) > .02) size(); } frame(Math.min(raw / 1000, .05)); }
R.domElement.addEventListener('webglcontextlost', e => { e.preventDefault(); window.__hold = 1; window.dipsea.fail('The phone ran out of graphics memory.'); });
const nap = () => new Promise(r => setTimeout(r, 30)), stage = t => { $('go').textContent = t; return nap(); };
// Look at the picture itself: sample a grid of it straight after drawing. White or black all over means this device cannot draw it.
let glsl = ''; R.debug.onShaderError = (g, p, v, f) => { glsl ||= (g.getShaderInfoLog(f) || g.getShaderInfoLog(v) || g.getProgramInfoLog(p) || 'link').trim().slice(0, 160); console.warn('GLSL ' + glsl); };
function blank() {
  const g = R.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, px = new Uint8Array(4), f = S.fade; S.fade = 0; post.u.uFade.value = 0; post.render(scene, cam); S.fade = f;
  let lo = 255, hi = 0; for (let i = 1; i < 9; i++) for (let j = 1; j < 9; j++) { g.readPixels(w * i / 9 | 0, h * j / 9 | 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, px); const m = Math.min(px[0], px[1], px[2]), M = Math.max(px[0], px[1], px[2]); lo = Math.min(lo, m); hi = Math.max(hi, M); }
  return lo > 225 ? 'white' : hi < 4 ? 'black' : hi - lo < 5 ? 'one flat colour' : '';
}
function check() {
  const b = blank(); if (!b) return true;
  if (!DIRECT) { store.set('direct', 1); try { sessionStorage.setItem('dipsea-go', window.dipsea.want ? window.dipsea.from : ''); } catch { } location.reload(); return false; }
  window.__hold = 1; const g = R.getContext(), e = g.getExtension('WEBGL_debug_renderer_info'); window.dipsea.fail(`The picture came out ${b} on this device (${e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'graphics unknown'}${glsl ? '; ' + glsl : ''}).`); return false;
}
async function boot() {
  const texs = new Promise(r => { loader.onLoad = r; setTimeout(r, 25000); }), MODEL = (await import('./runner-lite.js')).default;
  gl = await new Promise((a, b) => new GLTFLoader().parse(Uint8Array.from(atob(MODEL), c => c.charCodeAt(0)).buffer, '', a, b));
  await texs; await stage('Loading 92%');
  for (let i = 0; i < (Q.high ? 20 : Q.min ? 4 : 7); i++) { const b = body({ skin: 0, top: 0, shorts: 0, hair: 0, shoe: 0 }); b.g.visible = false; scene.add(b.g); bodies.push(b); }
  me = body({ skin: 0xb48c74, top: 0xd8d8d2, shorts: 0x1c2430, hair: 0, shoe: 0x707880, me: 1, tee: 1 }); scene.add(me.g); size(); ready = true;
  const go = window.dipsea.want; if (go) { cast(); const c = SECTIONS[window.dipsea.from]; S.s = window.dipsea.saved ? window.dipsea.saved.s : window.dipsea.from ? c.s0 + 1 : 2; } else title();
  for (let i = 0; i < 9; i++) { world.update(S.s, 1); await stage('Loading ' + (93 + Math.min(5, i)) + '%'); }
  view(.016); await Promise.race([R.compileAsync(scene, cam).catch(() => { }), new Promise(r => setTimeout(r, 9000))]); await stage('Loading 99%');
  window.__d = { S, hop, HAZARDS, frame, begin, cam, world, people, cast, pools: world.pools, size, setPR(v) { pr = v; size(); }, R, call };
  if (!window.__hold) { frame(.016); if (!check()) return; } await nap(); document.body.classList.add('live'); $('go').textContent = 'Run'; $('go').disabled = false; if (go) begin(window.dipsea.saved ? window.dipsea.saved.from : window.dipsea.from, window.dipsea.saved); requestAnimationFrame(t => { last = t; requestAnimationFrame(loop); });
  setTimeout(() => { store.set('booting', 0); if (!window.__hold && !document.hidden) check(); }, 5000);
}
boot().catch(e => window.dipsea.fail(e.message || String(e)));
