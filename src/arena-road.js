// The road in front of BK Arena, from Arnan's own photos of 26 December 2026: the "Ticket 2" booth, the light brown fence on its
// stone wall, the white guard hut by the gate, the tall poles with spotlights, and the striped island where the way to the arena begins.
import * as T from '../vendor/three.js';
import {relief} from './look.js';
import {lerp,hash} from './route.js';
const col=new T.Color(),lin=h=>{col.set(h);return[col.r,col.g,col.b]};
const FENCE=lin('#a3977f'),BEIGE=lin('#c4ae90'),ROOF=lin('#d8c9ae'),SHADE=lin('#8a7860'),HUT=lin('#c9ccca'),HUT2=lin('#b0b4b2'),DARK=lin('#1b2024'),POLE=lin('#a9aeb0'),WHITE=lin('#dcdbd6'),TAR=lin('#55554f');
// where these things stand: numbers along the road (one is 4 m), and the side of the road
const FROM=766.4,TO=773.2,MOUTH=[748.6,752.6];
// roads that pass here
export const passesArena=r=>!!r.real&&!!(r.real.land||[]).some(l=>l[0]==='BK Arena')&&r.n===966;
// the stretch that this file dresses, so that nothing else is put there. s is the side of the road
export const atArena=(r,i,s)=>passesArena(r)&&s<0&&(i=r.w(i))&&(i>=747&&i<=754||i>=764&&i<=775);
// the road behind the arena towards Kimironko
export const behindArena=(r,i)=>passesArena(r)&&(i=r.w(i))>=560&&i<=742;
// a steel fence between two points on the ground: posts, two rails and upright bars
export function fence(G,a,b,h,c=FENCE,gap=.2,post=.1){const L=Math.hypot(b[0]-a[0],b[2]-a[2]),an=Math.atan2(b[2]-a[2],b[0]-a[0]),at=t=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)],n=Math.max(2,Math.round(L/gap));
  G.box(...a,post,h+.12,post,an,c);for(const q of[.14,h-.14]){const s=.045,A=[a[0],a[1]+q,a[2]],B=[b[0],b[1]+q,b[2]],nx=-Math.sin(an)*s,nz=Math.cos(an)*s;for(const f of[1,-1]){const P=[A[0]+nx*f,A[1],A[2]+nz*f],Q=[B[0]+nx*f,B[1],B[2]+nz*f],up=v=>[v[0],v[1]+.07,v[2]];f>0?G.quad(P,Q,up(Q),up(P),null,c):G.quad(Q,P,up(P),up(Q),null,c)}}
  for(let i=1;i<n;i++){const p=at(i/n);G.box(p[0],p[1]+.08,p[2],.035,h-.1,.035,an,c,0)}}
// a wall of rough yellow, red and grey stones, as under the fence
let stones=null;const stoneTex=()=>{if(stones)return stones;const W=1024,H=128,e=document.createElement('canvas');e.width=W;e.height=H;const x=e.getContext('2d'),C=[[30,34,52],[22,38,44],[36,26,62],[16,30,38],[38,14,54],[28,18,46]];x.fillStyle='#6f6353';x.fillRect(0,0,W,H);
  for(let r=0,Y=3;r<3;r++){const h=[44,40,34][r];for(let X=-hash(r,3)*30,k=0;X<W+30;k++){const w=26+hash(k,r+40)*36,[hu,sa,li]=C[hash(k,r+41)*6|0],v=hash(k,r+42);for(const o of[0,W,-W]){x.fillStyle=`hsl(${hu+v*6} ${sa}% ${li+6+v*16}%)`;x.beginPath();const p=j=>(hash(k*8+j,r+43)-.5)*7;x.moveTo(X+o+3+p(0),Y+4+p(1));x.lineTo(X+o+w*.5,Y+p(2));x.lineTo(X+o+w-4+p(3),Y+5+p(4));x.lineTo(X+o+w-3,Y+h*.6+p(5));x.lineTo(X+o+w-7+p(6),Y+h-4);x.lineTo(X+o+w*.4,Y+h-1+p(7));x.lineTo(X+o+4,Y+h-6);x.closePath();x.fill();x.fillStyle='rgba(255,240,215,.12)';x.fillRect(X+o+7,Y+6,w*.5,3)}X+=w}Y+=h-1}
  stones=new T.CanvasTexture(e);stones.colorSpace=T.SRGBColorSpace;stones.wrapS=T.RepeatWrapping;stones.anisotropy=8;return stones};
