// People and motos that live beside the road: people walk, motos ride along, and they get out of the way.
// A moto that is touched wobbles and is pushed aside, and the car slows down a little. Some people jump clear; the others
// go head over heels like in a cartoon, land softly, get up, hop and wave. Nobody is ever hurt.
// Far away they are part of the street's one big mesh. Close by, that piece is hidden and a moving one takes its place.
import * as T from '../vendor/three.js';
import {clamp,lerp,hash} from './route.js';
import {bar} from './jump-site.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},BLK=lin('#141517'),DARK=lin('#2c2e31'),GREY=lin('#777c80'),SEAT=lin('#1d1b1a'),TANK=['#a3161c','#1a1a1c','#1f3f86','#a3161c'].map(lin),LAMP=lin('#f1efe2'),TAIL=lin('#c21410');
// ---- a moto from all sides, with its rider: x is forward
export function moto3(city,P,q){const o={x:0,y:0,z:0,co:1,si:0,k:1},c=TANK[Math.floor(q*97)%4],b=(x0,y0,x1,y1,w,k,z=0,z1=z)=>bar(P,[x0,y0,z],[x1,y1,z1],w,k);
  for(const x of[-.62,.66]){city.wheel(P,x,.31,0,0,.31,.036,BLK);city.wheel(P,x,.31,0,0,.23,.04,GREY);city.wheel(P,x,.31,0,0,.19,.043,DARK);city.wheel(P,x,.31,0,0,.07,.07,GREY)}
  for(const z of[-.09,.09]){b(.66,.31,.44,.95,.045,GREY,z);b(-.62,.31,-.1,.36,.05,BLK,z);b(-.62,.31,-.45,.68,.04,GREY,z)}b(.42,.98,.36,1.04,.04,BLK,-.33);b(.42,.98,.36,1.04,.04,BLK,.33);b(.4,1,.4,1,.05,BLK,-.34,.34);bar(P,[.4,1,-.34],[.4,1,.34],.035,BLK);
  city.part(P,o,[[.2,.62,0,.2,.1,c],[.2,.74,0,.24,.13,c],[.16,.86,0,.2,.12,c],[.12,.92,0,.1,.07,c]]);city.part(P,o,[[-.3,.68,0,.36,.11,SEAT],[-.3,.76,0,.38,.13,SEAT],[-.3,.81,0,.33,.11,SEAT]]);city.part(P,o,[[.02,.2,0,.2,.12,GREY],[.05,.36,0,.2,.13,GREY],[.1,.54,0,.13,.11,BLK]],6);
  b(-.15,.3,-.85,.36,.075,GREY,.15);bar(P,[.86,.5,0],[.48,.66,0],.09,c);bar(P,[-.92,.52,0],[-.55,.68,0],.1,BLK);bar(P,[-.74,.68,0],[-.76,.72,0],.12,TAIL);city.part(P,o,[[.52,.8,0,.05,.08,BLK],[.54,.88,0,.07,.1,LAMP],[.5,.96,0,.03,.06,BLK]],6);
  if(q<.6)city.person(P,-.2,.36,0,0,q,1)}
