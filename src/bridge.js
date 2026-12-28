// A real bridge on a loop: the race road goes over it, a second road (see forks.js) goes under it.
// r.y is the height of the race road, r.gy the height of the ground below it, r.deck marks the steps that are up in the air.
import {clamp,lerp,smooth,hash} from './route.js';
// up: first step of the climb and first step on top; down: last step on top and last step of the way down; h: metres above the ground
// side: which side the other carriageway is on; open: where roads go through the walls, [step, half width in metres, height]
const LIST={'kicukiro-loop':{up:[119,144],down:[172,205],h:6.5,side:-1,from:112,to:204,open:[[152.4,7.4,4.9],[168.2,3.1,3.7]],ring:[160,-15.4,17.5]}};
export const BAND=[-15.6,8.2]; // the space the bridge takes, in metres left and right of the middle of the race road
export function raise(r,id){const B=LIST[id];if(!B)return;r.bridge=B;r.gy=r.y.slice();r.deck=new Uint8Array(r.n);
  for(let i=B.up[0];i<=B.down[1];i++){const t=i<B.up[1]?smooth(...B.up,i):i>B.down[0]?1-smooth(...B.down,i):1;r.y[i]+=B.h*t;if(B.h*t>.02)r.deck[i]=1}
  r.onDeck=(x,z,m=0,o)=>{const q=r.nearest(x,z,2);if(!q||q.i<B.from||q.i>B.to)return false;const d=Math.min(q.lat-BAND[0],BAND[1]-q.lat)+m;if(o){o.e=d;o.i=q.i;o.s=q.lat-BAND[0]<BAND[1]-q.lat?-1:1}return d>0}}
// the other carriageway belongs to the road up there: how much wider the road is on this side
export const wider=(r,o)=>o.i>=r.bridge.from&&o.i<=r.bridge.to&&o.lat*r.bridge.side>0?8.3:0;
// no trees, side streets, houses or ways off the road where the bridge is
export function clearDeck(r){const B=r.bridge;for(let i=B.from-1;i<=B.to+1;i++)for(const s of[0,1]){r.open[i*2+s]=1;r.street[i*2+s]=0;if(r.gap)r.gap[i*2+s]=r.y[i]-r.gy[i]>.25?0:3;if(r.deck[i])for(const j of[i*2,i*2+1])r.mouths[s][j]=0}
  for(let c=0;c<r.nch;c++){r.bld[c]=r.bld[c].filter(b=>!r.onDeck(b.x,b.z,Math.min(b.a,b.b)/2+1));
    r.str[c]=r.str[c].flatMap(st=>{const out=[];let p=[];const end=()=>{if(p.length>=4)out.push({...st,p});p=[]};for(let i=0;i+3<st.p.length;i+=2){const[a,b,e,f]=st.p.slice(i,i+4),L=Math.hypot(e-a,f-b)||1,m=Math.max(1,Math.ceil(L/6));for(let k=0;k<m;k++){const A=[lerp(a,e,k/m),lerp(b,f,k/m)],C=[lerp(a,e,(k+1)/m),lerp(b,f,(k+1)/m)],o={},hit=r.onDeck((A[0]+C[0])/2,(A[1]+C[1])/2,2,o);if(hit&&Math.abs((e-a)*r.tx[o.i]+(f-b)*r.tz[o.i])/L>.7){end();continue}if(!p.length)p.push(...A);p.push(...C)}}end();return out})}}
