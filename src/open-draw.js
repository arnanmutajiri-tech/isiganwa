// Draws the open streets (see open-streets.js), one square of the world at a time: tarmac or red earth, kerbs and pavement,
// compound walls with gates, hedges, trees, poles with wires, lamps, name plates, people and waiting motos.
import * as T from '../vendor/three.js';
import {gate} from './gate.js';
import {lerp,hash} from './route.js';
import {ST} from './city.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},W1=[1,1,1],UP=[0,1,0];
const CREAM=lin('#cfbfa4'),CONC=lin('#8d8a82'),POLE=lin('#bfc3c2'),STEELD=lin('#24282b'),STEEL=lin('#8b9195'),WHITE=lin('#e6e4de'),DRAIN=lin('#8a8172'),WOOD=lin('#5a4632');
const TINT=['#ffffff','#fff3dc','#e8c4a4','#d5e2ea','#f0d9a8','#e3e6e8'].map(lin),PLAIN=['#d9c3a0','#c9a184','#e6dcc6','#b98a66','#cfd3cf','#a4694a'].map(lin),SHEET=['#6f8f9c','#8a9298','#4f7a63','#93573c'].map(lin),HEDGE=['#24401c','#2b4a20','#203a1a'].map(lin);
// the same surface without the trick that lifts thin side streets off the grass: here tarmac has to lie on top of red earth
const flat=new WeakMap(),level=m=>{let c=flat.get(m);if(!c){c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.polygonOffset=false;flat.set(m,c)}return c};
const H=2.35; // height of a compound wall
export function streetSquare(world,Geo,k,ox,oz,{P,Pc,Tr,S},near){const r=world.r,N=r.net,L=N.draw.get(k);if(!L)return null;const few=world.q.trees<.9,city=world.city,KB=world.kerb;
  const G={road:new Geo(1,0),plain:new Geo(1,0),dirt:new Geo(1,0),pave:new Geo(1,0),soil:new Geo(1,0),lamp:new Geo(0,0),pool:new Geo(1,0)},wires=[],folk=[],o={},g={},poles=[];
  const at=(F,v,l,h=0)=>{const i=Math.min(F.n-2,Math.floor(v)),t=v-i,tx=lerp(F.tx[i],F.tx[i+1],t),tz=lerp(F.tz[i],F.tz[i+1],t),x=lerp(F.x[i],F.x[i+1],t)-tz*l,z=lerp(F.z[i],F.z[i+1],t)+tx*l;return[x-ox,N.y(x,z)+h,z-oz,Math.atan2(tz,tx)]};
  // is this place on another street, or on the loop? m is the margin
  const other=(F,p)=>N.pen(p[0]+ox,p[2]+oz,g,F).e,onRoad=(F,p)=>{const x=p[0]+ox,z=p[2]+oz;let e=99;const m=N.main(x,z);if(m)e=Math.abs(m.lat)-r.hw;for(const s of N.near.get(Math.floor(x/16)*65536+Math.floor(z/16))||[]){if(s.F===F)continue;N.seg(s,x,z,o);if(o.u<0&&s.i===0||o.u>1&&s.i===s.F.n-2)continue;e=Math.min(e,o.d-s.F.hw)}return e};
  for(const{F,i}of L){const tar=F.surf<2,big=F.surf===0&&F.hw>=3.6,road=big?G.road:tar?G.plain:G.dirt,w=F.hw,lift=(big?.055:tar?.036:.012)+F.id%7*.0013,h1=(a,b=0)=>hash(F.id*331+i,a*17+b);
    // the surface, in steps of two metres; red earth has two worn tracks and a soft edge
    {const lat=tar?[-w,-w*.5,0,w*.5,w]:[-w-.5,-w*.5,0,w*.5,w+.5];let prev=null;for(let j=0;j<=2;j++){const v=i+j/2;const c=at(F,v,0),m=N.main(c[0]+ox,c[2]+oz);const hide=m&&Math.abs(m.lat)<r.hw-1.6;if(hide){prev=null;continue}const e=lat.map(l=>{const p=at(F,v,l,lift);return road.v(p[0],p[1],p[2],0,1,0,big?l/6:l/5,v*F.step/(big?6:5))});if(prev)for(let q=0;q<4;q++)road.i.push(prev[q],prev[q+1],e[q],prev[q+1],e[q+1],e[q]);prev=e}}
    for(const s of[-1,1]){const S1=s>0?1:0,L0=F.lim[S1][i],L1=F.lim[S1][i+1],kind=F.kind[S1][i],block=Math.floor((i+hash(F.id,s+5)*6)/6),b1=(a)=>hash(F.id*97+block,a+s*3),end=(F.dead[0]&&i===0)||(F.dead[1]&&i===F.n-2);
      const strip=(M,a0,a1,b0,b1,ha,hb,c,uv=1.4)=>{for(let j=0;j<2;j++){const v=i+j/2,u=v+.5,q=t=>lerp(a0,b0,t-i),z=t=>lerp(a1,b1,t-i),mid=at(F,v+.25,s*(q(v)+z(v))/2);if(onRoad(F,mid)<.25)continue;const p=[at(F,v,s*q(v),ha),at(F,v,s*z(v),hb),at(F,u,s*z(u),hb),at(F,u,s*q(u),ha)].map(q=>q.slice(0,3)),W=[0,v*F.step/uv,(a1-a0)/uv,u*F.step/uv];s>0?M.quad(p[0],p[1],p[2],p[3],W,c,UP):M.quad(p[1],p[0],p[3],p[2],[W[2],W[1],W[0],W[3]],c,UP)}};
      if(big){strip(P,w,w+.02,w,w+.02,0,.13,KB[i%2]);strip(P,w+.02,w+.22,w+.02,w+.22,.13,.13,KB[i%2]);strip(G.pave,w+.22,L0+.1,w+.22,L1+.1,.125,.125,null,1.6)}
      else if(tar){strip(P,w,w+.5,w,w+.5,.03,-.06,DRAIN);strip(G.soil,w+.5,L0+.1,w+.5,L1+.1,.03,.05,null,3)}
      else strip(G.soil,w+.3,L0+.1,w+.3,L1+.1,.005,.05,null,3);
      // the edge itself: walls that stop where another street begins
      const A=at(F,i,s*L0),B=at(F,i+1,s*L1),pa=other(F,A),pb=other(F,B);let t0=0,t1=1;const M=t=>[lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t)];
      if(pa<.12&&pb<.12)continue;const cut=(a,b)=>{for(let q=0;q<5;q++){const m=(a+b)/2;other(F,M(m))<.12?a=m:b=m}return b};if(pa<.12)t0=cut(0,1);else if(pb<.12)t1=cut(1,0);
      const p0=M(t0),p1=M(t1),len=Math.hypot(p1[0]-p0[0],p1[2]-p0[2]),ang=Math.atan2(p1[2]-p0[2],p1[0]-p0[0]),mx=(p0[0]+p1[0])/2,my=(p0[1]+p1[1])/2,mz=(p0[2]+p1[2])/2;if(len<.25)continue;
      if(kind!==2){const wall=kind===1&&b1(1)<(tar?.86:.8),style=b1(2);
        if(wall){const y0=-.5,face=(a,b,uv,c)=>{const u=[lerp(p0[0],p1[0],a),lerp(p0[1],p1[1],a)-.05,lerp(p0[2],p1[2],a)],v=[lerp(p0[0],p1[0],b),lerp(p0[1],p1[1],b)-.05,lerp(p0[2],p1[2],b)],u2=[u[0],u[1]+H,u[2]],v2=[v[0],v[1]+H,v[2]];s<0?Pc.quad(u,v,v2,u2,uv,c):Pc.quad(v,u,u2,v2,uv,c);s>0?P.quad(u,v,v2,u2,null,CREAM):P.quad(v,u,u2,v2,null,CREAM)};
          const gate=len>3.4&&(i+Math.floor(b1(7)*6))%6===2&&b1(8)<.8;
          if(gate){const G0=Math.min(.94,3.7/len);face(0,G0,ST.gate,W1);if(G0<.93)face(G0,1,[lerp(ST.wall[2],ST.wall[0],.3),ST.wall[1],ST.wall[2],ST.wall[3]],TINT[b1(3)*6|0]);for(const t of[0,G0]){const q=M(lerp(t0,t1,t));P.box(q[0],q[1]-.3,q[2],.34,H+.75,.34,ang,PLAIN[b1(4)*6|0])}}
          else if(style<.56)face(0,1,len>2.2?ST.wall:[ST.wall[0],ST.wall[1],lerp(ST.wall[0],ST.wall[2],len/4),ST.wall[3]],TINT[b1(3)*6|0]);
          else if(style<.9){P.box(mx,my-.6,mz,len+.04,H+.5,.2,ang,PLAIN[b1(3)*6|0].map(v=>v*(.94+.1*h1(5))));P.box(mx,my-.6,mz,len+.05,.95,.24,ang,PLAIN[b1(3)*6|0].map((v,q)=>v*[.72,.6,.52][q]))}
          else{P.box(mx,my-.3,mz,len+.03,H+.1,.06,ang,SHEET[b1(3)*4|0].map(v=>v*(.92+.14*h1(5))));P.box(p0[0],p0[1]-.3,p0[2],.1,H+.2,.1,ang,WOOD)}
          if(style<.9||gate)P.box(mx,my+H-.1,mz,len+.05,.1,.32,ang,CREAM)}
        else if(b1(1)<.93){/* a clipped hedge: leaves on both faces, green on top */const hh=.95+.35*b1(4),nx=-Math.sin(ang)*.32,nz=Math.cos(ang)*.32,c=TINT[0].map(v=>v*(.95+.3*h1(6))),uv=[lerp(ST.wall[0],ST.wall[2],h1(17)*.4),ST.wall[1]+.008,0,lerp(ST.wall[1],ST.wall[3],.36)];uv[2]=uv[0]+(ST.wall[2]-ST.wall[0])*.6*Math.min(1,len/4);for(const f of[1,-1]){const u=[p0[0]+nx*f,p0[1]-.15,p0[2]+nz*f],v=[p1[0]+nx*f,p1[1]-.15,p1[2]+nz*f],U=[u[0],u[1]+hh,u[2]],V=[v[0],v[1]+hh,v[2]];f>0?Pc.quad(u,v,V,U,uv,c):Pc.quad(v,u,U,V,uv,c)}const T0=(p,f)=>[p[0]+nx*f,p[1]-.15+hh,p[2]+nz*f];P.quad(T0(p0,1),T0(p1,1),T0(p1,-1),T0(p0,-1),null,HEDGE[h1(6)*3|0].map(v=>v*1.7),UP)}
        else for(let q=0;q<2;q++){const p=M(lerp(t0,t1,q/2));P.box(p[0],p[1]-.3,p[2],.12,1.35,.12,ang,WOOD);if(!q){P.box(mx,my+.45,mz,len+.05,.07,.05,ang,WOOD);P.box(mx,my+.8,mz,len+.05,.07,.05,ang,WOOD)}}
        // trees behind the wall, and grass at the foot of it
        if(i%3===0&&h1(9)<.6*Math.min(1,world.q.trees*1.05)){const l=L0+2+h1(10)*3,p=at(F,i,s*l),x=p[0]+ox,z=p[2]+oz,q=h1(11);if(city.free(x,z,1.7)&&N.pen(x,z,g).e>1.4)world.plant(Tr,q<.5?'avocado':q<.68?'banana':q<.8?'gum':world.L.cool||q<.92?'cypress':'palm',p[0],r.ground(x,z)-.05,p[2],(q<.5?.9:.75)+.45*h1(12),i,.9)}
        if(near&&!big&&h1(13)<.75*world.q.trees)for(let q=0;q<(few?1:2);q++){const p=at(F,i+h1(14,q),s*(L0-.25-h1(15,q)*.35));if(other(F,p)>.6)world.plant(Tr,'grass',p[0],p[1]-.02,p[2],.35+.35*h1(16,q),i+q)}}
      if(end&&s>0){} }
    // a street that stops: a big gate between walls
    for(const q of[0,1])if(F.dead[q]&&i===(q?F.n-2:0)){const j=q?F.n-1:0,a=F.lim[0][j],b=F.lim[1][j],m=at(F,j,(b-a)/2),W=a+b,an=m[3]+Math.PI/2,u=[Math.cos(m[3]),Math.sin(m[3])],d=q?.1:-.1,x=m[0]+u[0]*d,z=m[2]+u[1]*d;
        {const e=[Math.cos(an),Math.sin(an)],w2=Math.min(2.1,W/2-.2),A=[x-e[0]*w2,m[1]-.05,z-e[1]*w2],B=[x+e[0]*w2,m[1]-.05,z+e[1]*w2],up=p=>[p[0],p[1]+H,p[2]];q?Pc.quad(A,B,up(B),up(A),ST.gate,W1):Pc.quad(B,A,up(A),up(B),ST.gate,W1);const c=PLAIN[hash(F.id,3)*6|0];for(const t of[-1,1]){const l=(W/2-w2);if(l>.1)P.box(x+e[0]*t*(w2+l/2),m[1]-.4,z+e[1]*t*(w2+l/2),l+.05,H+.45,.22,an,c);P.box(x+e[0]*t*w2,m[1]-.3,z+e[1]*t*w2,.36,H+.8,.36,an,c)}P.box(x+u[0]*d,m[1]-.3,z+u[1]*d,w2*2,H+.2,.06,an,STEELD)}}
    // poles with wires on one side of tarmac streets, lamps on the other side of wide ones
    const ps=hash(F.id,7)<.5?1:-1,PI=ps>0?1:0;if(tar&&i%9===4){const p=at(F,i,ps*(F.lim[PI][i]-.3));if(other(F,p)>1){P.box(p[0],p[1]-.6,p[2],.24,8.9,.24,p[3],CONC);P.box(p[0],p[1]+7.6,p[2],.1,.1,1.7,p[3],STEELD);const j=i+9;if(j<F.n-1){const q=at(F,j,ps*(F.lim[PI][j]-.3));if(other(F,q)>1)for(const[c,h]of few?[[-.7,7.8],[.7,7.8]]:[[-.7,7.8],[0,7.8],[.7,7.8],[.15,5.9]]){const a=[p[0]-Math.sin(p[3])*c,p[1]+h,p[2]+Math.cos(p[3])*c],b=[q[0]-Math.sin(q[3])*c,q[1]+h,q[2]+Math.cos(q[3])*c];let z=a;for(let t=1;t<=4;t++){const u=t/4,n=[lerp(a[0],b[0],u),lerp(a[1],b[1],u)-2.4*u*(1-u),lerp(a[2],b[2],u)];wires.push(...z,...n);z=n}}}}}
    if(big&&i%9===0){const s=-ps,K=s>0?1:0,p=at(F,i,s*(w+.6));if(F.lim[K][i]>w+.9&&other(F,p)>.8){const q=at(F,i,s*(w-1.1)),m=at(F,i,s*(w-.2));P.box(p[0],p[1],p[2],.15,7,.15,p[3],POLE,0);P.box(m[0],p[1]+6.95,m[2],.08,.08,1.9,p[3],POLE);G.lamp.box(q[0],p[1]+6.86,q[2],.28,.08,.6,p[3],W1);
        for(let c=-5;c<5;c++)for(let d=-2;d<2;d++){const V=(a,b)=>{const v=Math.max(0,Math.min(F.n-1.01,i+a*.5)),l=s*(w-1.1)+b*2.2;return at(F,v,l,Math.abs(l)>w?.17:.06).slice(0,3)},u0=.5+d/4,v0=.5+c/10;G.pool.quad(V(c,d),V(c,d+1),V(c+1,d+1),V(c+1,d),[u0,v0,u0+.25,v0+.1])}}}
    // the name of the street, where it begins
    if(F.name&&(i===2&&!F.dead[0]||i===F.n-4&&!F.dead[1]&&F.n>14)){const uv=city.txt.get('s'+F.name),s=i===2?1:-1,K=s>0?1:0,p=at(F,i,s*(Math.min(F.lim[K][i],w+1.3)-.2));if(uv&&other(F,p)>.3){P.box(p[0],p[1],p[2],.07,2.95,.07,p[3],STEEL);const a=p[3]+Math.PI/2,ux=Math.cos(a)*.8,uz=Math.sin(a)*.8;for(const f of[1,-1]){const nx=-Math.sin(a)*.05*f,nz=Math.cos(a)*.05*f,q=(e,h)=>[p[0]+ux*e*f+nx,p[1]+h,p[2]+uz*e*f+nz];S.quad(q(-1,2.5),q(1,2.5),q(1,2.82),q(-1,2.82),uv,W1)}}}
    // people and waiting motos
    if(near&&h1(20)<(few?.05:.11)){const s=h1(21)<.5?-1:1,K=s>0?1:0,l=Math.min(F.lim[K][i]-.45,w+.5+h1(22)),p=at(F,i+h1(23),s*l,big?.13:.04);if(l>w-.2&&other(F,p)>.7){const m=tar&&h1(24)>.8,q=h1(m?25:26),a=p[3]+(m?(s>0?-1.1:1.1):h1(27)<.5?Math.PI:0),e={k:m?'m':'p',x:p[0],z:p[2],a,q,f:F.id,j:i,i:0},b=P.i.length,b2=Pc.i.length;m?city.moto(P,Pc,p[0],p[1],p[2],a,q):city.person(P,p[0],p[1],p[2],a,q);e.cuts=[[P,b,P.i.length],[Pc,b2,Pc.i.length]].filter(c=>c[2]>c[1]);folk.push(e)}}}
  const out=[G.road.mesh(world.mRoad,2),G.plain.mesh(level(world.mStreet),2),G.dirt.mesh(level(world.mTrack),2),G.pave.mesh(world.mSide,2),G.soil.mesh(world.mSoil,2),G.lamp.mesh(world.mLamp,0),G.pool.mesh(world.mPool,0)].filter(m=>m);
  if(wires.length){const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(wires,3));const l=new T.LineSegments(q,world.mWire);l.matrixAutoUpdate=false;out.push(l)}
  return{out,folk}}
// the arch over the finish, and a flat chequered line under it
export function finishArch(world,Geo,net,at){const{x,z,tx,tz,hw}=at,o=gate(world,Geo,{...at,y:net.y(x,z),hw:hw-.4},{m:0,laps:1},(X,Z)=>net.y(X,Z)),g=o.g;o.set('finish');
  const F=new Geo(0,1);for(let q=0;q<2;q++)for(let i=0;i<14;i++){const p=(u,v)=>{const X=x+tx*u-tz*v,Z=z+tz*u+tx*v;return[X,net.y(X,Z)+.05,Z]},v0=-hw+hw*2*i/14,v1=v0+hw*2/14,u0=q*.6-.6;F.quad(p(u0,v0),p(u0,v1),p(u0+.6,v1),p(u0+.6,v0),null,(i+q)%2?lin('#17181a'):lin('#dddbd4'),UP)}g.add(F.mesh(world.mPaint,2));return g}