// the material of the moving people: the legs swing from the hip and the arms the other way; uGo is 0 for standing
function walking(base){const m=base.clone(),u={uGo:{value:0},uWk:{value:0}};m.userData={...base.userData,u};m.onBeforeCompile=function(s,r){base.onBeforeCompile&&base.onBeforeCompile.call(this,s,r);s.uniforms.uGo=u.uGo;s.uniforms.uWk=u.uWk;
    s.vertexShader='uniform float uGo,uWk;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float sd=clamp(position.z/.07,-1.,1.),lg=1.-smoothstep(.74,.92,position.y),ar=smoothstep(.17,.2,abs(position.z))*step(.7,position.y)*(1.-smoothstep(1.2,1.4,position.y));
float an=uWk*sd*uGo;transformed.x+=sin(an)*(.9-position.y)*lg;transformed.y+=(1.-cos(an))*(.9-position.y)*lg*.6;transformed.x-=sin(an)*.8*(1.36-position.y)*ar;`)};m.customProgramCacheKey=()=>'walk'+(base.customProgramCacheKey?base.customProgramCacheKey():'');return m}
// hides or shows a piece of a street's mesh
function part(g,a,b,show,keep){const x=g.index;if(!x)return keep;if(!show){keep=x.array.slice(a,b);x.array.fill(x.array[a],a,b)}else x.array.set(keep,a);x.addUpdateRange(a,b-a);x.needsUpdate=true;return keep}
const RIM=2.5; // no one is pushed further than this from the edge of the road
export class Life{
  constructor(world,Geo){this.w=world;this.r=world.r;this.Geo=Geo;const few=this.few=world.q.trees<.9;this.root=new T.Group();world.root.add(this.root);this.near=few?46:75;this.o={};this.t=0;
    const box=new T.BoxGeometry(.01,.01,.01);box.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(72).fill(.5),3));
    const slot=(k,i)=>{const mat=k==='p'?walking(world.mProp):world.mProp,m=new T.Mesh(box,mat);m.castShadow=m.receiveShadow=true;m.visible=false;m.rotation.order='YXZ';this.root.add(m);return{k,i,m,e:null}};
    this.people=Array.from({length:few?5:12},(_,i)=>slot('p',i));this.parked=Array.from({length:few?2:4},(_,i)=>slot('m',i));
    this.riders=Array.from({length:few?3:6},(_,i)=>{const s=slot('r',i);s.m.geometry=this.geo('m',hash(i*7,3)*.59);s.m.visible=false;return s});this.blank=box}
  geo(k,q){const P=new this.Geo(0,1);k==='p'?this.w.city.person(P,0,0,0,0,q):moto3(this.w.city,P,q);const m=P.mesh(this.w.mProp,3);return m.geometry}
  // everybody who stands along the road now
  *folk(){for(const c of this.w.chunks.values())if(c.userData.folk)yield*c.userData.folk;if(this.w.forkFolk)yield*this.w.forkFolk;if(this.r.net)for(const c of this.w.cells.values())if(c.userData.folk)yield*c.userData.folk}
  take(s,e){s.e=e;e.live=s;e.keep=e.cuts.map(([g,a,b])=>part(g,a,b,0));s.m.geometry=this.geo(e.k,e.q);const o=this.r.on(e.x,e.z,e.i,{f:e.f,j:e.j||0});Object.assign(s,{s:o.s,lat:o.lat,f:o.f||0,lat0:o.lat,a:e.a,y:0,h:.13,vy:0,vl:0,vs:0,roll:0,wr:0,spin:0,calm:0,walk:hash(e.q*1e5,4)<.75?1.05+.5*hash(e.q*1e5,5):0,st:hash(e.q*1e5,6)*6,tum:null,quick:hash(e.q*1e5,7)<.4});
    const p=Math.cos(e.a)*o.tx+Math.sin(e.a)*o.tz;s.dir=p<0?-1:1;s.m.visible=true}
  free(s){const e=s.e;if(e){e.live=null;e.cuts.forEach(([g,a,b],i)=>part(g,a,b,1,e.keep[i]));e.keep=null}s.e=null;s.m.visible=false;if(s.m.geometry!==this.blank){s.m.geometry.dispose();s.m.geometry=this.blank}}
  at(s,h=0){const q=this.r.spot(s.s,s.lat,s.f,this.o);if(s.f&&!this.r.net&&this.r.forkAt(s.s)!==s.f)s.f=0;return q}
  // how far from the middle of the road someone can go: on an open street its wall is the limit
  rim(s){const r=this.r;if(!r.net||!s.f)return(s.f?r.lane(s.f).hw:r.hw)+RIM;const F=r.lane(s.f);return F.lim[s.lat>0?1:0][clamp(Math.round(s.s),0,F.n-1)]-.35}
  // open streets: a moto comes out of any street near a car, and at the end of a street it goes on into another one
  roam(s,own){const N=this.r.net,c=own[s.i%own.length];s.try=(s.try||0)+1;if(s.m.visible){const F=N.P[s.f-1],end=s.s<.6?0:s.s>F.n-1.6?1:-1;if(end>=0&&(s.dir>0)===(end===1)){const n=end?F.b:F.a,L=n<0?[]:N.nodes[n].l.filter(q=>q[0]!==F&&q[0].hw>2.5);if(!L.length){s.dir*=-1;s.lat*=-1;s.vl=0}else{const[Q,j]=L[hash(s.try,s.i)*L.length|0],d=j?-1:1;if(d!==s.dir)s.lat=-s.lat;s.f=Q.id;s.s=j?Q.n-1.7:.7;s.dir=d;s.lat=clamp(s.lat,-Q.hw+.6,Q.hw-.6)}}
      if((s.m.position.x-c.p.x)**2+(s.m.position.z-c.p.z)**2<240**2)return}
    const a=hash(s.try,s.i+3)*6.28,R=70+hash(s.try,s.i+4)*120,q=N.lane(c.p.x+Math.cos(a)*R,c.p.z+Math.sin(a)*R);if(!q||q.f.hw<2.6||q.f.n<8){s.m.visible=false;return}const v=6+4*hash(s.try,s.i+5),dir=hash(s.try,s.i+6)<.5?1:-1;Object.assign(s,{s:clamp(q.i,1,q.f.n-2),f:q.f.id,dir,v,v0:v,lat:dir*(q.f.hw-.9),vl:0,roll:0,wr:0,spin:0,calm:0,h:0,vy:0});s.m.visible=true}
  // cars: {p,vel} of every car that is driving; own: the cars of the people at this screen; hit(car, strength, x, z) tells a car that it touched a moto
  update(dt,cars,own,hit){dt=Math.min(dt,.05);const w=this.w,r=this.r,N=this.near;this.t-=dt;
    if(this.t<=0){this.t=.2;
      for(const s of[...this.people,...this.parked])if(s.e&&(!s.e.home()||own.every(c=>(c.p.x-s.m.position.x)**2+(c.p.z-s.m.position.z)**2>(N+22)**2)))s.e.home()?this.free(s):(s.e=null,s.m.visible=false);
      const L=[];for(const e of this.folk()){if(e.live||e.cuts.some(c=>!c[0]))continue;const d=Math.min(...own.map(c=>{const x=e.x-c.p.x,z=e.z-c.p.z;return Math.hypot(x,z)-(c.f?(x*c.f.x+z*c.f.z)*.35:0)}));if(d<N)L.push([d,e])}
      L.sort((a,b)=>a[0]-b[0]);let made=0;for(const[,e]of L){const s=(e.k==='p'?this.people:this.parked).find(s=>!s.e);if(s&&made<2){this.take(s,e);made++}}
      // riding motos come towards you or go your way, on the outer edge of the road
      if(r.net)for(const s of this.riders)this.roam(s,own);
      else if(r.loop)for(const s of this.riders){const c=own[s.i%own.length],o=c.o;if(!o)continue;const n=r.n,rel=s.m.visible?((s.s-o.s+n*1.5)%n-n/2)*r.step:-999;if(rel>-70&&rel<330)continue;const h=hash(s.i*31,Math.floor(o.s)+7),d=(s.m.visible?170:40)+h*130;if(r.forkAt(o.s+d/r.step)!==r.forkAt(o.s))continue;const go=h*7%1<.62?1:-1;Object.assign(s,{s:r.w(o.s+d/r.step|0)+.5,f:o.f||0,dir:go,v:7+4*(h*13%1),v0:7+4*(h*13%1),vl:0,roll:0,wr:0,spin:0,calm:0,h:0,vy:0});s.lat=go*((s.f?r.lane(s.f).hw:r.hw)-1);s.m.visible=true}}
    for(const s of this.people)if(s.e)this.walker(s,dt,cars,hit);
    for(const s of this.parked)if(s.e)this.bike(s,dt,cars,hit);for(const s of this.riders)if(s.m.visible)this.bike(s,dt,cars,hit)}
  // the nearest car that comes this way: how soon, and how close it will pass
  danger(x,z,cars,ahead){let b=null;for(const c of cars){const dx=x-c.p.x,dz=z-c.p.z,d=Math.hypot(dx,dz);if(d>34)continue;const v=Math.hypot(c.vel.x,c.vel.z);let t=0,m=d;if(v>1.5){const u=(dx*c.vel.x+dz*c.vel.z)/v;if(u<-2.4)continue;t=Math.max(0,u-2.2)/v;m=Math.abs(dx*c.vel.z-dz*c.vel.x)/v}if(t<ahead&&(!b||t<b.t))b={t,m,d,v,c}}return b}
  // through the air with a somersault, a slide on the back, up again with a hop, and a wave
  tumble(s,dt){const r=this.r,M=s.m,u=M.material.userData.u,B=s.tum;B.t+=dt;s.h+=s.vy*dt;s.vy-=9.8*dt;let pitch;if(s.h<=.13){s.h=.13;if(!B.down){B.down=B.t;if(s.vy<-3)s.vy*=-.3;else s.vy=0}else s.vy=0;const f=Math.exp(-dt*4);s.vs*=f;s.vl*=f}
    s.s+=s.vs*dt*B.sp;s.lat+=s.vl*dt;const m=this.rim(s)+(r.net?0:2.5);s.lat=clamp(s.lat,-m,m);if(r.net&&s.f)s.s=clamp(s.s,.5,r.lane(s.f).n-1.5);
    const full=B.n*6.283-1.45,air=.95;if(!B.down)pitch=full*clamp(B.t/air,0,1);else{const t=B.t-B.down;pitch=lerp(full*clamp(B.down/air,0,1),full,clamp(t*5,0,1));if(t>1)pitch=lerp(full,B.n*6.283,clamp((t-1)*2,0,1));if(t>1.5&&!B.hop){B.hop=1;s.vy=2.6}if(t>2.3){s.tum=null;s.calm=2.4;s.from=B.c;s.vs=s.vl=0}}
    const q=this.at(s);u.uGo.value=1.5;u.uWk.value=!B.down?Math.sin(B.t*22)*.9:B.t-B.down<1?Math.sin(B.t*14)*.35*(1-(B.t-B.down)):B.hop?Math.sin(B.t*16)*.7:.1;
    // turn round the hips, not round the feet
    const c=.86,a=s.a,sn=Math.sin(pitch),cs=Math.cos(pitch),low=c-.62*Math.abs(sn);M.position.set(q.x+Math.cos(a)*c*sn,q.y+s.h+low-c*cs,q.z+Math.sin(a)*c*sn);M.rotation.set(0,-a,pitch)}
  walker(s,dt,cars,hit){const r=this.r,M=s.m,u=M.material.userData.u,hw=()=>s.f?r.lane(s.f).hw:r.hw,side=Math.sign(s.lat)||1;if(s.tum){this.tumble(s,dt);return}let q=this.at(s);const k=this.danger(q.x,q.z,cars,1.1);
    if(k&&s.vy===0&&s.h<=.14&&(k.v>3?k.m<2.1&&(k.t<.75||k.m<1.5):k.d<2)&&Math.abs(s.lat)<hw()+RIM-.1&&s.quick){s.vy=2.7;s.vl=side*4.4;s.calm=2.6;s.from=k.c}
    if(s.vy||s.h>.14){s.h+=s.vy*dt;s.vy-=9.8*dt;if(s.h<=.13){s.h=.13;s.vy=0;s.vl=0}s.lat+=s.vl*dt}
    // touched by a car that drives: up they go. A slow car just pushes them aside
    for(const c of cars){const dx=q.x-c.p.x,dz=q.z-c.p.z,fx=c.f?c.f.x:0,fz=c.f?c.f.z:0,u=dx*fx+dz*fz,v=dx*fz-dz*fx,V=Math.hypot(c.vel.x,c.vel.z);if(V>5&&Math.abs(u)<2.6&&Math.abs(v)<1.3&&s.h<1.6){const sc=(s.f?r.lane(s.f).scale:1)/r.step,al=(c.vel.x*q.tx+c.vel.z*q.tz);s.tum={t:0,down:0,c,n:1+(hash(V*10,s.i)*2|0),sp:sc};s.vy=clamp(3.6+V*.07,4,6.2);s.vl=side*clamp(1.5+V*.06,1.6,4);s.vs=clamp(al*.45,-13,13);s.h=Math.max(s.h,.14);hit&&hit(c,.07,q.x,q.z,1);return}const d=Math.hypot(dx,dz);if(d<1.75)s.lat+=side*(1.75-d)}
    {const m=this.rim(s)+(r.net?0:.6);s.lat=clamp(s.lat,-m,m)}if(r.net&&s.f&&(s.s<1||s.s>r.lane(s.f).n-2))s.dir=s.s<1?1:-1;let go=0,face=Math.atan2(q.tz,q.tx)+(s.dir<0?Math.PI:0);
    if(s.calm>0){s.calm-=dt;if(s.from){const t=Math.atan2(s.from.p.z-q.z,s.from.p.x-q.x);face=t}}else if(s.walk){go=1;s.s+=s.dir*s.walk*dt/r.step*(s.f?r.lane(s.f).scale:1);s.lat+=clamp(s.lat0-s.lat,-dt*.6,dt*.6)}
    q=this.at(s);let d=face-s.a;d=Math.atan2(Math.sin(d),Math.cos(d));s.a+=d*Math.min(1,dt*7);s.st+=dt*s.walk*5.2;const air=s.h>.16?1:0;u.uGo.value=lerp(u.uGo.value,air?1.2:go,Math.min(1,dt*9));u.uWk.value=air?.55:Math.sin(s.st)*.42;
    M.position.set(q.x,q.y+s.h+(go?Math.abs(Math.cos(s.st))*.025:0),q.z);M.rotation.set(0,-s.a,air?.16:0)}
  bike(s,dt,cars,hit){const r=this.r,M=s.m,ride=s.k==='r',H=s.f?r.lane(s.f).hw:r.hw,side=Math.sign(s.lat)||1;let q=this.at(s);const sc=(s.f?r.lane(s.f).scale:1)/r.step;
    if(ride){const k=this.danger(q.x,q.z,cars,1.5);let want=s.dir*(H-1);if(k&&k.m<2.6)want=side*(H+.9);if(s.calm>0)s.calm-=dt;s.vl+=(clamp((want-s.lat)*2.2,-2.6,2.6)-s.vl)*Math.min(1,dt*(s.calm>0?1.2:5));let vt=s.calm>0?s.v0*.4:s.v0;for(const o of this.riders)if(o!==s&&o.m.visible&&o.dir===s.dir&&o.f===s.f){const g=(o.s-s.s)*s.dir*r.step;if(g>0&&g<7||g===0&&o.i<s.i)vt=Math.min(vt,o.v*.7)}s.v+=(vt-s.v)*Math.min(1,dt*.8);s.lat+=s.vl*dt;s.s+=s.dir*s.v*dt*sc}
    else{s.lat+=s.vl*dt;s.s+=s.vs*dt*sc;const f=Math.exp(-dt*3.2);s.vl*=f;s.vs*=f;s.spin*=f;s.a+=s.spin*dt}
    q=this.at(s);
    for(const c of cars){const fx=c.f?c.f.x:0,fz=c.f?c.f.z:0;for(const e of[1.05,-1.05]){const dx=q.x-c.p.x-fx*e,dz=q.z-c.p.z-fz*e,d=Math.hypot(dx,dz)||.01,over=1.4-d;if(over<=0)continue;
        const rl=-dx*q.tz+dz*q.tx,rs=dx*q.tx+dz*q.tz,V=Math.hypot(c.vel.x,c.vel.z),cs=c.vel.x*q.tx+c.vel.z*q.tz,out=Math.abs(rl)>.25?Math.sign(rl):side;s.lat+=out*over;if(ride)s.v=Math.max(2,s.dir*cs*.5);else s.vs+=clamp(cs*.35-s.vs,-7,7)*.7;
        if(!(s.calm>1.4)||!ride&&!s.bumped){s.calm=2.2;s.bumped=1;s.vl=out*clamp(1.6+V*.1,1.6,4);s.wr=out*clamp(1.2+V*.09,1.2,3.4)*(hash(V*100,3)<.5?-1:1);s.spin=clamp(cs*.05,-1,1)*out;hit&&hit(c,clamp(V/40,.12,.34),q.x,q.z)}}}
    {const m=this.rim(s);s.lat=clamp(s.lat,-m,m)};
    // it wobbles like a real one and always finds its balance again
    s.wr+=(-46*s.roll-3*s.wr)*dt;s.roll=clamp(s.roll+s.wr*dt,-.55,.55);q=this.at(s);const a=ride?Math.atan2(q.tz,q.tx)+(s.dir<0?Math.PI:0)+s.dir*Math.atan2(s.vl,Math.max(4,s.v))+s.roll*.25:s.a,up=.13*clamp((Math.abs(s.lat)-H+.1)/.3,0,1);
    M.position.set(q.x,q.y+up,q.z);M.rotation.set(s.roll+(ride?s.vl*.06*s.dir:0),-a,0)}
}
