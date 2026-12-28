// Second roads: real streets that leave the loop and join it again. A second road has its own points, heights and width,
// and its first and last points lie exactly on the main road, so a car can pass from one to the other without a jump.
// Places along it are told in the same numbers as the main road (s), so ranks, laps and the finish line stay the same.
import {clamp,lerp,smooth} from './route.js';
const MOUTH=14; // this many points at both ends belong to the junctions
export function makeForks(r,d){
  r.forks=[];r.nearF=new Uint8Array(r.n);if(!d.forks)return;
  for(const f of d.forks){const n=f.x.length,F={id:r.forks.length+1,a:f.a,b:f.b,hw:f.hw,n,name:f.name,len:f.len,step:f.len/(n-1),jump:f.jump||null,site:f.site||0,surf:f.surf|0};
    F.x=Float32Array.from(f.x,v=>v/100-r.ox);F.z=Float32Array.from(f.z,v=>v/100-r.oz);F.w=i=>clamp(i,0,n-1);
    F.tx=new Float32Array(n);F.tz=new Float32Array(n);F.k=new Float32Array(n);F.y=new Float32Array(n);F.md=new Float32Array(n);
    for(let i=0;i<n;i++){const a=F.w(i-1),b=F.w(i+1),x=F.x[b]-F.x[a],z=F.z[b]-F.z[a],l=Math.hypot(x,z)||1;F.tx[i]=x/l;F.tz[i]=z/l}
    for(let i=0;i<n;i++){const a=F.w(i-1),b=F.w(i+1);F.k[i]=(F.tx[a]*F.tz[b]-F.tz[a]*F.tx[b])/(2*F.step)}
    // heights: the real ground, evened out like a road, and level with the main road at the junctions
    let y=Float64Array.from({length:n},(_,i)=>r.dem(F.x[i],F.z[i]));for(let q=0;q<14;q++)y=y.map((v,i)=>(y[F.w(i-2)]+2*y[F.w(i-1)]+2*v+2*y[F.w(i+1)]+y[F.w(i+2)])/8);
    const pin=(i,m)=>{const Y=r.gy||r.y,g=(Y[r.w(m+1)]-Y[r.w(m-1)])/(2*r.step);return Y[m]+((F.x[i]-r.x[m])*r.tx[m]+(F.z[i]-r.z[m])*r.tz[m])*g},P=[];
    for(let i=0;i<n;i++){const m=r.nearest(F.x[i],F.z[i],3);F.md[i]=m?Math.abs(m.d):99;P.push(m&&(r.gy||i<MOUTH*2||i>n-1-MOUTH*2)?[pin(i,m.i),1-smooth(r.hw+1,r.hw+(r.gy?90:34),m.d)]:null)}
    for(let i=0;i<n;i++)if(P[i])y[i]=lerp(y[i],P[i][0],P[i][1]);
    // no hill steeper than one in six, except where the main road itself fixes the height
    for(let q=0;q<500;q++)for(let i=1;i<n;i++){const m=F.step*.155,e=y[i]-y[i-1];if(Math.abs(e)>m){const c=(Math.abs(e)-m)*Math.sign(e)/2,u=P[i-1]&&P[i-1][1]>.9,v=P[i]&&P[i][1]>.9;if(u&&v)continue;y[i-1]+=u?0:v?2*c:c;y[i]-=v?0:u?2*c:c}}
    F.y=Float32Array.from(y);
    F.cells=new Map();for(let i=0;i<n;i++){const k=r.ck(F.x[i],F.z[i]);let c=F.cells.get(k);c?c.push(i):F.cells.set(k,[i])}
    F.s=j=>F.a+j/(n-1)*(F.b-F.a);F.j=s=>(s-F.a)/(F.b-F.a)*(n-1);
    F.scale=(F.b-F.a)*r.step/F.len; // metres of main road for each metre driven here
    for(let i=F.a;i<=F.a+MOUTH;i++)r.nearF[r.w(i)]=F.id;for(let i=F.b-MOUTH;i<=F.b;i++)r.nearF[r.w(i)]=F.id;
    {const q=Math.min(n-1,Math.round(44/F.step)),m=F.a;F.side=Math.sign((F.z[q]-r.z[m])*r.tx[m]-(F.x[q]-r.x[m])*r.tz[m])||1} // which side it leaves on: 1 right, -1 left
    // nothing may hide the board that shows the way into a shortcut
    F.see=F.jump?Array.from({length:22},(_,i)=>{const m=r.w(F.a-4+i),l=F.side*(r.hw+3.6);return[r.x[m]-r.tz[m]*l,r.z[m]+r.tx[m]*l]}):[];
    r.forks.push(F)}
  // the plain side streets that these roads replace, the houses in their way, and the kerbs across their mouths
  const near=(x,z,q=1)=>nearFork(r,x,z,q);
  for(let c=0;c<r.nch;c++){r.str[c]=r.str[c].flatMap(st=>{const out=[];let p=[];const end=()=>{if(p.length>=4)out.push({...st,p});p=[]};for(let i=0;i+3<st.p.length;i+=2){const L=Math.hypot(st.p[i+2]-st.p[i],st.p[i+3]-st.p[i+1]),m=Math.max(1,Math.ceil(L/8));for(let k=0;k<m;k++){const at=t=>[lerp(st.p[i],st.p[i+2],t),lerp(st.p[i+1],st.p[i+3],t)],A=at(k/m),B=at((k+1)/m),q=near((A[0]+B[0])/2,(A[1]+B[1])/2);if(q&&q.d<q.f.hw+.8){end();continue}if(!p.length)p.push(...A);p.push(...B)}}end();return out});
    r.bld[c]=r.bld[c].filter(b=>!inWay(r,{...b,a:b.a/2,b:b.b/2}))}
  r.mouths=[new Uint8Array(r.n*2),new Uint8Array(r.n*2)]; // every 2 m, left and right
  for(let j=0;j<r.n*2;j++){const i=j>>1,k=r.w(i+1),t=j%2/2,x=lerp(r.x[i],r.x[k],t),z=lerp(r.z[i],r.z[k],t);for(const s of[-1,1]){if(!r.nearF[i]&&!r.nearF[k])continue;const l=s*(r.hw+1.2),q=near(x-r.tz[i]*l,z+r.tx[i]*l);if(q&&q.d<q.f.hw+2.1){r.mouths[s>0?1:0][j]=1;r.open[i*2+(s>0?1:0)]=1}}}}
