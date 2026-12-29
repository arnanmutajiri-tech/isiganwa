// The finer looks of the picture: mist in the valleys, sun haze, wet roads that mirror the street,
// buildings and lamps that slide over the paint of the cars, soft shadows under them, flames and spray.
// Everything here is only light and colour. Nothing touches how a car drives.
import * as T from '../vendor/three.js';
import {clamp} from './route.js';
import {SPEC} from './physics.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),N=7; // lights that shine on a wet road: 4 lamps, your tail lights, 2 other cars

// ---- mist lies lower down in the valleys, and turns warm towards the sun
const lit='defined(STANDARD)||defined(LAMBERT)';
T.ShaderChunk.fog_fragment=`#ifdef USE_FOG
{float fd=vFogDepth;vec3 fc=fogColor;float ff;
#if ${lit}
float dy=dot(viewMatrix[1].xyz,-vViewPosition);fd*=1.+1.1*smoothstep(-3.,-45.,dy);
#endif
#ifdef FOG_EXP2
ff=1.-exp(-fogDensity*fogDensity*fd*fd);
#else
ff=smoothstep(fogNear,fogFar,fd);
#endif
#if (${lit}) && NUM_DIR_LIGHTS>0
float sg=max(dot(normalize(-vViewPosition),directionalLights[0].direction),0.);sg*=sg;sg*=sg;vec3 sc=directionalLights[0].color*(1.-smoothstep(.25,.75,dot(viewMatrix[1].xyz,directionalLights[0].direction)));
fc+=sc*sg*.09;ff=max(ff,sg*min(.3,.12*length(sc))*(1.-exp(-fd*.006)));
// the clouds throw their shade on the hills, by day
{float hi=smoothstep(.55,.75,dot(viewMatrix[1].xyz,directionalLights[0].direction));if(hi>0.&&vFogDepth>60.){vec2 w=(cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz).xz*.0031;w+=.9*sin(w.yx*1.7+vec2(.4,2.1));float c=sin(w.x)*sin(w.y*1.13+.6)+.35*sin(w.x*2.7+1.)*sin(w.y*2.3);gl_FragColor.rgb*=1.-.30*hi*smoothstep(.12,.55,c)*smoothstep(60.,260.,vFogDepth);}}
#endif
gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);}
#endif`;

// ---- film colours: a soft curve, shadows a little cooler, lights a little warmer, and fuller greens and reds.
// It is part of turning light into colour, so it costs nothing extra and phones get it too
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\( vec3 color \) \{ return color; \}/,`vec3 CustomToneMapping(vec3 color){vec3 x=ACESFilmicToneMapping(color);x=mix(x,x*x*(3.-2.*x),.16);float l=dot(x,vec3(.25,.65,.10)),hi=max(x.r,max(x.g,x.b)),lo=min(x.r,min(x.g,x.b));
x=mix(vec3(l),x,1.+.13*(1.-smoothstep(.0,.75,hi-lo)));x+=x*(1.-x)*mix(vec3(-.045,.0,.055),vec3(.050,.012,-.050),smoothstep(.04,.5,l));return clamp(x,0.,1.);}`);

// ---- shared by the road and the cars
export const U={
  tMir:{value:null},uTM:{value:new T.Matrix4()},uMir:{value:0},uOn:{value:0},
  uSL:{value:Array.from({length:N},()=>new T.Vector4())},uSC:{value:Array.from({length:N},()=>V())},uSZ:{value:new Float32Array(N)},
  uRd:{value:new T.Vector4(0,1,13,0)},uCp:{value:V()},uWall:{value:new T.Color(.5,.45,.4)},uLa:{value:0}};
{const d=new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);d.needsUpdate=true;U.tMir.value=d;U.none=d}

