// What happens round a grand final: the view from the sky, the aeroplanes with blue, yellow and green smoke, the walk along the
// grid, and afterwards the podium with the cup, drums, confetti and the flag of Rwanda.
import * as T from '../vendor/three.js';
import {clamp,lerp,smooth,hash} from './route.js';
import {Dots} from './powers.js';
import {flagTex,imigongoTex,signTex} from './track.js';
const V=(...a)=>new T.Vector3(...a),col=h=>new T.Color(h),SMOKE=[col('#1f9be0'),col('#ffd21f'),col('#25a04c')],std=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.55,...o});
const add=(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o};
const wingGeo=(P,t=.05)=>{const s=new T.Shape();P.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));return new T.ExtrudeGeometry(s,{depth:t,bevelEnabled:false}).rotateX(Math.PI/2)};
// the nose of both looks towards z-
function jet(c){const g=new T.Group(),w=std(0xf4f1e8,{metalness:.3}),k=std(c,{metalness:.2}),d=std(0x14171a);add(g,new T.CylinderGeometry(.55,.42,6.4,14).rotateX(Math.PI/2),w);add(g,new T.ConeGeometry(.42,2.6,14).rotateX(-Math.PI/2),k,0,0,-4.5);add(g,new T.SphereGeometry(.42,14,10),d,0,.42,-1.9).scale.set(.8,.7,2);
  for(const s of[-1,1]){add(g,wingGeo([[0,-1.2],[s*3.7,1.5],[s*3.7,2.3],[0,2.4]],.09),k,0,0,0);add(g,wingGeo([[0,2.2],[s*1.6,3.3],[s*1.6,3.7],[0,3.5]],.07),w)}add(g,new T.BoxGeometry(.08,1.6,1.3),k,0,1.0,2.6,-.35);add(g,new T.CylinderGeometry(.36,.36,.3,12).rotateX(Math.PI/2),d,0,0,3.3);return g}
function liner(){const g=new T.Group(),w=std(0xf6f5f0,{metalness:.2,roughness:.35}),b=std(0x1f8fd0),y=std(0xf2c511),n=std(0x1c7a3c),d=std(0x1a2126),e=std(0xc9cdd0,{metalness:.5});
  add(g,new T.CylinderGeometry(2,2,30,24).rotateX(Math.PI/2),w);add(g,new T.SphereGeometry(2,24,14),w,0,0,-15).scale.z=1.9;add(g,new T.ConeGeometry(2,8,24).rotateX(Math.PI/2),w,0,.5,18.8,-.08);
  for(const s of[-1,1]){add(g,wingGeo([[0,-3],[s*17,6.5],[s*17,8.6],[0,4.5]],.35),e,0,-1,0);add(g,wingGeo([[0,17],[s*6,20.6],[s*6,22],[0,21]],.2),e,0,1,0);add(g,new T.CylinderGeometry(1.15,.95,4.4,18).rotateX(Math.PI/2),b,s*6,-2.1,-.6);add(g,new T.CircleGeometry(1,18),d,s*6,-2.1,-2.85,0,Math.PI);add(g,new T.BoxGeometry(.02,.34,24),d,s*2.0,.5,-1);for(const[j,m]of[[0,b],[1,y],[2,n]])add(g,new T.BoxGeometry(.02,.3,29),m,s*2.01,-.35-j*.3,0)}
  add(g,wingGeo([[0,0],[-4,3.6],[-6.6,3.6],[-5.4,0]],.35).rotateZ(-Math.PI/2),b,.17,1.8,15.2).rotation.set(0,0,0);return g}
