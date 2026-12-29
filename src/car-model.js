// The 3D cars, shaped in code. Here: our own small hatchback for the MAISON ARNAN garage, and everything all cars share
// (paint, wheels, lights, the inside). The bodies of the other cars are in garage.js.
import * as T from '../vendor/three.js';
import {clamp,lerp,smooth} from './route.js';
import {SPEC} from './physics.js';
import {shiny,underCar} from './look.js';
import {shell,shape,kindOf,WHEELS} from './garage.js';
import {RACER,FAST,buildFormula} from './formula.js';
import SHADE from '../assets/car-shade.js';
const L=2.02,W=.905,FW=-SPEC.front,RW=SPEC.wheelbase-SPEC.front,Ra=.385,MID=.07; // half length, half width, axles (z), arch radius, body centre
const sg=v=>Math.sign(v),pw=(v,n)=>sg(v)*Math.abs(v)**n;
// plan outline: t 0..1 goes round the car from the nose (z-) along the right side to the tail and back
const outline=(t,hw,hl,n=5.2)=>{const a=t*Math.PI*2;return[pw(Math.sin(a),2/n)*hw,-pw(Math.cos(a),2/n)*hl]};
const deck=z=>{const u=(z-MID)/L;return u<-.45?lerp(.735,.93,smooth(-1.02,-.40,u)):u>.75?lerp(.985,.93,smooth(.75,1.02,u)):lerp(.93,.985,smooth(-.45,.75,u))};
const flank=(y,z)=>{const u=Math.abs(z-MID)/L;let k=1-.055*smooth(.62,.2,y)-.035*smooth(.72,.98,y)+.012*Math.exp(-(((y-.68)/.05)**2));const hip=.034*Math.exp(-(((y-.74)/.17)**2))*smooth(.05,.95,(z-.2)/1.25)*smooth(2.16,1.75,z);return k+hip-(u>.8?.03*(u-.8)*5*Math.abs(y-.52)*2:0)};
const archY=(z,side)=>{if(side<.55)return 0;let b=0;for(const c of[FW,RW]){const d=Math.abs(z-c);if(d<Ra)b=Math.max(b,SPEC.R+Math.sqrt(Ra*Ra-d*d))}return b};
function grid(nu,nv,fn,closeU=true){const p=[],uv=[],ix=[];for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=fn(i/nu,j/nv,i,j);p.push(q[0],q[1],q[2]);uv.push(i/nu,j/nv)}
  const w=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i;ix.push(a,a+w,a+1,a+1,a+w,a+w+1)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  if(closeU){const n=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*w,b=a+nu,x=n.getX(a)+n.getX(b),y=n.getY(a)+n.getY(b),z=n.getZ(a)+n.getZ(b),l=Math.hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(b,x/l,y/l,z/l)}}return g}
// a wheel that turns fast is seen as a soft disc, not as single spokes
const BLUR={};let hazeT=null;
function haze(kind,col){if(!hazeT){const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);for(const[p,l,a]of[[0,150,0],[.17,150,0],[.24,170,.9],[.42,205,.72],[.60,175,.62],[.74,215,.7],[.90,235,.86],[.96,120,.9],[1,60,0]])g.addColorStop(p,`rgba(${l},${l},${l},${a})`);x.fillStyle=g;x.fillRect(0,0,128,128);hazeT=new T.CanvasTexture(c);hazeT.colorSpace=T.SRGBColorSpace}
  return BLUR[kind]||(BLUR[kind]=new T.MeshStandardMaterial({map:hazeT,color:col,metalness:.6,roughness:.4,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide}))}
