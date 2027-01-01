// DIPSEA, the sea you move. Real ground and sea floor around the Dipsea course (Mapzen terrain tiles,
// see bay.json), drawn three times taller than it is, with a sea level you drag from the last ice age's
// shore out past the Farallones up to Mount Tam standing alone.
import * as T from './lib/three.module.js';

const $ = i => document.getElementById(i);
const EX = 3, UNIT = 100;           // heights drawn three times taller; 1 unit = 100 m
const LO = -130, HI = 790;
const MARKS = [
  { at: -120, name: 'Ice age', say: 'About 20,000 years ago. The shore lay out past the Farallon Islands, and the bay was a dry river valley.' },
  { at: 0, name: 'Today', say: 'The sea where it stands now.' },
  { at: 173, name: 'Marin cut off', say: 'Mount Tam and the Marin hills stand apart from all the other land.' },
  { at: 550, name: 'Tam alone', say: 'Mount Tam is the only land left.' },
];
// The course, roughly, from the Old Mill in Mill Valley over the mountain to Stinson Beach.
const COURSE = [[-122.5472, 37.9062], [-122.5520, 37.9045], [-122.5600, 37.9035], [-122.5665, 37.9000], [-122.5735, 37.8975], [-122.5775, 37.8968],
  [-122.5840, 37.8990], [-122.5930, 37.9025], [-122.6010, 37.9050], [-122.6060, 37.9048], [-122.6150, 37.9020], [-122.6245, 37.8995], [-122.6330, 37.8990], [-122.6395, 37.9005]];
const PLACES = [['Mount Tam', -122.5965, 37.9235], ['Mill Valley', -122.5472, 37.9062], ['Stinson Beach', -122.6395, 37.9005], ['Golden Gate', -122.4783, 37.8199],
  ['San Francisco', -122.4194, 37.7749], ['Farallon Islands', -123.0030, 37.6980], ['Point Reyes', -123.0220, 37.9960], ['Bolinas', -122.6860, 37.9090]];

