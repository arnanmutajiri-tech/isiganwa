// Which finals are open. Three roads with a place in the first three open Kigali, and the first three in Kigali open Bugesera.
// The maker of the game has a private link that opens both: only a fingerprint of its key stands here, never the key itself.
const PRINT='c97145e712e41c9d41009b24ece16aaa5afd43a415f2614161c3933d459a6e91';
export const NEED=3;
let maker=0;
export const isMaker=()=>maker;
const good=async k=>{try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('isiganwa finals '+k));return[...new Uint8Array(b)].map(v=>v.toString(16).padStart(2,'0')).join('')===PRINT}catch{return false}};
// looks for the key in the address or in this browser. The key is taken out of the address, so a copied link doesn't carry it
export async function unlock(mem,loc,hist){const m=/^#k-([A-Z0-9-]{23})$/i.exec(loc.hash);if(m){const k=m[1].toUpperCase();if(await good(k))mem.set('maker',k);try{hist.replaceState(null,'',loc.pathname+loc.search)}catch{}}const k=mem.get('maker',null);maker=k&&await good(k)?1:0;return maker&&m?2:maker}
// roads (without the finals) where the player was in the first three, on any level
export const places=(won,trips)=>trips.filter(t=>!t.final&&won[t.id]&&Object.values(won[t.id]).some(p=>p>0&&p<4)).length;
export const open=(t,won,trips)=>!t.final||!!maker||(t.final===1?places(won,trips)>=NEED:Object.values(won.kigali||{}).some(p=>p>0&&p<4));
export const why=(t,won,trips)=>t.final===1?`Come in the first three on ${NEED} roads to open the Kigali final. You have ${Math.min(NEED,places(won,trips))} of ${NEED}.`:'Come in the first three in the Kigali final to open Bugesera.';
