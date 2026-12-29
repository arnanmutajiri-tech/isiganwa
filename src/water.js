// The lake: waves of three sizes that travel, the sky in it, and on High the shore, trees and boats upside down.
import * as T from '../vendor/three.js';
import {U} from './look.js';
export const L={uT:{value:0},uLake:{value:0}};
// a pattern of slopes that repeats without a seam
let waves=null;
function pattern(){if(waves)return waves;const N=256,d=new Uint8Array(N*N*4),W=[[3,1,0,1],[2,-4,1.3,.7],[5,3,2.1,.5],[-7,6,.6,.35],[9,-5,4,.25],[4,11,5.2,.2],[13,7,2.7,.14],[-17,9,1.1,.1]],K=6.28319/N;
  const H=(u,v)=>{let h=0;for(const[a,b,p,g]of W)h+=g*Math.sin((u*a+v*b)*K+p+Math.sin((v*2-u)*K+p));return h};
  for(let v=0;v<N;v++)for(let u=0;u<N;u++){const a=(H(u+1,v)-H(u-1,v))*4,b=(H(u,v+1)-H(u,v-1))*4,l=Math.hypot(a,b,1),i=(v*N+u)*4;d[i]=128-127*a/l;d[i+1]=128-127*b/l;d[i+2]=127+127/l;d[i+3]=255}
  const t=waves=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export function water(m){const own={tW:{value:pattern()}};m.color.set(0x0f4a58);m.metalness=0;m.roughness=.1;m.envMapIntensity=1;m.normalMap=null;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,own,{uT:L.uT,uLake:L.uLake,tMir:U.tMir,uTM:U.uTM});
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;').replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vWp;uniform sampler2D tW,tMir;uniform mat4 uTM;uniform float uT,uLake;vec3 wN;')
    // far away the waves are too small to see one by one: flatter, and rougher instead
    .replace('#include <normal_fragment_maps>',`{float D=length(vViewPosition),far=smoothstep(15.,700.,D);vec2 q=vWp.xz;
vec2 w=texture2D(tW,q*.17+uT*vec2(.050,.031)).xy*(1.-far)+texture2D(tW,q.yx*vec2(-.043,.043)+uT*vec2(-.016,.021)).xy+texture2D(tW,q*.0071+uT*vec2(.004,-.003)).xy*.8-(2.8-far)*.5;
wN=normalize(vec3(w.x,1./mix(.17,.07,far),w.y));normal=normalize((viewMatrix*vec4(wN,0.)).xyz);roughnessFactor=mix(.10,.30,far);}`)
    .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>')
    .replace('#include <opaque_fragment>',`{vec3 rv=normalize(vWp-cameraPosition);float c=clamp(-dot(rv,wN),0.,1.),f=.03+.80*pow(1.-c,4.),puff=texture2D(tW,vWp.xz*.0021+uT*.0011).x;
// wind: darker and brighter fields that drift over the lake
vec3 body=reflectedLight.directDiffuse*(.75+.5*puff)+reflectedLight.indirectDiffuse,sky=getIBLRadiance(normalize(vViewPosition),normal,.12);
sky=mix(sky,sky*vec3(.86,.95,1.04),.6);
if(uLake>.001){vec4 q=uTM*vec4(vWp,1.);vec2 m=q.xy/q.w+wN.xz*vec2(.10,.16)*smoothstep(0.,60.,length(vViewPosition));vec2 e=smoothstep(vec2(0.),vec2(.03),m)*smoothstep(vec2(1.),vec2(.97),m);sky=mix(sky,min(texture2D(tMir,clamp(m,.002,.998)).rgb,vec3(5.)),uLake*e.x*e.y);}
outgoingLight=body*(1.-f)+sky*f+min(reflectedLight.directSpecular,vec3(6.));}
#include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'water';m.needsUpdate=true;return m}
