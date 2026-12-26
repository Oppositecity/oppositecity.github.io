// Sunlight through the canopy. Every material and the air itself read the same moving light pattern,
// so a bright patch on the trail, on a fern and on a runner's back all line up with the shaft above.
import * as T from './lib/three.module.js';
import { TOTAL, place, par, noise, rng } from './course.js';
// DIRECT draws straight to the screen. The full camera (post.js) draws to a half-float picture and reads its depth back,
// which came out white on a real phone (2026-12-26), so phones take the direct road unless Detail is set to high.
const kept = k => { try { return localStorage.getItem('dipsea-' + k); } catch { return null; } }, det = kept('detail') || 'auto';
export const DIRECT = kept('direct') === '1' || det === 'low' || det === 'lowest' || (det === 'auto' && matchMedia('(pointer:coarse)').matches);
export const SUN = new T.Vector3(-.74, .60, -.20).normalize();
const CELL = TOTAL > 5000 ? 4 : 2.5;
let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const o = {};
for (let s = -40; s < TOTAL + 20; s += 10) for (const u of [-120, 120]) { place(s, u, o); x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); }
x0 -= 10; z0 -= 10; const W = Math.ceil((x1 + 10 - x0) / CELL), H = Math.ceil((z1 + 10 - z0) / CELL), map = new Uint8Array(W * H);
for (let s = -40; s < TOTAL; s += CELL * .68) { const c = par('can', Math.max(0, s)); for (let u = -118; u <= 118; u += CELL * .68) { place(s, u, o); const e = 1 - Math.max(0, Math.abs(u) - 90) / 28, i = (o.x - x0) / CELL | 0, j = (o.z - z0) / CELL | 0; const v = 255 * c * e * (.86 + .28 * noise(o.x * .05, o.z * .05)); if (i >= 0 && j >= 0 && i < W && j < H) map[j * W + i] = Math.min(255, Math.max(1, v)); } }
const tex = new T.DataTexture(map, W, H, T.RedFormat); tex.magFilter = tex.minFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
// tiling leaf-gap noise
const S = 256, nd = new Uint8Array(S * S * 4), r = rng(9), lat = {}; const L = (n, x, y) => (lat[n] ??= Float32Array.from({ length: n * n }, r))[((y % n + n) % n) * n + (x % n + n) % n];
const tn = (n, x, y) => { x *= n / S; y *= n / S; const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = L(n, i, j), b = L(n, i + 1, j), c = L(n, i, j + 1), d = L(n, i + 1, j + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; nd[k] = 255 * (tn(6, x, y) * .5 + tn(13, x, y) * .3 + tn(29, x, y) * .2); nd[k + 1] = 255 * (tn(11, x, y) * .45 + tn(31, x, y) * .35 + tn(67, x, y) * .2); nd[k + 2] = 255 * tn(23, x, y); nd[k + 3] = 255; }
const ntex = new T.DataTexture(nd, S, S); ntex.wrapS = ntex.wrapT = T.RepeatWrapping; ntex.magFilter = T.LinearFilter; ntex.minFilter = T.LinearMipmapLinearFilter; ntex.generateMipmaps = true; ntex.needsUpdate = true;
export const U = { uCan: { value: tex }, uCanB: { value: new T.Vector4(x0, z0, W * CELL, H * CELL) }, uNz: { value: ntex }, uSun: { value: SUN }, uTime: { value: 0 }, uExp: { value: 1 }, uFade: { value: 0 }, uHz: { value: 0 } };
export const GLSL = `
uniform sampler2D uCan,uNz;uniform vec4 uCanB;uniform vec3 uSun;uniform float uTime;
float canopy(vec2 p){vec2 q=(p-uCanB.xy)/uCanB.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return texture2D(uCan,q).r;}
float sunGap(vec3 p,float c){vec2 q=p.xz-uSun.xz/uSun.y*p.y;q+=vec2(sin(uTime*.7),cos(uTime*.53))*.05;
 float n=texture2D(uNz,q*.021).r*.62+texture2D(uNz,q*.058+.37).g*.38;float t=mix(.28,.535,c);
 return mix(1.,smoothstep(t-.03,t+.12,n),smoothstep(.02,.22,c));}
` + (DIRECT ? `
uniform float uExp,uFade,uHz;
vec3 toScreen(vec3 c,float D){
 float a=1.-exp(-min(D,900.)*mix(.0009,.0075,uHz));c=mix(c,mix(vec3(.62,.70,.76),vec3(.20,.225,.17),uHz),a)*uExp;
 c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*min(c*1.12,vec3(60.));
 c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);
 c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
 c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.88);c=mix(c,c*c*(3.-2.*c),.6);
 return pow(c,vec3(1./2.2))*(1.-uFade);}
` : '');
const LB = T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color*=sunGap(vWP,canP);')
  + '\n#if defined(RE_IndirectDiffuse)\nirradiance*=mix(vec3(1.),vec3(.74,.78,.66),canP);\n#endif\n';
if (!LB.includes('sunGap')) console.error('light patch missed');
// opts: leaf (light through the blade), wind (sway in metres), pre / color / vert (extra shader source)
export function lit(m, name, opts = {}) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey?.();
  m.onBeforeCompile = (s, rr) => {
    prev?.call(m, s, rr); Object.assign(s.uniforms, U, opts.uniforms || {});
    s.vertexShader = 'varying vec3 vWP;uniform float uTime;' + (opts.vpre || '') + '\n' + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (opts.wind ? `
#ifdef USE_INSTANCING
{vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.6+ip.z*.8+position.y*1.3;float w=${opts.wind.toFixed(3)}*position.y;transformed.x+=w*(sin(uTime*1.7+ph)*.6+sin(uTime*4.3+ph*2.1+position.x*3.)*.3);transformed.z+=w*cos(uTime*1.3+ph)*.5;}
#endif` : '') + (opts.vert || ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWP=(modelMatrix*q).xyz;}');
    let f = 'varying vec3 vWP;\n' + s.fragmentShader;
    f = f.replace('#include <common>', '#include <common>\n' + GLSL + (opts.pre || ''));
    if (opts.color) f = f.replace('#include <map_fragment>', '#include <map_fragment>\n' + opts.color);
    if (opts.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + opts.rough);
    if (opts.leaf) f = f.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;');
    if (opts.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + opts.normal);
    f = f.replace('#include <lights_fragment_begin>', 'float canP=canopy(vWP.xz);\n' + LB);
    if (opts.leaf) f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{float g=sunGap(vWP,canP);vec3 V=normalize(vWP-cameraPosition);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.12,1.12,.55)*g*(${opts.leaf.toFixed(2)}+1.6*pow(max(dot(V,uSun),0.),4.));}`);
    if (DIRECT) f = f.replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=toScreen(gl_FragColor.rgb,length(vWP-cameraPosition));');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'lit-' + name + (key && key.length < 30 ? key : ''); return m;
}
