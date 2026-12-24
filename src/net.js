// Talks to the online rooms and the leaderboard.
import {SERVER} from './config.js';
export const online=!!SERVER;
const LET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const newCode=()=>{const a=crypto.getRandomValues(new Uint8Array(5));return[...a].map(v=>LET[v%LET.length]).join('')};
export class Net{
  constructor(on){this.on=on;this.ws=null}
  get open(){return!!this.ws&&this.ws.readyState===1}
  join(code,name,fresh){this.leave();this.code=code;const u=`${SERVER.replace(/^http/,'ws')}/room/${code}?name=${encodeURIComponent(name)}${fresh?'&new=1':''}`,ws=this.ws=new WebSocket(u);let ok=0;const late=setTimeout(()=>{if(!ok)ws.close()},9000);
    ws.onmessage=e=>{let m;try{m=JSON.parse(e.data)}catch{return}if(ws!==this.ws)return;if(m.t==='room'){ok=1;clearTimeout(late)}if(m.t==='no'){this.ws=null;clearTimeout(late);ws.close();this.on({t:'no',why:m.why});return}this.on(m)};
    ws.onclose=()=>{clearTimeout(late);if(ws!==this.ws)return;this.ws=null;this.on({t:'lost',was:ok})}}
  send(m){if(this.open&&(m.t!=='s'||this.ws.bufferedAmount<20000))this.ws.send(JSON.stringify(m))}
  leave(){const w=this.ws;this.ws=null;if(w)w.close()}
}
export async function top(road){if(!online||!navigator.onLine)return null;try{const r=await fetch(`${SERVER}/top?road=${encodeURIComponent(road)}`,{signal:AbortSignal.timeout(6000)});return r.ok?await r.json():null}catch{return null}}
// null: no connection, false: the server said no
export async function post(entry){if(!online||!navigator.onLine)return null;try{const r=await fetch(`${SERVER}/time`,{method:'POST',headers:{'content-type':'text/plain'},body:JSON.stringify(entry),signal:AbortSignal.timeout(8000)});return r.ok?await r.json():false}catch{return null}}
