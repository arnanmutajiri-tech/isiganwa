// Builds the world round the car while you drive: hills, road, kerbs, buildings, trees, lamps.
import * as T from '../vendor/three.js';
import {clamp,lerp,smooth,hash} from './route.js';
import {buildPlace,placeSize,lightPlaces} from './places.js';
import {facades as FA,plants as PL} from '../assets/pictures.js';
// how each road is dressed: which trees, painted walls, kerbs, flags
export const LOOKS={
  avenue:{trees:[['palm',.72],['avocado',.9],['cypress',1]],kerb:['#0d0d0d','#d9d8d2'],paint:['#efe9dd','#e9e2cf','#d9d5c8','#cfd6d6'],flags:1,row:'palm'},
  garden:{trees:[['avocado',.42],['cypress',.74],['palm',.86],['banana',1]],kerb:['#d9d8d2','#d9d8d2'],paint:['#f1ede2','#d9cbb0','#b9c4b0','#c9a98a'],hedge:1},
  street:{trees:[['palm',.2],['avocado',.55],['banana',.9],['cypress',1]],kerb:['#0d0d0d','#e8b21c'],paint:['#f2b321','#1f9a9a','#d8432f','#2f6fc0','#e46a9a','#3fa35a','#f0e6cf'],bold:1,bunting:1},
  country:{trees:[['palm',.3],['avocado',.72],['banana',.9],['cypress',1]],kerb:['#0d0d0d','#d9d8d2'],paint:null}};
// the building at each start and finish: width, height, depth in metres
const PLACES={'Zaria Court':['L1',44,15,18],'Kigali Airport':['L2',84,13,24],'Nyarutarama':['L3',29,14.2,16],'ULK, Gisozi':['L4',56,19,16],'Nyamirambo':['L5',22,10.7,13],'Kigali':['L6',35,58,26],'Musanze':['L7',30,14.4,15],'Gisenyi':['L8',40,14.5,16]};
const CELL=192,col=new T.Color();
const lin=h=>{col.set(h);return[col.r,col.g,col.b]};
class Geo{ // collects triangles for one mesh
  constructor(uv=1,c=1){this.p=[];this.n=[];this.u=[];this.c=[];this.i=[];this.k=0;this.hu=uv;this.hc=c}
  v(x,y,z,nx,ny,nz,u=0,v=0,c){this.p.push(x,y,z);this.n.push(nx,ny,nz);if(this.hu)this.u.push(u,v);if(this.hc){c=c||W1;this.c.push(c[0],c[1],c[2])}return this.k++}
  quad(a,b,c,d,uv,col,n){ // corners a b c d, anticlockwise seen from outside
    if(!n){const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2];let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx,l=Math.hypot(x,y,z)||1;n=[x/l,y/l,z/l]}
    uv=uv||U0;const k=this.k;this.v(...a,...n,uv[0],uv[1],col);this.v(...b,...n,uv[2],uv[1],col);this.v(...c,...n,uv[2],uv[3],col);this.v(...d,...n,uv[0],uv[3],col);this.i.push(k,k+1,k+2,k,k+2,k+3)}
  box(cx,y0,cz,w,h,d,r,c,top=1){const co=Math.cos(r),s=Math.sin(r),P=(x,z,y)=>[cx+x*co-z*s,y,cz+x*s+z*co],a=w/2,b=d/2,y1=y0+h;const A=(x,z)=>[P(x,z,y0),P(x,z,y1)];const q=[A(-a,b),A(a,b),A(a,-b),A(-a,-b)];for(let i=0;i<4;i++){const m=q[i],n=q[(i+1)%4];this.quad(m[0],n[0],n[1],m[1],null,c)}if(top)this.quad(q[0][1],q[1][1],q[2][1],q[3][1],null,c)}
  mesh(mat,o){if(!this.k)return null;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(this.p),3));g.setAttribute('normal',new T.BufferAttribute(new Float32Array(this.n),3));if(this.hu)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(this.u),2));if(this.hc)g.setAttribute('color',new T.BufferAttribute(new Float32Array(this.c),3));g.setIndex(this.k>65535?new T.BufferAttribute(new Uint32Array(this.i),1):new T.BufferAttribute(new Uint16Array(this.i),1));const m=new T.Mesh(g,mat);m.castShadow=!!(o&1);m.receiveShadow=!!(o&2);m.matrixAutoUpdate=false;return m}
}
const W1=[1,1,1],U0=[.985,.02,.99,.025];
const PAINT=['#f0c65a','#e9e2cf','#d8b48a','#c9d6cf','#efe9dd','#b9664a','#7fa8b8','#d9c7a0','#a7b88a'].map(lin),ROOF=['#a4583f','#8d8f8e','#b8b4a9','#7d3f33','#5a6f63','#c0714d','#9aa3a8'].map(lin);
const BLACK=lin('#0d0d0d'),WHITE=lin('#d9d8d2'),STEEL=lin('#8b9195'),WOOD=lin('#5a4632'),RED=lin('#b3202a'),CONC=lin('#8d8a82'),SOIL=lin('#7a4a32'),FLAG=['#1f8fd0','#f2c511','#1c7a3c'].map(lin),HEDGE=['#24401c','#2b4a20','#203a1a'].map(lin);

