// Drives the physics without any graphics and prints how the car behaves.
import fs from 'fs';import {Route} from '../src/route.js';import {Car} from '../src/physics.js';
const load=(n,...a)=>new Route(JSON.parse(fs.readFileSync(new URL(`../data/${n}.json`,import.meta.url))),...a);
const flat=load('zaria-airport');flat.y.fill(0);flat.tx.fill(0);flat.tz.fill(-1);flat.hw=1e6;for(let i=0;i<flat.n;i++){flat.x[i]=0;flat.z[i]=-i*4}
const I={gas:0,brake:0,steer:0,hand:0,analog:1};
{const c=new Car(flat);for(let i=0;i<300;i++)c.step(1/300,{...I,brake:.0,hold:1});console.log('rest height',c.p.y.toFixed(3),'loads',c.wh.map(h=>h.load|0).join());
 let t=0,t100,t0=0;while(c.speed<27.78&&t<20){c.step(1/300,{...I,gas:1});t+=1/300}console.log('0-100 km/h',t.toFixed(1),'s gear',c.gear-1);
 for(let i=0;i<300*30&&c.i<650;i++)c.step(1/300,{...I,gas:1});console.log('after a long run',(c.speed*3.6).toFixed(0),'km/h gear',c.gear-1,'rpm',c.rpm|0);
 c.reset(50);c.v.set(0,0,-27.78);c.wh.forEach(h=>h.om=27.78/.325);c.gear=5;const z=c.p.z;t=0;while(c.speed>.3&&t<9){c.step(1/300,{...I,brake:1});t+=1/300}console.log('100-0 in',(z-c.p.z).toFixed(1),'m',t.toFixed(1),'s');
 for(const wet of[0,1]){c.reset(50);c.wet=wet;c.v.set(0,0,-22);c.wh.forEach(h=>h.om=22/.325);let mx=0;for(let i=0;i<900;i++){const v0=c.v.clone();c.step(1/300,{...I,steer:.75,gas:.35});if(i>300)mx=Math.max(mx,v0.length()*Math.abs(c.w.y))}console.log(wet?'wet':'dry','corner g',(mx/9.81).toFixed(2),'roll deg',(Math.asin(c.rt.y)*57.3).toFixed(1),'tilt ok',c.u.y.toFixed(2))}}
// a simple driver on the real roads
for(const[n,a,b]of[['zaria-loop'],['kcc-loop'],['nyarutarama-loop'],['city-loop'],['pele-loop'],['nyamirambo-main'],['rugunga-loop'],['kimihurura-loop'],['rwandex-loop'],['kicukiro-loop'],['kacyiru-loop'],['kivu-loop'],['musanze-loop'],['gisenyi-loop'],['kimironko-loop'],['zone-loop'],['final-loop'],['kigali-final'],['nyamirambo'],['zaria-airport'],['nyarutarama-ulk'],['kigali-gisenyi',22800,24800],['kigali-gisenyi',6000,4000]]){const r=load(n,a,b),c=new Car(r);let t=0,hits=0,top=0,w=0,lastHit=0,resets=0;const goal=r.loop?r.n-10:r.endI,t1=Date.now();const R0=c.reset;c.reset=function(...x){resets++;R0.apply(this,x)};
 let prog=0,pi=c.i;while(prog<goal-r.startI&&t<900){const v=Math.max(c.speed,1),la=4+v*.45/r.step*1.6|0,k=r.w(c.i+Math.max(2,Math.round((5+v*.55)/r.step)));const dx=r.x[k]-c.p.x,dz=r.z[k]-c.p.z,f=c.f||{x:r.tx[c.i],z:r.tz[c.i]};const ang=Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz);
  let vt=60;for(let j=0;j<45;j++){const q=r.w(c.i+j),kk=Math.abs(r.k[q]);const vc=Math.sqrt(7.2/Math.max(kk,1e-4));vt=Math.min(vt,Math.sqrt(vc*vc+2*6*j*r.step))}
  c.step(1/300,{...I,steer:Math.max(-1,Math.min(1,ang*3.2)),gas:v<vt?1:0,brake:v>vt+1?.8:0});t+=1/300;let d=c.i-pi;if(d<-r.n/2)d+=r.n;if(d>r.n/2)d-=r.n;prog+=d;pi=c.i;top=Math.max(top,v);if(c.hit>.3&&t-lastHit>1){hits++;lastHit=t}}
 console.log(n,r.length|0,'m in',t.toFixed(0),'s, average',(prog*r.step/t*3.6).toFixed(0),'km/h, top',(top*3.6).toFixed(0),'hits',hits,'resets',resets,'done',prog>=goal-r.startI,`(${Date.now()-t1} ms)`)}

// the second roads: drive on to each, along it and back on to the loop, then once past it on the main road
for(const n of['zaria-loop','kcc-loop','nyarutarama-loop','city-loop','pele-loop','nyamirambo-main','kimihurura-loop','rwandex-loop','kicukiro-loop','musanze-loop','gisenyi-loop','kimironko-loop','final-loop']){const r=load(n);
 for(const F of r.forks)for(const go of[F.id,0]){const c=new Car(r);c.reset(F.a-12<6?6:F.a-12);let t=0,hits=0,last=-9,s=c.o.s,on=0,jump=0,py=c.p.y,back=0,steep=0,lift=0;
  while(s<F.b+12&&t<200){const v=Math.max(c.speed,1),A=q=>q>=F.a&&q<F.b?go:0,sc=q=>A(q)?F.scale:1,m=5+v*.5,q1=s+m/r.step*sc(s),T=r.spot(q1,0,A(q1)),f=c.f||{x:r.tx[c.i],z:r.tz[c.i]},dx=T.x-c.p.x,dz=T.z-c.p.z,ang=Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz);
   let vt=45;for(let d=0;d<90;d+=4){const q=s+d/r.step*sc(s),k=Math.abs(A(q)?F.k[Math.max(0,Math.min(F.n-1,Math.round(F.j(q))))]:r.k[r.w(Math.round(q))]);vt=Math.min(vt,Math.sqrt(6.5/Math.max(k,1e-4)+11*d))}
   c.step(1/300,{...I,steer:Math.max(-1,Math.min(1,ang*3.2)),gas:v<vt?1:0,brake:v>vt+1?.8:0});t+=1/300;let d=c.o.s-s;d-=Math.round(d/r.n)*r.n;jump=Math.max(jump,Math.abs(d));s+=d;if(c.o.f)on++;lift=Math.max(lift,Math.abs(c.p.y-py));py=c.p.y;steep=Math.max(steep,Math.abs(c.o.g));if(c.hit>.3&&t-last>1){hits++;last=t}}
  console.log(n,F.name,go?'second road':'main road  ',Math.round(go?F.len:(F.b-F.a)*r.step),'m in',t.toFixed(1),'s hits',hits,'on it',(on/300).toFixed(1),'s jump in s',jump.toFixed(2),'steepest',steep.toFixed(2),'done',s>=F.b+12)}}