export const spin=v=>{const o=clamp((v-7)/16,0,1)*.92;for(const k in BLUR)BLUR[k].opacity=o};
// outline steps, packed closely round the wheel arches
const TS=(()=>{const a=[];const N=2400;let last=-1;for(let i=0;i<=N;i++){const t=i/N,[x,z]=outline(t,W,L),zz=z+MID;const s=Math.abs(x)/W;let near=1e9;for(const c of[FW,RW])near=Math.min(near,Math.abs(Math.abs(zz-c)-Ra));const step=s>.55&&near<.05?.0008:s>.55&&near<.3?.004:.009;if(t-last>=step||i===N){a.push(t);last=t}}a[0]=0;a[a.length-1]=1;return a})();
const skin=(t,y,off=0)=>{const[x,z]=outline(t,1,1);const zz=z*L+MID,k=flank(y,zz);const e=off;return[x*(W*k+e),y,z*(L*lerp(k,1,.5)+e)+MID]};
function body(){const nu=TS.length-1,bott=6,side=16,round=5,lid=9,nv=side+round+lid;
  const g=grid(nu,nv,(u,v,i,j)=>{const t=TS[i],[ox,oz]=outline(t,1,1),z=oz*L+MID,s=Math.abs(ox),top=deck(z),r=.07,nose=smooth(.80,1,Math.abs(oz));
    const low=Math.max(.205+nose*.03,archY(z,s));
    if(j<=side){let y=lerp(Math.min(low,top-r),top-r,j/side);const p=skin(t,y);let b=0;if(s>.55)for(const c of[FW,RW]){const d=Math.hypot(z-c,y-SPEC.R)-Ra;b=Math.max(b,Math.exp(-(((d-.02)/.06)**2))*.044)}p[0]+=sg(p[0])*b;return p}
    const base=skin(t,top-r);if(j<=side+round){const a=(j-side)/round*Math.PI/2,inn=r*(1-Math.cos(a));return[base[0]*(1-inn/W),top-r+Math.sin(a)*r,(base[2]-MID)*(1-inn/L)+MID]}
    const f=1-(j-side-round)/lid,sx=1-r/W;const x=base[0]*sx*f;const zz=(base[2]-MID)*(1-r/L)+MID;return[x,top+.028*(1-f*f)*(1-nose*.6),lerp(zz,zz-sg(oz)*nose*.02*(1-f),1)]});
  // open the body under the cabin
  const P=g.attributes.position,I=g.index.array,o=[],c=(baseT.z0+baseT.z1)/2,h=(baseT.z1-baseT.z0)/2-.09;for(let k=0;k<I.length;k+=3){const a=I[k],b=I[k+1],d=I[k+2];const x=(P.getX(a)+P.getX(b)+P.getX(d))/3,y=(P.getY(a)+P.getY(b)+P.getY(d))/3,z=(P.getZ(a)+P.getZ(b)+P.getZ(d))/3;if(y>.88&&Math.abs(x/(baseT.hw-.05))**7+Math.abs((z-c)/h)**7<1)continue;o.push(a,b,d)}g.setIndex(o);
  // soft shade in the arches and under the shoulders
  const n=nu+1,C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const x=i%n,k=(SHADE.charCodeAt((i/n|0)*149+Math.min(x,nu-x))-48)/63;C.fill(.3+.7*(k||0),i*3,i*3+3)}g.setAttribute('color',new T.BufferAttribute(C,3));return g}
