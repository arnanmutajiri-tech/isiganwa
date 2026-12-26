// Kigali's city centre: the salmon Centenary buildings by the roundabout, the white and blue towers behind them, the half-round
// plaza with its tower, City Hall, the green roundabouts and the KIGALI letters at the end of the car-free street.
// Outlines are the real ones, heights come from the building height map, looks from photos where we have them.
import * as T from '../vendor/three.js';
import {lerp,hash} from './route.js';
import {kit,front,glass,lit,FRONTS} from './convention.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},STONE=lin('#b9ad98'),WHITE=lin('#e9ebec'),GREY=lin('#8f9294'),SALMON=lin('#c9805f'),TILE=lin('#c98f74'),DARK=lin('#26292c'),PALE=lin('#cfc8b8'),KERB=lin('#d9d8d2'),METAL=lin('#c4cacf'),BASE=lin('#2f7a45');
Object.assign(FRONTS,{
  // the Centenary buildings: salmon walls, rows of four windows, shops at street level
  salmon:[16,23.1,()=>front(1024,1478,(x,n)=>{{const g=n.createLinearGradient(0,1478,0,0);g.addColorStop(0,'#54300f');g.addColorStop(.3,'#5a3612');g.addColorStop(1,'#321c0a');n.fillStyle=g;n.fillRect(0,0,1024,1478)} /* washed in warm light by night, as in the clip */x.fillStyle='#d88d6b';x.fillRect(0,0,1024,1478);for(let f=0;f<7;f++)for(let b=0;b<2;b++){const Y=f*211,X=b*512,g=f===6,k=f*2+b+5000;
      if(g){x.fillStyle='#b96f50';x.fillRect(X,Y+6,512,205);for(let j=0;j<2;j++){glass(x,X+24+j*244,Y+48,220,163,k*3+j,190);x.fillStyle=['#2d5f8f','#a83a2c','#d8c23a','#3b7a55'][hash(k+j,7)*4|0];x.fillRect(X+24+j*244,Y+14,220,34);n.fillStyle='#0a0806';n.fillRect(X+24+j*244,Y+48,220,163);lit(n,X+28+j*244,Y+52,212,155,k+j*9)}continue}
      x.fillStyle='#b26d4f';x.fillRect(X+40,Y+52,432,8);for(let j=0;j<6;j++){glass(x,X+44+j*71,Y+60,66,112,k*6+j,188);n.fillStyle='#0a0806';n.fillRect(X+44+j*71,Y+60,66,112);x.fillStyle='rgba(235,235,228,.8)';x.fillRect(X+44+j*71,Y+94,66,4);lit(n,X+46+j*71,Y+62,62,108,k*6+j)}x.fillStyle='#e7a384';x.fillRect(X+36,Y+172,440,9)}})],
  // the white and blue towers: white floor edges at the sides, a tall field of dark blue glass between them
  tower:[26,43.2,()=>front(1024,1700,(x,n)=>{x.fillStyle='#eceeef';x.fillRect(0,0,1024,1700);for(let f=0;f<12;f++)for(let i=0;i<16;i++){const X=i*64,Y=f*141.7,k=f*16+i+5200,mid=i>3&&i<12;if(i===3||i===12)continue;
      if(mid){glass(x,X,Y,64,142,k,207);x.fillStyle='rgba(46,92,136,.34)';x.fillRect(X,Y,64,142);x.fillStyle='rgba(190,215,235,.35)';x.fillRect(X,Y,2,142);x.fillRect(X,Y+100,64,2)}else{glass(x,X,Y+44,64,84,k,205);x.fillStyle='rgba(60,105,145,.3)';x.fillRect(X,Y+44,64,84)}lit(n,X+3,Y+48,58,76,k)}})],
  // a curtain of blue glass
  glass:[20,36,()=>front(1024,1843,(x,n)=>{for(let f=0;f<10;f++)for(let i=0;i<16;i++){const X=i*64,Y=f*184.3,k=f*16+i+5600;glass(x,X,Y,64,185,k,204);x.fillStyle='rgba(60,120,160,.2)';x.fillRect(X,Y,64,185);x.fillStyle='#c5ced4';x.fillRect(X,Y,3,185);x.fillStyle='#dfe4e6';x.fillRect(X,Y,64,i%16<2?60:14);lit(n,X+5,Y+20,56,150,k)}})],
  // the City Tower: dark green-blue glass with pale lines
  teal:[20,36,()=>front(1024,1843,(x,n)=>{for(let f=0;f<20;f++)for(let i=0;i<16;i++){const X=i*64,Y=f*92.2,k=f*16+i+6400;glass(x,X,Y,64,93,k,186);x.fillStyle='rgba(16,78,84,.45)';x.fillRect(X,Y,64,93);x.fillStyle='rgba(170,215,215,.5)';x.fillRect(X,Y,2,93);x.fillRect(X,Y,64,f%2?2:5);if(f%2)lit(n,X+4,Y+8,56,78,k)}})],
  // offices with pale walls
  civic:[20,20.4,()=>front(1024,1044,(x,n)=>{x.fillStyle='#ddd5c4';x.fillRect(0,0,1024,1044);for(let f=0;f<6;f++)for(let i=0;i<8;i++){const X=i*128,Y=f*174,k=f*8+i+5900;x.fillStyle='#bdb29c';x.fillRect(X,Y+34,128,9);glass(x,X+10,Y+46,108,96,k,198);x.fillStyle='#eee9dd';x.fillRect(X+62,Y+46,5,96);lit(n,X+12,Y+48,104,92,k)}})],
  // shopping centres: pale bands, long windows, shop signs below
  mall:[24,14,()=>front(1024,597,(x,n)=>{x.fillStyle='#d9d2c2';x.fillRect(0,0,1024,597);for(let f=0;f<3;f++)for(let i=0;i<8;i++){const X=i*128,Y=f*199,k=f*8+i+6100;glass(x,X+5,Y+58,118,f===2?141:110,k,192);lit(n,X+7,Y+60,114,f===2?137:106,k);if(f===2){x.fillStyle=['#2f6d99','#b0402f','#e0b83a','#3c7f58','#e6e2d6'][hash(k,5)*5|0];x.fillRect(X+5,Y+22,118,32)}}})]});
