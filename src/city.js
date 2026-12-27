// The real neighbourhood round a road: every building where it stands, with its own shape, height and roof colour, real trees,
// parked cars, shop boards and street names. The numbers come from tools/real.py
import {inWay,onFork} from './forks.js';
import {streetSquare} from './open-draw.js';
import {rugunga} from './rugunga.js';
import {kimihurura} from './kimihurura.js';
import {rwandex} from './rwandex.js';
import {kacyiru} from './kacyiru.js';
import {gisenyi} from './gisenyi.js';
import {kivu} from './kivu.js';
import {zariaCourt} from './zaria-court.js';
import * as T from '../vendor/three.js';
import {relief,RELIEF_NORMAL} from './look.js';
import {finish} from './detail.js';
import {clamp,lerp,hash} from './route.js';
import {conventionArea,knownBlocks} from './convention.js';
import {golfCourse} from './golf.js';
import {cityCentre} from './downtown.js';
import {streets,palmStrip,openView} from './streets.js';
import {nyamiramboStreet} from './nyamirambo-street.js';
import {nyamirambo} from './nyamirambo.js';
import {musanze} from './musanze.js';
import {kimironko} from './kimironko.js';
import {zone} from './zone.js';
import {lakeside} from './lakeside.js';
import {arenaRoad,fence} from './arena-road.js';
const col=new T.Color(),lin=h=>{col.set(h);return[col.r,col.g,col.b]};
const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer)};
const WALL=['#efe7d6','#e8dcc2','#f3f0e8','#dfc9a4','#d8b98f','#e6d3b5','#cfd3cf','#e9cdb0','#c98f66','#b9a58a','#f1e3b8','#d9dfdc','#bcc9c4','#e2b48c','#ece6da','#c9b7a0'].map(lin);
const BOLD=['#e3b85a','#5d88ab','#b5584a','#6f9c7c','#d08a55','#5f9296'].map(lin);
const CONC=lin('#98938a'),FOOT=['#a58d72','#9a8a78','#b39b80'].map(lin),TANK=lin('#16181b'),TANK2=lin('#2b5f9e'),STEEL=lin('#8b9195'),DARK=lin('#17191c'),GLASS=lin('#1b2329'),SKIN=['#6b4430','#7d5239','#573626'].map(lin),CLOTH=['#e4e1d8','#34527f','#96403a','#c99f45','#3f7153','#2c2f35','#75528a','#b8704a','#8fa9bd','#d8c3a5'].map(lin),CARS=['#e9eaea','#c7cbce','#8e9398','#23262a','#f1f1ef','#7a1f24','#24476f','#b9b3a4'].map(lin);
// where things are in kigali-street.webp (tools/street-pics.py): left, bottom, right, top
export const ST={block:[.00073,.37646,.56079,.99854],gate:[.00073,.00928,.37524,.36377],wall:[.38159,.00928,.69263,.36377],moto:[.56714,.43506,.99536,.99658]};
const PLR=lin('#b3202a'),PLW=lin('#e6e4de'),VEST=['#b3202a','#b3202a','#1d6b45','#c5d62f'].map(lin),HELM=['#b3202a','#1c1e22','#1f7a48','#2456a0'].map(lin);
const TROUSER=['#23262e','#2b3a55','#4a4338','#1b1d21','#6b5f4c','#39424d'].map(lin),SHOE=lin('#5a3a26'),HAIR=lin('#0f0d0c'),BASK=lin('#e9dcc0'),WARM=lin('#8a3b2a'),BAG=lin('#2a3f63');
const SHOPS=['ALIMENTATION','SALON DE COIFFURE','PHARMACIE','BOUCHERIE','QUINCAILLERIE','RESTAURANT','COFFEE SHOP','BOULANGERIE','PAPETERIE','STUDIO PHOTO','MOBILE MONEY','LODGE','BAR RESTO','TAILORING','ELECTRONICS','HARDWARE','AMATA','INYAMA','IBITABO','IMYENDA','INKWETO','ISOKO','FRUITS & VEGETABLES','CAR WASH','DRY CLEANER','OPTICIAN','CLINIQUE','SUPERMARKET','BEAUTY SALON','PRINTING'];
const SBG=['#c5282f','#1d5fae','#f2b705','#157a4a','#f4f2ec','#1a1c20','#e0672a','#0f7f8c'];
const FW=[4.6,4.4,4.6,5,4.2,4.6,4.1,4.6,2.6,2.6]; // how wide one wall piece of each row is, in metres
class Walls{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.s=[];this.i=[];this.k=0}
  // wall from a to b (outside is on the right-hand side going from a to b), y0 to y1
  add(a,b,y0,y1,nu,nv,row,seed,c){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,k=this.k;this.p.push(a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y1,a[1]);this.u.push(0,0,nu,0,nu,nv,0,nv);for(let j=0;j<4;j++){this.n.push(nx,0,nz);this.c.push(c[0],c[1],c[2]);this.s.push(row,seed)}this.i.push(k,k+1,k+2,k,k+2,k+3);this.k+=4}
  mesh(mat){if(!this.k)return null;const g=new T.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));A('position',this.p,3);A('normal',this.n,3);A('cu',this.u,2);A('color',this.c,3);A('cs',this.s,2);g.setIndex(this.i);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;return m}
}
const fr=v=>v-Math.floor(v),sideOf=(r,i,p)=>r.tx[i]*(p[1]-r.z[i])-r.tz[i]*(p[0]-r.x[i])>0?1:-1;
export class City{
  constructor(world,Geo){this.w=world;this.Geo=Geo;const r=this.r=world.r,d=r.real,t=world.tex;this.night={value:0};this.soft=[];
    const B=dec(d.b),C=this.CELL=192,put=(m,x,z,v)=>{const k=Math.floor(x/C)*65536+Math.floor(z/C);let a=m.get(k);a?a.push(v):m.set(k,[v])};this.bl=new Map();this.tr=new Map();this.ca=new Map();const dx=r.dx||0,dz=r.dz||0;
    for(let i=0;i<d.nb;i++){if(r.net&&r.net.gone.has(i))continue;const o=i*10,c=B[o+6],x=B[o]/10+dx,z=B[o+1]/10+dz;put(this.bl,x,z,{x,z,a:B[o+2]/10,b:B[o+3]/10,r:B[o+4]/1000,h:B[o+5]/10,c:[(c>>10&31)/31,(c>>5&31)/31,(c&31)/31].map(v=>v**2.2),id:B[o+7]*7+i%7,ar:B[o+8],d:B[o+9]/10})}
    const Q=dec(d.t);for(let i=0;i<d.nt;i++)put(this.tr,Q[3*i]/10+dx,Q[3*i+1]/10+dz,[Q[3*i]/10+dx,Q[3*i+1]/10+dz,Q[3*i+2]/10,i]);
    const P=dec(d.cars);for(let i=0;i<d.nc;i++)put(this.ca,P[3*i]/10+dx,P[3*i+1]/10+dz,[P[3*i]/10+dx,P[3*i+1]/10+dz,P[3*i+2]/1000,i]);
    // houses, trees and parked cars on a second road
    if(r.forks.length){for(const[k,L]of this.bl)this.bl.set(k,L.filter(b=>!inWay(r,{x:b.x,z:b.z,a:b.a/2,b:b.b/2,r:b.r})));for(const m of[this.tr,this.ca])for(const[k,L]of m)m.set(k,L.filter(t=>!onFork(r,t[0],t[1],m===this.tr?1.4:2)))}
    if(r.net){const g={};for(const[m,e]of[[this.tr,.9],[this.ca,1.2]])for(const[k,L]of m)m.set(k,L.filter(t=>r.net.pen(t[0],t[1],g).e>e))}
    this.mats(t,d);
    for(const pm of[world.mProp,world.mKerb]){const was=pm.onBeforeCompile;pm.onBeforeCompile=(s,g)=>{was&&was.call(pm,s,g);s.uniforms.cN=this.night;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float cN;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.76,.5)*.17*max(0.,1.-cN*1.4);')}}
    finish(this.mWall,2);finish(this.mPic,2);finish(this.mTile,2)}
  mats(t,d){
    const m=this.mWall=relief(new T.MeshStandardMaterial({vertexColors:true,roughness:.88}));m.onBeforeCompile=s=>{Object.assign(s.uniforms,{cT:{value:t.city},cM:{value:t.cityM},cN:this.night});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 cu,cs;varying vec2 vU,vS;').replace('#include <uv_vertex>','#include <uv_vertex>\nvU=cu;vS=cs;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vU,vS;uniform sampler2D cT,cM;uniform float cN;vec3 cK;float cH;vec2 rD=vec2(0.);')
      .replace('#include <map_fragment>',`{vec2 g=floor(vU),f=vU-g;if(abs(vS.x-4.)<.5)g.y=0.;float h=fract(sin(dot(g+floor(vS.y+.5)*vec2(1.37,.71),vec2(12.98,78.23)))*43758.5);cH=fract(h*7.31);vec2 a=dFdx(vU),b=dFdy(vU);
float lod=.5*log2(max(dot(a,a),dot(b,b))*65536.+1e-6),pad=min(.5,.5*exp2(max(lod,0.))/256.);f=clamp(f,pad,1.-pad);vec2 q=vec2((floor(h*4.)+f.x)/4.,1.-(floor(vS.x+.5)+1.-f.y)/10.),k=vec2(.25,.1);
vec3 c=textureGrad(cT,q,a*k,b*k).rgb;cK=textureGrad(cM,q,a*k,b*k).rgb;diffuseColor.rgb=c*mix(vec3(1.),vColor.rgb*1.3,cK.r);diffuseColor.rgb*=1.-cK.g*.35;
// red earth splashed up by the rain at the foot of the walls
if(g.y<.5&&abs(vS.x-4.)>.5){float e=smoothstep(.20,.0,vU.y+.05*sin(vU.x*9.+sin(vU.x*23.)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.80,.58,.44),e*.8*(1.-cK.g));}
#if RELIEF>0
float l0=dot(c,vec3(.3,.55,.15)),l1=dot(textureGrad(cT,q,a*k*6.,b*k*6.).rgb,vec3(.3,.55,.15));diffuseColor.rgb*=1.-clamp((l1-l0)*1.5,0.,.35);
#endif
#if RELIEF>1
rD=(vec2(dot(textureGrad(cT,q+a*vec2(1.,-1.)*k,a*k,b*k).rgb,vec3(.3,.55,.15)),dot(textureGrad(cT,q+b*vec2(1.,-1.)*k,a*k,b*k).rgb,vec3(.3,.55,.15)))-l0)*.06*(1.-cK.g);
#endif
}`).replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+RELIEF_NORMAL).replace('#include <color_fragment>','')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.1,cK.g);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.35,cK.g);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.76,.5)*.17*max(0.,1.-cN*1.4)*(1.-cK.g);totalEmissiveRadiance+=vec3(1.,.72,.38)*cN*cK.b*step(.5,cH)*(.4+cH*.8)*clamp(.16+3.2*dot(diffuseColor.rgb,vec3(.333)),0.,1.)*.75;')};
    this.mPic=new T.MeshStandardMaterial({map:t.street,vertexColors:true,roughness:.85,alphaTest:.5});relief(this.bounce(this.mPic));this.mTile=new T.MeshStandardMaterial({map:t.tiles,vertexColors:true,roughness:.85});relief(this.mTile);
    // bougainvillea: green leaves with clusters of pink on top, thin at the edges; it repeats from left to right
    if(this.w.L.flowers){const N=512,e=document.createElement('canvas');e.width=N;e.height=N/2;const g=e.getContext('2d');for(let k=0;k<2600;k++){const t=k/2600,X=hash(k,51)*N,q=hash(k,52),top=.5+.32*Math.sin(X/N*12.566)+.12*Math.sin(X/N*37.7+1),Y=(.5+(q-.5)*top*(.75+.5*hash(k,53)))*N/2,pink=t>.35&&hash(X/26|0,Y/22|0)<.72,z=4+hash(k,54)*5,v=hash(k,55);g.fillStyle=pink?`hsl(${322+v*14} ${68+v*14}% ${34+v*26}%)`:`hsl(${92+v*18} 38% ${14+v*16}%)`;for(const o of[0,N,-N]){g.beginPath();g.ellipse(X+o,Y,z,z*.6,v*6.3,0,7);g.fill()}}
      const f=new T.CanvasTexture(e);f.colorSpace=T.SRGBColorSpace;f.wrapS=T.RepeatWrapping;f.anisotropy=4;this.mFlower=new T.MeshStandardMaterial({map:f,vertexColors:true,alphaTest:.4,side:T.DoubleSide,roughness:.9});this.bounce(this.mFlower)}
    // one picture with all the words: shop boards, bus stops, street names
    const names=[...d.bus.map(b=>['b',b[2]||'Bus stop']),...d.signs.map(s=>['s',s[2]]),...(this.r.net?this.r.net.P.filter(F=>F.name).map(F=>['s',F.name]):[])],all=this.txt=new Map(),c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');let n=0;x.textAlign='center';x.textBaseline='middle';
    const cell=(key,txt,bg,fg,border)=>{if(all.has(key)||n>=88)return;const X=n%4*512,Y=(n/4|0)*93;n++;x.fillStyle=bg;x.fillRect(X,Y,512,93);if(border){x.strokeStyle=border;x.lineWidth=6;x.strokeRect(X+7,Y+7,498,79)}x.fillStyle=fg;x.font='700 58px Saira,Arial,sans-serif';x.fillText(txt,X+256,Y+50,470);all.set(key,[X/2048+.001,1-(Y+92)/2048,(X+511)/2048,1-(Y+1)/2048])};
    // Kigali's name plates: white, a thin black line, the street type small and high
    const plate=(key,s)=>{if(all.has(key)||n>=88)return;cell(key,'','#f3f3ef','#16181a');const X=(n-1)%4*512,Y=((n-1)/4|0)*93,k=s.lastIndexOf(' '),a=s.slice(0,k),b=s.slice(k+1).toUpperCase();x.strokeStyle='#16181a';x.lineWidth=5;x.beginPath();x.roundRect(X+9,Y+9,494,75,16);x.stroke();x.fillStyle='#16181a';x.textAlign='left';x.font='600 66px Saira,Arial,sans-serif';const w=x.measureText(a).width;x.font='600 34px Saira,Arial,sans-serif';const w2=x.measureText(b).width,l=X+256-(w+14+w2)/2;x.fillText(b,l+w+14,Y+37);x.font='600 66px Saira,Arial,sans-serif';x.fillText(a,l,Y+50);x.textAlign='center'};
    SHOPS.forEach((s,i)=>{const bg=SBG[i*5%SBG.length];cell('h'+i,s,bg,bg==='#f2b705'||bg==='#f4f2ec'?'#15161a':'#fff')});for(const[k,s]of names)k==='b'?cell('b'+s,s,'#1f4f9c','#fff','#fff'):plate('s'+s,s);
    const st=new T.CanvasTexture(c);st.colorSpace=T.SRGBColorSpace;st.anisotropy=8;this.mSign=new T.MeshStandardMaterial({map:st,roughness:.6,emissive:0xffffff,emissiveMap:st,emissiveIntensity:.06});relief(this.mSign)}
  // sunlight thrown back by the red ground warms the walls that lie in the shade
  bounce(m){m.emissive.set(0xffe2bd);m.emissiveMap=m.map;this.soft.push(m);return m}
  light(n){this.night.value=n;for(const m of this.soft)m.emissiveIntensity=.17*Math.max(0,1-n*1.4);this.mSign.emissiveIntensity=.06+n*.5}
  // is there no house within m metres of this spot?
  free(x,z,m){const C=this.CELL,cx=Math.floor(x/C),cz=Math.floor(z/C);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const h of this.bl.get((cx+a)*65536+cz+b)||[]){const R=Math.max(h.a,h.b)*.56+m;if((h.x-x)**2+(h.z-z)**2<R*R)return false}return true}
  // everything that stands in one square of ground, placed at (x0,z0)
  fill(o,cx,cz,near){const k=cx*65536+cz,W=new Walls(),R=new this.Geo(1,1),P=new this.Geo(0,1),S=new this.Geo(1,1),Tr=new this.Geo(1,1),Pc=new this.Geo(1,1),Rt=new this.Geo(1,1),x0=cx*this.CELL,z0=cz*this.CELL;
    for(const b of this.bl.get(k)||[])this.house(b,W,R,P,S,x0,z0,Pc,Rt);
    const f=this.w.q.trees;for(const t of this.tr.get(k)||[]){const h=t[2],v=this.r.n===858&&this.r.nearest(t[0],t[1],3);if(v&&v.d<22&&openView(this.r,v.i,sideOf(this.r,v.i,t)))continue;if(f<.9&&hash(t[3],5)>f+(h>7?.3:0))continue;const y=this.r.ground(t[0],t[1]),q=hash(t[3],3),kind=h>13?(q<.6?'gum':'cypress'):h>8?(q<.25?'gum':q<.35?'palm':'avocado'):h>4.5?(q<.8?'avocado':'banana'):q<.35?'banana':'avocado',H={gum:14,banana:4.2,avocado:8.5,palm:11,cypress:10}[kind];this.w.plant(Tr,kind,t[0]-x0,y,t[1]-z0,clamp(h*1.12/H,.35,1.6),q*6.28)}
    // gardens: most homes have a tree or a banana plant beside the house
    for(const b of this.bl.get(k)||[]){if(b.ar>320||b.d<22||hash(b.id,41)>(this.r.n===1063?.55:.2)+.75*(f-.45))continue;const a=hash(b.id,42)*6.28,d=Math.max(b.a,b.b)*.56+1.8+hash(b.id,43)*2,x=b.x+Math.cos(a)*d,z=b.z+Math.sin(a)*d;if(!this.w.soil(x,z)||this.r.net&&this.r.net.pen(x,z).e<1)continue;const q=hash(b.id,44),n=this.r.nearest(x,z,2);if(n&&n.d<this.r.hw+7)continue;this.w.plant(Tr,q<.45?'avocado':q<.78?'banana':q<.9?'cypress':'palm',x-x0,this.r.ground(x,z),z-z0,.42+.4*hash(b.id,45),q*6.28)}
    for(const c of this.ca.get(k)||[])this.car(P,c[0]-x0,this.r.ground(c[0],c[1])+.02,c[1]-z0,c[2],CARS[hash(c[3],2)*CARS.length|0],hash(c[3],4));
    const st=this.r.net?streetSquare(this.w,this.Geo,k,x0,z0,{P,Pc,Tr,S},near):null;if(st)for(const m of st.out){m.updateMatrix();o.add(m)}
    for(const m of[W.mesh(this.mWall),R.mesh(this.w.mRoof,3),P.mesh(this.w.mProp,3),S.mesh(this.mSign,0),Pc.mesh(this.mPic,near?3:2),Rt.mesh(this.mTile,near?3:2),Tr.mesh(this.w.mTree,1)])if(m){m.updateMatrix();o.add(m)}return st&&st.folk}
  car(P,x,y,z,a,c,q){const co=Math.cos(a),si=Math.sin(a),B=(u,h,w,H,l,k)=>P.box(x+u*co,y+h,z+u*si,w,H,l,a,k),van=q<.22,L=van?4.7:4.2;B(0,.28,L,van?.75:.55,1.75,c);B(van?-.25:-.2,van?1.03:.83,van?3.9:2.3,.56,1.56,GLASS);B(van?-.3:-.25,van?1.59:1.39,van?3.7:1.7,.06,1.5,c);for(const u of[-1,1])B(u*L*.31,0,.62,.6,1.8,DARK)}
  house(b,W,R,P,S,ox,oz,Pc,Rt){const r=this.r,h1=hash(b.id,1),h2=hash(b.id,2),h3=hash(b.id,3),h4=hash(b.id,4),co=Math.cos(b.r),si=Math.sin(b.r),a=b.a/2,e=b.b/2,close=b.d<200;
    let fl=clamp(Math.round((b.h-1.1)/3.05),1,14);if(b.ar<45)fl=1;const shop=b.d<34&&(fl>1||h1<.55)&&b.ar>45||b.ar>420&&fl>1,whole=fl>=4&&fl<=7&&b.d<45&&hash(b.id,12)<(shop?.4:.8),office=!whole&&fl>=4&&b.ar>330&&h2<.6,flat=fl>=3||shop&&fl===2&&h3<.65||b.ar>900,F=3.1,H=fl*F+(fl===1?-.15:0);
    const X=(u,v)=>[b.x+u*co-v*si,b.z+u*si+v*co],c4=[X(-a,e),X(a,e),X(a,-e),X(-a,-e)],g=c4.map(p=>r.ground(p[0],p[1]));let base=Math.max(...g)*.65+Math.min(...g)*.35+.15;const low=Math.min(...g)-.8,L=p=>[p[0]-ox,p[1]-oz];
    const tint=(shop&&h4<.13?BOLD[h1*97%1*BOLD.length|0]:WALL[h1*89%1*WALL.length|0]).map(v=>v*(.86+.2*h3)),up=office?5:whole||fl>=3&&h4<.45?4:h4<.72?6:2,gr=shop?(fl<3?(h2<.36?0:h2<.54?1:h2<.78?8:9):h2<.42?0:h2<.72?1:h2<.86?8:9):fl>1?(h2<.5?3:6):b.ar<30?7:h2<.62?3:h2<.85?6:2;
    // which side looks at the road
    let face=-1;if(b.d<45){const q=r.nearest(b.x,b.z,3);if(q){let m=-1;[[0,1],[1,0],[0,-1],[-1,0]].forEach(([u,v],i)=>{const nx=u*co-v*si,nz=u*si+v*co,d=nx*(r.x[q.i]-b.x)+nz*(r.z[q.i]-b.z);if(d>m){m=d;face=i}})}}
    // the ground floor meets the ground on the side of the road, so that shops open onto the pavement
    if(face>=0&&fl>1){const e2=[[0,1],[1,2],[2,3],[3,0]][face];base=clamp((g[e2[0]]+g[e2[1]])/2+.15,Math.max(...g)-Math.min(7,H-1.5),Math.max(...g)+.15)}
    for(let s=0;s<4;s++){const p=L(c4[s]),q=L(c4[(s+1)%4]),len=s%2?b.b:b.a,front=face>=0?s===face||office:s%2===0||office,n=w=>Math.max(1,Math.round(len/w)),sd=b.id*4%4096+s;
      // some blocks of flats wear the whole picture on the side that looks at the road
      if(s===face&&whole){const m=Math.max(1,Math.round(len/(H*1.7))),k=len/m/(H*1.7);if(k>.62&&k<1.5){if(low<base)P.quad([p[0],low,p[1]],[q[0],low,q[1]],[q[0],base,q[1]],[p[0],base,p[1]],null,CONC);const t2=tint.map(v=>.55+v*.5);for(let j=0;j<m;j++){const A=[lerp(p[0],q[0],j/m),lerp(p[1],q[1],j/m)],D=[lerp(p[0],q[0],(j+1)/m),lerp(p[1],q[1],(j+1)/m)];Pc.quad([A[0],base,A[1]],[D[0],base,D[1]],[D[0],base+H,D[1]],[A[0],base+H,A[1]],ST.block,t2)}continue}}
      if(low<base-.1)P.quad([p[0],low,p[1]],[q[0],low,q[1]],[q[0],base,q[1]],[p[0],base,p[1]],null,base-low>2.2?FOOT[b.id%3]:CONC);
      const g0=front||(!shop&&s%2===0)?gr:7,u0=front||s%2===0||fl>3?up:7;W.add(p,q,base,base+(fl>1?F:H),n(FW[g0]),1,g0,sd,tint);if(fl>1)W.add(p,q,base+F,base+H,n(FW[u0]),fl-1,u0,sd+977,tint);
      if(shop&&front&&b.d<40&&len>3.5){const m=n(FW[gr]),nx=-(q[1]-p[1])/len*.12,nz=(q[0]-p[0])/len*.12;for(let j=0;j<m;j++){if(hash(b.id+j,8)<.35)continue;const uv=this.txt.get('h'+(hash(b.id+j,9)*SHOPS.length|0)),own=gr>7,t0=(j+(own?.17:.08))/m,t1=(j+(own?.83:.92))/m,y=base+(own?(fl>1?F:H)*(gr===8?.735:.815):fl>1?F-.12:H-.75),hh=own?.46:.72,A=[lerp(p[0],q[0],t0)+nx,lerp(p[1],q[1],t0)+nz],D=[lerp(p[0],q[0],t1)+nx,lerp(p[1],q[1],t1)+nz];S.quad([A[0],y,A[1]],[D[0],y,D[1]],[D[0],y+hh,D[1]],[A[0],y+hh,A[1]],uv,[1,1,1]);if(b.d<25){const up2=[0,1];P.quad([A[0],y+hh,A[1]],[D[0],y+hh,D[1]],[D[0]-nx,y+hh,D[1]-nz],[A[0]-nx,y+hh,A[1]-nz],null,CONC)}}}}
    const y=base+H,V=(u,v,yy)=>{const p=X(u,v);return[p[0]-ox,yy,p[1]-oz]};
    if(flat){P.quad(V(-a,e,y),V(a,e,y),V(a,-e,y),V(-a,-e,y),null,CONC.map((v,i)=>lerp(v,b.c[i],.35)));if(close){const q=[[-a,e],[a,e],[a,-e],[-a,-e]],ph=.8;for(let s=0;s<4;s++){const p=q[s],t=q[(s+1)%4],k=tint.map(v=>v*.92);P.quad(V(...p,y),V(...t,y),V(...t,y+ph),V(...p,y+ph),null,k);P.quad(V(...t,y),V(...p,y),V(...p,y+ph),V(...t,y+ph),null,k)}if(b.ar>120){const u=(h1-.5)*a,p=X(u,0);P.box(p[0]-ox,y,p[1]-oz,3.2,2.3,2.8,b.r,tint)}}}
    else{const o=.55,A=a+o,E=e+o,rise=Math.min(E*(.34+.16*h3),2.8),y0=y-.12,hip=h2<.72,rl=hip?Math.max(A-E,.05):A,c=b.c.map(v=>clamp(v*(.88+.24*h4)*1.25,.02,.9)),sl=Math.hypot(E,rise)/2.2,tile=c[0]>c[1]*1.32,uv=[0,0,A*2/2.2,sl],cl=tile?[.62+c[0]*.7,.62+c[0]*.62,.62+c[0]*.6]:c,q=(...v)=>(tile?Rt:R).quad(...v,uv,cl);
      q(V(-A,E,y0),V(A,E,y0),V(rl,0,y0+rise),V(-rl,0,y0+rise));q(V(A,-E,y0),V(-A,-E,y0),V(-rl,0,y0+rise),V(rl,0,y0+rise));
      if(hip){q(V(A,E,y0),V(A,-E,y0),V(rl,0,y0+rise),V(rl,0,y0+rise));q(V(-A,-E,y0),V(-A,E,y0),V(-rl,0,y0+rise),V(-rl,0,y0+rise))}
      else for(const s of[1,-1]){const u=s*(A-o),z=E-o,p=V(u,s*z,y),t=V(u,-s*z,y),m=V(u,0,y0+rise*.97);P.quad(p,t,m,m,null,tint)}}
    // black water tanks, as on so many roofs here
    if(close&&b.ar>70&&hash(b.id,6)<.38){const z=flat?0:e+1.3,p=X((h3-.5)*a,z),yt=flat?y+.9:base+2.1,x1=p[0]-ox,z1=p[1]-oz,rr=.62,c=h1<.85?TANK:TANK2,n=8;if(!flat)P.box(x1,base-.8,z1,1.1,2.9,1.1,b.r,STEEL);else P.box(x1,y,z1,1.2,.9,1.2,b.r,CONC);for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283,A=[x1+Math.cos(t)*rr,z1+Math.sin(t)*rr],B=[x1+Math.cos(s)*rr,z1+Math.sin(s)*rr];P.quad([A[0],yt,A[1]],[B[0],yt,B[1]],[B[0],yt+1.35,B[1]],[A[0],yt+1.35,A[1]],null,c);P.quad([A[0],yt+1.35,A[1]],[B[0],yt+1.35,B[1]],[x1,yt+1.6,z1],[x1,yt+1.6,z1],null,c)}}}
  // people on the pavement and motorbike riders waiting for a customer
  tube(P,x,y,z,r0,r1,h,c,lx=0,lz=0,n=6){for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283,A=[x+Math.cos(t)*r0,y,z+Math.sin(t)*r0],B=[x+Math.cos(s)*r0,y,z+Math.sin(s)*r0],C=[x+lx+Math.cos(s)*r1,y+h,z+lz+Math.sin(s)*r1],D=[x+lx+Math.cos(t)*r1,y+h,z+lz+Math.sin(t)*r1];P.quad(A,B,C,D,null,c)}}
  // a rounded body part: rings of [forward, up, sideways, half depth, half width, colour], joined with soft shading
  part(P,o,rings,n=8){const{x,y,z,co,si,k}=o;let was=0;rings.forEach((r,a)=>{const b=rings[Math.min(a+1,rings.length-1)],f=rings[Math.max(a-1,0)],sl=(f[3]+f[4]-b[3]-b[4])/2/Math.max(.02,Math.abs(b[1]-f[1])),up=clamp(b[1]<f[1]?-sl:sl,-3,3),at=P.k;for(let i=0;i<=n;i++){const t=i/n*6.2832,c=Math.cos(t),s=Math.sin(t),u=r[0]+c*r[3],v=r[2]+s*r[4];let nu=c*r[4],nv=s*r[3];const m=Math.hypot(nu,nv)||1;nu/=m;nv/=m;const L=Math.hypot(1,up);P.v(x+(u*co-v*si)*k,y+r[1]*k,z+(u*si+v*co)*k,(nu*co-nv*si)/L,up/L,(nu*si+nv*co)/L,0,0,r[5])}
    if(a){const dn=r[1]<f[1];for(let i=0;i<n;i++){const A=was+i,B=was+i+1,C=at+i+1,D=at+i;dn?P.i.push(A,B,C,A,C,D):P.i.push(B,A,D,B,D,C)}}was=at})}
  face(P,o,u,h,skin,hair,style){const K=(du,dh,a,b,c)=>[u+du,h+dh,0,a,b,c];this.part(P,o,[K(-.012,-.09,.048,.05,skin),K(-.008,0,.046,.048,skin),K(.012,.03,.07,.055,skin),K(.008,.08,.09,.071,skin),K(.002,.135,.097,.077,skin),K(0,.17,.094,.076,skin)]);
    if(style===2)this.part(P,o,[K(-.02,.1,.092,.083,hair),K(-.012,.16,.112,.092,hair),K(-.02,.23,.115,.095,hair),K(-.03,.29,.08,.07,hair),K(-.03,.31,.001,.001,hair)]); // head wrap
    else{this.part(P,o,[K(-.022,.09,.08,.079,hair),K(-.012,.15,.101,.084,hair),K(-.006,.2,.092,.076,hair),K(-.004,.235,.058,.05,hair),K(-.004,.247,.001,.001,hair)]);if(style===1)this.part(P,o,[K(-.09,.15,.001,.001,hair),K(-.1,.17,.045,.045,hair),K(-.1,.21,.045,.045,hair),K(-.1,.235,.001,.001,hair)],6)}}
  helmet(P,o,u,h,c){const K=(du,dh,a,b,q)=>[u+du,h+dh,0,a,b,q];this.part(P,o,[K(0,.02,.09,.085,c),K(0,.05,.125,.112,c),K(0,.13,.138,.12,c),K(0,.21,.118,.105,c),K(0,.265,.065,.06,c),K(0,.28,.001,.001,c)]);this.part(P,o,[K(.075,.09,.06,.092,DARK),K(.08,.13,.068,.096,GLASS),K(.07,.18,.06,.09,DARK)])}
  person(P,x,y,z,a,q,ride=0){const R=n=>fr(q*n+n*.13),c=CLOTH[R(31)*CLOTH.length|0],s=SKIN[R(7)*SKIN.length|0],o={x,y,z,co:Math.cos(a),si:Math.sin(a),k:.93+.13*R(17)},dress=R(13)<.42,l=dress?CLOTH[R(53)*CLOTH.length|0].map(v=>v*.8):TROUSER[R(53)*TROUSER.length|0],long=R(5)<.35,sl=long?c:s,sh=R(23)<.5?DARK:SHOE,G=(...r)=>this.part(P,o,r),L=(...r)=>this.part(P,o,r,6);
    if(ride){const V=VEST[R(61)*4|0];for(const v of[-1,1]){L([-.1,.5,v*.09,.085,.08,l],[.12,.52,v*.13,.075,.07,l],[.26,.47,v*.15,.065,.06,l],[.24,.36,v*.15,.056,.052,l],[.16,.1,v*.15,.045,.042,l]);L([.2,.02,v*.15,.12,.045,sh],[.2,.07,v*.15,.11,.045,sh],[.17,.12,v*.15,.05,.042,sh]);L([-.02,1.03,v*.13,.012,.012,V],[-.02,.99,v*.17,.055,.05,V],[.12,.84,v*.25,.048,.044,V],[.34,.76,v*.25,.038,.036,V],[.46,.75,v*.24,.034,.032,s],[.53,.745,v*.24,.02,.02,s])}
      G([-.14,.42,0,.12,.15,l],[-.14,.54,0,.125,.155,V],[-.1,.74,0,.12,.165,V],[-.05,.94,0,.115,.185,V],[-.02,1.03,0,.08,.13,V],[0,1.08,0,.05,.055,s]);this.helmet(P,o,.02,1.04,HELM[R(83)*4|0]);return}
    const w=(R(91)-.3)*.3,st=Math.max(0,w);
    for(const v of[-1,1]){const f=v*st,b=st*.12;L([f,.0,v*.075,.115,.042,sh],[f,.045,v*.075,.105,.042,sh],[f-.045,.095,v*.075,.05,.036,sh],[f-.045,.12,v*.075,.046,.042,dress?s:l],[f*.55+b,.48,v*.08,.062,.056,dress?s:l],[0,.86,v*.07,.092,.082,l]);
      L([0,1.425,v*.14,.012,.012,c],[-.003,1.395,v*.168,.044,.04,c],[-.01,1.33,v*.192,.05,.043,c],[-f*.5-.02,1.13,v*.212,.043,.04,c],[-f*.55-.01,1.11,v*.219,.036,.034,sl],[-f*1.1+.045,.89,v*.215,.029,.026,sl],[-f*1.15+.055,.83,v*.21,.037,.02,s],[-f*1.2+.065,.76,v*.205,.022,.015,s])}
    if(dress)G([0,.36+.12*R(3),0,.17+st*.35,.19,l],[0,.62,0,.15+st*.2,.185,l],[0,.86,0,.125,.172,l],[0,1.0,0,.1,.138,l]);
    G([0,.82,0,.118,.158,l],[0,.93,0,.112,.15,l],[0,.95,0,.116,.153,c],[0,1.06,0,.106,.142,c],[.008,1.22,0,.118,.165,c],[0,1.35,0,.098,.17,c],[-.004,1.415,0,.07,.11,c],[-.008,1.45,0,.048,.055,s]);
    const style=dress?(R(37)<.4?2:1):0;this.face(P,o,0,1.505,s,style===2?CLOTH[R(43)*CLOTH.length|0]:HAIR,style);
    if(dress&&R(47)<.22)G([-.01,1.8,0,.1,.1,BASK],[-.01,1.84,0,.17,.17,BASK],[-.01,1.94,0,.2,.2,WARM],[-.01,2.0,0,.13,.13,BASK],[-.01,2.1,0,.001,.001,BASK]); // a basket on the head
    else if(!dress&&R(47)<.3)G([-.17,1.0,0,.07,.12,BAG],[-.18,1.12,0,.085,.135,BAG],[-.17,1.3,0,.075,.125,BAG],[-.15,1.37,0,.02,.07,BAG])} // a rucksack
  wheel(P,x,y,z,a,r,w,c){const co=Math.cos(a),si=Math.sin(a),n=10,p=(t,v)=>[x+Math.cos(t)*r*co-v*si,y+Math.sin(t)*r,z+Math.cos(t)*r*si+v*co];for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283;P.quad(p(s,w),p(s,-w),p(t,-w),p(t,w),null,c);for(const v of[w,-w]){const m=[x-v*si,y,z+v*co];v>0?P.quad(m,p(s,v),p(t,v),m,null,c,[-si,0,co]):P.quad(m,p(t,v),p(s,v),m,null,c,[si,0,-co])}}}
  moto(P,Pc,x,y,z,a,q){const co=Math.cos(a),si=Math.sin(a),l=1.02,h=1.34,k=[1,.93+.07*q,.93+.07*q];for(const s of[1,-1]){const n=[-si*s,0,co*s],A=[x-co*l*s,y,z-si*l*s],B=[x+co*l*s,y,z+si*l*s],u=s>0?[ST.moto[2],ST.moto[1],ST.moto[0],ST.moto[3]]:ST.moto;Pc.quad(A,B,[B[0],y+h,B[2]],[A[0],y+h,A[2]],u,k,n)}if(q<.6)this.person(P,x-.2*co,y+.36,z-.2*si,a,q,1)}
  bollard(P,x,y,z){for(let k=0;k<4;k++)this.tube(P,x,y+k*.24,z,.075,.075,.24,k%2?PLW:PLR);this.tube(P,x,y+.96,z,.075,.01,.03,PLR)}
  // bus stops, crossings and street names along one piece of road
  side(i0,i1,at,prop,sign,paint,pics,folk=[]){const d=this.r.real,hw=this.r.hw,BL=lin('#1f4f9c');
    const board=(x,y,z,a,w,h,uv)=>{const ux=Math.cos(a)*w/2,uz=Math.sin(a)*w/2;for(const s of[1,-1]){const p=[x-ux*s-uz*0,y,z-uz*s],q=[x+ux*s,y,z+uz*s],n=.03*s,nx=-Math.sin(a)*n,nz=Math.cos(a)*n;sign.quad([p[0]+nx,y,p[2]+nz],[q[0]+nx,y,q[2]+nz],[q[0]+nx,y+h,q[2]+nz],[p[0]+nx,y+h,p[2]+nz],uv,[1,1,1])}};
    for(const[i,s,n]of d.bus){if(i<i0||i>=i1)continue;const[x,y,z,a]=at(i,s*(hw+2.3)),ux=Math.cos(a),uz=Math.sin(a),vx=-uz*s,vz=ux*s;for(const u of[-1.9,1.9])prop.box(x+ux*u+vx*.9,y,z+uz*u+vz*.9,.1,2.5,.1,a,STEEL);prop.box(x+vx*.35,y+2.5,z+vz*.35,4.6,.12,1.9,a,BL);prop.box(x+vx*.98,y+.5,z+vz*.98,3.9,1.7,.05,a,GLASS);prop.box(x+vx*.6,y+.35,z+vz*.6,3.2,.1,.5,a,STEEL);board(x-vx*.62,y+2.62,z-vz*.62,a,3.4,.6,this.txt.get('b'+(n||'Bus stop')));
      // the green five-sided sign with a white bus and the small purple plate under it, on its own pole
      const X=x-ux*3.4-vx*1.1,Z=z-uz*3.4-vz*1.1;this.tube(prop,X,y,Z,.05,.05,3.1,STEEL);for(const f of[1,-1]){const wx=-Math.sin(a)*f,wz=Math.cos(a)*f,S=(u,h,o=0)=>[X+wx*u-ux*f*(.07+o),y+h,Z+wz*u-uz*f*(.07+o)],C=lin('#2f9a8f'),W=lin('#eef1ee'),V=lin('#4a3a86'),q=(u0,h0,u1,h1,c,o)=>prop.quad(S(u0,h0,o),S(u1,h0,o),S(u1,h1,o),S(u0,h1,o),null,c);prop.quad(S(-.3,2.95),S(.3,2.95),S(.46,3.5),S(-.46,3.5),null,C);prop.quad(S(-.46,3.5),S(.46,3.5),S(0,3.88),S(0,3.88),null,C);q(-.2,3.1,.2,3.5,W,.01);q(-.15,3.28,.15,3.43,C,.02);for(const u of[-.13,.13])q(u-.04,3.03,u+.04,3.1,W,.01);q(-.36,2.6,.36,2.85,V,0)}}
    for(const[i,s,n]of d.signs){if(i<i0||i>=i1)continue;const uv=this.txt.get('s'+n);if(!uv)continue;const[x,y,z,a]=at(i-2,s*(hw+(this.r.closed?2.3:.75)));this.tube(prop,x,y,z,.045,.045,3.05,STEEL);board(x-Math.sin(a)*s*.86,y+2.6,z+Math.cos(a)*s*.86,a+Math.PI/2,1.6,.3,uv)}
    const few=this.w.q.trees<.9;const spot=k=>[i0+hash(i0+k*7,41)*(i1-i0)|0,hash(i0+k*13,43)<.5?1:-1],bikes=[8,9,10].filter(k=>!few||k%2===0).map(spot);for(let k=0;k<11;k++){if(few&&k%2||k<8&&bikes.some(b=>b[1]===spot(k)[1]&&Math.abs(b[0]-spot(k)[0])<1)||k>8&&bikes.some((b,j)=>j<k-8&&!few&&b[1]===spot(k)[1]&&b[0]===spot(k)[0]))continue;const q=hash(i0+k*7,41),q2=hash(i0+k*13,43),i=i0+q*(i1-i0)|0,s=q2<.5?1:-1,T3=this.w.trk(i,s);if(palmStrip(this.r,i)===s)continue;if(this.r.forks.length){const w=this.r.w(i),l=s*(hw+1.2);if(onFork(this.r,this.r.x[w]-this.r.tz[w]*l,this.r.z[w]+this.r.tx[w]*l,2.8))continue}const[x,y,z,a]=at(i,s*(hw+(T3?2.8+q2*97%1*3:(this.r.closed?2.4:.7)+q2*97%1*1.2)));if((T3||this.r.closed)&&k>7)continue;const b=prop.i.length,b2=pics.i.length,e=k<8?{k:'p',x,z,a:a+(q2>.75?Math.PI:0),q:hash(i,k)}:{k:'m',a:a+(s>0?-1.15:1.15),q:q2};if(k<8)this.person(prop,x,y+.13,z,e.a,e.q);else{const m=at(i,s*(hw+1.1));e.x=m[0];e.z=m[2];this.moto(prop,pics,m[0],m[1]+.13,m[2],e.a,q2)}e.i=this.r.w(i);e.f=0;e.cuts=[[prop,b,prop.i.length],[pics,b2,pics.i.length]].filter(c=>c[2]>c[1]);folk.push(e)}
    if(!this.r.closed)for(const i of d.cross){if(i<i0||i>=i1)continue;for(const s of[1,-1])for(const u of[-2,2]){const[x,y,z]=at(i,s*(hw+.5)),b=at(i,0)[3];this.bollard(prop,x+Math.cos(b)*u,y+.12,z+Math.sin(b)*u)}for(let l=-hw+.5;l<hw-.4;l+=1.05){const p=[[-.38,l],[.38,l],[.38,l+.5],[-.38,l+.5]].map(([u,v])=>{const j=i+u,k=Math.floor(j),A=at(k,v),B=at(k+1,v),t=j-k;return[lerp(A[0],B[0],t),lerp(A[1],B[1],t)+.035,lerp(A[2],B[2],t)]});paint.quad(p[3],p[2],p[1],p[0],null,[.72,.71,.67]);paint.quad(p[0],p[1],p[2],p[3],null,[.72,.71,.67])}}}
}
// ---- the big buildings people know, built from their real outline (72 distances from the middle)
const tx2=(W,H,f,rx=1)=>{const c=document.createElement('canvas');c.width=W;c.height=H;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const words=(s,fg)=>tx2(1024,128,x=>{x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font='600 104px Saira,Arial,sans-serif';x.fillText(s,512,68,1000)});
// cut-out screens, drawn dot by dot: cut(u,v) says how far into a slat (above 0) or a gap (below 0) a point is; the slats get a light edge and throw a shadow
function lattice(W,H,cut,c){const e=document.createElement('canvas');e.width=W;e.height=H;const x=e.getContext('2d'),im=x.createImageData(W,H),P=c.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),m=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)m[j*W+i]=cut((i+.5)/H,(j+.5)/H)?1:0;const d=H>>7;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const at=(a,b)=>m[((j+b+H)%H)*W+(i+a+W)%W],on=m[j*W+i],k=on?(!at(-d>>1,-d)?1:!at(d>>1,d)?2:0):at(-d,-2*d)?4:3,q=P[k],o=(j*W+i)*4,g=on?.96+.08*hash(i>>2,j>>2):1;im.data[o]=q[0]*g;im.data[o+1]=q[1]*g;im.data[o+2]=q[2]*g;im.data[o+3]=255}
  x.putImageData(im,0,0);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