// what the road material adds. It needs `n0` (the smooth normal), `normal`, `wPud` and `uWet`
export const ROAD_VARS=`uniform sampler2D tMir;uniform mat4 uTM;uniform float uMir,uOn;uniform vec4 uSL[${N}];uniform vec3 uSC[${N}];uniform float uSZ[${N}];varying vec3 vWp;`;
export const ROAD_LIGHT=`if(uOn>0.){vec3 rv=normalize(vWp-cameraPosition),g0=inverseTransformDirection(n0,viewMatrix),g1=inverseTransformDirection(normal,viewMatrix),gd=g1-g0;
float fr=pow(1.-clamp(-dot(rv,g0),0.,1.),4.),sm=wPud*.8+.2;
if(uMir>.001){vec4 q=uTM*vec4(vWp,1.);vec2 m=q.xy/q.w+gd.xz*vec2(.05,.16)*(1.-wPud*.7);vec2 e=smoothstep(vec2(0.),vec2(.04),m)*smoothstep(vec2(1.),vec2(.96),m);
float lo=mix(1.9,.2,wPud);vec3 c=(textureLod(tMir,m,lo).rgb*2.+textureLod(tMir,m+vec2(0.,.022*(1.-wPud)),lo+.6).rgb+textureLod(tMir,m-vec2(0.,.022*(1.-wPud)),lo+.6).rgb)*.25;
float k=uMir*uWet*e.x*e.y;outgoingLight-=reflectedLight.indirectSpecular*k;outgoingLight=mix(outgoingLight,min(c,vec3(7.)),k*(.10+.80*fr)*(.78+.22*wPud));}
vec3 rr=reflect(rv,normalize(g0+gd*.5)),add=vec3(0.);vec2 ra=normalize(rr.xz+1e-5);
for(int i=0;i<${N};i++){vec4 L=uSL[i];if(L.w<=0.)continue;vec3 l=L.xyz-vWp;float d=length(l);l/=d;vec2 b=normalize(l.xz+1e-5);float h=ra.x*b.y-ra.y*b.x,v=rr.y-l.y,w=.028+uSZ[i]/d;
add+=uSC[i]*L.w*step(0.,dot(ra,b))*exp(-h*h/(w*w)-v*v*mix(16.,60.,wPud))*uWet*(.12+.88*fr)*sm*1.1;
add+=diffuseColor.rgb*uSC[i]*L.w*step(.3,uSZ[i])*exp(-dot(vWp.xz-L.xz,vWp.xz-L.xz)*.8)*.8;}
outgoingLight=max(outgoingLight,vec3(0.))+add;}
#include <opaque_fragment>`;

// ---- stones, bricks, tiles and window frames that stand out of their flat pictures (High; Medium only gets the dark gaps)
// The picture itself says what lies deep: mortar and gaps are darker than what is around them. From that come the bumps,
// the shade in every gap, and which parts are smooth (glass) or rough (stone).
const RELIEFS=new Set();let depth=0;
export const RELIEF_NORMAL=`#if RELIEF>1
{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1)*faceDirection;vec3 gr=sign(dt)*(rD.x*r1+rD.y*r2);normal=normalize(abs(dt)*normal-gr);}
#endif`;
const chunk=(k,add)=>T.ShaderChunk[k]+=`\n#if defined(RELIEF) && defined(USE_MAP)\n${add}\n#endif`;
chunk('map_fragment',`#if RELIEF>0
const vec3 LU=vec3(.30,.55,.15);float rL=dot(sampledDiffuseColor.rgb,LU),rB=dot(texture2D(map,vMapUv,2.6).rgb,LU);diffuseColor.rgb*=1.-clamp((rB-rL)*2.2,0.,.42);
float rG=smoothstep(.0,.05,sampledDiffuseColor.b-sampledDiffuseColor.r)*(1.-smoothstep(.18,.34,rL));
#if RELIEF>1
vec2 rD=(vec2(dot(texture2D(map,vMapUv+dFdx(vMapUv)).rgb,LU),dot(texture2D(map,vMapUv+dFdy(vMapUv)).rgb,LU))-rL)*.05*(1.-rG);
#endif
#endif`);
chunk('roughnessmap_fragment',`#if RELIEF>0
roughnessFactor=mix(clamp(roughnessFactor+.10-(rL-rB)*1.1,.3,1.),.16,rG);
#endif`);
chunk('normal_fragment_maps',RELIEF_NORMAL);
const deepen=m=>{m.defines={...m.defines,RELIEF:depth};m.needsUpdate=true};
export const relief=m=>{RELIEFS.add(m);deepen(m);m.addEventListener('dispose',()=>RELIEFS.delete(m));return m};
export function setRelief(n){depth=n;RELIEFS.forEach(deepen)}

