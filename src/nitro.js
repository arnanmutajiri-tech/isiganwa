// Nitro: the tank every car has, how it fills, the yellow lights on the road, and the upgrades you buy with bottles.
import * as T from '../vendor/three.js';
import {clamp,lerp,hash} from './route.js';
export const NITRO='#ffd21f';
// the upgrades: how much one step adds, and what the next step costs. Five steps each
export const PARTS={tank:{name:'Bigger tank',add:.1},push:{name:'Stronger push',add:.06},fill:{name:'Faster filling',add:.1}},STEPS=5,PRICE=[2,4,6,8,10];
// bottles for each place, and one more on Intermediate, two more on Hard
export const prize=(place,skill)=>([0,4,3,2][place]||1)+skill;
// how long a full tank lasts in seconds, how hard it pushes in m/s², how fast it fills
export const tune=(up={})=>{const k=n=>1+(up[n]||0)*PARTS[n].add;return{secs:3*k('tank'),push:10*k('push'),fill:k('fill')}};
// what each thing puts into the tank; 1 is full
export const GIVES={light:.35,pass:.16,jump:.25,drift:.2,tow:.09,smash:.04,knock:.12,rest:.03};
// two arrows, drawn on a 100 x 100 square
export function icon(x,s=1){x.save();x.scale(s,s);x.lineJoin=x.lineCap='round';x.lineWidth=9;for(const o of[0,22,44]){x.beginPath();x.moveTo(18+o,26);x.lineTo(38+o,50);x.lineTo(18+o,74);x.stroke()}x.restore()}
const canvasTex=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
let art=null;
function getArt(){if(art)return art;const c=NITRO,sign=new T.SpriteMaterial({map:canvasTex(256,256,x=>{const g=x.createRadialGradient(128,128,30,128,128,126);g.addColorStop(0,c+'cc');g.addColorStop(.62,c+'88');g.addColorStop(.72,c+'30');g.addColorStop(1,c+'00');x.fillStyle=g;x.fillRect(0,0,256,256);x.beginPath();x.arc(128,128,84,0,7);x.fillStyle='rgba(8,9,12,.62)';x.fill();x.lineWidth=9;x.strokeStyle=c;x.stroke();x.strokeStyle='#fff';x.translate(74,78);icon(x)}),transparent:true,depthWrite:false,fog:false,toneMapped:false});
  const pool=canvasTex(128,128,x=>{const g=x.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'#ffffffcc');g.addColorStop(.5,'#ffffff44');g.addColorStop(1,'#ffffff00');x.fillStyle=g;x.fillRect(0,0,128,128)});
  return art={sign,pool:new T.MeshBasicMaterial({map:pool,color:c,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}),flat:new T.PlaneGeometry(1,1).rotateX(-Math.PI/2)}}

