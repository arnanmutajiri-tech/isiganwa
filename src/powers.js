// Power-ups: glowing lights on the road, and what happens when a driver uses one.
import * as T from '../vendor/three.js';
import {clamp,lerp,hash} from './route.js';
export const POWERS={
  vuba:{name:'Vuba',say:'Boost',color:'#ffd21f'},
  umuriro:{name:'Umuriro',say:'Fireball',color:'#ff4b1f'},
  inkuba:{name:'Inkuba',say:'Lightning',color:'#b06bff'},
  umuyaga:{name:'Umuyaga',say:'Wind blast',color:'#7ff0ff'},
  ingabo:{name:'Ingabo',say:'Shield',color:'#3f8dff'},
  garage:{name:'Garage',say:'Repair',color:'#43e07a'}};
// three attacks and three helps
export const ATTACKS=['umuriro','inkuba','umuyaga'],HELPS=['vuba','ingabo','garage'];
// every driver can change to any of them during the race; these are the ones that come next
export const others=(k,slot)=>{const L=slot?HELPS:ATTACKS,i=L.indexOf(k);return[L[(i+1)%3],L[(i+2)%3]]};
// the lights on the road: red ones refill your attack, green ones refill your help
export const LIGHTS={hit:{color:'#ff3b2f',slot:0},aid:{color:'#43e07a',slot:1}};
const ART={...POWERS,...LIGHTS},ROWS=['hah','aha','hha','aah','haa','ahh'];
// the pictures inside the lights, drawn on a 100 x 100 square
export function icon(x,k,s=1){x.save();x.scale(s,s);x.lineJoin=x.lineCap='round';x.lineWidth=9;const P=(a,close=1)=>{x.beginPath();a.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p));if(close)x.closePath()};
  if(k==='hit'){x.beginPath();x.arc(50,50,25,0,7);x.stroke();for(const[a,b]of[[0,1],[1,0],[0,-1],[-1,0]]){x.beginPath();x.moveTo(50+a*14,50+b*14);x.lineTo(50+a*40,50+b*40);x.stroke()}}
  else if(k==='aid'){P([[50,12],[80,24],[76,58],[50,88],[24,58],[20,24]]);x.stroke()}
  else if(k==='inkuba'){P([[58,12],[26,56],[47,56],[40,88],[74,42],[53,42]]);x.fill()}
  else if(k==='vuba'){for(const o of[0,22,44]){P([[18+o,26],[38+o,50],[18+o,74]],0);x.stroke()}}
  else if(k==='umuriro'){x.beginPath();x.moveTo(50,10);x.bezierCurveTo(58,30,80,42,76,64);x.bezierCurveTo(73,82,62,90,50,90);x.bezierCurveTo(36,90,24,80,24,62);x.bezierCurveTo(24,48,36,44,36,30);x.bezierCurveTo(44,34,47,42,46,50);x.bezierCurveTo(54,40,56,24,50,10);x.fill()}
  else if(k==='umuyaga'){for(const[y,e]of[[32,70],[52,84],[72,62]]){x.beginPath();x.moveTo(14,y);x.lineTo(e-10,y);x.arc(e-10,y-9,9,Math.PI/2,-Math.PI*.8,true);x.stroke()}}
  else if(k==='ingabo'){x.beginPath();x.ellipse(50,50,24,39,0,0,7);x.stroke();P([[50,22],[50,78]],0);x.stroke();P([[36,50],[64,50]],0);x.stroke()}
  else{P([[40,16],[60,16],[60,40],[84,40],[84,60],[60,60],[60,84],[40,84],[40,60],[16,60],[16,40],[40,40]]);x.fill()}x.restore()}
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
let art=null;
function getArt(){if(art)return art;art={k:{}};for(const k in ART){const c=ART[k].color;art.k[k]=new T.SpriteMaterial({map:canvasTex(256,256,x=>{const g=x.createRadialGradient(128,128,30,128,128,126);g.addColorStop(0,c+'cc');g.addColorStop(.62,c+'88');g.addColorStop(.72,c+'30');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,256,256);x.beginPath();x.arc(128,128,84,0,7);x.fillStyle='rgba(8,9,12,.62)';x.fill();x.lineWidth=9;x.strokeStyle=c;x.stroke();x.fillStyle=x.strokeStyle='#fff';x.translate(78,78);icon(x,k)}),transparent:true,depthWrite:false,fog:false,toneMapped:false})}
  const pool=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'#ffffffcc');g.addColorStop(.5,'#ffffff44');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,128,128)});art.pool={};for(const k in ART)art.pool[k]=new T.MeshBasicMaterial({map:pool,color:ART[k].color,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6});art.flat=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);art.soft=pool;return art}

