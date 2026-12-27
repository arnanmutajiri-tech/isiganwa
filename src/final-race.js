// The race of a grand final: six racing cars that are all the same, no attacks, only nitro. The tank fills slowly by itself,
// faster close behind another car and after a bend that was driven without touching the wall.
import {clamp,lerp} from './route.js';
import {Race,Racer} from './race.js';
import {RACER,FAST} from './formula.js';
export const TEAMS=['Akagera Racing','Virunga Speed','Nyungwe Motors','Muhazi Racing','Rusizi Racing'],MYTEAM='Ganza Racing';
const NAMES=['Keza','Manzi','Ineza','Shema','Teta'],COLORS=['#1f8fd0','#d3222b','#f2b705','#1f9d57','#e9e7df'];
// how fast a bend can be driven: v² (sharpness - down) = grip
export const PACE={grip:.80*FAST.mu*9.81,down:.80*FAST.mu*FAST.down/FAST.mass,brake:15,top:93};
export const cornering=(k,skill=1)=>{const g=PACE.grip*skill*skill,d=Math.abs(k)-PACE.down*skill*skill;return d<=g/(PACE.top*PACE.top)?PACE.top:Math.sqrt(g/d)};
class FinalRacer extends Racer{
  reset(s,lat){super.reset(s,lat);this.fuel=.5;this.tow=0;this.clean=0;this.off=(this.skill%.013-.006)*90}
  // the tank: 1 is full, enough for about 3.5 seconds
  tank(dt,go){const R=this.race,st=R.r.step;this.tow=0;for(const o of R.all)if(o!==this&&o.alive&&o.end==null){const d=(o.s-this.s)*st;if(d>3&&d<34&&Math.abs(o.lat-this.lat)<1.7&&this.v>28)this.tow=Math.max(this.tow,1-(d-3)/34)}
    if(!go||this.end!=null)return;let up=1/24;if(this.tow)up+=this.tow/6;const k=Math.abs(R.r.k[R.r.w(Math.floor(this.s))]);
    if(k>.008){this.clean+=dt;if(this.car&&(this.car.hit>.12||this.car.o.out>.8))this.clean=-9}else{if(this.clean>.7){this.fuel=Math.min(1,this.fuel+.16);if(this.me&&this.race.on)this.race.on('clean',null,null,this)}this.clean=0}
    if(this.want&&this.fuel>.02&&!(this.dry&&this.fuel<.12)){this.dry=0;this.boost=.12;this.fuel-=dt/3.5;if(this.fuel<=.02)this.dry=1}else this.fuel+=up*dt;this.fuel=clamp(this.fuel,0,1)}
  drive(dt,go){const R=this.race,r=R.r,st=r.step,k0=this.skill,i=Math.floor(this.s),me=R.me;this.brk=0;this.tank(dt,go);
    if(this.end!=null)this.v=Math.max(0,this.v-dt*9);
    else if(go){let vt=PACE.top;for(let j=0;j<62;j+=2){const v=cornering(r.lk0[r.w(i+j)],k0);if(v<vt)vt=Math.min(vt,Math.sqrt(v*v+2*PACE.brake*k0*j*st))}
      // nobody drives off and out of sight, and nobody waits for you either
      const gap=(me.s-this.s)*st;const h=clamp(1+gap/1800,R.ai.lo,R.ai.hi);vt*=h;
      let ac=Math.min(11.5,(300*k0+clamp(gap,-150,250)*.16)/Math.max(this.v,6))-.00036*this.v*this.v+this.tow*2;if(this.boost>0)ac+=R.push;
      this.want=this.v>32&&vt>this.v+9&&(this.want||this.fuel>.45+.4*Math.abs(Math.sin(this.s*.01+this.off)));
      if(this.v<vt)this.v=Math.min(vt,this.v+ac*dt);else{this.v=Math.max(vt,this.v-26*dt);this.brk=this.v>vt+.6?1:0}
      const lim=this.edge-1.15;let want=clamp(lerp(r.line[r.w(i+3)],0,this.start>0?1:0)+this.off*.35,-lim,lim);
      if(this.s-this.gridS<30)want=lerp(this.gridL,want,clamp((this.s-this.gridS)/30,0,1));
      for(const o of R.all){if(o===this||!o.alive)continue;const d=(o.s-this.s)*st,near=Math.abs(o.lat-this.lat);
        if(d>0&&d<7+Math.max(0,this.v-o.v)*1.5&&near<2.4){want=o.lat+(o.lat>want||o.lat>lim*.5?-2.7:2.7);if(Math.abs(want)>lim)want=o.lat+(want>0?-2.7:2.7);if(near<1.9&&d<8)this.v=Math.min(this.v,Math.max(o.v-.4,3))}
        // keep room for a car alongside
        else if(Math.abs(d)<5.5&&near<3)want=o.lat+(this.lat>=o.lat?2.6:-2.6)}
      want=clamp(want,-lim,lim);this.vl+=clamp(clamp((want-this.lat)*1.6,-6,6)*clamp(this.v/14,0,1)-this.vl,-dt*16,dt*16)}
    else{this.v=0;this.vl=0}
    this.lat+=this.vl*dt;const e=this.edge-.8;if(Math.abs(this.lat)>e){this.lat=clamp(this.lat,-e,e);this.vl*=-.2}
    this.s+=this.v*dt/st/(1-clamp(this.lat*r.k[r.w(i)],-.35,.35));this.yaw+=(Math.atan2(this.vl,Math.max(this.v,8))-this.yaw)*Math.min(1,dt*7)}
}
export class FinalRace extends Race{
  constructor(o){super({...o,power:false})}
  cast(o){this.top=95;this.push=9;const mk=q=>new FinalRacer(this,{kind:RACER,...q});
    this.me=mk({id:o.myId||'me',name:o.myName||'You',team:o.team,color:o.color,me:true,car:o.car});this.all=[this.me];this.own=[this.me];
    const cols=COLORS.filter(c=>c!==o.color);if(o.friends)o.friends.forEach((f,i)=>this.all.push(mk({...f,kind:RACER,car:null,color:cols[i%cols.length],net:true})));
    else if(!o.alone)for(let i=0;i<5;i++)this.all.push(mk({id:'r'+i,name:NAMES[i],color:COLORS[i]===o.color?'#7d3fc4':COLORS[i],skill:[1,.985,.965,.945,.925][i]*(o.pace||1)}));
    this.all.forEach((c,i)=>c.team=i?o.friends?c.team||c.name:o.teams[i-1]:o.team)}
  // one behind the other, left and right by turns. slot: where you start, 0 is in front
  grid(){const n=this.all.length,L=this.friends?[...this.all].sort((a,b)=>a.id<b.id?-1:1):this.all.slice(1);if(!this.friends)L.splice(clamp(this.slot??n-1,0,n-1),0,this.me);
    L.forEach((c,i)=>{c.reset(this.r.startI-gridAt(i),(i%2?1:-1)*this.r.hw*.45);c.gridS=c.s;c.gridL=c.lat;if(c.car)this.seat(c);if(c.buf)c.buf.length=0});this.P.clear();this.t=0;for(const c of this.all)c.place(0)}
  update(dt,go,time){const m=this.me;m.want=this.nitro&&go&&m.end==null?1:0;m.tank(dt,go);if(m.tow&&go&&m.car.thr>.5)m.car.v.addScaledVector(m.car.f,2.2*m.tow*dt);super.update(dt,go,time)}
}
export const gridAt=i=>1.35+1.2*i;