// how each picture is folded into a building: e = height of the walls, ridge = where the roof top starts and ends, side = strip used on the sides
const FRONT={L3:{e:1,top:.9,in:.045,side:[.24,.6],roof:'#b9ab93'},L5:{e:.8,ridge:[.46,.54],in:.09,side:[.09,.34],roof:'#8a6a5c'},L6:{e:1,top:.92,in:.055,side:[.06,.94],roof:'#8b949a',glass:1},L7:{e:.885,ridge:[.29,.71],in:.065,side:[.07,.2],roof:'#5b4238'},L8:{e:.64,ridge:[.3,.72],in:.03,side:[.15,.45],roof:'#7e4433'}};
export class World{
  constructor(scene,route,tex,q,info={}){this.eyes=[];this.tex=tex;this.names=info.names||['',''];this.L=LOOKS[info.look]||LOOKS.country;this.kerb=this.L.kerb.map(lin);this.paint=this.L.paint?this.L.paint.map(lin):PAINT;this.scene=scene;this.r=route;this.q=q;this.root=new T.Group();scene.add(this.root);this.chunks=new Map();this.cells=new Map();this.jobs=[];this.mats(tex);this.makeFar();this.night=0;
    const X=(lo)=>(lo-29.7)*111320*Math.cos(1.75*Math.PI/180)-route.ox,Z=la=>-(la+1.72)*110574-route.oz;
    if(route.length>20000||route.far.x<-52000){const w=this.water=new T.Mesh(new T.PlaneGeometry(X(29.33)-X(28.9),Z(-2.1)-Z(-1.67)),new T.MeshStandardMaterial({color:0x1d3f4d,roughness:.08,metalness:.1,envMapIntensity:1.2}));w.rotation.x=-Math.PI/2;w.position.set((X(29.33)+X(28.9))/2,1462.9,(Z(-2.1)+Z(-1.67))/2);this.root.add(w)}
    this.gate(route.startI,1);if(!route.loop){this.gate(route.endI,0);this.landmark(route.endI,this.names[1],1)}this.landmark(route.startI,this.names[0],0)}
  mats(t){
    const std=o=>new T.MeshStandardMaterial(o);this.wet={value:0};
    const road=this.mRoad=std({map:t.road,normalMap:t.roadN,normalScale:new T.Vector2(.55,.55),roughness:.92});
    road.onBeforeCompile=s=>{s.uniforms.uWet=this.wet;s.uniforms.uHw={value:this.r.hw};s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 vR;').replace('#include <uv_vertex>','#include <uv_vertex>\nvR=vec2(uv.x*6.,uv.y*6.);');
      s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec2 vR;uniform float uWet,uHw;float wPud;float h2(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`)
      .replace('#include <map_fragment>',`#include <map_fragment>
{float x=vR.x,y=vR.y,aa=fwidth(x)*.7+.004;float big=ns(vec2(x*.35,y*.05))*.5+ns(vec2(x*.9,y*.35))*.5;diffuseColor.rgb*=.78+.42*big;
float tr=exp(-pow((abs(abs(x)-uHw*.5)-.78)/.30,2.));diffuseColor.rgb*=1.-.16*tr;
float edge=smoothstep(.07+aa,.07,abs(abs(x)-(uHw-.28)));float dash=smoothstep(.065+aa,.065,abs(x))*step(fract(y/9.),.42);float wear=.55+.45*smoothstep(.25,.6,ns(vec2(x*7.,y*3.)));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.73,.69),max(edge,dash)*wear*.85);
float soil=smoothstep(uHw-.5,uHw+.05,abs(x)+ns(vec2(x*2.,y*.8))*.35);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.35,1.02,.78),soil*.6);
wPud=uWet*smoothstep(.46,.66,ns(vec2(x*.32+3.,y*.13))*.86+tr*.08);diffuseColor.rgb*=1.-uWet*.42-wPud*.15;}`)
      .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.34,uWet),.03,wPud);')
      .replace('#include <normal_fragment_maps>','vec3 n0=normal;\n#include <normal_fragment_maps>\nnormal=normalize(mix(normal,n0,wPud*.95));')};
    const ter=this.mTer=std({map:t.grass,roughness:.96,vertexColors:true});
    ter.onBeforeCompile=s=>{s.uniforms.tF={value:t.fields};s.uniforms.tD={value:t.dirt};s.uniforms.uWet=this.wet;s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D tF,tD;uniform float uWet;')
      .replace('#include <map_fragment>',`vec2 U=vMapUv;vec3 g=texture2D(map,U*32.).rgb*.55+texture2D(map,U*7.).rgb*.45,f=texture2D(tF,U*2.).rgb,d=texture2D(tD,U*40.).rgb*.6+texture2D(tD,U*9.).rgb*.4;
