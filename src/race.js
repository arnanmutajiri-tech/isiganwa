// A race against other cars: computer drivers or friends online. Handles places, nitro and bumps.
import * as T from '../vendor/three.js';
import {clamp,lerp,hash} from './route.js';
import {SPEC} from './physics.js';
import {rivalCar} from './car-model.js';
import {RACER} from './formula.js';
import {CARS,KINDS,kindOf,paints,shape} from './garage.js';
import {flames} from './look.js';
import {Lights,GIVES,tune} from './nitro.js';
const NAMES=['Keza','Manzi','Ineza','Shema','Teta'],V=(...a)=>new T.Vector3(...a);
const label=(txt,col)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='700 40px Saira,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='rgba(0,0,0,.7)';x.strokeText(txt,128,32,240);x.fillStyle=col==='#f2b705'?col:'#fff';x.fillText(txt,128,32,240);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(2.4,.6,1);s.position.y=1.75;s.renderOrder=7;return s};

export class Racer{
  constructor(race,o){Object.assign(this,{race,id:o.id,name:o.name,color:o.color,kind:o.kind===RACER?RACER:kindOf(o.kind),me:!!o.me,car:o.car||null,net:!!o.net,T:o.car?tune(o.up):{...tune(),fill:.65},skill:o.skill||1});this.p=V();this.f=V(0,0,-1);this.vel=V();
    this.out=this.kind===RACER?{tall:-.1,flame:[.245,.28],thin:.1}:shape(this.kind)||{};this.tall=this.out.tall||0;this.fl=flames();race.P.root.add(this.fl);
    if(!this.me){this.m=rivalCar(o.color,this.kind);race.root.add(this.m.group);const l=label(o.name,'#fff');l.position.y+=this.tall;this.m.group.add(l);this.buf=[]}this.reset(0,0)}
  reset(s,lat){Object.assign(this,{s,lat,fk:0,pick:0,v:0,vl:0,yaw:0,spin:0,boost:0,fuel:.35,tow:0,air:0,slid:0,press:0,want:0,dry:0,by:{},end:null,lane:lat,think:1+Math.random()*2,rot:0,ps:s,brk:0})}
  // ---- the nitro tank: 1 is full. It fills a little by itself, and much faster by driving well
  give(n,why){const was=this.fuel;this.fuel=Math.min(1,this.fuel+n*this.T.fill);if(this.me&&why)this.race.on('gain',why,Math.round((this.fuel-was)*100),this)}
  tank(dt,go){const R=this.race,st=R.r.step,v=Math.abs(this.v);this.tow=0;if(!go||this.end!=null){this.want=0;return}
    for(const o of R.all){if(o===this||o.end!=null)continue;let d,side;if(this.path||R.G){const dx=o.p.x-this.p.x,dz=o.p.z-this.p.z;if(dx*dx+dz*dz>900)continue;const l=Math.hypot(this.f.x,this.f.z)||1;d=(dx*this.f.x+dz*this.f.z)/l;side=Math.abs(-dx*this.f.z+dz*this.f.x)/l}else{if(o.fk!==this.fk)continue;d=(o.s-this.s)*st;side=Math.abs(o.lat-this.lat)}
      // in the wind of the car in front
      if(d>3&&d<24&&side<1.6&&v>18)this.tow=Math.max(this.tow,1-(d-3)/30);
      // a close pass: from behind to in front, less than a car's width between the doors, and without touching
      const w=this.by[o.id]||(this.by[o.id]={d,t:-9});if(this.car&&this.car.hit>.12&&Math.abs(d)<6)w.t=R.t;if(w.d>0&&d<=0&&w.d<6&&side<3.3&&v>12&&v-o.v>1&&R.t-w.t>5){w.t=R.t;this.give(GIVES.pass,'Close pass')}w.d=d}
    let up=(v>5?GIVES.rest:0)+this.tow*GIVES.tow;
    if(this.car){const c=this.car,g=c.wh.some(h=>h.gnd),sp=c.v.length();
      if(!g)this.air+=dt;else{if(this.air>.35&&sp>8)this.give(GIVES.jump*Math.min(1.6,.6+this.air),'Jump');this.air=0}
      // a drift: the car slides sideways while it goes forward
      const a=g&&sp>9&&c.speed>4?Math.abs(Math.atan2(c.v.dot(c.rt),c.speed)):0;if(a>.13&&c.hit<.15){this.slid+=dt;this.still=0;up+=GIVES.drift*Math.min(1.5,a/.25)}else if(this.slid&&(this.still=(this.still||0)+dt)>.3){if(this.slid>.6&&this.me)R.on('gain','Drift',0,this);this.slid=0}}
    if(this.want&&this.fuel>.02&&!(this.dry&&this.fuel<.1)){if(this.boost<=0)R.on('nitro',0,this,this);this.dry=0;this.boost=.12;this.fuel-=dt/this.T.secs;if(this.fuel<=.02)this.dry=1}else this.fuel+=up*this.T.fill*dt;this.fuel=clamp(this.fuel,0,1)}
  // which road: the main one (0) or a second road. The computer drivers choose at each junction, a player just drives there
  road(){const r=this.race.r;if(this.path||!r.forks.length)return;const f=r.forkAt(this.s);if(this.me){this.fk=this.car.o.f||0;return}if(this.net){if(!f)this.fk=0;return}
    const next=f||r.forkAt(this.s+22);if(!next)this.pick=0;else if(!this.pick)this.pick=Math.random()<.42?next:-1;this.fk=f&&this.pick===f?f:0}
  get F(){return this.path?null:this.fk?this.race.r.forks[this.fk-1]:null}
  // how sharp the road is j steps ahead
  bend(j){if(this.path)return Math.abs(this.path.k[this.path.w(Math.floor(this.race.along(this))+j)]);const r=this.race.r,F=this.F||r.forks[this.pick-1];if(F){const q=F.j(r.w(Math.floor(this.s)))+j*r.step/F.step;if(q>=0)return Math.abs(q<F.n?F.k[q|0]:r.k[r.w(Math.round(F.b+(q-F.n)*F.step/r.step))])}return Math.abs(r.k[r.w(Math.floor(this.s)+j)])}
  // the jump of a car that has no springs of its own: over the edge of the ramp it flies until the ground comes up to meet it
  leap(q,dt){const F=this.F,J=F&&F.jump,s=this.s%this.race.r.n;if(!J){this.fly=0;return}const u=F.j(s)*F.step-J.lip;if(this.last<0&&u>=0&&u<9&&this.v>7)this.fly=[this.top,this.climb,.12];this.last=u;
    if(this.fly&&dt){const f=this.fly;f[1]-=9.81*dt;f[0]+=f[1]*dt;if(f[0]<=q.y||u>90)this.fly=0;else{q.y=f[0];q.g=clamp(f[1]/Math.max(this.v,8),-.3,.3)*.5}}
    else if(!this.fly){if(dt)this.climb=u<0&&u>-4?this.v*q.g:0;this.top=q.y}
    // loose sand slows them too
    if(!this.fly&&!this.net&&u>1.5&&u<J.sand&&dt)this.v=Math.max(5,this.v-dt*(2+this.v*.3))}
  // the edge for the middle of a car
  get edge(){if(this.path)return this.path.hw[this.path.w(Math.round(this.race.along(this)))];const F=this.F;return F?F.hw:this.race.r.hw}
  // computer driver
  drive(dt,go){if(this.race.lesson)return this.follows(dt,go);const r=this.race.r,st=r.step,me=this.race.me;this.brk=0;this.ko=Math.max(0,(this.ko||0)-dt);
    if(this.end!=null){this.v=Math.max(0,this.v-dt*5)}else if(go){let vt=78;const k0=this.skill;for(let j=0;j<44;j+=2){const k=this.bend(j);vt=Math.min(vt,Math.sqrt(8.6*k0*k0/Math.max(k,1e-4)+13*j*st))}
      const gap=(me.s-this.s)*st;vt*=clamp(1+gap/1400,this.race.ai.lo,this.race.ai.hi);let ac=Math.min(6.4,(185*k0+clamp(gap,-150,300)*.12)/Math.max(this.v,4))-.0004*this.v*this.v;if(this.boost>0){ac+=9;vt=Math.max(vt,Math.min(vt*1.25,82))}
      if(this.v<vt)this.v=Math.min(vt,this.v+ac*dt);else{this.v=Math.max(vt,this.v-10*dt);this.brk=this.v>vt+.5?1:0}
      // choose a lane: go for a light, go round slower cars
      const lim=this.edge-1.05;this.think-=dt;if(this.think<=0){this.think=1.5+Math.random()*3;this.lane=(Math.random()*2-1)*lim*.8}
      let want=this.lane;const P=this.race.P,row=P.next(this.s);if(this.race.lights&&this.fuel<.85&&row<P.rows&&P.side(row)===(r.forkAt(P.at(row))?this.fk:0)&&(P.at(row)-this.s)*st<70){let b=9;for(let k=0;k<3;k++)if(P.free(row,k)){const l=P.lat(row,k),d=Math.abs(l-this.lat);if(d<b){b=d;want=clamp(l,-lim,lim)}}}
      for(const o of this.race.all){if(o===this||o.fk!==this.fk||this.path&&(o.p.x-this.p.x)**2+(o.p.z-this.p.z)**2>900)continue;const d=(o.s-this.s)*st;if(d>0&&d<6+Math.max(0,this.v-o.v)*1.6&&Math.abs(o.lat-this.lat)<2.3){want=o.lat+(o.lat>0?-2.5:2.5);if(Math.abs(o.lat-this.lat)<1.9&&d<6)this.v=Math.min(this.v,Math.max(o.v-.5,2))}}
      want=clamp(want,-lim,lim);this.vl+=clamp(clamp((want-this.lat)*1.3,-3.4,3.4)*clamp(this.v/14,0,1)-this.vl,-dt*(this.ko>0?3:9),dt*(this.ko>0?3:9))}
    else{this.v=0;this.vl=0}
    this.lat+=this.vl*dt;const e=this.edge-.7;if(Math.abs(this.lat)>e){this.lat=clamp(this.lat,-e,e);this.vl*=-.3}
    this.s+=this.v*dt/st*(this.F?this.F.scale:1);this.road();const yt=Math.atan2(this.vl,Math.max(this.v,6));this.yaw+=(yt-this.yaw)*Math.min(1,dt*7);
    // they use their nitro where the road is straight, the good ones as soon as they have some
    if(go&&this.end==null){let clear=1;for(let j=0;j<26;j+=3)if(Math.abs(this.bend(j))>.006){clear=0;break}this.want=clear&&(this.s-this.race.me.s)*this.race.r.step<60&&this.v>14&&(this.want?this.fuel>.03:this.fuel>this.race.ai.save+.25*Math.abs(Math.sin(this.s*.013+this.think)))?1:0}}
  // in the lesson: stay at the asked distance from the player, in their lane
  follows(dt,go){const m=this.race.me,st=this.race.r.step,g=this.race.want?this.race.want(this):100,off=m.s+g/st-this.s;this.brk=0;this.v=go?clamp(m.v+off*st*.45,0,74):0;if(Math.abs(off*st)>60)this.s+=off*Math.min(1,dt*.8);const side=this.race.beside&&this.race.beside(this)?(this.sd=Math.abs(m.lat)>1||!this.sd?m.lat>0?-1:1:this.sd)*2.7:0;this.vl=clamp((clamp(m.lat+side,-3.4,3.4)-this.lat)*1.2,-2.5,2.5);this.lat+=this.vl*dt;this.s+=this.v*dt/st;this.yaw+=(Math.atan2(this.vl,Math.max(this.v,6))-this.yaw)*Math.min(1,dt*7)}
  // friend's car: move smoothly between the places they send
  follow(now){const b=this.buf;if(!b.length)return;const t=now-130;while(b.length>2&&b[1].t<=t)b.shift();const a=b[0],c=b[1];let s,lat,v,y;if(c&&t>=a.t){const k=clamp((t-a.t)/Math.max(1,c.t-a.t),0,1);s=lerp(a.s,c.s,k);lat=lerp(a.lat,c.lat,k);v=lerp(a.v,c.v,k);y=lerp(a.yaw,c.yaw,k);if(k===1){const e=Math.min(.35,(t-c.t)/1000);s+=c.v*e/this.race.r.step}}else{const e=clamp((t-a.t)/1000,0,.35);s=a.s+a.v*e/this.race.r.step;({lat,v,yaw:y}=a)}
    this.s=s;this.lat=lat;this.v=v;this.yaw=y}
  place(dt){const q=this.race.P.where(this.s,this.lat,this.fk,this);if(!this.me)this.leap(q,dt);if(!this.me){this.p.set(q.x,q.y+SPEC.cg,q.z);const a=Math.atan2(q.tx,-q.tz)+this.yaw+this.spin;this.spin*=Math.exp(-dt*2.2);const g=q.g*Math.cos(this.yaw);this.f.set(Math.sin(a),g,-Math.cos(a)).normalize();const R=V().crossVectors(this.f,V(0,1,0)).normalize(),U=V().crossVectors(R,this.f);const m=this.m,G=m.group;G.position.copy(this.p);G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(R,U,this.f.clone().negate()));G.rotateZ(clamp(-this.vl*.02,-.05,.05));this.rot+=this.v*dt/SPEC.R;for(let i=0;i<4;i++){m.wheels[i].spin.rotation.x=-this.rot;if(i<2)m.wheels[i].rotation.y=-clamp(this.vl*.05,-.4,.4)}m.tail.emissiveIntensity=this.brk?6:1;this.vel.set(q.tx*this.v,0,q.tz*this.v)}
    // a short flame on every fast gear change
    if(this.me&&this.car.shifted){if(this.car.shifted===1&&this.car.thr>.6&&this.v>14)this.pop=.17;this.car.shifted=0}this.pop=Math.max(0,(this.pop||0)-dt);const F=this.fl;F.visible=this.boost>0||this.pop>0;if(F.visible){F.position.copy(this.p);F.quaternion.copy(this.me?this.car.q:this.m.group.quaternion);F.scale.z=this.boost>0?1:.42+this.pop;if(this.out.thin)F.scale.x=this.out.thin;if(this.out.flame){F.translateY(this.out.flame[0]);F.translateZ(this.out.flame[1])}}
  }
}
export class Race{
  constructor(o){Object.assign(this,o);this.r=o.route;this.lights=o.lights!==false;this.ai=o.ai||{k:1,lo:.9,hi:1.07,save:.5};this.root=new T.Group();o.scene.add(this.root);this.P=this.road(o);if(!this.lights)this.P.rows=0;this.t=0;
    this.cast(o);this.grid()}
  // who is in the race: you, a second player, and the others
  cast(o){
    this.me=new Racer(this,{id:o.myId||'me',name:o.myName||'You',color:CARS[kindOf(o.kind)].color,kind:o.kind,me:true,car:o.car,up:o.up});this.all=[this.me];if(o.duo)this.all.push(new Racer(this,{id:'two',me:true,...o.duo}));this.own=this.all.slice();
    // the computer takes the other cars, and one more of the kind that is most like yours
    const kinds=o.friends?o.friends.map(f=>f.car):[...KINDS.filter(k=>k!==this.me.kind),this.me.kind==='intashya'?'umusambi':'intashya'],cols=paints([{kind:this.me.kind},...kinds.map(kind=>({kind}))]).slice(1);
    if(o.duo){}else if(o.friends)o.friends.forEach((f,i)=>this.all.push(new Racer(this,{...f,car:null,kind:kinds[i],color:cols[i],net:true})));else for(let i=0;i<(o.rivals??5);i++)this.all.push(new Racer(this,{id:'r'+i,name:NAMES[i],kind:kinds[i],color:cols[i],skill:[.97,.93,.89,.85,.81][i]*this.ai.k}))}
  road(o){return new Lights(o.scene,o.route,o.seed||1)}
  // starting grid: two by two, you at the back against the computer, in room order against friends
  grid(){const n=this.all.length,order=this.friends?[...this.all].sort((a,b)=>a.id<b.id?-1:1):[...this.all.slice(1),this.me];order.forEach((c,i)=>{c.reset(this.r.startI-1-1.5*(i>>1),(i%2?1:-1)*this.r.hw*.45);c.gridS=c.s;if(c.car)this.seat(c);if(c.buf)c.buf.length=0});this.P.clear();this.t=0;for(const c of this.all)c.place(0)}
  seat(c){const i=Math.round(c.s),car=c.car;car.reset(i,c.lat);const d=(c.s-i)*this.r.step,k=this.r.w(i);car.p.x+=this.r.tx[k]*d;car.p.z+=this.r.tz[k]*d}
  ahead(c){let b=null;for(const o of this.all)if(o!==c&&o.end==null&&o.s>c.s&&(!b||o.s<b.s))b=o;return b}
  behind(c){let b=null;for(const o of this.all)if(o!==c&&o.end==null&&o.s<c.s&&(!b||o.s>b.s))b=o;return b}
  order(){return[...this.all].sort((a,b)=>a.end!=null&&b.end!=null?a.end-b.end:a.end!=null?-1:b.end!=null?1:b.s-a.s)}
  get rank(){return this.order().indexOf(this.me)+1}
  goal(){return this.r.loop?this.r.startI+this.r.n*this.r.laps:this.r.endI}
  // where I am, measured along the road (on a lap it keeps counting past the line)
  track(m){const car=m.car,o=car.o;let d=(o.s??m.s)-m.s;if(this.r.loop){d%=this.r.n;if(d>this.r.n/2)d-=this.r.n;if(d<-this.r.n/2)d+=this.r.n}m.s+=d;m.lat=o.lat||0;m.fk=o.f||0;m.v=car.speed;m.p.copy(car.p);m.f.copy(car.f||m.f);m.vel.copy(car.v);m.yaw=Math.atan2(o.tx*m.f.z-o.tz*m.f.x,o.tx*m.f.x+o.tz*m.f.z)}
  update(dt,go,time){this.t+=dt;const r=this.r;for(const c of this.own)this.track(c);
    for(const c of this.all){c.boost=Math.max(0,c.boost-dt);if(c.me)c.want=c.press&&go&&c.end==null?1:0;if(c.net)c.follow(performance.now());else{if(!this.lesson||c.me)c.tank(dt,go);if(!c.me)c.drive(dt,go)}
      if(go&&!c.net){const g=this.lights&&c.end==null&&this.P.touch(c.ps,c.s,c.lat,c.fk,c);if(g&&(c.me||c.fuel<.9&&(c.s-this.me.s)*r.step<60)){this.P.take(g.row,g.k);c.give(GIVES.light,'Nitro');if(c.me){this.on('got',null,null,c);this.send&&this.send({t:'pick',r:g.row,k:g.k})}}if((!c.me||this.duo)&&c.end==null&&c.s>=this.goal()){c.end=time;if(c.me)this.on('home',null,null,c)}}c.ps=c.s;
      if(c.boost>0){const b=c.f;for(const s of[-.5,.5])this.P.trail({x:c.p.x-b.x*2.1-b.z*s,y:c.p.y-.2,z:c.p.z-b.z*2.1+b.x*s},c.vel)}}
    for(const c of this.own)this.contact(c);this.apart();for(const c of this.all)c.place(dt);
    for(const me of this.own){const car=me.car;if(me.boost>0&&car.v.length()<(this.top||84))car.v.addScaledVector(car.f,(this.push||me.T.push)*dt)}}
  contact(me){const L=this.all;const pts=c=>[1.05,-1.05].map(k=>[c.p.x+c.f.x*k,c.p.z+c.f.z*k]);
    for(const o of L){if(o===me||o.car&&me!==this.me||Math.abs(o.p.x-me.p.x)>6||Math.abs(o.p.z-me.p.z)>6||Math.abs(o.p.y-me.p.y)>2.6)continue;const A=pts(me),B=pts(o);let best=0,nx=0,nz=0,ax=0,az=0;for(const a of A)for(const b of B){const dx=a[0]-b[0],dz=a[1]-b[1],d=Math.hypot(dx,dz)||.01,p=1.86-d;if(p>best){best=p;nx=dx/d;nz=dz/d;ax=a[0]-me.p.x;az=a[1]-me.p.z}}
      if(!best)continue;const car=me.car,k=o.net?.45:.5;car.p.x+=nx*best*k;car.p.z+=nz*best*k;const rv=(car.v.x-o.vel.x)*nx+(car.v.z-o.vel.z)*nz;if(rv<0){const j=-rv*(o.net?.35:.6);car.v.x+=nx*j;car.v.z+=nz*j;car.w.y+=clamp((az*nx-ax*nz)*j*.35,-.9,.9);if(-rv>2)car.hit=Math.max(car.hit,clamp(-rv/14,.1,.7))}
      if(o.car){const b=o.car;b.p.x-=nx*best*.5;b.p.z-=nz*best*.5;if(rv<0){const j=-rv*.6;b.v.x-=nx*j;b.v.z-=nz*j;b.w.y+=clamp((nx-nz)*j*.1,-.6,.6);if(-rv>2)b.hit=Math.max(b.hit,clamp(-rv/14,.1,.7))}}else if(!o.net){const r=this.r,q=this.P.where(o.s,o.lat,o.fk,o),side=-(nx*-q.tz+nz*q.tx),along=-(nx*q.tx+nz*q.tz);o.lat+=side*best*.5;o.s+=along*best*.5/r.step;if(rv<0){o.vl+=clamp(side*-rv*1.1,-10,10);o.v=Math.max(0,o.v+along*-rv*.55);if(-rv>5.5&&Math.abs(o.spin)<1&&!(o.ko>0)){/* knocked out of the way: once round and on again */o.ko=1.5;o.spin+=6.283*(side<0?1:-1);o.v*=.72;me.give(GIVES.knock,'Knock-out')}else o.spin+=clamp(side*rv*.03,-.3,.3)}}}
  }
  apart(){const L=this.all;for(let i=1;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.fk!==b.fk||a.net||b.net||a.car||b.car)continue;const ds=Math.abs(a.s-b.s)*this.r.step,dl=a.lat-b.lat;if(ds<3.9&&Math.abs(dl)<1.95){const p=(1.95-Math.abs(dl))*.12*(dl<0?-1:1);a.lat+=p;b.lat-=p}}}
  // ---- friends
  packet(){const m=this.me;return[Math.round(performance.now()),+m.s.toFixed(3),+m.lat.toFixed(2),+m.v.toFixed(1),+m.yaw.toFixed(2),100,1|(m.boost>0?4:0)|(this.car.brk>.1?16:0)|(m.fk?32:0)]}
  hear(id,d){const c=this.all.find(o=>o.id===id);if(!c||!c.net||!Array.isArray(d)||d.length<7||!d.every(Number.isFinite))return;const now=performance.now(),off=now-d[0];c.off=c.off==null?off:Math.min(off,c.off+.5);const n=this.r.n;c.buf.push({t:d[0]+c.off,s:clamp(d[1],-5,n*(this.r.laps+1)+5),lat:clamp(d[2],-345,345),v:clamp(d[3],-20,99),yaw:clamp(d[4],-3.2,3.2)});if(c.buf.length>12)c.buf.shift();const f=d[6];c.brk=f&16;c.boost=f&4?Math.max(c.boost,.4):0;c.fk=f&32?this.r.forkAt(d[1]):0}
  heard(m){const c=this.all.find(o=>o.id===m.id);if(!c)return;if(m.t==='pick'&&m.r>=0&&m.r<this.P.rows&&m.k>=0&&m.k<3)this.P.take(m.r|0,m.k|0);if(m.t==='end')c.end=m.time}
  gone(id){const c=this.all.find(o=>o.id===id);if(!c||c.me)return;this.root.remove(c.m.group);c.m.dispose();this.all=this.all.filter(o=>o!==c)}
  dispose(){this.scene.remove(this.root);this.P.dispose()}
}