var roofT={hw:.605,z0:-.18,z1:1.42,y:1.455}, baseT={hw:.80,z0:-.93,z1:1.86,y:.955};
const cabin=(t,v,off=0)=>{const hw=lerp(baseT.hw,roofT.hw,v),z0=lerp(baseT.z0,roofT.z0,v),z1=lerp(baseT.z1,roofT.z1,v);const[x,z]=outline(t,hw+off,(z1-z0)/2+off,lerp(7.5,5,v));const b=Math.sin(v*Math.PI)*.028;return[x*(1+b),lerp(baseT.y,roofT.y,v)+off*.2,z*(1+b*.3)+(z0+z1)/2]};
const cz=(t)=>outline(t,1,1,6)[1];
function patch(t0,t1,y0,y1,off,nu=26,nv=6,f=skin){return grid(nu,nv,(u,v)=>{const y=typeof y0==='function'?lerp(y0(u),y1(u),v):lerp(y0,y1,v);return f(lerp(t0,t1,u),y,off)},false)}
const mirror=t=>1-t;
export function buildCar(q={}){if(q.kind===RACER)return buildFormula(q);const kind=kindOf(q.kind),own=shape(kind),WH=WHEELS[kind],big=WH.R/SPEC.R; // own: the shape in garage.js, nothing for the hatchback
  const g=new T.Group(),bodyG=new T.Group();g.add(bodyG);const add=(geo,m,p=bodyG)=>{if(m===paint&&!geo.attributes.color)geo.setAttribute('color',new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3).fill(1),3));const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;p.add(o);return o};
  const paint=new T.MeshPhysicalMaterial({color:q.color||0xf2b705,metalness:.38,roughness:.33,clearcoat:1,clearcoatRoughness:.03,envMapIntensity:1.15,side:T.DoubleSide,vertexColors:true});
  const black=new T.MeshPhysicalMaterial({color:0x08090a,metalness:.2,roughness:.25,clearcoat:1,clearcoatRoughness:.06,side:T.DoubleSide});
  const plastic=new T.MeshStandardMaterial({color:0x0b0c0d,roughness:.72,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:0x040404,roughness:.95,side:T.DoubleSide});
  const glass=new T.MeshPhysicalMaterial({color:0x0a0f12,metalness:0,roughness:.03,transparent:true,opacity:.62,envMapIntensity:1.7,side:T.DoubleSide,depthWrite:false});
  const chrome=new T.MeshStandardMaterial({color:0xbfc4c8,metalness:1,roughness:.18}),rim=new T.MeshStandardMaterial({color:WH.col,metalness:WH.metal??.9,roughness:WH.rough??.3}),rubber=new T.MeshStandardMaterial({color:0x0c0c0d,roughness:.88});
  const head=new T.MeshStandardMaterial({color:0xdfe8ee,emissive:0xfff3da,emissiveIntensity:.25,roughness:.1,metalness:.3,side:T.DoubleSide}),tail=new T.MeshStandardMaterial({color:0x7a0509,emissive:0xff1010,emissiveIntensity:.35,roughness:.15,side:T.DoubleSide}),revm=new T.MeshStandardMaterial({color:0xcfd4d6,emissive:0xffffff,emissiveIntensity:0,roughness:.2,side:T.DoubleSide});
  for(const m of[paint,black,glass])shiny(m);
  if(own)shell(kind,{add,grid,m:{paint,black,plastic,dark,glass,chrome,rubber,head,tail,revm}});else hatch();
  function hatch(){
  add(body(),paint);
  // lower trim, bumpers, grille
  add(grid(TS.length-1,3,(u,v,i,j)=>{const t=TS[i],[ox,oz]=outline(t,1,1),z=oz*L+MID,s=Math.abs(ox),b=Math.max(.16,archY(z,s)),y=lerp(b,Math.max(b,.27),j/3);return skin(t,y,j===0?-.05:.012)}),plastic);
  // wheel wells and floor
  add(grid(TS.length-1,2,(u,v,i,j)=>{const t=TS[i],[ox,oz]=outline(t,1,1),z=oz*L+MID,s=Math.abs(ox),y=Math.max(.2,archY(z,s)),p=skin(t,y,-.012);if(j===1)p[0]*=.66;if(j===2)p[0]=0;return p}),dark);
  const grille=patch(-.052,.052,.30,.47,.012,30,5);add(grille,plastic);
  for(let i=0;i<4;i++)add(patch(-.049,.049,.325+i*.036,.333+i*.036,.019,30,1),black);
  add(patch(-.075,.075,.585,.612,.008,34,1),black);
  for(const s of[1,-1]){const m=t=>s>0?t:-t;
    add(patch(m(.066),m(.128),u=>lerp(.555,.60,u),u=>lerp(.655,.69,u),.007,24,4),black);
    add(patch(m(.070),m(.122),u=>lerp(.60,.635,u),u=>lerp(.648,.68,u),.013,24,2),head);add(patch(m(.074),m(.094),.566,.592,.013,10,2),head);
    add(patch(m(.075),m(.115),u=>lerp(.30,.34,u),u=>lerp(.43,.45,u),.010,12,2),plastic);
    // tail lamps wrap round the corner
    add(patch(m(.372),m(.452),u=>lerp(.745,.755,u),u=>lerp(.85,.835,u),.008,24,3),black);add(patch(m(.376),m(.449),u=>lerp(.815,.808,u),u=>lerp(.838,.824,u),.013,24,1),tail);add(patch(m(.376),m(.42),.757,.778,.013,14,1),tail);add(patch(m(.425),m(.447),.76,.785,.013,8,1),revm);
    // door lines, sill, handles, mirrors
    const zt=z=>{let b=0,bd=9;for(let i=0;i<6000;i++){const t=.1+.3*i/6000,d=Math.abs(outline(t,W,L)[1]+MID-z);if(d<bd){bd=d;b=t}}return b};
    for(const z of[-.60,.44]){add(patch(m(zt(z-.0045)),m(zt(z+.0045)),.29,.925,.0045,1,44),dark)}add(patch(m(zt(RW-.3045)),m(zt(RW-.2955)),.72,.94,.0045,1,20),dark);
    add(patch(m(zt(-.60)),m(zt(.80)),.286,.294,.0045,40,1),dark);
    for(const z of[.22,.98]){const h=add(new T.CapsuleGeometry(.013,.13,4,8),paint);h.rotation.x=Math.PI/2;h.position.set(s*(W+.004),.835,z)}
    const mm=add(new T.SphereGeometry(.1,20,14),black);mm.scale.set(1.05,.62,.72);mm.position.set(s*.93,1.0,-.50);const arm=add(new T.BoxGeometry(.12,.025,.06),black);arm.position.set(s*.84,.965,-.48);
    const mg=add(new T.CircleGeometry(.075,20),chrome);mg.scale.set(1.15,.68,1);mg.position.set(s*.93,1.0,-.425);mg.castShadow=false;
    const sk=add(new T.BoxGeometry(.05,.06,1.72),plastic);sk.position.set(s*(W-.03),.2,.07);
    const ex=add(new T.CylinderGeometry(.062,.062,.14,22,1,true),chrome);ex.rotation.x=Math.PI/2;ex.position.set(s*.52,.225,L+MID-.13);const ex2=add(new T.CircleGeometry(.060,22),dark);ex2.position.set(s*.52,.225,L+MID-.10)}
  add(patch(.450,.550,.752,.848,.007,30,3),black);add(patch(.446,.554,.808,.826,.013,40,1),tail); // light from corner to corner
  add(patch(.43,.57,.22,.40,.012,34,4),plastic);for(const x of[-.34,-.17,0,.17,.34]){const f=add(new T.BoxGeometry(.012,.13,.34),plastic);f.position.set(x,.215,L+MID-.14);f.rotation.x=-.18}
  {const f=add(new T.BoxGeometry(1.12,.018,.18),plastic);f.position.set(0,.185,-L+MID+.085)}
  // cabin: glass all round, painted pillars, black roof
  add(grid(140,8,(u,v)=>cabin(u,v)),glass).renderOrder=2;
  const pil=(a,b,v0=0,v1=1,m=black)=>{for(const s of[1,-1])add(grid(6,8,(u,v)=>cabin(s>0?lerp(a,b,u):-lerp(a,b,u),lerp(v0,v1,v),.006),false),m)};
  pil(.098,.128);pil(.262,.279);pil(.372,.420,0,1,paint);
  add(grid(140,2,(u,v)=>cabin(u,v*.05,.007)),black);add(grid(140,2,(u,v)=>cabin(u,.93+v*.07,.007)),black);
  add(grid(140,8,(u,v)=>{const p=cabin(u,1,.007),f=1-v,c=(roofT.z0+roofT.z1)/2;return[p[0]*f,p[1]+.045*(1-f*f)*1,(p[2]-c)*f+c]}),black);
  const sp=add(grid(24,6,(u,v)=>{const x=(.5-u)*1.16,a=v*Math.PI*2;return[x,1.458+Math.sin(a)*.018+Math.cos(a)*.012-Math.abs(x)*.02,1.55+Math.cos(a)*.23-Math.abs(x)**2*.12]},false),black);
  }
  // plates
  const plate=(txt)=>{const c=document.createElement('canvas');c.width=512;c.height=112;const x=c.getContext('2d');x.fillStyle='#f3c613';x.fillRect(0,0,512,112);x.strokeStyle='#111';x.lineWidth=6;x.strokeRect(5,5,502,102);x.fillStyle='#111';x.font='bold 84px "Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,256,60);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,roughness:.45})};
  const pm=plate(q.plate||'ARNAN 01');const p1=add(new T.PlaneGeometry(.52,.114),pm);p1.position.set(own&&kind==='ingagi'?-.62:0,own?own.plate[0]:.665,own?own.plate[1]:L+MID+.022);const p2=add(new T.PlaneGeometry(.52,.114),pm);p2.position.set(0,own?own.plateF[0]:.385,own?own.plateF[1]:-L+MID-.045);p2.rotation.y=Math.PI;
  // front badge: M of light lines
  const mk=new T.MeshStandardMaterial({color:0xeeeeee,metalness:1,roughness:.2});if(!own)for(const[a,b,c,d]of[[-.045,-.03,-.03,.03],[-.03,.03,0,-.015],[0,-.015,.03,.03],[.03,.03,.045,-.03]]){const l=Math.hypot(c-a,d-b),b1=add(new T.BoxGeometry(l,.008,.008),mk);b1.position.set((a+c)/2,.70+(b+d)/2,-L+MID-.004);b1.rotation.z=Math.atan2(d-b,c-a)}
  // inside: the same seats and dials in every car, higher or lower
  const cabG=new T.Group();bodyG.add(cabG);if(own)cabG.position.set(0,own.inn.y,own.inn.z);
  const inn=new T.MeshStandardMaterial({color:0x17181a,roughness:.85}),seat=new T.MeshStandardMaterial({color:0x222326,roughness:.8}),red=new T.MeshStandardMaterial({color:0xb01218,roughness:.7});
  const dash=add(new T.CapsuleGeometry(.13,1.2,6,16),inn,cabG);dash.rotation.z=Math.PI/2;dash.scale.set(1,1,1.7);dash.position.set(0,.88,-.62);
  const fl=add(new T.BoxGeometry(1.45,.05,2.3),dark);fl.position.set(0,own?own.low+.08:.3,.5);
  for(const s of[1,-1]){for(const z of own&&!own.inn.back?[.38]:[.38,1.15]){const b=add(new T.BoxGeometry(.48,.16,.5),seat,cabG);b.position.set(s*.37,.50,z);const k=add(new T.BoxGeometry(.46,.62,.13),seat,cabG);k.position.set(s*.37,.82,z+.27);k.rotation.x=.2;const hr=add(new T.BoxGeometry(.24,.16,.09),seat,cabG);hr.position.set(s*.37,1.18,z+.35);const st=add(new T.BoxGeometry(.02,.6,.135),red,cabG);st.position.set(s*.37+.12,.82,z+.268);st.rotation.x=.2}
    const d=add(new T.BoxGeometry(.05,.5,2.1),inn,cabG);d.position.set(s*.80,.68+(own?.inn.trim||0),.4)}
  // dials and steering wheel (driver sits on the left, as in Rwanda)
  const dc=document.createElement('canvas');dc.width=512;dc.height=256;const dt=new T.CanvasTexture(dc);dt.colorSpace=T.SRGBColorSpace;const dm=new T.MeshBasicMaterial({map:dt,toneMapped:false});const dials=add(new T.PlaneGeometry(.34,.17),dm,cabG);dials.position.set(-.37,1.0,-.44);dials.rotation.x=-.28;dials.castShadow=false;
  const hood=add(new T.BoxGeometry(.40,.03,.16),inn,cabG);hood.position.set(-.37,1.095,-.45);
  const sw=new T.Group();sw.position.set(-.37,.93,-.20);const tilt=new T.Group();tilt.rotation.x=-.42;sw.add(tilt);const wheelS=new T.Group();tilt.add(wheelS);cabG.add(sw);add(new T.TorusGeometry(.17,.017,12,48),inn,wheelS);const hub=add(new T.CylinderGeometry(.05,.055,.04,24),inn,wheelS);hub.rotation.x=Math.PI/2;for(const a of[0,Math.PI,-Math.PI/2]){const s=add(new T.BoxGeometry(.13,.028,.012),chrome,wheelS);s.position.set(Math.cos(a)*.1,Math.sin(a)*.1,0);s.rotation.z=a}
  // wheels
  const tyre=new T.LatheGeometry([[.236,-.105],[.306,-.112],[.318,-.10],[.325,-.075],[.325,.075],[.318,.10],[.306,.112],[.236,.105]].map(p=>new T.Vector2(p[0],p[1])),48),spokeS=new T.Shape();spokeS.moveTo(-.022,.04);spokeS.lineTo(-.034,.212);spokeS.lineTo(-.012,.212);spokeS.lineTo(0,.10);spokeS.lineTo(.012,.212);spokeS.lineTo(.034,.212);spokeS.lineTo(.022,.04);const spoke=new T.ExtrudeGeometry(spokeS,{depth:.022,bevelEnabled:true,bevelSize:.004,bevelThickness:.004,bevelSegments:2});
  const wheels=[0,1,2,3].map(i=>{const s=i%2?1:-1,h=new T.Group(),spin=new T.Group();h.add(spin);const t=add(tyre,rubber,spin);t.rotation.z=Math.PI/2;const b=add(new T.CylinderGeometry(.242,.242,.19,40,1,true),rim,spin);b.rotation.z=Math.PI/2;b.material=rim;const lip=add(new T.TorusGeometry(.242,.008,8,48),chrome,spin);lip.rotation.y=Math.PI/2;lip.position.x=s*.095;
    for(let k=0;k<WH.n;k++){const m=add(spoke,rim,spin);m.rotation.order='YXZ';m.rotation.y=s*Math.PI/2;const w=new T.Group();spin.add(w);w.rotation.x=k*Math.PI*2/WH.n;w.add(m);m.position.x=s*.068;m.scale.set(1.14*WH.t,1.14,1)}
    const cp=add(new T.CylinderGeometry(.045,.045,.03,20),rim,spin);cp.rotation.z=Math.PI/2;cp.position.x=s*.085;
    const disc=add(new T.CylinderGeometry(.155,.155,.022,36),new T.MeshStandardMaterial({color:0x8a8d90,metalness:.9,roughness:.35}),spin);disc.rotation.z=Math.PI/2;disc.position.x=s*.01;const cal=add(new T.BoxGeometry(.05,.13,.085),red,h);cal.position.set(s*.02,.03,(i<2?1:-1)*.125);
    const hz=add(new T.CircleGeometry(.238,40),haze(kind,WH.col),spin);hz.rotation.y=Math.PI/2;hz.position.x=s*.094;hz.castShadow=false;hz.renderOrder=1;
    h.spin=spin;spin.scale.set(WH.w,big,big);g.add(h);return h});
  const lift=WH.R-SPEC.R; // a bigger wheel stands higher
  // the body is drawn from the ground up; physics measures from the centre of weight
  bodyG.position.y=-SPEC.cg;
  underCar(g);const lights=[];for(const s of[-1,1]){const l=new T.SpotLight(0xfff1d6,0,95,.52,.55,1.35);l.position.set(s*.62,(own?own.deck(-1.9)-.06:.64)-SPEC.cg,-1.9);l.target.position.set(s*1.2,-.9,-26);g.add(l,l.target);lights.push(l)}
  const cx=dc.getContext('2d');let dl=-1;
  const drawDials=(kmh,rpm,gear)=>{const key=(kmh|0)*1000+(rpm/120|0)*10+gear.length+gear.charCodeAt(0)/100;if(key===dl)return;dl=key;cx.fillStyle='#050607';cx.fillRect(0,0,512,256);const dial=(x,v,max,n,lab,redF)=>{cx.lineWidth=5;for(let i=0;i<=n;i++){const a=Math.PI*(.8+1.4*i/n);cx.strokeStyle=i/n>=redF?'#ff3b30':'#e9eef2';cx.beginPath();cx.moveTo(x+Math.cos(a)*92,132+Math.sin(a)*92);cx.lineTo(x+Math.cos(a)*106,132+Math.sin(a)*106);cx.stroke()}const a=Math.PI*(.8+1.4*clamp(v/max,0,1));cx.strokeStyle='#ff5a2a';cx.lineWidth=7;cx.beginPath();cx.moveTo(x,132);cx.lineTo(x+Math.cos(a)*94,132+Math.sin(a)*94);cx.stroke();cx.fillStyle='#fff';cx.textAlign='center';cx.font='bold 40px Arial';cx.fillText(lab,x,212)};dial(130,rpm,8000,8,gear,.9);dial(382,kmh,260,13,String(kmh|0),2);dt.needsUpdate=true};
  return{kind,tall:own?.tall||0,eye:own?own.eye:[1.215,.27],hood:own?own.hood:[1.02,-.98],group:g,body:bodyG,wheels,skip:new Set([inn,seat,red,dm]),steering:wheelS,drawDials,glass,paint,head,tail,revm,lights,dials,
    // hides or shows the car. Its headlights stay in the scene, because three.js rebuilds every shader when the number
    // of lights changes, and on a phone that stops the game for seconds
    show(v){for(const o of g.children)if(!lights.includes(o))o.visible=v;if(!v)for(const l of lights)l.intensity=0},
    update(c,st){g.position.copy(c.p);g.quaternion.copy(c.q);for(let i=0;i<4;i++){const h=c.wh[i],w=wheels[i];w.position.set(h.m.x,h.m.y-(SPEC.rest-h.comp)+lift,h.m.z);w.rotation.y=h.front?-c.steer:0;w.spin.rotation.x=-h.rot}
      wheelS.rotation.z=-c.steer*4.2;tail.emissiveIntensity=(st.brake>.05?5:0)+(st.lights?2.2:.45);revm.emissiveIntensity=c.gear===0?3:0;head.emissiveIntensity=st.lights?7:.35;for(const l of lights)l.visible=st.beams!==false,l.intensity=st.lights?st.night?520:200:0}}
}