// thousands of small glowing dots and smoke puffs, kept in two draws
export class Dots{constructor(n,add,top=1){this.top=top;this.n=n;this.k=0;this.p=new Float32Array(n*3);this.v=new Float32Array(n*3);this.c=new Float32Array(n*4);this.s=new Float32Array(n);this.l=new Float32Array(n);this.L=new Float32Array(n);this.g=new Float32Array(n);const g=this.geo=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(this.p,3).setUsage(T.DynamicDrawUsage));g.setAttribute('c',new T.BufferAttribute(this.c,4).setUsage(T.DynamicDrawUsage));g.setAttribute('s',new T.BufferAttribute(this.s,1).setUsage(T.DynamicDrawUsage));
    this.o=new T.Points(g,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending,uniforms:{h:{value:700}},vertexShader:'attribute vec4 c;attribute float s;uniform float h;varying vec4 k;void main(){k=c;vec4 p=modelViewMatrix*vec4(position,1.);k.a*=smoothstep(.8,4.5,-p.z);gl_Position=projectionMatrix*p;gl_PointSize=min(s*h/max(-p.z,.3),220.);}',fragmentShader:`varying vec4 k;void main(){float d=length(gl_PointCoord-.5)*2.;float a=k.a*pow(max(0.,1.-d),1.4);if(a<.004)discard;gl_FragColor=vec4(k.rgb*${add?'1.6':'1.'},a);}`}));this.o.frustumCulled=false;this.o.renderOrder=add?6:5;this.live=0;this.o.visible=false}
  add(x,y,z,vx,vy,vz,col,size,life,grav=0){const i=this.k=(this.k+1)%this.n;this.p.set([x,y,z],i*3);this.v.set([vx,vy,vz],i*3);this.c.set([col.r,col.g,col.b,this.top],i*4);this.s[i]=size;this.l[i]=this.L[i]=life;this.g[i]=grav;this.live=Math.max(this.live,life);this.o.visible=true}
  update(dt,h){if(!this.o.visible)return;this.o.material.uniforms.h.value=h;this.live-=dt;for(let i=0;i<this.n;i++){if(this.l[i]<=0){this.c[4*i+3]=0;continue}this.l[i]-=dt;const a=Math.max(0,this.l[i]/this.L[i]);for(let k=0;k<3;k++)this.p[3*i+k]+=this.v[3*i+k]*dt;this.v[3*i+1]-=this.g[i]*dt;this.c[4*i+3]=a*a*this.top;this.s[i]*=1+dt*.9}for(const k of['position','c','s'])this.geo.attributes[k].needsUpdate=true;if(this.live<=0)this.o.visible=false}}
