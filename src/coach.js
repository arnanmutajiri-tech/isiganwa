// The short lesson and the button reminders. The lesson moves on when the player has really done each thing.
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
// what to press: keys on a computer, [name, button on the screen] on a phone
const PRESS={
  gas:{keys:['↑','W'],touch:['Gas','#tgas']},
  steer:{keys:['← →','A D'],touch:['Wheel','#twheel']},
  hit:{keys:['Q','Full stop'],touch:['Any attack','#thits']},
  aid:{keys:['E','Slash'],touch:['Boost','#p-vuba']},
  both:{keys:['1','2'],touch:['Another attack','#thits','Another help','#taids'],join:'and'},
  nextaid:{keys:['2','L'],touch:['Repair','#p-garage']},
  // a phone has a button for each power
  shield:{keys:[],touch:['Shield','#p-ingabo']},
  repair:{keys:[],touch:['Repair','#p-garage']},
  back:{keys:['Hold Z'],touch:['Hold Look back','#tback']},
  rear:{keys:['Hold Z','Q'],touch:['Hold Look back','#tback','Any attack','#thits'],join:'and'}};
class Card{ // the box with the words and the keys
  constructor(phone){this.phone=phone;this.e=$('#coach')}
  show(n,text,press){for(const b of document.querySelectorAll('.point'))b.classList.remove('point');this.e.hidden=!text;if(!text)return;$('#cstep').textContent=n||'';$('#ctext').textContent=text;const K=$('#ckeys');K.replaceChildren();const how=document.body.dataset.steer,p=press==='steer'&&how==='arrows'?{...PRESS.steer,touch:['Arrows','#tarrows']}:PRESS[press];if(!p)return;
    if(press==='steer'&&this.phone&&how==='tilt')K.append(el('kbd',null,'Tilt your phone'));
    else(this.phone?p.touch.filter((_,i)=>i%2===0):p.keys).forEach((k,i)=>{if(i)K.append(el('span',null,p.join||'or'));K.append(el('kbd',null,k))});
    if(this.phone)for(const id of p.touch.filter((_,i)=>i%2))$(id).classList.add('point')}
  close(){this.show()}}

