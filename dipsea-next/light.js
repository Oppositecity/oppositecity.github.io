// Light at 10,000 feet: none from above. A headlamp, the lamps of other runners, and whatever is alive.
// Every surface works this out in its own shader and goes straight to the screen, so there is nothing a phone has to read back.
import * as T from './lib/three.module.js';
import { rng } from './course.js';
export const NR = 6;
const S = 256, nd = new Uint8Array(S * S * 4), r = rng(9), lat = {}; const L = (n, x, y) => (lat[n] ??= Float32Array.from({ length: n * n }, r))[((y % n + n) % n) * n + (x % n + n) % n];
const tn = (n, x, y) => { x *= n / S; y *= n / S; const i = Math.floor(x), j = Math.floor(y); let f = x - i, g = y - j; f = f * f * (3 - 2 * f); g = g * g * (3 - 2 * g); const a = L(n, i, j), b = L(n, i + 1, j), c = L(n, i, j + 1), d = L(n, i + 1, j + 1); return a + (b - a) * f + (c - a) * g + (a - b - c + d) * f * g; };
for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const k = (y * S + x) * 4; nd[k] = 255 * (tn(6, x, y) * .5 + tn(13, x, y) * .3 + tn(29, x, y) * .2); nd[k + 1] = 255 * (tn(11, x, y) * .45 + tn(31, x, y) * .35 + tn(67, x, y) * .2); nd[k + 2] = 255 * tn(23, x, y); nd[k + 3] = 255; }
const ntex = new T.DataTexture(nd, S, S); ntex.wrapS = ntex.wrapT = T.RepeatWrapping; ntex.magFilter = T.LinearFilter; ntex.minFilter = T.LinearMipmapLinearFilter; ntex.generateMipmaps = true; ntex.needsUpdate = true;
export const U = { uNz: { value: ntex }, uTime: { value: 0 }, uFade: { value: 0 }, uLamp: { value: new T.Vector3(0, 0, -1) }, uPing: { value: -99 }, uMe: { value: new T.Vector3() }, uRun: { value: Array.from({ length: NR }, () => new T.Vector4(0, -999, 0, 0)) } };
export const GLSL = `
uniform sampler2D uNz;uniform float uTime,uFade,uPing;uniform vec3 uLamp,uMe;uniform vec4 uRun[${NR}];
float cone(vec3 d){float c=dot(d,uLamp);return smoothstep(.74,.985,c)*.85+smoothstep(.30,.95,c)*.15;}
float ring(float D){float x=D-uPing;return uPing<0.?0.:exp(-x*x*(x>0.?1.2:.09))*exp(-uPing*.035);}
// light arriving at a point: lamp, runners' lamps, and the ring of light a call sends out
vec3 lamps(vec3 p,vec3 n,float wrap){vec3 v=p-cameraPosition;float D=length(v);v/=D;float f=mix(abs(dot(n,v)),1.,wrap);
 vec3 l=vec3(1.,.96,.88)*cone(v)*f*3.1*(.22+.78*smoothstep(.8,5.,D))/(1.+D*D*.012)*exp(-D*vec3(.085,.026,.022));
 for(int i=0;i<${NR};i++){vec3 q=uRun[i].xyz-p;float d2=dot(q,q);l+=vec3(1.,.95,.86)*uRun[i].w*(.35+.65*max(dot(n,q)/sqrt(d2+.01),0.))*1.15/(1.+d2*.55);}
 return l+vec3(.10,.85,.95)*ring(D)*1.6;}
// how awake a living thing is: it lights up when something passes, or when the ring reaches it
float awake(vec3 p){vec3 q=p-uMe;float a=exp(-dot(q,q)*.10);for(int i=0;i<${NR};i++){q=uRun[i].xyz-p;a+=uRun[i].w*exp(-dot(q,q)*.22);}return min(a+ring(length(p-cameraPosition))*1.4,1.6);}
vec3 water(vec3 d){return mix(vec3(.0016,.0062,.0105),vec3(.004,.019,.031),smoothstep(-.35,.9,d.y));}
vec3 toScreen(vec3 c,vec3 v){float D=length(v);vec3 d=v/D;vec3 T=exp(-D*vec3(.050,.026,.022));
 c=c*T+water(d)*(1.-T)+cone(d)*vec3(.010,.034,.038)*(1.-exp(-D*.10));
 c=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*min(c*1.5,vec3(60.));
 c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.432951)+.238081);
 c=clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*c,0.,1.);
 c=pow(c,vec3(1./2.2));c+=(fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00583))))-.5)/200.;return c*(1.-uFade);}
`;
// opts: living (0 to 1, how much light passes through it), wind (sway in metres), glow (shader source giving vec3 gl), pre / color / vert
export function lit(m, name, opts = {}) {
  const prev = m.onBeforeCompile, key = m.customProgramCacheKey?.();
  m.onBeforeCompile = (s, rr) => {
    prev?.call(m, s, rr); Object.assign(s.uniforms, U, opts.uniforms || {});
    s.vertexShader = 'varying vec3 vWP;uniform float uTime;' + (opts.vpre || '') + '\n' + s.vertexShader
      .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (opts.wind ? `
#ifdef USE_INSTANCING
{vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.35+ip.z*.45;float w=${opts.wind.toFixed(3)}*position.y;transformed.x+=w*(sin(uTime*.55+ph)+.35*sin(uTime*1.3+ph*2.1+position.y*2.));transformed.z+=w*cos(uTime*.47+ph)*.8;}
#endif` : '') + (opts.vert || ''))
      .replace('#include <project_vertex>', '#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWP=(modelMatrix*q).xyz;}');
    let f = 'varying vec3 vWP;\n' + s.fragmentShader;
    f = f.replace('#include <common>', '#include <common>\n' + GLSL + (opts.pre || ''));
    if (opts.color) f = f.replace('#include <map_fragment>', '#include <map_fragment>\n' + opts.color);
    if (opts.rough) f = f.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + opts.rough);
    if (opts.living) f = f.replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;');
    if (opts.normal) f = f.replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + opts.normal);
    f = f.replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz);totalEmissiveRadiance+=diffuseColor.rgb*lamps(vWP,nw,${(opts.living || 0).toFixed(2)});${opts.glow || ''}}`)
      .replace('#include <tonemapping_fragment>', 'gl_FragColor.rgb=toScreen(gl_FragColor.rgb,vWP-cameraPosition);');
    s.fragmentShader = f;
  };
  m.customProgramCacheKey = () => 'wet-' + name + (key && key.length < 30 ? key : ''); return m;
}