export function drawBridge(world,Geo){const r=world.r,B=r.bridge;if(!B)return;const hw=r.hw,sd=B.side,lin=world.lin,WHITE=lin('#d3d0c6'),TOP=lin('#e4e1d8'),DARK=lin('#8f8b82'),RAIL=lin('#8d9396'),GRASS=lin('#47542a'),SOIL=lin('#6b4732'),K=['#101010','#dedbd2'].map(lin),FL=['#e8b51c','#d2442f','#e58ab0','#f1eee4'].map(lin),POLE=lin('#c3c7c6');
  const wall=new Geo(0,1),road=new Geo(1,0),tree=new Geo(1,1),lamp=new Geo(0,0),at=(v,l,h=0,g=0)=>{const i=Math.floor(v),t=v-i,j=i+1,tx=lerp(r.tx[i],r.tx[j],t),tz=lerp(r.tz[i],r.tz[j],t);return[lerp(r.x[i],r.x[j],t)-tz*l,lerp((g?r.gy:r.y)[i],(g?r.gy:r.y)[j],t)+h,lerp(r.z[i],r.z[j],t)+tx*l]};
  const both=(a,b,c,d,col)=>{wall.quad(a,b,c,d,null,col);wall.quad(b,a,d,c,null,col)};
  const hump=v=>{const i=Math.floor(v),t=v-i;return lerp(r.y[i]-r.gy[i],r.y[i+1]-r.gy[i+1],t)};
  // the way through at this step: height that stays free, or 0
  const hole=v=>{for(const[c,w,h]of B.open)if(Math.abs(v-c)*r.step<w)return h;return 0};
  const RO=hw+2.2,LO=sd*(hw+2.2+7.6),cuts=[];for(const[c,w]of B.open)cuts.push(c-w/r.step,c+w/r.step);
  const steps=[];for(let v=B.from;v<=B.to;v+=.5)steps.push(v);steps.push(...cuts.flatMap(c=>[c-.001,c+.001]));steps.sort((a,b)=>a-b);
  for(let n=0;n+1<steps.length;n++){const v=steps[n],w=steps[n+1];if(w-v<.01)continue;const m=(v+w)/2,h=hump(m),o=hole(m);
    // the two outer walls: from the ground (or from the edge of an opening) up to the breast wall with its grey rail
    for(const[l,s]of[[-sd*RO,-sd],[LO,sd]]){if(h<.3)continue;const l1=l+s*.32,foot=(q,k)=>{const p=at(q,k);p[1]=o?at(q,k,o,1)[1]:r.ground(p[0],p[2])-.8;return p};
      both(foot(v,l1),foot(w,l1),at(w,l1,.95),at(v,l1,.95),WHITE);both(at(v,l,-.05),at(w,l,-.05),at(w,l,.95),at(v,l,.95),WHITE);both(at(v,l,.95),at(w,l,.95),at(w,l1,.95),at(v,l1,.95),TOP);
      both(at(v,l1+s*.05,-.28),at(w,l1+s*.05,-.28),at(w,l1+s*.05,.02),at(v,l1+s*.05,.02),TOP);
      const c=(l+l1)/2;for(const e of[1.16,1.36])both(at(v,c,e),at(w,c,e),at(w,c,e+.07),at(v,c,e+.07),RAIL);if(Math.abs(v*2-Math.round(v*2))<.01){const p=at(v,c,.95);wall.box(p[0],p[1],p[2],.07,.46,.07,0,RAIL)}}
    // ceiling of the way through
    if(o){const z=e=>k=>{const p=at(e,k,o,1);return p},a=z(v),b=z(w);both(a(-sd*(RO+.3)),b(-sd*(RO+.3)),b(LO+sd*.3),a(LO+sd*.3),DARK)}
    // the strip in the middle with its kerb, and the other carriageway
    const m0=sd*(hw+.3),m1=sd*(hw+2.2),m2=LO,kc=K[Math.floor(v*2)&1];
    if(m<B.to-1){both(at(v,m1,.02),at(w,m1,.02),at(w,m1,.15),at(v,m1,.15),kc);both(at(v,m1-sd*.2,.15),at(w,m1-sd*.2,.15),at(w,m1,.15),at(v,m1,.15),kc);both(at(v,m0,.13),at(w,m0,.13),at(w,m0+sd*.1,.15),at(v,m0+sd*.1,.15),TOP);both(at(v,m0+sd*.1,.15),at(w,m0+sd*.1,.15),at(w,m1-sd*.2,.15),at(v,m1-sd*.2,.15),hash(Math.floor(v/3),5)<.3?SOIL:GRASS)}
    const ls=[m1,(m1+m2)/2,m2],P=q=>ls.map((l,k)=>{const p=at(q,l,.015);return road.v(p[0],p[1],p[2],0,1,0,(k-1)*hw/6,q*r.step/6)}),A=P(v),C=P(w);for(let k=0;k<2;k++){const t=[A[k],A[k+1],C[k],C[k+1]];sd>0?road.i.push(t[0],t[1],t[2],t[1],t[3],t[2]):road.i.push(t[0],t[2],t[1],t[1],t[2],t[3])}
    if(h<.3){both(at(v,m2,0),at(w,m2,0),at(w,m2,.16),at(v,m2,.16),kc);both(at(v,m2,.16),at(w,m2,.16),at(w,m2+sd*.25,.16),at(v,m2+sd*.25,.16),kc);both(at(v,m2+sd*.25,.16),at(w,m2+sd*.25,.16),at(w,m2+sd*.3,-.8),at(v,m2+sd*.3,-.8),DARK)}}
  // the inner sides of the ways through, and lights in the ceiling
  for(const[c,w,h]of B.open){for(const e of[-1,1]){const v=c+e*w/r.step,a=at(v,-sd*(RO+.3),-.4,1),b=at(v,LO+sd*.3,-.4,1),mid=at(v,sd*3.6,-.4,1);for(const[p,q]of[[a,mid],[mid,b]])both(p,q,[q[0],q[1]+h+.4,q[2]],[p[0],p[1]+h+.4,p[2]],WHITE)}
    for(const l of[-3,3.5,10]){const p=at(c,sd*l,h-.1,1);lamp.box(p[0],p[1],p[2],w*.9,.08,.3,Math.atan2(r.tz[c|0],r.tx[c|0]),[1,1,1])}}
  // palms and tall lamps with two arms in the middle strip
  const few=world.q.trees<.9;for(let i=B.from+3;i<B.to-3;i+=6){const p=at(i,sd*(hw+1.25),.12);(r.posts=r.posts||[]).push([i,sd*(hw+1.25),p[0],p[2]]);world.plant(tree,'palm',p[0],p[1],p[2],.42+.14*hash(i,3),i)}
  for(let i=B.from+5;i<B.to-3;i+=8){const p=at(i,sd*(hw+1.25),.1),a=Math.atan2(r.tz[i],r.tx[i]);for(let k=0;k<5;k++)wall.box(p[0],p[1]+k*1.9,p[2],.2-.025*k,1.9,.2-.025*k,a,POLE,0);const c=at(i,sd*(hw+1.25),9.6);wall.box(c[0],c[1],c[2],.1,.1,4.4,a,POLE);for(const e of[-1,1]){const q=at(i,sd*(hw+1.25)+e*2.2,9.5);lamp.box(q[0],q[1],q[2],.28,.09,.7,a,[1,1,1])}}
  // the green half circle against the wall, inside the roundabout: grass and rows of flowers behind a black and white kerb
  {const[ci,cl,R]=B.ring,N=24,c=at(ci,cl,0,1),P=(t,k,h)=>{const q=at(clamp(ci-Math.cos(t)*R*k*.62/r.step,B.from,B.to),cl+sd*Math.sin(t)*R*k*.62,0,1);q[1]=r.ground(q[0],q[2])+h;return q};c[1]=r.ground(c[0],c[2])+.75;
    for(let n=0;n<N;n++){const a=n/N*Math.PI,b=(n+1)/N*Math.PI;both(P(a,1,-.3),P(b,1,-.3),P(b,1,.32),P(a,1,.32),K[n&1]);both(P(a,1,.32),P(b,1,.32),P(b,.94,.32),P(a,.94,.32),K[n&1]);let k0=.94,h0=.3;for(const[k1,h1,col]of[[.8,.4,GRASS],[.7,.5,FL[0]],[.6,.55,FL[1]],[.42,.62,GRASS],[.3,.68,FL[2]],[.02,.75,GRASS]]){both(P(a,k0,h0),P(b,k0,h0),P(b,k1,h1),P(a,k1,h1),col.map(q=>q*(.8+.4*hash(n,k1*100))));k0=k1;h0=h1}}
    for(const t of[.6,1.57,2.5]){const p=P(t,.5,.5);world.plant(tree,'palm',p[0],p[1],p[2],.5+.1*hash(t*10,2),t)}}
  for(const[G,mat,o]of[[wall,world.mProp,3],[road,world.mRoad,2],[tree,world.mTree,1],[lamp,world.mLamp,0]]){const m=G.mesh(mat,o);if(m){m.userData.firm=1;m.updateMatrix();world.root.add(m)}}}