const ease=t=>t*t*(3-2*t);
export class Intro{
  // o: scene, route, race, title, place words, plane: also a passenger plane, eye(i): where the views of this place are
  constructor(o){Object.assign(this,o);this.t=0;this.end=12.4;this.root=new T.Group();o.scene.add(this.root);this.jets=SMOKE.map((c,i)=>{const j=jet(c);j.scale.setScalar(1.5);j.visible=false;this.root.add(j);return j});this.puff=new Dots(1500,false,.62);this.root.add(this.puff.o);this.puff.o.frustumCulled=false;
    if(o.plane){this.big=liner();this.root.add(this.big)}this.was=-1;const r=o.route,i=r.startI;this.a=V(r.x[i],r.y[i],r.z[i]);this.f=V(r.tx[i],0,r.tz[i]).normalize();this.s=V(-r.tz[i],0,r.tx[i]).normalize()}
  at(f,s,y){return this.a.clone().addScaledVector(this.f,f).addScaledVector(this.s,s).add(V(0,y,0))}
  // places the planes
  fly(dt){const t=this.t;if(this.big){const k=(t-0)/4.6,p=lerp(-900,520,k);this.big.position.copy(this.at(p,this.planeSide||260,lerp(150,70,k)));this.big.lookAt(this.big.position.clone().sub(this.f.clone().multiplyScalar(-1).setY(.06)));this.big.rotateY(Math.PI);this.big.visible=t<4.8}
    this.jets.forEach((j,i)=>{const u=t-3.1;j.visible=u>0&&u<6.5;if(!j.visible)return;const d=-420+u*165-(i===1?0:14),s=(i-1)*13+Math.max(0,u-3.4)**2*(i-1)*16,h=44+Math.max(0,u-3)**2*9;const p=this.at(d,s,h),last=j.last||p;j.position.copy(p);if(j.last&&p.distanceToSquared(last)>1e-6){j.lookAt(p.clone().add(p.clone().sub(last)));j.rotateY(Math.PI);j.rotateZ((i-1)*-Math.max(0,u-3.2)*.35)}
      if(dt>0){const n=Math.min(6,Math.ceil(dt*70));for(let k=0;k<n;k++){const q=p.clone().lerp(last,k/n);this.puff.add(q.x+Math.random()-.5,q.y+Math.random()-.5,q.z+Math.random()-.5,(Math.random()-.5)*2,-.4,(Math.random()-.5)*2,SMOKE[i],3.6+Math.random()*1.6,4.4)}}j.last=p.clone()})}
  tick(dt,px){this.t+=dt;this.fly(dt);this.puff.update(dt,px);return this.t<this.end}
  cam(c){const t=this.t,r=this.route,look=(p,l,f)=>{c.position.copy(p);c.up.set(0,1,0);c.lookAt(l);if(c.fov!==f){c.fov=f;c.updateProjectionMatrix()}};this.high=t<4.4?1:0;
    if(t<4.4){const k=ease(clamp(t/4.4,0,1)),A=this.sky||[[-760,-520,330],[-260,-210,96]],P=this.at(...A[0]).lerp(this.at(...A[1]),k),L=this.at(...(this.aim||[260,170,-40])).lerp(this.at(60,20,8),k*k);look(P,L,lerp(58,50,k));return}
    if(t<8.6){const k=(t-4.4)/4.2,P=this.at(lerp(-64,-50,k),this.spot??-3,lerp(2.4,3.6,k));look(P,this.at(60,0,lerp(16,42,smooth(0,1,k))),64);return}
    // along the grid, from the first car back to yours
    const k=ease(clamp((t-8.6)/(this.end-8.6),0,1)),m=this.race.me,n=this.race.all.length,s0=(r.startI+.6-r.startI)*r.step,s1=(m.s-r.startI)*r.step+5.2,P=this.at(lerp(s0+5,s1,k),lerp(0,m.lat*.3+Math.sign(m.lat)*1.2,smooth(.8,1,k)),lerp(1.15,1.0,k)),L=this.at(lerp(s0-14,s1-6.5,k),lerp(0,m.lat,smooth(.6,1,k)),.6);P.y=r.on(P.x,P.z,r.startI,{}).y+lerp(1.15,.95,k);L.y=r.on(L.x,L.z,r.startI,{}).y+.55;look(P,L,46)}
  dispose(){this.scene.remove(this.root);this.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material)o.material.dispose()})}}

