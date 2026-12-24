// Nyamirambo: the Pelé stadium with its long curved stand, and the big mosque across the road. Outlines and heights are real,
// colours and details are our own guess until we have photos.
import * as T from '../vendor/three.js';
import {hash} from './route.js';
import {kit,front,glass,lit,FRONTS} from './convention.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},WALL=lin('#ddd8ca'),CON=lin('#a9a59b'),STEP=lin('#8f8b82'),BLUE=lin('#2f86bd'),YEL=lin('#e3b92c'),GRN=lin('#3c8b4d'),WHITE=lin('#eceeee'),IRON=lin('#5b6166'),G1=lin('#2f7a34'),G2=lin('#38893c'),TRK=lin('#a5523a'),STONE=lin('#b9ad98'),MG=lin('#2e8157'),ROOF=lin('#c9d2d6'),W1=[1,1,1];
const HALL=[16,8,()=>front(1024,512,(x,n)=>{x.fillStyle='#ece8dc';x.fillRect(0,0,1024,512);for(let i=0;i<5;i++){const X=i*204.8,c=X+102;for(const[q,g]of[[62,'#2e8157'],[50,'#ffffff']]){x.fillStyle=g;x.beginPath();x.moveTo(c-q,450);x.lineTo(c-q,190);x.quadraticCurveTo(c-q,120,c,84+(62-q));x.quadraticCurveTo(c+q,120,c+q,190);x.lineTo(c+q,450);x.fill()}
  for(const[p,d]of[[x,0],[n,1]]){p.save();p.beginPath();p.moveTo(c-42,446);p.lineTo(c-42,196);p.quadraticCurveTo(c-42,130,c,102);p.quadraticCurveTo(c+42,130,c+42,196);p.lineTo(c+42,446);p.clip();if(d){if(hash(i,8)>.3){p.fillStyle='#b98a3c';p.fillRect(c-42,90,84,360)}}else glass(p,c-42,90,84,360,i+8000,190);p.fillStyle=d?'#000':'#2e8157';for(let j=1;j<4;j++)p.fillRect(c-42+j*21-2,90,4,360);for(let j=0;j<5;j++)p.fillRect(c-42,190+j*52,84,4);p.restore()}}
  x.fillStyle='#2e8157';x.fillRect(0,20,1024,18);x.fillRect(0,478,1024,34)})];