// ---- cars: the street slides over the paint and glass
const CAR_VARS=`uniform vec4 uRd;uniform vec3 uCp,uWall;uniform float uLa;float hc(float n){return fract(sin(n*12.98)*43758.5);}`;
const CAR_LIGHT=`{vec3 vw=inverseTransformDirection(-normalize(vViewPosition),viewMatrix),nw=inverseTransformDirection(normal,viewMatrix),r=reflect(vw,nw),wp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;
float F=.05+.95*pow(1.-clamp(-dot(vw,nw),0.,1.),4.);vec2 S=vec2(-uRd.y,uRd.x);float sx=dot(r.xz,S),al=dot(r.xz,uRd.xy),z0=dot(wp.xz-uCp.xz,uRd.xy)+uRd.w;
float t=uRd.z/max(abs(sx),.03),y=1.+r.y*t,z=z0+al*t,s=step(0.,sx)*7.,c=floor(z/9.),f=fract(z/9.),h=hc(c+s),H=2.5+6.*h*step(.28,h),near=exp(-t*.011),soft=.02+t*.012;
float wall=smoothstep(soft,-soft,(y-H)/6.)*smoothstep(-.6,.2,y)*smoothstep(0.,.05+t*.003,f)*smoothstep(1.,.95-t*.003,f)*near;
float win=step(.3,fract(f*4.))*step(.35,fract(y/3.))*exp(-t*.03);vec3 col=uWall*(.55+.7*hc(c*1.7+s))*(1.-.45*win)+vec3(1.,.72,.38)*win*uLa*step(.55,hc(c+floor(y/3.)*3.+floor(f*4.)))*.9;
vec3 was=reflectedLight.indirectSpecular;
#ifdef USE_CLEARCOAT
was=clearcoatSpecularIndirect*material.clearcoat;
#endif
outgoingLight+=(col*F-was)*wall*.9;
if(uLa>0.&&r.y>.08){float k=7./r.y,la=abs(sx*k)-4.4,lz=(fract((z0+al*k)/42.)-.5)*42.;outgoingLight+=vec3(1.,.72,.42)*uLa*exp(-la*la*.25-lz*lz*.06)*(.2+F)*1.1;}
// a thin line of light along the edges, from the sky above and the low sun behind
{float rim=pow(1.-clamp(-dot(vw,nw),0.,1.),5.)*smoothstep(-.35,.5,nw.y);vec3 rc=vec3(.10,.12,.14);
#ifdef USE_FOG
rc=fogColor*.22;
#endif
#if NUM_DIR_LIGHTS>0
rc+=directionalLights[0].color*.22*pow(max(dot(vw,inverseTransformDirection(directionalLights[0].direction,viewMatrix)),0.),2.);
#endif
outgoingLight+=rc*rim;}
outgoingLight=clamp(outgoingLight,vec3(0.),vec3(2.4));}
#include <opaque_fragment>`;
const carShader=s=>{Object.assign(s.uniforms,{uRd:U.uRd,uCp:U.uCp,uWall:U.uWall,uLa:U.uLa});s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+CAR_VARS).replace('#include <opaque_fragment>',CAR_LIGHT)};
export const shiny=m=>{m.onBeforeCompile=carShader;return m};

// ---- the soft dark patch under a car, where little light reaches the road
let under=null;
export function underCar(g){if(!under){const t=new T.TextureLoader().load(new URL('../assets/under.webp',import.meta.url).href);under={g:new T.PlaneGeometry(2.8,5.2).rotateX(-Math.PI/2),m:new T.MeshBasicMaterial({color:0,alphaMap:t,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3})}}
  const o=new T.Mesh(under.g,under.m);o.position.set(0,.02-SPEC.cg,.07);o.renderOrder=1;g.add(o);return o}