export function arenaRoad(world,Geo,{words}){const r=world.r;if(!passesArena(r))return;const hw=r.hw,G=new Geo(0,1),P=new Geo(0,1),S=new Geo(1,1),L=new Geo(0,0);
  // a point beside the road: i along it, l metres to the arena's side, h above the pavement
  const at=(i,l,h=0)=>{const a=Math.floor(i),t=i-a,j=r.w(a),k=r.w(a+1),q=(A,B)=>lerp(A[j],A[k],t);return[q(r.x,r.x)+q(r.tz,r.tz)*l,q(r.y,r.y)+h,q(r.z,r.z)-q(r.tx,r.tx)*l]},turn=i=>{const a=at(i-.4,0),b=at(i+.4,0);return Math.atan2(b[2]-a[2],b[0]-a[0])};
  const add=o=>{if(o){o.updateMatrix();world.root.add(o)}},low=(i,l)=>{const p=at(i,l);return Math.min(p[1]+.1,r.ground(p[0],p[2]))};
  // the stone wall and its fence
  const l0=hw+2.75,st=.6,N=Math.round((TO-FROM)/st);let d=0;for(let k=0;k<N;k++){const i=lerp(FROM,TO,k/N),j=lerp(FROM,TO,(k+1)/N),h=.78,A=at(i,l0),B=at(j,l0),C=at(i,l0+.42),D=at(j,l0+.42),y=(p,v)=>[p[0],p[1]+v,p[2]],n=Math.hypot(B[0]-A[0],B[2]-A[2]);
    S.quad(y(B,-.3),y(A,-.3),y(A,h),y(B,h),[(d+n)/7,0,d/7,1],[1,1,1]);S.quad(y(C,-1.5),y(D,-1.5),y(D,h),y(C,h),[d/7,0,(d+n)/7,1],[.8,.8,.8]);G.quad(y(B,h),y(A,h),y(C,h),y(D,h),null,BEIGE,[0,1,0]);d+=n;
    fence(G,at(i,l0+.2,h),at(j,l0+.2,h),1.95)}
  const wall=relief(new T.MeshStandardMaterial({map:stoneTex(),vertexColors:true,roughness:.9}));add(S.mesh(wall,3));
  // the ticket booth: a plain light brown block, a flat roof that reaches out over the window
  const box=(i,l,w,h,dp,c,up=0,G1=G)=>{const p=at(i,l,up);G1.box(...p,w,h,dp,turn(i),c)};
  {const i=FROM-1.35,l=l0+2.1;box(i,l,8.4,4.3,3.9,BEIGE,-1);box(i,l-.35,9.3,.42,5.1,ROOF,3.3);box(i,l-.35,9,.06,4.8,SHADE,3.24);box(i-.15,l-1.99,4.4,1.15,.08,DARK,1.15);for(let k=0;k<=4;k++)box(i-.15+(k-2)*.268,l-2.04,.07,1.15,.06,BEIGE,1.15);box(i-.15,l-2.15,4.9,.1,.5,ROOF,1.02);box(i+.9,l-1.99,.95,2.1,.08,SHADE,.05);
    const g=new Geo(1,0),a=at(i-.62,l-2.0,2.5),b=at(i+.3,l-2.0,2.5);g.quad(a,b,[b[0],b[1]+.62,b[2]],[a[0],a[1]+.62,a[2]],[0,0,1,1]);const m=new T.MeshStandardMaterial({map:words('TICKET 2','#f3efe6'),transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.35,roughness:.5});m.emissiveMap=m.map;add(g.mesh(m,0))}
  // the white hut of the guard, with its ribbed sides, and the gate beside it
  {const i=TO+.42,l=l0+1.35;box(i,l,2.5,2.75,2.5,HUT,-.1);box(i,l,2.7,.12,2.7,WHITE,2.65);for(let k=0;k<11;k++)box(i+(k-5)*.056,l-1.27,.1,2.5,.05,k%2?HUT:HUT2,0);box(i+.42,l,.06,1.1,1.2,DARK,1.2);
    const a=at(TO+.95,l0+.2,.05),b=at(TO+2.1,l0+.2,.05);fence(G,a,b,2.6,FENCE,.24);G.box(...a,.3,2.95,.3,turn(TO+.95),BEIGE);G.box(...b,.3,2.95,.3,turn(TO+2.1),BEIGE)}
  // two tall poles with spotlights, behind the fence
  for(const[i,l]of[[FROM+1.2,l0+5],[FROM+4.6,l0+4]]){const y=low(i,l),p=at(i,l),a=turn(i);G.box(p[0],y-.3,p[2],.2,10.8,.2,a,POLE,0);for(let k=0;k<4;k++){const s=k%2?.34:-.34;G.box(p[0]+Math.cos(a)*s,y+8.3+k*.62,p[2]+Math.sin(a)*s,.42,.42,.42,a+.5+k,DARK)}G.box(p[0],y+8.2,p[2],.09,2.5,.09,a,DARK)}
  // the way to the arena: tarmac over the pavement, with a striped island in it
  const apr=(i,l)=>{const p=at(i,l);return l<hw?p[1]+.02:l<hw+2.3?p[1]+.17:Math.max(p[1]+.1-Math.max(0,l-hw-2.3)*.2,r.ground(p[0],p[2])+.09)},Q=(i,l,o=0)=>{const p=at(i,l);return[p[0],apr(i,l)+o,p[2]]},M=8,Ls=[hw-.45,hw+.15,hw+2.3,hw+4.5,hw+7,hw+10,hw+13];
  for(let k=0;k<M;k++)for(let m=0;m+1<Ls.length;m++){const f=l=>Math.max(0,l-hw)*.035,a=l=>lerp(MOUTH[0]-f(l)*.4,MOUTH[1]+f(l),k/M),b=l=>lerp(MOUTH[0]-f(l)*.4,MOUTH[1]+f(l),(k+1)/M),A=Q(a(Ls[m]),Ls[m]),B=Q(b(Ls[m]),Ls[m]),C=Q(b(Ls[m+1]),Ls[m+1]),D=Q(a(Ls[m+1]),Ls[m+1]);P.quad(A,B,C,D,null,TAR.map(v=>v*(.94+.1*hash(k,m))),[0,1,0])}
  // stripes: they lean, and the island gets narrower towards the arena
  const mid=(MOUTH[0]+MOUTH[1])/2+.1,wide=t=>lerp(1.05,.22,t),line=(i,l,j,m,w)=>{const A=Q(i,l,.03),B=Q(j,m,.03),x=B[0]-A[0],z=B[2]-A[2],n=Math.hypot(x,z)||1,u=-z/n*w/2,v=x/n*w/2;P.quad([A[0]+u,A[1],A[2]+v],[B[0]+u,B[1],B[2]+v],[B[0]-u,B[1],B[2]-v],[A[0]-u,A[1],A[2]-v],null,WHITE,[0,1,0])};
  const a0=hw+.5,a1=hw+11.5,K=11,le=t=>lerp(a0,a1,t);for(let k=0;k<K;k++){const t=k/K,u=Math.min(1,t+.1);for(let q=0;q<4;q++){const f=v=>lerp(-1,1,v),x=v=>mid+f(v)*wide(lerp(t,u,v)),y=v=>le(lerp(t,u,v));line(x(q/4),y(q/4),x((q+1)/4),y((q+1)/4),.34)}for(const s of[-1,1])line(mid+s*wide(t),le(t),mid+s*wide(t+1/K),le(t+1/K),.2)}
  add(G.mesh(world.mProp,3));const o=P.mesh(world.mPaint,2);add(o)}
