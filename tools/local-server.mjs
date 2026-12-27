// The online rooms on your own computer, for testing:  node tools/local-server.mjs [port]
import http from 'node:http';import {WebSocketServer} from 'ws';import {DatabaseSync} from 'node:sqlite';import {Room,Board} from '../server/core.js';
// FAST=1: its clock runs 60 times as quickly, for races that are driven without drawing
if(process.env.FAST){const n=Date.now.bind(Date),t=n();Date.now=()=>t+(n()-t)*60}
const db=new DatabaseSync(':memory:'),board=new Board((s,...v)=>db.prepare(s).all(...v)),rooms=new Map(),H={'access-control-allow-origin':'*','content-type':'application/json'};
const srv=http.createServer((q,r)=>{const u=new URL(q.url,'http://x');const out=(d)=>{r.writeHead(d?200:400,H);r.end(JSON.stringify(d||{}))};if(u.pathname==='/top')return out(board.top(u.searchParams.get('road')));if(u.pathname==='/time'){let b='';q.on('data',d=>b+=d);q.on('end',()=>{try{out(board.add(JSON.parse(b)))}catch{out(null)}});return}r.writeHead(200,H);r.end('"ok"')});
const wss=new WebSocketServer({server:srv});wss.on('connection',(ws,q)=>{const u=new URL(q.url,'http://x'),c=u.pathname.slice(6);let R=rooms.get(c);if(!R)rooms.set(c,R=new Room());const j=R.join(s=>ws.send(s),u.searchParams.get('name'),u.searchParams.get('new'));if(j.no){ws.send(JSON.stringify({t:'no',why:j.no}));ws.close();return}ws.on('message',d=>R.hear(j.id,d.toString(),Date.now()*(process.env.FAST?40:1)));ws.on('close',()=>R.leave(j.id))});
srv.listen(+process.argv[2]||8787);