export function nearFork(r,x,z,q=1){if(r.net)return r.net.lane(x,z);let b=1e9,f=null,bi=0;const cx=Math.floor(x/32),cz=Math.floor(z/32);for(const F of r.forks)for(let i=-q;i<=q;i++)for(let j=-q;j<=q;j++){const c=F.cells.get((cx+i)*65536+cz+j);if(c)for(const k of c){const d=(F.x[k]-x)**2+(F.z[k]-z)**2;if(d<b){b=d;f=F;bi=k}}}
  if(!f)return null;const X=x-f.x[bi],Z=z-f.z[bi],u=X*f.tx[bi]+Z*f.tz[bi],v=-X*f.tz[bi]+Z*f.tx[bi];return{f,i:bi,u,lat:v,d:Math.hypot(Math.max(0,Math.abs(u)-f.step*.6),v)}}
// does a house (middle x z, half sizes a b, turned by r) stand on a second road?
export function inWay(r,b,m=.4){for(const F of r.forks){const c=Math.cos(b.r),s=Math.sin(b.r);for(let i=0;i<F.n;i++){const X=F.x[i]-b.x,Z=F.z[i]-b.z;if(X*X+Z*Z>2500)continue;const u=Math.max(0,Math.abs(X*c+Z*s)-b.a),v=Math.max(0,Math.abs(-X*s+Z*c)-b.b);if(u*u+v*v<(room(F,i)+m)**2)return true}}return false}
// the ramp of a shortcut: it rises to its edge (lip, in metres from the start), then there is a bed of loose sand
export function ramp(F,o){const J=F.jump,u=o.s*F.step-J.lip;o.sand=u>1.5&&u<J.sand?1:0;if(u<=-J.up||u>=2.2)return;if(u<=0){const t=1+u/J.up;o.y+=J.h*t**1.7;o.g+=J.h*1.7*t**.7/J.up}else{const t=1-u/2.2;o.y+=J.h*t*t;o.g-=2*J.h*t/2.2}}
// half the width that has to be free: a building site needs more room, except by the junctions
const room=(F,i)=>F.hw+(F.site&&F.md[i]>24?F.site:0);
// is a tree, a lamp or a person at this place standing on a second road?
export const onFork=(r,x,z,m=1)=>{if(r.onDeck&&r.onDeck(x,z,m))return true;if(!r.forks.length&&!r.net)return false;const q=nearFork(r,x,z);if(q&&q.d<room(q.f,q.i)+m)return true;return r.forks.some(F=>F.jump&&F.see.some(p=>(p[0]-x)**2+(p[1]-z)**2<(m+2.6)**2))};
// the ground next to a second road: h is the height without it, main how far the main road is
export function forkGround(r,x,z,h,main){const q=nearFork(r,x,z);if(!q)return h;const F=q.f,e=F.hw+4,t=smooth(e,e+18,q.d);if(t>=1)return h;const g=(F.y[F.w(q.i+1)]-F.y[F.w(q.i-1)])/(2*F.step),y=F.y[q.i]+q.u*g-.12-.18*(1-smooth(F.hw+1.5,e,q.d)),m=1-smooth(r.hw+1,r.hw+8,main);return lerp(y,h,Math.max(t,m))}
