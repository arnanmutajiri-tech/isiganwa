// Draws the second roads (see forks.js): tarmac, kerbs, pavement, lamps, people, and a sign with both ways before each of them.
import * as T from '../vendor/three.js';
import {lerp,hash} from './route.js';
import {nearFork,onFork,ramp} from './forks.js';
import {jumpSite} from './jump-site.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},UP=[0,1,0],POLE=lin('#bfc3c2'),DRAIN=lin('#8a8172');
// take away what stands on a second road: walls, lamps, parts of houses. low things such as the ground stay
export function sweep(r,g,ox,oy,oz,more=0){const p=g.attributes.position,ix=g.index;if(!p||!ix)return;const a=ix.array,keep=[];let cut=0;for(let i=0;i<a.length;i+=3){const u=a[i],v=a[i+1],w=a[i+2],x=(p.getX(u)+p.getX(v)+p.getX(w))/3+ox,z=(p.getZ(u)+p.getZ(v)+p.getZ(w))/3+oz,q=nearFork(r,x,z);
    if(q&&q.d<q.f.hw+(r.net?0:.5)+(q.i<9||q.i>q.f.n-10?more:0)){const y0=r.net?r.net.y(x,z):q.f.y[q.i],h=(p.getY(u)+p.getY(v)+p.getY(w))/3+oy-y0,top=Math.max(p.getY(u),p.getY(v),p.getY(w))+oy-y0;if(top>(more?.19:.32)&&h<13){cut=1;continue}}keep.push(u,v,w)}
  if(cut){g.setIndex(keep);g.userData.cut=1}}
