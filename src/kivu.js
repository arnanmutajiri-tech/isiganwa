// The lake road south of Gisenyi, from three clips of a friend (December 2026): a steel rail on the side of Lake Kivu, banks of ivy and red
// earth under high trees on the side of the hill, straw roofs and palms at the beach hotels. Road, shore and house outlines follow the map;
// where a bank begins and ends is our guess.
import {hash} from './route.js';
import {front,FRONTS} from './convention.js';
import {roadside,lin,STEEL} from './roadside.js';
import {isKivu} from './where.js';
const RED=lin('#c0261f'),STRAW=['#8d7a55','#9b8760','#7e6c4a'].map(lin),WOOD=lin('#5a4632');
const leafy=(x,Y,H,k0)=>{for(let i=0;i<1500;i++){const y=hash(i,k0)*H,q=3+hash(i,k0+1)*6;x.fillStyle=`hsl(${84+hash(i,k0+2)*26} ${38+hash(i,k0+3)*18}% ${15+hash(i,k0+4)*20+(1-y/H)*7}%)`;x.beginPath();x.ellipse(hash(i,k0+5)*256,Y+y,q,q*.6,hash(i,k0+6)*3,0,7);x.fill()}};
const KINDS={
  ivy:[4,4,()=>front(256,256,x=>{x.fillStyle='#1f3412';x.fillRect(0,0,256,256);leafy(x,0,256,31)}),1],
  earth:[4,4,()=>front(256,256,x=>{x.fillStyle='#96623c';x.fillRect(0,0,256,256);for(let i=0;i<420;i++){x.fillStyle=`hsla(${18+hash(i,51)*14} ${38+hash(i,52)*20}% ${24+hash(i,53)*28}% / .55)`;x.fillRect(hash(i,54)*256,hash(i,55)*256,3+hash(i,56)*16,8+hash(i,57)*34)}leafy(x,-20,86,61)}),1]};
