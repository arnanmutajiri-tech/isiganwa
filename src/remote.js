// Televisions: the whole game with only a remote control. A remote sends one button at a time, so the car speeds up by
// itself. Left and right steer, OK (or up) is nitro, down brakes, Back pauses. On some televisions the arrows move a pointer
// instead: then the car goes where the pointer is. start.js decides what is a television; nothing here runs elsewhere.
const $=s=>document.querySelector(s),clamp=(v,a,b)=>v<a?a:v>b?b:v;
const DIR={37:'left',38:'up',39:'right',40:'down',ArrowLeft:'left',ArrowUp:'up',ArrowRight:'right',ArrowDown:'down'};
const BACK=new Set([461,10009,27,8,166]),BACKS=new Set(['GoBack','BrowserBack','XF86Back','Escape','Backspace']),PLAY=new Set([19,179,415,10252]),PLAYS=new Set(['MediaPlayPause','MediaPlay','MediaPause','Pause']);
const typing=()=>document.activeElement&&document.activeElement.matches('input');
export const nameOf=e=>DIR[e.keyCode]||DIR[e.key]||(e.keyCode===13||e.keyCode===23||e.key==='Enter'||e.key==='Select'?'ok':BACK.has(e.keyCode)||BACKS.has(e.key)?'back':PLAY.has(e.keyCode)||PLAYS.has(e.key)?'play':null);

