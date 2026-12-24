// Isiganwa online: one small room for each race, and one leaderboard. Runs free on Cloudflare Workers.
import {DurableObject} from 'cloudflare:workers';
import {Room,Board} from './core.js';
const okOrigin=(o,env)=>{try{const h=new URL(o).hostname;return h==='localhost'||(env.SITES||'').split(',').some(s=>s&&(h===s||h.endsWith('.'+s)))}catch{return false}};
const reply=(o,d,s=200)=>new Response(d==null?'':JSON.stringify(d),{status:s,headers:{'content-type':'application/json','access-control-allow-origin':o||'null','vary':'origin','cache-control':'no-store'}});
export default{async fetch(q,env){const u=new URL(q.url),o=q.headers.get('origin');if(u.pathname==='/')return new Response('Isiganwa rooms are running.');if(!okOrigin(o,env))return reply(null,null,403);
  const m=u.pathname.match(/^\/room\/([A-Z2-9]{5})$/);if(m){if(q.headers.get('upgrade')!=='websocket')return reply(o,null,426);return env.ROOMS.get(env.ROOMS.idFromName(m[1])).fetch(q)}
  const b=env.BOARD.get(env.BOARD.idFromName('all'));if(u.pathname==='/top'&&q.method==='GET'){const r=await b.top(u.searchParams.get('road'));return reply(o,r,r?200:400)}
  if(u.pathname==='/time'&&q.method==='POST'){const t=await q.text();if(t.length>1000)return reply(o,null,413);let e;try{e=JSON.parse(t)}catch{return reply(o,null,400)}const r=await b.add(e,q.headers.get('cf-connecting-ip')||'');return reply(o,r,r?200:400)}return reply(o,null,404)}};
export class RaceRoom extends DurableObject{
  constructor(c,e){super(c,e);this.room=new Room()}
  async fetch(q){const u=new URL(q.url),[a,b]=Object.values(new WebSocketPair());b.accept();const r=this.room.join(s=>b.send(s),u.searchParams.get('name'),u.searchParams.get('new'));if(r.no){b.send(JSON.stringify({t:'no',why:r.no}));b.close(1000)}else{b.addEventListener('message',e=>this.room.hear(r.id,e.data));const off=()=>this.room.leave(r.id);b.addEventListener('close',off);b.addEventListener('error',off)}return new Response(null,{status:101,webSocket:a})}}
export class Leaders extends DurableObject{
  constructor(c,e){super(c,e);this.board=new Board((s,...v)=>c.storage.sql.exec(s,...v).toArray());this.seen=new Map()}
  top(r){return this.board.top(r)}
  add(e,ip){const now=Date.now(),l=(this.seen.get(ip)||[]).filter(t=>now-t<6e4);if(l.length>=10)return null;l.push(now);if(this.seen.size>2000)this.seen.clear();this.seen.set(ip,l);return this.board.add(e,now)}}
