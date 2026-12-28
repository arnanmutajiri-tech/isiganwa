// Two players on one computer: each one's keys, and each one's half of the screen.
import {clamp} from './route.js';
import {fmt,drawMap} from './hud.js';
export const KEYS=[{gas:'KeyW',brake:'KeyS',left:'KeyA',right:'KeyD',hand:'Space',back:'KeyZ',nitro:['KeyE','KeyQ'],show:'E'},{gas:'ArrowUp',brake:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',hand:'Comma',back:'KeyM',nitro:['Slash','Period'],show:'/'}];
export class Pad{
  constructor(k){this.k=k;this.s=0}
  read(keys,dt){const K=this.k,on=c=>keys[c]?1:0,st=on(K.right)-on(K.left),r=st&&Math.sign(st)!==Math.sign(this.s)&&this.s?7:st?3.2:5;this.s+=clamp(st-this.s,-dt*r,dt*r);this.back=on(K.back);return{gas:on(K.gas),brake:on(K.brake),hand:on(K.hand),nitro:K.nitro.some(c=>keys[c])?1:0,steer:this.s,analog:0}}
}
const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.append(e);return e};
export class Half{
  constructor(root,i){this.i=i;const e=this.e=el('div','half',root),n=el('div','who',e);this.pos=el('b',0,n);this.name=el('span',0,n);this.name.textContent='Player '+(i+1);
    this.left=el('div','togo',e);const M=el('canvas',0,e);M.width=M.height=330;this.map=M.getContext('2d');this.warnE=el('div','say',e);const b=el('div','low',e),s=el('div','sp',b);this.kmh=el('b',0,s);el('small',0,s).textContent='km/h';const w=el('div','pw',b),t=el('p',0,w);t.append('Nitro ');el('kbd',0,t).textContent=KEYS[i].show;this.bar=el('div','bar',w);this.fuel=el('i',0,this.bar);this.gainE=el('div','got',w);this.was={}}
  set(e,k,v){if(this.was[k]!==v){this.was[k]=v;e.textContent=v}}
  say(t){this.warnE.textContent=t;this.warnE.classList.remove('on');void this.warnE.offsetWidth;this.warnE.classList.add('on')}
  gain(why,n){const e=this.gainE;e.textContent=n?`${why} +${n}`:why;e.classList.remove('on');void e.offsetWidth;e.classList.add('on')}
  tick(c,rank,left,r,cars){if((this.k=(this.k||0)+1)%3===0)drawMap(this.map,150,c.car,r,cars);const lap=r.laps>1&&c.end==null?`Lap ${clamp(r.laps-Math.floor(left/r.step/r.n-1e-6),1,r.laps)} of ${r.laps}, `:'';this.set(this.pos,'pos',rank===1?'1st':'2nd');this.set(this.kmh,'v',String(Math.round(Math.abs(c.car.speed*3.6))));this.set(this.left,'left',c.end!=null?fmt(c.end):lap+(left<1000?Math.max(0,Math.round(left/10)*10)+' m to go':(left/1000).toFixed(1)+' km to go'));
    const v=Math.round(c.fuel*100);if(v!==this.was.fuel){this.was.fuel=v;this.fuel.style.width=v+'%'}this.bar.classList.toggle('burn',c.boost>0)}
}