// thousands of small glowing dots and smoke puffs, kept in two draws
export class Dots{constructor(n,add,top=1){this.top=top;this.n=n;this.k=0;this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n);this.l=new Float32Array(n);this.L=new Float32Array(n);this.g=new Float32Array(n);const g=this.geo=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('c',new T.BufferAttribute(this.c,4).setUsage(T.DynamicDrawUsage));g.setAttribute('s',new T.BufferAttribute(this.s,1).setUsage(T.DynamicDrawUsage));
    this.o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{h:{value:700}},vertexShader:'attribute vec4 c;attribute float s;uniform float h;varying vec4 k;void main(){k=c;vec4 p=modelViewMatrix*vec4(position,1.);k.a*=smoothstep(.8,4.5,-p.z);gl_Position=projectionMatrix*p;gl_PointSize=min(s*h/max(-p.z,.3),220.);}',fragmentShader:`varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=k.a*pow(max(0.,1.-d),1.4);if(a<.004)discard;gl_FragColor=vec4(k.rgb*${add?'1.6':'1.'},a);}`}));this.o.frustumCulled=false;this.o.renderOrder=add?6:5;this.live=0;this.o.visible=false}
  add(x,y,z,vx,vy,vz,col,size,life,grav=0){const i=this.k=(this.k+1)%this.n;this.p.set([x,y,z],i*3);this.v.set([vx,vy,vz],i*3);this.c.set([col.r,col.g,col.b,this.top],i*4);this.s[i]=size;this.l[i]=this.L[i]=life;this.g[i]=grav;this.live=Math.max(this.live,life);this.o.visible=true}
  update(dt,h){if(!this.o.visible)return;this.o.material.uniforms.h.value=h;this.live-=dt;for(let i=0;i<this.n;i++){if(this.l[i]<=0){this.c[4*i+3]=0;continue}this.l[i]-=dt;const a=Math.max(0,this.l[i]/this.L[i]);for(let k=0;k<3;k++)this.p[3*i+k]+=this.v[3*i+k]*dt;this.v[3*i+1]-=this.g[i]*dt;this.c[4*i+3]=a*a*this.top;this.s[i]*=1+dt*.9}for(const k of['position','c','s'])this.geo.attributes[k].needsUpdate=true;if(this.live<=0)this.o.visible=false}}