// a winner's cup, about h high
export function cup(gold,h=1){const m=new T.MeshStandardMaterial({color:gold?0xf0b428:0xd7dbe0,metalness:1,roughness:.2,envMapIntensity:1.6}),g=new T.Group(),o=add(g,new T.LatheGeometry([[0,0],[.20,0],[.20,.06],[.12,.10],[.05,.16],[.045,.34],[.10,.40],[.22,.52],[.27,.70],[.29,1],[.26,1],[.23,.72],[.15,.56],[0,.50]].map(p=>new T.Vector2(...p)),40),m);o.castShadow=true;m.side=T.DoubleSide;
  for(const s of[-1,1]){const k=add(g,new T.TorusGeometry(.13,.022,10,24,Math.PI*1.25),m,s*.30,.74,0,0,0,s>0?-Math.PI*.62:Math.PI*.38);k.castShadow=true}const b=add(g,new T.CylinderGeometry(.21,.23,.12,32),std(0x17130f),0,-.06,0);b.castShadow=true;g.scale.setScalar(h);return g}
const SKIN=[0x4a2e1e,0x5a3a27,0x3a2418];
// a person in a racing suit; both arms can be lifted
function driver(color,i){const g=new T.Group(),s=std(color,{emissive:color,emissiveIntensity:.22}),k=std(SKIN[i%3],{roughness:.8}),d=std(0x15171a),w=std(0xf1efe8);for(const x of[-.10,.10]){add(g,new T.CapsuleGeometry(.082,.62,4,10),s,x,.42,0);add(g,new T.BoxGeometry(.11,.09,.25),d,x,.045,.04)}add(g,new T.CapsuleGeometry(.175,.34,6,14),s,0,1.08,0).scale.set(1.12,1,.75);add(g,new T.BoxGeometry(.38,.035,.27),w,0,1.16,0);add(g,new T.CylinderGeometry(.055,.065,.12,10),k,0,1.46,0);add(g,new T.SphereGeometry(.112,18,14),k,0,1.60,0).scale.y=1.12;add(g,new T.SphereGeometry(.119,18,8,0,7,0,1.45),s,0,1.625,0);add(g,new T.BoxGeometry(.15,.015,.12),s,0,1.645,.15);
  g.arms=[-1,1].map(q=>{const a=new T.Group();a.position.set(q*.215,1.33,0);add(a,new T.CapsuleGeometry(.056,.46,4,10),s,0,-.27,0);add(a,new T.SphereGeometry(.058,10,8),k,0,-.57,0);g.add(a);return a});g.traverse(o=>{o.castShadow=true});return g}
