// The racing car of the two finals: open wheels, big wings, one seat. Our own design and our own name, Umurabyo (lightning).
// The player's car carries the gorilla and the A of GANZA, Arnan's own brand. All six cars in a final drive the same.
import * as T from '../vendor/three.js';
import {clamp,lerp,smooth} from './route.js';
import {SPEC} from './physics.js';
import {shiny,underCar} from './look.js';
export const RACER='umurabyo';
// what differs from the cars of the other roads: more pull, stiffer springs, wide tyres, and wings that press it onto the road
export const FAST={...SPEC,inertia:SPEC.inertia.clone(),wheelbase:3.1,front:1.62,track:1.62,sag:.055,k:[72000,66000],c:[5200,4900],arb:[22000,17000],final:3.45,
  torque:SPEC.torque.map(v=>v*1.9),brake:10500,drag:.43,down:3,mu:1.42,off:.62,quick:.15,box:[.92,2.45,2.2]};
const TINT=['#0c0d10','#f2b705','#1f8fd0','#1c8a4c','#c8141c','#e9e7df'];
export const PAINTS=TINT;
const base=new URL('../assets/',import.meta.url).href,pic={};
const load=f=>pic[f]||(pic[f]=(()=>{const t=new T.TextureLoader().load(base+f);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t})());
function band(){if(pic.band)return pic.band;const c=document.createElement('canvas');c.width=1024;c.height=64;const x=c.getContext('2d');for(let i=0;i<16;i++)for(const[r,col]of[[32,'#f3efe4'],[24,'#17130f'],[17,'#a8371d'],[9,'#f3efe4'],[4,'#17130f']]){const X=i*64+32;x.fillStyle=col;x.beginPath();x.moveTo(X,32-r);x.lineTo(X+r,32);x.lineTo(X,32+r);x.lineTo(X-r,32);x.fill()}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return pic.band=t}
const pw=(v,n)=>Math.sign(v)*Math.abs(v)**n;
function sheet(nu,nv,f){const p=[],uv=[],ix=[],w=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){p.push(...f(i/nu,j/nv));uv.push(i/nu,j/nv)}for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const a=j*w+i;ix.push(a,a+1,a+w,a+1,a+w+1,a+w)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
// a long body from slices: z, middle x, half width, lowest and highest point, how square. u goes round it from the bottom
const loft=S=>(u,z,off=0)=>{let i=0;while(i<S.length-2&&z>S[i+1][0])i++;const a=S[i],b=S[i+1],t=smooth(0,1,clamp((z-a[0])/(b[0]-a[0]),0,1)),q=k=>lerp(a[k],b[k],t),A=u*Math.PI*2,n=2/q(5);return[q(1)+pw(Math.sin(A),n)*(q(2)+off),(q(3)+q(4))/2-pw(Math.cos(A),n)*((q(4)-q(3))/2+off),z]};
const TUB=loft([[-2.62,0,.045,.215,.27,2.4],[-2.5,0,.085,.18,.31,2.6],[-2.0,0,.135,.18,.42,2.8],[-1.5,0,.19,.16,.55,3],[-.85,0,.29,.11,.655,3.4],[-.3,0,.345,.09,.69,3.6],[.45,0,.35,.09,.70,3.6],[.9,0,.30,.09,.62,3],[1.7,0,.16,.14,.44,2.6],[2.15,0,.10,.22,.38,2.4]]);
const COVER=loft([[.42,0,.15,.60,1.03,2.6],[.62,0,.165,.40,1.055,2.6],[1.0,0,.17,.30,.985,2.4],[1.5,0,.12,.25,.80,2.2],[2.12,0,.06,.24,.52,2.2]]);
const POD=s=>loft([[-.42,s*.58,.215,.20,.60,3.6],[-.2,s*.59,.245,.12,.615,3.8],[.35,s*.585,.25,.09,.60,3.4],[.95,s*.50,.215,.09,.50,3],[1.5,s*.33,.13,.10,.34,2.6],[1.85,s*.24,.06,.12,.22,2.4]]);
export function buildFormula(q={}){
  const g=new T.Group(),bodyG=new T.Group();g.add(bodyG);const add=(geo,m,p=bodyG)=>{const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;p.add(o);return o},S=FAST,FW=-S.front,RW=S.wheelbase-S.front,HT=S.track/2,WR=.36,mine=!!q.mine;
  const paint=new T.MeshPhysicalMaterial({color:q.color||TINT[0],metalness:.35,roughness:.34,clearcoat:1,clearcoatRoughness:.04,envMapIntensity:1.2,side:T.DoubleSide});shiny(paint);
  const carbon=new T.MeshPhysicalMaterial({color:0x0e0f11,metalness:.3,roughness:.42,clearcoat:.5,clearcoatRoughness:.2,side:T.DoubleSide}),dark=new T.MeshStandardMaterial({color:0x050506,roughness:.95,side:T.DoubleSide}),rubber=new T.MeshStandardMaterial({color:0x101011,roughness:.9}),rim=new T.MeshStandardMaterial({color:0x2a2d31,metalness:.85,roughness:.35}),chrome=new T.MeshStandardMaterial({color:0xbfc4c8,metalness:1,roughness:.18});
  const accent=new T.MeshStandardMaterial({color:q.color&&q.color!==TINT[0]&&!mine?0xf3efe4:0xf2b705,roughness:.4,metalness:.2,side:T.DoubleSide}),pattern=new T.MeshStandardMaterial({map:band(),roughness:.42,transparent:true,alphaTest:.4,side:T.DoubleSide});
  const head=new T.MeshStandardMaterial({color:0xdfe8ee,emissive:0xfff3da,emissiveIntensity:.25,roughness:.1,side:T.DoubleSide}),tail=new T.MeshStandardMaterial({color:0x7a0509,emissive:0xff1010,emissiveIntensity:.35,roughness:.2,side:T.DoubleSide}),revm=tail.clone(),glass=new T.MeshPhysicalMaterial({color:0x0a0f12,roughness:.05,transparent:true,opacity:.62,envMapIntensity:1.6,side:T.DoubleSide});
  const helmet=new T.MeshPhysicalMaterial({color:mine?0xf4f1e8:0xf2b705,roughness:.25,clearcoat:1}),suit=new T.MeshStandardMaterial({color:0x202227,roughness:.85});
  const hull=(P,z0,z1,nu,nz,mat,cut)=>{const G=sheet(nu,nz,(u,v)=>P(u,lerp(z0,z1,v)));if(cut){const p=G.attributes.position,I=G.index.array,o=[];for(let k=0;k<I.length;k+=3){const x=(p.getX(I[k])+p.getX(I[k+1])+p.getX(I[k+2]))/3,y=(p.getY(I[k])+p.getY(I[k+1])+p.getY(I[k+2]))/3,z=(p.getZ(I[k])+p.getZ(I[k+1])+p.getZ(I[k+2]))/3;if(!cut(x,y,z))o.push(I[k],I[k+1],I[k+2])}G.setIndex(o)}
    // the seam at the bottom is closed smoothly
    const N=G.attributes.normal;for(let j=0;j<=nz;j++){const a=j*(nu+1),b=a+nu,y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(y,z)||1;N.setXYZ(a,0,y/l,z/l);N.setXYZ(b,0,y/l,z/l)}return add(G,mat)};
  const box=(w,h,d,x,y,z,m,rx=0,ry=0,rz=0)=>{const o=add(new T.BoxGeometry(w,h,d),m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);return o};
  const rod=(a,b,r,m,flat=1)=>{const A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),o=add(new T.CylinderGeometry(r,r,d.length(),8),m);o.position.copy(A).addScaledVector(d,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());o.scale.set(1,1,flat);return o};
  // ---- body, engine cover, side boxes, floor
  const seatE=(x,z)=>(x/.235)**4+((z-.03)/.42)**4;
  hull(TUB,-2.62,2.15,44,96,paint,(x,y,z)=>y>.55&&seatE(x,z)<1);hull(COVER,.42,2.12,32,44,paint);{const o=add(sheet(28,1,(u,v)=>{const p=COVER(u,.43);return v?p:[0,.83,.43]}),dark);o.castShadow=false}
  {const a=add(new T.TorusGeometry(.105,.02,10,32),paint);a.position.set(0,.905,.40);a.scale.set(1.15,.85,1)}
  for(const s of[-1,1]){const P=POD(s);hull(P,-.42,1.85,36,56,paint);const f=add(sheet(28,1,(u,v)=>{const p=P(u,-.425,-.025);return v?p:[s*.58,.40,-.40]}),dark);f.castShadow=false;
    // imigongo along the foot of the side box and up the nose
    add(sheet(30,1,(u,v)=>{const z=lerp(-.36,1.25,u);const p=P(s>0?.25-.055+v*.05-.03:.75+.055-v*.05+.03,z,.006);return p}),pattern).castShadow=false;
    add(sheet(16,1,(u,v)=>TUB(s>0?.30+v*.045:.70-v*.045,lerp(-2.35,-1.15,u),.004)),accent).castShadow=false}
  add(sheet(2,14,(u,v)=>{const z=lerp(-.62,2.02,v),w=lerp(.35,.76,smooth(-.62,.1,z))*lerp(1,.62,smooth(1.0,1.5,z));return[(u*2-1)*w,.065+.13*smooth(1.35,2.05,z),z]}),carbon);
  for(const x of[-.36,-.18,0,.18,.36])box(.012,.15,.5,x,.14,1.82,carbon);
  {const o=add(sheet(20,1,(u,v)=>{const z=lerp(1.0,2.2,u),y0=lerp(.96,.50,smooth(.9,2.2,z));return[0,lerp(y0,Math.max(y0,lerp(1.02,.86,u)),v),z]}),paint);o.material=paint}
  // ---- cockpit, driver, safety hoop
  {const o=add(sheet(28,6,(u,v)=>{const a=u*Math.PI*2,k=1-.35*v;return[pw(Math.sin(a),.5)*.235*k,.685-.42*v,.03-pw(Math.cos(a),.5)*.42*k]}),dark);o.castShadow=false}
  add(new T.TorusGeometry(1,.09,8,40),carbon).geometry.rotateX(Math.PI/2).scale(.24,.4,.43).translate(0,.69,.03);
  const drv=new T.Group();bodyG.add(drv);const hl=add(new T.SphereGeometry(.135,28,20),helmet,drv);hl.position.set(0,.80,.20);hl.scale.set(.95,1.02,1.12);const vis=add(new T.SphereGeometry(.137,24,8,Math.PI*1.15,Math.PI*.7,1.15,.55),glass.clone(),drv);vis.material.opacity=1;vis.material.transparent=false;vis.position.copy(hl.position);vis.scale.set(.97,1.02,1.13);
  const st=add(new T.TorusGeometry(.138,.012,8,32),accent,drv);st.rotation.y=Math.PI/2;st.position.copy(hl.position);st.scale.set(1.12,1.02,1);const sh=add(new T.CapsuleGeometry(.11,.22,4,12),suit,drv);sh.rotation.z=Math.PI/2;sh.position.set(0,.60,.24);
  for(const s of[-1,1]){const arm=add(new T.CapsuleGeometry(.04,.26,4,8),suit,drv);arm.position.set(s*.155,.60,.02);arm.rotation.set(1.25,0,s*.25)}
  box(.30,.16,.12,0,.72,.42,suit);
  {const c=new T.CatmullRomCurve3([[-.27,.70,.42],[-.27,.89,.32],[-.25,.935,.05],[-.13,.95,-.24],[0,.952,-.33],[.13,.95,-.24],[.25,.935,.05],[.27,.89,.32],[.27,.70,.42]].map(p=>new T.Vector3(...p)));add(new T.TubeGeometry(c,48,.026,10),carbon);rod([0,.945,-.33],[0,.66,-.50],.019,carbon)}
  for(const s of[-1,1]){const m=add(new T.SphereGeometry(.07,16,12),paint);m.scale.set(1.25,.6,.6);m.position.set(s*.52,.80,-.38);rod([s*.33,.66,-.36],[s*.50,.78,-.38],.009,carbon);const k=add(new T.CircleGeometry(.055,16),chrome);k.scale.set(1.3,.6,1);k.position.set(s*.52,.80,-.335);k.castShadow=false}
  // ---- wings. n thin curved blades one above the other
  const blade=(hw,z,y,d,up,mat,bow=0)=>add(sheet(24,6,(u,v)=>{const x=(u*2-1),k=v*2-1;return[x*hw,y+up*(k*.5+.5)**1.6+bow*x*x,z+d*k/2+.05*x*x]}),mat);
  blade(.93,-2.40,.095,.30,.045,carbon,.02);blade(.92,-2.24,.150,.20,.07,mine?paint:accent,.035);blade(.90,-2.12,.215,.15,.075,paint,.045);
  for(const s of[-1,1]){const e=add(sheet(8,4,(u,v)=>[s*(.93+.03*Math.sin(v*3)),lerp(.06,lerp(.20,.36,u),v),lerp(-2.56,-1.98,u)]),paint);e.receiveShadow=true;rod([s*.07,.24,-2.42],[s*.16,.13,-2.36],.018,carbon,2)}
  blade(.50,2.16,.875,.34,.055,carbon,0);const flap=blade(.50,2.36,.945,.17,.12,paint,0);
  for(const s of[-1,1])add(sheet(6,6,(u,v)=>[s*.505,lerp(lerp(.50,.58,u),lerp(1.05,1.10,u),v),lerp(1.98,2.50,u)]),paint);
  blade(.40,2.18,.40,.18,.05,carbon,0);rod([0,.42,2.05],[0,.90,2.14],.018,carbon,3);
  // ---- arms to the wheels
  for(const s of[-1,1]){for(const[z,x0,y]of[[FW,.17,.46],[RW,.17,.42]]){const d=z<0?.24:-.24;rod([s*x0,y,z-d*.9],[s*(HT-.16),.47,z],.013,carbon,2);rod([s*x0,y,z+d*.9],[s*(HT-.16),.47,z],.013,carbon,2);rod([s*(x0-.02),.18,z-d*.9],[s*(HT-.16),.22,z],.013,carbon,2);rod([s*(x0-.02),.18,z+d*.9],[s*(HT-.16),.22,z],.013,carbon,2);rod([s*x0,y+.05,z+d*.1],[s*(HT-.18),.25,z],.012,carbon)}}
  const ex=add(new T.CylinderGeometry(.055,.055,.18,20,1,true),chrome);ex.rotation.x=Math.PI/2;ex.position.set(0,.47,2.20);
  // ---- lamps: thin ones in the nose for the night race, a red one at the back
  for(const s of[-1,1])add(sheet(10,1,(u,v)=>TUB(s>0?.36+v*.022:.64-v*.022,lerp(-2.30,-1.85,u),.008)),head).castShadow=false;
  box(.11,.10,.03,0,.31,2.31,tail).castShadow=false;for(const s of[-1,1])box(.02,.16,.02,s*.505,.98,2.505,tail).castShadow=false;
  // ---- the gorilla on both sides, the A on the nose and the back wing, and the team's name on the wing
  const decals=[];const decal=(f,geo)=>{const m=new T.MeshStandardMaterial({map:load(f),transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide}),o=add(geo,m);o.castShadow=false;o.renderOrder=1;decals.push(m);return o};
  const flag=document.createElement('canvas');flag.width=1024;flag.height=128;const ft=new T.CanvasTexture(flag);ft.colorSpace=T.SRGBColorSpace;ft.anisotropy=8;const fm=new T.MeshStandardMaterial({map:ft,transparent:true,roughness:.4,polygonOffset:true,polygonOffsetFactor:-2,side:T.DoubleSide});
  const wing=(m,x0,x1,o=.006)=>{const e=add(sheet(10,6,(u,v)=>{const x=lerp(x0,x1,u),k=.85-v*1.7;return[x*.5,.945+.12*(k*.5+.5)**1.6+o,2.36+.17*k/2+.05*x*x+o]}),m);e.castShadow=false;return e};
  const back=(m,x0,x1)=>{const e=add(sheet(10,3,(u,v)=>{const x=lerp(x0,x1,u),k=lerp(-.35,.98,v);return[x*.5,.945+.12*(k*.5+.5)**1.6,2.36+.17*k/2+.05*x*x+.012]}),m);e.castShadow=false;return e};
  if(mine){for(const s of[-1,1]){const w=.56,h=w*512/436;decal('ganza-gorilla.webp',sheet(10,12,(u,v)=>{const z=lerp(.56,.56+w,s<0?1-u:u),y=lerp(.36,.36+h,v);let a=0,b=.5;for(let k=0;k<18;k++){const m=(a+b)/2;COVER(m,z)[1]<y?a=m:b=m}const p=COVER(a,z,.004);return[s*Math.max(Math.abs(p[0]),.004+.0),y,z]}));
      const P=POD(s);decal('ganza-gorilla.webp',sheet(12,12,(u,v)=>{const z=lerp(-.20,.24,s<0?1-u:u),p=P(s>0?lerp(.13,.40,v):1-lerp(.13,.40,v),z,.007);return p}))}
    decal('ganza-a.webp',sheet(6,8,(u,v)=>TUB(lerp(.56,.44,1-u),lerp(-1.18,-1.52,v),.006)));for(const s of[-1,1])decal('ganza-a.webp',sheet(2,2,(u,v)=>[s*.515,lerp(.66,.96,v),lerp(2.08,2.40,s<0?1-u:u)]))}
  wing(fm,-.86,.86);back(fm,-.86,.86);
  const name=t=>{const x=flag.getContext('2d');x.clearRect(0,0,1024,128);x.fillStyle=mine||!q.light?'#f6f4ee':'#101114';x.font='800 112px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(t||'').toUpperCase(),512,70,980);ft.needsUpdate=true};name(q.team);
  // ---- steering wheel with its small screen
  const sw=new T.Group(),wheelS=new T.Group();sw.position.set(0,.665,-.155);sw.rotation.x=-.30;sw.add(wheelS);bodyG.add(sw);const inn=new T.MeshStandardMaterial({color:0x17181a,roughness:.7});add(new T.BoxGeometry(.24,.115,.028),inn,wheelS);for(const s of[-1,1]){const h=add(new T.CapsuleGeometry(.018,.10,4,10),inn,wheelS);h.position.set(s*.13,0,.01);h.rotation.z=s*.12}
  const dc=document.createElement('canvas');dc.width=256;dc.height=160;const dt=new T.CanvasTexture(dc);dt.colorSpace=T.SRGBColorSpace;const dm=new T.MeshBasicMaterial({map:dt,toneMapped:false}),dials=add(new T.PlaneGeometry(.13,.081),dm,wheelS);dials.position.z=.016;dials.castShadow=false;
  let dl='';const drawDials=(kmh,rpm,gear,nitro=1)=>{const n=Math.round(clamp((rpm-2500)/4600,0,1)*10),key=[kmh|0,n,gear,Math.round(nitro*20)].join();if(key===dl)return;dl=key;const x=dc.getContext('2d');x.fillStyle='#050607';x.fillRect(0,0,256,160);for(let i=0;i<10;i++){x.fillStyle=i<n?i<5?'#43e07a':i<8?'#ff3b30':'#3f8dff':'#22262b';x.beginPath();x.arc(22+i*23.5,16,8,0,7);x.fill()}x.fillStyle='#fff';x.textAlign='center';x.font='bold 84px Arial';x.fillText(gear,70,118);x.font='bold 52px Arial';x.fillText(String(kmh|0),180,96);x.font='18px Arial';x.fillText('km/h',180,118);x.fillStyle='#22262b';x.fillRect(14,134,228,14);x.fillStyle='#ffd21f';x.fillRect(14,134,228*nitro,14);dt.needsUpdate=true};
  // ---- wheels, wider at the back
  const tyre=w=>new T.LatheGeometry([[.235,-.47],[.30,-.5],[.34,-.48],[WR,-.40],[WR,.40],[.34,.48],[.30,.5],[.235,.47]].map(p=>new T.Vector2(p[0],p[1]*w)),44),ty=[tyre(.31),tyre(.40)];
  const wheels=[0,1,2,3].map(i=>{const s=i%2?1:-1,w=i<2?.31:.40,h=new T.Group(),spin=new T.Group();h.add(spin);const t=add(ty[i<2?0:1],rubber,spin);t.rotation.z=Math.PI/2;const b=add(new T.CylinderGeometry(.24,.24,w*.9,36,1,true),rim,spin);b.rotation.z=Math.PI/2;b.castShadow=false;const cov=add(new T.CylinderGeometry(.10,.232,.035,36),paint,spin);cov.rotation.z=-s*Math.PI/2;cov.position.x=s*w*.40;const nut=add(new T.CylinderGeometry(.035,.035,.03,12),accent,spin);nut.rotation.z=Math.PI/2;nut.position.x=s*(w*.40+.025);
    for(let k=0;k<7;k++){const a=k*Math.PI*2/7,sp=add(new T.BoxGeometry(.006,.10,.030),dark,spin);sp.position.set(s*(w*.40+.006),Math.cos(a)*.165,Math.sin(a)*.165);sp.rotation.set(a,0,-s*.26);sp.castShadow=false}
    const ring=add(new T.RingGeometry(.285,.302,40),accent,spin);ring.rotation.y=s*Math.PI/2;ring.position.x=s*(w*.5+.003);ring.castShadow=false;const inner=add(new T.CircleGeometry(.235,28),dark,spin);inner.rotation.y=-s*Math.PI/2;inner.position.x=-s*w*.36;inner.castShadow=false;h.spin=spin;g.add(h);return h});
  const lift=WR-S.R;bodyG.position.y=-S.cg;underCar(g);
  const lights=[];for(const s of[-1,1]){const l=new T.SpotLight(0xfff1d6,0,95,.52,.55,1.35);l.position.set(s*.2,.46-S.cg,-2.75);l.target.position.set(s*1.2,-.9,-30);g.add(l,l.target);lights.push(l)}
  return{kind:RACER,S,lift,tall:-.12,eyeX:0,eye:[.845,.12],hood:[1.12,.40],tail2:[0,.62],group:g,body:bodyG,wheels,skip:new Set([dm,inn,...decals]),glass,paint,head,tail,revm,lights,dials,drawDials,name,driver:drv,
    show(v){for(const o of g.children)if(!lights.includes(o))o.visible=v;if(!v)for(const l of lights)l.intensity=0},
    update(c,st){g.position.copy(c.p);g.quaternion.copy(c.q);for(let i=0;i<4;i++){const h=c.wh[i],w=wheels[i];w.position.set(h.m.x,h.m.y-(S.rest-h.comp)+lift,h.m.z);w.rotation.y=h.front?-c.steer:0;w.spin.rotation.x=-h.rot}
      wheelS.rotation.z=-c.steer*3.4;tail.emissiveIntensity=(st.brake>.05?5:0)+(st.lights?2.2:.45);head.emissiveIntensity=st.lights&&st.night?5:.6;for(const l of lights)l.visible=st.beams!==false,l.intensity=st.lights&&st.night?420:0}}}
