// The car: a 1,150 kg body on four sprung wheels, with real tyre grip curves, gears and an engine.
import * as T from '../vendor/three.js';
import {clamp,lerp} from './route.js';
import {wider} from './bridge.js';
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),G=9.81;
export const SPEC={mass:1180,inertia:V(1500,1750,480),wheelbase:2.58,track:1.54,cg:.47,front:1.22,R:.325,
  rest:.30,k:[36000,32000],c:[3300,3000],arb:[13000,10000],
  gears:[-3.4,0,3.45,2.12,1.5,1.16,.93,.76],final:3.9,idle:900,red:7200,
  // engine pull in Nm every 1000 rpm
  torque:[60,130,215,290,310,305,285,245,120],brake:3300,bias:.62,hand:2600,split:.42,drag:.40,down:.55,
  // grip on tarmac and beside it, how far the springs give at rest, and the corners of the body: half width, front, back
  mu:1.12,off:.62,sag:.11,box:[.86,2,1.95]};
export class Car{
  constructor(route,S=SPEC){this.S=S;this.r=route;this.p=V();this.q=new T.Quaternion();this.v=V();this.w=V();this.steer=0;this.gear=2;this.rpm=900;this.auto=true;this.shiftT=0;this.wet=0;this.help=1;this.thr=0;this.brk=0;this.hit=0;
    const b=S.wheelbase-S.front;this.wh=[[-1,-S.front],[1,-S.front],[-1,b],[1,b]].map(([s,z],i)=>({m:V(s*S.track/2,S.R+S.rest-S.sag-S.cg,z),front:i<2,om:0,comp:0,pc:0,rot:0,load:0,slip:0,sa:0,gnd:false,ci:0,o:{},surf:0,P:V()}));
    this.F=V();this.M=V();this.o={};this.reset(route.startI)}
  // f: the number of the second road or open street to stand on, 0 for the main road; back = 1 faces the other way
  reset(i,lat=0,f=0,back=0){const r=this.r;if(!(r.net&&f)){i=r.w(Math.round(i));this.i=i}const s=r.spot(i,lat,f);if(back){s.tx*=-1;s.tz*=-1;s.g*=-1}const tx=s.tx,tz=s.tz;this.p.set(s.x,s.y+SPEC.cg+.02,s.z);
    const f1=V(tx,s.g,tz).normalize(),R=V().crossVectors(f1,V(0,1,0)).normalize(),U=V().crossVectors(R,f1);
    this.q.setFromRotationMatrix(new T.Matrix4().makeBasis(R,U,f1.negate()));this.v.set(0,0,0);this.w.set(0,0,0);this.gear=2;this.steer=0;this.drift=this.held=0;this.loose=false;this.long=0;for(const h of this.wh){h.om=0;h.ci=this.i;h.pc=0;h.o.f=f;h.o.j=s.j}this.o.f=f;this.o.j=s.j;this.r.on(this.p.x,this.p.z,this.i,this.o)}
  // free, off the road: which piece of the road is the nearest one, has the car come to another road, or has it to go back?
  roam(){const r=this.r,p=this.p,m=this.o.out>6&&!r.net?r.nearest(p.x,p.z,4)||r.nearest(p.x,p.z,11):null;if(m){let d=Math.abs(m.i-this.i);if(r.loop)d=Math.min(d,r.n-d);/* a cut may save some way, but not half a lap */this.long=d>r.most?1:0;if(!this.long)this.i=m.i;else if(m.d<r.hw+1&&!(r.deck&&r.deck[m.i])){this.home();this.returned='long';return}}
    if(r.rough){const w=r.rough.lost(p);if(w){this.home();this.returned=w;return}}
    const f=r.join&&r.join(p.x,p.z,p.y);if(f){this.loose=false;this.i=f.i;this.o.f=f.f;this.o.j=f.j;for(const h of this.wh){h.o.f=f.f;h.o.j=f.j;h.ci=f.i}}}
  // back on the street it was on, the same way round
  home(){const o=this.o,f=o.f||0,N=this.r.net;if(!N){this.reset(this.i,clamp(o.lat||0,-3,3),f);return}const back=this.f&&this.f.x*o.tx+this.f.z*o.tz<0?1:0;this.pn=null;this.reset(f?clamp(o.s,1,this.r.lane(f).n-2):o.i,(back?-1:1)*o.hw*.3,f,back)}
  shift(d){const n=clamp(this.gear+d,0,7);if(n===this.gear||this.shiftT>0)return;if(n===0&&this.speed>2)return;this.gear=n;this.shiftT=.16;this.shifted=d}
  get speed(){return this.fwdV||0}
  tq(r){const a=this.S.torque,x=clamp(r/1000,0,7.99),i=x|0;return lerp(a[i],a[i+1],x-i)}
  update(dt,inp){ // small fixed steps keep the springs steady
    this.acc=(this.acc||0)+Math.min(dt,.1);const h=1/300;while(this.acc>=h){this.step(h,inp);this.acc-=h}}
  // something solid at place a (seen from the middle of the car) pushes it back along nx, nz
  push(a,nx,nz,pen,tx,tz){const S=this.S,vc=this.vc.crossVectors(this.w,a).add(this.v),vn=vc.x*nx+vc.z*nz;
    this.p.x+=nx*pen*.25;this.p.z+=nz*pen*.25;if(vn<0){const im=-vn*1.25*S.mass*.42;const rn=a.x*nz-a.z*nx;this.v.x+=nx*im/S.mass;this.v.z+=nz*im/S.mass;this.w.y+=clamp(-rn*im/S.inertia.y*.8,-1.2,1.2);const vt=this.v.x*tx+this.v.z*tz,fr=clamp(-vt,-1,1)*Math.min(Math.abs(vn)*.18,1.5);this.v.x+=tx*fr;this.v.z+=tz*fr;if(-vn>.8)this.hit=Math.max(this.hit,clamp(-vn/9,.1,1))}}
  // the racing cars of the finals: the front wheels always look a little further than the way the car moves, so they grip at once and
  // never too much, and the body follows without swinging. Hold a side in a bend and the tail comes round into a drift by itself:
  // the wheels keep looking along the road, so the way the car takes stays the same.
  quick(dt,inp,vf,slide,slow){const S=this.S,s=inp.steer,b=clamp((vf-3)/9,0,1),grip=S.mu*G+S.down*S.mu*vf*vf/S.mass,edge=S.quick*lerp(1,.66,clamp(vf/80,0,1)),r=-this.w.dot(this.u);let gnd=0;for(const h of this.wh)gnd+=h.gnd?.25:0;
    const load=Math.abs(r)*vf/grip;this.held=Math.abs(s)>.85&&vf>13&&gnd===1?Math.min(1.5,(this.held||0)*(this.heldS===Math.sign(s)?1:0)+dt):0;this.heldS=Math.sign(s);
    const to=s*(inp.hand?.42:.34*clamp((this.held-.38)/.55,0,1)*clamp(load*1.6-.35,0,1))*clamp((vf-10)/8,0,1)*lerp(1,.55,clamp((vf-35)/50,0,1)),d=this.drift||0,v=clamp((to-d)*(Math.abs(to)<Math.abs(d)?6:4),-1.6,1.6);this.drift=Math.abs(d+v*dt)<1e-4&&!to?0:d+v*dt;
    // how fast the body should turn: as much as the grip can carry, and back in line with the way it moves
    const inl=slide+d,want=s*grip*.86/Math.max(vf,9)-inl*3.2*b*0+v,spin=clamp((want-r)*14-(inl+s*edge*.35)*-9,-9,9)*b*gnd;
    return[lerp(slow,clamp(Math.atan2(this.v.dot(this.rt)+r*S.front,vf)+s*edge,-.6,.6),b),lerp(3,9,b),spin]}
  step(dt,inp){
    const S=this.S,q=this.q,fwd=this.f=(this.f||V()).set(0,0,-1).applyQuaternion(q),right=this.rt=(this.rt||V()).set(1,0,0).applyQuaternion(q),up=this.u=(this.u||V()).set(0,1,0).applyQuaternion(q);
    const vf=this.fwdV=this.v.dot(fwd),sp=Math.abs(vf);
    // pedals: in automatic, holding the brake at a stop selects reverse
    let th=inp.gas,br=inp.brake;
    if(this.auto){if(this.gear===0){if(inp.gas>.1&&vf>-1){this.gear=2}else{th=inp.brake;br=inp.gas}}else if(inp.brake>.1&&vf<.6&&inp.gas<.1){this.gear=0;th=inp.brake;br=0}}
    this.thr+=clamp(th-this.thr,-dt*9,dt*6);this.brk+=clamp(br-this.brk,-dt*12,dt*8);
    // steering: less lock at speed, so keys and thumbs stay easy to use
    const lock=lerp(.56,.075,clamp(sp/52,0,1)**.6),want=inp.steer*lock*(inp.analog?1.25:1);
    const slide=this.v.length()>4?Math.atan2(this.v.dot(right),Math.max(sp,1)):0;
    let tgt=clamp(want+(vf>4?slide*.55*this.help:0),-.6,.6),rate=(inp.analog?6:2.6)*(1-.45*clamp(sp/50,0,1)),spin=0;
    if(S.quick&&vf>3)[tgt,rate,spin]=this.quick(dt,inp,vf,slide,tgt);else if(S.quick)this.drift=this.held=0;
    this.steer+=clamp(tgt-this.steer,-dt*rate,dt*rate);
    // engine and gearbox
    const ratio=S.gears[this.gear]*S.final,W=this.wh,drv=(W[0].om+W[1].om)/2*S.split+(W[2].om+W[3].om)/2*(1-S.split);
    let er=Math.abs(drv*ratio)*9.549;const clutch=this.gear!==1&&er<2600&&this.thr>.05;const free=this.gear===1||this.shiftT>0;
    let tr=free?lerp(S.idle,S.red,this.thr*.9):clutch?Math.max(er,lerp(1100,3600,this.thr)):Math.max(er,S.idle);this.rpm+=(tr-this.rpm)*Math.min(1,dt*(free?7:22));
    this.shiftT=Math.max(0,this.shiftT-dt);let eng=0;
    if(!free){eng=this.thr*this.tq(this.rpm);if(this.rpm>S.red)eng=0;if(!clutch)eng-=(1-this.thr)*(18+this.rpm*.006);this.limit=this.rpm>S.red-60}
    if(this.auto&&this.shiftT<=0&&this.gear>=2){const g=this.gear,upR=lerp(3300,6800,this.thr**1.3),dn=lerp(1500,3900,this.thr);const air=W.every(w=>!w.gnd);
      this.hold=Math.max(0,(this.hold||0)-dt);if(!air&&this.hold<=0){if(er>upR&&g<7&&this.maxSlip<.35){this.gear++;this.shiftT=.15;this.shifted=1;this.hold=.6}else if(g>2&&er<dn&&er*S.gears[g-1]/S.gears[g]<6300){this.gear--;this.shiftT=.12;this.shifted=-1;this.hold=.35}}}
    const axT=eng*ratio*.9;
    this.F.set(0,-S.mass*G,0);this.M.set(0,0,0);if(spin)this.M.addScaledVector(up,-spin*S.inertia.y);const turned=this.drift||0;let ms=0;const drag=S.drag*this.v.length();this.F.addScaledVector(this.v,-drag);this.F.y-=S.down*vf*vf;
    const vlen=this.v.length();
    // off the road, the nearest part of it is the one that counts
    if(this.loose&&(this.look=(this.look||0)+1)%10===0)this.roam();
    // springs
    for(const h of W){h.mw=(h.mw||V()).copy(h.m).applyQuaternion(q);const px=this.p.x+h.mw.x,py=this.p.y+h.mw.y,pz=this.p.z+h.mw.z,o=this.r.on(px,pz,this.loose&&!h.o.f?this.i:h.ci,h.o);h.ci=o.i;const al=Math.abs(o.lat),out=o.out;
      let y=o.y-Math.min(1.5,Math.max(0,out))*.02;h.surf=out>.15?1:0;if(h.surf)y+=o.far?0:this.r.city?.07:Math.sin(px*1.9)*Math.cos(pz*2.3)*.022;else y+=Math.sin(o.s*5.1+al)*.0025;
      const len=S.rest+S.R,d=(py-y)*Math.max(up.y,.3);h.pc=h.comp;h.comp=clamp(len-d,0,S.rest+.03);h.gnd=d<len}
    for(let a=0;a<4;a+=2){const A=W[a],B=W[a+1],e=a/2,ar=(A.comp-B.comp)*S.arb[e];for(const[h,s]of[[A,1],[B,-1]]){let f=0;if(h.gnd){f=h.comp*S.k[e]+(h.comp-h.pc)/dt*S.c[e]*((h.comp>h.pc)?.75:1.1)+s*ar;if(h.comp>S.rest-.03)f+=(h.comp-S.rest+.03)*250000}h.load=clamp(f,0,16000)}}
    for(let k=0;k<4;k++){const h=W[k];const drvT=axT*(h.front?S.split:1-S.split)/2;let bt=this.brk*S.brake*(h.front?S.bias:1-S.bias)/2*2*.5+(h.front?0:inp.hand*S.hand/2);
      const o=h.o,n=this.N=(this.N||V()).set(-(o.far?o.gx:o.tx*o.g),1,-(o.far?o.gz:o.tz*o.g)).normalize(),st=h.front?this.steer*(1+(k===0?-1:1)*-this.steer*.12):turned?-turned:0;
      const wf=this.wf=(this.wf||V()).copy(fwd).multiplyScalar(Math.cos(st)).addScaledVector(right,Math.sin(st));wf.addScaledVector(n,-wf.dot(n)).normalize();const wr=this.wr=(this.wr||V()).crossVectors(wf,n);
      const c=this.C=(this.C||V()).copy(h.mw);c.y-=(S.rest+S.R-h.comp);const vc=this.vc=(this.vc||V()).crossVectors(this.w,c).add(this.v);
      const vx=vc.dot(wf),vy=vc.dot(wr),I=1.25+(h.front?1.1:1.1)*Math.abs(ratio)*.03;let Fx=0,Fy=0,ds=0;
      const den=Math.max(Math.abs(vx),2.2);
      if(h.load>0){const wetk=1-this.wet*(h.surf?.25:.3),mu=(h.surf?(this.r.city?.86*S.mu/1.12:S.off):S.mu)*wetk*(1.06-h.load/90000),B=h.surf&&!this.r.city?6:lerp(11,8,this.wet);
        let sx=(h.om*S.R-vx)/den,sy=-vy/den;
        // driver helps: stop the wheels locking or spinning
        if(this.help&&this.brk>.1&&sx<-.13&&sp>3&&!inp.hand)bt*=.12;
        const s=Math.hypot(sx,sy)+1e-6,D=mu*h.load,m=Math.sin(1.42*Math.atan(B*s)),k0=D*m/s;Fx=k0*sx;Fy=k0*sy;ds=D*B*1.42/(1+(B*s)**2);h.slip=s*clamp(vlen/4+Math.abs(h.om*S.R)/6,0,1);h.sa=h.front||!turned?sy:sy+turned*1.4;ms=Math.max(ms,Math.abs(sx));
        this.F.addScaledVector(n,h.load);this.T1=(this.T1||V()).copy(wf).multiplyScalar(Fx-(h.surf&&!this.r.city?h.load*.05:h.load*(o.sand?.16+Math.min(.6,Math.abs(vx)*.03):.012))*Math.sign(vx)*Math.min(1,Math.abs(vx))).addScaledVector(wr,Fy);this.F.add(this.T1);
        this.T2=(this.T2||V()).copy(this.T1).addScaledVector(n,h.load);const arm=this.A=(this.A||V()).copy(c);arm.y+=.1;this.M.add(this.T3=(this.T3||V()).crossVectors(arm,this.T2))}else h.slip=0;
      // wheel spin, solved so that it stays steady at any speed
      const cut=this.help&&!clutchSlow(sp)&&h.slip>.22&&this.thr>.1?.45:1,stiff=dt*S.R*S.R*ds/den;let om=h.om+(dt*(drvT*cut-Fx*S.R))/(I+stiff);const db=dt*bt/(I+stiff*.6);om=Math.abs(om)<=db?(bt>0?0:om):om-Math.sign(om)*db;h.om=om;h.rot+=om*dt}
    this.maxSlip=ms;
    // stay inside the road edge: barriers, walls and banks
    const o=this.r.on(this.p.x,this.p.z,this.i,this.o);this.i=o.i;const rim=o.wall!=null?o.wall-.35:this.r.city?1.35:2.1;this.hit*=1-dt*5;const open=this.r.gap,R0=this.r;let out=0;
    if(R0.posts&&!o.f&&!this.loose)for(const q of R0.posts)if(Math.abs(q[0]-o.i)<2){const x=this.p.x-q[2],z=this.p.z-q[3],u=x*fwd.x+z*fwd.z,v=x*right.x+z*right.z;if(Math.abs(u)<2.1&&Math.abs(v)<1.05){const s=Math.sign(v)||1,side=1.05-Math.abs(v)<2.1-Math.abs(u);side?this.push(this.A.set(-x,0,-z),right.x*s,right.z*s,1.05-Math.abs(v),fwd.x,fwd.z):this.push(this.A.set(-x,0,-z),fwd.x*Math.sign(u),fwd.z*Math.sign(u),2.1-Math.abs(u),right.x,right.z)}}
    for(let c=0;c<4;c++){const a=this.A.set(c%2?S.box[0]:-S.box[0],0,c<2?-S.box[1]:S.box[2]).applyQuaternion(q),lx=-o.tz*a.x+o.tx*a.z,N=this.r.net&&this.r.net.pen(this.p.x+a.x,this.p.z+a.z,this.pn||(this.pn={}));let lat=o.lat+lx,pen=N?N.e:Math.abs(lat)-o.hw-rim-(R0.bridge&&!o.f&&!this.loose?wider(R0,{i:o.i,lat}):0),tx=o.tx,tz=o.tz;if(N&&pen>0){lat=1;tx=N.nz;tz=-N.nx}
      // at a junction the other road is open too
      if(pen>0&&o.near){const t=this.r.other(this.p.x+a.x,this.p.z+a.z,o),e=t?Math.abs(t.lat)-t.hw-rim:1e9;if(e<pen){pen=e;lat=t.lat;tx=t.tx;tz=t.tz}}
      // the edge of the road is open: a car that went out there is free until it is back on a road
      if(pen>0&&(open||N&&R0.rough)){if(!this.loose&&N)this.loose=true;if(!this.loose){const k=2*this.r.w(o.i+Math.round((o.tx*a.x+o.tz*a.z)/this.r.step))+(lat>0?1:0);if(o.f||open[k]){this.loose=true;if(o.f){const m=this.r.nearest(this.p.x,this.p.z,4);if(m)this.i=m.i;o.f=0;for(const h of W){h.o.f=0;h.ci=this.i}}}}if(this.loose){out=1;continue}}
      if(pen>0){const s=Math.sign(lat);this.push(a,tz*s,-tx*s,pen,tx,tz)}}
    if(this.loose){if(!out){this.loose=false;this.long=0}else if(this.r.rough){const R=this.r.rough;R.touch(this.p,fwd.x/Math.hypot(fwd.x,fwd.z),fwd.z/Math.hypot(fwd.x,fwd.z),(x,z,nx,nz,d,s)=>R.broke(this,s,this.p.x+x,this.p.z+z,nx,nz)||this.push(this.A.set(x,0,z),nx,nz,d,-nz,nx));const l=R.limit(this.p.x,this.p.z,this.lm||(this.lm={}));if(l.e>0)this.push(this.A.set(0,0,0),l.nx,l.nz,Math.min(l.e,.3),-l.nz,l.nx);
      // water slows the car down, the deeper the more
      if(R.r.lk||R.r.ponds){const Y=R.wet(this.p.x,this.p.z),d=Y===null?0:clamp(Y-this.p.y+.45,0,1);this.wade=d;if(d>0){const k=1-dt*d*2.2;this.v.x*=k;this.v.z*=k}}}}else this.wade=0;
    // move
    this.v.addScaledVector(this.F,dt/S.mass);const lm=this.M.applyQuaternion(this.qi=(this.qi||new T.Quaternion()).copy(q).invert());this.w.add(this.A.set(lm.x*dt/S.inertia.x,lm.y*dt/S.inertia.y,lm.z*dt/S.inertia.z).applyQuaternion(q));this.w.multiplyScalar(1-dt*.35);
    // a car that stands still with no pedal pressed stays where it is, also on a hill
    if(sp<.5&&vlen<.6&&this.thr<.05&&(this.brk>.05||inp.hold||inp.gas<.05&&inp.brake<.05)){this.v.multiplyScalar(1-dt*20);if(vlen<.2){this.v.x*=.3;this.v.z*=.3}this.w.multiplyScalar(1-dt*8)}
    this.p.addScaledVector(this.v,dt);const wq=this.wq=(this.wq||new T.Quaternion()).set(this.w.x*dt/2,this.w.y*dt/2,this.w.z*dt/2,0).multiply(q);q.x+=wq.x;q.y+=wq.y;q.z+=wq.z;q.w+=wq.w;q.normalize();
    if(up.y<.35||this.p.y<o.y-1||!isFinite(this.p.x)||this.pn&&this.pn.e>6&&!this.loose)this.home()}
}
const clutchSlow=v=>v<3;