// small square stones laid by hand, as on many streets of Kigali
function stone(world){if(world.mStone)return world.mStone;const N=256,c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');x.fillStyle='#4a4036';x.fillRect(0,0,N,N);const R=10,s=N/R;for(let j=0;j<R;j++)for(let i=0;i<=R;i++){const h=hash(i%R+j*31,71),X=(i-(j%2)*.5)*s+1.3,Y=j*s+1.3,v=112+h*52;x.fillStyle=`rgb(${v+10|0},${v|0},${v-14|0})`;x.beginPath();x.roundRect(X+hash(i%R,j+5)*1.4,Y+hash(i%R,j+9)*1.4,s-3.4,s-3.4,4.5);x.fill();x.fillStyle='rgba(255,246,225,.13)';x.fillRect(X+3,Y+2.5,s-9,2.6);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(X+3,Y+s-6,s-9,2.4)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;const m=world.mStone=world.mSide.clone();m.map=t;m.onBeforeCompile=world.mSide.onBeforeCompile;m.customProgramCacheKey=world.mSide.customProgramCacheKey;return m}
// cuts away the part of a surface where f is below 0, in a clean line
function trim(G,f){const D=[],P=k=>[G.p[k*3],G.p[k*3+1],G.p[k*3+2]],at=k=>D[k]??(D[k]=f(P(k))),I=G.i;G.i=[];for(let t=0;t<I.length;t+=3){const T3=[I[t],I[t+1],I[t+2]],o=[];for(let k=0;k<3;k++){const a=T3[k],b=T3[(k+1)%3],u=at(a),v=at(b);if(u>=0)o.push(a);if(u>=0!==v>=0){const A=P(a),B=P(b);let lo=0,hi=1;for(let q=0;q<7;q++){const m=(lo+hi)/2;f(A.map((x,c)=>lerp(x,B[c],m)))>=0===u>=0?lo=m:hi=m}const p=A.map((x,c)=>lerp(x,B[c],lo)),n=G.v(...p,0,1,0,lerp(G.u[a*2],G.u[b*2],lo),lerp(G.u[a*2+1],G.u[b*2+1],lo));D[n]=0;o.push(n)}}for(let k=2;k<o.length;k++)G.i.push(o[0],o[k-1],o[k])}}
export function forkRoads(world,Geo){const r=world.r,glow=[],folk=world.forkFolk=[];const add=m=>{if(m){m.userData.soft=1;m.updateMatrix();m.matrixAutoUpdate=false;world.root.add(m)}},few=world.q.trees<.9;
  for(const F of r.forks){const road=new Geo(1,0),kerb=new Geo(0,1),side=new Geo(1,0),P=new Geo(0,1),lamp=new Geo(0,0),pool=new Geo(1,0),pics=new Geo(1,1),tree=new Geo(1,1),N=(F.n-1)*2,o={},KB=world.kerb;
    // height of the surface at a point beside the middle of the second road: at the junctions it is the main road
    const at=(v,l)=>{const i=Math.min(F.n-2,Math.floor(v)),t=v-i,tx=lerp(F.tx[i],F.tx[i+1],t),tz=lerp(F.tz[i],F.tz[i+1],t),x=lerp(F.x[i],F.x[i+1],t)-tz*l,z=lerp(F.z[i],F.z[i+1],t)+tx*l;o.f=F.id;o.j=i;r.on(x,z,0,o);if(F.jump){const q={s:v,y:0,g:0};ramp(F,q);o.y-=q.y}return[x,o.y,z,Math.atan2(tz,tx)]};
    const mo={},main=(x,z)=>{const m=r.nearest(x,z,2);return m?(r.fit(r,x,z,m.i,mo),Math.abs(mo.lat)):99},soft=F.surf===2,uv=F.surf===1?2.1:soft?5:6,lat=soft?[-F.hw-.9,-F.hw*.5,0,F.hw*.5,F.hw+.9]:[-F.hw-.1,-F.hw*.5,0,F.hw*.5,F.hw+.1];let prev=null;
    // the road grows a little wider where it meets the main road
    const wide=v=>{const p=at(v,0),m=main(p[0],p[2]);return(soft?3.2:2)*Math.max(0,1-Math.max(0,m-r.hw)/9)**2};
    for(let j=0;j<=N;j++){const v=j/2,fl=wide(v),row=lat.map(l=>at(v,l*(1+fl/F.hw))),md=main(row[2][0],row[2][2]);if(md<r.hw-1.6){prev=null;continue}const e=row.map((p,k)=>road.v(p[0],p[1]+(soft&&(k===0||k===4)?-.1:.02),p[2],0,1,0,lat[k]/uv,v*F.step/uv));if(prev)for(let k=0;k<4;k++)road.i.push(prev[k],prev[k+1],e[k],prev[k+1],e[k+1],e[k]);prev=e}
    // stones and red earth end where the tar of the main road begins
    if(F.surf)trim(road,p=>main(p[0],p[2])-r.hw-.28);
    if(F.jump)jumpSite(world,Geo,F,add,glow);
    else if(!soft)for(const s of[-1,1])for(let j=0;j<N;j++){const v=j/2,w=v+.5,e0=wide(v),e1=wide(w),a=at(v,s*(F.hw+1+e0)),b=at(w,s*(F.hw+1+e1));if(main(a[0],a[2])<r.hw+1.9||main(b[0],b[2])<r.hw+1.9)continue;const strip=(G,l0,l1,h0,h1,c,uv)=>{const p=[at(v,s*(l0+e0)),at(v,s*(l1+e0)),at(w,s*(l1+e1)),at(w,s*(l0+e1))].map((q,k)=>[q[0],q[1]+(k===1||k===2?h1:h0),q[2]]),u=[0,v*F.step/1.6,(l1-l0)/1.6,w*F.step/1.6];s>0?G.quad(p[0],p[1],p[2],p[3],u,c):G.quad(p[1],p[0],p[3],p[2],[u[2],u[1],u[0],u[3]],c)};
        const c=KB[j%2];if(F.surf===1){strip(kerb,F.hw,F.hw+.3,.03,.03,DRAIN);continue}strip(kerb,F.hw,F.hw+.03,0,.13,c);strip(kerb,F.hw+.03,F.hw+.22,.13,.13,c);strip(side,F.hw+.22,F.hw+1.55,.125,.125);strip(side,F.hw+1.55,F.hw+1.6,.125,-.7)}
    // lamps on one side, then the other
    if(!F.jump&&!F.surf)for(let i=5;i<F.n-5;i+=9){const s=(i/9|0)%2?1:-1,p=at(i,s*(F.hw+1.05));if(main(p[0],p[2])<r.hw+5)continue;const q=at(i,s*(F.hw-1)),m=at(i,s*(F.hw+.1));for(let k=0;k<4;k++)P.box(p[0],p[1]+k*1.75,p[2],.17-.025*k,1.75,.17-.025*k,p[3],POLE,0);P.box(m[0],p[1]+6.95,m[2],.08,.08,2.1,p[3],POLE);lamp.box(q[0],p[1]+6.86,q[2],.28,.08,.6,p[3],[1,1,1]);
      for(let k=-6;k<6;k++)for(let m2=-2;m2<2;m2++){const L=t=>s*(F.hw-1)+t*2.2,V=(d,l)=>{const g=at(Math.max(0,Math.min(F.n-1.01,i+d*.5)),l);return[g[0],g[1]+(Math.abs(l)>F.hw?.17:.05),g[2]]},u0=.5+m2/4,v0=.5+k/12;pool.quad(V(k,L(m2)),V(k,L(m2+1)),V(k+1,L(m2+1)),V(k+1,L(m2)),[u0,v0,u0+.25,v0+.0833])}}
    // people walking, and motos waiting at the side
    if(world.city&&!F.jump)for(let i=7;i<F.n-7;i+=few?9:4){const k=i+F.id*300,s=hash(k,1)<.5?-1:1,t=hash(k,2),p=at(i+t,s*(F.hw+.6+t*.7));if(hash(k,3)<.35||main(p[0],p[2])<r.hw+4)continue;const q=hash(k,t<.84?5:6),a=p[3]+(t<.84?(hash(k,4)<.5?Math.PI:0):(s>0?-1.1:1.1)),e={k:t<.84?'p':'m',x:p[0],z:p[2],a,q,f:F.id,j:i,i:0,home:()=>true},b=P.i.length,b2=pics.i.length;t<.84?world.city.person(P,p[0],p[1]+.13,p[2],a,q):world.city.moto(P,pics,p[0],p[1]+.13,p[2],a,q);e.cuts=[[P,b,P.i.length],[pics,b2,pics.i.length]].filter(c=>c[2]>c[1]);folk.push(e)}
    // trees behind the pavement, where there is room between the houses
    for(let i=6;i<F.n-6;i+=few?6:3)for(const s of[-1,1]){const k=i*2+(s>0?1:0)+F.id*700,p=at(i+hash(k,1),s*(F.hw+3+hash(k,2)*2));if(hash(k,3)<.42||main(p[0],p[2])<r.hw+5||!world.city||!world.city.free(p[0],p[2],1.1)||onFork(r,p[0],p[2],1.8))continue;const q=hash(k,4);world.plant(tree,q<.4?'avocado':q<.62?'cypress':q<.8?'banana':'grass',p[0],r.ground(p[0],p[2])-.05,p[2],q<.8?.55+.3*hash(k,5):1.1,k)}
    add(road.mesh(F.jump||F.surf===2?world.mTrack:F.surf===1?stone(world):world.mRoad,2));add(kerb.mesh(world.mKerb,2));add(side.mesh(world.mSide,2));add(P.mesh(world.mProp,3));add(lamp.mesh(world.mLamp,0));add(pool.mesh(world.mPool,0));add(tree.mesh(world.mTree,1));if(world.city)add(pics.mesh(world.city.mPic,3))}
  for(const e of folk)e.cuts=e.cuts.map(([G,a,b])=>[G.geo,a,b]);return glow}
