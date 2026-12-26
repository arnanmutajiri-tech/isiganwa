// What you only see from close by: the grain of plaster and concrete, cracks in the tarmac, chipped paint on the kerbs,
// red dust, streaks left by the rain. All of it comes from one small picture that is drawn here at the start,
// so nothing extra is downloaded and phones get it too.
import * as T from '../vendor/three.js';
import {clamp,hash} from './route.js';
const N=512;
// red: fine grain, green: soft stains, blue: thin cracks, alpha: chips of paint. It repeats without a seam
function draw(){
  const noise=(n,seed)=>{const g=new Float32Array(n*n);for(let i=0;i<n*n;i++)g[i]=hash(i%n+seed,(i/n|0)+seed*3);return(x,y)=>{const u=x*n/N,v=y*n/N,a=Math.floor(u),b=Math.floor(v);let s=u-a,t=v-b;s=s*s*(3-2*s);t=t*t*(3-2*t);const q=(i,j)=>g[(j%n)*n+i%n],k=q(a,b)*(1-s)+q(a+1,b)*s;return k+(q(a,b+1)*(1-s)+q(a+1,b+1)*s-k)*t}};
  const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#000';x.fillRect(0,0,N,N);x.lineCap=x.lineJoin='round';
  // a crack wanders on, turns a little at every step and sometimes splits
  const crack=(px,py,a,len,w,k)=>{const p=[[px,py]],turn=a;for(let i=0;i<len;i++){a+=(hash(k,i)-.5)*1.5;a+=(turn-a)*.25;px+=Math.cos(a)*7;py+=Math.sin(a)*7;p.push([px,py]);if(w>1&&hash(k,i+400)<.07)crack(px,py,a+(hash(k,i+500)<.5?-1:1)*(.7+hash(k,i+600)*.6),6+hash(k,i+700)*12,w*.6,k*7+i)}
    for(const dx of[-N,0,N])for(const dy of[-N,0,N]){x.lineWidth=w;x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0]+dx,q[1]+dy));x.stroke()}};
  for(let k=0;k<9;k++){x.strokeStyle=`rgba(255,255,255,${.55+hash(k,1)*.45})`;crack(hash(k,2)*N,hash(k,3)*N,(k%3?1.57:0)+(hash(k,4)-.5)*.7,22+hash(k,5)*34,1.2+hash(k,6),k+20)}
  const cr=x.getImageData(0,0,N,N).data,L=[4,8,16,32,64,128,256].map((n,i)=>noise(n,i+11)),d=new Uint8Array(N*N*4);
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const k=(j*N+i)*4,n=L.map(f=>f(i,j)),v=hash(i+7,j+3);
    d[k]=255*clamp(.5+(n[6]-.5)*.62+(n[5]-.5)*.42+(v-.5)*.5,0,1);d[k+1]=255*clamp(n[0]*.36+n[1]*.28+n[2]*.2+n[3]*.16,0,1);d[k+2]=cr[k];d[k+3]=255*clamp(n[2]*.3+n[3]*.3+n[4]*.25+n[5]*.15,0,1)}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t}
export const D={tDet:{get value(){return this.t||(this.t=draw())},t:null}};

const chunk=(k,add)=>T.ShaderChunk[k]+=`\n#ifdef FINISH\n#if DETAIL>0\n${add}\n#endif\n#endif`;
chunk('map_pars_fragment','uniform sampler2D tDet;float dG;');
// FINISH says what it is: 1 things made of metal and concrete, 2 walls and roofs, 3 kerbs, 4 pavement
chunk('roughnessmap_fragment',`{vec3 wp=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz,wn=normalize(cross(dFdx(wp),dFdy(wp)));float up=abs(wn.y),near=1.-smoothstep(18.,75.,length(vViewPosition));
vec2 s=normalize(vec2(-wn.z,wn.x)+1e-4),du=up>.6?wp.xz:vec2(dot(wp.xz,s),wp.y);
vec4 d1=texture2D(tDet,du*.8),d2=texture2D(tDet,du*.13+.37);dG=d1.r;
// Medium leaves out what costs the most, for phones
#if FINISH==1
diffuseColor.rgb*=1.+(d1.r-.5)*.26*near+(d2.g-.5)*.26;
#elif FINISH==2
diffuseColor.rgb*=1.+(d1.r-.5)*.34*near+(d2.g-.5)*.40;
// the rain leaves long pale and dark streaks on walls
#if DETAIL>1
if(up<.4)diffuseColor.rgb*=1.-.24*smoothstep(.52,.78,texture2D(tDet,vec2(du.x*.42,du.y*.028)).a);
#endif
#ifdef FOOT
{float e=smoothstep(.16,.0,vMapUv.y+(d1.a-.5)*.10);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.78,.57,.43),e*.75);}
#endif
#elif FINISH==3
{float chip=smoothstep(.62,.72,texture2D(tDet,du*.42).a+(d2.g-.5)*.5),old=smoothstep(.35,.75,d2.g);diffuseColor.rgb*=1.+(d1.r-.5)*.5*near;diffuseColor.rgb=mix(diffuseColor.rgb+.012,vec3(.20,.18,.155)*(.6+d1.r*.8),chip*.7);
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.19,.12),.05+.16*old);}
#else
{float dust=smoothstep(.45,.75,d2.g);diffuseColor.rgb*=1.+(d1.r-.5)*.40*near;
#if DETAIL>1
diffuseColor.rgb*=.86+.34*texture2D(tDet,du*.045).g;
#endif
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.21,.13),dust*.22);diffuseColor.rgb*=1.-.4*smoothstep(.72,.80,d1.a)*smoothstep(.5,.6,d2.a);}
#endif
roughnessFactor=clamp(roughnessFactor+(d1.r-.5)*.25*near,.05,1.);}`);
chunk('normal_fragment_maps',`#if DETAIL>1
{vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition),r1=cross(py,normal),r2=cross(normal,px);float dt=dot(px,r1)*faceDirection,h=dG*.0028*(1.-smoothstep(5.,16.,length(vViewPosition)));vec3 gr=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2);normal=normalize(abs(dt)*normal-gr);}
#endif`);
const ALL=new Set();let level=0;
const set=m=>{m.defines={...m.defines,DETAIL:level};m.needsUpdate=true};
export const finish=(m,kind,foot)=>{m.defines={...m.defines,FINISH:kind,...(foot?{FOOT:1}:{})};const own=m.onBeforeCompile;m.onBeforeCompile=function(s,r){own.call(this,s,r);s.uniforms.tDet=D.tDet};m.customProgramCacheKey=()=>own.toString();ALL.add(m);set(m);m.addEventListener('dispose',()=>ALL.delete(m));return m};
// materials that only want to know how fine the graphics are
export const graded=m=>{ALL.add(m);set(m);m.addEventListener('dispose',()=>ALL.delete(m));return m};
export function setDetail(n){level=n;ALL.forEach(set)}

// a round post, a little thinner at the top
export function post(G,x,y,z,r0,r1,h,c,n=8){const k=G.k;for(let i=0;i<=n;i++){const a=i/n*Math.PI*2,u=Math.cos(a),v=Math.sin(a);G.v(x+u*r0,y,z+v*r0,u,0,v,0,0,c);G.v(x+u*r1,y+h,z+v*r1,u,0,v,0,0,c)}for(let i=0;i<n;i++){const a=k+i*2;G.i.push(a,a+1,a+2,a+2,a+1,a+3)}}