// A lighter copy for the other cars on the road: same shape, few pieces, nothing inside.
const protos={};
function merge(root,skip,base){const by=new Map();root.updateMatrixWorld(true);const inv=new T.Matrix4().copy(base.matrixWorld).invert();
  root.traverse(o=>{if(!o.isMesh||skip.has(o.material))return;const m=new T.Matrix4().multiplyMatrices(inv,o.matrixWorld),g=o.geometry.clone().applyMatrix4(m);let e=by.get(o.material);if(!e)by.set(o.material,e={p:[],n:[],u:[],c:[],i:[]});const k=e.p.length/3,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv;for(let i=0;i<P.count;i++){e.p.push(P.getX(i),P.getY(i),P.getZ(i));e.n.push(N.getX(i),N.getY(i),N.getZ(i));e.u.push(U?U.getX(i):0,U?U.getY(i):0);if(o.material.vertexColors){const c=g.attributes.color;e.c.push(c.getX(i),c.getY(i),c.getZ(i))}}if(g.index)for(const i of g.index.array)e.i.push(i+k);else for(let i=0;i<P.count;i++)e.i.push(i+k)});
  return[...by].map(([mat,e])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(e.p,3));g.setAttribute('normal',new T.Float32BufferAttribute(e.n,3));g.setAttribute('uv',new T.Float32BufferAttribute(e.u,2));if(e.c.length)g.setAttribute('color',new T.Float32BufferAttribute(e.c,3));g.setIndex(e.i);return{mat,g}})}