export function kivu(world,Geo,{words}){const r=world.r;if(!world.city||!isKivu(r))return[];Object.assign(FRONTS,KINDS);
  const{F,wallQuad,few,pt,ang,gy,clear,plant,done}=roadside(world,Geo,words),lake=r.real.shore[1].map(([x,z])=>[x+(r.dx||0),z+(r.dz||0)]);
  const wet=(x,z)=>{let c=false;for(let i=0,j=lake.length-1;i<lake.length;j=i++){const a=lake[i],b=lake[j];if(a[1]>z!==b[1]>z&&x<(b[0]-a[0])*(z-a[1])/(b[1]-a[1])+a[0])c=!c}return c};
  // the lake road itself runs from step 1980 over the start to step 1095; the rest is the town road on the other side of the hill
  const shore=i=>i<=1095||i>=1980,near=new Int8Array(r.n);for(let i=0;i<r.n;i+=4)if(shore(i))for(const s of[-1,1])if([14,28,44,62,80].some(d=>{const p=pt(i,s*(r.hw+d));return wet(p[0],p[1])}))for(let k=0;k<4;k++)near[r.w(i+k)]=s;
  const open=(i,s)=>[-1,0,1].some(k=>r.open[r.w(i+k)*2+(s>0?1:0)]),free=(i,l,m)=>{const p=pt(i,l);return world.city.free(p[0],p[1],m)};
  // ---- the rail: a post every four metres, two rounded bars, a red reflector
  for(let i=0;i<r.n;i++){const s=near[i];if(!s||near[r.w(i+1)]!==s||open(i,s))continue;const l=s*(r.hw+2.3),a=pt(i,l),b=pt(i+1,l),m=pt(i+.5,l),y=gy(i,l),Y=gy(i+1,l),an=ang(i+.5),o=[-Math.sin(an)*s,Math.cos(an)*s];
    F.box(a[0]+o[0]*.12,y-.3,a[1]+o[1]*.12,.12,1.02,.16,ang(i),STEEL);for(const[h,t,w]of[[.42,.16,1],[.58,.05,.6],[.63,.16,1]])for(const e of[1,-1]){const c=STEEL.map(v=>v*w),P=(p,q,v)=>[p[0]-o[0]*.05*e,q+v,p[1]-o[1]*.05*e],Q=[P(a,y,h),P(b,Y,h),P(b,Y,h+t),P(a,y,h+t)];F.quad(...(e*s>0?Q:[Q[1],Q[0],Q[3],Q[2]]),null,c)}
    if(i%3===0)F.box(a[0]-o[0]*.1,y+.5,a[1]-o[1]*.1,.05,.12,.1,ang(i),RED)}
  // ---- the hill side: long banks, first ivy, sometimes bare red earth, with trees on top
  for(let i=0;i<r.n;i++){if(!shore(i)||i>=2030&&i<=2290||i<130)continue;const s=near[i]?-near[i]:0;if(!s)continue;const part=i/46|0,bank=hash(part,s+7)<.62,ok=j=>!open(j,s)&&free(j,s*(r.hw+8),7);
    if(bank&&ok(i)&&ok(i+1)){const H=j=>{const u=(j/46)%1;return(2.2+2.6*hash(part,9)+.7*Math.sin(j*.45)+.3*Math.sin(j*1.3))*Math.min(1,u*7,(1-u)*7)+.1},kind=hash(part,8)<.72?'ivy':'earth',l0=j=>s*(r.hw+3.7+.35*Math.sin(j*1.7)),l1=j=>s*(r.hw+5.2+.5*Math.sin(j*1.1)),P=(j,l,h)=>{const p=pt(j,l);return[p[0],gy(j,l)+h,p[1]]},an=ang(i+.5),n=[-Math.sin(an)*-s,.35,Math.cos(an)*-s];
      const Q=[P(i,l0(i),-.4),P(i+1,l0(i+1),-.4),P(i+1,l1(i+1),H(i+1)),P(i,l1(i),H(i))];wallQuad(kind,s<0?[Q[1],Q[0],Q[3],Q[2]]:Q,n);
      const L=j=>s*(r.hw+8),W=j=>s*(r.hw+13),top=(a,b,h,k)=>{const B=[P(i,a(i),h(i)),P(i+1,a(i+1),h(i+1)),P(i+1,b(i+1),k(i+1)),P(i,b(i),k(i))];wallQuad('ivy',s<0?[B[1],B[0],B[3],B[2]]:B,[0,1,0]);};top(l1,L,H,j=>H(j)*.8);top(L,W,j=>H(j)*.8,()=>-.1);const c=pt(i,s*(r.hw+8));clear(c[0],c[1],5)}
    for(let k=0;k<(few?1:2);k++){const q=i*2+k;if(hash(q,71)>.62||!ok(i))continue;const h=hash(q,72);plant(h<.42?'gum':h<.82?'avocado':h<.92?'banana':'cypress',i+k*.5,s*(r.hw+(bank?7:5.4)+hash(q,73)*11),.72+.55*hash(q,74),q,.78)}}
  // bushes and single wide trees between the rail and the water
  for(let i=130;i<1090;i+=few?5:2){const s=near[i];if(!s||hash(i,81)>.5)continue;const l=s*(r.hw+4.6+hash(i,82)*4),p=pt(i,l);if(wet(p[0],p[1]))continue;plant(hash(i,83)<.1?'avocado':'grass',i,l,hash(i,83)<.1?.7:.7+.5*hash(i,84),i,1.05)}
  // ---- the beach hotels: two great straw roofs on posts, palms along the road
  for(const[i,l,R,h]of[[92,-27,8.5,7.5],[98,-31,6.5,6]]){const s=near[i]||-1,[x,z]=pt(i,Math.abs(l)*s);if(wet(x,z))continue;clear(x,z,R+3);const y=r.ground(x,z),n=20;for(let k=0;k<n;k++){const a=k/n*6.28319,b=(k+1)/n*6.28319,A=(t,q,v)=>[x+Math.cos(t)*q,y+v,z+Math.sin(t)*q],c=STRAW[k%3];F.quad(A(b,R,2.2),A(a,R,2.2),A(a,R*.55,h*.72),A(b,R*.55,h*.72),null,c);F.quad(A(b,R*.55,h*.72),A(a,R*.55,h*.72),A(a,.05,h),A(b,.05,h),null,c);F.quad(A(a,R,2.2),A(b,R,2.2),A(b,.1,3.4),A(a,.1,3.4),null,WOOD);if(k%2===0){const p=A(a,R-.7,-.3);F.box(p[0],p[1],p[2],.2,2.9,.2,a,WOOD)}}}
  for(let i=40;i<130;i+=few?5:3)for(const s of[-1,1])if(!open(i,s)&&hash(i,s+91)<.7)plant('palm',i,s*(r.hw+4.6+hash(i,s+92)*1.5),.6+.4*hash(i,s+93),i,1);
  return done()}