// BK Arena: circles, zigzags, diamonds and chevrons side by side, each as wide as the band is high
function arenaCut(u,v){const p=Math.floor(u),x=u-p-.5,y=v-.5;if(v<.025||v>.975||Math.abs(x)>.488)return true;
  if(p%4===0){const r=Math.hypot(x,y),k=Math.floor(r*15),a=fr(Math.atan2(y,x)/6.283*(3+k)+k*.37);return r<.47?fr(r*15)<.56||a<.07:fr((Math.abs(x)+Math.abs(y))*11)<.55}
  if(p%4===2)return fr((Math.abs(x)+Math.abs(y))*11)<.56||Math.abs(x)<.012;
  const z=Math.abs(fr(x*(p%4===1?3:2)+.5)-.5)*(p%4===1?.33:.5);return fr((y+z)*11)<.56}
// Petit Stade: squares in turn with diamonds round the middle and slats running to the middle, two by two
function petitCut(u,v){const a=u*2,b=v*2,p=Math.floor(a)+Math.floor(b),x=fr(a)-.5,y=fr(b)-.5,X=Math.abs(x),Y=Math.abs(y);if(X>.468||Y>.468||X<.012||Y<.012)return true;return p%2?fr((X-Y)*8+.25)<.55:X+Y<.09||fr((X+Y)*8)<.55}
// Amahoro by night (from the drone video): green, blue and amber light on its panels, slowly changing from one to the next round the wall
function stadiumLight(m,out){m.emissive.set(0xffffff);m.emissiveMap=m.map;m.emissiveIntensity=0;m.userData.glow=1.5;out.push(m);m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
float st=fract(vMapUv.x/14.)*6.;vec3 am=vec3(.62,.36,.13),gr=vec3(.03,.62,.16),bl=vec3(.05,.36,.95),lc=mix(am,gr,smoothstep(.6,1.2,st));lc=mix(lc,bl,smoothstep(1.9,2.5,st));lc=mix(lc,am,smoothstep(3.2,3.9,st));lc=mix(lc,gr*.8+am*.2,smoothstep(4.6,5.,st)*(1.-smoothstep(5.2,5.8,st)));
totalEmissiveRadiance*=lc*(.55+.75*smoothstep(0.,.45,vMapUv.y)*(1.-.5*smoothstep(.6,1.,vMapUv.y)));`)};return m}
const tube=(P,x,y,z,r0,r1,h,c,n=8)=>{for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283;P.quad([x+Math.cos(t)*r0,y,z+Math.sin(t)*r0],[x+Math.cos(s)*r0,y,z+Math.sin(s)*r0],[x+Math.cos(s)*r1,y+h,z+Math.sin(s)*r1],[x+Math.cos(t)*r1,y+h,z+Math.sin(t)*r1],null,c)}};
export function landmarks(world,Geo){const r=world.r,out=[...rugunga(world,Geo,{words}),...kimihurura(world,Geo,{words}),...rwandex(world,Geo,{words}),...kacyiru(world,Geo,{words}),...gisenyi(world,Geo,{words}),...kivu(world,Geo,{words}),...conventionArea(world,Geo,{words}),...knownBlocks(world,Geo,{words}),...cityCentre(world,Geo,{words}),...streets(world,Geo,{words}),...nyamirambo(world,Geo,{words}),...nyamiramboStreet(world,Geo,{words}),...musanze(world,Geo,{words}),...kimironko(world,Geo,{words}),...zone(world,Geo,{words}),...lakeside(world,Geo,{words})];golfCourse(world,Geo);out.push(...zariaCourt(world,Geo));arenaRoad(world,Geo,{words});
  for(const[name,X0,Z0,rad]of r.real.land||[]){if(!['Amahoro Stadium','BK Arena','Petit Stade'].includes(name))continue;const x=X0+(r.dx||0),z=Z0+(r.dz||0),N=72,pt=(i,k)=>{const j=((i%N)+N)%N,a=j/N*Math.PI*2;return[Math.cos(a)*rad[j]*k,Math.sin(a)*rad[j]*k]},g=new T.Group();let y=-1e9,lo=1e9;for(let i=0;i<N;i+=6){const p=pt(i,1),h=r.ground(x+p[0],z+p[1]);y=Math.max(y,h);lo=Math.min(lo,h)}y=lerp(lo,y,.6);
    const round=name!=='Petit Stade',len=[0];for(let i=0;i<N;i++){const a=pt(i,1),b=pt(i+1,1);len.push(len[i]+Math.hypot(a[0]-b[0],a[1]-b[1]))}const per=len[N];
    // a band round the building from one ring to the next; rings are [size, height]
    const band=(G,A,B,c,uv=8,vh=1,f=null)=>{const n=Math.round(per/uv);for(let i=0;i<N;i++){const a=pt(i+1,A[0]),b=pt(i,A[0]),p=pt(i+1,B[0]),q=pt(i,B[0]),e=f?f(i+1):0,h=f?f(i):0;const P=[[a[0],A[1],a[1]],[b[0],A[1],b[1]],[q[0],B[1]+h,q[1]],[p[0],B[1]+e,p[1]]],U=[-len[i+1]/per*n,0,-len[i]/per*n,vh];
      if(!round||B[1]-A[1]<.5){G.quad(...P,U,c);continue}
      // round walls: the light runs on smoothly from one piece to the next
      const nr=j=>{const s=pt(j-1,1),t=pt(j+1,1),l=Math.hypot(t[0]-s[0],t[1]-s[1]),v=(A[0]-B[0])*rad[((j%N)+N)%N]/(B[1]-A[1]),L=Math.hypot(1,v);return[(t[1]-s[1])/l/L,v/L,-(t[0]-s[0])/l/L]},m=nr(i+1),w=nr(i),k=G.k;G.v(...P[0],...m,U[0],0,c);G.v(...P[1],...w,U[2],0,c);G.v(...P[2],...w,U[2],vh,c);G.v(...P[3],...m,U[0],vh,c);G.i.push(k,k+1,k+2,k,k+2,k+3)}};
    const skin=new Geo(1,1),flat=new Geo(0,1),W1=[1,1,1];let map,H,sign=null;const skins=[];
    if(name==='Amahoro Stadium'){H=29;// brown panels, cut into diamonds inside diamonds; along the top edge the holes are wider and the light shines through
      const cut=(u,v)=>{const x=fr(u*3.5)-.5,y=fr(v*3.5)-.5;return fr((Math.abs(x)+Math.abs(y))*3)<.58||Math.abs(x)>.485||Math.abs(y)>.485};map=lattice(1024,512,cut,['#9a8574','#b29d8a','#75645a','#38302b','#26201d']);
      const rim=lattice(1024,128,(u,v)=>{const x=fr(u*3)-.5,y=fr(v*2)-.5;return fr((Math.abs(x)+Math.abs(y))*3)<.42||v<.05},['#6f5c4e','#86705f','#4b3d34','#cfe0de','#b7cbc9']),base=tx2(1024,256,x=>{x.fillStyle='#2a2521';x.fillRect(0,0,1024,256);for(let i=0;i<16;i++){x.fillStyle=i%4===1?'#7b8a8c':'#3b3631';x.fillRect(i*64+6,96,52,150)}x.fillStyle='#fff0d2';for(let i=0;i<8;i++)x.fillRect(i*128+10,70,92,8)});
      skins.push([rim,.6,G=>band(G,[.9715,H-5.2],[1.003,H],W1,14,1),.62],[base,.7,G=>band(G,[.842,-1.5],[.842,5],W1,16,1),.6]);
      band(flat,[.84,-6],[.84,5],lin('#2a2622'));for(let i=0;i<N;i+=2){const p=pt(i,.9);flat.box(p[0],-6,p[1],.9,11.5,.9,i/N*6.283,lin('#a89c8c'))}band(flat,[.84,5],[.905,5],lin('#6d6459'));
      band(skin,[.905,4.6],[1,H],W1,14,1);const cream=lin('#d8bfa4'),cr2=lin('#e6d5c0'),sc=i=>i%2?1.1:0;band(flat,[1,H],[1.004,H+1.2],cream,8,1,sc);band(flat,[1.004,H+1.2],[.93,H+4.5],cr2);band(flat,[.93,H+4.5],[.62,H+6.5],cream);band(flat,[.62,H+6.5],[.6,H+4],lin('#5b524a'));
      for(let i=0;i<N;i+=2){const p=pt(i,1),q=pt(i,.62);flat.box((p[0]+q[0])/2,H+5.1,(p[1]+q[1])/2,Math.hypot(p[0]-q[0],p[1]-q[1])*.86,.5,.7,Math.atan2(p[1]-q[1],p[0]-q[0]),cr2)}
      const k=y=>lerp(.905,1,(y-4)/(H-4))+.004;sign={s:'AMAHORO STADIUM',at:[9,24,34,48,63],n:8,y:H*.5,h:6,k:[k(H*.5),k(H*.5+6)],fg:'#f4f1ea'}}
    else if(name==='BK Arena'){ // round columns under a cream canopy, a ring of tall blue-green glass, and the bronze screen on top (Arnan's photo of the front)
      H=20.6;const cream=lin('#d3bd9b'),cr2=lin('#bba481'),dk=lin('#2c2824'),rim=lin('#6a5b50'),FR=41.4,BACK=5;map=lattice(2048,512,arenaCut,['#93806f','#ab9784','#6d5e52','#2b3034','#17191c']);
      const doors=tx2(1024,256,x=>{x.fillStyle='#d5ba90';x.fillRect(0,0,1024,256);const g=x.createLinearGradient(0,30,0,256);g.addColorStop(0,'#5d7d86');g.addColorStop(.5,'#2c444c');g.addColorStop(1,'#1c2a2f');x.fillStyle=g;x.fillRect(60,30,560,226);x.fillStyle='#26231f';for(let i=0;i<=10;i++)x.fillRect(58+i*56,30,5,226);x.fillRect(58,112,565,6);x.fillStyle='#b99f78';for(let i=0;i<10;i+=2)x.fillRect(66+i*56,118,4,138);x.fillStyle='#b89c72';x.fillRect(628,0,26,256);for(const X of[720,880]){x.fillStyle='#8f7752';x.fillRect(X-6,104,84,94);x.fillStyle='#25323a';x.fillRect(X,110,72,82)}});
      // two rows of panes: the clouds slide over them, each pane a little different
      const ringLit=tx2(1024,256,x=>{x.fillStyle='#0a0705';x.fillRect(0,0,1024,256);for(let i=0;i<10;i++)for(let j=0;j<2;j++){const v=hash(i*3+j,77);if(v<.12)continue;const g=x.createLinearGradient(0,j?152:0,0,j?256:148);g.addColorStop(0,`hsl(41 ${70+v*20}% ${46+v*22}%)`);g.addColorStop(1,`hsl(36 70% ${26+v*14}%)`);x.fillStyle=g;x.fillRect(i*102.4+5,j?154:0,94,j?102:146)}});
      const glass=tx2(1024,256,x=>{const g=x.createLinearGradient(0,0,0,256);g.addColorStop(0,'#5f8794');g.addColorStop(.45,'#8fb6bb');g.addColorStop(1,'#44707f');x.fillStyle=g;x.fillRect(0,0,1024,256);for(let k=0;k<46;k++){const X=hash(k,61)*1024,Y=40+hash(k,62)*110,w=50+hash(k,63)*120,h=8+hash(k,64)*22;for(const o of[0,1024,-1024]){x.fillStyle=`rgba(226,234,230,${.10+.12*hash(k,65)})`;x.beginPath();x.ellipse(X+o,Y,w,h,0,0,7);x.fill()}}for(let i=0;i<10;i++)for(let j=0;j<2;j++){const v=hash(i*3+j,71);x.fillStyle=v<.5?`rgba(12,40,56,${.34-v*.6})`:`rgba(214,236,232,${(v-.5)*.3})`;x.fillRect(i*102.4,j?150:0,102.4,j?106:150)}x.fillStyle='#22343c';for(let i=0;i<10;i++)x.fillRect(i*102.4,0,3.5,256);x.fillRect(0,148,1024,3)});
      band(flat,[1.03,-6],[1.03,.12],lin('#b7aa97'));band(flat,[1.03,.12],[.8,.12],lin('#b9ac9a'));skins.push([doors,.45,(G)=>band(G,[.86,.1],[.86,5.6],W1,22,1),.35],[glass,.1,(G)=>band(G,[.9,6.9],[.905,13.9],W1,25,1),.8,ringLit]);
      for(let i=0;i<N;i++){const p=pt2(pt,i+.4,.985);if(i%2===0||Math.abs(i-FR)<8)tube(flat,p[0],-3,p[1],.42,.42,8.7,cream,8)}band(flat,[.86,5.6],[1.01,5.6],cr2);band(flat,[1.01,5.6],[1.01,6.9],cream);band(flat,[1.01,6.9],[.9,6.9],cr2);
      const rail=lin('#a9b2b6');for(const q of[7.88,7.55,7.22])band(flat,[1.0,q],[1.0,q+.05],rail);for(let i=0;i<N*2;i++){const p=pt2(pt,i/2,1);flat.box(p[0],6.9,p[1],.07,1,.07,0,rail)}
      band(flat,[.9,13.9],[.965,13.2],dk);band(skin,[.965,13.2],[.975,H],W1,30,1);band(flat,[.975,H],[.985,H+.9],rim);band(flat,[.985,H+.9],[.94,H+.9],rim);let p=[.94,H+.9];for(const k of[.8,.55,.28,.001]){const q=[k,H+.9+1.5*(1-k*k/.89)];band(flat,p,q,lin('#b9b6ae'));p=q}
      // the big screen over the main entrance. What it shows changes all the time, so here it shows the name of the game
      const led=tx2(1024,280,x=>{x.fillStyle='#10131a';x.fillRect(0,0,1024,280);x.save();x.beginPath();x.rect(0,0,1024,280);x.clip();for(const s of[-1,1])for(let k=0;k<7;k++){x.strokeStyle=['#1f8fd0','#f2c511','#1c9a4c'][k%3];x.lineWidth=11;const X=512+s*(330+k*28);x.beginPath();for(let j=0;j<=8;j++)x.lineTo(X+s*(j%2?26:0),j*35);x.stroke()}x.restore();x.fillStyle='#f4f1ea';x.textAlign='center';x.textBaseline='middle';x.font='800 150px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';x.fillText('ISIGANWA',512,120,560);x.font='600 46px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';x.fillStyle='#f2c511';x.fillText('KIGALI, RWANDA',512,214,420);for(let k=0;k<280;k+=4){x.fillStyle='rgba(0,0,0,.16)';x.fillRect(0,k,1024,1.4)}});
      skins.push([led,.4,G=>{const w=2.6,n=10;for(let j=0;j<n;j++){const a=FR+w-2*w*j/n,b=FR+w-2*w*(j+1)/n,A=pt2(pt,a,.985),B=pt2(pt,b,.985),t=pt2(pt,a,.992),u=pt2(pt,b,.992);G.quad([A[0],13.35,A[1]],[B[0],13.35,B[1]],[u[0],H-.1,u[1]],[t[0],H-.1,t[1]],[j/n,0,(j+1)/n,1],W1)}for(const s of[-1,1]){const A=pt2(pt,FR+w*s,.985),C=pt2(pt,FR+w*s,.95),q=[[A[0],13.35,A[1]],[C[0],13.35,C[1]],[C[0],H-.1,C[1]],[A[0],H-.1,A[1]]];flat.quad(...(s<0?q:[q[1],q[0],q[3],q[2]]),null,dk)}},.9]);
      // the grey fence and the lamps on the square in front, and a low bed of yellow-green grass
      const gy=p=>r.ground(x+p[0],z+p[1])-y+.1,gr=lin('#9ba0a0');for(let i=FR-9;i<FR+9;i+=.5){if(Math.abs(i-FR)<.6)continue;const a=pt2(pt,i,1.2),b=pt2(pt,i+.5,1.2);fence(flat,[a[0],gy(a),a[1]],[b[0],gy(b),b[1]],2.4,gr,.24,.13)}
      for(let i=FR-8;i<=FR+8;i+=2.6){const a=pt2(pt,i,1.27),h=gy(a);tube(flat,a[0],h-.2,a[1],.07,.06,6.2,gr,6);tube(flat,a[0],h+5.95,a[1],.12,.5,.22,gr,10);tube(flat,a[0],h+6.17,a[1],.5,.05,.12,gr,10)}
      for(let i=FR-3.4;i<FR+1.6;i+=.13){const a=pt2(pt,i,1.25+.012*hash(i*100|0,3)),h=gy(a);flat.box(a[0],h-.1,a[1],1.05,.5+.3*hash(i*100|0,5),.7,Math.atan2(pt2(pt,i+.2,1.25)[1]-a[1],pt2(pt,i+.2,1.25)[0]-a[0]),[.24+.1*hash(i*100|0,7),.3,.05])}
      sign={s:'BK ARENA',at:[FR,FR+BACK-41.4],n:5,y:6.4,h:3,k:[1.024,1.024],fg:'#ffffff'}}
    else{ // Petit Stade: three rows of square concrete panels over a low ground floor set back behind pillars
      H=14.4;const be=lin('#dcc49b'),b2=lin('#baa47e');map=lattice(1024,1024,petitCut,['#dfc79d','#efdcb8','#b8a27c','#5f5039','#403524']);
      const low=tx2(1024,256,x=>{x.fillStyle='#b29c76';x.fillRect(0,0,1024,256);x.fillStyle='#97835f';x.fillRect(0,0,1024,40);x.fillStyle='#22282a';x.fillRect(120,60,230,196);x.fillStyle='#8f9a9c';for(let i=0;i<=4;i++)x.fillRect(118+i*58,60,5,196);x.fillStyle='#2a3338';x.fillRect(560,120,170,44);x.fillStyle='#b02a26';x.fillRect(880,190,26,34)});
      skins.push([low,.8,G=>band(G,[.92,-1.5],[.92,3.7],W1,20,1),0]);for(let i=0;i<N;i+=2){const p=pt(i,.975);flat.box(p[0],-4,p[1],.8,7.8,.8,i/N*6.283,be)}band(flat,[.92,3.7],[1,3.7],b2);band(skin,[1,3.6],[1,H],W1,7.2,1.5);band(flat,[1,H],[1.01,H+.5],be);band(flat,[1.01,H+.5],[.001,H+1.6],b2);
      sign={s:'PETIT STADE',at:[0,17,36,53],n:4,y:H-1.9,h:1.3,k:[1.012,1.012],fg:'#dcd3c4'}}
    const b=flat.mesh(world.mProp,3);b.receiveShadow=true;const wall=relief(new T.MeshStandardMaterial({map,vertexColors:true,roughness:.7}));g.add(skin.mesh(name==='Amahoro Stadium'?stadiumLight(wall,out):world.city.bounce(wall),3),b);
    for(const[t,ro,f,glow,night]of skins){const G=new Geo(1,1);f(G);const m=new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:ro,metalness:ro<.2?.35:0});if(glow){m.userData.glow=glow;m.emissive.set(0xffd9a0);m.emissiveMap=night||t;m.emissiveIntensity=0;out.push(m)}g.add(G.mesh(m,1))}
    if(sign){const S=new Geo(1,0),n=sign.n;for(const c of sign.at)for(let j=0;j<n*2;j++){const i=c-n/2+j/2,e=(q,u)=>pt2(pt,q,sign.k[u]),A=e(i+.5,0),B=e(i,0),C=e(i,1),D=e(i+.5,1),y0=sign.y,y1=y0+sign.h;S.quad([A[0],y0,A[1]],[B[0],y0,B[1]],[C[0],y1,C[1]],[D[0],y1,D[1]],[1-(j+1)/n/2,0,1-j/n/2,1])}const wm=new T.MeshStandardMaterial({map:words(sign.s,sign.fg),transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.35,roughness:.5});wm.emissiveMap=wm.map;g.add(S.mesh(wm,0))}
    // the light paving round the arena and the small stadium
    if(name!=='Amahoro Stadium'){const A=new Geo(0,1),K=name==='BK Arena'?[.86,1,1.08,1.16,1.24,1.32]:[.92,1,1.12,1.24],Y=p=>r.ground(x+p[0],z+p[1])-y+.1,q=(p)=>[p[0],Y(p),p[1]];for(let j=0;j+1<K.length;j++)for(let i=0;i<N;i++)A.quad(q(pt(i,K[j])),q(pt(i+1,K[j])),q(pt(i+1,K[j+1])),q(pt(i,K[j+1])),null,lin(j===2?'#a0978a':'#b9ac99'));const o=A.mesh(world.mPaint,2);o.receiveShadow=true;g.add(o)}
    g.position.set(x,y,z);g.children.forEach(o=>{o.updateMatrix()});world.root.add(g)}
  return out}
const pt2=(pt,i,k)=>{const f=Math.floor(i),t=i-f,a=pt(f,k),b=pt(f+1,k);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]};
