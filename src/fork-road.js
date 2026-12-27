// Draws the second roads (see forks.js): tarmac, kerbs, pavement, lamps, people, and a sign with both ways before each of them.
import * as T from '../vendor/three.js';
import {lerp,hash} from './route.js';
import {nearFork,onFork,ramp} from './forks.js';
import {jumpSite} from './jump-site.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},UP=[0,1,0],POLE=lin('#bfc3c2'),GREY=lin('#7f8587');
// take away what stands on a second road: walls, lamps, parts of houses. low things such as the ground stay
export function sweep(r,g,ox,oy,oz,more=0){const p=g.attributes.position,ix=g.index;if(!p||!ix)return;const a=ix.array,keep=[];let cut=0;for(let i=0;i<a.length;i+=3){const u=a[i],v=a[i+1],w=a[i+2],x=(p.getX(u)+p.getX(v)+p.getX(w))/3+ox,z=(p.getZ(u)+p.getZ(v)+p.getZ(w))/3+oz,q=nearFork(r,x,z);
    if(q&&q.d<q.f.hw+(r.net?0:.5)+(q.i<9||q.i>q.f.n-10?more:0)){const y0=r.net?r.net.y(x,z):q.f.y[q.i],h=(p.getY(u)+p.getY(v)+p.getY(w))/3+oy-y0,top=Math.max(p.getY(u),p.getY(v),p.getY(w))+oy-y0;if(top>(more?.19:.32)&&h<13){cut=1;continue}}keep.push(u,v,w)}
  if(cut){g.setIndex(keep);g.userData.cut=1}}
