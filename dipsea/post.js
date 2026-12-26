// The camera: haze and light shafts, lens blur with speed, bloom, exposure that adapts like an eye, film response.
import * as T from './lib/three.module.js';
import { U, GLSL, DIRECT } from './light.js';
const tri = new T.BufferGeometry(); tri.setAttribute('position', new T.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
const VS = 'varying vec2 v;void main(){v=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}';
export function makePost(R, q) {
  if (DIRECT) { const n = () => ({ value: 0 }); return { u: { uExp: U.uExp, uFade: U.uFade, uSpeed: n(), uHurt: n(), uPulse: n(), uVP: { value: new T.Vector2() } }, size() { }, render(scene, camera) { R.setRenderTarget(null); R.render(scene, camera); } }; }
  const cam = new T.Camera(), scn = new T.Scene(), quad = new T.Mesh(tri); quad.frustumCulled = false; scn.add(quad);
  const mk = (fs, u) => new T.ShaderMaterial({ vertexShader: VS, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
  const half = { type: T.HalfFloatType, depthBuffer: false }, main = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: q.high ? 4 : 0 }); main.depthTexture = new T.DepthTexture(4, 4, T.UnsignedIntType);
  const vol = new T.WebGLRenderTarget(4, 4, half), b1 = new T.WebGLRenderTarget(4, 4, half), b2 = new T.WebGLRenderTarget(4, 4, half);
  const cu = { tC: { value: main.texture }, tD: { value: main.depthTexture }, tV: { value: vol.texture }, tB: { value: b1.texture }, uInv: { value: new T.Matrix4() }, uCam: { value: new T.Vector3() }, uPx: { value: new T.Vector2() }, uExp: { value: 1 }, uSpeed: { value: 0 }, uVP: { value: new T.Vector2(.5, .5) }, uHurt: { value: 0 }, uPulse: { value: 0 }, uFr: { value: 0 }, uFade: { value: 0 } };
  const vm = mk(GLSL + `varying vec2 v;uniform sampler2D tD;uniform mat4 uInv;uniform vec3 uCam;uniform float uFr;
void main(){float z=texture2D(tD,v).r;vec4 w=uInv*vec4(v*2.-1.,z*2.-1.,1.);vec3 r=w.xyz/w.w-uCam;float D=length(r);r/=D;float L=min(D,95.);float cs=max(dot(r,uSun),0.);float ph=.34+1.5*pow(cs,5.)+.35*pow(cs,2.);
float jit=fract(52.9829189*fract(dot(gl_FragCoord.xy+uFr*5.588,vec2(.06711056,.00583715))));const int N=${q.high ? 16 : q.min ? 5 : 8};float Tn=1.;vec3 S=vec3(0.);float pt=0.;
for(int i=0;i<N;i++){float a=(float(i)+jit)/float(N);float t=L*a*a;float dt=t-pt;pt=t;vec3 p=uCam+r*t;float c=canopy(p.xz);float nz=texture2D(uNz,p.xz*.012+p.y*.02+uTime*.004).r;float den=mix(.0011,.0105,c)*(.35+1.3*nz);float g=sunGap(p,c);
vec3 li=vec3(1.55,1.36,1.02)*g*ph*mix(.8,1.35,c)+mix(vec3(.62,.70,.76),vec3(.085,.115,.085),smoothstep(.05,.6,c));float e=exp(-den*dt);S+=Tn*(1.-e)*li;Tn*=e;}
if(D>95.){float e=exp(-(min(D,6000.)-95.)*(z>.999999?.000012:.00036));vec3 f=vec3(.80,.87,.92)+vec3(.6,.45,.25)*pow(cs,6.);S+=Tn*(1.-e)*f;Tn*=e;}
gl_FragColor=vec4(S,Tn);}`, { ...U, tD: cu.tD, uInv: cu.uInv, uCam: cu.uCam, uFr: cu.uFr });
  const bm = mk('varying vec2 v;uniform sampler2D tC;uniform float uExp;void main(){vec3 c=texture2D(tC,v).rgb*uExp;if(!(c.r+c.g+c.b<1e4))c=vec3(0.);float l=max(c.r,max(c.g,c.b));gl_FragColor=vec4(min(c*smoothstep(1.,2.6,l),vec3(6.)),1.);}', { tC: cu.tC, uExp: cu.uExp });
  const gu = { tC: { value: null }, uD: { value: new T.Vector2() } }, gm = mk('varying vec2 v;uniform sampler2D tC;uniform vec2 uD;void main(){vec3 c=texture2D(tC,v).rgb*.2;for(int i=1;i<6;i++){float w=.2*exp(-float(i*i)*.09);c+=(texture2D(tC,v+uD*float(i)).rgb+texture2D(tC,v-uD*float(i)).rgb)*w*.62;}gl_FragColor=vec4(c,1.);}', gu);
  const cm = mk(`varying vec2 v;uniform sampler2D tC,tD,tV,tB;uniform vec2 uPx,uVP;uniform float uExp,uSpeed,uHurt,uPulse,uFr,uFade;
float h(vec2 p){p=fract(p*vec2(443.897,441.423));p+=dot(p,p.yx+19.19);return fract((p.x+p.y)*p.x);}
vec3 film(vec3 x){x=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777)*x;vec3 a=x*(x+.0245786)-.000090537,b=x*(.983729*x+.432951)+.238081;x=a/b;return clamp(mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602)*x,0.,1.);}
vec4 fogAt(vec2 p){vec2 e=uPx*2.2;return(texture2D(tV,p+e*vec2(.5,1.))+texture2D(tV,p+e*vec2(-1.,.5))+texture2D(tV,p+e*vec2(-.5,-1.))+texture2D(tV,p+e*vec2(1.,-.5)))*.25;}
void main(){vec2 d=v-uVP;float r2=dot(d,d);float j=h(v*917.+uFr)-.5;vec3 c=vec3(0.);float amt=uSpeed*smoothstep(.04,.5,r2)*.030;for(int i=0;i<6;i++){float k=(float(i)+j)/6.;c+=texture2D(tC,v-d*amt*k).rgb;}c/=6.;
if(amt<.0015){vec2 e=uPx;vec3 s=texture2D(tC,v).rgb;c=s;}
{vec2 o=d*r2*.0065;c.r=mix(c.r,texture2D(tC,v+o).r,.8);c.b=mix(c.b,texture2D(tC,v-o).b,.8);vec2 e=uPx*.75;c=mix(c,(texture2D(tC,v+e).rgb+texture2D(tC,v-e).rgb+texture2D(tC,v+vec2(e.x,-e.y)).rgb+texture2D(tC,v+vec2(-e.x,e.y)).rgb)*.25,.34);}
vec4 f=fogAt(v);if(!(c.r+c.g+c.b<1e4&&c.r+c.g+c.b>=0.))c=vec3(0.);if(!(f.r+f.g+f.b+f.a<1e4))f=vec4(0.,0.,0.,1.);c=c*f.a+f.rgb;c+=texture2D(tB,v).rgb*.20/uExp;c*=uExp;
float vg=1.-.42*smoothstep(.12,.75,r2);vg*=1.-uPulse*smoothstep(.06,.5,r2)*.55;c*=vg;
c=film(c*1.12);float l=dot(c,vec3(.2126,.7152,.0722));c=mix(vec3(l),c,.86-uHurt*.5);c=mix(c*c*(3.-2.*c),c,.72);
c=pow(c,vec3(1./2.2));c+=(h(v*1231.+uFr*.37)-.5)*.030*(1.-l*.6);c*=1.-uFade;gl_FragColor=vec4(c,1.);}`, cu);
  const pass = (m, t) => { quad.material = m; R.setRenderTarget(t); R.render(scn, cam); };
  let W, H, fr = 0; const tmp = new T.Vector3();
  return { u: cu,
    size(w, h) { if (w === W && h === H) return; W = w; H = h; main.setSize(w, h); vol.setSize(w >> 1, h >> 1); b1.setSize(w >> 2, h >> 2); b2.setSize(w >> 2, h >> 2); cu.uPx.value.set(1 / w, 1 / h); },
    render(scene, camera) { fr = (fr + 1) % 61; cu.uFr.value = fr; R.setRenderTarget(main); R.clear(); R.render(scene, camera); camera.updateMatrixWorld(); cu.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse); cu.uCam.value.setFromMatrixPosition(camera.matrixWorld);
      pass(vm, vol); pass(bm, b1); gu.tC.value = b1.texture; gu.uD.value.set(4 / W * 1.4, 0); pass(gm, b2); gu.tC.value = b2.texture; gu.uD.value.set(0, 4 / H * 1.4); pass(gm, b1); pass(cm, null); } };
}
