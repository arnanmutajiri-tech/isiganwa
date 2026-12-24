// The real neighbourhood round a road: every building where it stands, with its own shape, height and roof colour, real trees,
// parked cars, shop boards and street names. The numbers come from tools/real.py
import * as T from '../vendor/three.js';
import {clamp,lerp,hash} from './route.js';
const col=new T.Color(),lin=h=>{col.set(h);return[col.r,col.g,col.b]};
const dec=s=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Int16Array(u.buffer)};
const WALL=['#efe7d6','#e8dcc2','#f3f0e8','#dfc9a4','#d8b98f','#e6d3b5','#cfd3cf','#e9cdb0','#c98f66','#b9a58a','#f1e3b8','#d9dfdc','#bcc9c4','#e2b48c','#ece6da','#c9b7a0'].map(lin);
const BOLD=['#e3b85a','#5d88ab','#b5584a','#6f9c7c','#d08a55','#5f9296'].map(lin);
const CONC=lin('#98938a'),TANK=lin('#16181b'),TANK2=lin('#2b5f9e'),STEEL=lin('#8b9195'),DARK=lin('#17191c'),GLASS=lin('#1b2329'),SKIN=['#4a2d1f','#5d3a28','#3a2318'].map(lin),CLOTH=['#e8e6df','#2b4f8c','#a8322d','#d9a52b','#2f7a4c','#222428','#7c4a8f','#c96a34'].map(lin),CARS=['#e9eaea','#c7cbce','#8e9398','#23262a','#f1f1ef','#7a1f24','#24476f','#b9b3a4'].map(lin);
// where things are in kigali-street.webp (tools/street-pics.py): left, bottom, right, top
export const ST={block:[.00073,.37646,.56079,.99854],gate:[.00073,.00928,.37524,.36377],wall:[.38159,.00928,.69263,.36377],moto:[.56714,.43506,.99536,.99658]};
const PLR=lin('#b3202a'),PLW=lin('#e6e4de'),VEST=['#b3202a','#b3202a','#1d6b45','#c5d62f'].map(lin),HELM=['#b3202a','#1c1e22','#1f7a48','#2456a0'].map(lin);
const SHOPS=['ALIMENTATION','SALON DE COIFFURE','PHARMACIE','BOUCHERIE','QUINCAILLERIE','RESTAURANT','COFFEE SHOP','BOULANGERIE','PAPETERIE','STUDIO PHOTO','MOBILE MONEY','LODGE','BAR RESTO','TAILORING','ELECTRONICS','HARDWARE','AMATA','INYAMA','IBITABO','IMYENDA','INKWETO','ISOKO','FRUITS & VEGETABLES','CAR WASH','DRY CLEANER','OPTICIAN','CLINIQUE','SUPERMARKET','BEAUTY SALON','PRINTING'];
const SBG=['#c5282f','#1d5fae','#f2b705','#157a4a','#f4f2ec','#1a1c20','#e0672a','#0f7f8c'];
const FW=[4.6,4.4,4.6,5,4.2,4.6,4.1,4.6,2.6,2.6]; // how wide one wall piece of each row is, in metres
class Walls{
  constructor(){this.p=[];this.n=[];this.u=[];this.c=[];this.s=[];this.i=[];this.k=0}
  // wall from a to b (outside is on the right-hand side going from a to b), y0 to y1
  add(a,b,y0,y1,nu,nv,row,seed,c){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,nx=-dz/l,nz=dx/l,k=this.k;this.p.push(a[0],y0,a[1],b[0],y0,b[1],b[0],y1,b[1],a[0],y1,a[1]);this.u.push(0,0,nu,0,nu,nv,0,nv);for(let j=0;j<4;j++){this.n.push(nx,0,nz);this.c.push(c[0],c[1],c[2]);this.s.push(row,seed)}this.i.push(k,k+1,k+2,k,k+2,k+3);this.k+=4}
  mesh(mat){if(!this.k)return null;const g=new T.BufferGeometry(),A=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));A('position',this.p,3);A('normal',this.n,3);A('cu',this.u,2);A('color',this.c,3);A('cs',this.s,2);g.setIndex(this.i);const m=new T.Mesh(g,mat);m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;return m}
}
export class City{
  constructor(world,Geo){this.w=world;this.Geo=Geo;const r=this.r=world.r,d=r.real,t=world.tex;this.night={value:0};this.soft=[];
    const B=dec(d.b),C=this.CELL=192,put=(m,x,z,v)=>{const k=Math.floor(x/C)*65536+Math.floor(z/C);let a=m.get(k);a?a.push(v):m.set(k,[v])};this.bl=new Map();this.tr=new Map();this.ca=new Map();const dx=r.dx||0,dz=r.dz||0;
    for(let i=0;i<d.nb;i++){const o=i*10,c=B[o+6],x=B[o]/10+dx,z=B[o+1]/10+dz;put(this.bl,x,z,{x,z,a:B[o+2]/10,b:B[o+3]/10,r:B[o+4]/1000,h:B[o+5]/10,c:[(c>>10&31)/31,(c>>5&31)/31,(c&31)/31].map(v=>v**2.2),id:B[o+7]*7+i%7,ar:B[o+8],d:B[o+9]/10})}
    const Q=dec(d.t);for(let i=0;i<d.nt;i++)put(this.tr,Q[3*i]/10+dx,Q[3*i+1]/10+dz,[Q[3*i]/10+dx,Q[3*i+1]/10+dz,Q[3*i+2]/10,i]);
    const P=dec(d.cars);for(let i=0;i<d.nc;i++)put(this.ca,P[3*i]/10+dx,P[3*i+1]/10+dz,[P[3*i]/10+dx,P[3*i+1]/10+dz,P[3*i+2]/1000,i]);
    this.mats(t,d);
    const pm=world.mProp,was=pm.onBeforeCompile;pm.onBeforeCompile=(s,g)=>{was&&was.call(pm,s,g);s.uniforms.cN=this.night;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float cN;').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.76,.5)*.17*max(0.,1.-cN*1.4);')}}
  mats(t,d){
    const m=this.mWall=new T.MeshStandardMaterial({vertexColors:true,roughness:.88});m.onBeforeCompile=s=>{Object.assign(s.uniforms,{cT:{value:t.city},cM:{value:t.cityM},cN:this.night});
      s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 cu,cs;varying vec2 vU,vS;').replace('#include <uv_vertex>','#include <uv_vertex>\nvU=cu;vS=cs;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 vU,vS;uniform sampler2D cT,cM;uniform float cN;vec3 cK;float cH;')
      .replace('#include <map_fragment>',`{vec2 g=floor(vU),f=vU-g;if(abs(vS.x-4.)<.5)g.y=0.;float h=fract(sin(dot(g+floor(vS.y+.5)*vec2(1.37,.71),vec2(12.98,78.23)))*43758.5);cH=fract(h*7.31);vec2 a=dFdx(vU),b=dFdy(vU);
float lod=.5*log2(max(dot(a,a),dot(b,b))*65536.+1e-6),pad=min(.5,.5*exp2(max(lod,0.))/256.);f=clamp(f,pad,1.-pad);vec2 q=vec2((floor(h*4.)+f.x)/4.,1.-(floor(vS.x+.5)+1.-f.y)/10.),k=vec2(.25,.1);
vec3 c=textureGrad(cT,q,a*k,b*k).rgb;cK=textureGrad(cM,q,a*k,b*k).rgb;diffuseColor.rgb=c*mix(vec3(1.),vColor.rgb*1.3,cK.r);diffuseColor.rgb*=1.-cK.g*.35;}`).replace('#include <color_fragment>','')
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.1,cK.g);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.35,cK.g);')
      .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.76,.5)*.17*max(0.,1.-cN*1.4)*(1.-cK.g);totalEmissiveRadiance+=vec3(1.,.72,.38)*cN*cK.b*step(.5,cH)*(.4+cH*.8)*clamp(.16+3.2*dot(diffuseColor.rgb,vec3(.333)),0.,1.)*.75;')};
    this.mPic=new T.MeshStandardMaterial({map:t.street,vertexColors:true,roughness:.85,alphaTest:.5});this.bounce(this.mPic);this.mTile=new T.MeshStandardMaterial({map:t.tiles,vertexColors:true,roughness:.85});
    // one picture with all the words: shop boards, bus stops, street names
    const names=[...d.bus.map(b=>['b',b[2]||'Bus stop']),...d.signs.map(s=>['s',s[2]])],all=this.txt=new Map(),c=document.createElement('canvas');c.width=c.height=2048;const x=c.getContext('2d');let n=0;x.textAlign='center';x.textBaseline='middle';
    const cell=(key,txt,bg,fg,border)=>{if(all.has(key)||n>=88)return;const X=n%4*512,Y=(n/4|0)*93;n++;x.fillStyle=bg;x.fillRect(X,Y,512,93);if(border){x.strokeStyle=border;x.lineWidth=6;x.strokeRect(X+7,Y+7,498,79)}x.fillStyle=fg;x.font='700 58px Saira,Arial,sans-serif';x.fillText(txt,X+256,Y+50,470);all.set(key,[X/2048+.001,1-(Y+92)/2048,(X+511)/2048,1-(Y+1)/2048])};
    // Kigali's name plates: white, a thin black line, the street type small and high
    const plate=(key,s)=>{cell(key,'','#f3f3ef','#16181a');const X=(n-1)%4*512,Y=((n-1)/4|0)*93,k=s.lastIndexOf(' '),a=s.slice(0,k),b=s.slice(k+1).toUpperCase();x.strokeStyle='#16181a';x.lineWidth=5;x.beginPath();x.roundRect(X+9,Y+9,494,75,16);x.stroke();x.fillStyle='#16181a';x.textAlign='left';x.font='600 66px Saira,Arial,sans-serif';const w=x.measureText(a).width;x.font='600 34px Saira,Arial,sans-serif';const w2=x.measureText(b).width,l=X+256-(w+14+w2)/2;x.fillText(b,l+w+14,Y+37);x.font='600 66px Saira,Arial,sans-serif';x.fillText(a,l,Y+50);x.textAlign='center'};
    SHOPS.forEach((s,i)=>{const bg=SBG[i*5%SBG.length];cell('h'+i,s,bg,bg==='#f2b705'||bg==='#f4f2ec'?'#15161a':'#fff')});for(const[k,s]of names)k==='b'?cell('b'+s,s,'#1f4f9c','#fff','#fff'):plate('s'+s,s);
    const st=new T.CanvasTexture(c);st.colorSpace=T.SRGBColorSpace;st.anisotropy=8;this.mSign=new T.MeshStandardMaterial({map:st,roughness:.6,emissive:0xffffff,emissiveMap:st,emissiveIntensity:.06})}
  // sunlight thrown back by the red ground warms the walls that lie in the shade
  bounce(m){m.emissive.set(0xffe2bd);m.emissiveMap=m.map;this.soft.push(m);return m}
  light(n){this.night.value=n;for(const m of this.soft)m.emissiveIntensity=.17*Math.max(0,1-n*1.4);this.mSign.emissiveIntensity=.06+n*.5}
  // everything that stands in one square of ground, placed at (x0,z0)
  fill(o,cx,cz,near){const k=cx*65536+cz,W=new Walls(),R=new this.Geo(1,1),P=new this.Geo(0,1),S=new this.Geo(1,1),Tr=new this.Geo(1,1),Pc=new this.Geo(1,1),Rt=new this.Geo(1,1),x0=cx*this.CELL,z0=cz*this.CELL;
    for(const b of this.bl.get(k)||[])this.house(b,W,R,P,S,x0,z0,Pc,Rt);
    const f=this.w.q.trees;for(const t of this.tr.get(k)||[]){const h=t[2];if(f<.9&&hash(t[3],5)>f+(h>7?.3:0))continue;const y=this.r.ground(t[0],t[1]),q=hash(t[3],3),kind=h>13?(q<.6?'gum':'cypress'):h>8?(q<.25?'gum':q<.35?'palm':'avocado'):h>4.5?(q<.8?'avocado':'banana'):q<.35?'banana':'avocado',H={gum:14,banana:4.2,avocado:8.5,palm:11,cypress:10}[kind];this.w.plant(Tr,kind,t[0]-x0,y,t[1]-z0,clamp(h*1.12/H,.35,1.6),q*6.28)}
    for(const c of this.ca.get(k)||[])this.car(P,c[0]-x0,this.r.ground(c[0],c[1])+.02,c[1]-z0,c[2],CARS[hash(c[3],2)*CARS.length|0],hash(c[3],4));
    for(const m of[W.mesh(this.mWall),R.mesh(this.w.mRoof,3),P.mesh(this.w.mProp,3),S.mesh(this.mSign,0),Pc.mesh(this.mPic,near?3:2),Rt.mesh(this.mTile,near?3:2),Tr.mesh(this.w.mTree,1)])if(m){m.updateMatrix();o.add(m)}}
  car(P,x,y,z,a,c,q){const co=Math.cos(a),si=Math.sin(a),B=(u,h,w,H,l,k)=>P.box(x+u*co,y+h,z+u*si,w,H,l,a,k),van=q<.22,L=van?4.7:4.2;B(0,.28,L,van?.75:.55,1.75,c);B(van?-.25:-.2,van?1.03:.83,van?3.9:2.3,.56,1.56,GLASS);B(van?-.3:-.25,van?1.59:1.39,van?3.7:1.7,.06,1.5,c);for(const u of[-1,1])B(u*L*.31,0,.62,.6,1.8,DARK)}
  house(b,W,R,P,S,ox,oz,Pc,Rt){const r=this.r,h1=hash(b.id,1),h2=hash(b.id,2),h3=hash(b.id,3),h4=hash(b.id,4),co=Math.cos(b.r),si=Math.sin(b.r),a=b.a/2,e=b.b/2,close=b.d<200;
    let fl=clamp(Math.round((b.h-1.1)/3.05),1,14);if(b.ar<45)fl=1;const shop=b.d<34&&(fl>1||h1<.55)&&b.ar>45||b.ar>420&&fl>1,whole=fl>=4&&fl<=7&&b.d<45&&hash(b.id,12)<(shop?.4:.8),office=!whole&&fl>=4&&b.ar>330&&h2<.6,flat=fl>=3||shop&&fl===2&&h3<.65||b.ar>900,F=3.1,H=fl*F+(fl===1?-.15:0);
    const X=(u,v)=>[b.x+u*co-v*si,b.z+u*si+v*co],c4=[X(-a,e),X(a,e),X(a,-e),X(-a,-e)],g=c4.map(p=>r.ground(p[0],p[1])),base=Math.max(...g)*.65+Math.min(...g)*.35+.15,low=Math.min(...g)-.8,L=p=>[p[0]-ox,p[1]-oz];
    const tint=(shop&&h4<.13?BOLD[h1*97%1*BOLD.length|0]:WALL[h1*89%1*WALL.length|0]).map(v=>v*(.86+.2*h3)),up=office?5:whole||fl>=3&&h4<.45?4:h4<.72?6:2,gr=shop?(fl<3?(h2<.36?0:h2<.54?1:h2<.78?8:9):h2<.42?0:h2<.72?1:h2<.86?8:9):fl>1?(h2<.5?3:6):b.ar<30?7:h2<.62?3:h2<.85?6:2;
    // which side looks at the road
    let face=-1;if(b.d<45){const q=r.nearest(b.x,b.z,3);if(q){let m=-1;[[0,1],[1,0],[0,-1],[-1,0]].forEach(([u,v],i)=>{const nx=u*co-v*si,nz=u*si+v*co,d=nx*(r.x[q.i]-b.x)+nz*(r.z[q.i]-b.z);if(d>m){m=d;face=i}})}}
    for(let s=0;s<4;s++){const p=L(c4[s]),q=L(c4[(s+1)%4]),len=s%2?b.b:b.a,front=face>=0?s===face||office:s%2===0||office,n=w=>Math.max(1,Math.round(len/w)),sd=b.id*4%4096+s;
      // some blocks of flats wear the whole picture on the side that looks at the road
      if(s===face&&whole){const m=Math.max(1,Math.round(len/(H*1.7))),k=len/m/(H*1.7);if(k>.62&&k<1.5){if(low<base)P.quad([p[0],low,p[1]],[q[0],low,q[1]],[q[0],base,q[1]],[p[0],base,p[1]],null,CONC);const t2=tint.map(v=>.55+v*.5);for(let j=0;j<m;j++){const A=[lerp(p[0],q[0],j/m),lerp(p[1],q[1],j/m)],D=[lerp(p[0],q[0],(j+1)/m),lerp(p[1],q[1],(j+1)/m)];Pc.quad([A[0],base,A[1]],[D[0],base,D[1]],[D[0],base+H,D[1]],[A[0],base+H,A[1]],ST.block,t2)}continue}}
      if(low<base-.1)P.quad([p[0],low,p[1]],[q[0],low,q[1]],[q[0],base,q[1]],[p[0],base,p[1]],null,CONC);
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
  head(P,x,y,z,c,r=.115){this.tube(P,x,y,z,r*.55,r,r*.9,c);this.tube(P,x,y+r*.9,z,r,r*.92,r*.75,c);this.tube(P,x,y+r*1.65,z,r*.92,.01,r*.6,c)}
  person(P,x,y,z,a,q,ride=0){const c=CLOTH[q*31%1*CLOTH.length|0],l=CLOTH[q*53%1*CLOTH.length|0].map(v=>v*.35),s=SKIN[q*7%1*SKIN.length|0],k=.94+.12*(q*17%1),co=Math.cos(a),si=Math.sin(a),t=(q*91%1)*.24,skirt=q*13%1<.4,at=(u,v)=>[x+u*co-v*si,z+u*si+v*co],T=(u,v,h,r0,r1,H,c,du=0,dv=0)=>{const p=at(u,v),e=at(u+du,v+dv);this.tube(P,p[0],y+h*k,p[1],r0,r1,H*k,c,e[0]-p[0],e[1]-p[1])};
    if(ride){const RV=VEST[q*61%1*4|0],RH=HELM[q*83%1*4|0];for(const v of[-1,1]){T(.05,v*.16,.12,.07,.09,.42,l,-.1,-v*.03);T(.0,v*.24,.72,.055,.06,.36,RV,-.1,-v*.02);T(.36,v*.26,.62,.04,.05,.12,s,-.34,-v*.02)}T(-.06,0,.48,.16,.21,.58,RV,-.02);const p=at(-.08,0);this.head(P,p[0],y+1.08*k,p[1],RH,.155);return}
    if(skirt)T(0,0,.42,.2,.13,.5,l);for(const v of[-1,1]){T(v*t,v*.08,0,.05,.075,.86,skirt?s:l,-v*t,0);T(v*t*-.8,v*.25,.78,.035,.05,.6,q*5%1<.5?s:c,v*t*.8,-v*.05)}T(0,0,.84,.135,.19,.56,c);this.tube(P,x,y+1.4*k,z,.19,.05,.08*k,c);this.head(P,x,y+1.46*k,z,s)}
  wheel(P,x,y,z,a,r,w,c){const co=Math.cos(a),si=Math.sin(a),n=10,p=(t,v)=>[x+Math.cos(t)*r*co-v*si,y+Math.sin(t)*r,z+Math.cos(t)*r*si+v*co];for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283;P.quad(p(s,w),p(s,-w),p(t,-w),p(t,w),null,c);for(const v of[w,-w]){const m=[x-v*si,y,z+v*co];v>0?P.quad(m,p(s,v),p(t,v),m,null,c,[-si,0,co]):P.quad(m,p(t,v),p(s,v),m,null,c,[si,0,-co])}}}
  moto(P,Pc,x,y,z,a,q){const co=Math.cos(a),si=Math.sin(a),l=1.02,h=1.34,k=[1,.93+.07*q,.93+.07*q];for(const s of[1,-1]){const n=[-si*s,0,co*s],A=[x-co*l*s,y,z-si*l*s],B=[x+co*l*s,y,z+si*l*s],u=s>0?[ST.moto[2],ST.moto[1],ST.moto[0],ST.moto[3]]:ST.moto;Pc.quad(A,B,[B[0],y+h,B[2]],[A[0],y+h,A[2]],u,k,n)}if(q<.6)this.person(P,x-.2*co,y+.36,z-.2*si,a,q,1)}
  bollard(P,x,y,z){for(let k=0;k<4;k++)this.tube(P,x,y+k*.24,z,.075,.075,.24,k%2?PLW:PLR);this.tube(P,x,y+.96,z,.075,.01,.03,PLR)}
  // bus stops, crossings and street names along one piece of road
  side(i0,i1,at,prop,sign,paint,pics){const d=this.r.real,hw=this.r.hw,BL=lin('#1f4f9c');
    const board=(x,y,z,a,w,h,uv)=>{const ux=Math.cos(a)*w/2,uz=Math.sin(a)*w/2;for(const s of[1,-1]){const p=[x-ux*s-uz*0,y,z-uz*s],q=[x+ux*s,y,z+uz*s],n=.03*s,nx=-Math.sin(a)*n,nz=Math.cos(a)*n;sign.quad([p[0]+nx,y,p[2]+nz],[q[0]+nx,y,q[2]+nz],[q[0]+nx,y+h,q[2]+nz],[p[0]+nx,y+h,p[2]+nz],uv,[1,1,1])}};
    for(const[i,s,n]of d.bus){if(i<i0||i>=i1)continue;const[x,y,z,a]=at(i,s*(hw+2.3)),ux=Math.cos(a),uz=Math.sin(a),vx=-uz*s,vz=ux*s;for(const u of[-1.9,1.9])prop.box(x+ux*u+vx*.9,y,z+uz*u+vz*.9,.1,2.5,.1,a,STEEL);prop.box(x+vx*.35,y+2.5,z+vz*.35,4.6,.12,1.9,a,BL);prop.box(x+vx*.98,y+.5,z+vz*.98,3.9,1.7,.05,a,GLASS);prop.box(x+vx*.6,y+.35,z+vz*.6,3.2,.1,.5,a,STEEL);board(x-vx*.62,y+2.62,z-vz*.62,a,3.4,.6,this.txt.get('b'+(n||'Bus stop')))}
    for(const[i,s,n]of d.signs){if(i<i0||i>=i1)continue;const uv=this.txt.get('s'+n);if(!uv)continue;const[x,y,z,a]=at(i-2,s*(hw+.75));this.tube(prop,x,y,z,.045,.045,3.05,STEEL);board(x-Math.sin(a)*s*.86,y+2.6,z+Math.cos(a)*s*.86,a+Math.PI/2,1.6,.3,uv)}
    for(let k=0;k<11;k++){const q=hash(i0+k*7,41),q2=hash(i0+k*13,43),i=i0+q*(i1-i0)|0,s=q2<.5?1:-1,[x,y,z,a]=at(i,s*(hw+.7+q2*97%1*1.2));if(k<8)this.person(prop,x,y+.13,z,a+(q2>.75?Math.PI:0),hash(i,k));else{const m=at(i,s*(hw+1.1));this.moto(prop,pics,m[0],m[1]+.13,m[2],a+(s>0?-1.15:1.15),q2)}}
    for(const i of d.cross){if(i<i0||i>=i1)continue;for(const s of[1,-1])for(const u of[-2,2]){const[x,y,z]=at(i,s*(hw+.5)),b=at(i,0)[3];this.bollard(prop,x+Math.cos(b)*u,y+.12,z+Math.sin(b)*u)}for(let l=-hw+.5;l<hw-.4;l+=1.05){const p=[[-.38,l],[.38,l],[.38,l+.5],[-.38,l+.5]].map(([u,v])=>{const j=i+u,k=Math.floor(j),A=at(k,v),B=at(k+1,v),t=j-k;return[lerp(A[0],B[0],t),lerp(A[1],B[1],t)+.035,lerp(A[2],B[2],t)]});paint.quad(p[3],p[2],p[1],p[0],null,[.72,.71,.67]);paint.quad(p[0],p[1],p[2],p[3],null,[.72,.71,.67])}}}
}
// ---- the big buildings people know, built from their real outline (72 distances from the middle)
const tx2=(W,H,f,rx=1)=>{const c=document.createElement('canvas');c.width=W;c.height=H;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
const words=(s,fg)=>tx2(1024,128,x=>{x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font='600 104px Saira,Arial,sans-serif';x.fillText(s,512,68,1000)});
// cut-out screens, drawn dot by dot: cut(u,v) says how far into a slat (above 0) or a gap (below 0) a point is; the slats get a light edge and throw a shadow
function lattice(W,H,cut,c){const e=document.createElement('canvas');e.width=W;e.height=H;const x=e.getContext('2d'),im=x.createImageData(W,H),P=c.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))),m=new Uint8Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++)m[j*W+i]=cut((i+.5)/H,(j+.5)/H)?1:0;const d=H>>7;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const at=(a,b)=>m[((j+b+H)%H)*W+(i+a+W)%W],on=m[j*W+i],k=on?(!at(-d>>1,-d)?1:!at(d>>1,d)?2:0):at(-d,-2*d)?4:3,q=P[k],o=(j*W+i)*4,g=on?.96+.08*hash(i>>2,j>>2):1;im.data[o]=q[0]*g;im.data[o+1]=q[1]*g;im.data[o+2]=q[2]*g;im.data[o+3]=255}
  x.putImageData(im,0,0);const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t}