const GOOD=['Good.','Nice.','That’s it.','Well done.'];
export class Lesson{
  constructor({race,car,phone,say,done}){Object.assign(this,{race,car,say,done});this.card=new Card(phone);if(phone)Object.assign(this.steps[8],{text:'You have every power. Tap another attack, then another help.',fill:2});this.front=race.all[1];this.rear=race.all[2];this.i=-1;this.t=0;this.gap=0;this.next()}
  steps=[
    {text:'Press and hold to drive.',press:'gas',ok:()=>this.car.speed>9},
    {text:'Steer to the left, then to the right.',press:'steer',start(){this.L=this.R=0},ok(I){if(I.steer<-.45)this.L=1;if(I.steer>.45)this.R=1;return this.L&&this.R}},
    {text:'Drive through a light. Red fills your attack, green fills your help.',press:'steer',front:60,start(){this.got=0},ok:()=>this.got},
    {text:'Shoot the car in front of you.',press:'hit',front:36,rear:45,start(){this.shot=0},ok:()=>this.shot===1,fill:0},
    {text:'Look behind you. Someone is coming.',press:'back',rear:15,start(){this.held=0},ok(I,dt){this.held=I.back?this.held+dt:0;return this.held>.8}},
    {text:'Keep looking behind you, and shoot.',press:'rear',rear:15,start(){this.shot=0},ok:()=>this.shot===2,fill:0},
    {text:'Now they shoot at you. Wait until the fireball is close, then swerve.',press:'steer',rear:70,start(){this.ball=null;this.tries=0;this.wait=3},ok(I,dt){return this.dodge(dt)}},
    {text:'Use your help. This one is Boost.',press:'aid',start(){this.help=0},ok:()=>this.help,fill:1},
    {text:'You have every power. Change your attack, then change your help.',press:'both',start(){this.c1=this.c2=0;this.last=[...this.race.me.kit]},ok:()=>this.c1&&this.c2}];
  get step(){return this.steps[this.i]}
  next(){this.i++;this.t=0;this.pause=0;const s=this.step;if(!s){this.card.close();this.over=1;this.done();return}if(s.start)s.start.call(this);this.card.show(`${this.i+1} of ${this.steps.length}`,s.text,s.press)}
  // where the two other cars should be, in metres from the player
  want(c){const s=this.step||{};return c===this.front?s.front||130:-(s.rear||120)}
  dodge(dt){const r=this.race,me=r.me,st=r.r.step;if(!this.ball){this.wait-=this.car.speed>8?dt:0;if(this.wait>0)return 0;r.fire(this.rear,'umuriro',[me.id]);this.ball=r.balls[r.balls.length-1];this.hurt=0;this.close=0;return 0}
    const b=this.ball,d=(me.s-b.s)*st;b.v=Math.max(me.v,0)+15;b.life=5;if(!this.close&&d<26){this.close=1;this.say('Swerve now!')}
    if(this.hurt){this.ball=null;this.wait=3;if(++this.tries>2)return 1;this.card.show(`${this.i+1} of ${this.steps.length}`,'It hit you. Try again, and swerve when it is close.','steer');return 0}
    if(d<-3){b.life=0;return 1}return r.balls.includes(b)?0:1}
  heard(w,b,k){if(this.last&&this.card.phone&&(w==='hit'||w==='aid')){const i=w==='aid'?1:0;if(k!==this.last[i])this[i?'c2':'c1']=1}if(w==='got')this.got=1;if(w==='hurt')this.hurt=1;if(w==='hit')this.shot=b?2:1;if(w==='aid')this.help=1;if(w==='nexthit')this.c1=1;if(w==='nextaid')this.c2=1}
  tick(dt,I){if(this.over)return;for(const c of this.race.all)c.hp=100;if(this.pause){this.pause-=dt;if(this.pause<=0)this.next();return}
    const s=this.step;this.t+=dt;if(s.fill!=null)for(const i of s.fill===2?[0,1]:[s.fill])if(!this.race.me.ammo[i])this.race.me.ammo[i]=1;
    if(this.t>.6&&s.ok.call(this,I,dt)){this.pause=1.3;this.card.show('',GOOD[this.i%GOOD.length])}}
  close(){this.over=1;this.card.close()}
}
// Beginner races: a reminder when a button would help right now, and not again too soon after it was used
export class Tips{
  constructor({race,phone}){this.race=race;this.card=new Card(phone);this.rest=5;this.on=0;this.used={}}
  heard(w,b){const k=w==='hit'?b?'rear':'hit':w;this.used[k]=this.race.t;if(this.on>0&&this.k===k)this.on=.4}
  pick(){const r=this.race,m=r.me,st=r.r.step,a=r.ahead(m),b=r.behind(m),old=(k,s)=>r.t-(this.used[k]??-99)>s,ph=this.card.phone,[h,g]=ph?['umuriro',m.hp<55?'garage':m.hp<80&&!m.shield&&old('shield',12)?'ingabo':'vuba']:m.kit,near=h==='umuyaga'?12:h==='inkuba'?300:160;
    const ball=r.balls.find(b=>b.to===m&&Math.abs(b.s-m.s)*st<70);if(ball&&old('dodge',9)){this.used.dodge=r.t;return['A fireball is after you. Swerve when it is close.','steer','dodge']}
    if(m.ammo[1]&&g==='garage'&&m.hp<55&&old('aid',6))return['Your car is damaged. Repair it.',ph?'repair':'aid','aid'];
    if(!ph&&m.ammo[1]&&m.hp<45&&old('nextaid',12))return['Your car is damaged. Change your help to Repair.','nextaid'];
    if(m.ammo[1]&&g==='ingabo'&&m.hp<80&&!m.shield&&old('aid',12)){this.used.shield=r.t;return['Put up your shield.',ph?'shield':'aid','aid']}
    if(m.ammo[0]&&a&&(a.s-m.s)*st<near&&old('hit',14))return[h==='umuyaga'?'Blow away the cars next to you.':'Shoot the car in front.','hit'];
    if(m.ammo[0]&&h!=='umuyaga'&&b&&(m.s-b.s)*st<60&&old('rear',26))return['Someone is behind you. Look back and shoot.','rear'];
    if(m.ammo[1]&&g==='vuba'&&!r.car.loose&&!m.fk&&[2,6,10,14,18,22,26,30].every(d=>Math.abs(r.r.k[r.r.w(Math.round(m.s)+d)])<.004)&&old('aid',14))return['The road is straight. Use your boost.','aid'];
    if(!m.ammo[0]&&!m.ammo[1]&&old('got',10))return['Drive through the lights to fill your powers.','steer','got'];return null}
  tick(dt,I){if(this.on>0){this.on-=dt;if(this.on<=0){this.card.close();this.rest=5}return}this.rest-=dt;if(this.rest>0||!this.race.me.alive)return;const p=this.pick();if(!p){this.rest=.4;return}this.k=p[2]||p[1];if(this.used[this.k]==null||this.k!=='dodge')this.used[this.k]=this.race.t;this.on=4;this.card.show('',p[0],p[1])}
  close(){this.card.close()}
}