export class Podium{
  // o: scene, base {p, face (towards the watchers)}, best: three {name, team, color, me}, gold, place
  constructor(o){Object.assign(this,o);this.t=0;const g=this.root=new T.Group();g.position.copy(o.p);g.rotation.y=Math.atan2(o.face.x,o.face.z);o.scene.add(g);const art=std(0xffffff,{map:imigongoTex(4)}),w=std(0xf4f1e8),dk=std(0x101114),wall=std(0x1c5f94);this.arms=[];
    add(g,new T.BoxGeometry(11,1.6,5),dk,0,-.55,-.6).receiveShadow=true;
    [[0,1.15],[-1.75,.8],[1.75,.5]].forEach(([x,h],i)=>{const b=add(g,new T.BoxGeometry(1.7,h,1.5),w,x,.25+h/2,0);b.castShadow=b.receiveShadow=true;add(g,new T.PlaneGeometry(1.7,.21),art,x,.25+h-.14,.755);const n=add(g,new T.PlaneGeometry(.36,.36),std(0xffffff,{map:signTex(String(i+1),'#f4f1e8','#101114',128,128)}),x,.25+h*.42,.756);n.scale.setScalar(h>.6?1:.8);
      const q=o.best[i];if(!q)return;const d=driver(q.color==='#0c0d10'?'#24272e':q.color,i);d.position.set(x,.25+h,.1);d.i=i;g.add(d);this.arms.push(d);const l=add(g,new T.PlaneGeometry(1.6,.2),std(0xffffff,{map:signTex((q.team||q.name).toUpperCase(),'#101114',q.me?'#f2b705':'#f6f4ee',512,64)}),x,.12,.765+.0);l.position.y=.13});
    this.cup=cup(o.gold,.62);this.cup.position.set(0,1.42,.42);g.add(this.cup);
    // behind them: the name of the place and flags
    const back=add(g,new T.PlaneGeometry(10.4,1.5),std(0xffffff,{map:signTex(o.place.toUpperCase(),'#1c8a4c','#ffffff',1024,148),emissive:0xffffff,emissiveIntensity:.18}),0,4.95,-1.7);back.material.emissiveMap=back.material.map;add(g,new T.PlaneGeometry(10.4,.34),std(0xffffff,{map:imigongoTex(20)}),0,4.04,-1.69);add(g,new T.PlaneGeometry(10.4,3.9),wall,0,1.95,-1.70);add(g,new T.BoxGeometry(10.6,5.8,.2),dk,0,2.8,-1.86).castShadow=true;
    const ft=flagTex(),fm=std(0xffffff,{map:ft,side:T.DoubleSide});this.flags=[-3.9,0,3.9].map((x,i)=>{const h=[7.6,8.6,7.6][i];add(g,new T.CylinderGeometry(.04,.05,h,8),w,x-.0,h/2,-2.0);const f=add(g,new T.PlaneGeometry(2.4,1.6,14,1).translate(1.2,0,0),fm,x,h-.9,-2.0);f.castShadow=true;f.y0=[...f.geometry.attributes.position.array];return f});
    // drums, one row on each side
    const wood=std(0x7a4a2c),skin=std(0xe8dcc0),cone=new T.CylinderGeometry(.36,.20,.95,20);this.drums=[];for(const s of[-1,1])for(let k=0;k<2;k++){const x=s*(3.5+k*1.15),z=.8-k*.25;add(g,cone,wood,x,.72,z).castShadow=true;add(g,new T.CylinderGeometry(.37,.37,.05,20),skin,x,1.2,z);const d=driver(k?0xf4f1e8:0xc8772a,k+1);d.position.set(x,.25,z-.62);d.drum=1;d.k=k;g.add(d);this.drums.push(d)}
    this.conf=new Dots(700,false,1);this.conf.o.frustumCulled=false;o.scene.add(this.conf.o);this.cols=['#1f9be0','#ffd21f','#25a04c','#f4f1e8','#f0b428'].map(col);this.side=o.side?1:0}
  tick(dt,px){const t=this.t+=dt;for(const f of this.flags){const p=f.geometry.attributes.position;for(let i=0;i<p.count;i++){const x=f.y0[i*3];p.setZ(i,Math.sin(x*3-t*5)*.12*x);p.setY(i,f.y0[i*3+1]-x*x*.05)}p.needsUpdate=true}
    const up=smooth(1.0,2.2,t);this.arms.forEach(d=>{const a=d.i?lerp(.1,2.4+Math.sin(t*7+d.i)*.25,up):lerp(.1,2.72+Math.sin(t*3)*.08,up);d.arms.forEach((m,q)=>{m.rotation.z=(q?1:-1)*(d.i?a:a+.06);m.rotation.x=0});d.position.y=(d.y??(d.y=d.position.y))+(d.i?Math.max(0,Math.sin(t*6+d.i*2))*.05*up:0)});
    this.cup.position.set(0,lerp(1.43,3.42,up),lerp(.5,.1,up));this.cup.rotation.y=t*.5;this.drums.forEach(d=>d.arms.forEach((m,q)=>{m.rotation.x=-1.25-Math.max(0,Math.sin(t*10+q*Math.PI+d.k))*.5;m.rotation.z=(q?1:-1)*.12}));
    if(t<14&&dt>0){const n=t<1.2?0:Math.random()<dt*130?2:1;for(let i=0;i<n;i++){const p=V((Math.random()-.5)*11,6.5+Math.random()*2,(Math.random()-.2)*5).applyMatrix4(this.root.matrixWorld);this.conf.add(p.x,p.y,p.z,(Math.random()-.5)*2.4,-1.2,(Math.random()-.5)*2.4,this.cols[Math.random()*5|0],.075,3.2,1.1)}}this.conf.update(dt,px)}
  cam(c){const t=this.t,a=this.side?-1.02:lerp(this.from??-.5,.30,ease(clamp(t/9,0,1)))+Math.sin(t*.12)*.05,d=this.side?11.5:lerp(9,7.6,ease(clamp(t/5,0,1)))*(c.aspect<1.2?1.75:1),p=V(Math.sin(a)*d,this.side?2.6:lerp(2.9,2.3,clamp(t/6,0,1)),Math.cos(a)*d).applyMatrix4(this.root.matrixWorld),l=V(this.shift||0,this.side?1.95:2.45,0).applyMatrix4(this.root.matrixWorld);c.position.copy(p);c.up.set(0,1,0);c.lookAt(l);if(c.fov!==46){c.fov=46;c.updateProjectionMatrix()}}
  dispose(){this.scene.remove(this.root,this.conf.o);this.root.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){o.material.map?.dispose();o.material.dispose()}})}}

