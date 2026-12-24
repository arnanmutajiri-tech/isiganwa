// Every file is kept under its name and fingerprint, so a new version only downloads what has changed,
// and the page never mixes files from two versions.
const NAME='isiganwa',ALL={...CORE,...ROADS},root=new URL('./',self.location).href,key=f=>`${root}${f}?v=${ALL[f]}`;
async function save(c,f){const k=key(f),hit=await c.match(k);if(hit)return hit;const r=await fetch(root+f,{cache:'no-cache'});if(!r.ok)throw new Error(f+' '+r.status);await c.put(k,r.clone());return r}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(NAME),L=Object.keys(CORE);await Promise.all([0,1,2,3,4,5].map(async()=>{while(L.length)await save(c,L.shift())}));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();const c=await caches.open(NAME),keep=new Set(Object.keys(ALL).map(key));for(const r of await c.keys())if(!keep.has(r.url))await c.delete(r)})()));
let busy=null;
self.addEventListener('message',e=>{if(e.data!=='roads'||busy)return;busy=(async()=>{const c=await caches.open(NAME);try{for(const f of Object.keys(ROADS))await save(c,f)}catch{}busy=null})();e.waitUntil(busy)});
self.addEventListener('fetch',e=>{const q=e.request,u=q.url.split(/[?#]/)[0];if(q.method!=='GET'||!u.startsWith(root))return;const f=q.mode==='navigate'&&(u===root||u===root+'index.html')?'index.html':u.slice(root.length);if(!ALL[f])return;e.respondWith(caches.open(NAME).then(c=>save(c,f)))});