const board=(lines,W=512,H=256)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.fillStyle='#17603f';x.fillRect(0,0,W,H);x.strokeStyle='#f1f2ec';x.lineWidth=7;x.strokeRect(9,9,W-18,H-18);x.fillStyle=x.strokeStyle='#f6f7f2';x.textBaseline='middle';x.lineCap=x.lineJoin='round';x.lineWidth=13;
  lines.forEach(([dir,txt],i)=>{const y=H*(i*.5+.26)+(i?-4:4),X=dir>0?W-66:66;x.beginPath();if(dir){x.moveTo(X-dir*26,y+26);x.lineTo(X-dir*26,y);x.lineTo(X+dir*26,y);x.moveTo(X+dir*8,y-18);x.lineTo(X+dir*26,y);x.lineTo(X+dir*8,y+18)}else{x.moveTo(X,y+30);x.lineTo(X,y-28);x.moveTo(X-18,y-10);x.lineTo(X,y-28);x.lineTo(X+18,y-10)}x.stroke();x.font='600 58px Saira,Arial,sans-serif';x.textAlign=dir>0?'right':'left';x.fillText(txt,dir>0?W-124:124,y+4,W-160)});
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
export function forkRoads(world,Geo){const r=world.r,glow=[],folk=world.forkFolk=[];const add=m=>{if(m){m.updateMatrix();m.matrixAutoUpdate=false;world.root.add(m)}},few=world.q.trees<.9;
  for(const F of r.forks){const road=new Geo(1,0),kerb=new Geo(0,1),side=new Geo(1,0),P=new Geo(0,1),lamp=new Geo(0,0),pool=new Geo(1,0),pics=new Geo(1,1),tree=new Geo(1,1),N=(F.n-1)*2,o={},KB=world.kerb;
    // height of the surface at a point beside the middle of the second road: at the junctions it is the main road
    const at=(v,l)=>{const i=Math.min(F.n-2,Math.floor(v)),t=v-i,tx=lerp(F.tx[i],F.tx[i+1],t),tz=lerp(F.tz[i],F.tz[i+1],t),x=lerp(F.x[i],F.x[i+1],t)-tz*l,z=lerp(F.z[i],F.z[i+1],t)+tx*l;o.f=F.id;o.j=i;r.on(x,z,0,o);if(F.jump){const q={s:v,y:0,g:0};ramp(F,q);o.y-=q.y}return[x,o.y,z,Math.atan2(tz,tx)]};
    const mo={},main=(x,z)=>{const m=r.nearest(x,z,2);return m?(r.fit(r,x,z,m.i,mo),Math.abs(mo.lat)):99},lat=[-F.hw-.1,-F.hw*.5,0,F.hw*.5,F.hw+.1];let prev=null;
    // the road grows a little wider where it meets the main road
    const wide=v=>{const p=at(v,0),m=main(p[0],p[2]);return 2*Math.max(0,1-Math.max(0,m-r.hw)/9)**2};
    for(let j=0;j<=N;j++){const v=j/2,fl=wide(v),row=lat.map(l=>at(v,l*(1+fl/F.hw))),md=main(row[2][0],row[2][2]);if(md<r.hw-1.6){prev=null;continue}const e=row.map((p,k)=>road.v(p[0],p[1]+.02,p[2],0,1,0,lat[k]/6,v*F.step/6));if(prev)for(let k=0;k<4;k++)road.i.push(prev[k],prev[k+1],e[k],prev[k+1],e[k+1],e[k]);prev=e}
    if(F.jump)jumpSite(world,Geo,F,add,glow);
    else for(const s of[-1,1])for(let j=0;j<N;j++){const v=j/2,w=v+.5,e0=wide(v),e1=wide(w),a=at(v,s*(F.hw+1+e0)),b=at(w,s*(F.hw+1+e1));if(main(a[0],a[2])<r.hw+1.9||main(b[0],b[2])<r.hw+1.9)continue;const strip=(G,l0,l1,h0,h1,c,uv)=>{const p=[at(v,s*(l0+e0)),at(v,s*(l1+e0)),at(w,s*(l1+e1)),at(w,s*(l0+e1))].map((q,k)=>[q[0],q[1]+(k===1||k===2?h1:h0),q[2]]),u=[0,v*F.step/1.6,(l1-l0)/1.6,w*F.step/1.6];s>0?G.quad(p[0],p[1],p[2],p[3],u,c):G.quad(p[1],p[0],p[3],p[2],[u[2],u[1],u[0],u[3]],c)};
        const c=KB[j%2];strip(kerb,F.hw,F.hw+.03,0,.13,c);strip(kerb,F.hw+.03,F.hw+.22,.13,.13,c);strip(side,F.hw+.22,F.hw+1.55,.125,.125);strip(side,F.hw+1.55,F.hw+1.6,.125,-.7)}
    // lamps on one side, then the other
    if(!F.jump)for(let i=5;i<F.n-5;i+=9){const s=(i/9|0)%2?1:-1,p=at(i,s*(F.hw+1.05));if(main(p[0],p[2])<r.hw+5)continue;const q=at(i,s*(F.hw-1)),m=at(i,s*(F.hw+.1));for(let k=0;k<4;k++)P.box(p[0],p[1]+k*1.75,p[2],.17-.025*k,1.75,.17-.025*k,p[3],POLE,0);P.box(m[0],p[1]+6.95,m[2],.08,.08,2.1,p[3],POLE);lamp.box(q[0],p[1]+6.86,q[2],.28,.08,.6,p[3],[1,1,1]);
      for(let k=-6;k<6;k++)for(let m2=-2;m2<2;m2++){const L=t=>s*(F.hw-1)+t*2.2,V=(d,l)=>{const g=at(Math.max(0,Math.min(F.n-1.01,i+d*.5)),l);return[g[0],g[1]+(Math.abs(l)>F.hw?.17:.05),g[2]]},u0=.5+m2/4,v0=.5+k/12;pool.quad(V(k,L(m2)),V(k,L(m2+1)),V(k+1,L(m2+1)),V(k+1,L(m2)),[u0,v0,u0+.25,v0+.0833])}}
    // people walking, and motos waiting at the side
    if(world.city&&!F.jump)for(let i=7;i<F.n-7;i+=few?9:4){const k=i+F.id*300,s=hash(k,1)<.5?-1:1,t=hash(k,2),p=at(i+t,s*(F.hw+.6+t*.7));if(hash(k,3)<.35||main(p[0],p[2])<r.hw+4)continue;const q=hash(k,t<.84?5:6),a=p[3]+(t<.84?(hash(k,4)<.5?Math.PI:0):(s>0?-1.1:1.1)),e={k:t<.84?'p':'m',x:p[0],z:p[2],a,q,f:F.id,j:i,i:0,home:()=>true},b=P.i.length,b2=pics.i.length;t<.84?world.city.person(P,p[0],p[1]+.13,p[2],a,q):world.city.moto(P,pics,p[0],p[1]+.13,p[2],a,q);e.cuts=[[P,b,P.i.length],[pics,b2,pics.i.length]].filter(c=>c[2]>c[1]);folk.push(e)}
    // trees behind the pavement, where there is room between the houses
    for(let i=6;i<F.n-6;i+=few?6:3)for(const s of[-1,1]){const k=i*2+(s>0?1:0)+F.id*700,p=at(i+hash(k,1),s*(F.hw+3+hash(k,2)*2));if(hash(k,3)<.42||main(p[0],p[2])<r.hw+5||!world.city||!world.city.free(p[0],p[2],1.1)||onFork(r,p[0],p[2],1.8))continue;const q=hash(k,4);world.plant(tree,q<.4?'avocado':q<.62?'cypress':q<.8?'banana':'grass',p[0],r.ground(p[0],p[2])-.05,p[2],q<.8?.55+.3*hash(k,5):1.1,k)}
    // the sign before the junction, on both sides of the main road
    const j0=r.w(F.a+6),side1=Math.sign((F.x[12]-r.x[j0])*-r.tz[j0]+(F.z[12]-r.z[j0])*r.tx[j0])||1;F.side=side1;
    const m=new T.MeshStandardMaterial({map:board([[0,'Main road'],[side1,F.name||'Side road']]),roughness:.6,vertexColors:true,emissive:0xffffff,emissiveIntensity:0});m.emissiveMap=m.map;m.userData.glow=.45;glow.push(m);const S=new Geo(1,1);
    {const i=r.w(F.a-7),s=side1,l=s*(r.hw+2),x=r.x[i]-r.tz[i]*l,z=r.z[i]+r.tx[i]*l,y=r.y[i],a=Math.atan2(r.tz[i],r.tx[i]),nx=-Math.cos(a),nz=-Math.sin(a),ux=-Math.sin(a),uz=Math.cos(a),w=1.55;for(const u of[-1.1,1.1])P.box(x+ux*u,y-.4,z+uz*u,.1,4.1,.1,a,GREY);const c=(u,h,o)=>[x+ux*u+nx*o,y+h,z+uz*u+nz*o];S.quad(c(-w,2.15,.08),c(w,2.15,.08),c(w,3.7,.08),c(-w,3.7,.08),[0,0,1,1],[1,1,1],[nx,0,nz]);P.quad(c(w,2.15,-.08),c(-w,2.15,-.08),c(-w,3.7,-.08),c(w,3.7,-.08),null,GREY,[-nx,0,-nz])}
    add(road.mesh(F.jump?world.mTrack:world.mRoad,2));add(kerb.mesh(world.mKerb,2));add(side.mesh(world.mSide,2));add(P.mesh(world.mProp,3));add(lamp.mesh(world.mLamp,0));add(pool.mesh(world.mPool,0));add(tree.mesh(world.mTree,1));add(S.mesh(m,1));if(world.city)add(pics.mesh(world.city.mPic,3))}
  for(const e of folk)e.cuts=e.cuts.map(([G,a,b])=>[G.geo,a,b]);return glow}
