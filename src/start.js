// Phones: the game is always shown sideways, also when the phone is held upright or its rotation is locked.
// This page then only holds a frame. The game runs inside the frame, and the frame is turned with it, so inside
// everything (touches, sizes, layout) works as on a phone that lies on its side. Computers skip all of this.
(()=>{
  // a television: by its name, by an Android without a touch screen, or because somebody opened the page with #tv (#notv takes it back)
  let tv=/SMART-?TV|SmartTV|Tizen|Web0S|webOS|NetCast|BRAVIA|AQUOS|SHARP|HbbTV|VIDAA|Hisense|Android ?TV|Google ?TV|CrKey|\bAFT[A-Z]|TV Safari|TV Bro|PuffinTV|; ?TV\b/i.test(navigator.userAgent)&&!/Mobile/.test(navigator.userAgent)||/Android/.test(navigator.userAgent)&&!/Mobile/.test(navigator.userAgent)&&!navigator.maxTouchPoints;
  // some televisions say they are a computer: Linux on a small chip and without a touch screen
  if(!tv&&/Linux/.test(navigator.platform)&&!navigator.maxTouchPoints&&!/CrOS/.test(navigator.userAgent)){tv=/arm|aarch/i.test(navigator.platform);
    if(!tv)try{const g=document.createElement('canvas').getContext('webgl'),x=g.getExtension('WEBGL_debug_renderer_info');tv=/Mali|Adreno|PowerVR|VideoCore/i.test(x?g.getParameter(x.UNMASKED_RENDERER_WEBGL):'');const l=g.getExtension('WEBGL_lose_context');if(l)l.loseContext()}catch(e){}}
  try{const h=location.hash;if(h==='#tv'||h==='#notv')localStorage.setItem('isiganwa.tv',h==='#tv'?'1':'0');const k=localStorage.getItem('isiganwa.tv');if(k)tv=k==='1';
    // these buttons exist only on a television's remote
    if(!tv&&k!=='0')addEventListener('keydown',e=>{if(e.keyCode===461||e.keyCode===10009||e.keyCode>=37&&e.keyCode<=40&&!e.code&&!e.key){localStorage.setItem('isiganwa.tv','1');if(localStorage.getItem('isiganwa.tv')==='1')location.reload()}})}catch(e){}
  window.tv=tv;if(tv)document.documentElement.classList.add('tv');
  // if the game froze last time, a television gets the light version from now on. The mark goes away once the picture runs well (main.js), or when the page is left
  if(tv)try{const S=localStorage;if(S.getItem('isiganwa.tvtry'))S.setItem('isiganwa.tvlight','1');S.setItem('isiganwa.tvtry','1');window.tvLight=!!S.getItem('isiganwa.tvlight');addEventListener('pagehide',()=>S.removeItem('isiganwa.tvtry'))}catch(e){}
  if(tv){const A=Array.prototype,E=Element.prototype;if(!A.at)for(const P of[A,String.prototype])Object.defineProperty(P,'at',{value(n){n=Math.trunc(n)||0;return this[n<0?this.length+n:n]}});if(!E.replaceChildren)E.replaceChildren=function(...a){while(this.firstChild)this.firstChild.remove();this.append(...a)}}
  if(tv||window!==parent||location.search==='?game'||!matchMedia('(pointer:coarse)').matches){
    const main=new URL('main.js',document.currentScript.src).href;addEventListener('DOMContentLoaded',()=>import(main).catch(e=>{if(!tv)throw e;const p=document.querySelector('#ls');p.textContent='This TV’s browser is too old for the game. Open it on a phone or a computer, or update the TV.';p.style.visibility='visible'}));return}
  const root=document.documentElement;root.classList.add('shell');
  addEventListener('DOMContentLoaded',()=>{
    const el=(t,o)=>Object.assign(document.createElement(t),o),f=el('iframe',{id:'game',title:'Isiganwa',src:'index.html?game'+location.hash,allow:'fullscreen; autoplay; clipboard-write; gamepad; accelerometer; gyroscope; screen-wake-lock'}),edge=el('div',{id:'edge'});
    document.body.replaceChildren(edge,f);
    let flip=false,typing=false;
    const fit=()=>{
      if(typing)return;
      const b=root.getBoundingClientRect(),w=b.width,h=innerHeight>b.height+1?innerHeight:b.height,up=h>w,long=Math.max(w,h),short=Math.min(w,h),k=Math.min(1,long/700),turn=up?flip?270:90:0;
      // small phones: the game gets a little more room and is then shown smaller
      f.style.cssText=`width:${long/k}px;height:${short/k}px;transform:translate(${turn===90?w:0}px,${turn===270?h:0}px) rotate(${turn===270?-90:turn}deg) scale(${k})`;
      const g=f.contentWindow;g.turned=turn;
      // keep clear of the camera cut-out and the round corners, whichever side they are on
      const s=getComputedStyle(edge),[t,r,o,l]=['Top','Right','Bottom','Left'].map(e=>(parseFloat(s['padding'+e])||0)/k),side=turn===90?[r,o,l,t]:turn===270?[l,t,r,o]:[t,r,o,l],d=g.document&&g.document.documentElement;
      if(d)['--st','--sr','--sb','--sl'].forEach((n,i)=>d.style.setProperty(n,side[i]+'px'))};
    const again=()=>{fit();setTimeout(fit,120);setTimeout(fit,500)};
    addEventListener('resize',fit);addEventListener('orientationchange',again);f.addEventListener('load',again);again();
    addEventListener('hashchange',()=>{f.contentWindow.location.replace('index.html?game'+location.hash);f.contentWindow.location.reload()});
    addEventListener('gesturestart',e=>e.preventDefault());
    // Android says which way the phone is held, so the picture is never upside down. An iPhone keeps that to itself
    if(window.DeviceMotionEvent&&!DeviceMotionEvent.requestPermission){let n=0;addEventListener('devicemotion',e=>{const x=e.accelerationIncludingGravity&&e.accelerationIncludingGravity.x;if(x==null||Math.abs(x)<7||(x<0)===flip){n=0;return}if(++n>25){n=0;flip=x<0;fit()}})}
    // the phone's keyboard can't be turned, so names and codes are typed in a small box that stands the same way as the keyboard
    window.ask=(label,value,max,done)=>{
      const box=el('form',{id:'ask'}),i=el('input',{value,maxLength:max,autocomplete:'off',spellcheck:false}),lab=el('label',{textContent:label}),row=el('div'),ok=el('button',{textContent:'Done'}),no=el('button',{type:'button',textContent:'Cancel'});
      typing=true;const close=v=>{box.remove();typing=false;scrollTo(0,0);again();if(v!=null)done(v)};
      lab.append(i);row.append(ok,no);box.append(lab,row);box.onsubmit=e=>{e.preventDefault();close(i.value)};no.onclick=()=>close(null);document.body.append(box);i.focus();i.select()}});
})();
