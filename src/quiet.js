// Walls round the places that a race stays away from (see QUIET in rough.js): an ordinary wall that can be seen and that stands firm.
import {shutAt,quiet,beside} from './rough.js';
import {hash} from './route.js';
export function quietWalls(world,Geo){const r=world.r;if(!r.gap&&!r.net||!r.quiet||!(r.quiet.length||r.shutBox))return;const G=new Geo(0,1),lin=world.lin,C=['#d9cbb0','#d2c2a4'].map(lin),FOOT=lin('#8a6a52'),CAP=lin('#b9ab93'),H=2.5;
  const seg=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L>9||L<.3)return;const ya=r.ground(...a),yb=r.ground(...b),t=Math.atan2(b[1]-a[1],b[0]-a[0]),x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,lo=Math.min(ya,yb)-.6,hi=(ya+yb)/2;G.box(x,lo,z,L+.12,hi+H-lo,.24,t,C[hash(x|0,z|0)*2|0]);G.box(x,lo,z,L+.14,hi+.55-lo,.3,t,FOOT);G.box(x,hi+H,z,L+.16,.12,.36,t,CAP)};
  // beside the road
  for(const s of[0,1]){const m=(s?1:-1)*(r.hw+2.5),at=i=>{i=r.w(i);return[r.x[i]-r.tz[i]*m,r.z[i]+r.tx[i]*m]};for(let i=0;i<(r.loop?r.n:r.n-1);i++)if(shutAt(r,i,s)&&!r.net&&!(r.nearF&&r.nearF[i]))seg(at(i),at(i+1))}
  // and over the open ground
  const far=(x,z)=>beside(r,x,z)+r.hw,ok=(x,z,m)=>{const d=far(x,z);return d>r.hw+2.4&&d<(r.net?125:335)&&quiet(r,x,z)<=m};
  const line=(pts)=>{for(let i=0;i+1<pts.length;i++)if(ok(...pts[i],.6)&&ok(...pts[i+1],.6))seg(pts[i],pts[i+1])};
  for(const[x,z,m]of r.quiet){if(!r.net&&far(x,z)>m+340)continue;const n=Math.ceil(m*6.283/5);line(Array.from({length:n+1},(_,k)=>[x+Math.cos(k/n*6.2832)*m,z+Math.sin(k/n*6.2832)*m]))}
  const B=r.shutBox;if(B){const c=[[B[0],B[1]],[B[2],B[1]],[B[2],B[3]],[B[0],B[3]],[B[0],B[1]]];for(let k=0;k<4;k++){const[a,b]=[c[k],c[k+1]],L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(L/5);line(Array.from({length:n+1},(_,i)=>[a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]))}}
  const m=G.mesh(world.mProp,3);if(m){m.userData.firm=1;m.updateMatrix();world.root.add(m)}}
