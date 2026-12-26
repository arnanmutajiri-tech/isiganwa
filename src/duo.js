// Two players on one computer: each one's keys, and each one's half of the screen.
import {clamp} from './route.js';
import {POWERS,others} from './powers.js';
import {fmt,drawMap} from './hud.js';
export const KEYS=[{gas:'KeyW',brake:'KeyS',left:'KeyA',right:'KeyD',hand:'Space',back:'KeyZ',show:['Q','E'],swap:['1','2']},{gas:'ArrowUp',brake:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',hand:'Comma',back:'KeyM',show:['.','/'],swap:['K','L']}];
// which player an action key belongs to
export const owner=code=>/^(Period|Slash|Backspace|KeyK|KeyL)$/.test(code)?1:0;
export class Pad{
  constructor(k){this.k=k;this.s=0}
  read(keys,dt){const K=this.k,on=c=>keys[c]?1:0,st=on(K.right)-on(K.left),r=st&&Math.sign(st)!==Math.sign(this.s)&&this.s?7:st?3.2:5;this.s+=clamp(st-this.s,-dt*r,dt*r);this.back=on(K.back);return{gas:on(K.gas),brake:on(K.brake),hand:on(K.hand),steer:this.s,analog:0}}
}
const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;if(p)p.append(e);return e};
export class Half{
  constructor(root,i,icons){this.i=i;const e=this.e=el('div','half',root),n=el('div','who',e);this.pos=el('b',0,n);this.name=el('span',0,n);this.name.textContent='Player '+(i+1);
    this.left=el('div','togo',e);const M=el('canvas',0,e);M.width=M.height=330;this.map=M.getContext('2d');this.warnE=el('div','say',e);const b=el('div','low',e),s=el('div','sp',b);this.kmh=el('b',0,s);el('small',0,s).textContent='km/h';const w=el('div','pw',b);this.hp=el('i',0,el('div','bar',w));const r=el('div','two',w);
    this.slots=[0,1].map(j=>{const d=el('div','slot',r);const p=el('i',0,d),k=el('kbd',0,d);k.textContent=KEYS[i].show[j];const o={d,p,n:el('b',0,d),t:el('span',0,d)},a=el('div','alt',d);el('kbd',0,a).textContent=KEYS[i].swap[j];o.a=[el('em',0,a),el('em',0,a)];return o});this.icons=icons;this.was={}}
  set(e,k,v){if(this.was[k]!==v){this.was[k]=v;e.textContent=v}}
  say(t){this.warnE.textContent=t;this.warnE.classList.remove('on');void this.warnE.offsetWidth;this.warnE.classList.add('on')}
  empty(j){const d=this.slots[j].d;d.classList.remove('no');void d.offsetWidth;d.classList.add('no')}
  tick(c,rank,left,r,cars){if((this.k=(this.k||0)+1)%3===0)drawMap(this.map,150,c.car,r,cars);const lap=r.laps>1&&c.end==null?`Lap ${clamp(r.laps-Math.floor(left/r.step/r.n-1e-6),1,r.laps)} of ${r.laps}, `:'';this.set(this.pos,'pos',rank===1?'1st':'2nd');this.set(this.kmh,'v',String(Math.round(Math.abs(c.car.speed*3.6))));this.set(this.left,'left',c.end!=null?fmt(c.end):lap+(left<1000?Math.max(0,Math.round(left/10)*10)+' m to go':(left/1000).toFixed(1)+' km to go'));
    const hp=Math.max(0,Math.round(c.hp));if(hp!==this.was.hp){this.was.hp=hp;this.hp.style.width=hp+'%';this.hp.style.background=hp>55?'#43e07a':hp>28?'#f2b705':'#ff3b30'}
    this.slots.forEach((s,j)=>{const k=c.kit[j];if(this.was['k'+j]!==k){this.was['k'+j]=k;s.p.style.backgroundImage=`url(${this.icons[k]})`;s.t.textContent=POWERS[k].say;others(k,j).forEach((q,n)=>s.a[n].style.backgroundImage=`url(${this.icons[q]})`)}this.set(s.n,'n'+j,String(c.ammo[j]));s.d.classList.toggle('none',!c.ammo[j])})}
}
