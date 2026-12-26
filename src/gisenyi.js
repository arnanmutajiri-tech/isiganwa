// Gisenyi after a friend's clips of December 2026: the white boat on its painted base among lawns and palms, the avenue between two rows of
// casuarinas with clipped hedges and white posts, the long orange office with its fins. Streets and outlines follow the map; where the boat
// and the office stand to the metre is our guess. The words of a bank on the base are left out.
import {hash} from './route.js';
import {front,glass,lit,FRONTS} from './convention.js';
import {roadside,lin,WHITE,GREY,STEEL,CREAM,DARK,STONE,HEDGE} from './roadside.js';
import {isGisenyi} from './where.js';
const ORANGE=lin('#d9571f'),BLUE=lin('#1d3f7a'),PALE=lin('#e9ebe8'),BRONZE=lin('#6b3f26'),ROCK=['#5b4640','#6b544a','#4b3d3a'].map(lin),FENCE=lin('#3f6f97'),SOIL=lin('#5d4638'),SLATE=lin('#7f8d9b'),BRICK=lin('#7f3f2c');
const KINDS={
  // two floors behind tall orange fins, a grey roof edge; and a block with high strips of dark blue glass
  fins:[24,8,()=>front(1024,341,(x,n)=>{x.fillStyle='#c97a2e';x.fillRect(0,0,1024,341);for(let f=0;f<2;f++)for(let i=0;i<16;i++){const X=i*64,Y=22+f*160,k=f*16+i+18100;x.fillStyle='#4d3420';x.fillRect(X+10,Y,54,132);glass(x,X+16,Y+34,42,78,k,205);lit(n,X+16,Y+36,42,74,k)}for(let i=0;i<17;i++){x.fillStyle='#e8a052';x.fillRect(i*64-3,14,13,327);x.fillStyle='rgba(70,30,8,.4)';x.fillRect(i*64+10,14,5,327)}x.fillStyle='#dd8d3d';x.fillRect(0,166,1024,16);x.fillStyle='#8593a2';x.fillRect(0,0,1024,16)})],
  strips:[16,10,()=>front(1024,640,(x,n)=>{x.fillStyle='#dda259';x.fillRect(0,0,1024,640);for(let i=0;i<4;i++){const X=i*256+46;x.fillStyle='#e9c08a';x.fillRect(X-12,40,186,560);for(let k=0;k<2;k++)for(let j=0;j<6;j++){const q=i*20+k*7+j+18300;x.fillStyle='#1c2f55';x.fillRect(X+k*86,52+j*90,76,84);glass(x,X+k*86+3,55+j*90,70,78,q,218);x.fillStyle='rgba(18,32,74,.5)';x.fillRect(X+k*86+3,55+j*90,70,78);lit(n,X+k*86+3,57+j*90,70,74,q)}}x.fillStyle='#b9793a';x.fillRect(0,600,1024,40)})]};