export const nyamiramboBlocks=D=>(D.block||[]).some(b=>b[0]==='Stadium west');
export function nyamirambo(world,Geo,{words}){const K=kit(world,Geo,words),{r,D,F,dx,dz,low,plain,walls,roof,crown,sign,add}=K;if(!nyamiramboBlocks(D))return[];FRONTS.mosque=HALL;
  const[cx,cz,ux,uz,hl,hw,y]=D.flat[0],C=[cx+dx,cz+dz],at=(a,b,h)=>[C[0]+ux*a-uz*b,h,C[1]+uz*a+ux*b];
  const face=(g,a,b,d,e,col,n)=>{const s=(b[1]-a[1])*(d[2]-a[2])-(b[2]-a[2])*(d[1]-a[1]),t=(b[2]-a[2])*(d[0]-a[0])-(b[0]-a[0])*(d[2]-a[2]),w=(b[0]-a[0])*(d[1]-a[1])-(b[1]-a[1])*(d[0]-a[0]);s*n[0]+t*n[1]+w*n[2]>=0?g.quad(a,b,d,e,null,col):g.quad(b,a,e,d,null,col)},up=[0,1,0];
  // ---- the pitch in mown stripes, white lines, a red strip round it
  const P=new Geo(0,1),flat=(a0,a1,b0,b1,h,c)=>face(P,at(a0,b0,h),at(a1,b0,h),at(a1,b1,h),at(a0,b1,h),c,up);flat(-61,61,-42,42,y+.1,TRK);for(let i=0;i<14;i++)flat(-55.5+i*7.93,-55.5+(i+1)*7.93,-36,36,y+.16,i%2?G1:G2);
  const L=(a0,b0,a1,b1)=>flat(Math.min(a0,a1)-.09,Math.max(a0,a1)+.09,Math.min(b0,b1)-.09,Math.max(b0,b1)+.09,y+.21,WHITE);for(const s of[1,-1]){L(-52.5,34*s,52.5,34*s);L(52.5*s,-34,52.5*s,34);L(36*s,-20.15,36*s,20.15);L(52.5*s,20.15,36*s,20.15);L(52.5*s,-20.15,36*s,-20.15);L(47*s,-9.15,47*s,9.15);L(52.5*s,9.15,47*s,9.15);L(52.5*s,-9.15,47*s,-9.15);
    for(const b of[-3.66,3.66]){const p=at(52.5*s,b,y);F.box(p[0],y,p[2],.14,2.44,.14,0,WHITE)}const p=at(52.5*s,0,y);F.box(p[0],y+2.44,p[2],.14,.14,7.4,Math.atan2(uz,ux),WHITE)}L(0,-34,0,34);
  for(let i=0;i<40;i++){const a=i/40*6.28319,b=(i+1)/40*6.28319,q=(t,R)=>at(Math.cos(t)*R,Math.sin(t)*R,y+.21);face(P,q(a,9.05),q(b,9.05),q(b,9.25),q(a,9.25),WHITE,up)}
  // ---- a stand: steps between the inner and the outer edge of the real outline, seen from the middle of the pitch
  const stand=(poly,h,first=1.3)=>{const hit=a=>{const c=Math.cos(a),s=Math.sin(a),R=[];poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],ax=p[0]-C[0],az=p[1]-C[1],ex=q[0]-p[0],ez=q[1]-p[1],d=c*ez-s*ex;if(Math.abs(d)<1e-6)return;const t=(ax*ez-az*ex)/d,v=(ax*s-az*c)/d;if(t>0&&v>=0&&v<1)R.push(t)});return R.length>1?[Math.min(...R),Math.max(...R)]:null};
    const S=[];const N=200;for(let i=0;i<N*2;i++){const a=i/N*6.28319,e=hit(a);S.push(e&&e[1]-e[0]>3.5?[a,e[0],e[1]]:null)}let s0=S.findIndex((e,i)=>!e&&S[i+1])+1,run=[];while(S[s0]&&run.length<N)run.push(S[s0++]);
    const T0=Math.max(5,Math.round(h/.75)),pt=(e,k,v)=>{const R=e[1]+(e[2]-e[1])*k;return[C[0]+Math.cos(e[0])*R,v,C[1]+Math.sin(e[0])*R]},hy=k=>y+first+(h-first)*k/T0;
    for(let i=0;i+1<run.length;i++){const e=run[i],f=run[i+1],m=e[0]+.01,inn=[-Math.cos(m),0,-Math.sin(m)],o=[Math.cos(m),0,Math.sin(m)],aisle=i%9===4,sec=Math.floor(i/9)%3,seat=[BLUE,YEL,GRN][sec];
      face(F,pt(e,0,y-3),pt(f,0,y-3),pt(f,0,hy(0)),pt(e,0,hy(0)),WALL,inn);
      for(let k=0;k<T0;k++){const a=k/T0,b=(k+1)/T0,h0=hy(k),h1=hy(k+1);face(F,pt(e,a,h0),pt(f,a,h0),pt(f,b,h0),pt(e,b,h0),CON,up);if(k<T0-1)face(F,pt(e,b,h0),pt(f,b,h0),pt(f,b,h1),pt(e,b,h1),aisle?STEP:seat.map(v=>v*(.85+.3*hash(i,k))),inn)}
      face(F,pt(e,1,y-9),pt(f,1,y-9),pt(f,1,y+h+1.2),pt(e,1,y+h+1.2),WALL,o);face(F,pt(e,1,hy(T0-1)),pt(f,1,hy(T0-1)),pt(f,1,y+h+1.2),pt(e,1,y+h+1.2),WALL,inn);const q=1.004;face(F,pt(e,q,y+h-.5),pt(f,q,y+h-.5),pt(f,q,y+h+.5),pt(e,q,y+h+.5),[BLUE,YEL,GRN][Math.floor(i/3)%3],o);
      if(i%4===0){const p=pt(e,1.02,0);F.box(p[0],y-9,p[2],.7,h+10,.7,-e[0],CON)}}
    for(const[e,s]of[[run[0],1],[run[run.length-1],-1]]){const n=[Math.sin(e[0])*s,0,-Math.cos(e[0])*s];for(let k=0;k<T0;k++)face(F,pt(e,k/T0,y-9),pt(e,(k+1)/T0,y-9),pt(e,(k+1)/T0,hy(k)),pt(e,k/T0,hy(k)),WALL,n)}
    return{run,pt}};
  for(const[name,h,,poly]of D.block){const p=poly.map(([a,b])=>[a+dx,b+dz]);
    if(name==='Stadium west'){const{run,pt}=stand(p,8.2),n=run.length,a=Math.round(n*.3),b=Math.round(n*.68),top=y+8.2;
      // the roof over the middle of the long stand
      for(let i=a;i<b;i++){const e=run[i],f=run[i+1],m=e[0]+.01,q=(s,k,v)=>pt(s,k,top+v);face(F,q(e,.12,6.4),q(f,.12,6.4),q(f,1.08,4.6),q(e,1.08,4.6),ROOF,up);face(F,q(e,.12,6.15),q(f,.12,6.15),q(f,1.08,4.35),q(e,1.08,4.35),IRON,[0,-1,0]);face(F,q(e,.12,5.7),q(f,.12,5.7),q(f,.12,6.42),q(e,.12,6.42),BLUE,[-Math.cos(m),0,-Math.sin(m)]);face(F,q(e,1.08,4),q(f,1.08,4),q(f,1.08,4.62),q(e,1.08,4.62),BLUE,[Math.cos(m),0,Math.sin(m)]);
        if((i-a)%5===0){const c=q(e,.96,0);F.box(c[0],top-1,c[2],.35,6,.35,-e[0],WHITE)}}
      // the name on the outside, where the road passes
      const N=[run[Math.round(n*.03)],run[Math.round(n*.97)]].map(e=>pt(e,1.02,0)).sort((u,v)=>v[2]-u[2])[0],e=run.reduce((m,q)=>{const c=pt(q,1.02,0),d=Math.hypot(c[0]-N[0],c[2]-N[2]);return d>19&&(!m||d<m[1])?[c,d]:m},null)[0],mid=[(N[0]+e[0])/2-C[0],(N[2]+e[2])/2-C[1]],l=Math.hypot(e[0]-N[0],e[2]-N[2]),nx=-(e[2]-N[2])/l,nz=(e[0]-N[0])/l,w=nx*mid[0]+nz*mid[1]>0?[N,e]:[e,N],o=nx*mid[0]+nz*mid[1]>0?1:-1;{const g=F,A=w[0],B=w[1],q=(p,h)=>[p[0]+nx*o*.8,h,p[2]+nz*o*.8];face(g,q(A,y+9.1),q(B,y+9.1),q(B,y+12.4),q(A,y+12.4),BLUE,[nx*o,0,nz*o]);face(g,q(A,y+9.1),q(B,y+9.1),q(B,y+12.4),q(A,y+12.4),IRON,[-nx*o,0,-nz*o]);for(const t of[A,B])F.box(t[0]+nx*o*.6,y,t[2]+nz*o*.6,.35,12.4,.35,0,IRON)};sign('KIGALI PELÉ STADIUM',[w[0][0]+nx*o,w[0][2]+nz*o],[w[1][0]+nx*o,w[1][2]+nz*o],y+9.5,2.6,'#ffffff')}
    else if(name==='Stadium east')stand(p,8.5);
    else if(name==='Mosque'){const[a,b]=low(p),Y=a+(b-a)*.6+.2;plain(p,a-3,Y,STONE);walls(p,Y,Y+8,'mosque');roof(p,Y+8,CON);crown(p,Y+8,1.1,WHITE);
      const c=p.reduce((t,q)=>[t[0]+q[0]/p.length,t[1]+q[1]/p.length],[0,0]),dome=(x,h,z,R,col)=>{const N=20,M=8,S=(i,k)=>{const t=i/N*6.28319,e=k/M*Math.PI/2;return[x+Math.cos(t)*Math.cos(e)*R,h+Math.sin(e)*R*1.08,z+Math.sin(t)*Math.cos(e)*R]};for(let i=0;i<N;i++)for(let k=0;k<M;k++){const m=S(i+.5,k+.5);face(F,S(i,k),S(i+1,k),S(i+1,k+1),S(i,k+1),col,[m[0]-x,m[1]-h+.1,m[2]-z])}F.box(x,h+R*1.05,z,.16,1.8,.16,0,YEL)};
      F.box(c[0],Y+8,c[1],15,2.2,15,.3,WHITE);dome(c[0],Y+10.2,c[1],6.4,MG);
      const near=[...p].map(q=>{const m=r.nearest(q[0],q[1],25);return[m?m.d:99,q]}).sort((u,v)=>u[0]-v[0]),A=near[0][1],B=near.map(e=>e[1]).find(q=>Math.hypot(q[0]-A[0],q[1]-A[1])>14)||near[1][1];
      for(const q of[A,B]){const x=q[0]+(c[0]-q[0])*.03,z=q[1]+(c[1]-q[1])*.03;F.box(x,a-2,z,3.4,Y+15-a,3.4,.3,WHITE);F.box(x,Y+13,z,4.6,.6,4.6,.3,MG);F.box(x,Y+13.6,z,2.5,7,2.5,.3,WHITE);F.box(x,Y+20.6,z,3.4,.5,3.4,.3,MG);F.box(x,Y+21.1,z,1.7,2.6,1.7,.3,WHITE);dome(x,Y+23.7,z,1.35,MG)}}}
  // ---- four lamp masts
  const lamp=new Geo(0,0);for(const a of[-1,1])for(const b of[-1,1]){const p=at(a*66,b*(b<0?56:50),0),g=r.ground(p[0],p[2]);F.box(p[0],g-1,p[2],.9,27,.9,.25,IRON);const n=Math.atan2(C[1]-p[2],C[0]-p[0])+Math.PI/2;for(let k=0;k<3;k++){F.box(p[0],g+24+k*1.3,p[2],6,1,.4,n,IRON);const q=[p[0]+(C[0]-p[0])/80*.35,p[2]+(C[1]-p[2])/80*.35];for(let j=-2;j<=2;j++)lamp.box(q[0]+Math.cos(n)*j*1.15,g+24.1+k*1.3,q[1]+Math.sin(n)*j*1.15,.8,.8,.2,n,W1)}}
  add(P.mesh(world.mPaint,2));add(lamp.mesh(world.mLamp,0));return K.done()}