// ---- flames from the exhausts during a boost
let fl=null;
export function flames(){if(!fl){const P=[],E=[],ix=[],n=14,m=8;for(const x of[-.52,.52]){const k=P.length/3;for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){const v=j/m,a=i/n*6.2832,r=.075*(1-v)**.7*(1+1.5*v);P.push(x+Math.cos(a)*r,.225-SPEC.cg+Math.sin(a)*r,1.98+v*1.5);E.push(v,x)}for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=k+j*(n+1)+i;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('e',new T.Float32BufferAttribute(E,2));g.setIndex(ix);
    fl={g,m:new T.ShaderMaterial({uniforms:{t:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,vertexShader:'attribute vec2 e;uniform float t;varying float v;varying vec2 q;void main(){v=e.x;q=vec2(position.x*9.+e.y*7.,position.y*9.);vec3 p=position;float w=v*v*.10;p.x+=sin(t*47.+v*9.+e.y*5.)*w;p.y+=cos(t*39.+v*8.+e.y*9.)*w;p.z-=v*.45*(.5+.5*sin(t*61.+e.y*20.));gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',fragmentShader:`varying float v;varying vec2 q;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float a=n(vec2(q.x+q.y,v*7.-t*19.))*.65+n(vec2(q.x*2.3-q.y,v*15.-t*31.))*.35,body=smoothstep(v*1.05-.16,v*1.05+.20,a),ring=.75+.5*pow(.5+.5*cos(v*34.),3.)*(1.-smoothstep(.2,.55,v));
vec3 c=mix(vec3(.30,.62,2.6),vec3(2.7,.95,.13),smoothstep(.05,.30,v));c=mix(c,vec3(1.7,.26,.03),smoothstep(.42,.9,v));gl_FragColor=vec4(c*body*ring*(1.-v)*(1.-v*.6),1.);}`})}}
  const o=new T.Mesh(fl.g,fl.m);o.renderOrder=6;o.visible=false;o.frustumCulled=false;return o}
export const burn=dt=>{if(fl)fl.m.uniforms.t.value=(fl.m.uniforms.t.value+dt)%100};

// ---- the street upside down, for wet roads. Only on High
export class Mirror{
  constructor(R){this.R=R;this.cam=new T.PerspectiveCamera();this.rt=null;this.off=false;this.t=0;this.f=60}
  size(w,h){this.w=Math.max(2,Math.min(960,w>>1));this.h=Math.max(2,Math.round(this.w*h/w));if(this.rt)this.rt.setSize(this.w,this.h)}
  // point p on the road, rise g along the direction tx, tz
  draw(scene,cam,world,p,tx,tz,g,lake){const R=this.R,v=this.cam,W=world.water;if(!this.rt){this.rt=new T.WebGLRenderTarget(this.w,this.h,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});}
    const n=V(-tx*g,1,-tz*g).normalize(),c=V().setFromMatrixPosition(cam.matrixWorld),d=V().subVectors(p,c);if(d.dot(n)>0)return false;const pos=d.clone().reflect(n).negate().add(p),
      q=new T.Matrix4().extractRotation(cam.matrixWorld),look=V(0,0,-1).applyMatrix4(q).add(c),aim=V().subVectors(p,look).reflect(n).negate().add(p);v.position.copy(pos);v.up.set(0,1,0).applyMatrix4(q).reflect(n);v.lookAt(aim);v.far=cam.far;v.updateMatrixWorld();v.projectionMatrix.copy(cam.projectionMatrix);v.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    U.uTM.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(v.projectionMatrix).multiply(v.matrixWorldInverse);
    // cut away what lies below the road
    const pl=new T.Plane().setFromNormalAndCoplanarPoint(n,p.clone().addScaledVector(n,-.12)).applyMatrix4(v.matrixWorldInverse),k=new T.Vector4(pl.normal.x,pl.normal.y,pl.normal.z,pl.constant),e=v.projectionMatrix.elements,
      s=new T.Vector4((Math.sign(k.x)+e[8])/e[0],(Math.sign(k.y)+e[9])/e[5],-1,(1+e[10])/e[14]);k.multiplyScalar(2/k.dot(s));e[2]=k.x;e[6]=k.y;e[10]=k.z+1;e[14]=k.w;
    if(W)W.visible=false;const road=world.mRoad,auto=R.shadowMap.autoUpdate,rt=R.getRenderTarget(),mir=U.uMir.value;road.visible=!!lake;world.mPool.visible=false;if(under)under.m.visible=false;R.shadowMap.autoUpdate=false;U.tMir.value=U.none;U.uMir.value=0;
    R.setRenderTarget(this.rt);R.clear();R.render(scene,v);R.setRenderTarget(rt);road.visible=true;if(W)W.visible=true;world.mPool.visible=world.night>0;if(under)under.m.visible=true;R.shadowMap.autoUpdate=auto;U.tMir.value=this.rt.texture;U.uMir.value=mir;return true}
}

