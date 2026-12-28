// The short lesson and the button reminders. The lesson moves on when the player has really done each thing.
const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
// what to press: keys on a computer, [name, button on the screen] on a phone
const PRESS={
  gas:{keys:['↑','W'],touch:['Gas','#tgas']},
  steer:{keys:['← →','A D'],touch:['Wheel','#twheel']},
  nitro:{keys:['Hold E','Slash'],touch:['Hold Nitro','#tnitro']},
  slide:{keys:['Space','← →'],touch:['Hand brake','#thand','Wheel','#twheel'],join:'and'},
  back:{keys:['Hold Z'],touch:['Hold Look back','#tback']}};
class Card{ // the box with the words and the keys
  constructor(phone){this.phone=phone;this.e=$('#coach')}
  show(n,text,press){for(const b of document.querySelectorAll('.point'))b.classList.remove('point');this.e.hidden=!text;if(!text)return;$('#cstep').textContent=n||'';$('#ctext').textContent=text;const K=$('#ckeys');K.replaceChildren();const how=document.body.dataset.steer,p=press==='steer'&&how==='arrows'?{...PRESS.steer,touch:['Arrows','#tarrows']}:PRESS[press];if(!p)return;
    if(press==='steer'&&this.phone&&how==='tilt')K.append(el('kbd',null,'Tilt your phone'));
    else(this.phone?p.touch.filter((_,i)=>i%2===0):p.keys).forEach((k,i)=>{if(i)K.append(el('span',null,p.join||'or'));K.append(el('kbd',null,k))});
    if(this.phone)for(const id of p.touch.filter((_,i)=>i%2))$(id).classList.add('point')}
  close(){this.show()}}

const GOOD=['Good.','Nice.','That’s it.','Well done.'];
export class Lesson{
  constructor({race,car,phone,say,done}){Object.assign(this,{race,car,say,done});this.card=new Card(phone);this.front=race.all[1];this.rear=race.all[2];this.i=-1;this.t=0;this.next()}
  steps=[
    {text:'Press and hold to drive.',press:'gas',ok:()=>this.car.speed>9},
    {text:'Steer to the left, then to the right.',press:'steer',start(){this.L=this.R=0},ok(I){if(I.steer<-.45)this.L=1;if(I.steer>.45)this.R=1;return this.L&&this.R}},
    {text:'Drive through a yellow light. It fills your nitro.',press:'steer',start(){this.got=0},ok:()=>this.got},
    {text:'Now use it. Hold nitro where the road is straight.',press:'nitro',fill:1,start(){this.held=0},ok(I,dt){this.held+=this.race.me.boost>0?dt:0;return this.held>.9}},
    {text:'Steer and press the handbrake. Sliding round a bend earns nitro too.',press:'slide',start(){this.held=0},ok(I,dt){this.held+=this.race.me.slid>0?dt:0;return this.held>.7||this.t>30}},
    {text:'Pass the car in front, close to it but without touching.',press:'nitro',front:22,start(){this.pass=0},fill:1,ok:()=>this.pass||this.t>40},
    {text:'Look behind you. Someone is coming.',press:'back',rear:15,start(){this.held=0},ok(I,dt){this.held=I.back?this.held+dt:0;return this.held>.8}}];
  get step(){return this.steps[this.i]}
  next(){this.i++;this.t=0;this.pause=0;const s=this.step;if(!s){this.card.close();this.over=1;this.done();return}if(s.start)s.start.call(this);this.card.show(`${this.i+1} of ${this.steps.length}`,s.text,s.press)}
  // where the two other cars should be, in metres from the player. The one to pass comes closer and closer, and stays behind once you are by
  want(c){const s=this.step||{};if(c!==this.front)return-(s.rear||120);if(!s.front)return 130;const st=this.race.r.step,d=(c.s-this.race.me.s)*st;return d<0?-12:Math.max(-12,s.front-Math.max(0,this.t-3)*(this.race.me.boost>0?9:2.5))}
  heard(w,why){if(w==='got')this.got=1;if(w==='gain'&&why==='Close pass')this.pass=1}
  tick(dt,I){if(this.over)return;if(this.pause){this.pause-=dt;if(this.pause<=0)this.next();return}
    const s=this.step,m=this.race.me;this.t+=dt;if(s.fill&&m.fuel<.25&&m.boost<=0)m.fuel=.8;
    if(this.t>.6&&s.ok.call(this,I,dt)){this.pause=1.3;this.card.show('',GOOD[this.i%GOOD.length])}}
  close(){this.over=1;this.card.close()}
}
// Beginner races: a reminder when it would help right now, and not again too soon
export class Tips{
  constructor({race,phone}){this.race=race;this.card=new Card(phone);this.rest=5;this.on=0;this.used={}}
  heard(w){if(w==='nitro'&&this.k==='nitro'&&this.on>0)this.on=.4;if(w==='nitro')this.used.nitro=this.race.t}
  pick(){const r=this.race,m=r.me,old=(k,s)=>r.t-(this.used[k]??-99)>s;
    if(m.fuel>.5&&!r.car.loose&&!m.fk&&!r.G&&[2,6,10,14,18,22,26,30].every(d=>Math.abs(r.r.k[r.r.w(Math.round(m.s)+d)])<.004)&&old('nitro',14))return['The road is straight. Use your nitro.','nitro','nitro'];
    if(m.tow>.3&&m.fuel<.8&&old('tow',40))return['Stay behind this car. Its wind fills your nitro.',null,'tow'];
    if(m.fuel<.3&&old('lights',30)){return old('slide',60)&&r.t>25?['Slide round a bend to earn nitro.','slide','slide']:['Drive through the yellow lights to earn nitro.','steer','lights']}return null}
  tick(dt,I){if(this.on>0){this.on-=dt;if(this.on<=0){this.card.close();this.rest=6}return}this.rest-=dt;if(this.rest>0)return;const p=this.pick();if(!p){this.rest=.4;return}this.k=p[2];this.used[this.k]=this.race.t;this.on=4;this.card.show('',p[0],p[1])}
  close(){this.card.close()}
}