const fr=v=>v-Math.floor(v);
// BK Arena: circles, zigzags, diamonds and chevrons side by side, each as wide as the band is high
function arenaCut(u,v){const p=Math.floor(u),x=u-p-.5,y=v-.5;if(v<.025||v>.975||Math.abs(x)>.488)return true;
  if(p%4===0){const r=Math.hypot(x,y),k=Math.floor(r*15),a=fr(Math.atan2(y,x)/6.283*(3+k)+k*.37);return r<.47?fr(r*15)<.56||a<.07:fr((Math.abs(x)+Math.abs(y))*11)<.55}
  if(p%4===2)return fr((Math.abs(x)+Math.abs(y))*11)<.56||Math.abs(x)<.012;
  const z=Math.abs(fr(x*(p%4===1?3:2)+.5)-.5)*(p%4===1?.33:.5);return fr((y+z)*11)<.56}
// Petit Stade: squares in turn with diamonds round the middle and slats running to the middle, two by two
function petitCut(u,v){const a=u*2,b=v*2,p=Math.floor(a)+Math.floor(b),x=fr(a)-.5,y=fr(b)-.5,X=Math.abs(x),Y=Math.abs(y);if(X>.468||Y>.468||X<.012||Y<.012)return true;return p%2?fr((X-Y)*8+.25)<.55:X+Y<.09||fr((X+Y)*8)<.55}
const tube=(P,x,y,z,r0,r1,h,c,n=8)=>{for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283;P.quad([x+Math.cos(t)*r0,y,z+Math.sin(t)*r0],[x+Math.cos(s)*r0,y,z+Math.sin(s)*r0],[x+Math.cos(s)*r1,y+h,z+Math.sin(s)*r1],[x+Math.cos(t)*r1,y+h,z+Math.sin(t)*r1],null,c)}};
export function landmarks(world,Geo){const r=world.r,out=[];
  for(const[name,X0,Z0,rad]of r.real.land||[]){const x=X0+(r.dx||0),z=Z0+(r.dz||0),N=72,pt=(i,k)=>{const j=((i%N)+N)%N,a=j/N*Math.PI*2;return[Math.cos(a)*rad[j]*k,Math.sin(a)*rad[j]*k]},g=new T.Group();let y=-1e9,lo=1e9;for(let i=0;i<N;i+=6){const p=pt(i,1),h=r.ground(x+p[0],z+p[1]);y=Math.max(y,h);lo=Math.min(lo,h)}y=lerp(lo,y,.6);
    const round=name!=='Petit Stade',len=[0];for(let i=0;i<N;i++){const a=pt(i,1),b=pt(i+1,1);len.push(len[i]+Math.hypot(a[0]-b[0],a[1]-b[1]))}const per=len[N];
    // a band round the building from one ring to the next; rings are [size, height]
    const band=(G,A,B,c,uv=8,vh=1,f=null)=>{const n=Math.round(per/uv);for(let i=0;i<N;i++){const a=pt(i+1,A[0]),b=pt(i,A[0]),p=pt(i+1,B[0]),q=pt(i,B[0]),e=f?f(i+1):0,h=f?f(i):0;const P=[[a[0],A[1],a[1]],[b[0],A[1],b[1]],[q[0],B[1]+h,q[1]],[p[0],B[1]+e,p[1]]],U=[-len[i+1]/per*n,0,-len[i]/per*n,vh];
      if(!round||B[1]-A[1]<.5){G.quad(...P,U,c);continue}
      // round walls: the light runs on smoothly from one piece to the next
      const nr=j=>{const s=pt(j-1,1),t=pt(j+1,1),l=Math.hypot(t[0]-s[0],t[1]-s[1]),v=(A[0]-B[0])*rad[((j%N)+N)%N]/(B[1]-A[1]),L=Math.hypot(1,v);return[(t[1]-s[1])/l/L,v/L,-(t[0]-s[0])/l/L]},m=nr(i+1),w=nr(i),k=G.k;G.v(...P[0],...m,U[0],0,c);G.v(...P[1],...w,U[2],0,c);G.v(...P[2],...w,U[2],vh,c);G.v(...P[3],...m,U[0],vh,c);G.i.push(k,k+1,k+2,k,k+2,k+3)}};
    const skin=new Geo(1,1),flat=new Geo(0,1),W1=[1,1,1];let map,H,sign=null;const skins=[];
    if(name==='Amahoro Stadium'){H=29;const lv=x=>{x.fillStyle='#38322c';x.fillRect(0,0,512,512);for(let i=0;i<32;i++)for(let j=0;j<64;j++){const z=Math.abs(((j/16+(i%16)/16*1)%1)-.5)*2,z2=Math.abs(((j/16-(i%16)/16*1)%1+1)%1-.5)*2,w=8+Math.min(z,z2)*8;x.fillStyle=`hsl(31 15% ${60+(i%3)*3}%)`;x.fillRect(i*16+8-w/2,j*8,w,8.5)}};map=tx2(512,512,lv);
      band(flat,[.84,-6],[.84,5],lin('#2a2622'));for(let i=0;i<N;i+=2){const p=pt(i,.9);flat.box(p[0],-6,p[1],.9,11.5,.9,i/N*6.283,lin('#a89c8c'))}band(flat,[.84,5],[.905,5],lin('#6d6459'));
      band(skin,[.905,4.6],[1,H],W1,16,1.7);const cream=lin('#d8bfa4'),cr2=lin('#e6d5c0'),sc=i=>i%2?1.1:0;band(flat,[1,H],[1.004,H+1.2],cream,8,1,sc);band(flat,[1.004,H+1.2],[.93,H+4.5],cr2);band(flat,[.93,H+4.5],[.62,H+6.5],cream);band(flat,[.62,H+6.5],[.6,H+4],lin('#5b524a'));
      for(let i=0;i<N;i+=2){const p=pt(i,1),q=pt(i,.62);flat.box((p[0]+q[0])/2,H+5.1,(p[1]+q[1])/2,Math.hypot(p[0]-q[0],p[1]-q[1])*.86,.5,.7,Math.atan2(p[1]-q[1],p[0]-q[0]),cr2)}
      const k=y=>lerp(.905,1,(y-4)/(H-4))+.004;sign={s:'AMAHORO STADIUM',at:[9,24,34,48,63],n:8,y:H*.5,h:6,k:[k(H*.5),k(H*.5+6)],fg:'#f4f1ea'}}
    else if(name==='BK Arena'){ // round columns under a cream canopy, a ring of blue glass, and the bronze screen on top
      H=20;const cream=lin('#d9bf97'),cr2=lin('#c3a67c'),dk=lin('#2c2824');map=lattice(2048,512,arenaCut,['#b38f70','#cfae8d','#86694f','#34383c','#1e2023']);
      const doors=tx2(1024,256,x=>{x.fillStyle='#d5ba90';x.fillRect(0,0,1024,256);const g=x.createLinearGradient(0,30,0,256);g.addColorStop(0,'#5d7d86');g.addColorStop(.5,'#2c444c');g.addColorStop(1,'#1c2a2f');x.fillStyle=g;x.fillRect(60,30,560,226);x.fillStyle='#26231f';for(let i=0;i<=10;i++)x.fillRect(58+i*56,30,5,226);x.fillRect(58,112,565,6);x.fillStyle='#b99f78';for(let i=0;i<10;i+=2)x.fillRect(66+i*56,118,4,138);x.fillStyle='#b89c72';x.fillRect(628,0,26,256);for(const X of[720,880]){x.fillStyle='#8f7752';x.fillRect(X-6,104,84,94);x.fillStyle='#25323a';x.fillRect(X,110,72,82)}});
      const glass=tx2(1024,256,x=>{for(let i=0;i<16;i++)for(let j=0;j<2;j++){const v=hash(i*3+j,71),g=x.createLinearGradient(0,j*128,0,j*128+128);g.addColorStop(0,`hsl(${200+v*8} ${22+v*14}% ${50+v*20-j*10}%)`);g.addColorStop(1,`hsl(204 26% ${36+v*16-j*8}%)`);x.fillStyle=g;x.fillRect(i*64,j*128,64,128)}x.fillStyle='#1f2a33';for(let i=0;i<16;i++)x.fillRect(i*64,0,3,256);x.fillRect(0,126,1024,4)});
      band(flat,[1.03,-6],[1.03,.12],lin('#b7aa97'));band(flat,[1.03,.12],[.8,.12],lin('#b9ac9a'));skins.push([doors,.45,(G)=>band(G,[.86,.1],[.86,6.2],W1,22,1),.35],[glass,.12,(G)=>band(G,[.9,7.4],[.9,13.4],W1,26,1),.45]);
      for(let i=0;i<N;i+=2){const p=pt(i,.985);tube(flat,p[0],-3,p[1],.55,.55,9.3,cream,10)}band(flat,[.86,6.1],[1.01,6.1],cr2);band(flat,[1.01,6.1],[1.01,7.6],cream);band(flat,[1.01,7.6],[.9,7.6],cr2);
      const rail=lin('#a9b2b6');band(flat,[1.0,8.55],[1.0,8.63],rail);band(flat,[1.0,8.1],[1.0,8.14],rail);for(let i=0;i<N*2;i++){const p=pt2(pt,i/2,1);flat.box(p[0],7.6,p[1],.07,1,.07,0,rail)}
      band(flat,[.9,13.2],[.955,12.6],dk);band(skin,[.955,12.6],[.97,H],W1,30,1);band(flat,[.97,H],[.975,H+.7],lin('#6f5c4d'));band(flat,[.975,H+.7],[.93,H+.7],lin('#6f5c4d'));let p=[.93,H+.7];for(const k of[.8,.55,.28,.001]){const q=[k,H+.7+3.6*(1-k*k/.87)];band(flat,p,q,lin('#c9c8c2'));p=q}
      sign={s:'BK ARENA',at:[20,33,45,57,69],n:5,y:6.7,h:3,k:[1.022,1.022],fg:'#ffffff'}}
    else{ // Petit Stade: three rows of square concrete panels over a low ground floor set back behind pillars
      H=14.4;const be=lin('#dcc49b'),b2=lin('#baa47e');map=lattice(1024,1024,petitCut,['#dfc79d','#efdcb8','#b8a27c','#5f5039','#403524']);
      const low=tx2(1024,256,x=>{x.fillStyle='#b29c76';x.fillRect(0,0,1024,256);x.fillStyle='#97835f';x.fillRect(0,0,1024,40);x.fillStyle='#22282a';x.fillRect(120,60,230,196);x.fillStyle='#8f9a9c';for(let i=0;i<=4;i++)x.fillRect(118+i*58,60,5,196);x.fillStyle='#2a3338';x.fillRect(560,120,170,44);x.fillStyle='#b02a26';x.fillRect(880,190,26,34)});
      skins.push([low,.8,G=>band(G,[.92,-1.5],[.92,3.7],W1,20,1),0]);for(let i=0;i<N;i+=2){const p=pt(i,.975);flat.box(p[0],-4,p[1],.8,7.8,.8,i/N*6.283,be)}band(flat,[.92,3.7],[1,3.7],b2);band(skin,[1,3.6],[1,H],W1,7.2,1.5);band(flat,[1,H],[1.01,H+.5],be);band(flat,[1.01,H+.5],[.001,H+1.6],b2);
      sign={s:'PETIT STADE',at:[0,17,36,53],n:4,y:H-1.9,h:1.3,k:[1.012,1.012],fg:'#dcd3c4'}}
    const b=flat.mesh(world.mProp,3);b.receiveShadow=true;g.add(skin.mesh(world.city.bounce(new T.MeshStandardMaterial({map,vertexColors:true,roughness:.7})),3),b);
    for(const[t,ro,f,glow]of skins){const G=new Geo(1,1);f(G);const m=new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:ro,metalness:ro<.2?.35:0});if(glow){m.userData.glow=glow;m.emissive.set(0xffd9a0);m.emissiveMap=t;m.emissiveIntensity=0;out.push(m)}g.add(G.mesh(m,1))}
    if(sign){const S=new Geo(1,0),n=sign.n;for(const c of sign.at)for(let j=0;j<n*2;j++){const i=c-n/2+j/2,e=(q,u)=>pt2(pt,q,sign.k[u]),A=e(i+.5,0),B=e(i,0),C=e(i,1),D=e(i+.5,1),y0=sign.y,y1=y0+sign.h;S.quad([A[0],y0,A[1]],[B[0],y0,B[1]],[C[0],y1,C[1]],[D[0],y1,D[1]],[1-(j+1)/n/2,0,1-j/n/2,1])}const wm=new T.MeshStandardMaterial({map:words(sign.s,sign.fg),transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.35,roughness:.5});wm.emissiveMap=wm.map;g.add(S.mesh(wm,0))}
    // the light paving round the arena and the small stadium
    if(name!=='Amahoro Stadium'){const A=new Geo(0,1),K=name==='BK Arena'?[.86,1,1.08,1.16,1.24,1.32]:[.92,1,1.12,1.24],Y=p=>r.ground(x+p[0],z+p[1])-y+.1,q=(p)=>[p[0],Y(p),p[1]];for(let j=0;j+1<K.length;j++)for(let i=0;i<N;i++)A.quad(q(pt(i,K[j])),q(pt(i+1,K[j])),q(pt(i+1,K[j+1])),q(pt(i,K[j+1])),null,lin(j===2?'#a0978a':'#b9ac99'));const o=A.mesh(world.mPaint,2);o.receiveShadow=true;g.add(o)}
    g.position.set(x,y,z);g.children.forEach(o=>{o.updateMatrix()});world.root.add(g)}
  return out}
const pt2=(pt,i,k)=>{const f=Math.floor(i),t=i-f,a=pt(f,k),b=pt(f+1,k);return[lerp(a[0],b[0],t),lerp(a[1],b[1],t)]};
