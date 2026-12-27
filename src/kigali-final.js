// The Kigali final: real streets round the Convention Centre and through Kimihurura, closed for one night. Between the walls it
// is a racing circuit; behind them stand the houses of the city. The roundabout with its flowers, the purple jacarandas, the
// stands, flags and the podium in front of the dome are ours.
import * as T from '../vendor/three.js';
import {Route,clamp,hash,lerp} from './route.js';
import {World,Geo} from './world.js';
import {Track} from './track.js';
import {bestLine} from './circuit.js';
import {bigScreen} from './screen.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},WHITE=lin('#efece4'),RED=lin('#c22a22'),BLUE=lin('#1f8fd0'),YEL=lin('#f2c511'),GRN=lin('#1c7a3c'),CONC=lin('#a9a79f'),STEEL=lin('#9aa0a3'),DARK=lin('#23272a'),WOOD=lin('#5b4636'),SOIL=lin('#5a3524');
const FLOWERS=['#d8322b','#f0b928','#e8579a','#f1efe8','#8a5fc8'].map(lin),LEAF=['#3f6a25','#4c7a2c','#35581f'].map(lin);
// the middle of the small roundabout on KN 5 Road, from the map, in metres like the data
const RING=[44033.3,25872];
export class Streets extends Route{
  constructor(d,a,b){super(d,a,b);this.closed=true;this.gap=null;this.rough=null;this.room=new Float32Array(this.n*2).fill(1.7);
    for(let k=0;k<4;k++)this.k=this.k.map((v,i)=>(this.k[this.w(i-1)]+2*v+this.k[this.w(i+1)])/4);this.line=bestLine(this);
    const x=this.ring=[RING[0]-this.ox,RING[1]-this.oz];let m=1e9;for(let i=0;i<this.n;i++)m=Math.min(m,Math.hypot(this.x[i]-x[0],this.z[i]-x[1]));this.ringR=m-this.hw-1.7}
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
    const i=route.startI;this.walls();this.island();this.jacarandas();
    // no street tree grows in the planter, in the stand or where the podium is
    this.bare=(x,z)=>{const r=this.r;if(Math.hypot(x-r.ring[0],z-r.ring[1])<r.ringR+7)return true;const q=r.nearest(x,z,3);if(!q)return false;let d=q.i-i;if(d>r.n/2)d-=r.n;return d>-38&&d<2&&(q.lat<0?q.d<r.hw+17:q.d<r.hw+17&&d<-5)};
    this.seats([[i-34,i-2,-1,q.trees<.6?6:9,1]]);this.crowds();this.banners();this.lamps(i);
    const j=route.w(i-2);bigScreen(this,Geo,j,route.hw+8.5,8)}
  podiumAt(){const r=this.r,i=r.w(r.startI-13),p=this.lv(i,r.hw+9);return{p:new T.Vector3(p[0],p[1]+.1,p[2]),face:new T.Vector3(r.tz[i],0,-r.tx[i])}}
  setNight(n,wet){super.setNight(n,wet);if(this.own)this.own.crowd.emissiveIntensity=n*.20;if(this.bloom)this.bloom.emissiveIntensity=n*.055}
  tick(dt){this.t.value=(this.t.value+dt)%1000}
  dispose(){for(const k in this.own){const m=this.own[k];m.map&&m.map.dispose();m.dispose()}super.dispose()}
  // walls with imigongo on both sides, 1.7 m from the tarmac; painted kerbs in the bends
  walls(){const r=this.r,n=r.n,O=this.own,hw=r.hw,step=60,h=1.0,l0=hw+1.7;
    for(let c=0;c<n;c+=step){const e=Math.min(n,c+step),W=new Geo(0,1),A=new Geo(1,0),L=new Geo(0,0);
      for(let i=c;i<e;i++)for(const S of[-1,1]){const a=S*l0,t=.34*S,p=(k,l,y)=>this.lv(k,l,y);{const m=this.at(i,a);if(Math.hypot(m[0]-r.ring[0],m[2]-r.ring[1])<r.ringR+3)continue}
        const f=(G,l,y0,y1,uv,cc,back=0)=>{const q=[p(i,l,y0),p(i+1,l,y0),p(i+1,l,y1),p(i,l,y1)];(S<0)!==!!back?G.quad(q[0],q[1],q[2],q[3],uv,cc):G.quad(q[1],q[0],q[3],q[2],uv&&[uv[2],uv[1],uv[0],uv[3]],cc)},k=(i>>1)%3,col=k===0?BLUE:k===1?YEL:GRN;
        f(W,a,-.5,.16,null,CONC);f(A,a,.16,.80,[i*.25,0,i*.25+.25,1]);f(W,a,.80,h,null,col);f(W,a+t,-1.6,h,null,CONC,1);{const q=[p(i,a,h),p(i+1,a,h),p(i+1,a+t,h),p(i,a+t,h)];S>0?W.quad(q[0],q[1],q[2],q[3],null,CONC,[0,1,0]):W.quad(q[1],q[0],q[3],q[2],null,CONC,[0,1,0])}
        // a thin line of light along the outside of the bends
        if(r.k[i]*S<-.006)f(L,a-S*.02,.955,1.0,null,null)}
      this.put(W,this.mProp,3);this.put(A,O.art,2);this.put(L,this.mLamp,0)}}
  // the roundabout: a round planter with red and white squares, flowers that rise to the middle, and three palms
  island(){const r=this.r,F=new Geo(0,1),[x,z]=r.ring,R=r.ringR,few=this.q.trees<.6;let y=-1e9;for(let i=0;i<r.n;i++)if(Math.hypot(r.x[i]-x,r.z[i]-z)<R+12)y=Math.max(y,r.y[i]);y+=.02;
    const N=72,ring=(q0,q1,y0,y1,c)=>{for(let i=0;i<N;i++){const a=i/N*6.28319,b=(i+1)/N*6.28319,P=(q,t,h)=>[x+Math.cos(t)*q,y+h,z+Math.sin(t)*q];F.quad(P(q0,b,y0),P(q0,a,y0),P(q1,a,y1),P(q1,b,y1),null,typeof c==='function'?c(i):c,q0===q1?undefined:[0,1,0])}};
    ring(R,R,-2.5,0,CONC);ring(R,R,0,.42,i=>i%2?RED:WHITE);ring(R,R,.42,.84,i=>i%2?WHITE:RED);ring(R,R-.45,.84,.84,WHITE);ring(R-.45,R*.55,.7,1.15,SOIL);ring(R*.55,.02,1.15,1.7,LEAF[0]);
    for(let k=0;k<(few?300:950);k++){const a=hash(k,62)*6.283,q=Math.sqrt(hash(k,63))*(R-.8),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q,b=y+.68+1.0*(1-q/R),h=.28+.32*hash(k,64),c=FLOWERS[(q/R*5+a*.32|0)%5];F.box(X,b,Z,.4+.3*hash(k,65),h,.4+.3*hash(k,66),a,LEAF[hash(k,67)*3|0]);for(let m=0;m<3;m++)F.box(X+.3*(hash(k,69+m)-.5),b+h-.03,Z+.3*(hash(k,75+m)-.5),.2,.15,.2,a+m,c)}
    // lamps in the planter that shine up
    const L=new Geo(0,0);for(let k=0;k<12;k++){const a=k/12*6.283;L.box(x+Math.cos(a)*(R-.22),y+.84,z+Math.sin(a)*(R-.22),.22,.1,.22,a)}this.put(L,this.mLamp,0);
    // a flagpole in the middle
    F.box(x,y+1.2,z,.18,13,.18,0,WHITE);this.flags=[[x,y+12.6,z,4.6,.6]];
    const t=new Geo(1,1);for(let k=0;k<3;k++){const a=k*2.1+.5;this.plant(t,'palm',x+Math.cos(a)*R*.5,y+1,z+Math.sin(a)*R*.5,.62,k)}this.put(t,this.mTree,1);this.put(F,this.mProp,3)}
  jacarandas(){const r=this.r,G=new Geo(1,1),M=this.bloom=this.mTree.clone();M.onBeforeCompile=this.mTree.onBeforeCompile;M.map=jacaranda();M.color.set(0xffffff);M.emissive=new T.Color(0xffffff);M.emissiveMap=M.map;M.emissiveIntensity=0;M.userData={k:200};
    const tree=(x,z,s)=>{const y=r.ground(x,z)-.1,c=[.95,.95,.95];for(let j=0;j<3;j++){const t=j*Math.PI/3+x,w=4.4*s,h=8.6*s,dx=Math.cos(t)*w,dz=Math.sin(t)*w;G.quad([x-dx,y,z-dz],[x+dx,y,z+dz],[x+dx,y+h,z+dz],[x-dx,y+h,z-dz],[0,0,1,1],c,[0,1,0])}},free=(x,z,m)=>{const q=r.nearest(x,z,4);if(q&&q.d<r.hw+m)return false;for(let c=0;c<r.nch;c++)for(const b of r.bld[c])if(Math.hypot(b.x-x,b.z-z)<Math.max(b.a,b.b)*.5+2.5)return false;return true};
    const[x,z]=r.ring;for(let k=0;k<16;k++){const a=k/16*6.283+.2,q=r.ringR+(k%2?21:25),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q;if(free(X,Z,4.4))tree(X,Z,.9+.3*hash(k,3))}
    // rows of them along the street before the line, on Kimihurura's hill and near the top
    for(const[a,b,st]of[[-60,-36,6],[22,60,7],[250,560,9],[1020,1150,8]])for(let i=a;i<b;i+=st)for(const S of[-1,1]){const k=r.w(r.startI+i),p=this.lv(k,S*(r.hw+5.2+hash(i,S)*1.5));if(hash(i,S+7)<.72&&free(p[0],p[2],4.4))tree(p[0],p[2],.75+.35*hash(i,S+5))}
    this.put(G,M,1)}
  // people behind the wall where the road bends, close together
  crowds(){const r=this.r,G=new Geo(1,0),rows=this.q.trees<.6?1:2;let last=-60;this.spots=[];for(let i=8;i<r.n-50;i++){if(Math.abs(r.k[i])<.014||i-last<46)continue;last=i;const S=r.k[i]>0?-1:1;this.spots.push([i,S]);
      for(let j=i-7;j<i+9;j++){const m=this.at(j,S*(r.hw+3));if(Math.hypot(m[0]-r.ring[0],m[2]-r.ring[1])<r.ringR+6)continue;for(let k=0;k<rows;k++){const l=S*(r.hw+2.7+k*.8),y=.25+k*.45,u=hash(j,k)*6,q=[this.lv(j,l,y),this.lv(j+1,l,y),this.lv(j+1,l,y+1.3),this.lv(j,l,y+1.3)];S<0?G.quad(q[0],q[1],q[2],q[3],[u,0,u+.37,1]):G.quad(q[1],q[0],q[3],q[2],[u,0,u+.37,1])}}}this.put(G,this.own.crowd,2)}
  // flags of Rwanda at the start and in the bends, lamps on masts
  banners(){const r=this.r,B=new Geo(0,1),L=new Geo(0,0),F=this.flags,flag=(i,l,h,w)=>{const p=this.lv(i,l,0);B.box(p[0],p[1]-2,p[2],.12,h+2.2,.12,0,WHITE);F.push([p[0],p[1]+h-w*.36,p[2],w,Math.atan2(-r.tz[r.w(i)],r.tx[r.w(i)])+2.6])},s=r.startI;
    for(let k=0;k<9;k++)flag(s-34+k*4,-(r.hw+2.5),7.4,2.8);for(let k=0;k<4;k++)flag(s-22+k*6,r.hw+12.5,8.6,3.4);for(const[i,S]of this.spots)for(const d of[-6,0,6])flag(i+d,S*(r.hw+4.9),6.2,2.6);
    for(const[i0,i1,st]of[[-32,30,12]])for(let i=i0;i<i1;i+=st){const k=r.w(s+i),p=this.lv(k,r.hw+2.4,0),a=Math.atan2(r.tz[k],r.tx[k]),nx=r.tz[k],nz=-r.tx[k];B.box(p[0],p[1]-2,p[2],.3,15,.3,a,STEEL);B.box(p[0],p[1]+12.6,p[2],3.4,1.5,.22,a,DARK);for(let m=0;m<3;m++){const q=(u,y)=>[p[0]+r.tx[k]*u+nx*.15,p[1]+y,p[2]+r.tz[k]*u+nz*.15],u=-1.55+m*1.1;L.quad(q(u+.9,12.75),q(u,12.75),q(u,13.95),q(u+.9,13.95))}}
    this.put(B,this.mProp,1);this.put(L,this.mLamp,0);this.wave(F)}
}
for(const k of['at','put','lv','seats','wave','lamps','lights','cloths'])NightCity.prototype[k]=Track.prototype[k];
