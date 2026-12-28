// Rules of a race room and of the leaderboard. Plain JavaScript, so it runs on Cloudflare and in the local tests.
// real loops, one lap in metres. Players choose 1, 2 or 3 laps, and each has its own times: .l1, .l2 and .0 for three
export const LOOPS={kicukiro:3164,zone:2873,kimironko:4457,gisenyi:2878,musanze:2812,remera:3862,convention:2076,nyarutarama:4252,city:3432,rugunga:3601,kimihurura:5655,rwandex:3921,kacyiru:2690,kivu:9200,pele:2257,biryogo:1844,kigali:8827,bugesera:5302};
export const ROADS={kicukiro:9492,zone:8619,kimironko:13371,gisenyi:8634,musanze:8436,pele:6771,biryogo:5532,city:10296,rugunga:10803,kimihurura:16966,rwandex:11763,kacyiru:8070,kivu:27600,nyarutarama:12756,convention:6228,remera:11586,final:7327,kigali:8827,bugesera:15907,zaria:2855,ulk:8949,nyamirambo:4768,'musanze-gisenyi':59800,'kigali-musanze':91300,'kigali-gisenyi':151100};
// how long a race is, from its leaderboard name
export const metres=k=>{const[id,v]=String(k).split('.'),l=LOOPS[id];return!ROADS[id]?0:v==='l1'?l||0:v==='l2'?2*l||0:ROADS[id]};
const TIMES=['sunrise','day','sunset','night'],BAD=/f+u+c+k|sh[i1]t|b[i1]tch|n[i1]gg|c+u+n+t|d[i1]ck|p[o0]rn|r[a4]pe|h[i1]tler|inyenzi|interahamwe/i;
export const cleanName=s=>{s=String(s||'').normalize('NFKC').replace(/[^\p{L}\p{N} .'-]/gu,'').replace(/\s+/g,' ').trim().slice(0,14);return!s||BAD.test(s.replace(/[ .'-]/g,''))?'Driver':s};
export const COLORS=['#d3222b','#1f6fd6','#1f9d57','#e9e7df','#e8702a','#7d3fc4'];
// the cars of src/garage.js. They only look different
export const CARS=['umusambi','ingwe','kagoma','ingagi','intashya'];
const num=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b;
export class Room{
  constructor(){this.p=new Map();this.o={trip:'remera',swap:0,laps:3,time:'day',rain:0,power:1};this.phase='lobby';this.n=0;this.t0=0}
  say(m,not){const s=JSON.stringify(m);for(const[id,c]of this.p)if(id!==not)try{c.send(s)}catch{}}
  state(){const players=[...this.p].map(([id,c])=>({id,name:c.name,color:c.color,car:c.car,ready:c.ready}));for(const[id,c]of this.p)try{c.send(JSON.stringify({t:'room',you:id,host:this.host,players,o:this.o,phase:this.phase}))}catch{}}
  // returns the player's id, or a reason why they can't come in
  join(send,name,fresh){if(!this.p.size){if(!fresh)return{no:'That room isn’t open. Check the code, or make a new room.'};this.phase='lobby'}if(this.p.size>=6)return{no:'That room is full. Six drivers is the most.'};if(this.phase==='race')return{no:'They are racing now. Try again when the race is over.'};
    const id='p'+String(++this.n).padStart(3,'0'),used=new Set([...this.p.values()].map(c=>c.color));let nm=cleanName(name);const names=new Set([...this.p.values()].map(c=>c.name));for(let i=2;names.has(nm);i++)nm=cleanName(name).slice(0,12)+' '+i;
    this.p.set(id,{send,name:nm,color:COLORS.find(c=>!used.has(c)),car:CARS[0],ready:false,w:0,c:0,end:null});if(!this.host||!this.p.has(this.host))this.host=id;this.state();return{id}}
  leave(id){if(!this.p.delete(id))return;if(this.host===id)this.host=this.p.keys().next().value;if(!this.p.size){this.phase='lobby';return}this.say({t:'left',id});this.over();this.state()}
  over(){if(this.phase==='race'&&[...this.p.values()].every(c=>c.end!=null))this.phase='done'}
  hear(id,raw,now=Date.now()){const c=this.p.get(id);if(!c||typeof raw!=='string'||raw.length>600)return;if(now-c.w>1000){c.w=now;c.c=0}if(++c.c>40&&raw.length>60)return;if(c.c>60&&!raw.startsWith('{"t":"end"'))return;let m;try{m=JSON.parse(raw)}catch{return}if(!m||typeof m!=='object')return;
    if(m.t==='s'){if(this.phase!=='race'||!Array.isArray(m.d)||m.d.length!==7||!m.d.every(Number.isFinite))return;this.say({t:'s',id,d:m.d},id)}
    else if(m.t==='use'){if(this.phase!=='race'||!['vuba','umuriro','inkuba','umuyaga','ingabo','garage'].includes(m.k))return;const ids=Array.isArray(m.ids)?m.ids.filter(i=>this.p.has(i)).slice(0,3):null;this.say({t:'use',id,k:m.k,ids,b:m.b?1:0},id)}
    else if(m.t==='pick'){if(this.phase==='race'&&num(m.r,0,5000)&&num(m.k,0,2))this.say({t:'pick',id,r:m.r|0,k:m.k|0},id)}
    else if(m.t==='boom'){if(this.phase==='race')this.say({t:'boom',id,by:this.p.has(m.by)?m.by:null},id)}
    else if(m.t==='car'){if(CARS.includes(m.k)&&c.car!==m.k&&this.phase!=='race'){c.car=m.k;this.state()}}
    else if(m.t==='ready'){const r=!!m.v;if(c.ready!==r){c.ready=r;this.state()}}
    else if(m.t==='set'){if(id!==this.host||this.phase==='race'||!m.o)return;const o=m.o;if(!ROADS[o.trip]||!TIMES.includes(o.time))return;const trip=o.trip!==this.o.trip||!!o.swap!==!!this.o.swap;this.o={trip:o.trip,swap:o.swap?1:0,laps:o.laps===1||o.laps===2?o.laps:3,time:o.time,rain:o.rain?1:0,power:o.power===0?0:1};if(trip)for(const x of this.p.values())x.ready=false;this.state()}
    else if(m.t==='start'){if(id!==this.host||this.phase==='race'||[...this.p.values()].some(x=>!x.ready))return;this.phase='race';this.t0=now;for(const x of this.p.values())x.end=null;this.say({t:'go',seed:1+Math.floor(Math.random()*9999),players:[...this.p].map(([i,x])=>({id:i,name:x.name,color:x.color,car:x.car})),o:this.o})}
    else if(m.t==='end'){const took=(now-this.t0)/1000;if(this.phase!=='race'||c.end!=null||!num(m.time,metres(this.o.trip+(LOOPS[this.o.trip]&&this.o.laps<3?'.l'+this.o.laps:''))/75,took+3))return;c.end=m.time;this.say({t:'end',id,time:m.time},id);this.over()}
    else if(m.t==='lobby'){if(id===this.host&&this.phase!=='lobby'){this.phase='lobby';this.say({t:'back'});this.state()}}
  }
}
// Leaderboard. q(sql,...values) runs a query and returns the rows
export class Board{
  constructor(q){this.q=q;q('CREATE TABLE IF NOT EXISTS best(road TEXT,dev TEXT,name TEXT,time REAL,at INTEGER,phone INTEGER,PRIMARY KEY(road,dev))');q('CREATE TABLE IF NOT EXISTS week(road TEXT,dev TEXT,wk INTEGER,name TEXT,time REAL,phone INTEGER,PRIMARY KEY(road,dev,wk))');
    // the Kigali final was a shorter lap for its first hours: nobody drives today's 8.8 km in two and a half minutes
    for(const t of['best','week'])q(`DELETE FROM ${t} WHERE road LIKE 'kigali.%' AND time<150`)}
  static week(now){return Math.floor((now/864e5-4)/7)} // weeks start on Monday
  top(road,now=Date.now()){if(!road||!metres(road))return null;return{all:this.q('SELECT name,time,phone FROM best WHERE road=? ORDER BY time LIMIT 10',road),week:this.q('SELECT name,time,phone FROM week WHERE road=? AND wk=? ORDER BY time LIMIT 10',road,Board.week(now))}}
  // ten times along the road must rise steadily and stay below what the car can do
  static fair(road,time,cp){const L=metres(road);if(!L||!/^[a-z-]+\.([01]|l[12])$/.test(road)||!num(time,L/68,86400)||!Array.isArray(cp)||cp.length!==9)return false;let p=0;for(const t of[...cp,time]){if(!Number.isFinite(t)||t-p<L/10/72)return false;p=t}return true}
  add(e,now=Date.now()){if(!e||!Board.fair(String(e.road),e.time,e.cp)||!/^[a-z0-9]{16}$/.test(e.dev))return null;const name=cleanName(e.name),t=Math.round(e.time*100)/100,ph=e.phone?1:0,wk=Board.week(now);
    this.q('INSERT INTO best VALUES(?,?,?,?,?,?) ON CONFLICT(road,dev) DO UPDATE SET name=excluded.name,time=excluded.time,at=excluded.at,phone=excluded.phone WHERE excluded.time<best.time',e.road,e.dev,name,t,now,ph);
    this.q('INSERT INTO week VALUES(?,?,?,?,?,?) ON CONFLICT(road,dev,wk) DO UPDATE SET name=excluded.name,time=excluded.time,phone=excluded.phone WHERE excluded.time<week.time',e.road,e.dev,wk,name,t,ph);this.q('DELETE FROM week WHERE wk<?',wk-1);
    return{place:this.q('SELECT COUNT(*) AS n FROM best WHERE road=? AND time<(SELECT time FROM best WHERE road=? AND dev=?)',e.road,e.road,e.dev)[0].n+1}}
}