float dw=smoothstep(.25,.75,vColor.r+(d.g-.35)*.9);vec3 c0=mix(mix(g,f*1.02,vColor.g),d*.92,dw);c0*=.72+.56*vColor.b;diffuseColor.rgb*=c0*(1.-uWet*.3);`).replace('#include <color_fragment>','')};
    this.mFar=new T.MeshLambertMaterial({vertexColors:true});this.mFar.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <project_vertex>','float dd=distance((modelMatrix*vec4(transformed,1.)).xz,cameraPosition.xz);transformed.y-=90.*(1.-smoothstep(500.,1500.,dd))+6.;\n#include <project_vertex>')};
    this.mSide=std({map:t.paving,roughness:.9});this.mSoil=std({map:t.dirt,roughness:.97});this.mProp=std({vertexColors:true,roughness:.75});this.mWall=std({map:t.facades,vertexColors:true,roughness:.86});this.mRoof=std({map:t.roof,vertexColors:true,roughness:.62,metalness:.15});
    this.mStreet=std({map:t.road,color:0xb0aaa2,roughness:.95,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});this.mTrack=std({map:t.dirt,roughness:.97,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
    this.mTree=std({map:t.plants,color:0x8d977f,envMapIntensity:.6,alphaTest:.42,side:T.DoubleSide,roughness:.85,vertexColors:true});this.mTree.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal=normalize(vNormal);').replace('#include <alphatest_fragment>','diffuseColor.a*=1.+max(0.,length(fwidth(vMapUv))*180.-.6)*.5;\n#include <alphatest_fragment>')};
    this.mWire=new T.LineBasicMaterial({color:0x15171a,transparent:true,opacity:.7});
    this.mLamp=new T.MeshBasicMaterial({color:0x777777});
    const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.35,'rgba(255,196,120,.42)');g.addColorStop(1,'rgba(255,180,90,0)');x.fillStyle=g;x.fillRect(0,0,64,64);const gt=new T.CanvasTexture(c);gt.colorSpace=T.SRGBColorSpace;
    this.mPool=new T.MeshBasicMaterial({map:gt,transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,opacity:0,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,toneMapped:true});
  }
  setNight(n,wet){this.night=n;lightPlaces(n);for(const m of this.picM||[])m.emissiveIntensity=n*.1;this.wet.value=wet;this.mPool.opacity=n*.6;this.mPool.visible=n>0;this.mLamp.color.setRGB(...(n?[9,6.4,3.4]:[.5,.5,.5]))}
  makeFar(){const f=this.r.far,g=new T.BufferGeometry(),n=f.nx*f.nz,p=new Float32Array(n*3),c=new Float32Array(n*3),H=this.r.farH;for(let j=0,k=0;j<f.nz;j++)for(let i=0;i<f.nx;i++,k++){const h=H[k]/5;p[3*k]=f.x+i*f.st-this.r.ox;p[3*k+1]=h;p[3*k+2]=f.z+j*f.st-this.r.oz;const v=.75+.5*hash(i,j),hi=smooth(2500,3600,h),q=this.r.city?.6:.35;c[3*k]=lerp(lerp(.10,.17,q*hash(j,i)),.09,hi)*v;c[3*k+1]=lerp(.15,.085,hi)*v;c[3*k+2]=lerp(.055,.06,hi)*v}
    const ix=[];for(let j=0;j<f.nz-1;j++)for(let i=0;i<f.nx-1;i++){const a=j*f.nx+i;ix.push(a,a+f.nx,a+1,a+1,a+f.nx,a+f.nx+1)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,this.mFar);m.frustumCulled=false;this.root.add(m)}
  gate(i,start){const r=this.r,G=new Geo(0,1),x=r.x[i],z=r.z[i],a=Math.atan2(r.tz[i],r.tx[i]),w=r.hw+1.55,y=r.y[i];const at=(l)=>[x-r.tz[i]*l,z+r.tx[i]*l];
    for(const s of[-1,1]){const[px,pz]=at(s*w);G.box(px,y-.6,pz,.34,7.2,.34,a,lin('#101114'));G.box(px,y-.1,pz,.7,.5,.7,a,WHITE)}G.box(x,y+5.2,z,.3,.14,2*w,a,lin('#101114'));G.box(x,y+6.5,z,.3,.14,2*w,a,lin('#101114'));this.root.add(G.mesh(this.mProp,3));
    const c=document.createElement('canvas');c.width=1024;c.height=128;const k=c.getContext('2d');k.fillStyle=start?'#f2b705':'#f4f2ec';k.fillRect(0,0,1024,128);for(let j=0;j<32;j++){k.fillStyle=j%2?'#111':'#fff';k.fillRect(j*32,0,32,12);k.fillRect(j*32,116,32,12)}k.fillStyle='#111';k.textAlign='center';k.textBaseline='middle';const [n0,n1]=this.names,txt=r.loop?`${n0}   START AND FINISH`:start?`START   ${n0}`:`FINISH   ${n1}`;k.font='800 84px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';k.fillText(txt.toUpperCase(),512,68,980);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;
    const m=new T.MeshStandardMaterial({map:t,roughness:.6});for(const s of[1,-1]){const b=new T.Mesh(new T.PlaneGeometry(2*w-.3,1.2),m);b.position.set(x-s*r.tx[i]*.17,y+5.92,z-s*r.tz[i]*.17);b.rotation.y=Math.atan2(-s*r.tx[i],-s*r.tz[i]);this.root.add(b)}
    // flags on the way in, and boards that count down the last metres
    if(!start||r.loop){const F=new Geo(0,1),cs=['#f2b705','#1f9d57','#1f6fd6','#f4f2ec'].map(lin);for(let j=1;j<=9;j++)for(const s of[-1,1]){const q=r.w(i-j*2),[fx,fz]=[r.x[q]-r.tz[q]*s*(r.hw+1.75),r.z[q]+r.tx[q]*s*(r.hw+1.75)],fy=r.y[q],fa=Math.atan2(r.tz[q],r.tx[q]),c=cs[(j+(s>0?1:0))%4];F.box(fx,fy,fz,.07,5.4,.07,fa,STEEL);const ux=r.tx[q],uz=r.tz[q],a=[fx,fy+2.6,fz],b=[fx-ux*.95,fy+2.75,fz-uz*.95],d=[fx-ux*.95,fy+5.1,fz-uz*.95],e=[fx,fy+5.3,fz];F.quad(a,b,d,e,null,c);F.quad(b,a,e,d,null,c)}this.root.add(F.mesh(this.mProp,1));
      for(const m of[500,200,100]){const q=r.w(i-Math.round(m/r.step));if(!r.loop&&i-m/r.step<r.startI+20)continue;const b=document.createElement('canvas');b.width=256;b.height=160;const y=b.getContext('2d');y.fillStyle='#f2b705';y.fillRect(0,0,256,160);y.fillStyle='#111';y.fillRect(0,0,256,14);y.fillRect(0,146,256,14);y.textAlign='center';y.textBaseline='middle';y.font='800 112px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';y.fillText(m+' m',128,86,236);const bt=new T.CanvasTexture(b);bt.colorSpace=T.SRGBColorSpace;bt.anisotropy=8;const bm=new T.MeshStandardMaterial({map:bt,roughness:.6,emissive:0xffffff,emissiveMap:bt,emissiveIntensity:.25});for(const s of[-1,1]){const l=s*(r.hw+1.75),X=r.x[q]-r.tz[q]*l,Z=r.z[q]+r.tx[q]*l,o=new T.Mesh(new T.PlaneGeometry(1.9,1.2),bm);o.position.set(X,r.y[q]+2.3,Z);o.rotation.y=Math.atan2(-r.tx[q],-r.tz[q]);this.root.add(o);const P=new Geo(0,1);P.box(X+r.tx[q]*.06,r.y[q]-.3,Z+r.tz[q]*.06,.1,2.9,.1,a,STEEL);this.root.add(P.mesh(this.mProp,1))}}}
    // chequered line on the road
    const cc=document.createElement('canvas');cc.width=256;cc.height=32;const q=cc.getContext('2d');for(let a=0;a<16;a++)for(let b=0;b<2;b++){q.fillStyle=(a+b)%2?'#17181a':'#dddbd4';q.fillRect(a*16,b*16,16,16)}const l=new T.Mesh(new T.PlaneGeometry(r.hw*2-.7,1.3),new T.MeshStandardMaterial({map:new T.CanvasTexture(cc),roughness:.8,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));l.geometry.rotateX(-Math.PI/2);l.rotation.y=Math.atan2(-r.tx[i],-r.tz[i]);l.rotation.order='YXZ';l.rotation.x=Math.atan((r.y[r.w(i+1)]-r.y[r.w(i-1)])/(2*r.step));l.position.set(x,y+.02,z);l.receiveShadow=true;this.root.add(l)}

  // the building you drive to: beside the road just past the line, its name on the roof
  // a finish building made from its picture: the front is the picture, the roof part leans back, the sides repeat a strip of it
  picture(key,pic,W,H,D,p,flip,P,rot,x,y,z){const f=FRONT[key],a=W/2,b=D/2,e=f.e*H,G=new Geo(1,1),in0=a-W*f.in,q=(A,B,C2,E,uv,g=G,c=W1)=>g.quad(...(flip?[B,A,E,C2]:[A,B,C2,E]),flip?[uv[2],uv[1],uv[0],uv[3]]:uv,c),lean=f.ridge?b:.02;
    q(p(-a,b,0),p(a,b,0),p(a,b,e),p(-a,b,e),[0,0,1,f.e]);if(f.e<1)q(p(-a,b,e),p(a,b,e),p(a,b-lean,H),p(-a,b-lean,H),[0,f.e,1,1]);
    const top=f.ridge?e:H*f.top,[u0,u1]=f.side,n=Math.max(1,Math.round(D/(W*(u1-u0))));for(const s of[-1,1])for(let j=0;j<n;j++){const v0=b-.3-(D-.3)*j/n,v1=b-.3-(D-.3)*(j+1)/n,A=p(s*in0,s>0?v0:v1,0),B=p(s*in0,s>0?v1:v0,0),up=v=>[v[0],v[1]+top,v[2]];q(A,B,up(B),up(A),[u0,0,u1,top/H])}
    q(p(in0,-b,0),p(-in0,-b,0),p(-in0,-b,top),p(in0,-b,top),[f.in,0,1-f.in,top/H]);const F=new Geo(0,1),c=lin(f.roof),Q=(...v)=>{F.quad(...v,null,c);F.quad(v[1],v[0],v[3],v[2],null,c)};
    if(f.ridge){const l=(f.ridge[0]-.5)*W,r=(f.ridge[1]-.5)*W,o=.5;Q(p(-a,b,e-.05),p(l,0,H-.15),p(l,0,H-.15),p(-a,-b-o,e-.05));Q(p(a,-b-o,e-.05),p(r,0,H-.15),p(r,0,H-.15),p(a,b,e-.05));Q(p(a,-b-o,e),p(-a,-b-o,e),p(l,0,H-.1),p(r,0,H-.1));Q(p(-a,b,e-.12),p(a,b,e-.12),p(a,-b,e-.12),p(-a,-b,e-.12))}else Q(p(-in0,b-.3,top),p(in0,b-.3,top),p(in0,-b,top),p(-in0,-b,top));
    const m=new T.MeshStandardMaterial({map:pic,vertexColors:true,alphaTest:.5,roughness:f.glass?.35:.8,emissive:0xffffff,emissiveMap:pic,emissiveIntensity:(this.night||0)*.1});this.picM=this.picM||[];this.picM.push(m);pic.anisotropy=8;this.root.add(G.mesh(m,3),F.mesh(this.mProp,3))}
  landmark(i,name,end){const D=PLACES[name],r=this.r;if(!D)return;const own=placeSize(name),key=D[0],[W,H,Dp]=own||D.slice(1),off=Math.round((W*.5+(end?6:-4))/r.step)*(end?1:1);let best=null;
    for(const s of[1,-1])for(const j of[off,off+6,off-5,off+12]){const k=r.w(i+j),tx=r.tx[k],tz=r.tz[k];let l=r.hw+8,ok=0;for(let t=0;t<14&&!ok;t++,l+=3){ok=1;for(let a=-50;a<=50&&ok;a+=2){const q=r.w(k+a),dx=r.x[q]-(r.x[k]-tz*s*(l+Dp/2)),dz=r.z[q]-(r.z[k]+tx*s*(l+Dp/2)),u=Math.abs(dx*tx+dz*tz),v=Math.abs(-dx*tz+dz*tx);if(u<W/2+r.hw+5&&v<Dp/2+r.hw+5)ok=0}}if(!ok)continue;const x=r.x[k]-tz*s*(l+Dp/2),z=r.z[k]+tx*s*(l+Dp/2),g=r.dem(x,z)-r.y[k],cost=l+Math.abs(g)*1.5+Math.abs(j-off)*1.2+(s<0?3:0);if(!best||cost<best.cost)best={k,s,l,x,z,tx,tz,cost}}
    if(!best)return;const{k,s,x,z,tx,tz,l}=best,rot=Math.atan2(tz,tx),y=r.y[k]-.05,R=Math.hypot(W,Dp)/2+2;
    for(let c=0;c<r.nch;c++)r.bld[c]=r.bld[c].filter(b=>Math.hypot(b.x-x,b.z-z)>R+Math.max(b.a,b.b)*.5);r.bld[k/r.CH|0].push({x,z,a:W,b:Dp,r:rot,lm:1,k});
    if(own){const g=buildPlace(name,Geo,this.tex,this.night||0);g.position.set(x,y,z);g.rotation.y=Math.atan2(tz*s,-tx*s);g.updateMatrixWorld(true);this.root.add(g);const P=new Geo(0,1);P.box(x,y-7,z,W+4,7.12,Dp+6,rot,CONC);this.root.add(P.mesh(this.mProp,2));(this.place=this.place||[]).push({name,k,x,z,l,g});return}
    const G=new Geo(1,1),P=new Geo(0,1),f=FA[H>14?'office':W>40?'flats':'office'],pic=this.tex[key],ux=tx,uz=tz,nx=tz*s,nz=-tx*s,p=(a,b,h)=>[x+ux*a+nx*b,y+h,z+uz*a+nz*b],flip=s>0;
    const wall=(A,B,h0,h1,uv,G1,c)=>G1.quad(...(flip?[p(...B,h0),p(...A,h0),p(...A,h1),p(...B,h1)]:[p(...A,h0),p(...B,h0),p(...B,h1),p(...A,h1)]),uv,c);
    const a=W/2,b=Dp/2,tile=(A,B)=>{const L=Math.hypot(B[0]-A[0],B[1]-A[1]),nU=Math.max(1,Math.round(L/f.w)),nV=Math.max(1,Math.round(H/f.h)),pu=Math.min(1,L/nU/f.w);for(let i=0;i<nU;i++)for(let j=0;j<nV;j++){const A1=[lerp(A[0],B[0],i/nU),lerp(A[1],B[1],i/nU)],B1=[lerp(A[0],B[0],(i+1)/nU),lerp(A[1],B[1],(i+1)/nU)];wall(A1,B1,H*j/nV,H*(j+1)/nV,[f.u0,f.v0,lerp(f.u0,f.u1,pu),f.v1],G,W1)}};
    if(pic){this.picture(key,pic,W,H,Dp,p,flip,P,rot,x,y,z);P.box(x,y-7,z,W+5,7.12,Dp+7,rot,CONC);this.root.add(P.mesh(this.mProp,2))}
    else{tile([-a,b],[a,b]);tile([a,b],[a,-b]);tile([a,-b],[-a,-b]);tile([-a,-b],[-a,b]);
    P.box(x,y+H,z,W+.6,.5,Dp+.6,rot,CONC);P.box(x,y-7,z,W+5,7.12,Dp+5,rot,CONC);P.box(x+nx*(b+2),y+4.2,z+nz*(b+2),W*.5,.25,4,rot,STEEL);for(const q of[-.23,.23])P.box(x+ux*W*q+nx*(b+3.6),y,z+uz*W*q+nz*(b+3.6),.25,4.2,.25,rot,STEEL);this.root.add(G.mesh(this.mWall,3),P.mesh(this.mProp,3))}
    // name on the roof, turned a little towards the road you arrive on
    const cv=document.createElement('canvas');cv.width=1024;cv.height=160;const q=cv.getContext('2d');q.font='800 150px "Saira Extra Condensed","Arial Narrow",Arial,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillStyle='#fff';q.fillText(name.toUpperCase(),512,88,1000);const t=new T.CanvasTexture(cv);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;const sw=Math.min(W*.95,24),sh=sw*160/1024,m=new T.MeshBasicMaterial({map:t,transparent:true,side:T.DoubleSide,color:0xffffff}),o=new T.Mesh(new T.PlaneGeometry(sw,sh),m);const e=end?.45:-.2,fx=nx*Math.cos(e)-ux*Math.sin(e),fz=nz*Math.cos(e)-uz*Math.sin(e);o.position.set(...p(-W*.12,FRONT[key]&&FRONT[key].ridge?0:b-1.5,H+(FRONT[key]?-.2:.7)+sh/2));o.rotation.y=Math.atan2(fx,fz);this.root.add(o);this.place=this.place||[];this.place.push({name,k,x,z,l,g:{position:{x,y,z},rotation:{y:Math.atan2(nx,nz)}}})}

  // ---- what to show round the car
  // e is the driver to look after: 0, or 1 for the second player on a split screen
  update(x,z,i,max=1,e=0){
    const R=this.q.view,cx=Math.floor(x/CELL),cz=Math.floor(z/CELL),rc=Math.ceil(R/CELL),key=cx*65536+cz,ci=i/this.r.CH|0,E=this.eyes[e]=this.eyes[e]||{jobs:[]};E.x=x;E.z=z;
    if(key!==E.lk||ci!==E.lc){E.lk=key;E.lc=ci;E.jobs=[];
      for(let a=-rc;a<=rc;a++)for(let b=-rc;b<=rc;b++){const d=Math.hypot((cx+a+.5)*CELL-x,(cz+b+.5)*CELL-z);if(d>R+CELL*.7)continue;const k=(cx+a)*65536+cz+b;if(!this.cells.has(k))E.jobs.push([d,0,cx+a,cz+b,k])}
      const n=this.r.nch,far=Math.ceil(R/(this.r.CH*this.r.step));for(let a=-Math.ceil(far*.5);a<=far;a++){let c=ci+a;if(this.r.loop)c=((c%n)+n)%n;if(c<0||c>=n||this.chunks.has(c))continue;E.jobs.push([Math.abs(a)*this.r.CH*this.r.step*(a<0?1.5:.9),1,c])}
      E.jobs.sort((a,b)=>a[0]-b[0]);
      for(const[k,m]of this.cells)if(this.eyes.every(o=>Math.hypot(m.cx-o.x,m.cz-o.z)>R*1.35+CELL)){this.root.remove(m);m.geometry.dispose();this.cells.delete(k)}
      for(const[c,g]of this.chunks)if(this.eyes.every(o=>{let d=c-o.lc;if(this.r.loop){if(d>n/2)d-=n;if(d<-n/2)d+=n}return d>far*1.3+1||d<-far*.75-1})){this.root.remove(g);g.traverse(o=>o.geometry&&o.geometry.dispose());this.chunks.delete(c)}}
    let n=0;while(n<max&&E.jobs.length){const j=E.jobs.shift();if(j[1]?this.chunks.has(j[2]):this.cells.has(j[4]))continue;if(j[1])this.chunk(j[2]);else this.cell(j[2],j[3],j[4]);n++}return E.jobs.length}
  // look at everything again, for example after the graphics setting changed
  again(){for(const e of this.eyes)e.lk=null}
  cell(cx,cz,key){
    const r=this.r,x0=cx*CELL,z0=cz*CELL,mid=r.nearest(x0+CELL/2,z0+CELL/2,6),near=mid&&mid.d<190,n=near?this.q.grid:6,s=CELL/n,w=n+3,P=[],N=[],U=[],C=[],H=new Float32Array(w*w),Q=[];
    for(let j=0;j<w;j++)for(let i=0;i<w;i++){const x=x0+(i-1)*s,z=z0+(j-1)*s,q=near?r.nearest(x,z,2):null;Q.push(q);H[j*w+i]=q?r.ground(x,z,q):r.dem(x,z)}
    const m=n+1,town=mid?r.town[mid.i/r.CH|0]:.3;
    for(let j=0;j<m;j++)for(let i=0;i<m;i++){const k=(j+1)*w+i+1,h=H[k],x=i*s,z=j*s,q=Q[k];P.push(x,h,z);const nx=H[k-1]-H[k+1],nz=H[k-w]-H[k+w],l=Math.hypot(nx,2*s,nz);N.push(nx/l,2*s/l,nz/l);U.push(x/CELL,-z/CELL);
      const wx=x0+x+r.ox,wz=z0+z+r.oz,n1=vn(wx/90,wz/90),n2=vn(wx/23+9,wz/23);let d=0;if(q)d=1-smooth(r.hw+2,r.hw+(r.city?13:7),q.d+n2*5);d=Math.max(d,town*smooth(.5,.8,n2)*.75);const sl=1-N[N.length-2];C.push(clamp(d+(sl>.12&&n2>.6?.4:0),0,1),(1-town)*smooth(.34,.5,n1)*smooth(.35,.2,sl),n1*.6+n2*.4)}
    const ix=[];for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*m+i;ix.push(a,a+m,a+1,a+1,a+m,a+m+1)}
    const sk=(a,b)=>{const k=P.length/3;for(const v of[a,b]){P.push(P[3*v],P[3*v+1]-14,P[3*v+2]);N.push(N[3*v],N[3*v+1],N[3*v+2]);U.push(U[2*v],U[2*v+1]);C.push(C[3*v],C[3*v+1],C[3*v+2])}ix.push(a,k,b,b,k,k+1)};
    for(let i=0;i<n;i++){sk(i+1,i);sk(n*m+i,n*m+i+1);sk(i*m,(i+1)*m);sk((i+1)*m+n,i*m+n)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);const o=new T.Mesh(g,this.mTer);o.position.set(x0,0,z0);o.updateMatrix();o.matrixAutoUpdate=false;o.receiveShadow=true;o.cx=x0+CELL/2;o.cz=z0+CELL/2;this.root.add(o);this.cells.set(key,o)}
  chunk(c){
    const r=this.r,CH=r.CH,i0=c*CH,i1=Math.min(i0+CH,r.loop?r.n:r.n-1),hw=r.hw,town=r.town[c],city=town>.45,grp=new T.Group(),ox=r.x[i0],oz=r.z[i0],oy=r.y[i0],o={},hs=k=>hash(c*977+k,this.r.n&255);
    const put=(m)=>{if(m){m.position.set(ox,oy,oz);m.updateMatrix();grp.add(m)}};
    // road surface, 2 m steps
    const road=new Geo(1,0),side=new Geo(1,0),prop=new Geo(0,1),lamp=new Geo(0,0),pool=new Geo(1,0),lat=[-hw-.1,-hw*.5,0,hw*.5,hw+.1],n=(i1-i0)*2,rows=[];
    for(let j=0;j<=n;j++){const i=i0+j/2,a=r.w(Math.floor(i)),b=r.w(a+1),t=i-Math.floor(i),x=lerp(r.x[a],r.x[b],t),z=lerp(r.z[a],r.z[b],t);r.on(x,z,a,o);rows.push([x,o.y,z,o.tx,o.tz,o.g,i*r.step])}
    const V=(q,l,dy)=>[q[0]-q[4]*l-ox,q[1]+dy-oy,q[2]+q[3]*l-oz];
    rows.forEach((q,j)=>{const nl=Math.hypot(1,q[5]),nx=-q[3]*q[5]/nl,ny=1/nl,nz=-q[4]*q[5]/nl;for(const l of lat){const p=V(q,l,0);road.v(p[0],p[1],p[2],nx,ny,nz,l/6,q[6]/6)}
      if(j<n){const k=j*5;for(let m=0;m<4;m++){const a=k+m;road.i.push(a,a+1,a+5,a+1,a+6,a+5)}}});
    const strip=(G,A,B,ya,yb,uv,colr)=>{for(let j=0;j<n;j++){const q=rows[j],p=rows[j+1],s=A<B?1:-1;const u=[0,q[6]/uv,Math.abs(B-A)/uv,p[6]/uv];const a=V(q,A,ya),b=V(q,B,yb),c1=V(p,B,yb),d=V(p,A,ya);const cc=colr?colr(j):undefined;s>0?G.quad(a,b,c1,d,u,cc):G.quad(b,a,d,c1,[u[2],u[1],u[0],u[3]],cc)}};
    for(const s of[-1,1]){if(city){const KB=j=>this.kerb[j%2?0:1];strip(prop,s*hw,s*(hw+.02),0,.14,1,KB);strip(prop,s*(hw+.02),s*(hw+.24),.14,.14,1,KB);strip(side,s*(hw+.24),s*(hw+2.1),.13,.13,1.6);strip(side,s*(hw+2.1),s*(hw+2.2),.13,-.6,1.6)}
      else{strip(side,s*(hw+.1),s*(hw+1.7),-.02,-.07,3);strip(side,s*(hw+1.7),s*(hw+3.4),-.07,-.75,3)}}
    // side of the road: lamps, poles, rails, walls
    const wall=new Geo(1,1),roof=new Geo(1,1),tree=new Geo(1,1),wires=[];const B=[];for(let k=-1;k<=1;k++)for(const b of r.bld[r.loop?((c+k)%r.nch+r.nch)%r.nch:c+k]||[])B.push(b);
    const free=(x,z,m)=>{for(const b of B){const R=Math.max(b.a,b.b)*.62+m;if((b.x-x)**2+(b.z-z)**2<R*R)return false}return true};
    const at=(i,l)=>{i=r.w(i);return[r.x[i]-r.tz[i]*l-ox,r.y[i]-oy,r.z[i]+r.tx[i]*l-oz,Math.atan2(r.tz[i],r.tx[i])]};
    const L0=this.L;for(let i=i0;i<i1;i++){
      if(L0.flags&&i%8===2)for(const s of[-1,1]){const[x,y,z,a]=at(i,s*(hw+2.0)),c=FLAG[(i>>3)%3],ux=Math.cos(a),uz=Math.sin(a);prop.box(x,y,z,.07,6.2,.07,a,STEEL);const A=[x,y+3.4,z],B1=[x+ux*.9,y+3.4,z+uz*.9],D=[x+ux*.9,y+6,z+uz*.9],E=[x,y+6,z];prop.quad(A,B1,D,E,null,c);prop.quad(B1,A,E,D,null,c)}
      if(L0.bunting&&i%14===5&&i+1<i1){const p=at(i,-(hw+1.6)),q=at(i+1,hw+1.6),n=16;for(let k=0;k<n;k++){const t=k/n,t1=(k+.8)/n,h=t=>6.3-4*.42*4*t*(1-t)*.6,P1=[lerp(p[0],q[0],t),lerp(p[1],q[1],t)+h(t),lerp(p[2],q[2],t)],P2=[lerp(p[0],q[0],t1),lerp(p[1],q[1],t1)+h(t1),lerp(p[2],q[2],t1)],M=[(P1[0]+P2[0])/2,(P1[1]+P2[1])/2-.62,(P1[2]+P2[2])/2],c=this.paint[(k+i)%6];prop.quad(P1,M,M,P2,null,c);prop.quad(P2,M,M,P1,null,c)}for(const e of[p,q])prop.box(e[0],e[1],e[2],.09,6.4,.09,e[3],WOOD)}
      if(L0.row&&i%6===3)for(const s of[-1,1]){const l=s*(hw+4.1),[x,y,z]=at(i,l);if(!r.open[r.w(i)*2+(s>0?1:0)]&&free(x+ox,z+oz,1.2))this.plant(tree,L0.row,x,y,z,.72+.2*hash(i,s),i)}
      if(L0.hedge&&i+1<i1)for(const s of[-1,1]){const[x,y,z,a]=at(i,s*(hw+2.62)),[x1,y1,z1]=at(i+1,s*(hw+2.62));if(!r.open[r.w(i)*2+(s>0?1:0)]&&hash(i>>4,s+c*5)<.8)prop.box((x+x1)/2,(y+y1)/2-.2,(z+z1)/2,Math.hypot(x1-x,z1-z)+.06,.95+.1*hash(i,s),.62,Math.atan2(z1-z,x1-x),HEDGE[hash(i,s+3)*3|0])}
      if(city&&i%9===4){const s=(i/9|0)%2?1:-1,[x,y,z,a]=at(i,s*(hw+.55)),[lx,,lz]=at(i,s*(hw-1.3)),[mx,,mz]=at(i,s*(hw-.35));prop.box(x,y,z,.13,8.2,.13,a,STEEL,0);prop.box(mx,y+8.1,mz,.09,.09,2.1,a,STEEL);lamp.box(lx,y+8.02,lz,.3,.08,.62,a,W1);{const j0=(i-i0)*2;for(let k=-8;k<8;k++){const q=rows[j0+k],p=rows[j0+k+1];if(!q||!p)continue;for(let m=-2;m<2;m++){const la=v=>s*(hw-1.3)+v*4.6,ls=[la(m),la(m+1)],dy=v=>Math.abs(v)>hw?.17:.03,u0=.5+m/4,v0=.5+k/16;pool.quad(V(q,ls[0],dy(ls[0])),V(q,ls[1],dy(ls[1])),V(p,ls[1],dy(ls[1])),V(p,ls[0],dy(ls[0])),[u0,v0,u0+.25,v0+.0625])}}}pool.quad([lx-.55,y+7.5,lz],[lx+.55,y+7.5,lz],[lx+.55,y+8.6,lz],[lx-.55,y+8.6,lz],[0,0,1,1])}
      if(i%12===0){const s=hash(r.n,7)>.5?1:-1,l=s*(hw+(city?2.4:4.2)),[x,y,z,a]=at(i,l);if(!r.open[r.w(i)*2+(s>0?1:0)]){prop.box(x,y-.8,z,.2,9.6,.2,a,WOOD,0);prop.box(x,y+8.1,z,.12,.12,1.7,a,WOOD)}
        const[x2,y2,z2,a2]=at(i+12,l);if(r.loop||i+12<r.n)for(const w of[-.75,0,.75]){const wx=(X,Y,A)=>[X-Math.sin(A)*w,Y+Math.cos(A)*w];const[p,q]=wx(x,z,a),[u,v]=wx(x2,z2,a2);let px=p,py=y+8.25,pz=q;for(let k=1;k<=5;k++){const t=k/5,sx=lerp(p,u,t),sy=lerp(y,y2,t)+8.25-3.2*t*(1-t),sz=lerp(q,v,t);wires.push(px,py,pz,sx,sy,sz);px=sx;py=sy;pz=sz}}}
      for(const s of[-1,1]){const op=r.open[r.w(i)*2+(s>0?1:0)],[x,y,z,a]=at(i,s*(hw+2.35)),[x1,y1,z1]=at(i+1,s*(hw+2.35));
        if(op&&city){const L=Math.hypot(x1-x,z1-z),mx=(x+x1)/2,mz=(z+z1)/2,aa=Math.atan2(z1-z,x1-x);for(let k=0;k<4;k++){const t=(k+.5)/4;prop.box(lerp(x,x1,t),lerp(y,y1,t)+.55,lerp(z,z1,t),L/4,.42,.07,aa,k%2?RED:WHITE)}prop.box(mx,(y+y1)/2,mz,.1,.6,.4,aa,STEEL,0)}
        else if(!city&&!op){const w=r.w(i),drop=r.y[w]-r.ground(r.x[w]-r.tz[w]*s*26,r.z[w]+r.tx[w]*s*26),bend=r.k[w]*s<-1/150;if(drop>4||bend){const aa=Math.atan2(z1-z,x1-x),L=Math.hypot(x1-x,z1-z)+.05,yy=(y+y1)/2;const g=(y1-y);for(const[h,t]of[[.48,.12],[.62,.12]]){const p=[x,y+h,z],q=[x1,y1+h,z1];const nx=-Math.sin(aa)*.05*-s,nz=Math.cos(aa)*.05*-s;prop.quad([p[0]+nx,p[1],p[2]+nz],[q[0]+nx,q[1],q[2]+nz],[q[0]+nx,q[1]+t,q[2]+nz],[p[0]+nx,p[1]+t,p[2]+nz],null,STEEL,[-Math.sin(aa)*-s,0,Math.cos(aa)*-s]);prop.quad([q[0]-nx,q[1],q[2]-nz],[p[0]-nx,p[1],p[2]-nz],[p[0]-nx,p[1]+t,p[2]-nz],[q[0]-nx,q[1]+t,q[2]-nz],null,STEEL)}prop.box(x,y-.3,z,.09,1,.09,a,STEEL)}
          else if(i%5===0)prop.box(x,y-.3,z,.18,.95,.18,a,WHITE)}}
      // garden walls along the pavement where no building stands
      if(city&&i%2===0&&i+2<=i1)for(const s of[-1,1]){const l=s*(hw+3),[x,y,z]=at(i,l),[x1,y1,z1]=at(i+2,l);if(hash(i>>4,s*3+c)<.32)continue;let ok=1;for(let k=0;k<=2;k++)if(r.open[r.w(i+k)*2+(s>0?1:0)])ok=0;if(!ok||!free((x+x1)/2+ox,(z+z1)/2+oz,.4))continue;const f=FA.fence,gate=hash(i,s+9)<.12,W=f.u1-f.u0,ua=gate?f.u0+W*.06:f.u0+W*.60,ub=gate?f.u0+W*.72:f.u1,h=2.1,c1=gate?W1:this.paint[hash(i>>3,s+c)*this.paint.length|0].map(v=>this.L.bold?.12+v*1.15:.55+v*.55);
        const p=[x,y-.1,z],q=[x1,y1-.1,z1],P2=[x1,y1+h,z1],Q2=[x,y+h,z];s<0?wall.quad(p,q,P2,Q2,[ua,f.v0,ub,f.v1],c1):wall.quad(q,p,Q2,P2,[ua,f.v0,ub,f.v1],c1);s>0?wall.quad(p,q,P2,Q2,null,PAINT[1]):wall.quad(q,p,Q2,P2,null,PAINT[1]);prop.box((x+x1)/2,(y+y1)/2+h,(z+z1)/2,Math.hypot(x1-x,z1-z),.1,.3,Math.atan2(z1-z,x1-x),CONC)}
    }
    for(const b of r.bld[c])this.house(b,wall,roof,city,ox,oy,oz);
    // side streets
    for(const st of r.str[c]){const G=new Geo(1,0),p=st.p,w=st.w;let d=0,prev=null;for(let i=0;i+3<p.length;i+=2){const L=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1]),m=Math.max(1,Math.ceil(L/6)),dx=(p[i+2]-p[i])/L,dz=(p[i+3]-p[i+1])/L;for(let k=i?1:0;k<=m;k++){const t=k/m,x=lerp(p[i],p[i+2],t),z=lerp(p[i+1],p[i+3],t),e=[-1,0,1].map(s=>{const X=x-dz*w*s,Z=z+dx*w*s;return G.v(X-ox,r.ground(X,Z)+.16-oy,Z-oz,0,1,0,s*w/5,(d+t*L)/5)});if(prev)for(let q=0;q<2;q++)G.i.push(prev[q],prev[q+1],e[q],prev[q+1],e[q+1],e[q]);prev=e}d+=L}put(G.mesh(st.main?this.mStreet:this.mTrack,2))}
    // trees and plants
    const nT=Math.round((city?34:lerp(120,60,town))*this.q.trees);for(let k=0;k<nT;k++){const i=i0+hs(k*5)*(i1-i0)|0,s=hs(k*5+1)<.5?-1:1,f=hs(k*5+2),l=s*(hw+(city?4.6:5.2)+f*f*(city?70:150)),w=r.w(i),x=r.x[w]-r.tz[w]*l,z=r.z[w]+r.tx[w]*l;const nr=r.nearest(x,z,1);if((nr&&Math.abs(nr.d)<hw+4.2)||!free(x,z,1.6)||r.open[w*2+(s>0?1:0)]&&f<.45)continue;
      const y=r.ground(x,z),g=vn((x+r.ox)/70,(z+r.oz)/70),q=hs(k*5+3);let kind=y>2150?(g>.4?'gum':q<.5?'cypress':'grass'):city?this.L.trees.find(e=>q<=e[1])[0]:g>.56?'gum':g<.36?(q<.75?'banana':'avocado'):q<.4?'avocado':q<.7?'gum':'banana';
      this.plant(tree,kind,x-ox,y-oy,z-oz,.75+.5*hs(k*5+4),hs(k*5)*6.28)}
    const nG=Math.round((city?14:70)*this.q.trees);for(let k=0;k<nG;k++){const i=i0+hash(c,k+900)*(i1-i0)|0,s=hash(c,k+1900)<.5?-1:1,l=s*(hw+(city?3.8:3.1)+hash(c,k+2900)**2*22),w=r.w(i);if(r.open[w*2+(s>0?1:0)])continue;const x=r.x[w]-r.tz[w]*l,z=r.z[w]+r.tx[w]*l;if(!free(x,z,.3))continue;this.plant(tree,'grass',x-ox,r.ground(x,z)-oy-.05,z-oz,.55+.7*hash(k,c),k)}
    put(road.mesh(this.mRoad,2));put(side.mesh(city?this.mSide:this.mSoil,2));put(prop.mesh(this.mProp,3));put(wall.mesh(this.mWall,3));put(roof.mesh(this.mRoof,3));put(tree.mesh(this.mTree,1));const L=lamp.mesh(this.mLamp,0);put(L);const po=pool.mesh(this.mPool,0);if(po){po.renderOrder=1;put(po)}
    if(wires.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(wires,3));const w=new T.LineSegments(g,this.mWire);w.matrixAutoUpdate=false;put(w)}
    this.root.add(grp);this.chunks.set(c,grp)}
  plant(G,k,x,y,z,s,a){let p=PL[k];if(!p){k=k==='palm'?'avocado':'gum';p=PL[k]}const h=p.h*s,w=p.w*s/2,sh=.8+.35*hash(x*10,z*10),c=[sh,sh,sh*.95],n=k==='grass'?2:3;for(let j=0;j<n;j++){const t=a+j*Math.PI/n,dx=Math.cos(t)*w,dz=Math.sin(t)*w;const e=[[x-dx,y-.1,z-dz,p.u0,p.v0],[x+dx,y-.1,z+dz,p.u1,p.v0],[x+dx,y+h,z+dz,p.u1,p.v1],[x-dx,y+h,z-dz,p.u0,p.v1]].map((q,i)=>{const up=i>1?.8:.35,o=(i===0||i===3)?-1:1;const nx=Math.cos(t)*o*.28,nz=Math.sin(t)*o*.28,l=Math.hypot(nx,up,nz);return G.v(q[0],q[1],q[2],nx/l,up/l,nz/l,q[3],q[4],i>1?c:[c[0]*.72,c[1]*.72,c[2]*.72])});G.i.push(e[0],e[1],e[2],e[0],e[2],e[3])}}
  house(b,W,R,city,ox,oy,oz){if(b.lm)return;
    const r=this.r,h1=hash(b.id,1),h2=hash(b.id,2),h3=hash(b.id,3),ar=b.a*b.b,nr=r.nearest(b.x,b.z,2),d=nr?nr.d:99,co=Math.cos(b.r),si=Math.sin(b.r),a=b.a/2,e=b.b/2,front=d-Math.max(a,e)<hwd(r)+13;
    let kind,H;if(city&&ar>420&&Math.min(b.a,b.b)>11){kind=h1<.5?'office':'flats';H=(b.h>5?b.h:(kind==='office'?14:10)+h2*9)}else if(city&&front&&ar>45){kind='shop'+(h1*6|0);H=6.2+h2}else if(city){kind='home'+(h1*6|0);H=2.9+h2*.5;if(ar>160&&h3<.4)H*=2}else if(front&&ar>40&&r.town[b.k/r.CH|0]>.18){kind='village';H=3.5+h2*.5}else{kind=h1<.62?'house':'home'+(h2*6|0);H=2.7+h2*.5}
    const P=(x,z)=>[b.x+x*co-z*si,b.z+x*si+z*co],c4=[P(-a,e),P(a,e),P(a,-e),P(-a,-e)],gs=c4.map(p=>r.ground(p[0],p[1])),base=Math.max(...gs)*.6+Math.min(...gs)*.4+.12,low=Math.min(...gs)-.6,f=FA[kind],V=(p,y)=>[p[0]-ox,y-oy,p[1]-oz];
    const tint=kind==='office'||kind==='flats'?.88+.2*h3:.82+.3*h3,tc=kind==='house'?PAINT[h3*PAINT.length|0].map(v=>.45+v*.7):[tint,tint,tint],pl=[f.c[0]/255,f.c[1]/255,f.c[2]/255].map((v,i)=>v**2.2*tc[i]*1.05);
    // the long sides carry windows and doors; turn them to the road if the short side faces it
    let long=0;if(nr){const vx=r.x[nr.i]-b.x,vz=r.z[nr.i]-b.z,fa=Math.abs(-vx*si+vz*co),fb=Math.abs(vx*co+vz*si);long=fa>=fb?0:1}
    for(let s=0;s<4;s++){const p=c4[s],q=c4[(s+1)%4],L=s%2?b.b:b.a,win=(s%2===long)||kind==='office'||kind==='flats'||L>9;
      if(low<base-.05)W.quad(V(p,low),V(q,low),V(q,base),V(p,base),null,CONC);
      if(win&&L>2.4){const fw=f.w*H/f.h,n=Math.max(1,Math.round(L/fw)),part=Math.min(1,L/fw/ n);for(let k=0;k<n;k++){const t0=k/n,t1=(k+1)/n,A=[lerp(p[0],q[0],t0),lerp(p[1],q[1],t0)],Bp=[lerp(p[0],q[0],t1),lerp(p[1],q[1],t1)],pu=clamp(L/n/fw,.3,1),of=(1-pu)*(hash(b.id+k,s+5)<.5?0:1),u0=lerp(f.u0,f.u1,of),u1=lerp(f.u0,f.u1,of+pu);W.quad(V(A,base),V(Bp,base),V(Bp,base+H),V(A,base+H),[u0,f.v0,u1,f.v1],tc)}}
      else W.quad(V(p,base),V(q,base),V(q,base+H),V(p,base+H),null,pl)}
    const y=base+H,rc=ROOF[h2*ROOF.length|0].map(v=>v*1.5);
    if(H>8.5||kind==='office'||kind==='flats'){W.quad(V(c4[0],y),V(c4[1],y),V(c4[2],y),V(c4[3],y),null,CONC);const g=.35;for(let s=0;s<4;s++){const p=c4[s],q=c4[(s+1)%4];W.quad(V(p,y),V(q,y),V(q,y+g*2),V(p,y+g*2),null,pl);W.quad(V(q,y),V(p,y),V(p,y+g*2),V(q,y+g*2),null,pl)}return}
    // gable roof along the longer side
    const o=.45,lo=b.a>=b.b,A=lo?a+o:e+o,E=lo?e+o:a+o,rise=Math.min(E*.42,2.4),Q=(u,v,yy)=>{const p=lo?P(u,v):P(v,u);return V(p,yy)},uv=[0,0,A*2/2.2,Math.hypot(E,rise)/2.2],y0=y-.06;
    const r1=[Q(-A,E,y0),Q(A,E,y0),Q(A,0,y0+rise),Q(-A,0,y0+rise)],r2=[Q(A,-E,y0),Q(-A,-E,y0),Q(-A,0,y0+rise),Q(A,0,y0+rise)];const rev=q=>[q[1],q[0],q[3],q[2]];R.quad(...(lo?r1:rev(r1)),uv,rc);R.quad(...(lo?r2:rev(r2)),uv,rc);
    for(const s of[-1,1]){const p=Q(s*(A-o),E-o,y),q=Q(s*(A-o),-(E-o),y),t=Q(s*(A-o),0,y0+rise*.98);const cw=(s>0)===lo;const k=W.k,nn=lo?[s*co,0,s*si]:[-s*si,0,s*co];for(const v of cw?[p,q,t]:[q,p,t])W.v(...v,...nn,U0[0],U0[1],pl);W.i.push(k,k+1,k+2)}}
  dispose(){this.scene.remove(this.root);this.root.traverse(o=>o.geometry&&o.geometry.dispose())}
}
const hwd=r=>r.hw;
export function vn(x,z){const i=Math.floor(x),j=Math.floor(z);let u=x-i,v=z-j;u=u*u*(3-2*u);v=v*v*(3-2*v);return(hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v}