export class Remote{
  constructor({pause,resume,menu}){this.do={pause,resume,menu};this.d={};this.t={};this.up={};this.burst=0;this.at=null;this.last=null;this.backAt=-1e9;
    addEventListener('keydown',e=>this.key(e),true);addEventListener('keyup',e=>this.let(e),true);addEventListener('blur',()=>{this.d={}});
    for(const n of['pointermove','pointerdown','pointerup','pointercancel'])addEventListener(n,e=>this.point(e),true);
    addEventListener('popstate',()=>{if(this.state()!=='menu'&&this.state()!=='load')this.back();this.hold()});
    // many televisions leave the full view when Back is pressed, and tell the page nothing else
    document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&this.driving())this.back()});
    $('#more').addEventListener('click',()=>{if(this.opts())$('#opts [aria-pressed=true]').focus()});$('#optsok').addEventListener('click',()=>setTimeout(()=>$('#more').focus()));
    document.addEventListener('focusin',e=>{if(e.target.matches('button,input,summary,a'))this.last=e.target});
    this.was=this.state();new MutationObserver(()=>this.turn()).observe(document.body,{attributes:true,attributeFilter:['data-state']});this.turn()}
  // small screens keep the time of day and the weather in a box of their own
  opts(){return document.body.classList.contains('opts')&&$('#optsok').offsetHeight>0}
  state(){return document.body.dataset.state}
  driving(){const s=this.state();return s==='drive'||s==='show'}
  // a new screen: the right button is ready under OK
  turn(){const s=this.state(),was=this.was;if(s===was&&this.on)return;this.on=1;this.was=s;this.d={};this.burst=0;this.at=null;this.from=null;
    if(s==='drive'){if(document.activeElement)document.activeElement.blur();this.hold()}
    if(s==='menu')requestAnimationFrame(()=>{const l=this.last;(was==='load'||!l||!this.list().includes(l)?$('#go'):l).focus()})}
  // Back leaves a web page unless there is a page to go back to, so a race always keeps one
  hold(){const s=this.state();if(s!=='menu'&&s!=='load'&&!(history.state&&history.state.tv))history.pushState({tv:1},'')}
  back(){const n=performance.now();if(n-this.backAt<500)return;this.backAt=n;const s=this.state();if(s==='pause')this.do.resume();else if(s==='done')this.do.menu();else if(this.driving())this.do.pause()}
  key(e){if(e.ctrlKey||e.altKey||e.metaKey)return;const k=nameOf(e),s=this.state();if(!k)return;
    if(typing()&&(k==='back'||k==='left'||k==='right'||k==='ok'))return;
    const mine=()=>{e.preventDefault();e.stopImmediatePropagation()};
    if(k==='back'){if(s==='menu'&&this.opts()){mine();$('#optsok').click();$('#more').focus();return}if(s==='menu'||s==='load')return;mine();if(!e.repeat)this.back();return}
    if(k==='play'){mine();if(!e.repeat&&(s==='pause'||this.driving()))this.back();return}
    if(s==='drive'){mine();this.at=null;const n=performance.now();if(!this.d[k]){this.t[k]=n;if(k==='ok'||k==='up')this.burst=1.4;if(k==='down')this.burst=0}
      this.d[k]=1;this.up[k]=0;if(k==='left')this.d.right=0;if(k==='right')this.d.left=0;return}
    if(k==='ok'){const a=document.activeElement;if(e.keyCode!==13&&a&&a.matches('button,a,summary')){mine();if(!e.repeat)a.click()}else if(!a||a===document.body){mine();this.first()}return}
    mine();this.move(k)}
  // some remotes send "down, up, down, up" while a button is held: a very short press lasts until the next one
  let(e){const k=nameOf(e);if(!k||!this.d[k])return;const n=performance.now();if(n-this.t[k]<60)this.up[k]=n+150;else this.d[k]=0}
  // what the car should do now
  // a thumb can't steer and brake at once, so the car eases off the gas by itself in a long, fast bend
  read(dt,speed=0){const n=performance.now(),d=this.d;for(const k in this.up)if(this.up[k]&&n>this.up[k]){this.up[k]=0;d[k]=0}this.burst=Math.max(0,this.burst-dt);{const s=d.left||d.right||this.at&&Math.abs(this.at.s)>.6;this.bend=s?(this.bend||0)+dt:0}const ease=this.bend>.4&&speed>28?.45:1;
    const brake=d.down||(this.at&&this.at.low)?1:0;return{gas:brake?0:ease,brake,nitro:!brake&&(d.ok||d.up||this.burst>0||(this.at&&this.at.press))?1:0,st:(d.right?1:0)-(d.left?1:0),point:this.at?this.at.s:null}}
  point(e){if(this.state()!=='drive'||(e.target.closest&&e.target.closest('button')))return;const w=innerWidth,h=innerHeight,x=e.clientX/w*2-1,y=e.clientY/h;
    const s=Math.sign(x)*clamp((Math.abs(x)-.07)/.62,0,1)**1.4;
    if(e.type==='pointermove'){if(!this.from){this.from=[x,y];return}if(Math.hypot(x-this.from[0],y-this.from[1])<.06&&!this.at)return;this.hover=1;this.at={s,low:y>.9,press:this.at&&this.at.press};return}
    const on=e.type==='pointerdown';if(this.hover)this.at={s,low:y>.9,press:on};else this.at=on?{s:Math.abs(x)<.3?0:s,low:y>.9,press:Math.abs(x)<.3&&y<=.9}:null;if(on&&this.at.press)this.burst=1.4}
  // ---- moving between the buttons
  list(){const s=this.state(),box=s==='menu'?this.opts()?['#opts']:['#menu','#card']:s==='pause'?['#pause']:s==='done'?['#done']:['#load'],T=$('#trips'),R=T.getBoundingClientRect();
    return box.flatMap(q=>[...document.querySelectorAll(q+' :is(button,input,summary)')]).filter(b=>{if(b.disabled||!b.offsetHeight||b.classList.contains('more')||getComputedStyle(b).visibility==='hidden')return false;if(!T.contains(b)||T.contains(document.activeElement))return true;const r=b.getBoundingClientRect(),m=(r.top+r.bottom)/2;return m>R.top&&m<R.bottom})}
  first(){const L=this.list(),g=$('#go'),b=L.includes(g)?g:L[0];if(b)b.focus()}
  move(k){const a=document.activeElement,L=this.list();if(!a||!L.includes(a)){this.first();return}
    const T=$('#trips'),side=k==='left'||k==='right',sg=k==='right'||k==='down'?1:-1,A=a.getBoundingClientRect(),up=!side;let best=null,q=1e9;
    if(T.contains(a)&&up){const own=L.filter(b=>T.contains(b)),n=own[own.indexOf(a)+sg];if(n){this.go(n);return}}
    for(const b of L){if(b===a||T.contains(a)&&T.contains(b)||up&&!!a.closest('#menu')!==!!b.closest('#menu'))continue;const r=b.getBoundingClientRect();
      const ahead=side?sg>0?r.left-A.right:A.left-r.right:sg>0?r.top-A.bottom:A.top-r.bottom;if(ahead<-3)continue;
      const off=side?Math.max(0,r.top-A.bottom,A.top-r.bottom):Math.max(0,r.left-A.right,A.left-r.right),mid=side?Math.abs(r.top+r.bottom-A.top-A.bottom)/2:Math.abs(r.left+r.right-A.left-A.right)/2,v=Math.max(0,ahead)+off*(side?4:2.5)+mid*(side?.6:.12);if(v<q){q=v;best=b}}
    if(best)this.go(best)}
  go(b){b.focus({preventScroll:true});b.scrollIntoView({block:'nearest',inline:'nearest'})}
}
