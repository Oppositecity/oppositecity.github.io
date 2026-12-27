// One light for two worlds. In the air: sun through the canopy. Under the water: daylight that fades with depth,
// then only a headlamp, other people's lamps and whatever is alive. uSea is where one becomes the other.
// Every surface goes straight to the screen, so there is nothing a phone has to read back.
import * as T from './lib/three.module.js';
import { TOTAL, place, par, noise, rng } from './course.js';
export const SUN = new T.Vector3(-.74, .60, -.20).normalize(), NR = 6;
const CELL = 2.5; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; const o = {};
for (let s = -80; s < TOTAL + 20; s += 10) for (const u of [-120, 120]) { place(s, u, o); x0 = Math.min(x0, o.x); x1 = Math.max(x1, o.x); z0 = Math.min(z0, o.z); z1 = Math.max(z1, o.z); }
x0 -= 10; z0 -= 10; const W = Math.ceil((x1 + 10 - x0) / CELL), H = Math.ceil((z1 + 10 - z0) / CELL), map = new Uint8Array(W * H);
for (let s = -80; s < TOTAL; s += CELL * .68) { const c = par('can', Math.max(0, s)); for (let u = -118; u <= 118; u += CELL * .68) { place(s, u, o); const e = 1 - Math.max(0, Math.abs(u) - 90) / 28, i = (o.x - x0) / CELL | 0, j = (o.z - z0) / CELL | 0; const v = 255 * c * e * (.86 + .28 * noise(o.x * .05, o.z * .05)); if (i >= 0 && j >= 0 && i < W && j < H) map[j * W + i] = Math.min(255, Math.max(1, v)); } }
const tex = new T.DataTexture(map, W, H, T.RedFormat); tex.magFilter = tex.minFilter = T.LinearFilter; tex.unpackAlignment = 1; tex.needsUpdate = true;
const S = 256, nd = new Uint8Array(S * S * 4), r = rng(9), lat = {}; const L = (n, x, y) => (lat[n] ??= Float32Array.from({ length: n * n }, r))[((y % n + n) % n) * n + (x % n + n) % n];
const tn = (n, x, y) => { x *= n / S; y *= n / S; const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = L(n, i, j), b = L(n, i + 1, j), c = L(n, i, j + 1), d = L(n, i + 1, j + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; nd[k] = 255 * (tn(6, x, y) * .5 + tn(13, x, y) * .3 + tn(29, x, y) * .2); nd[k + 1] = 255 * (tn(11, x, y) * .45 + tn(31, x, y) * .35 + tn(67, x, y) * .2); nd[k + 2] = 255 * tn(23, x, y); nd[k + 3] = 255; }
const ntex = new T.DataTexture(nd, S, S); ntex.wrapS = ntex.wrapT = T.RepeatWrapping; ntex.magFilter = T.LinearFilter; ntex.minFilter = T.LinearMipmapLinearFilter; ntex.generateMipmaps = true; ntex.needsUpdate = true;
export const U = { uCan: { value: tex }, uCanB: { value: new T.Vector4(x0, z0, W * CELL, H * CELL) }, uNz: { value: ntex }, uSun: { value: SUN }, uTime: { value: 0 }, uExp: { value: 1 }, uFade: { value: 0 }, uHz: { value: 0 },
  uWet: { value: 0 }, uSea: { value: -9 }, uDay: { value: 1 }, uLamp: { value: new T.Vector3(0, 0, -1) }, uPing: { value: -99 }, uMe: { value: new T.Vector3() }, uRun: { value: Array.from({ length: NR }, () => new T.Vector4(0, -999, 0, 0)) }, uSubP: { value: new T.Vector4(0, -999, 0, 0) }, uSubD: { value: new T.Vector3(0, -1, 0) } };
export const GLSL = `
uniform sampler2D uCan,uNz;uniform vec4 uCanB,uSubP;uniform vec3 uSun,uLamp,uMe,uSubD;uniform float uTime,uExp,uFade,uHz,uWet,uSea,uDay,uPing;uniform vec4 uRun[${NR}];
float canopy(vec2 p){vec2 q=(p-uCanB.xy)/uCanB.zw;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return 0.;return texture2D(uCan,q).r;}
float sunGap(vec3 p,float c){vec2 q=p.xz-uSun.xz/uSun.y*p.y;q+=vec2(sin(uTime*.7),cos(uTime*.53))*.05;
 float n=texture2D(uNz,q*.021).r*.62+texture2D(uNz,q*.058+.37).g*.38;float t=mix(.28,.535,c);
 return mix(1.,smoothstep(t-.03,t+.12,n),smoothstep(.02,.22,c));}
vec3 film(vec3 c){c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*min(c,vec3(60.));c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);
 return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);}
float cone(vec3 d){float c=dot(d,uLamp);return smoothstep(.74,.985,c)*.85+smoothstep(.30,.95,c)*.15;}
float ring(float D){float x=D-uPing;return uPing<0.?0.:exp(-x*x*(x>0.?1.2:.09))*exp(-uPing*.035);}
float beam(vec3 p){vec3 q=p-uSubP.xyz;float D=length(q);return uSubP.w*smoothstep(.93,.985,dot(q/D,uSubD))*exp(-D*.022);}
// under water: light arriving at a point
vec3 lamps(vec3 p,vec3 n,float wrap){vec3 v=p-cameraPosition;float D=length(v);v/=D;float f=mix(abs(dot(n,v)),1.,wrap);
 vec3 l=vec3(1.,.96,.88)*cone(v)*f*3.1*(1.-.9*uDay)*(.22+.78*smoothstep(.8,5.,D))/(1.+D*D*.012)*exp(-D*vec3(.085,.026,.022));
 for(int i=0;i<${NR};i++){vec3 q=uRun[i].xyz-p;float d2=dot(q,q);l+=vec3(1.,.95,.86)*uRun[i].w*(1.-.9*uDay)*(.35+.65*max(dot(n,q)/sqrt(d2+.01),0.))*1.15/(1.+d2*.55);}
 float a=texture2D(uNz,p.xz*.11+p.y*.05+uTime*vec2(.021,.013)).g,b=texture2D(uNz,p.xz*.13-uTime*vec2(.017,.02)).g;float ca=pow(1.-min(abs(a-b)*5.,1.),5.);
 l+=vec3(.42,.95,1.)*uDay*(.42+.58*max(n.y,0.)+wrap*.2)*(.85+1.7*ca*uDay)*exp(-max(uMe.y-p.y,0.)*.03);
 l+=vec3(1.,.97,.9)*beam(p)*2.6;
 return l+vec3(.10,.85,.95)*ring(D)*1.6*(1.-.6*uDay);}
float awake(vec3 p){if(uWet<.5)return 0.;vec3 q=p-uMe;float a=exp(-dot(q,q)*.10);for(int i=0;i<${NR};i++){q=uRun[i].xyz-p;a+=uRun[i].w*exp(-dot(q,q)*.22);}return min(a+ring(length(p-cameraPosition))*1.4,1.6)*(1.-.8*uDay);}
vec3 water(vec3 d){float u=smoothstep(-.6,1.,d.y);return mix(vec3(.0016,.0062,.0105),vec3(.004,.019,.031),smoothstep(-.35,.9,d.y))+uDay*mix(vec3(.004,.060,.095),vec3(.07,.36,.44),u*u);}
vec3 toScreen(vec3 c,vec3 v){float D=max(length(v),.0001);vec3 d=v/D;
 if(uWet>.5){vec3 X=exp(-D*vec3(.050,.026,.022)*mix(1.,1.25,uDay));c=c*X+water(d)*(1.-X)+cone(d)*(1.-uDay)*vec3(.010,.034,.038)*(1.-exp(-D*.10));
  c=pow(film(c*1.5),vec3(1./2.2));c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5)/200.;return c*(1.-uFade);}
 float a=1.-exp(-min(D,900.)*mix(.0009,.0075,uHz));c=mix(c,mix(vec3(.62,.70,.76),vec3(.20,.225,.17),uHz),a)*uExp;
 c=film(c*1.12);c=mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,.88);c=mix(c,c*c*(3.-2.*c),.6);return pow(c,vec3(1./2.2))*(1.-uFade);}
`;
const LB = T.ShaderChunk.lights_fragment_begin.replace('getDirectionalLightInfo( directionalLight, directLight );', 'getDirectionalLightInfo( directionalLight, directLight );\ndirectLight.color*=sunGap(vWP,canP);')
  + '\n#if defined(RE_IndirectDiffuse)\nirradiance*=mix(vec3(1.),vec3(.74,.78,.66),canP);\n#endif\n';
// opts: leaf (sun through the blade), wind (sway), living (how much lamp light passes through), glow (GLSL, wet only), wet (GLSL colour when under water), pre / color / vert
export function lit(m, name, opts = {}) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey?.();
  m.onBeforeCompile = (s, rr) => {
    prev?.call(m, s, rr); Object.assign(s.uniforms, U, opts.uniforms || {});
    s.vertexShader = 'varying vec3 vWP;uniform float uTime,uWet;' + (opts.vpre || '') + '\n' + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (opts.wind ? `
#ifdef USE_INSTANCING
{vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.6+ip.z*.8+position.y*1.3;float w=${opts.wind.toFixed(4)}*position.y;vec2 a=vec2(sin(uTime*1.7+ph)*.6+sin(uTime*4.3+ph*2.1+position.x*3.)*.3,cos(uTime*1.3+ph)*.5);vec2 b=vec2(sin(uTime*.55+ph*.6)+.35*sin(uTime*1.3+ph+position.y*2.),cos(uTime*.47+ph*.6)*.8)*1.7;transformed.xz+=w*mix(a,b,uWet);}
#endif` : '') + (opts.vert || ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWP=(modelMatrix*q).xyz;}');
    let f = 'varying vec3 vWP;\n' + s.fragmentShader;
    f = f.replace('#include <common>', '#include <common>\n' + GLSL + (opts.pre || ''));
    if (opts.color || opts.wet) f = f.replace('#include <map_fragment>', '#include <map_fragment>\n' + (opts.color || '') + (opts.wet ? `\nif(uWet>.5){${opts.wet}}` : ''));
    if (opts.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + opts.rough);
    if (opts.leaf || opts.living) f = f.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;');
    if (opts.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + opts.normal);
    f = f.replace('#include <lights_fragment_begin>', 'float canP=canopy(vWP.xz);\n' + LB);
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
if(uWet>.5){vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz);totalEmissiveRadiance+=diffuseColor.rgb*lamps(vWP,nw,${(opts.living || 0).toFixed(2)});${opts.glow || ''}}
${opts.leaf ? `else{float g=sunGap(vWP,canP);vec3 V=normalize(vWP-cameraPosition);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.12,1.12,.55)*g*(${opts.leaf.toFixed(2)}+1.6*pow(max(dot(V,uSun),0.),4.));}` : ''}`)
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=toScreen(gl_FragColor.rgb,vWP-cameraPosition);');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'fl-' + name + (key && key.length < 30 ? key : ''); return m;
}