// The best pass of a race once more, seen from the side of the road like on television. Every car is noted ten times a second.
export class Replay{
  constructor(race,own){this.race=race;this.own=own;this.F=[];this.t=0;this.n=0;this.rank=race.all.length;this.best=null;this.q=race.all.map(()=>new T.Quaternion())}
  // called while the race is on. own: the group of the player's car
  note(dt,time){const R=this.race;this.t-=dt;if(this.t>0)return;this.t=.1;const f=new Float32Array(R.all.length*7);R.all.forEach((c,i)=>{const g=c.me?this.own():c.m.group;f.set([g.position.x,g.position.y,g.position.z,g.quaternion.x,g.quaternion.y,g.quaternion.z,g.quaternion.w],i*7)});this.F.push(f);
    const k=R.rank;if(k<this.rank&&time>9&&R.me.v+R.me.car.speed>12&&(!this.best||k<=this.best.k))this.best={k,at:this.F.length-1,i:R.r.w(Math.floor(R.me.s))};this.rank=k}
  get ok(){return !!this.best&&this.F.length>this.best.at+14}
  start(){const b=this.best,r=this.race.r;this.p=Math.max(0,b.at-22);this.end=Math.min(this.F.length-2,b.at+22);const me=this.race.all.indexOf(this.race.me)*7,P=[];for(let k=this.p;k<=this.end;k+=4)P.push(this.F[Math.floor(k)].subarray(me,me+3));
    // the place beside the road from where the car can be seen longest, without a house or a tree in between
    let top=-1;for(let d=-1;d<=9;d+=2)for(const S of[-1,1]){const q=r.w(b.i+d),l=S*(r.hw+1.1),x=r.x[q]-r.tz[q]*l,z=r.z[q]+r.tx[q]*l;let n=S*r.k[q]<0?.5:0;for(const p of P){let ok=1;for(const t of[.25,.5,.75]){const e=r.nearest(lerp(x,p[0],t),lerp(z,p[2],t),2);if(!e||e.d>r.hw+1.8){ok=0;break}}const D=Math.hypot(x-p[0],z-p[2]);n+=ok*(D<70?1:.5)}if(n>top){top=n;this.eye=V(x,r.y[q]+2.9,z)}}this.on=true}
  // puts the cars where they were; false when it is over
  tick(dt){if(!this.on)return false;this.p+=dt*8.5;if(this.p>=this.end){this.on=false;return false}const a=Math.floor(this.p),t=this.p-a,A=this.F[a],B=this.F[a+1],Q=this.b=this.b||new T.Quaternion();this.race.all.forEach((c,i)=>{const g=c.me?this.own():c.m.group,o=i*7;g.position.set(lerp(A[o],B[o],t),lerp(A[o+1],B[o+1],t),lerp(A[o+2],B[o+2],t));g.quaternion.fromArray(A,o+3).slerp(Q.fromArray(B,o+3),t);g.visible=true;if(c.me)this.me=g.position});return true}
  dispose(){}
  cam(c){const p=this.me;if(!p)return;const d=p.distanceTo(this.eye);c.position.copy(this.eye);c.up.set(0,1,0);c.lookAt(p.x,p.y+.3,p.z);c.fov=clamp(2*Math.atan(6.5/Math.max(d,5))*180/Math.PI,13,62);c.updateProjectionMatrix()}}
