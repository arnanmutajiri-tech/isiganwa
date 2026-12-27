// A race against other cars: computer drivers or friends online. Handles places, power-ups, hits and wrecks.
import * as T from '../vendor/three.js';
import {clamp,lerp,hash} from './route.js';
import {SPEC} from './physics.js';
import {rivalCar} from './car-model.js';
import {RACER} from './formula.js';
import {CARS,KINDS,kindOf,paints,shape} from './garage.js';
import {flames} from './look.js';
import {Powers,POWERS,LIGHTS,ATTACKS,HELPS,others} from './powers.js';
const NAMES=['Keza','Manzi','Ineza','Shema','Teta'],V=(...a)=>new T.Vector3(...a),FULL=3;
const label=(txt,col)=>{const c=document.createElement('canvas');c.width=256;c.height=64;const x=c.getContext('2d');x.font='700 40px Saira,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.lineWidth=8;x.strokeStyle='rgba(0,0,0,.7)';x.strokeText(txt,128,32,240);x.fillStyle=col==='#f2b705'?col:'#fff';x.fillText(txt,128,32,240);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:t,transparent:true,depthWrite:false,fog:false,toneMapped:false}));s.scale.set(2.4,.6,1);s.position.y=1.75;s.renderOrder=7;return s};
const bubbleM=()=>new T.ShaderMaterial({uniforms:{o:{value:1}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:'varying float e;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*normal);e=1.-abs(dot(n,normalize(p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float e;uniform float o;void main(){float a=(.03+pow(e,3.2)*1.1)*o;gl_FragColor=vec4(vec3(.22,.55,1.)*a*1.5,a);}'});

export class Racer{
  constructor(race,o){Object.assign(this,{race,id:o.id,name:o.name,color:o.color,kind:o.kind===RACER?RACER:kindOf(o.kind),me:!!o.me,car:o.car||null,net:!!o.net,kit:o.kit||[ATTACKS[Math.random()*3|0],HELPS[Math.random()*3|0]],skill:o.skill||1});this.p=V();this.f=V(0,0,-1);this.vel=V();
    this.shieldM=new T.Mesh(race.bub,bubbleM());this.out=this.kind===RACER?{tall:-.1,flame:[.245,.28],thin:.1}:shape(this.kind)||{};this.tall=this.out.tall||0;this.shieldM.scale.set(1.45,1.05+this.tall*1.35,2.5);this.shieldM.visible=false;this.shieldM.renderOrder=5;race.P.root.add(this.shieldM);this.fl=flames();race.P.root.add(this.fl);
    if(!this.me){this.m=rivalCar(o.color,this.kind);race.root.add(this.m.group);const l=label(o.name,'#fff');l.position.y+=this.tall;this.m.group.add(l);this.buf=[]}this.reset(0,0)}
  reset(s,lat){Object.assign(this,{s,lat,fk:0,pick:0,v:0,vl:0,yaw:0,spin:0,hp:100,ammo:[1,1],cool:0,shield:0,boost:0,wreck:0,safe:0,end:null,lane:lat,think:1+Math.random()*2,rot:0,ps:s,slow:0,brk:0})}
  get alive(){return this.wreck<=0}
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
  drive(dt,go){if(this.race.lesson)return this.follows(dt,go);const r=this.race.r,st=r.step,me=this.race.me;this.brk=0;
    if(this.end!=null){this.v=Math.max(0,this.v-dt*5)}else if(go){let vt=78;const k0=this.skill;for(let j=0;j<44;j+=2){const k=this.bend(j);vt=Math.min(vt,Math.sqrt(8.6*k0*k0/Math.max(k,1e-4)+13*j*st))}
      const gap=(me.s-this.s)*st;vt*=clamp(1+gap/1400,this.race.ai.lo,this.race.ai.hi);let ac=Math.min(6.4,(185*k0+clamp(gap,-150,300)*.12)/Math.max(this.v,4))-.0004*this.v*this.v;if(this.boost>0){ac+=9;vt=Math.max(vt,Math.min(vt*1.25,82))}if(this.slow>0){this.slow-=dt;vt=Math.min(vt,14)}
      if(this.v<vt)this.v=Math.min(vt,this.v+ac*dt);else{this.v=Math.max(vt,this.v-10*dt);this.brk=this.v>vt+.5?1:0}
      // choose a lane: go for a light, go round slower cars
      const lim=this.edge-1.05;this.think-=dt;if(this.think<=0){this.think=1.5+Math.random()*3;this.lane=(Math.random()*2-1)*lim*.8}
      let want=this.lane;const P=this.race.P,row=P.next(this.s);if(this.race.power&&this.ammo[0]+this.ammo[1]<FULL*2&&row<P.rows&&P.side(row)===(r.forkAt(P.at(row))?this.fk:0)&&(P.at(row)-this.s)*st<70){let b=9;for(let k=0;k<3;k++)if(P.free(row,k)&&this.ammo[LIGHTS[P.kind(row,k)].slot]<FULL){const l=P.lat(row,k),d=Math.abs(l-this.lat);if(d<b){b=d;want=clamp(l,-lim,lim)}}}
      for(const o of this.race.all){if(o===this||!o.alive||o.fk!==this.fk||this.path&&(o.p.x-this.p.x)**2+(o.p.z-this.p.z)**2>900)continue;const d=(o.s-this.s)*st;if(d>0&&d<6+Math.max(0,this.v-o.v)*1.6&&Math.abs(o.lat-this.lat)<2.3){want=o.lat+(o.lat>0?-2.5:2.5);if(Math.abs(o.lat-this.lat)<1.9&&d<6)this.v=Math.min(this.v,Math.max(o.v-.5,2))}}
      want=clamp(want,-lim,lim);this.vl+=clamp(clamp((want-this.lat)*1.3,-3.4,3.4)*clamp(this.v/14,0,1)-this.vl,-dt*9,dt*9)}
    else{this.v=0;this.vl=0}
    this.lat+=this.vl*dt;const e=this.edge-.7;if(Math.abs(this.lat)>e){this.lat=clamp(this.lat,-e,e);this.vl*=-.3}
    this.s+=this.v*dt/st*(this.F?this.F.scale:1);this.road();const yt=Math.atan2(this.vl,Math.max(this.v,6));this.yaw+=(yt-this.yaw)*Math.min(1,dt*7);
    if(this.race.power&&go&&this.end==null){this.wait=(this.wait??this.race.ai.wait*.7+Math.random()*3)-dt;if(this.wait<=0){this.wait=this.race.ai.wait+Math.random()*this.race.ai.more;const a=this.race.ahead(this),sl=Math.random()<.55?0:1,good=k=>k==='garage'?this.hp<65:k==='umuriro'||k==='inkuba'?a&&(a.s-this.s)*st<(k==='inkuba'?380:230):k==='umuyaga'?this.race.all.some(o=>o!==this&&o.alive&&o.p.distanceTo(this.p)<13):true;
      // they can change powers too: keep the one in hand if it helps now, or sometimes take another that does
      if(!good(this.kit[sl])||Math.random()<.35){const L=(sl?HELPS:ATTACKS).filter(good);if(L.length)this.kit[sl]=L[Math.random()*L.length|0]}if(sl&&this.hp<50)this.kit[1]='garage';const k=this.kit[sl],ok=good(k);const rear=k==='umuriro'&&!ok&&(b=>b&&(this.s-b.s)*st<90&&Math.random()<.5)(this.race.behind(this));if(ok||rear)this.race.use(this,sl,rear?1:0)}}}
  // in the lesson: stay at the asked distance from the player, in their lane
  follows(dt,go){const m=this.race.me,st=this.race.r.step,g=this.race.want?this.race.want(this):100,off=m.s+g/st-this.s;this.brk=0;this.v=go?clamp(m.v+off*st*.45,0,74):0;if(Math.abs(off*st)>60)this.s+=off*Math.min(1,dt*.8);this.vl=clamp((clamp(m.lat,-3,3)-this.lat)*1.2,-2.5,2.5);this.lat+=this.vl*dt;this.s+=this.v*dt/st;this.yaw+=(Math.atan2(this.vl,Math.max(this.v,6))-this.yaw)*Math.min(1,dt*7)}
  // friend's car: move smoothly between the places they send
  follow(now){const b=this.buf;if(!b.length)return;const t=now-130;while(b.length>2&&b[1].t<=t)b.shift();const a=b[0],c=b[1];let s,lat,v,y;if(c&&t>=a.t){const k=clamp((t-a.t)/Math.max(1,c.t-a.t),0,1);s=lerp(a.s,c.s,k);lat=lerp(a.lat,c.lat,k);v=lerp(a.v,c.v,k);y=lerp(a.yaw,c.yaw,k);if(k===1){const e=Math.min(.35,(t-c.t)/1000);s+=c.v*e/this.race.r.step}}else{const e=clamp((t-a.t)/1000,0,.35);s=a.s+a.v*e/this.race.r.step;({lat,v,yaw:y}=a)}
    this.s=s;this.lat=lat;this.v=v;this.yaw=y}
  place(dt){const q=this.race.P.where(this.s,this.lat,this.fk,this);if(!this.me)this.leap(q,dt);if(!this.me){this.p.set(q.x,q.y+SPEC.cg,q.z);const a=Math.atan2(q.tx,-q.tz)+this.yaw+this.spin;this.spin*=Math.exp(-dt*2.2);const g=q.g*Math.cos(this.yaw);this.f.set(Math.sin(a),g,-Math.cos(a)).normalize();const R=V().crossVectors(this.f,V(0,1,0)).normalize(),U=V().crossVectors(R,this.f);const m=this.m,G=m.group;G.position.copy(this.p);G.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(R,U,this.f.clone().negate()));G.rotateZ(clamp(-this.vl*.02,-.05,.05));this.rot+=this.v*dt/SPEC.R;for(let i=0;i<4;i++){m.wheels[i].spin.rotation.x=-this.rot;if(i<2)m.wheels[i].rotation.y=-clamp(this.vl*.05,-.4,.4)}m.tail.emissiveIntensity=this.brk?6:1;G.visible=this.alive&&!(this.safe>0&&(this.race.t*9|0)%2);this.vel.set(q.tx*this.v,0,q.tz*this.v)}
    // a short flame on every fast gear change
    if(this.me&&this.car.shifted){if(this.car.shifted===1&&this.car.thr>.6&&this.v>14)this.pop=.17;this.car.shifted=0}this.pop=Math.max(0,(this.pop||0)-dt);const F=this.fl;F.visible=(this.boost>0||this.pop>0)&&this.alive;if(F.visible){F.position.copy(this.p);F.quaternion.copy(this.me?this.car.q:this.m.group.quaternion);F.scale.z=this.boost>0?1:.42+this.pop;if(this.out.thin)F.scale.x=this.out.thin;if(this.out.flame){F.translateY(this.out.flame[0]);F.translateZ(this.out.flame[1])}}
    const S=this.shieldM;S.visible=this.shield>0&&this.alive;if(S.visible){S.position.copy(this.p);S.quaternion.copy(this.me?this.car.q:this.m.group.quaternion);S.material.uniforms.o.value=(.85+.2*Math.sin(this.race.t*9))*Math.min(1,this.shield*2)}}
}
export class Race{
  constructor(o){Object.assign(this,o);this.r=o.route;this.power=o.power!==false;this.ai=o.ai||{k:1,lo:.9,hi:1.07,wait:1.4,more:4.5};this.root=new T.Group();o.scene.add(this.root);this.bub=new T.SphereGeometry(1,28,18);this.P=this.powers(o);if(!this.power)this.P.rows=0;this.t=0;this.balls=[];this.over=[];
    this.cast(o);this.grid()}
  // who is in the race: you, a second player, and the others
  cast(o){
    this.me=new Racer(this,{id:o.myId||'me',name:o.myName||'You',color:CARS[kindOf(o.kind)].color,kind:o.kind,me:true,car:o.car,kit:o.kit});this.all=[this.me];if(o.duo)this.all.push(new Racer(this,{id:'two',me:true,...o.duo}));this.own=this.all.slice();
    // the computer takes the other cars, and one more of the kind that is most like yours
    const kinds=o.friends?o.friends.map(f=>f.car):[...KINDS.filter(k=>k!==this.me.kind),this.me.kind==='intashya'?'umusambi':'intashya'],cols=paints([{kind:this.me.kind},...kinds.map(kind=>({kind}))]).slice(1);
    if(o.duo){}else if(o.friends)o.friends.forEach((f,i)=>this.all.push(new Racer(this,{...f,car:null,kind:kinds[i],color:cols[i],net:true})));else for(let i=0;i<(o.rivals??5);i++)this.all.push(new Racer(this,{id:'r'+i,name:NAMES[i],kind:kinds[i],color:cols[i],skill:[.97,.93,.89,.85,.81][i]*this.ai.k}))}
  powers(o){return new Powers(o.scene,o.route,o.seed||1)}
  // starting grid: two by two, you at the back against the computer, in room order against friends
  grid(){const n=this.all.length,order=this.friends?[...this.all].sort((a,b)=>a.id<b.id?-1:1):[...this.all.slice(1),this.me];order.forEach((c,i)=>{c.reset(this.r.startI-1-1.5*(i>>1),(i%2?1:-1)*this.r.hw*.45);c.gridS=c.s;if(c.car)this.seat(c);if(c.buf)c.buf.length=0});this.P.clear();this.balls.forEach(b=>this.P.root.remove(b.m));this.balls=[];this.over=[];this.t=0;for(const c of this.all)c.place(0)}
  seat(c){const i=Math.round(c.s),car=c.car;car.reset(i,c.lat);const d=(c.s-i)*this.r.step,k=this.r.w(i);car.p.x+=this.r.tx[k]*d;car.p.z+=this.r.tz[k]*d}
  ahead(c){let b=null;for(const o of this.all)if(o!==c&&o.alive&&o.end==null&&o.s>c.s&&(!b||o.s<b.s))b=o;return b}
  behind(c){let b=null;for(const o of this.all)if(o!==c&&o.alive&&o.end==null&&o.s<c.s&&(!b||o.s>b.s))b=o;return b}
  order(){return[...this.all].sort((a,b)=>a.end!=null&&b.end!=null?a.end-b.end:a.end!=null?-1:b.end!=null?1:b.s-a.s)}
  get rank(){return this.order().indexOf(this.me)+1}
  goal(){return this.r.loop?this.r.startI+this.r.n*this.r.laps:this.r.endI}
  // where I am, measured along the road (on a lap it keeps counting past the line)
  track(m){const car=m.car,o=car.o;let d=(o.s??m.s)-m.s;if(this.r.loop){d%=this.r.n;if(d>this.r.n/2)d-=this.r.n;if(d<-this.r.n/2)d+=this.r.n}m.s+=d;m.lat=o.lat||0;m.fk=o.f||0;m.v=car.speed;m.p.copy(car.p);m.f.copy(car.f||m.f);m.vel.copy(car.v);m.yaw=Math.atan2(o.tx*m.f.z-o.tz*m.f.x,o.tx*m.f.x+o.tz*m.f.z)}
  update(dt,go,time){this.t+=dt;const r=this.r;for(const c of this.own)this.track(c);
    for(const c of this.all){c.shield=Math.max(0,c.shield-dt);c.boost=Math.max(0,c.boost-dt);c.safe=Math.max(0,c.safe-dt);c.cool=Math.max(0,c.cool-dt);if(c.net)c.follow(performance.now());else if(c.wreck>0){c.wreck-=dt;if(c.wreck<=0)this.back(c)}else if(!c.me)c.drive(dt,go);
      if(go&&c.alive&&!c.net){const g=this.power&&c.end==null&&this.P.touch(c.ps,c.s,c.lat,c.fk,c);const sl=g&&LIGHTS[g.kind].slot;if(g&&(c.me||c.ammo[sl]<FULL)){this.P.take(g.row,g.k);c.ammo[sl]=Math.min(FULL,c.ammo[sl]+1);if(c.me){this.on('got',g.kind,null,c);this.send&&this.send({t:'pick',r:g.row,k:g.k})}}if((!c.me||this.duo)&&c.end==null&&c.s>=this.goal()){c.end=time;if(c.me)this.on('home',null,null,c)}}c.ps=c.s;
      if(c.boost>0&&c.alive){const b=c.f;for(const s of[-.5,.5])this.P.trail({x:c.p.x-b.x*2.1-b.z*s,y:c.p.y-.2,z:c.p.z-b.z*2.1+b.x*s},c.vel,1)}}
    for(const c of this.own)this.contact(c);this.apart();for(const c of this.all)c.place(dt);this.flyBalls(dt);
    for(const me of this.own){const car=me.car;if(me.boost>0&&me.alive&&car.v.length()<(this.top||84))car.v.addScaledVector(car.f,(this.push||10.5)*dt);
    if(this.power&&go&&car.hit>.35&&!me.bump&&me.alive){me.bump=1;this.harm(me,car.hit*11,null,1)}if(car.hit<.15)me.bump=0}}
  contact(me){const L=this.all;const pts=c=>[1.05,-1.05].map(k=>[c.p.x+c.f.x*k,c.p.z+c.f.z*k]);
    if(me.alive&&me.safe<=0)for(const o of L){if(o===me||o.car&&me!==this.me||!o.alive||o.safe>0||Math.abs(o.p.x-me.p.x)>6||Math.abs(o.p.z-me.p.z)>6)continue;const A=pts(me),B=pts(o);let best=0,nx=0,nz=0,ax=0,az=0;for(const a of A)for(const b of B){const dx=a[0]-b[0],dz=a[1]-b[1],d=Math.hypot(dx,dz)||.01,p=1.86-d;if(p>best){best=p;nx=dx/d;nz=dz/d;ax=a[0]-me.p.x;az=a[1]-me.p.z}}
      if(!best)continue;const car=me.car,k=o.net?.45:.5;car.p.x+=nx*best*k;car.p.z+=nz*best*k;const rv=(car.v.x-o.vel.x)*nx+(car.v.z-o.vel.z)*nz;if(rv<0){const j=-rv*(o.net?.35:.6);car.v.x+=nx*j;car.v.z+=nz*j;car.w.y+=clamp((az*nx-ax*nz)*j*.35,-.9,.9);if(-rv>2)car.hit=Math.max(car.hit,clamp(-rv/14,.1,.7))}
      if(o.car){const b=o.car;b.p.x-=nx*best*.5;b.p.z-=nz*best*.5;if(rv<0){const j=-rv*.6;b.v.x-=nx*j;b.v.z-=nz*j;b.w.y+=clamp((nx-nz)*j*.1,-.6,.6);if(-rv>2)b.hit=Math.max(b.hit,clamp(-rv/14,.1,.7))}}else if(!o.net){const r=this.r,q=this.P.where(o.s,o.lat,o.fk,o),side=-(nx*-q.tz+nz*q.tx),along=-(nx*q.tx+nz*q.tz);o.lat+=side*best*.5;o.s+=along*best*.5/r.step;if(rv<0){o.vl+=clamp(side*-rv*.7,-6,6);o.v=Math.max(0,o.v+along*-rv*.55);o.spin+=clamp(side*rv*.03,-.3,.3)}}}
  }
  apart(){const L=this.all;for(let i=1;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(a.fk!==b.fk||a.net||b.net||a.car||b.car||!a.alive||!b.alive)continue;const ds=Math.abs(a.s-b.s)*this.r.step,dl=a.lat-b.lat;if(ds<3.9&&Math.abs(dl)<1.95){const p=(1.95-Math.abs(dl))*.12*(dl<0?-1:1);a.lat+=p;b.lat-=p}}}
  // change to the next attack (slot 0) or the next help (slot 1)
  change(c,sl){if(!this.power||c.end!=null)return;c.kit[sl]=others(c.kit[sl],sl)[0];if(c.me)this.on('change',sl,null,c)}
  // ---- using a power
  // rear = 1 sends it at the cars behind
  use(c,sl,rear=0){if(!this.power||!c.alive||c.end!=null||c.cool>0)return;const k=c.kit[sl];if(!c.ammo[sl]){if(c.me)this.on('empty',sl,null,c);return}if(k==='garage'&&c.hp>=100){if(c.me)this.on('fine',null,null,c);return}c.ammo[sl]--;c.cool=.45;let ids=null;if(k==='inkuba'){ids=this.all.filter(o=>o!==c&&o.alive&&o.end==null&&(rear?o.s<c.s:o.s>c.s)&&Math.abs(o.s-c.s)*this.r.step<450).sort((a,b)=>rear?b.s-a.s:a.s-b.s).slice(0,3).map(o=>o.id)}if(k==='umuriro'){const a=rear?this.behind(c):this.ahead(c);ids=a&&Math.abs(a.s-c.s)*this.r.step<320?[a.id]:[]}
    this.fire(c,k,ids,rear);if(c.me){this.on('used',k,rear);this.send&&this.send({t:'use',k,ids,b:rear?1:0})}}
  fire(c,k,ids,rear=0){const by=id=>this.all.find(o=>o.id===id);if(k==='umuriro'&&!rear&&ids&&by(ids[0])&&by(ids[0]).s<c.s-1)rear=1;
    if(k==='vuba')c.boost=2.4;if(k==='ingabo')c.shield=7;if(k==='garage'){c.hp=100;this.P.ring(c.p,'#43e07a',3,.5,.2)}
    if(k==='umuyaga'){this.P.ring(c.p,'#7ff0ff',14,.5,.2);this.P.ring(c.p,'#ffffff',11,.38,.6);this.balls=this.balls.filter(b=>{if(b.by!==c&&b.m.position.distanceTo(c.p)<17){this.P.root.remove(b.m);return false}return true});for(const o of this.all)if(o!==c&&o.alive&&o.p.distanceTo(c.p)<14)this.harm(o,20,c,0,V().subVectors(o.p,c.p).setY(0).normalize())}
    if(k==='inkuba')for(const id of ids||[]){const o=by(id);if(!o)continue;if(o.me)this.on('warn','Lightning coming',null,o);let t=0;this.P.ring(o.p,'#b06bff',3,.8,2.4);this.P.fx.push(d=>{t+=d;if(t>.95){if(o.alive){this.P.bolt(o.p);this.harm(o,30,c)}return false}})}
    if(k==='umuriro'){const o=ids&&by(ids[0]);if(o&&o.me)this.on('warn',rear?'Fireball ahead':'Fireball behind you',null,o);this.balls.push({m:this.P.ball(),s:c.s+(rear?-3:3)/this.r.step,lat:c.lat,f:c.fk,v:rear?-16:Math.max(58,c.v+34),by:c,to:o||null,life:rear?4:5})}
    this.on('sound',k,c)}
  flyBalls(dt){this.balls=this.balls.filter(b=>{b.life-=dt;const s0=b.s;b.s+=b.v*dt/this.r.step;const o=b.to;/* it stops following in the last 24 m, so a quick swerve can dodge it */if(o&&o.alive&&Math.abs(o.s-b.s)*this.r.step>24)b.lat+=clamp(o.lat-b.lat,-dt*7,dt*7);if(b.f?!this.r.forkAt(b.s):o&&o.fk&&this.r.forkAt(b.s)===o.fk)b.f=b.f?0:o.fk;const lim=b.f?this.r.forks[b.f-1].hw:this.r.hw;b.lat=clamp(b.lat,-lim,lim);const q=this.P.where(b.s,b.lat,b.f);b.m.position.set(q.x,q.y+.75,q.z);b.m.scale.setScalar(2.8+Math.random()*.9);for(let i=0;i<3;i++)this.P.trail(b.m.position,{x:q.tx*b.v*.5,z:q.tz*b.v*.5});let dead=b.life<=0||(!this.r.loop&&(b.s>this.r.n-3||b.s<3));
      for(const c of this.all)if(c!==b.by&&c.alive&&c.fk===(b.f||0)&&c.s>=Math.min(s0,b.s)-1.2&&c.s<=Math.max(s0,b.s)+(b.v<0?1.2:.6)&&Math.abs(c.lat-b.lat)<1.9){this.P.ring(c.p,'#ff7a1f',5,.35,.3);this.harm(c,46,b.by);dead=1;break}if(dead)this.P.root.remove(b.m);return!dead})}
  // ---- being hit. A friend's car is only hurt on the friend's own screen
  harm(c,d,by,wall,push){if(!c.alive||c.safe>0||c.end!=null)return;if(c.shield>0&&!wall){if(c.me)this.on('block',null,null,c);return}
    if(!wall){const col=new T.Color('#ffb060');for(let i=0;i<26;i++)this.P.glow.add(c.p.x,c.p.y+.3,c.p.z,c.vel.x*.6+(Math.random()-.5)*12,Math.random()*6,c.vel.z*.6+(Math.random()-.5)*12,col,.3,.5,11)}
    if(c.net)return;c.hp-=d;if(c.me){if(!wall){const k=push?.92:.66;c.car.v.multiplyScalar(k);if(push)c.car.v.addScaledVector(push,7);c.car.w.y+=(Math.random()<.5?-1:1)*(push?.5:1.3);c.car.hit=Math.max(c.car.hit,.6);c.bump=1}this.on('hurt',d,by,c)}else{c.v*=push?.9:.5;c.slow=push?.2:.7;c.spin+=(Math.random()<.5?-1:1)*(push?.4:1.5);if(push){const q=this.P.where(c.s,c.lat,c.fk,c);c.vl+=(push.x*-q.tz+push.z*q.tx)*7}}
    if(c.hp<=0)this.kill(c,by)}
  kill(c,by){c.hp=0;c.wreck=2.7;c.ammo=c.ammo.map(n=>Math.max(1,n-1));c.shield=c.boost=0;this.P.boom(c.p,c.vel);this.on('wreck',c,by);if(c.me){c.car.v.set(0,0,0);c.car.w.set(0,0,0);this.send&&this.send({t:'boom',by:by&&by.id})}}
  back(c){c.wreck=0;c.hp=100;c.safe=2.4;c.spin=0;const e=c.edge*.5,lat=clamp(c.lat,-e,e);c.lat=lat;if(c.me){this.again(c,lat);const v=15,o=c.car.o;c.car.v.set(o.tx*v,0,o.tz*v);for(const h of c.car.wh)h.om=v/SPEC.R;this.on('back',null,null,c)}else c.v=15;this.P.ring(c.p,'#ffffff',4,.5,.1)}
  // puts a wrecked car back on the road it was on
  again(c,lat){c.car.reset(this.r.w(Math.round(c.s)),lat,c.fk)}
  // ---- friends
  packet(){const m=this.me;return[Math.round(performance.now()),+m.s.toFixed(3),+m.lat.toFixed(2),+m.v.toFixed(1),+m.yaw.toFixed(2),Math.round(m.hp),(m.alive?1:0)|(m.shield>0?2:0)|(m.boost>0?4:0)|(m.safe>0?8:0)|(this.car.brk>.1?16:0)|(m.fk?32:0)]}
  hear(id,d){const c=this.all.find(o=>o.id===id);if(!c||!c.net||!Array.isArray(d)||d.length<7||!d.every(Number.isFinite))return;const now=performance.now(),off=now-d[0];c.off=c.off==null?off:Math.min(off,c.off+.5);const n=this.r.n;c.buf.push({t:d[0]+c.off,s:clamp(d[1],-5,n*(this.r.laps+1)+5),lat:clamp(d[2],-130,130),v:clamp(d[3],-20,99),yaw:clamp(d[4],-3.2,3.2)});if(c.buf.length>12)c.buf.shift();c.hp=d[5];const f=d[6];c.brk=f&16;c.shield=f&2?Math.max(c.shield,.4):0;c.boost=f&4?Math.max(c.boost,.4):0;c.safe=f&8?.4:0;c.fk=f&32?this.r.forkAt(d[1]):0;if(f&1)c.wreck=0;else if(c.wreck<=0){c.wreck=9;this.P.boom(c.p,c.vel)}}
  heard(m){const c=this.all.find(o=>o.id===m.id);if(!c)return;if(m.t==='use'&&POWERS[m.k])this.fire(c,m.k,Array.isArray(m.ids)?m.ids.slice(0,3):null,m.b?1:0);if(m.t==='pick'&&m.r>=0&&m.r<this.P.rows&&m.k>=0&&m.k<3)this.P.take(m.r|0,m.k|0);if(m.t==='end')c.end=m.time;if(m.t==='boom'&&m.by===this.me.id)this.on('wreck',c,this.me)}
  gone(id){const c=this.all.find(o=>o.id===id);if(!c||c.me)return;this.root.remove(c.m.group);c.m.dispose();this.P.root.remove(c.shieldM);this.all=this.all.filter(o=>o!==c)}
  dispose(){this.scene.remove(this.root);this.P.dispose()}
}