const C=h=>new T.Color(h),R=(a=1)=>(Math.random()*2-1)*a;
export class Powers{
  constructor(scene,route,seed=1){this.root=new T.Group();scene.add(this.root);this.r=route;this.seed=seed;this.taken=new Map();this.fx=[];this.glow=new Dots(900,true);this.smoke=new Dots(260,false);this.root.add(this.glow.o,this.smoke.o);const A=this.a=getArt();
    this.gap=36;this.first=26;const last=route.loop?route.n*route.laps-24:route.endI-route.startI-14;this.rows=Math.max(0,Math.floor((last-this.first)/this.gap)+1);this.slots=[];for(let i=0;i<21;i++){const g=new T.Group(),s=new T.Sprite(A.k.vuba),f=new T.Mesh(A.flat,A.pool.vuba);s.scale.setScalar(2.5);s.position.y=1.35;f.scale.setScalar(4.4);f.position.y=.05;f.renderOrder=3;s.renderOrder=4;g.add(s,f);g.visible=false;g.s=s;g.f=f;this.root.add(g);this.slots.push(g)}this.t=0;this.look=-1}
  kind(row,k){return ROWS[hash(row*31+this.seed,row+this.seed*13)*ROWS.length|0][k]==='h'?'hit':'aid'}
  lat(row,k){const f=this.side(row);return(k-1)*((f?this.r.forks[f-1].hw:this.r.hw)-1.15)*.92}
  // where there are two roads, every second row of lights lies on the other one
  side(row){return row%2?this.r.forkAt(this.at(row)):0}
  at(row){return this.r.startI+this.first+row*this.gap}
  // row number just ahead of a place on the road
  next(s){return clamp(Math.ceil((s-this.r.startI-this.first)/this.gap),0,this.rows)}
  free(row,k){const t=this.taken.get(row*3+k);return t==null||this.t>=t}
  // did a car pass through a light between two places on the road?
  touch(s0,s1,lat,f=0){if(s1<=s0)return null;const row=this.next(s0);if(row>=this.rows)return null;const s=this.at(row);if(s<s0||s>=s1||this.side(row)!==(this.r.forkAt(s)?f:0))return null;for(let k=0;k<3;k++)if(Math.abs(lat-this.lat(row,k))<1.75&&this.free(row,k))return{row,k,kind:this.kind(row,k)};return null}
  take(row,k){this.taken.set(row*3+k,this.t+7);const p=this.where(this.at(row),this.lat(row,k),this.side(row)),c=C(ART[this.kind(row,k)].color);for(let i=0;i<34;i++){const a=Math.random()*6.28,u=2+Math.random()*7;this.glow.add(p.x+R(.4),p.y+1+R(.5),p.z+R(.4),Math.cos(a)*u,2+Math.random()*5,Math.sin(a)*u,c,.32,.5+Math.random()*.4,9)}this.look=-1}
  // f: number of a second road, 0 or nothing for the main road
  where(s,lat,f=0){if(f)return this.r.spot(s,lat,f,this.fo=this.fo||{});const r=this.r,a=Math.floor(s),t=s-a,i=r.w(a),j=r.w(a+1),tx=lerp(r.tx[i],r.tx[j],t),tz=lerp(r.tz[i],r.tz[j],t),x=lerp(r.x[i],r.x[j],t)-tz*lat,z=lerp(r.z[i],r.z[j],t)+tx*lat;const o=r.fit(r,x,z,i,this.o=this.o||{});if(r.rough&&Math.abs(lat)>r.hw+3.5){o.out=Math.abs(lat)-r.hw;r.rough.lay(o,x,z)}return{x,y:o.y,z,tx:o.tx,tz:o.tz,g:o.g,i:o.i}}
  update(dt,s,racers,h,cam){this.t+=dt;const n=Math.max(0,this.next(s-6));if(n!==this.look||this.t>(this.due||0)){this.look=n;this.due=this.t+.3;this.slots.forEach((g,j)=>{const row=n+(j/3|0),k=j%3;g.visible=row<this.rows&&this.free(row,k);if(!g.visible)return;const q=this.where(this.at(row),this.lat(row,k),this.side(row)),kd=this.kind(row,k);g.position.set(q.x,q.y,q.z);g.s.material=this.a.k[kd];g.f.material=this.a.pool[kd];g.ph=row+k*2})}
    for(const g of this.slots)if(g.visible){const b=Math.sin(this.t*3+g.ph);g.s.position.y=1.4+b*.14;g.f.scale.setScalar(4.2+b*.4)}
    for(let i=this.fx.length-1;i>=0;i--)if(this.fx[i](dt)===false)this.fx.splice(i,1);this.glow.update(dt,h);this.smoke.update(dt,h)}
  ring(p,color,size,life=.55,y=.5){const m=new T.Mesh(new T.RingGeometry(.82,1,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));m.position.set(p.x,p.y+y,p.z);m.renderOrder=6;this.root.add(m);let t=0;this.fx.push(d=>{t+=d/life;m.scale.setScalar(1+size*(1-(1-Math.min(1,t))**2));m.material.opacity=1-t;if(t>=1){this.root.remove(m);m.geometry.dispose();m.material.dispose();return false}})}
  boom(p,v={x:0,z:0}){const cs=[C('#ffd27a'),C('#ff8a1f'),C('#ff3d0a')];for(let i=0;i<150;i++){const a=Math.random()*6.28,e=Math.random()*1.4,u=4+Math.random()*13;this.glow.add(p.x+R(.8),p.y+R(.5),p.z+R(.8),v.x*.35+Math.cos(a)*u*Math.cos(e),Math.sin(e)*u,v.z*.35+Math.sin(a)*u*Math.cos(e),cs[i%3],.5+Math.random()*1.1,.4+Math.random()*.8,8)}const g=C('#26231f');for(let i=0;i<34;i++)this.smoke.add(p.x+R(1),p.y+Math.random(),p.z+R(1),v.x*.2+R(2.5),1.5+Math.random()*4,v.z*.2+R(2.5),g,2+Math.random()*2.5,1.2+Math.random()*1.4,-.4);this.ring(p,'#ffb45a',9,.45,.3)}
  bolt(p){const pts=[],n=16;let x=R(2),z=R(2);for(let i=0;i<=n;i++){const t=i/n;pts.push([p.x+x*(1-t)+(i<n?R(1.3)*(1-t*.6):0),p.y+38*(1-t),p.z+z*(1-t)+(i<n?R(1.3)*(1-t*.6):0)])}const g=new T.BufferGeometry(),P=[];for(let i=0;i<n;i++)for(const[dx,dz]of[[.16,0],[0,.16]]){const a=pts[i],b=pts[i+1];P.push(a[0]-dx,a[1],a[2]-dz,a[0]+dx,a[1],a[2]+dz,b[0]+dx,b[1],b[2]+dz,a[0]-dx,a[1],a[2]-dz,b[0]+dx,b[1],b[2]+dz,b[0]-dx,b[1],b[2]-dz)}g.setAttribute('position',new T.Float32BufferAttribute(P,3));const m=new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color(3,2.1,4.2),side:T.DoubleSide,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;this.root.add(m);let t=0;const c=C('#c79bff');for(let i=0;i<50;i++){const a=Math.random()*6.28,u=3+Math.random()*9;this.glow.add(p.x,p.y+.4,p.z,Math.cos(a)*u,Math.random()*7,Math.sin(a)*u,c,.35,.5,12)}this.ring(p,'#b06bff',5,.4,.2);this.fx.push(d=>{t+=d;m.material.opacity=(t*30|0)%2?.45:1;if(t>.32){this.root.remove(m);g.dispose();m.material.dispose();return false}})}
  ball(){const m=new T.Sprite(new T.SpriteMaterial({map:this.a.soft,color:new T.Color(4,1.5,.35),transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}));m.scale.setScalar(3.2);m.renderOrder=6;this.root.add(m);return m}
  trail(p,v,k=0){const c=k?C('#ff8a2a'):C(Math.random()<.5?'#ff9a2f':'#ff4b1f');this.glow.add(p.x+R(.15),p.y+R(.12),p.z+R(.15),v.x*.4+R(1),R(.8)+.6,v.z*.4+R(1),c,k?.26:.8,.28+Math.random()*.2)}
  // shows every effect once, so that the phone has them ready before the race starts
  warm(p,f){const n=this.root.children.length,q={x:p.x+f.x*6,y:p.y,z:p.z+f.z*6};this.boom(q);this.bolt(q);this.trail(q,{x:0,z:0});const b=this.ball();b.position.set(q.x,q.y+1,q.z);const made=this.root.children.slice(n);return()=>{for(const m of made)this.root.remove(m);/* the first set is kept, not thrown away: a shader stays ready as long as one material uses it */if(!this.a.kept)this.a.kept=made;else for(const m of made)m.material.dispose();this.fx.length=0;for(const d of[this.glow,this.smoke]){d.l.fill(0);d.c.fill(0);d.live=0;d.o.visible=false}}}
  clear(){this.taken.clear();this.fx.length=0;this.look=-1}
  dispose(){this.root.parent&&this.root.parent.remove(this.root);this.root.traverse(o=>{if(o.geometry&&o.geometry!==this.a.flat&&!o.isSprite)o.geometry.dispose()})}
}
