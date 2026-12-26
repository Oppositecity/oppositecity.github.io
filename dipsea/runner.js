// Runners: one anatomical body, dressed in the shader by where each point sits on the body in its rest pose.
import * as T from './lib/three.module.js';
export const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return .5*vn(p)+.25*vn(p*2.03+7.1)+.125*vn(p*4.1+3.3)+.0625*vn(p*8.2+9.);}
`;
export function runnerMaterial(o, patch) {
  const m = new T.MeshStandardMaterial({ color: 0xffffff, roughness: .6 });
  const u = {
    uSkin: { value: new T.Color(o.skin) }, uTop: { value: new T.Color(o.top) }, uShort: { value: new T.Color(o.shorts) },
    uHair: { value: new T.Color(o.hair) }, uShoe: { value: new T.Color(o.shoe) }, uTee: { value: o.tee ? 1 : 0 },
    uCap: { value: o.cap ? 1 : 0 }, uHeadless: { value: o.me ? 1 : 0 }
  };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vB;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vB;uniform vec3 uSkin,uTop,uShort,uHair,uShoe;uniform float uTee,uCap,uHeadless;` + NOISE)
      .replace('#include <color_fragment>', `
float ax=abs(vB.x),y=vB.y,rgh=.55;vec3 c=uSkin;
if(uHeadless>.5&&y>1.40&&ax<.17)discard;
float nz=fbm(vB.xy*38.+vB.z*31.);
c*=.80+.42*nz;{float f=fbm(vB.xz*190.+vB.y*170.);c*=.9+.2*f;}c=mix(c,c*vec3(1.12,.86,.8),smoothstep(.62,.8,ax)*.5+smoothstep(.05,.0,abs(y-.53))*.35);
float hem=.77+.010*sin(vB.x*40.);
bool hair=y>1.651&&vB.z<.065+(y-1.716)*.35&&ax<.2;
float scoop=vB.z>-.02?1.425+ax*ax*9.:1.475+ax*ax*2.;
if(y<.098){c=uShoe*(.8+.4*nz);rgh=.8;if(y<.022){c=vec3(.75);}else if(y>.05&&y<.062)c=mix(c,vec3(.9),.6);c=mix(c,vec3(.13,.085,.055),smoothstep(.09,.0,y)*smoothstep(.3,.7,nz)*.9);}
else if(y<.155){c=vec3(.62)*(.85+.3*nz);rgh=.95;c*=.9+.1*sin(y*900.);}
else if(y<.42){float mud=smoothstep(.40,.12,y)*smoothstep(.42,.62,fbm(vB.xy*70.+vB.z*50.));c=mix(c,vec3(.10,.065,.04),mud*.75);}
else if(y>hem&&y<1.108&&ax<.3){float f=fbm(vec2(atan(vB.x,vB.z)*7.,y*9.));c=uShort*(.62+.75*f);rgh=.85;if(y>1.085)c*=.7;if(y<hem+.014)c*=.8;float sd=abs(vB.z-.005);if(ax>.12&&sd<.012)c=mix(c,vec3(.8),.55);}
else if(y>=1.108&&y<1.56&&(y<scoop||ax>.075)&&ax<(uTee>.5?.36:.128+max(0.,1.36-y)*.5)&&(ax>.066||y<scoop)){float f=fbm(vec2(vB.x*13.+vB.z*6.,y*7.));c=uTop*(.66+.65*f);rgh=.85;
 float sweat=smoothstep(.13,.0,ax)*smoothstep(1.16,1.40,y)*step(vB.z,.0);c*=1.-.38*sweat*smoothstep(.3,.55,f);}
else if(hair){if(uCap>.5&&y>1.70){c=vec3(.75)*(.8+.3*nz);rgh=.9;}else{float st=vn(vec2(atan(vB.x,vB.z)*60.,y*14.));c=uHair*(.45+1.1*st);rgh=.5;}}
if(y>1.60&&vB.z>.03&&!hair){vec2 e=vec2((ax-.032)/.014,(y-1.695)/.0065);float k=smoothstep(1.2,.7,length(e));c=mix(c,vec3(.05,.035,.03),k);
 c=mix(c,uHair*.7,smoothstep(1.,.5,length(vec2((ax-.034)/.021,(y-1.7135)/.0045)))*.8);
 c=mix(c,c*vec3(.75,.45,.42),smoothstep(1.,.6,length(vec2(vB.x/.024,(y-1.632)/.0065))));c*=1.-.25*smoothstep(1.,.3,length(vec2(vB.x/.016,(y-1.65)/.006)));}
diffuseColor.rgb=c;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=rgh;');
    if (patch) patch(s);
  };
  m.userData.u = u; m.customProgramCacheKey = () => 'runner';
  return m;
}
