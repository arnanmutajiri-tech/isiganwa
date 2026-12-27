// A race through the open streets: everybody starts together and ends at the same line, and each driver picks the streets.
// Places are counted by how far it still is to the finish, by the best way from where a car is.
import {clamp,hash} from './route.js';
import {Race} from './race.js';
import {Powers} from './powers.js';
import {Path} from './open-streets.js';
const GAP=17; // steps of about four metres between two rows of lights
// the lights lie on every street, so any way to the finish has them
class NetPowers extends Powers{
  constructor(scene,route,seed){super(scene,route,seed);const N=route.net;this.at=[];for(const F of N.P)if(F.hw>=2.5)for(let i=7+(hash(F.id,seed)*6|0);i<F.n-6;i+=GAP)this.at.push({f:F.id,s:i,hw:F.hw,n:F.surf===2||F.hw<3.3?2:3});
    for(let i=route.startI+22;i<route.n;i+=GAP+8)this.at.push({f:0,s:i,hw:route.hw,n:3});for(const a of this.at){const p=a.f?N.spot(a.s,0,a.f,{}):route.spot(a.s,0,0,{});a.x=p.x;a.z=p.z;a.tx=p.tx;a.tz=p.tz}
    this.sq=new Map();this.at.forEach((a,i)=>{const k=Math.floor(a.x/64)*65536+Math.floor(a.z/64);this.sq.has(k)?this.sq.get(k).push(i):this.sq.set(k,[i])});this.rows=this.at.length}
  *round(p,n=1){const a=Math.floor(p.x/64),b=Math.floor(p.z/64);for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++)yield*this.sq.get((a+i)*65536+b+j)||[]}
  spot(row,k){const a=this.at[row],l=a.n===2?(k-.5)*(a.hw-1)*1.1:(k-1)*(a.hw-1.15)*.92,x=a.x-a.tz*l,z=a.z+a.tx*l;return{x,z,y:this.r.net.y(x,z)}}
  where(s,lat,f,c){return c&&c.path?c.path.at(this.race.along(c),c.lat,this.o=this.o||{}):this.r.net.on(c?c.p.x:0,c?c.p.z:0,0,this.o=this.o||{})}
  next(){return this.rows}
  // did this car pass through a light?
  touch(s0,s1,lat,f,c){const p=c.p,q=c.lp||(c.lp={x:p.x,z:p.z});let hit=null;const ex=p.x-q.x,ez=p.z-q.z,l2=ex*ex+ez*ez;if(l2>1e-4&&l2<400)for(const row of this.round(p,0)){const a=this.at[row];if((a.x-p.x)**2+(a.z-p.z)**2>200)continue;for(let k=0;k<a.n;k++)if(this.free(row,k)){const s=this.spot(row,k),t=clamp(((s.x-q.x)*ex+(s.z-q.z)*ez)/l2,0,1);if((s.x-q.x-ex*t)**2+(s.z-q.z-ez*t)**2<1.75**2){hit={row,k,kind:this.kind(row,k)};break}}if(hit)break}q.x=p.x;q.z=p.z;return hit}
  take(row,k){this.taken.set(row*3+k,this.t+7);const p=this.spot(row,k);this.ring(p,this.kind(row,k)==='hit'?'#ff3b2f':'#43e07a',2.4,.35,1);this.look=-1}
  update(dt,s,racers,h){this.t+=dt;const me=racers.find(c=>c.me);if(me&&(this.look<0||this.t>(this.due||0))){this.look=1;this.due=this.t+.25;const L=[];for(const row of this.round(me.p,2)){const a=this.at[row],d=(a.x-me.p.x)**2+(a.z-me.p.z)**2;if(d<150**2)L.push([d,row])}L.sort((a,b)=>a[0]-b[0]);let j=0;for(const[,row]of L)for(let k=0;k<this.at[row].n&&j<this.slots.length;k++){if(!this.free(row,k))continue;const g=this.slots[j++],q=this.spot(row,k),kd=this.kind(row,k);g.visible=true;g.position.set(q.x,q.y+.03,q.z);g.s.material=this.a.k[kd];g.f.material=this.a.pool[kd];g.ph=row+k*2}for(;j<this.slots.length;j++)this.slots[j].visible=false}
    for(const g of this.slots)if(g.visible){const b=Math.sin(this.t*3+g.ph);g.s.position.y=1.4+b*.14;g.f.scale.setScalar(4.2+b*.4)}
    for(let i=this.fx.length-1;i>=0;i--)if(this.fx[i](dt)===false)this.fx.splice(i,1);this.glow.update(dt,h);this.smoke.update(dt,h)}
}
const BIG=1e5; // the place number of the finish, in steps
const RUN=60,BACK=6; // metres of road after the finish to brake on; steps before the start line where the ways begin
export class OpenRace extends Race{ // o.aim: {f,s,hw,name}, the place on a street where it ends
  // narrow streets nobody knows by heart: the computer drivers take them a little slower
  constructor(o){super({...o,ai:{...o.ai,k:o.ai.k*.86}})}
  powers(o){const P=new NetPowers(o.scene,o.route,o.seed||1);P.race=this;return P}
  // the others: each takes one of the good ways to the finish, not always the shortest
  ways(){const r=this.r,N=r.net,g=this.aim,used=new Map(),W=[];this.fd=N.field(g);this.G=N.spot(g.s,0,g.f,{});
    // the race starts in the direction of the shorter way, so nobody has to turn round
    const far=d=>{const A=N.way(this.fd,0,r.startI,d);let l=0;for(let i=1;i<A.length;i++)l+=Math.hypot(A[i][0]-A[i-1][0],A[i][1]-A[i-1][1]);return l};this.dir=far(-1)<far(1)?-1:1;
    for(let i=0;i<5;i++){const f=i?N.field(g,e=>1+(used.get(e)||0)*.16+hash(N.E.indexOf(e),i+(this.seed|0))*.35):this.fd,A=N.way(f,0,r.startI-BACK*this.dir,this.dir),F=N.P[g.f-1],a=A[A.length-3],b=A[A.length-1],dir=(b[0]-a[0])*F.tx[g.s]+(b[1]-a[1])*F.tz[g.s]<0?-1:1;for(let k=1;k*F.step<RUN;k++){const j=g.s+k*dir;if(j<1||j>F.n-2)break;A.push([F.x[j],F.z[j],F.hw])}
      const P=new Path(N,A);let d=1e9;for(let k=0;k<P.n;k++){const e=Math.hypot(P.x[k]-this.G.x,P.z[k]-this.G.z);if(e<=d&&k>P.n/2){d=e;P.g=k}}for(const e of N.E)if(this.uses(P,e))used.set(e,(used.get(e)||0)+1);W.push(P)}
    return W.map(P=>P.g*P.step>W[0].g*W[0].step*1.3?W[0]:P)}
  grid(){const r=this.r;if(!this.W)this.W=this.ways();this.all.slice(1).forEach((c,i)=>{c.path=this.W[i%this.W.length]});
    [...this.all.slice(1),this.me].forEach((c,i)=>{const back=1+1.5*(i>>1),lat=(i%2?1:-1)*r.hw*.45;c.lp=null;if(c.me){c.reset(0,lat);const D=this.dir,k=r.startI-Math.round(back)*D,b=(back-Math.round(back))*D;c.car.reset(k,lat*D,0,D<0?1:0);c.car.p.x-=r.tx[r.w(k)]*b*r.step;c.car.p.z-=r.tz[r.w(k)]*b*r.step;this.track(c)}else{const P=c.path;c.reset(BIG+((BACK-back)*r.step-P.g*P.step)/r.step,lat)}c.gridS=c.s});
    this.P.clear();this.balls.forEach(b=>this.P.root.remove(b.m));this.balls=[];this.over=[];this.t=0;for(const c of this.all)c.place(0)}
  uses(P,e){const N=this.r.net,S=e.f?N.P[e.f-1]:this.r,k=S.w(Math.round((e.j0+e.j1)/2)),x=S.x[k],z=S.z[k];for(let i=0;i<P.n;i+=2)if((P.x[i]-x)**2+(P.z[i]-z)**2<64)return true;return false}
  goal(){return BIG-.3}
  // point on its own way where a car is, in steps of that way
  along(c){const P=c.path;return P.g+(c.s-BIG)*this.r.step/P.step}
  // how far the player still has to go, by the best streets from here
  track(m){const car=m.car,o=car.o,N=this.r.net,g=this.aim;m.lat=o.lat||0;m.fk=0;m.v=car.speed;m.p.copy(car.p);m.f.copy(car.f||m.f);m.vel.copy(car.v);m.yaw=0;
    const d=Math.hypot(this.G.x-m.p.x,this.G.z-m.p.z);this.left=d<g.hw+2.2?0:Math.max(d*.98,N.left(this.fd,o.f||0,o.s??o.i));m.s=BIG-this.left/this.r.step;
    // the yellow line on the map
    if(!((this.gt=(this.gt||0)+1)%20)||!N.guide){N.goal=this.G;N.guide=this.from(o).filter((p,i)=>i%2===0)}}
  dispose(){super.dispose();this.r.net.guide=null}
  again(c){this.home(c.car)}
  // the best way from where a car is now, as a list of points
  from(o){const s=o.s??o.i;return this.r.net.way(this.fd,o.f||0,s,!o.f&&Math.abs(s-this.r.startI)<=BACK+1?this.dir:0)}
  // back on the street, with the nose towards the finish
  home(car){car.home();const o=car.o,A=this.from(o),b=A.find(p=>(p[0]-A[0][0])**2+(p[1]-A[0][1])**2>25);if(!b)return;const back=(b[0]-A[0][0])*o.tx+(b[1]-A[0][1])*o.tz<0?1:0;car.reset(o.f?o.s:o.i,(back?-1:1)*o.hw*.3,o.f||0,back)}
  // balls fly straight at the car they are after, over the walls if they have to
  flyBalls(dt){const N=this.r.net;this.balls=this.balls.filter(b=>{b.life-=dt;const c=b.by,m=b.m.position;if(!b.dir){b.dir=c.f.clone().setY(0).normalize().multiplyScalar(b.v<0?-1:1);b.sp=Math.max(44,Math.abs(c.v)+30);m.set(c.p.x+b.dir.x*3,c.p.y,c.p.z+b.dir.z*3)}
      const o=b.to;if(o&&o.alive){const dx=o.p.x-m.x,dz=o.p.z-m.z,l=Math.hypot(dx,dz)||1;if(l>20){b.dir.x+=(dx/l-b.dir.x)*Math.min(1,dt*4.5);b.dir.z+=(dz/l-b.dir.z)*Math.min(1,dt*4.5);b.dir.normalize()}b.hi=l>45&&N.pen(m.x,m.z).e>-1.5?1:l<40?0:b.hi}
      m.x+=b.dir.x*b.sp*dt;m.z+=b.dir.z*b.sp*dt;const wall=N.pen(m.x,m.z).e,want=this.r.ground(m.x,m.z)+(b.hi||wall>-.5&&o?9:.95);m.y+=(want-m.y)*Math.min(1,dt*(want>m.y?9:5));b.m.scale.setScalar(2.8+Math.random()*.9);for(let i=0;i<3;i++)this.P.trail(m,{x:b.dir.x*b.sp*.5,z:b.dir.z*b.sp*.5});
      let dead=b.life<=0||!o&&wall>.6;for(const q of this.all)if(q!==c&&q.alive&&(q.p.x-m.x)**2+(q.p.z-m.z)**2<(1.3+b.sp*dt)**2&&Math.abs(q.p.y-m.y)<3.4){this.P.ring(q.p,'#ff7a1f',5,.35,.3);this.harm(q,46,b.by);dead=1;break}if(dead)this.P.root.remove(b.m);return!dead})}
  // cars on different ways can still meet: keep them apart where they really are
  apart(){const L=this.all;for(let i=1;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j];if(!a.alive||!b.alive||a.end!=null&&b.end!=null)continue;const dx=a.p.x-b.p.x,dz=a.p.z-b.p.z,d=Math.hypot(dx,dz);if(d>4)continue;const P=a.path,k=P.w(Math.round(this.along(a))),lat=-dx*P.tz[k]+dz*P.tx[k],al=dx*P.tx[k]+dz*P.tz[k];if(Math.abs(lat)<1.95&&Math.abs(al)<3.9){const p=(1.95-Math.abs(lat))*.12*(lat<0?-1:1);a.lat+=p;const Q=b.path,q=Q.w(Math.round(this.along(b))),same=Q.tx[q]*P.tx[k]+Q.tz[q]*P.tz[k]>0?1:-1;b.lat-=p*same}}}
}