// shaped once per kind. The menu asks for them one by one, so that the start of a race doesn't have to wait
export function ready(kind){let proto=protos[kind];
  if(!proto){const b=buildCar({plate:'ISIGANWA',kind});b.glass.opacity=1;b.glass.transparent=false;b.glass.depthWrite=true;b.head.emissiveIntensity=2.5;proto=protos[kind]={b,body:merge(b.body,b.skip,b.group),wheel:[0,1].map(i=>merge(b.wheels[i].spin,b.skip,b.wheels[i].spin))}}
  return proto}
export function rivalCar(color,k){if(k===RACER)return rivalRacer(color);const kind=kindOf(k),proto=ready(kind);
  const b=proto.b,lift=WHEELS[kind].R-SPEC.R,g=new T.Group(),paint=shiny(b.paint.clone()),tail=b.tail.clone();paint.color.set(color);const add=(list,p)=>{for(const{mat,g:geo}of list){const o=new T.Mesh(geo,mat===b.paint?paint:mat===b.tail?tail:mat);o.castShadow=mat===b.paint||mat===b.glass;o.receiveShadow=false;p.add(o)}};
  add(proto.body,g);underCar(g);const wheels=[0,1,2,3].map(i=>{const h=new T.Group(),s=new T.Group();h.add(s);add(proto.wheel[i%2],s);h.position.set((i%2?1:-1)*SPEC.track/2,SPEC.R-SPEC.cg+lift,i<2?FW:RW);h.spin=s;g.add(h);return h});
  return{kind,group:g,wheels,paint,tail,dispose(){paint.dispose();tail.dispose()}}}