// ---- ambient occlusion: corners, gaps and the ground under things get less light. Half size, High only
export class Shade{
  constructor(){this.rt=new T.WebGLRenderTarget(4,4,{depthBuffer:false});this.cam=new T.OrthographicCamera(-1,1,1,-1,0,1);this.m=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tD:{value:null},vw:{value:null}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
    // vw: half width and height of the view at 1 m, near, far
    fragmentShader:`varying vec2 v;uniform sampler2D tD;uniform vec4 vw;
vec3 P(vec2 u){ivec2 S=textureSize(tD,0),c=clamp(ivec2(u*vec2(S)),ivec2(0),S-1);float z=vw.z*vw.w/(vw.w-texelFetch(tD,c,0).x*(vw.w-vw.z));return vec3((vec2(c)+.5)/vec2(S)*2.-1.,-1.)*vec3(vw.xy,1.)*z;}
float shade(){vec3 p=P(v);float z=-p.z;if(z>110.||z<.9)return 1.;vec3 px=dFdx(p),py=dFdy(p),n=normalize(cross(px,py));if(abs(px.z)+abs(py.z)>z*.2)return 1.;
float R=.95,a=1.5708*mod(floor(gl_FragCoord.x)+2.*floor(gl_FragCoord.y),4.)*.25,o=0.;vec2 q=min(R/(z*vw.xy*2.),vec2(.11));
for(int i=0;i<12;i++){float f=(float(i)+.5)/12.,t=a+float(i)*2.4;vec3 w=P(v+vec2(cos(t),sin(t))*q*f)-p;float l=dot(w,w);o+=max(0.,dot(w,n)-.012-z*.0025)/(l+.02)*smoothstep(R*R*1.6,R*R*.3,l);}
return 1.-min(.62,o*.125)*smoothstep(110.,45.,z);}
void main(){gl_FragColor=vec4(shade());}`});this.s=new T.Scene();const q=new T.Mesh(new T.PlaneGeometry(2,2),this.m);q.frustumCulled=false;this.s.add(q)}
  draw(R,from,vw){const w=from.width+1>>1,h=from.height+1>>1;if(this.rt.width!==w||this.rt.height!==h)this.rt.setSize(w,h);this.m.uniforms.tD.value=from.depthTexture;this.m.uniforms.vw.value=vw;const was=R.getRenderTarget(),au=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;R.setRenderTarget(this.rt);R.render(this.s,this.cam);R.setRenderTarget(was);R.shadowMap.autoUpdate=au;return this.rt.texture}
}

// ---- once for every picture: where the light on the road comes from
const HOT=new T.Color(1,.70,.38),RED=new T.Color(1,.05,.03),tmp=[];
export function street(route,car,cars,k){ // k: lights 0..1 of the lamps, wet, tail lights on
  const i=car.i,st=route.step,tx=route.tx[i],tz=route.tz[i];U.uCp.value.copy(car.p);const o=street.o,lap=route.length;let s=i*st+(car.p.x-route.x[i])*tx+(car.p.z-route.z[i])*tz;U.uRd.value.set(tx,tz,route.hw+7,s%378);
  const L=U.uSL.value,C=U.uSC.value,Z=U.uSZ.value;for(const l of L)l.w=0;let n=0;
  if(k.lamp>0&&route.city)for(let a=Math.ceil((i-4-14)/9)*9+4,m=0;m<4&&a<i+60;a+=9){if(!route.loop&&(a<0||a>=route.n))continue;const w=route.w(a),q=((w/9|0)%2?1:-1)*(route.hw-1.3),d=Math.abs(a-i)*st;if(w%9!==4)continue;L[n].set(route.x[w]-route.tz[w]*q,route.y[w]+8,route.z[w]+route.tx[w]*q,k.lamp*1.3*clamp((130-d)/50,0,1));C[n].set(HOT.r,HOT.g,HOT.b);Z[n]=.10;n++;m++}
  n=4;if(k.tail>0){tmp.length=0;for(const c of cars){const d=c.p.distanceToSquared(car.p);if(d<4900)tmp.push([d,c])}tmp.sort((a,b)=>a[0]-b[0]);for(const[,c]of tmp.slice(0,3)){const b=c.brk>.05?2.4:1;L[n].set(c.p.x-c.f.x*2.12,c.p.y+.34,c.p.z-c.f.z*2.12,k.tail*b);C[n].set(RED.r,RED.g,RED.b);Z[n]=.62;n++}}
  U.uOn.value=k.wet||k.tail>0||k.lamp>0?1:0}
