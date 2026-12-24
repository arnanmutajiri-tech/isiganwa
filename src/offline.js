// Saves the game on the device so that it also works without internet. The saving itself happens in sw.js.
const ok='serviceWorker'in navigator&&window.isSecureContext;let reg=null;
export const offline={
  saved:ok&&!!navigator.serviceWorker.controller, // this visit already runs from the saved copy
  // later() is called when a newer version has been saved and is ready to take over
  async start(later){if(!ok)return;let first=!this.saved;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(first){first=false;this.more();return}later()});
    try{reg=await navigator.serviceWorker.register(new URL('../sw.js',import.meta.url),{updateViaCache:'none'})}catch{return}
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)this.check()});setInterval(()=>this.check(),9e5)},
  check(){if(reg&&navigator.onLine)reg.update().catch(()=>{})},
  // the other roads are saved one by one while the player is at the menu or racing, but not on a data saver
  more(){this.check();const c=ok&&navigator.serviceWorker.controller;if(c&&window.ok&&navigator.onLine&&!(navigator.connection&&navigator.connection.saveData))c.postMessage('roads')},
  async has(path){try{const c=await caches.open('isiganwa');return(await c.keys()).some(r=>new URL(r.url).pathname.endsWith('/'+path))}catch{return false}}};
