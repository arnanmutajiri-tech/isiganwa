// The Kigali final: real streets round the Convention Centre and through Kimihurura, closed for one night. Between the walls it
// is a racing circuit; behind them stand the houses of the city. One big lap: the Convention Centre and its hotel, Kimihurura,
// Kisimenti, Zaria Court, the stadiums and the arena, and back over KG 8 Avenue. What stands on the roundabouts, the purple
// jacarandas, the stands, flags and the podium are ours.
import * as T from '../vendor/three.js';
import {Route,clamp,hash,lerp} from './route.js';
import {World,Geo} from './world.js';
import {Track} from './track.js';
import {bestLine} from './circuit.js';
import {bigScreen} from './screen.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},WHITE=lin('#efece4'),BLACK=lin('#17191c'),RED=lin('#c22a22'),BLUE=lin('#1f8fd0'),YEL=lin('#f2c511'),GRN=lin('#1c7a3c'),CONC=lin('#a9a79f'),STEEL=lin('#9aa0a3'),DARK=lin('#23272a'),WOOD=lin('#5b4636'),SOIL=lin('#5a3524');
const FLOWERS=['#d8322b','#f0b928','#e8579a','#f1efe8','#8a5fc8'].map(lin),LEAF=['#3f6a25','#4c7a2c','#35581f'].map(lin);
// the middles of the roundabouts on the lap, from the map, in metres like the data, and what stands on them
const RINGS=[[44033.3,25872,'flowers'],[43671.7,25429.4,'palms'],[45516.8,26529.1,'dancers']];
export class Streets extends Route{
  constructor(d,a,b){super(d,a,b);this.closed=true;this.gap=null;this.rough=null;this.room=new Float32Array(this.n*2).fill(1.7);
    for(let k=0;k<4;k++)this.k=this.k.map((v,i)=>(this.k[this.w(i-1)]+2*v+this.k[this.w(i+1)])/4);this.line=bestLine(this);
    this.rings=RINGS.map(([X,Z,kind])=>{const x=X-this.ox,z=Z-this.oz;let m=1e9,at=0;for(let i=0;i<this.n;i++){const d=Math.hypot(this.x[i]-x,this.z[i]-z);if(d<m){m=d;at=i}}return{x,z,kind,at,R:m-this.hw-1.7}})}
  // is this place on a roundabout, or less than m metres from one?
  onRing(x,z,m){return this.rings.some(o=>Math.hypot(x-o.x,z-o.z)<o.R+m)}
  on(x,z,i,o={}){super.on(x,z,i,o);o.wall=1.7;return o}
}
// a tree in flower: purple clouds on thin dark branches
const jacaranda=()=>{const c=document.createElement('canvas');c.width=c.height=512;const k=c.getContext('2d');k.lineCap='round';k.strokeStyle='#3b2f29';
  const limb=(x,y,a,l,w,n)=>{const X=x+Math.sin(a)*l,Y=y-Math.cos(a)*l;k.lineWidth=w;k.beginPath();k.moveTo(x,y);k.quadraticCurveTo(x+Math.sin(a)*l*.5+l*.06,y-Math.cos(a)*l*.5,X,Y);k.stroke();if(n)for(const d of[-.52,.06,.55])limb(X,Y,a+d+(hash(n,d*9+X)-.5)*.3,l*.72,w*.6,n-1)};limb(256,512,.02,150,20,3);
  // the crown is a heap of smaller heaps, dark below and pale on top
  const H=[...Array(15)].map((_,i)=>{const a=i/15*6.283+hash(i,11),q=.35+.6*hash(i,12);return[256+Math.cos(a)*q*175,185+Math.sin(a)*q*105,52+hash(i,13)*36]});
  for(let i=0;i<3400;i++){const h=H[i%15],a=hash(i,1)*6.283,q=Math.sqrt(hash(i,2)),x=h[0]+Math.cos(a)*q*h[2]*1.15,y=h[1]+Math.sin(a)*q*h[2]*.8,s=3.5+hash(i,3)*6,v=hash(i,4)*.45+(1-(y-h[1]+h[2])/(2*h[2]))*.55;k.fillStyle=`hsla(${272+hash(i,5)*22},${30+hash(i,6)*18}%,${40+v*34}%,.92)`;k.beginPath();k.arc(x,y,s*.6,0,7);k.arc(x+s*.6,y+s*.2,s*.42,0,7);k.fill()}
  for(let i=0;i<160;i++){const a=hash(i,7)*6.283,q=Math.sqrt(hash(i,8));k.fillStyle='rgba(78,98,58,.55)';k.beginPath();k.arc(256+Math.cos(a)*q*190,215+Math.sin(a)*q*110,2+hash(i,9)*4,0,7);k.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
export class NightCity extends World{
  constructor(scene,route,tex,q,info){super(scene,route,tex,q,info);this.land=new T.Group();this.root.add(this.land);this.cloths();
    const i=route.startI;this.walls();this.flags=[];for(const o of route.rings)this.island(o);this.jacarandas();
    // no street tree grows in the planter, in the stand or where the podium is
    this.keep=(x,z)=>{const r=this.r;if(r.onRing(x,z,7))return true;if(this.view(x,z))return true;const q=r.nearest(x,z,3);if(!q)return false;let d=q.i-i;if(d>r.n/2)d-=r.n;return d>-38&&d<2&&(q.lat<0?q.d<r.hw+17:q.d<r.hw+17&&d<-5)};
    this.seats([[i-34,i-2,-1,q.trees<.6?6:9,1]]);this.crowds();this.banners();this.beams();this.lamps(i);
    const j=route.w(i-2);bigScreen(this,Geo,j,route.hw+8.5,8)}
  // nothing grows between the road and the front of BK Arena
  view(x,z){const r=this.r,b=this.arena||=(r.real.land||[]).filter(l=>l[0]==='BK Arena').map(l=>[l[1]+(r.dx||0),l[2]+(r.dz||0)])[0];if(!b)return false;const A=[r.x[1330],r.z[1330]],B=[r.x[1374],r.z[1374]],s=(p,q)=>(q[0]-p[0])*(z-p[1])-(q[1]-p[1])*(x-p[0]),k=[s(A,B),s(B,b),s(b,A)];return k.every(v=>v>0)||k.every(v=>v<0)}
  // beams of light over the places that everybody knows, only for this night
  beams(){const r=this.r,G=new Geo(0,1),C=['#1f8fd0','#f2c511','#1c9a4c'].map(lin);let n=0;for(const[name,k,R]of[['Convention dome',3,34],['BK Arena',4,52],['Amahoro Stadium',4,104],['Zaria Court',2,26]]){const l=[...(r.real.land||[]),...(r.real.places||[])].find(q=>q[0]===name);if(!l)continue;const X=l[1]+(r.dx||0),Z=l[2]+(r.dz||0);
      for(let i=0;i<k;i++){const a=i/k*6.283+.6,x=X+Math.cos(a)*R,z=Z+Math.sin(a)*R,y=r.ground(x,z),H=170,lx=Math.cos(a+1)*46,lz=Math.sin(a+1)*46,c=C[n++%3];for(let j=0;j<6;j++){const p=(t,q,h)=>[x+Math.cos(t)*q+(h?lx:0),y+h,z+Math.sin(t)*q+(h?lz:0)],s=j*1.0472,t=s+1.0472,m=G.k;for(const[P,v]of[[p(s,.7,0),1],[p(t,.7,0),1],[p(t,7,H),0],[p(s,7,H),0]])G.v(...P,0,1,0,0,0,c.map(e=>e*v));G.i.push(m,m+1,m+2,m,m+2,m+3)}}}
    const m=this.own.beam=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,fog:false,toneMapped:false}),o=this.put(G,m,0);if(o)o.frustumCulled=false}
  podiumAt(){const r=this.r,i=r.w(r.startI-13),p=this.lv(i,r.hw+9);return{p:new T.Vector3(p[0],p[1]+.1,p[2]),face:new T.Vector3(r.tz[i],0,-r.tx[i]),from:-.28}}
  setNight(n,wet){super.setNight(n,wet);if(this.own)this.own.crowd.emissiveIntensity=n*.20;if(this.bloom)this.bloom.emissiveIntensity=n*.055;if(this.own&&this.own.gold){this.own.gold.emissiveIntensity=n*.5;this.own.blue.emissiveIntensity=n*.5}}
  tick(dt){this.t.value=(this.t.value+dt)%1000}
  dispose(){for(const k in this.own){const m=this.own[k];m.map&&m.map.dispose();m.dispose()}super.dispose()}
  // walls with imigongo on both sides, 1.7 m from the tarmac; painted kerbs in the bends
  walls(){const r=this.r,n=r.n,O=this.own,hw=r.hw,step=60,h=1.0,l0=hw+1.7;
    for(let c=0;c<n;c+=step){const e=Math.min(n,c+step),W=new Geo(0,1),A=new Geo(1,0),L=new Geo(0,0);
      for(let i=c;i<e;i++)for(const S of[-1,1]){const a=S*l0,t=.34*S,p=(k,l,y)=>this.lv(k,l,y);{const m=this.at(i,a);if(r.onRing(m[0],m[2],3))continue}
        const f=(G,l,y0,y1,uv,cc,back=0)=>{const q=[p(i,l,y0),p(i+1,l,y0),p(i+1,l,y1),p(i,l,y1)];(S<0)!==!!back?G.quad(q[0],q[1],q[2],q[3],uv,cc):G.quad(q[1],q[0],q[3],q[2],uv&&[uv[2],uv[1],uv[0],uv[3]],cc)},k=(i>>1)%3,col=k===0?BLUE:k===1?YEL:GRN;
        f(W,a,-.5,.16,null,CONC);f(A,a,.16,.80,[i*.25,0,i*.25+.25,1]);f(W,a,.80,h,null,col);f(W,a+t,-1.6,h,null,CONC,1);{const q=[p(i,a,h),p(i+1,a,h),p(i+1,a+t,h),p(i,a+t,h)];S>0?W.quad(q[0],q[1],q[2],q[3],null,CONC,[0,1,0]):W.quad(q[1],q[0],q[3],q[2],null,CONC,[0,1,0])}
        // a thin line of light along the outside of the bends
        if(r.k[i]*S<-.006)f(L,a-S*.02,.955,1.0,null,null)}
      this.put(W,this.mProp,3);this.put(A,O.art,2);this.put(L,this.mLamp,0)}}
  // a roundabout, round and planted. 'flowers': red and white squares and beds of flowers. 'palms': the same, small, with three palms.
  // 'dancers': black and white squares, a painted wall, grass in steps, and golden dancers and drummers in the middle
  island({x,z,R,kind,at}){const r=this.r,F=new Geo(0,1),L=new Geo(0,0),few=this.q.trees<.6,gold=kind==='dancers';let y=-1e9;for(let i=0;i<r.n;i++)if(Math.hypot(r.x[i]-x,r.z[i]-z)<R+12)y=Math.max(y,r.y[i]);y+=.02;
    const N=72,P=(q,t,h)=>[x+Math.cos(t)*q,y+h,z+Math.sin(t)*q],ring=(q0,q1,y0,y1,c,G=F,uv=0)=>{for(let i=0;i<N;i++){const a=i/N*6.28319,b=(i+1)/N*6.28319;G.quad(P(q0,b,y0),P(q0,a,y0),P(q1,a,y1),P(q1,b,y1),uv?[(i+1)*uv,0,i*uv,1]:null,typeof c==='function'?c(i):c,q0===q1?undefined:[0,1,0])}},
      bed=(q0,q1,h0,h1,n,pick)=>{for(let k=0;k<n;k++){const a=hash(k,62)*6.283,t=Math.sqrt(hash(k,63)),q=lerp(q0,q1,t),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q,b=y+lerp(h0,h1,t),h=.28+.32*hash(k,64),c=pick(q,a,k);F.box(X,b,Z,.4+.3*hash(k,65),h,.4+.3*hash(k,66),a,LEAF[hash(k,67)*3|0]);for(let m=0;m<3;m++)F.box(X+.3*(hash(k,69+m)-.5),b+h-.03,Z+.3*(hash(k,75+m)-.5),.2,.15,.2,a+m,c)}};
    ring(R,R,-2.5,0,CONC);
    if(gold){const A=new Geo(1,0),G=['#4d8a2c','#457f28'].map(lin);ring(R,R,0,.34,i=>i%2?BLACK:WHITE);ring(R,R-.5,.34,.34,i=>i%2?WHITE:BLACK);ring(R-.5,R-1.6,.3,.5,G[1]);ring(R-1.6,R-1.6,.4,1.42,null,A,R/36);ring(R-1.6,R-1.95,1.42,1.42,WHITE);ring(R-1.95,R*.52,1.36,1.95,i=>G[i>>1&1]);ring(R*.52,R*.52,1.9,2.35,LEAF[2]);ring(R*.52,R*.42,2.35,2.35,LEAF[0]);ring(R*.42,R*.42,2.2,2.6,SOIL);ring(R*.42,.02,2.6,2.75,lin('#c08a55'));this.put(A,this.own.art,2);
      bed(R*.55,R-2.1,1.8,1.36,few?90:260,(q,a,k)=>FLOWERS[k%5]);this.boards({x,y,z,R:R-1.5,at});this.dancers(x,y+2.72,z,R*.42);
      for(let k=0;k<12;k++){const a=k/12*6.283;L.box(x+Math.cos(a)*R*.47,y+2.35,z+Math.sin(a)*R*.47,.26,.14,.26,a)}}
    else{ring(R,R,0,.42,i=>i%2?RED:WHITE);ring(R,R,.42,.84,i=>i%2?WHITE:RED);ring(R,R-.45,.84,.84,WHITE);ring(R-.45,R*.55,.7,1.15,SOIL);ring(R*.55,.02,1.15,1.7,LEAF[0]);
      bed(0,R-.8,1.68,.7,(few?300:950)*Math.min(1,R*R/180)|0,(q,a)=>FLOWERS[(q/R*5+a*.32|0)%5]);
      // lamps in the planter that shine up
      for(let k=0;k<12;k++){const a=k/12*6.283;L.box(x+Math.cos(a)*(R-.22),y+.84,z+Math.sin(a)*(R-.22),.22,.1,.22,a)}
      // a flagpole in the middle
      F.box(x,y+1.2,z,.18,13,.18,0,WHITE);this.flags.push([x,y+12.6,z,4.6,.6]);
      const t=new Geo(1,1);for(let k=0;k<3;k++){const a=k*2.1+.5;this.plant(t,'palm',x+Math.cos(a)*R*.5,y+1,z+Math.sin(a)*R*.5,.62,k)}this.put(t,this.mTree,1)}
    this.put(L,this.mLamp,0);this.put(F,this.mProp,3)}
  // blue boards with white arrows that say which way round, and white arrows painted on the road before the roundabout
  boards({x,y,z,R,at}){const r=this.r,c=document.createElement('canvas');c.width=512;c.height=128;const k=c.getContext('2d');k.fillStyle='#1557b5';k.fillRect(0,0,512,128);k.strokeStyle='#f4f4f0';k.lineWidth=5;k.strokeRect(5,5,502,118);k.lineWidth=24;for(let i=0;i<4;i++){k.beginPath();k.moveTo(58+i*116,22);k.lineTo(100+i*116,64);k.lineTo(58+i*116,106);k.stroke()}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;const m=this.own.blue=new T.MeshStandardMaterial({map:t,emissive:0xffffff,emissiveMap:t,emissiveIntensity:0,roughness:.6}),G=new Geo(1,0),W=new Geo(0,1);
    // the cars go round it one way: the arrows follow them
    const a0=Math.atan2(r.z[at]-z,r.x[at]-x),b=r.w(at+3),turn=Math.sign(Math.sin(Math.atan2(r.z[b]-z,r.x[b]-x)-a0))||1;
    for(let j=-4;j<=4;j++){const a=a0+j*.36,e=.15,p=(d,h)=>[x+Math.cos(a+d)*(R+.35),y+h,z+Math.sin(a+d)*(R+.35)];G.quad(p(e,.45),p(-e,.45),p(-e,1.5),p(e,1.5),turn>0?[1,0,0,1]:[0,0,1,1])}
    const side=Math.sign((x-r.x[at])*-r.tz[at]+(z-r.z[at])*r.tx[at])||1,q=(i,l)=>{const f=Math.floor(i),u=i-f,A=this.lv(f,l,.035),B=this.lv(f+1,l,.035);return[0,1,2].map(n=>lerp(A[n],B[n],u))},bar=(i0,l0,i1,l1,w)=>{const A=q(i0,l0),B=q(i1,l1),C=q(i1,l1+w),D=q(i0,l0+w);W.quad(A,B,C,D,null,WHITE,[0,1,0]);W.quad(D,C,B,A,null,WHITE,[0,1,0])};
    for(let n=0;n<9;n++){const i=at-21+n*1.7,w=.5+n*.2,l=side*(r.hw-.55-w);bar(i,l-w*side,i+w*.28,l,.22*side);bar(i+w*.28,l-.1*side,i,l+w*side,.22*side)}
    this.put(G,m,0);this.put(W,this.mPaint,0)}
  // golden people, twice as tall as we are: three dancers with their arms high and grass hair, two drummers behind their drums. Ours
  dancers(x,y,z,R){const g=new T.Group(),m=this.own.gold=new T.MeshStandardMaterial({color:0xd9952f,metalness:.55,roughness:.36,emissive:0xb8681a,emissiveIntensity:0}),V=(a,b,c)=>new T.Vector3(a,b,c),up=V(0,1,0),
      limb=(o,a,b,q,w=q)=>{const d=b.clone().sub(a),e=new T.Mesh(new T.CylinderGeometry(w,q,d.length(),8),m);e.position.copy(a).addScaledVector(d,.5);e.quaternion.setFromUnitVectors(up,d.normalize());o.add(e)},ball=(o,p,q,h=1)=>{const e=new T.Mesh(new T.SphereGeometry(q,12,9),m);e.position.copy(p);e.scale.y=h;o.add(e)},
      body=(o,lean)=>{limb(o,V(0,.95,0),V(lean,1.5,0),.17,.23);ball(o,V(lean,1.5,0),.23,.7);limb(o,V(lean,1.5,0),V(lean*1.2,1.72,0),.08);ball(o,V(lean*1.25,1.84,0),.14,1.2);limb(o,V(0,.62,0),V(0,1.02,0),.33,.17)},arm=(o,s,l,e,h)=>{limb(o,V(l,1.5,s*.24),e,.075,.06);limb(o,e,h,.06,.045);ball(o,h,.06)},leg=(o,s,k,f)=>{limb(o,V(0,.85,s*.11),k,.1,.075);limb(o,k,f,.075,.055);ball(o,f,.08,.6)};
    for(let k=0;k<5;k++){const o=new T.Group(),a=k*1.257+.3,drum=k%2===1;
      if(drum){body(o,.12);leg(o,1,V(.06,.45,.17),V(0,.04,.2));leg(o,-1,V(.06,.45,-.17),V(0,.04,-.2));const d=new T.Mesh(new T.CylinderGeometry(.36,.2,.92,16),m);d.position.set(.62,.46,0);o.add(d);arm(o,1,.12,V(.38,1.62,.42),V(.62,1.98,.3));arm(o,-1,.12,V(.42,1.3,-.36),V(.66,1.02,-.12))}
      else{body(o,.05);leg(o,1,V(.34,.72,.2),V(.3,.3,.24));leg(o,-1,V(.03,.46,-.14),V(-.05,.04,-.16));arm(o,1,.05,V(.02,1.78,.6),V(.06,2.2,.72));arm(o,-1,.05,V(.02,1.78,-.6),V(.06,2.2,-.72));for(let j=0;j<9;j++){const t=(j-4)*.33;limb(o,V(.02,1.95,0),V(-.16-.12*Math.cos(t),1.98+Math.cos(t)*.34,Math.sin(t)*.4),.035,.012)}}
      const q=k?R*.66:0;o.position.set(Math.cos(a)*q,k?0:.75,Math.sin(a)*q);o.rotation.y=-a;o.scale.setScalar(k?1.75:2.1);g.add(o)}
    const base=new T.Mesh(new T.CylinderGeometry(1,1.25,.75,20),m);base.position.y=.375;g.add(base);
    // one mesh for all of them
    g.position.set(x,y,z);g.updateMatrixWorld(true);const pos=[],nor=[],id=[];g.traverse(e=>{if(!e.isMesh)return;const G=e.geometry.applyMatrix4(e.matrixWorld),b=pos.length/3;pos.push(...G.attributes.position.array);nor.push(...G.attributes.normal.array);for(const i of G.index.array)id.push(i+b);G.dispose()});
    const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(pos,3));G.setAttribute('normal',new T.Float32BufferAttribute(nor,3));G.setIndex(id);const M=new T.Mesh(G,m);M.castShadow=M.receiveShadow=true;this.land.add(M)}
  jacarandas(){const r=this.r,G=new Geo(1,1),M=this.bloom=this.mTree.clone();M.onBeforeCompile=this.mTree.onBeforeCompile;M.map=jacaranda();M.color.set(0xffffff);M.emissive=new T.Color(0xffffff);M.emissiveMap=M.map;M.emissiveIntensity=0;M.userData={k:200};
    const tree=(x,z,s)=>{const y=r.ground(x,z)-.1,c=[.95,.95,.95];for(let j=0;j<3;j++){const t=j*Math.PI/3+x,w=4.4*s,h=8.6*s,dx=Math.cos(t)*w,dz=Math.sin(t)*w;G.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[0,0,1,1],c,[0,1,0])}},free=(x,z,m)=>{const q=r.nearest(x,z,4);if(q&&q.d<r.hw+m)return false;for(let c=0;c<r.nch;c++)for(const b of r.bld[c])if(Math.hypot(b.x-x,b.z-z)<Math.max(b.a,b.b)*.5+2.5)return false;return true};
    for(const{x,z,R}of r.rings)for(let k=0;k<16;k++){const a=k/16*6.283+.2,q=R+(k%2?21:25),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(free(X,Z,4.4))tree(X,Z,.9+.3*hash(k,3))}
    // rows of them along the street before and after the line, on Kimihurura's hill, along KN 5 Road and on the way down KG 8 Avenue
    for(const[a,b,st]of[[-60,-36,6],[22,60,7],[380,760,9],[880,1040,9],[1130,1180,8],[1560,1740,9],[1860,2060,9]])for(let i=a;i<b;i+=st)for(const S of[-1,1]){const k=r.w(r.startI+i),p=this.lv(k,S*(r.hw+5.2+hash(i,S)*1.5));if(hash(i,S+7)<.72&&free(p[0],p[2],4.4))tree(p[0],p[2],.75+.35*hash(i,S+5))}
    this.put(G,M,1)}
  // people behind the wall where the road bends, close together
  crowds(){const r=this.r,G=new Geo(1,0),rows=this.q.trees<.6?1:2;let last=-60;this.spots=[];for(let i=8;i<r.n-50;i++){if(Math.abs(r.k[i])<.014||i-last<46)continue;last=i;const S=r.k[i]>0?-1:1;this.spots.push([i,S]);
      for(let j=i-7;j<i+9;j++){const m=this.at(j,S*(r.hw+3));if(r.onRing(m[0],m[2],6))continue;for(let k=0;k<rows;k++){const l=S*(r.hw+2.7+k*.8),y=.25+k*.45,u=hash(j,k)*6,q=[this.lv(j,l,y),this.lv(j+1,l,y),this.lv(j+1,l,y+1.3),this.lv(j,l,y+1.3)];S<0?G.quad(q[0],q[1],q[2],q[3],[u,0,u+.37,1]):G.quad(q[1],q[0],q[3],q[2],[u,0,u+.37,1])}}}this.put(G,this.own.crowd,2)}
  // flags of Rwanda at the start and in the bends, lamps on masts
  banners(){const r=this.r,B=new Geo(0,1),L=new Geo(0,0),F=this.flags,flag=(i,l,h,w)=>{const p=this.lv(i,l,0);if(r.onRing(p[0],p[2],5))return;B.box(p[0],p[1]-2,p[2],.12,h+2.2,.12,0,WHITE);F.push([p[0],p[1]+h-w*.36,p[2],w,Math.atan2(-r.tz[r.w(i)],r.tx[r.w(i)])+2.6])},s=r.startI;
    for(let k=0;k<9;k++)flag(s-34+k*4,-(r.hw+2.5),7.4,2.8);for(let k=0;k<4;k++)flag(s-22+k*6,r.hw+12.5,8.6,3.4);for(const[i,S]of this.spots)for(const d of[-6,0,6])flag(i+d,S*(r.hw+4.9),6.2,2.6);
    for(const[i0,i1,st]of[[-32,30,12]])for(let i=i0;i<i1;i+=st){const k=r.w(s+i),p=this.lv(k,r.hw+2.4,0),a=Math.atan2(r.tz[k],r.tx[k]),nx=r.tz[k],nz=-r.tx[k];B.box(p[0],p[1]-2,p[2],.3,15,.3,a,STEEL);B.box(p[0],p[1]+12.6,p[2],3.4,1.5,.22,a,DARK);for(let m=0;m<3;m++){const q=(u,y)=>[p[0]+r.tx[k]*u+nx*.15,p[1]+y,p[2]+r.tz[k]*u+nz*.15],u=-1.55+m*1.1;L.quad(q(u+.9,12.75),q(u,12.75),q(u,13.95),q(u+.9,13.95))}}
    this.put(B,this.mProp,1);this.put(L,this.mLamp,0);this.wave(F)}
}
for(const k of['at','put','lv','seats','wave','lamps','lights','cloths'])NightCity.prototype[k]=Track.prototype[k];
