// The shopping and office centre at the top of Nyarutarama, from photos: brick and cream walls under one big tiled roof with dark
// triangular windows, two long skylights like half barrels, and a cream shell over the entrance. No logos.
import * as T from '../vendor/three.js';
import {hash} from './route.js';
import {front,glass,lit,FRONTS} from './convention.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},CREAM=lin('#e6dcc3'),SHELL=lin('#e9cf7c'),DARK=lin('#2c2623'),FRAME=lin('#4a3429'),BROWN=lin('#5a463d'),STONE=lin('#b9ad98'),SKY=lin('#b7bab0'),RIB=lin('#8d8f88'),IRON=lin('#1d1e20');
const panes=(x,n,X,Y,w,h,k,c,r)=>{x.fillStyle='#4a3026';x.fillRect(X-5,Y-5,w+10,h+10);glass(x,X,Y,w,h,k,205);x.fillStyle='rgba(38,26,20,.62)';x.fillRect(X,Y,w,h);lit(n,X,Y,w,h,k);x.fillStyle='#4a3026';for(let i=1;i<c;i++)x.fillRect(X+w*i/c-2,Y,4,h);for(let i=1;i<r;i++)x.fillRect(X,Y+h*i/r-2,w,4)};
const BRICK=[16,9.6,()=>front(1024,614,(x,n)=>{x.fillStyle='#a4583c';x.fillRect(0,0,1024,614);for(let r=0;r<102;r++)for(let i=0;i<40;i++){const v=hash(i+r*41,12);x.fillStyle=`hsl(${15+v*8} ${42+v*14}% ${40+hash(i,r)*14}%)`;x.fillRect(i*26+(r%2)*13-13,r*6,24,5)}
  x.fillStyle='#e6dcc3';x.fillRect(0,196,1024,26);x.fillRect(0,398,1024,24);
  for(let b=0;b<2;b++){const X=b*512;panes(x,n,X+70,30,372,142,7300+b,6,2);x.fillStyle='#d9d3c2';x.fillRect(X+40,150,432,8);panes(x,n,X+92,248,328,124,7310+b,5,3);panes(x,n,X+92,452,328,132,7320+b,5,3);x.fillStyle='#e6dcc3';x.fillRect(X+4,0,22,614)}})];