const C=h=>new T.Color(h),R=(a=1)=>(Math.random()*2-1)*a,FIRE=C('#58a8ff');
// the yellow lights that fill the tank, and the sparks and flames of the race
export class Lights{
  constructor(scene,route,seed=1){this.root=new T.Group();scene.add(this.root);this.r=route;this.seed=seed;this.taken=new Map();this.fx=[];this.glow=new Dots(900,true);this.smoke=new Dots(260,false);this.root.add(this.glow.o,this.smoke.o);const A=this.a=getArt();
    this.gap=36;this.first=26;const last=route.loop?route.n*route.laps-24:route.endI-route.startI-14;this.rows=Math.max(0,Math.floor((last-this.first)/this.gap)+1);this.slots=[];for(let i=0;i<21;i++){const g=new T.Group(),s=new T.Sprite(A.sign),f=new T.Mesh(A.flat,A.pool);s.scale.setScalar(2.5);s.position.y=1.35;f.scale.setScalar(4.4);f.position.y=.05;f.renderOrder=3;s.renderOrder=4;g.add(s,f);g.visible=false;g.s=s;g.f=f;this.root.add(g);this.slots.push(g)}this.t=0;this.look=-1}
  // one light in each row, now left, now right, now in the middle, so you have to go and get it
  has(row,k){return k===(hash(row*31+this.seed,row+this.seed*13)*3|0)}
  lat(row,k){const f=this.side(row);return(k-1)*((f?this.r.forks[f-1].hw:this.r.hw)-1.15)*.92}
  // where there are two roads, every second row of lights lies on the other one
  side(row){return row%2?this.r.forkAt(this.at(row)):0}
  at(row){return this.r.startI+this.first+row*this.gap}
  // row number just ahead of a place on the road
  next(s){return clamp(Math.ceil((s-this.r.startI-this.first)/this.gap),0,this.rows)}
  free(row,k){if(!this.has(row,k))return false;const t=this.taken.get(row*3+k);return t==null||this.t>=t}
  // did a car pass through a light between two places on the road?
  touch(s0,s1,lat,f=0){if(s1<=s0)return null;const row=this.next(s0);if(row>=this.rows)return null;const s=this.at(row);if(s<s0||s>=s1||this.side(row)!==(this.r.forkAt(s)?f:0))return null;for(let k=0;k<3;k++)if(Math.abs(lat-this.lat(row,k))<1.75&&this.free(row,k))return{row,k};return null}
  take(row,k){this.taken.set(row*3+k,this.t+7);const p=this.where(this.at(row),this.lat(row,k),this.side(row)),c=C(NITRO);for(let i=0;i<34;i++){const a=Math.random()*6.28,u=2+Math.random()*7;this.glow.add(p.x+R(.4),p.y+1+R(.5),p.z+R(.4),Math.cos(a)*u,2+Math.random()*5,Math.sin(a)*u,c,.32,.5+Math.random()*.4,9)}this.look=-1}
  // f: number of a second road, 0 or nothing for the main road
  where(s,lat,f=0){if(f)return this.r.spot(s,lat,f,this.fo=this.fo||{});const r=this.r,a=Math.floor(s),t=s-a,i=r.w(a),j=r.w(a+1),tx=lerp(r.tx[i],r.tx[j],t),tz=lerp(r.tz[i],r.tz[j],t),x=lerp(r.x[i],r.x[j],t)-tz*lat,z=lerp(r.z[i],r.z[j],t)+tx*lat;const o=r.fit(r,x,z,i,this.o=this.o||{});if(r.rough&&Math.abs(lat)>r.hw+3.5){o.out=Math.abs(lat)-r.hw;r.rough.lay(o,x,z)}return{x,y:o.y,z,tx:o.tx,tz:o.tz,g:o.g,i:o.i}}
  update(dt,s,racers,h,cam){this.t+=dt;const n=Math.max(0,this.next(s-6));if(n!==this.look||this.t>(this.due||0)){this.look=n;this.due=this.t+.3;this.slots.forEach((g,j)=>{const row=n+(j/3|0),k=j%3;g.visible=row<this.rows&&this.free(row,k);if(!g.visible)return;const q=this.where(this.at(row),this.lat(row,k),this.side(row));g.position.set(q.x,q.y,q.z);g.ph=row+k*2})}
    for(const g of this.slots)if(g.visible){const b=Math.sin(this.t*3+g.ph);g.s.position.y=1.4+b*.14;g.f.scale.setScalar(4.2+b*.4)}
    for(let i=this.fx.length-1;i>=0;i--)if(this.fx[i](dt)===false)this.fx.splice(i,1);this.glow.update(dt,h);this.smoke.update(dt,h)}
  ring(p,color,size,life=.55,y=.5){const m=new T.Mesh(new T.RingGeometry(.82,1,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color,transparent:true,side:T.DoubleSide,blending:T.AdditiveBlending,depthWrite:false,fog:false,toneMapped:false}));m.position.set(p.x,p.y+y,p.z);m.renderOrder=6;this.root.add(m);let t=0;this.fx.push(d=>{t+=d/life;m.scale.setScalar(1+size*(1-(1-Math.min(1,t))**2));m.material.opacity=1-t;if(t>=1){this.root.remove(m);m.geometry.dispose();m.material.dispose();return false}})}
  // a flame behind the car
  trail(p,v,c=FIRE){this.glow.add(p.x+R(.15),p.y+R(.12),p.z+R(.15),v.x*.4+R(1),R(.8)+.6,v.z*.4+R(1),c,.26,.28+Math.random()*.2)}
  // shows every effect once, so that the phone has them ready before the race starts
  warm(p,f){const n=this.root.children.length,q={x:p.x+f.x*6,y:p.y,z:p.z+f.z*6};this.ring(q,NITRO,2,.4);this.trail(q,{x:0,z:0});this.smoke.add(q.x,q.y,q.z,0,0,0,FIRE,.1,.1);const made=this.root.children.slice(n);return()=>{for(const m of made)this.root.remove(m);/* the first set is kept, not thrown away: a shader stays ready as long as one material uses it */if(!this.a.kept)this.a.kept=made;else for(const m of made)m.material.dispose();this.fx.length=0;for(const d of[this.glow,this.smoke]){d.l.fill(0);d.c.fill(0);d.live=0;d.o.visible=false}}}
  clear(){this.taken.clear();this.fx.length=0;this.look=-1}
  dispose(){this.root.parent&&this.root.parent.remove(this.root);this.root.traverse(o=>{if(o.geometry&&o.geometry!==this.a.flat&&!o.isSprite)o.geometry.dispose()})}
}