export function cityCentre(world,Geo,{words}){const K=kit(world,Geo,words),{r,D,F,dx,dz,low,walls,plain,roof,crown,rect,inset,area,nameOn,add}=K;if(!(D.block||[]).some(b=>b[0]==='Centenary House'))return[];
  const mWhite=new T.MeshStandardMaterial({color:0xdfe4e8,roughness:.38,metalness:.35}),paint=(geo,x,y,z,a,m)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.y=a;o.castShadow=true;add(o)};
  for(const[name,h,kind,poly]of D.block||[]){const p=poly.map(([x,z])=>[x+dx,z+dz]),[a,b]=low(p),y=lerp(a,b,.45)+.2,top=y+h;plain(p,a-3,y,STONE);
    if(kind==='podium'){ // half-round shops, with the tower in the middle
      walls(p,y,top,'mall');roof(p,top,PALE);crown(p,top,1.1,WHITE);const t=rect(-71+dx,-158+dz,36,24,-.06);walls(t,top,top+48,'glass');roof(t,top+48,GREY);crown(t,top+48,1.6,WHITE);const u=rect(-71+dx,-158+dz,16,14,-.06);plain(u,top+48,top+52,WHITE);roof(u,top+52,GREY);nameOn(p,name,top+1.2);continue}
    walls(p,y,top,kind);if(kind==='frame')walls(inset(p,-.05),Math.max(a-.5,y-4.8),y,'shops');roof(p,top,GREY);crown(p,top,kind==='salmon'?1.4:1.8,kind==='salmon'?TILE:WHITE);
    if(h>38){const t=inset(p,5);plain(t,top,top+3.4,WHITE);roof(t,top+3.4,GREY)}
    if(name==='Centenary Building'||name==='Centenary House'){const e=inset(p,-.35);plain(e,top-.5,top+.2,SALMON)}
    if(name==='arch'){ // the tall white arch on the side that looks towards the roundabout
      let best=null;p.forEach((s,i)=>{const e=p[(i+1)%p.length],l=Math.hypot(e[0]-s[0],e[1]-s[1]),nx=(e[1]-s[1])/l,nz=-(e[0]-s[0])/l,m=[(s[0]+e[0])/2,(s[1]+e[1])/2],o=((m[0]+162-dx)*nx+(m[1]+99-dz)*nz)<0?-1:1,v=l*(.35+o*(nx*.75-nz*.6));if(!best||v>best[0])best=[v,m,nx*o,nz*o,l]});
      const[,m,nx,nz,l]=best,W=Math.min(13,l*.42),H=44,at=(t,o)=>{const u=t*2-1;return[m[0]-nz*u*W+nx*o,y+6+H*(1-u*u),m[1]+nx*u*W+nz*o]};let q=null;for(let i=0;i<=28;i++){const v=at(i/28,1.3);if(q){const g=new T.CylinderGeometry(.75,.75,Math.hypot(v[0]-q[0],v[1]-q[1],v[2]-q[2])+.5,6),o=new T.Mesh(g,mWhite);o.position.set((v[0]+q[0])/2,(v[1]+q[1])/2,(v[2]+q[2])/2);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(v[0]-q[0],v[1]-q[1],v[2]-q[2]).normalize());add(o)}q=v}
      // the blue light along its roof by night
      const e=inset(p,-.12),mB=new T.MeshStandardMaterial({color:0x9fb4cc,roughness:.5,emissive:0x2f48ff,emissiveIntensity:0}),gB=new Geo(0,0);mB.userData.glow=2;K.out.push(mB);(area(e)>0?[...e].reverse():e).forEach((s,i,A)=>{const t=A[(i+1)%A.length];gB.quad([s[0],top+.5,s[1]],[t[0],top+.5,t[1]],[t[0],top+1.5,t[1]],[s[0],top+1.5,s[1]])});add(gB.mesh(mB,0));continue}
    if(kind==='teal'){const m=p.reduce((t,q)=>[t[0]+q[0]/p.length,t[1]+q[1]/p.length],[0,0]);for(let i=0;i<6;i++)F.box(m[0],top+3+i*3,m[1],1.5-i*.22,3,1.5-i*.22,0,WHITE)}
    if(name.length>5)nameOn(p,name,top+1.9)}
  // ---- the green roundabouts: a painted kerb and red bushes on the lawn
  const B=new Geo(1,1),bush=(x,z,s,red,k)=>{const y=r.ground(x,z);for(let i=0;i<11;i++){const a=hash(i,k)*6.283,e=(hash(i,k+1)-.5)*s*.9,f=(hash(i,k+2)-.5)*s*.9,w=s*(.75+.3*hash(i,k+3)),h=s*(1+.45*hash(i,k+4)),c=Math.cos(a)*w,d=Math.sin(a)*w,X=x+e,Z=z+f,u=red?0:.5,v=.75+.35*hash(i,k+5);
      for(const m of[1,-1])B.quad([X-c*m,y-.15,Z-d*m],[X+c*m,y-.15,Z+d*m],[X+c*m,y+h,Z+d*m],[X-c*m,y+h,Z-d*m],[u,0,u+.5,1],[v,v,v],[-d*m*.4/w,.85,c*m*.4/w])}};
  for(const[cx,cz,R,n]of[[40106.5,24990,20.5,7],[40267,24769.5,46.5,0]]){const x0=cx-r.ox,z0=cz-r.oz,N=Math.round(R*1.4);
    for(let i=0;i<N;i++){const a=(i+.5)/N*6.28319,x=x0+Math.cos(a)*R,z=z0+Math.sin(a)*R,m=r.nearest(x,z,4);if(m&&m.d<r.hw+2.8)continue;F.box(x,r.ground(x,z)-.35,z,R*6.283/N,.62,.3,a+Math.PI/2,i%2?KERB:DARK)}
    for(let i=0;i<n;i++){const a=i/n*6.28319+.3,q=R*(.76+.1*hash(i,3));bush(x0+Math.cos(a)*q,z0+Math.sin(a)*q,1.1+hash(i,4)*.9,i%3!==2,i*7+n*20)}}
  // leaves and red flowers, left half with flowers and right half without
  {const N=256,e=document.createElement('canvas');e.width=N*2;e.height=N;const g=e.getContext('2d');for(let k=0;k<1500;k++){const red=k%2,a=hash(k,61)*6.283,q=Math.sqrt(hash(k,62))*(.72+.4*hash(a*2.3|0,66)),X=(red?.5:1.5)*N+Math.cos(a)*q*N*.44,Y=N*.56+Math.sin(a)*q*N*.42,z=(4+hash(k,63)*6)*(1.25-q*.5),v=hash(k,64);g.fillStyle=red&&k>300&&hash(k,65)<.62?`hsl(${355+v*9} ${70+v*14}% ${28+v*24}%)`:`hsl(${88+v*20} 38% ${15+v*17}%)`;g.beginPath();g.ellipse(X,Y,z,z*.6,v*6.3,0,7);g.fill()}
    const t=new T.CanvasTexture(e);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;add(B.mesh(new T.MeshStandardMaterial({map:t,vertexColors:true,alphaTest:.4,roughness:.9}),3))}
  // the big roundabout, from a drone clip straight above it: two egg-shaped paths, three wide paths and two narrow ones to the middle, low
  // hedges in rings, royal palms along the west and south, and a round dark blue pool with white rings where the map has it
  {const cx=40267-r.ox,cz=24769.5-r.oz,x=40262-r.ox,z=24768.6-r.oz,PATH=lin('#cdaa9b'),PINK=lin('#d9bcb0'),HEDGE=[lin('#5d7a1f'),lin('#3f6a1c')],POOL=lin('#14283d'),DEEP=lin('#0e1d2e'),A=new Geo(0,1),TR=new Geo(1,1),out=.13;
    const G=(a,b)=>r.ground(a,b)+out,strip=(f,n,w,c)=>{let p=null;for(let i=0;i<=n;i++){const[a,b]=f(i/n),[e,g]=f(Math.min(1,i/n+.002)),[k,m]=f(Math.max(0,i/n-.002)),l=Math.hypot(e-k,g-m)||1,nx=-(g-m)/l*w/2,nz=(e-k)/l*w/2,q=[[a+nx,G(a+nx,b+nz),b+nz],[a,G(a,b),b],[a-nx,G(a-nx,b-nz),b-nz]];
      if(p)for(let j=0;j<2;j++){const t=[p[j],p[j+1],q[j+1],q[j]],up=(t[1][0]-t[0][0])*(t[3][2]-t[0][2])-(t[1][2]-t[0][2])*(t[3][0]-t[0][0])<0;up?A.quad(...t,null,c,[0,1,0]):A.quad(t[1],t[0],t[3],t[2],null,c,[0,1,0])}p=q}};
    // the ring at R metres: round at the pool, longer from north to south further out
    const mix=(R,a)=>{const k=1-Math.min(1,(R-13)/24),e=1-k;return[cx+(x-cx)*k+Math.cos(a)*R*(1-.03*e),cz+(z-cz)*k+Math.sin(a)*R*(1+.09*e)]},spoke=(a,r0,r1,w)=>strip(t=>mix(lerp(r0,r1,t),a),Math.ceil((r1-r0)/2),w,PATH);
    strip(t=>mix(23,t*6.28319),64,1.9,PATH);strip(t=>mix(37.5,t*6.28319),96,2.6,PATH);strip(t=>mix(10.7,t*6.28319),48,2.6,PINK);for(const a of[3.14,-.47,.98])spoke(a,11,37,4.4);spoke(-1.52,14,23,1.9);spoke(.18,12,23,1.6);for(const a of[3.14,.98])spoke(a,37,44,3.4);
    const row=(R,a0,a1,c,h=.7,w=1)=>{const n=Math.round(R*(a1-a0)/1.5);for(let i=0;i<n;i++){const a=a0+(i+.5)/n*(a1-a0),[u,v]=mix(R,a),q=r.nearest(u,v,4);if(q&&q.d<r.hw+3.4)continue;F.box(u,r.ground(u,v)-.3,v,1.6,h+.3+.1*hash(i,R),w,a+Math.PI/2,c.map(e=>e*(.8+.4*hash(i,7))))}};
    for(const[a0,a1]of[[-2.95,-1.62],[-1.42,-.68],[-.28,.08],[.28,.8],[1.16,2.92]]){row(14.2,a0,a1,HEDGE[1]);row(16.3,a0,a1,HEDGE[0])}for(const[a0,a1]of[[1.25,2.95],[-2.95,-1.9]])row(25.2,a0,a1,HEDGE[1]);for(const[a0,a1]of[[-2.95,-1.2],[-.3,.8],[1.2,2.95]])row(41.5,a0,a1,HEDGE[1],.8,1.4);
    const glowGeo=[0,1,2,3,4].map(()=>new Geo(0,0));const palm=(R,a,k)=>{const[u,v]=mix(R,a),q=r.nearest(u,v,4);if(q&&q.d<r.hw+3)return;world.plant(TR,'palm',u,r.ground(u,v),v,.72+.2*hash(k,8),k);
      // by night a coloured lamp at its foot paints the trunk
      if(k%2===0){const c=k/2%5,g=glowGeo[c],h=r.ground(u,v);for(let i=0;i<7;i++){const a=i/7*6.283,b=(i+1)/7*6.283,P=(t,q,y)=>[u+Math.cos(t)*q,h+y,v+Math.sin(t)*q];g.quad(P(b,.27,0),P(a,.27,0),P(a,.17,2.7),P(b,.17,2.7))}}};for(let i=0;i<12;i++)palm(26.3,1.2+i*.31,i);for(let i=0;i<19;i++)palm(41.8,.75+i*.3,i+20);
    for(let i=0;i<9;i++){const a=i/9*6.28319+.2,[u,v]=mix(39.6,a),q=r.nearest(u,v,4),h=r.ground(u,v);if(q&&q.d<r.hw+9)continue;F.box(u,h,v,.2,10,.2,0,WHITE);F.box(u-Math.cos(a)*-.9,h+10,v+Math.sin(a)*.9,2,.12,.3,a,WHITE)}
    const y=Math.max(...[0,1,2,3].map(i=>r.ground(x+[9,0,-9,0][i],z+[0,9,0,-9][i]))),N=48,ringAt=(r0,y0,r1,y1,c)=>{for(let i=0;i<N;i++){const P=(q,j,h)=>{const a=j/N*6.28319;return[x+Math.cos(a)*q,h,z+Math.sin(a)*q]};F.quad(P(r0,i+1,y0),P(r0,i,y0),P(r1,i,y1),P(r1,i+1,y1),null,c)}};
    ringAt(9.5,y-3,9.5,y+.55,PINK);ringAt(9.5,y+.55,8.9,y+.55,PINK);ringAt(8.9,y+.4,5.3,y+.4,POOL);ringAt(5.3,y+.4,5.3,y+.62,WHITE);ringAt(5.3,y+.62,4.9,y+.62,WHITE);ringAt(4.9,y+.5,3.1,y+.5,DEEP);ringAt(3.1,y+.5,3.1,y+.95,WHITE);ringAt(3.1,y+.95,2.6,y+.95,WHITE);ringAt(2.6,y+.85,.01,y+1.15,lin('#565f69'));for(let i=0;i<4;i++){const a=i*1.571+.785;F.box(x+Math.cos(a)*3,y+.4,z+Math.sin(a)*3,1,.8,1,a,WHITE)}
    const jet=new T.MeshBasicMaterial({color:0xdfeff5,transparent:true,opacity:.45,depthWrite:false});for(let i=0;i<13;i++){const a=i/12*6.283,q=i<12?6.6:0,h=i<12?1.7:4.4;const o=new T.Mesh(new T.CylinderGeometry(.03,.13,h,5),jet);o.position.set(x+Math.cos(a)*q,y+(i<12?.4:1)+h/2,z+Math.sin(a)*q);add(o)}add(A.mesh(world.mPaint,2));add(TR.mesh(world.mTree,1));
    ['#e23a2e','#2fbf5a','#3a56ff','#c93ad0','#28c4c0'].forEach((c,i)=>{const m=new T.MeshStandardMaterial({color:0x8d8272,roughness:.8,emissive:c,emissiveIntensity:0});m.userData.glow=.75;K.out.push(m);add(glowGeo[i].mesh(m,0))})}
  // ---- the KIGALI letters, facing the road at the south end of the car-free street
  {const x=-92.5+dx,z=261+dz,a=.12,y=Math.max(r.ground(x-4,z),r.ground(x+4,z))+.05,s=3.1,poly=q=>{const h=new T.Shape();q.forEach(([u,v],i)=>i?h.lineTo(u,v):h.moveTo(u,v));return h},I=[[0,0],[.3,0],[.3,1],[0,1]],
    G=[[.78,.72],[.52,.72],[.44,.78],[.34,.74],[.3,.6],[.3,.4],[.36,.26],[.48,.24],[.5,.36],[.42,.36],[.42,.54],[.78,.54],[.78,0],[.6,0],[.56,.06],[.4,0],[.22,.02],[.06,.16],[0,.36],[0,.64],[.06,.84],[.22,.98],[.44,1],[.64,.96],[.76,.84]],
    L=[[[[0,0],[.28,0],[.28,.36],[.36,.44],[.58,0],[.9,0],[.56,.62],[.86,1],[.54,1],[.28,.64],[.28,1],[0,1]],.9],[I,.3],[G,.78],[[[0,0],[.26,0],[.3,.2],[.58,.2],[.62,0],[.88,0],[.6,1],[.28,1]],.88],[[[0,0],[.68,0],[.68,.26],[.28,.26],[.28,1],[0,1]],.68],[I,.3]],W=L.reduce((t,l)=>t+l[1]*s+.3,-.3);
    F.box(x,y-1,z,W+1.4,1.45,1.7,a,BASE);let u=-W/2;const co=Math.cos(a),si=Math.sin(a),mSun=new T.MeshStandardMaterial({color:0xd9b583,roughness:.45,metalness:.25,emissive:0xffb45e,emissiveIntensity:0}),mLet=new T.MeshStandardMaterial({color:0xb7b2aa,roughness:.4,metalness:.4}),place=(geo,U,Y,V,m=mLet)=>paint(geo,x+U*co-V*si,Y,z+U*si+V*co,-a,m);
    L.forEach(([q,w],i)=>{const h=poly(q.map(([m,n])=>[m*s,n*s]));if(i===3){const e=new T.Path();[[.36,.42],[.52,.42],[.44,.78]].forEach(([m,n],j)=>j?e.lineTo(m*s,n*s):e.moveTo(m*s,n*s));h.holes.push(e)}place(new T.ExtrudeGeometry(h,{depth:.6,bevelEnabled:false}),u,y+.45,-.3);u+=w*s+.3});
    // the sun above the I and the G, with its long rays: gold, and lit by night
    mSun.userData.glow=.42;K.out.push(mSun);
    const U=-W/2+1.48*s,Y=y+.45+s+.2;place(new T.SphereGeometry(.42,14,8,0,6.2832,0,1.5708),U,Y-.1,0,mSun);for(let i=0;i<17;i++){const t=(i+.5)/17*Math.PI,l=[2.7,2.2,2.95,2.35][i%4],w=.15,h=poly([[Math.cos(t)*.3-Math.sin(t)*w,Math.sin(t)*.3+Math.cos(t)*w],[Math.cos(t)*.3+Math.sin(t)*w,Math.sin(t)*.3-Math.cos(t)*w],[Math.cos(t)*l,Math.sin(t)*l]]);place(new T.ExtrudeGeometry(h,{depth:.3,bevelEnabled:false}),U,Y-.1,-.15,mSun)}}
  return K.done()}