function tiles(){const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d');for(let r=0;r<16;r++)for(let i=-1;i<16;i++){const v=hash(i,r+5),X=i*32+(r%2)*16,Y=r*32;x.fillStyle=`hsl(${17+v*7} ${50+v*12}% ${38+v*13}%)`;x.fillRect(X,Y,32,32);x.fillStyle='rgba(30,10,5,.45)';x.fillRect(X,Y+27,32,5);x.fillRect(X,Y,2,32);x.fillStyle='rgba(255,210,170,.13)';x.fillRect(X+4,Y+3,12,22)}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return new T.MeshStandardMaterial({map:t,vertexColors:true,roughness:.85})}
export function mtnCentre(K,world,Geo,p,name){FRONTS.brick=BRICK;const{r,dx,dz,F,low,plain,walls,inset,sign,add}=K,R=new Geo(1,1),L=new Geo(0,0),W=[1,1,1];
  // local places: u along the road, v towards it
  const c=[-61+dx,-395+dz],u=[.379,.925],v=[-.925,.379],at=(a,b,y)=>[c[0]+u[0]*a+v[0]*b,y,c[1]+u[1]*a+v[1]*b],loc=q=>[(q[0]-c[0])*u[0]+(q[1]-c[1])*u[1],(q[0]-c[0])*v[0]+(q[1]-c[1])*v[1]],turn=Math.atan2(u[1],u[0]);
  const[g0,g1]=low(p),y=g0+(g1-g0)*.6+.2,H=9.6,top=y+H+8.6,wide=21;
  // a face with its front on the side of n
  const face=(g,a,b,d,e,col,n,uv)=>{const s=(b[1]-a[1])*(e[2]-a[2])-(b[2]-a[2])*(e[1]-a[1]),t=(b[2]-a[2])*(e[0]-a[0])-(b[0]-a[0])*(e[2]-a[2]),w=(b[0]-a[0])*(e[1]-a[1])-(b[1]-a[1])*(e[0]-a[0]);if(s*n[0]+t*n[1]+w*n[2]>=0)g.quad(a,b,d,e,uv,col);else g.quad(b,a,e,d,uv&&[uv[2],uv[1],uv[0],uv[3]],col)};
  const both=(g,a,b,d,e,c1,c2)=>{g.quad(a,b,d,e,null,c1);g.quad(b,a,e,d,null,c2||c1)};
  plain(p,g0-3,y,STONE);walls(p,y,y+H,'brick');
  // ---- the roof: from the eaves up to one long ridge
  let hull=[...p].sort((a,b)=>a[0]-b[0]||a[1]-b[1]);{const half=q=>{const o=[];for(const e of q){while(o.length>1&&(o[o.length-1][0]-o[o.length-2][0])*(e[1]-o[o.length-2][1])-(o[o.length-1][1]-o[o.length-2][1])*(e[0]-o[o.length-2][0])<=0)o.pop();o.push(e)}o.pop();return o};hull=[...half(hull),...half([...hull].reverse())]}
  const eave=inset(hull,-1.6),ey=y+H-.5,clampU=a=>Math.max(-25,Math.min(24,a));eave.forEach((a,i)=>{const b=eave[(i+1)%eave.length],la=loc(a),lb=loc(b),A=[a[0],ey,a[1]],B=[b[0],ey,b[1]],C=at(clampU(lb[0]),0,top),D=at(clampU(la[0]),0,top),l=Math.hypot(b[0]-a[0],b[1]-a[1]),h=Math.hypot(wide,8.6);if(l<.1)return;
    const mx=(a[0]+b[0])/2-c[0],mz=(a[1]+b[1])/2-c[1];face(R,A,B,C,D,W,[mx*.02,1,mz*.02],[0,0,l/4,h/4]);both(F,[a[0],ey-.45,a[1]],[b[0],ey-.45,b[1]],B,A,FRAME)});
  // small tiled roofs over the ground floor
  const out=inset(p,-1.7);p.forEach((a,i)=>{const j=(i+1)%p.length,b=p[j],e=out[i],f=out[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<3)return;const m=[(e[0]+f[0]-a[0]-b[0])/2,1.5,(e[1]+f[1]-a[1]-b[1])/2];face(R,[e[0],y+3.1,e[1]],[f[0],y+3.1,f[1]],[b[0],y+4.2,b[1]],[a[0],y+4.2,a[1]],W,m,[0,0,l/4,.5])});
  // dark triangular windows in the slope towards the road
  const slope=b=>top-(top-ey)*b/wide;for(const a of[-19,-8,3,14]){const b=14.5,h=2.9,y0=slope(b)+.05,back=b-h*wide/(top-ey),P=at(a-4,b,y0),Q=at(a+4,b,y0),A=at(a,b,y0+h),B=at(a,back,y0+h);face(F,P,Q,A,A,DARK,[v[0],0,v[1]]);const o=.5,A2=at(a,b+o,y0+h+.2),P2=at(a-4.6,b+o,y0-.1),Q2=at(a+4.6,b+o,y0-.1),B2=at(a,back,y0+h+.2);
    const PB=at(a-4.6,b-1,slope(b-1)),QB=at(a+4.6,b-1,slope(b-1));face(R,P2,A2,B2,PB,W,[-u[0],1,-u[1]],[0,0,1.2,1.4]);face(R,Q2,A2,B2,QB,W,[u[0],1,u[1]],[0,0,1.2,1.4]);both(F,P2,A2,at(a,b+o,y0+h-.12),at(a-4.2,b+o,y0-.1),FRAME);both(F,Q2,A2,at(a,b+o,y0+h-.12),at(a+4.2,b+o,y0-.1),FRAME)}
  // ---- the skylights: half barrels of clouded glass with ribs. (a0,b0) to (a1,b1), radius q, on a cream base
  const barrel=(a0,b0,a1,b1,q,yb)=>{const A=at(a0,b0,0),B=at(a1,b1,0),l=Math.hypot(B[0]-A[0],B[2]-A[2]),d=[(B[0]-A[0])/l,(B[2]-A[2])/l],s=[-d[1],d[0]],n=12,m=Math.round(l/1.6),pt=(t,k,e=0)=>{const z=k/n*Math.PI,w=Math.cos(z)*(q+e);return[A[0]+d[0]*t+s[0]*w,yb+Math.sin(z)*(q+e),A[2]+d[1]*t+s[1]*w]};
    for(let k=0;k<n;k++){const o=pt(0,k+.5),nn=[o[0]-A[0],o[1]-yb,o[2]-A[2]];face(F,pt(0,k),pt(l,k),pt(l,k+1),pt(0,k+1),SKY,nn);for(let i=0;i<=m;i++){const t=i/m*(l-.16);face(F,pt(t,k,.07),pt(t+.16,k,.07),pt(t+.16,k+1,.07),pt(t,k+1,.07),RIB,nn)}
      for(const[t,g]of[[0,-1],[l,1]]){const e=[d[0]*g,0,d[1]*g],M=[A[0]+d[0]*t,yb,A[2]+d[1]*t];face(F,pt(t,k),pt(t,k+1),M,M,BROWN,e)}}
    for(const[t,g]of[[-.06,-1],[l+.06,1]])for(let j=-3;j<=3;j++){const w=j*q/3.6,h=Math.sqrt(q*q-w*w),X=A[0]+d[0]*t+s[0]*w,Z=A[2]+d[1]*t+s[1]*w;F.box(X,yb,Z,.12,h,.12,0,RIB);const hy=(j+3)*q/7;if(hy>0){const e=Math.sqrt(q*q-hy*hy);both(F,[A[0]+d[0]*t-s[0]*e,yb+hy,A[2]+d[1]*t-s[1]*e],[A[0]+d[0]*t+s[0]*e,yb+hy,A[2]+d[1]*t+s[1]*e],[A[0]+d[0]*t+s[0]*e,yb+hy+.12,A[2]+d[1]*t+s[1]*e],[A[0]+d[0]*t-s[0]*e,yb+hy+.12,A[2]+d[1]*t-s[1]*e],RIB)}}
    const mid=[(A[0]+B[0])/2,(A[2]+B[2])/2];F.box(mid[0],yb-4.2,mid[1],l,4.2,q*2,Math.atan2(d[1],d[0]),CREAM)};
  barrel(-20,0,6,0,3.8,top-.9);barrel(21,-6,21,13.5,3.8,top-2.6);
  // ---- the way in: cream posts in front of the balconies, the shell, two small roofs with brown glass domes
  const P=p.map(loc),near=q=>{let m=0;P.forEach((e,i)=>{const f=P[(i+1)%P.length];if((e[0]-q)*(f[0]-q)<=0&&e[0]!==f[0])m=Math.max(m,e[1]+(f[1]-e[1])*(q-e[0])/(f[0]-e[0]))});return m},fv=q=>Math.max(...hull.map(loc).filter(e=>Math.abs(e[0]-q)<30).map(e=>e[1])),V=fv(-4)+.4,box=(a,b,y0,w,h,d,col)=>{const e=at(a,b,0);F.box(e[0],y0,e[2],w,h,d,turn,col)},gy=(a,b)=>{const e=at(a,b,0);return r.ground(e[0],e[2])};
  for(let a=-22;a<=16;a+=5.4)if(Math.abs(a+4)>6){const b=near(a)+1.9,g=gy(a,b);box(a,b,g-1,.6,y+H-g+.4,.6,CREAM);box(a,b-1.5,y+H-1.1,.6,.6,3.4,CREAM)}
  const sy=gy(-4,V+7)-.1,N=18,ring=(t,o=0)=>Array.from({length:N+1},(_,k)=>{const z=k/N*Math.PI,s=7.2*(1-.34*t*t)+o;return at(-4-Math.cos(z)*s,V+7-6.4*t,sy+Math.sin(z)*s*1.12)});
  for(let j=0;j<5;j++){const A=ring(j/5),B=ring((j+1)/5),A2=ring(j/5,.35),B2=ring((j+1)/5,.35);for(let k=0;k<N;k++){const m=at(-4,V+4,sy+2),i=[m[0]-A[k][0],m[1]-A[k][1],m[2]-A[k][2]];face(F,A[k],A[k+1],B[k+1],B[k],SHELL,i);face(F,A2[k],A2[k+1],B2[k+1],B2[k],CREAM,i.map(e=>-e));if(!j)face(F,A[k],A[k+1],A2[k+1],A2[k],CREAM,[v[0],0,v[1]])}}
  {const B=ring(1),m=at(-4,V+.6,sy);for(let k=0;k<N;k++)face(F,B[k],B[k+1],m,m,SHELL,[v[0],0,v[1]]);for(const a of[-6.2,-4,-1.8]){box(a,V+.75,sy,1.9,2.7,.1,DARK)}
    // the name on the back of the shell, read from the road
    const s0=at(-7,V+.8,0),s1=at(-1,V+.8,0),q=[[s0[0],s0[2]],[s1[0],s1[2]]],nx=-(q[1][1]-q[0][1]),nz=q[1][0]-q[0][0];nx*v[0]+nz*v[1]>0?sign('MTN CENTRE',q[0],q[1],sy+3.4,1.05,'#5b4a26'):sign('MTN CENTRE',q[1],q[0],sy+3.4,1.05,'#5b4a26')}
  for(const a of[-16,8]){const b=V+6,g=gy(a,b);for(const[i,j]of[[-3,-2],[3,-2],[-3,2],[3,2]])box(a+i,b+j,g-.5,.42,3.9,.42,CREAM);box(a,b,g+3.3,8,.75,5.6,CREAM);const o=at(a,b,g+4.05),S=(i,k)=>{const z=i/12*6.28319,e=k/4*Math.PI/2;return[o[0]+Math.cos(z)*Math.cos(e)*2.1,o[1]+Math.sin(e)*1.9,o[2]+Math.sin(z)*Math.cos(e)*2.1]};for(let i=0;i<12;i++)for(let k=0;k<4;k++){const m=S(i+.5,k+.5);face(F,S(i,k),S(i+1,k),S(i+1,k+1),S(i,k+1),(i+k)%2?BROWN:lin('#6e574b'),[m[0]-o[0],m[1]-o[1]+.1,m[2]-o[2]])}}
  // ---- the fence along the pavement: cream posts with round lamps, black rails between them
  const nr=r.nearest(c[0],c[1],40);if(nr){let last=null;for(let k=-9;k<=9;k++){const i=r.w(nr.i+k),j=r.w(nr.i+k+1),tx=r.x[j]-r.x[i],tz=r.z[j]-r.z[i],l=Math.hypot(tx,tz),s=(c[0]-r.x[i])*-tz+(c[1]-r.z[i])*tx>0?1:-1,o=r.hw+6.2,x=r.x[i]-tz/l*o*s,z=r.z[i]+tx/l*o*s,h=r.ground(x,z),q=loc([x,z]);
    F.box(x,h-.4,z,.62,2.5,.62,turn,CREAM);F.box(x,h+2.1,z,.8,.16,.8,turn,CREAM);L.box(x,h+2.26,z,.42,.42,.42,turn+.78,W);if(last&&Math.abs(q[0]+4)>5)for(const e of[.35,1.75])both(F,[last[0],last[1]+e,last[2]],[x,h+e,z],[x,h+e+.09,z],[last[0],last[1]+e+.09,last[2]],IRON);if(last&&Math.abs(q[0]+4)>5)for(let m=1;m<14;m++){const t=m/14;F.box(last[0]+(x-last[0])*t,last[1]+(h-last[1])*t+.2,last[2]+(z-last[2])*t,.05,1.8,.05,turn,IRON)}last=[x,h,z]}}
  add(R.mesh(tiles(),3));add(L.mesh(world.mLamp,0))}