export function gisenyi(world,Geo,{words}){const r=world.r;if(!world.city||!isGisenyi(r))return[];Object.assign(FRONTS,KINDS);
  const{F,dx,dz,sign,few,take,pt,ang,gy,clear,lot,plant,hedge,done}=roadside(world,Geo,words),open=(i,s)=>[-1,0,1].some(k=>r.open[r.w(i+k)*2+(s>0?1:0)]);
  // ---- the avenue: a hedge, white posts with a blue fence between them, and high dark trees close together
  for(const s of[-1,1])for(let i=588;i<692;i++){const l=s*(r.hw+3.9);for(const d of[9,15]){const p=pt(i,s*(r.hw+d));take(p[0]-dx,p[1]-dz,5)}if(open(i,s))continue;
    hedge(i,i+1,l,.55);const p=pt(i,s*(r.hw+8.4)),q=pt(i+.5,s*(r.hw+8.4)),y=gy(i,s*(r.hw+8.4)),a=ang(i);if(i%2===0){F.box(p[0],y-.3,p[1],.42,2.15,.42,a,PALE);F.box(p[0],y+1.85,p[1],.56,.14,.56,a,WHITE)}if(i%2===1)F.box(p[0],y-.3,p[1],.1,1.9,.1,a,FENCE);for(const h of[.35,.95,1.45])F.box(q[0],y+h,q[1],4,.07,.07,a,FENCE);
    for(let k=0;k<(few?1:2);k++){const t=i+k*.5,n=i*2+k;if(hash(n,s+91)<.82)plant(hash(n,s+92)<.6?'gum':'cypress',t,s*(r.hw+5.7+hash(n,s+93)*1.6),.88+.35*hash(n,s+94),n,.66)}}
  // ---- the orange office behind a hedge and brick posts, and the block beside it
  lot(676,-(r.hw+27),52,14,8,'fins',{floors:2,edge:lin('#e8a052'),top:SLATE,m:8});lot(661.5,-(r.hw+25),17,14,10,'strips',{edge:CREAM,top:DARK,m:8});
  // ---- the boat: a round basin in the lawn, a base in orange, blue and yellow, a white hull with two people on it
  {const I=275,L=-(r.hw+16),[x,z]=pt(I,L),y=Math.max(r.ground(x,z),gy(I,L+9)-.2)+.45,a0=ang(I)+.5,P=(q,t,h)=>[x+Math.cos(t)*q,y+h,z+Math.sin(t)*q];clear(x,z,13);take(x-dx,z-dz,25);
    const ring=(q0,q1,y0,y1,c,n=40)=>{for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,up=q0!==q1;const Q=[P(q0,b,y0),P(q0,a,y0),P(q1,a,y1),P(q1,b,y1)];F.quad(...Q,null,c,up?[0,1,0]:undefined)}};
    ring(8.6,8.6,-1.6,.28,STONE);ring(8.6,8.1,.28,.28,PALE);ring(8.1,3.2,.1,.1,SOIL);
    for(const[q,h0,h1,c]of[[3.4,.1,1.45,PALE],[3.43,1,1.45,lin('#e5b322')],[3.3,1.45,1.62,ORANGE],[2.7,1.62,2,BLUE],[2.75,2,2.16,ORANGE]]){ring(q,q,h0,h1,c);ring(q,.02,h1,h1,c)}
    for(let k=0;k<4;k++){const t=a0+.785+k*1.571;F.box(x+Math.cos(t)*3.5,y,z+Math.sin(t)*3.5,1,1.9,.75,t+1.571,WHITE);F.box(x+Math.cos(t)*3.5,y+1.9,z+Math.sin(t)*3.5,1.1,.14,.85,t+1.571,ORANGE)}
    const c=Math.cos(a0),s=Math.sin(a0),H=(u,v,h)=>[x+u*c-v*s,y+h,z+u*s+v*c],N=14,W=t=>1.15*Math.sqrt(Math.max(0,1-Math.max(0,t)**2.4)),T=t=>3.9+1.3*Math.max(0,t)**2,B=t=>2.05+.9*Math.max(0,t-.45)**1.5;
    for(let i=0;i<N;i++){const t=i/N*2-1,q=(i+1)/N*2-1;for(const v of[-1,1]){const A=[H(t*3.7,v*W(t)*.45,B(t)),H(q*3.7,v*W(q)*.45,B(q)),H(q*3.7,v*W(q),T(q)),H(t*3.7,v*W(t),T(t))],lo=[A[0],A[1],H(q*3.7,v*W(q)*.62,B(q)+.45),H(t*3.7,v*W(t)*.62,B(t)+.45)];const f=q=>v>0?q:[q[1],q[0],q[3],q[2]];F.quad(...f(A),null,WHITE);F.quad(...f(lo).map(p=>[p[0]+(p[0]-x)*.012,p[1],p[2]+(p[2]-z)*.012]),null,BLUE)}F.quad(H(t*3.7,W(t),T(t)-.25),H(q*3.7,W(q),T(q)-.25),H(q*3.7,-W(q),T(q)-.25),H(t*3.7,-W(t),T(t)-.25),null,GREY,[0,1,0])}
    F.quad(H(-3.7,-1.15,3.9),H(-3.7,1.15,3.9),H(-3.7,.5,2.05),H(-3.7,-.5,2.05),null,WHITE);F.quad(H(-3.7,1.15,3.9),H(-3.7,-1.15,3.9),H(-3.7,-.5,2.05),H(-3.7,.5,2.05),null,WHITE);
    for(const[u,v]of[[-.5,.3],[.55,-.25]]){const p=H(u,v,0);F.box(p[0],y+3.9,p[2],.42,.95,.34,a0,BRONZE);F.box(p[0],y+4.85,p[2],.56,.72,.36,a0,BRONZE);F.box(p[0],y+5.62,p[2],.25,.3,.25,a0,BRONZE);const e=H(u+.38,v,0);F.box(e[0],y+5.1,e[2],.14,1.05,.14,a0,BRONZE)}
    // the name of the district on the side that looks at the road
    {const t=ang(I)+Math.PI/2,m=[x+Math.cos(t)*3.5,z+Math.sin(t)*3.5],e=u=>[m[0]+Math.cos(t)*.02-Math.sin(t)*u,m[1]+Math.sin(t)*.02+Math.cos(t)*u],A=e(2.1),E=e(-2.1);F.box(m[0],y,m[1],4.6,1,.4,t+1.571,PALE);F.box(m[0],y+1,m[1],4.6,.5,.4,t+1.571,lin('#e5b322'));sign('AKARERE KA RUBAVU',A,E,y+1.05,.4,'#1c1c1c')}
    // palms and dark volcanic stones along the lawn
    for(const[i,l,h]of[[264,12,1],[279.6,10,.92],[272,27,.8],[279,25,.75],[267,14,.7]])plant('palm',i,-(r.hw+l),h,i,1,1);
    for(let k=0;k<(few?16:40);k++){const i=268+k*.33,l=-(r.hw+4.4+hash(k,95)*1.1);if(open(i|0,-1))continue;const p=pt(i,l);F.box(p[0],gy(i,l)-.15,p[1],.4+.5*hash(k,96),.3+.3*hash(k,97),.4+.3*hash(k,98),k,ROCK[k%3])}}
  // ---- by the lake hotel: cream posts before a dark high hedge
  for(let i=208;i<232;i++){if(open(i,1))continue;const l=r.hw+4.3,p=pt(i,l),y=gy(i,l);hedge(i,i+1,l+.7,1.5);F.box(p[0],y-.3,p[1],.5,2.3,.5,ang(i),CREAM);F.box(p[0],y+2,p[1],.64,.14,.64,ang(i),WHITE)}
  for(let i=236;i<268;i+=few?5:2.8){const k=i*3|0;plant(hash(k,99)<.5?'gum':'avocado',i,r.hw+8+hash(k,100)*6,.8+.4*hash(k,101),k,.8)}
  return done()}