const M = await (await fetch('./bay.json')).json();
const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error('The ground did not load.')); i.src = './bay.png'; });
const cv = document.createElement('canvas'); cv.width = M.w; cv.height = M.h;
const cx = cv.getContext('2d', { willReadFrequently: true }); cx.drawImage(img, 0, 0);
const px = cx.getImageData(0, 0, M.w, M.h).data, E = new Float32Array(M.w * M.h);
for (let i = 0; i < E.length; i++) E[i] = (px[i * 4] * 256 + px[i * 4 + 1]) / 10 - 1500;
const W = M.w * M.mpp / UNIT, D = M.h * M.mpp / UNIT;        // map size in units
const toPx = (lon, lat) => { const n = 2 ** M.z * 256, x = (lon + 180) / 360 * n, y = (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * n; return [(x - M.x0) * M.sx, (y - M.y0) * M.sy]; };
const elAt = (x, y) => { x = Math.max(0, Math.min(M.w - 1.001, x)); y = Math.max(0, Math.min(M.h - 1.001, y)); const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * M.w + i;
  return (E[k] * (1 - a) + E[k + 1] * a) * (1 - b) + (E[k + M.w] * (1 - a) + E[k + M.w + 1] * a) * b; };
const world = (x, y, h) => new T.Vector3(x / M.w * W - W / 2, h * EX / UNIT, y / M.h * D - D / 2);

// ---------- scene
const R = new T.WebGLRenderer({ canvas: $('c'), antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new T.Scene(); scene.background = new T.Color(0x000000);
const cam = new T.PerspectiveCamera(42, 1, 1, 5000);
const tex = new T.Texture(img); tex.needsUpdate = true; tex.magFilter = T.NearestFilter; tex.minFilter = T.NearestFilter; tex.generateMipmaps = false; tex.colorSpace = T.NoColorSpace;
const coarse = matchMedia('(pointer:coarse)').matches, step = coarse ? 3 : 2;
const geo = new T.PlaneGeometry(W, D, Math.floor((M.w - 1) / step), Math.floor((M.h - 1) / step)); geo.rotateX(-Math.PI / 2);
const U = { uH: { value: tex }, uSea: { value: 0 }, uEx: { value: EX / UNIT }, uTexel: { value: new T.Vector2(1 / M.w, 1 / M.h) }, uMpp: { value: M.mpp } };
const dec = `float el(vec2 uv){vec3 c=texture2D(uH,uv).rgb*255.;return (c.r*256.+c.g)/10.-1500.;}`;
const mat = new T.ShaderMaterial({ uniforms: U,
  vertexShader: `uniform sampler2D uH;uniform float uSea,uEx;varying vec2 vUv;${dec}
void main(){vUv=uv;vec3 p=position;p.y=max(el(uv),uSea)*uEx;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader: `uniform sampler2D uH;uniform float uSea,uMpp;uniform vec2 uTexel;varying vec2 vUv;${dec}
void main(){float h=el(vUv);
 float hx=el(vUv+vec2(uTexel.x,0.))-el(vUv-vec2(uTexel.x,0.)),hy=el(vUv+vec2(0.,uTexel.y))-el(vUv-vec2(0.,uTexel.y));
 vec3 n=normalize(vec3(-hx*3.,2.*uMpp,-hy*3.));float sh=clamp(dot(n,normalize(vec3(-.55,.7,-.45))),0.,1.);
 vec3 col;
 if(h<uSea){float d=uSea-h;col=mix(vec3(.10,.42,.50),vec3(.01,.05,.13),smoothstep(0.,160.,d));col*=.92+.08*sh;}
 else{float a=h-uSea;vec3 lo=vec3(.36,.45,.30),mid=vec3(.55,.55,.44),hi=vec3(.92,.92,.88);
  col=a<250.?mix(lo,mid,a/250.):mix(mid,hi,clamp((a-250.)/450.,0.,1.));col*=.35+.85*sh;}
 float fw=fwidth(h);
 if(abs(h-uSea)<fw*.9)col=vec3(1.);
 if(abs(uSea)>2.&&abs(h)<fw*.7)col=mix(col,vec3(1.,.62,.9),.9);
 gl_FragColor=vec4(col,1.);}` });
scene.add(new T.Mesh(geo, mat));

// the course, draped on the ground or on the water
const pts = []; for (let k = 0; k < COURSE.length - 1; k++) for (let s = 0; s < 12; s++) { const t = s / 12, a = toPx(...COURSE[k]), b = toPx(...COURSE[k + 1]); pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
pts.push(toPx(...COURSE.at(-1)));
const gh = pts.map(([x, y]) => elAt(x, y)), lg = new T.BufferGeometry(), lp = new Float32Array(pts.length * 3), lc = new Float32Array(pts.length * 3);
lg.setAttribute('position', new T.BufferAttribute(lp, 3)); lg.setAttribute('color', new T.BufferAttribute(lc, 3));
scene.add(new T.Line(lg, new T.LineBasicMaterial({ vertexColors: true, depthTest: false, transparent: true })));
const legLen = []; let total = 0; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); legLen.push(d); total += d; }

// ---------- labels
const labels = PLACES.map(([name, lon, lat]) => { const [x, y] = toPx(lon, lat), el = document.createElement('span'); el.className = 'lab'; el.textContent = name; $('labels').appendChild(el); return { el, x, y, h: elAt(x, y) }; });

// ---------- the sea
let sea = 0;
function setSea(v, from) {
  sea = Math.round(Math.max(LO, Math.min(HI, v)));
  U.uSea.value = sea; $('sea').value = sea;
  $('v-sea').textContent = `${sea > 0 ? '+' : ''}${sea} m (${sea > 0 ? '+' : ''}${Math.round(sea * 3.281)} ft)`;
  let dry = 0; for (let i = 0; i < pts.length; i++) { const wet = gh[i] < sea, y = Math.max(gh[i], sea); lp.set([...world(pts[i][0], pts[i][1], y + 6).toArray()], i * 3); lc.set(wet ? [1, .62, .9] : [1, 1, 1], i * 3); if (i && !wet && gh[i - 1] >= sea) dry += legLen[i - 1]; }
  lg.attributes.position.needsUpdate = lg.attributes.color.needsUpdate = true; lg.computeBoundingSphere();
  let land = 0; for (let i = 0; i < E.length; i++) if (E[i] > sea) land++;
  $('v-dry').textContent = `${(7.5 * dry / total).toFixed(1)} of 7.5 miles`;
  $('v-land').textContent = `${Math.round(land * M.mpp * M.mpp / 1e6).toLocaleString()} km² of the map`;
  const near = MARKS.reduce((a, m) => Math.abs(m.at - sea) < Math.abs(a.at - sea) ? m : a);
  $('say').textContent = Math.abs(near.at - sea) <= 12 ? near.say : sea < 0 ? 'Sea floor that was dry land during the ice age.' : sea < 173 ? 'Higher than any sea since before the ice ages.' : 'Only the Marin hills are above water.';
  for (const b of $('marks').children) { const on = +b.dataset.at === sea; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }
  for (const l of labels) l.wet = l.h < sea;
  if (from !== 'sweep') sweeping = false;
}
$('marks').innerHTML = MARKS.map(m => `<button data-at="${m.at}" aria-pressed="false">${m.name} ${m.at > 0 ? '+' : ''}${m.at} m</button>`).join('');
$('marks').onclick = e => { const b = e.target.closest('button'); if (b) setSea(+b.dataset.at); };
$('sea').min = LO; $('sea').max = HI; $('sea').oninput = e => setSea(+e.target.value);

// ---------- looking around: drag to turn, pinch or wheel to come closer, double tap to go back
const view = { yaw: -.35, pitch: .62, dist: coarse ? 720 : 560, tx: -40, tz: -40 }, HOME = { ...view };
const P = new Map(); let pinch = 0;
const cvs = $('c');
cvs.addEventListener('pointerdown', e => { cvs.setPointerCapture(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]); sweeping = false; });
cvs.addEventListener('pointermove', e => { if (!P.has(e.pointerId)) return; const [x0, y0] = P.get(e.pointerId); P.set(e.pointerId, [e.clientX, e.clientY]);
  if (P.size === 1) { view.yaw -= (e.clientX - x0) * .006; view.pitch = Math.max(.18, Math.min(1.45, view.pitch + (e.clientY - y0) * .005)); }
  else if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pinch) view.dist = Math.max(60, Math.min(1400, view.dist * pinch / d)); pinch = d; } });
const up = e => { P.delete(e.pointerId); if (P.size < 2) pinch = 0; };
cvs.addEventListener('pointerup', up); cvs.addEventListener('pointercancel', up);
cvs.addEventListener('wheel', e => { e.preventDefault(); view.dist = Math.max(60, Math.min(1400, view.dist * Math.exp(e.deltaY * .0012))); }, { passive: false });
cvs.addEventListener('dblclick', () => Object.assign(view, HOME));
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; if (e.key === 'ArrowLeft') view.yaw += .08; if (e.key === 'ArrowRight') view.yaw -= .08; if (e.key === 'ArrowUp') setSea(sea + 10); if (e.key === 'ArrowDown') setSea(sea - 10); });

function size() { const w = $('stage').clientWidth, h = $('stage').clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
new ResizeObserver(size).observe($('stage')); size();

// It opens on the sea rising from the ice age to today, then stops. Any touch stops it sooner.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
let sweeping = !still, t0 = performance.now();
setSea(still ? 0 : -120, 'sweep');
const v3 = new T.Vector3();
R.setAnimationLoop(now => {
  if (sweeping) { const k = Math.min(1, (now - t0) / 12000); setSea(-120 + 120 * k * k * (3 - 2 * k), 'sweep'); if (k >= 1) sweeping = false; }
  const tgt = new T.Vector3(view.tx, 0, view.tz);
  cam.position.set(tgt.x + view.dist * Math.cos(view.pitch) * Math.sin(view.yaw), view.dist * Math.sin(view.pitch), tgt.z + view.dist * Math.cos(view.pitch) * Math.cos(view.yaw));
  cam.lookAt(tgt); R.render(scene, cam);
  const w = cvs.clientWidth, h = cvs.clientHeight;
  for (const l of labels) { v3.copy(world(l.x, l.y, Math.max(l.h, sea) + 30)).project(cam); const vis = v3.z < 1 && Math.abs(v3.x) < 1.05 && Math.abs(v3.y) < 1.05;
    l.el.style.display = vis ? '' : 'none'; if (vis) l.el.style.transform = `translate(${(v3.x * .5 + .5) * w}px,${(-v3.y * .5 + .5) * h}px) translate(-50%,-120%)`; l.el.classList.toggle('wet', !!l.wet); }
});
document.body.classList.add('live');