// the other racing cars of a final: their own colours, and the name of their team on the back wing
let racer=null;
export function readyRacer(){if(!racer){const b=buildFormula({color:'#1f8fd0'});b.head.emissiveIntensity=.9;racer={b,body:merge(b.body,new Set([...b.skip]),b.group),wheel:b.wheels.map(w=>merge(w.spin,b.skip,w.spin))}}return racer}
function rivalRacer(color){const{b,body,wheel}=readyRacer(),S=FAST,g=new T.Group(),paint=shiny(b.paint.clone()),tail=b.tail.clone();paint.color.set(color);const add=(list,p)=>{for(const{mat,g:geo}of list){const o=new T.Mesh(geo,mat===b.paint?paint:mat===b.tail?tail:mat);o.castShadow=mat===b.paint;o.receiveShadow=false;p.add(o)}};
  add(body,g);underCar(g);const wheels=[0,1,2,3].map(i=>{const h=new T.Group(),s=new T.Group();h.add(s);add(wheel[i],s);h.position.set((i%2?1:-1)*S.track/2,S.R-S.cg+b.lift,i<2?-S.front:S.wheelbase-S.front);h.spin=s;g.add(h);return h});
  return{kind:RACER,group:g,wheels,paint,tail,dispose(){paint.dispose();tail.dispose()}}}
