// Open streets without pictures: do all streets join up, are they level where they meet, and can a car drive them from end to end?
//  node tools/open-test.mjs [road]
import fs from 'fs';import {Route} from '../src/route.js';import {openStreets,Path} from '../src/open-streets.js';import {Car} from '../src/physics.js';
const id=process.argv[2]||'zaria-loop',J=f=>JSON.parse(fs.readFileSync(new URL(`../data/${f}.json`,import.meta.url)));
let t0=Date.now();const r=new Route(J(id)),N=openStreets(r,J(id+'-streets'));console.log(id,N.P.length,'lanes built in',Date.now()-t0,'ms');
// steps in height: two places a hand apart must never differ much
let jump=0,where='',steep=0;for(const F of N.P)for(let i=0;i<F.n-1;i++){steep=Math.max(steep,Math.abs(F.y[i+1]-F.y[i])/F.step);for(const l of[-F.hw,0,F.hw]){const a=N.spot(i+.5,l,F.id),h=N.y(a.x,a.z);for(const[u,v]of[[.3,0],[0,.3]]){const d=Math.abs(N.y(a.x+u,a.z+v)-h);if(d>jump){jump=d;where=`lane ${F.id} (${F.name}) step ${i} of ${F.n}`}}}}
console.log('steepest',(steep*100).toFixed(1)+'%','largest step within 30 cm',jump.toFixed(3),'m at',where);
// every junction can be reached from the start
const f0=N.field({f:0,s:r.startI});console.log('junctions that cannot be reached:',f0.L.filter((v,i)=>v>1e8&&N.G[i].e.length).length);
// the middle of every lane is free for a car
let shut=0;for(const F of N.P)for(let i=0;i<F.n;i++)if(N.pen(F.x[i],F.z[i]).e>-1.6)shut++;console.log('places in the middle of a street that are too narrow:',shut);
// a simple driver follows the best way to some places
const spots=[...N.aims.map(a=>N.P[a.f-1]),...N.P.filter(F=>F.len>60).filter((F,i,a)=>i%Math.ceil(a.length/(+process.argv[3]||12))===0)];let bad=0;
for(const F of spots){const goal={f:F.id,s:F.n>>1},fd=N.field(goal),P=new Path(N,N.way(fd,0,r.startI,1)),c=new Car(r);c.reset(r.startI,0);let u=0,t=0,hits=0,homes=0,vm=0,still=0,rev=0,backs=0;const h0=c.home.bind(c);c.home=()=>{homes++;h0()};
  for(;t<400&&u<P.n-3;t+=1/60){let b=1e9;for(let j=Math.max(0,Math.floor(u)-2);j<Math.min(P.n,u+12);j++){const d=(P.x[j]-c.p.x)**2+(P.z[j]-c.p.z)**2;if(d<b){b=d;u=j}}const sp=c.speed,T=P.at(u+(3.5+sp*.42)/P.step,0),dx=T.x-c.p.x,dz=T.z-c.p.z,f=c.f||{x:0,z:-1};let vt=24;for(let j=0;j<14;j++)vt=Math.min(vt,Math.sqrt(4.5/Math.max(Math.abs(P.k[P.w(Math.floor(u)+j)]),1e-4)+7*j*P.step));const e=Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz);
    // nose against a wall after a sharp corner: back off and turn, as a person would
    still=Math.abs(sp)<.6&&t>3?still+1:0;if(still>50){still=0;rev=70;backs++}if(rev>0)rev--;
    c.update(1/60,rev>0?{steer:e>0?-1:1,analog:1,gas:0,brake:.8,hand:0}:{steer:Math.max(-1,Math.min(1,e*2.6)),analog:1,gas:sp<vt?.8:0,brake:sp>vt+1?.7:0,hand:0});if(c.hit>.3&&!c.was)hits++;c.was=c.hit>.2;vm=Math.max(vm,sp)}
  const ok=u>=P.n-3;if(!ok||homes||hits>3)bad++;console.log(ok?'ok  ':'FAIL',F.name||'(no name)',`${Math.round(P.len)} m in ${t.toFixed(0)} s, bumps ${hits}, put back ${homes}, backed off ${backs}, left over ${Math.round(N.left(fd,c.o.f||0,c.o.s))} m`,ok?'':`stopped at ${c.p.x|0},${c.p.z|0} lane ${c.o.f}`)}
console.log('done',bad===0);
