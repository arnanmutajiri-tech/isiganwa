// The open ground beside a road. Where a side street or a square begins, a car may leave the road, drive over the real
// ground and join the road again wherever it likes. Walls, houses, poles and trees are as solid as they look: what stops a
// car is worked out from the shapes that are drawn, cut through at the height of a bumper.
import * as T from '../vendor/three.js';
import {clamp,lerp} from './route.js';
import {nearFork} from './forks.js';
import {Smash,MAX,FAST} from './smash.js';
const FAR=330,FARN=110; // how far from the road a car can go, in metres; further out it comes back to the road
// places that a race stays away from: [longitude, latitude, metres]
const QUIET=[[30.0975,-1.9525,190],[30.0599,-1.9578,150],[30.06295,-1.95793,120],[30.06287,-1.95616,90],[30.0594,-1.9439,60],[30.06167,-1.9467,60],[30.09612,-1.95845,60]];
// the same, told from the first point of a loop: [x, z, metres]; and a box round a compound
const NEAR={'zaria-loop':[[568,-515,62]],'musanze-loop':[[-719,-527,260]],'gisenyi-loop':[[-1250,100,620],[1230,-1000,300],[1720,-100,570],[1277,-652,260],[1221,-298,190]],'nyamirambo-main':[[-82,120,40]]},BOX={'kimihurura-loop':[139,-1044,804,-238]};
// where the map has a street but a house or a wall stands: [step, side]
const SHUT={'zaria-loop':[[223,0]],'rugunga-loop':[[847,0]],'kimihurura-loop':[[696,1]],'rwandex-loop':[[141,1]],'final-loop':[[1622,0]]};
const LON=111320*Math.cos(1.75*Math.PI/180);
// where the edge of the road is open: r.gap has a 1 (or a 2) for every step and side that a car can pass
export function openEdges(r,id){
  r.quiet=[...QUIET.map(([a,b,m])=>[(a-29.7)*LON-r.ox,-(b+1.72)*110574-r.oz,m]),...NEAR[id]||[]];r.shutBox=BOX[id]||null;
  r.most=Math.round(r.n*.34); // the longest piece of road that a cut can leave out, in steps: about a third of a lap
  r.gap=new Uint8Array(r.n*2);if(!r.mouths)r.mouths=[new Uint8Array(r.n*2),new Uint8Array(r.n*2)];const track=r.real&&r.real.track||[];
  for(let i=0;i<r.n;i++)for(const s of[0,1]){if(!r.open[i*2+s]||track.some(t=>i>=t[0]-1&&i<=t[1]&&(t[2]>0?1:0)===s))continue;const l=(s?1:-1)*(r.hw+6),x=r.x[i]-r.tz[i]*l,z=r.z[i]+r.tx[i]*l;if(quiet(r,x,z)>0)continue;if((SHUT[id]||[]).some(q=>q[1]===s&&Math.abs(q[0]-i)<4))continue;r.gap[i*2+s]=1;
    // the kerb goes down where a street begins, and stays in front of a market or a square
    if(r.street[i*2+s])for(const j of[i*2,i*2+1])r.mouths[s][j]=1}
  // the ways between houses, trees and walls (found by tools/ways.py): a 2, for a driver who really turns that way
  for(const[a,b,S]of r.real&&r.real.ways||[]){const s=S>0?1:0;for(let i=a-1;i<=b+1;i++){const k=r.w(i)*2+s;if(!r.gap[k]&&!(r.nearF&&r.nearF[k>>1]))r.gap[k]=2}
    // a narrow one gets a lowered kerb, so that it can be seen
    if(b-a<4)for(let i=a;i<=b;i++)for(const j of[r.w(i)*2,r.w(i)*2+1])if(r.gap[r.w(i)*2+s]===2)r.mouths[s][j]=1}
  // everywhere else the edge is open too: nothing stops a car but the things it can see
  for(let i=0;i<r.n;i++)for(const s of[0,1])if(!r.gap[i*2+s]&&!shutAt(r,i,s))r.gap[i*2+s]=3}
// a side of the road that belongs to a quiet place; a wall stands there (src/quiet.js)
export const shutAt=(r,i,s,l=6)=>{const m=(s?1:-1)*(r.hw+l);return quiet(r,r.x[i]-r.tz[i]*m,r.z[i]+r.tx[i]*m)>0};
// is a place on the inner side of the loop? The compound lies there; the other side of the road is open
function inside(r,x,z){let c=false;for(let i=0,j=r.n-4;i<r.n;j=i,i+=4){const a=r.z[j],b=r.z[i];if(a>z!==b>z&&x<r.x[j]+(z-a)/(b-a)*(r.x[i]-r.x[j]))c=!c}return c}
// how far inside a place that stays closed; below 0 = outside all of them
export function quiet(r,x,z,o){let b=-1e9;for(const[a,c,m]of r.quiet){const dx=x-a,dz=z-c,d=Math.hypot(dx,dz)||1;if(m-d>b){b=m-d;if(o){o.nx=-dx/d;o.nz=-dz/d}}}const B=r.shutBox;if(B&&x>B[0]&&x<B[2]&&z>B[1]&&z<B[3]&&inside(r,x,z)){const e=[x-B[0],B[2]-x,z-B[1],B[3]-z],k=e.indexOf(Math.min(...e));if(e[k]>b){b=e[k];if(o){o.nx=[1,-1,0,0][k];o.nz=[0,0,1,-1][k]}}}return b}
// how far a place is from the edge of the nearest street or road, in metres; 999 = further than anyone can go
export function beside(r,x,z,R=0){const q=r.nearest(x,z,4)||r.nearest(x,z,12);let d=q?q.d-r.hw:999;const N=r.net;if(!N)return d;const o={},cx=Math.floor(x/16),cz=Math.floor(z/16);for(let k=0;k<=7&&d>k*16-24;k++)for(let i=-k;i<=k;i++)for(let j=-k;j<=k;j+=Math.abs(i)===k?1:Math.max(1,2*k))for(const s of N.near.get((cx+i)*65536+cz+j)||[]){N.seg(s,x,z,o);d=Math.min(d,o.d-s.F.hw)}return d}
// how far inside a pond a place is, in metres from its bank; below 0 = beside it
function pond(P,x,z){const[a,b,c,d]=P.box;if(x<a||x>c||z<b||z>d)return-1;let m=1e9,k=-1;for(let i=0,n=P.p.length,j=n-1;i<n;j=i++){const A=P.p[j],B=P.p[i],ex=B[0]-A[0],ez=B[1]-A[1],t=clamp(((x-A[0])*ex+(z-A[1])*ez)/(ex*ex+ez*ez||1),0,1);m=Math.min(m,Math.hypot(x-A[0]-ex*t,z-A[1]-ez*t));if(A[1]>z!==B[1]>z&&x<A[0]+(z-A[1])/ez*ex)k=-k}return k*m}
const SOFT=new Set(['mTuft','mFlower','mPool','mLamp','mTer','mFar','mRoad','mSide','mStreet','mTrack','mSoil','mPaint','mWire','mKerb']),C=4;
export class Rough{
  constructor(world){this.w=world;const r=this.r=world.r;this.map=new Map();this.done=new WeakSet();this.smash=new Smash(this);this.job=null;this.soft=new Set([...SOFT].map(k=>world[k]).filter(m=>m));
    // the plain side streets lie a little above the ground
    this.st=new Map();for(const c of r.str)for(const s of c)for(let i=0;i+3<s.p.length;i+=2){const[a,b,e,f]=s.p.slice(i,i+4),q=[a,b,e-a,f-b,s.w];for(let x=Math.floor((Math.min(a,e)-s.w)/16);x<=Math.floor((Math.max(a,e)+s.w)/16);x++)for(let z=Math.floor((Math.min(b,f)-s.w)/16);z<=Math.floor((Math.max(b,f)+s.w)/16);z++){const k=x*65536+z,l=this.st.get(k);l?l.push(q):this.st.set(k,[q])}}}
  // height and slope of the ground as it is drawn
  at(x,z,o={}){const r=this.r,S=this.w.CELL,cx=Math.floor(x/S),cz=Math.floor(z/S),m=this.w.cells.get(cx*65536+cz),g=m&&m.grid;
    if(g){const u0=(x-cx*S)/g.s,v0=(z-cz*S)/g.s,i=clamp(Math.floor(u0),0,g.n-1),j=clamp(Math.floor(v0),0,g.n-1),u=u0-i,v=v0-j,P=m.geometry.attributes.position.array,k=j*(g.n+1)+i,h=q=>P[q*3+1],a=h(k),b=h(k+1),c=h(k+g.n+1),d=h(k+g.n+2);
      if(u+v<1){o.y=a+(b-a)*u+(c-a)*v;o.gx=(b-a)/g.s;o.gz=(c-a)/g.s}else{o.y=d+(c-d)*(1-u)+(b-d)*(1-v);o.gx=(d-c)/g.s;o.gz=(d-b)/g.s}}
    else{const y=o.y=r.ground(x,z);o.gx=r.ground(x+1,z)-y;o.gz=r.ground(x,z+1)-y}
    for(const p of r.ponds||[]){const d=pond(p,x,z);if(d>0){const y=p.y-Math.min(2.6,.1+d*.24);if(y<o.y){o.y=y;o.gx=o.gz=0}}}
    let e=9;for(const[a,b,dx,dz,w]of this.st.get(Math.floor(x/16)*65536+Math.floor(z/16))||[]){const t=clamp(((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1),0,1);e=Math.min(e,Math.hypot(x-a-dx*t,z-b-dz*t)-w)}
    o.y+=.15*clamp(.5-e,0,1);
    if(r.forks.length){const q=nearFork(r,x,z);if(q&&q.d<q.f.hw+2.2&&!q.f.jump){const F=q.f,sl=(F.y[F.w(q.i+1)]-F.y[F.w(q.i-1)])/(2*F.step),t=clamp((q.d-F.hw-1.2),0,1);o.y=lerp(F.y[q.i]+q.u*sl+(q.d>F.hw+.1?.1:.02),o.y,t);o.gx=lerp(F.tx[q.i]*sl,o.gx,t);o.gz=lerp(F.tz[q.i]*sl,o.gz,t)}}
    return o}
  // changes the answer of Route.on() for a place beyond the pavement: from the level of the road to the ground
  lay(o,x,z){const t=this.r.deck&&this.r.deck[o.i]?1:clamp((o.out-3.5)/4.5,0,1),g=this.at(x,z,this.g=this.g||{});o.gx=lerp(o.tx*o.g,g.gx,t);o.gz=lerp(o.tz*o.g,g.gz,t);o.y=lerp(o.y,g.y+.03,t);o.far=1;return o}
  // how far beyond the open ground a place is (above 0), with the way back in g.nx, g.nz
  limit(x,z,g){const r=this.r;let e=-9;g.nx=0;g.nz=0;const k=this.k||(this.k={}),v=quiet(r,x,z,k);if(v>e){e=v;g.nx=-k.nx;g.nz=-k.nz}
    g.e=e;return g}
  // height of the water above a place, or null where there is none
  wet(x,z){const r=this.r;if(r.lk){const s=r.shore(x,z);if(s===null?r.dem(x,z)<r.lk.y-1:s<0)return r.lk.y}for(const p of r.ponds||[])if(pond(p,x,z)>0)return p.y;return null}
  // why a car has to come back to the road: too far away, or under water. 0 = all is well
  lost(p){const r=this.r,Y=this.wet(p.x,p.z);if(Y!==null&&p.y<Y-.75)return'water';if(r.net)return beside(r,p.x,p.z)>FARN?'far':0;const q=r.nearest(p.x,p.z,4)||r.nearest(p.x,p.z,12);return!q||q.d>FAR?'far':0}
  // a little work in every frame: finds what is solid near the car
  update(x,z,ms=1.5){if(this.nap>0&&ms<5){this.nap--;return true}const t=performance.now();do{if(!this.job){const m=this.pick(x,z);if(!m){this.nap=15;return false}this.job=this.cut(m)}if(this.job.next().done)this.job=null}while(performance.now()-t<ms);return true}
  pick(x,z){for(const top of this.w.root.children){if(top.userData.cutAll)continue;let left=0,hit=null;top.traverse(m=>{if(hit||!m.isMesh||this.done.has(m))return;if(m.isInstancedMesh||m.isSkinnedMesh||this.soft.has(m.material)||!m.geometry||!m.geometry.attributes.position||m.material.depthWrite===false){this.done.add(m);return}
        const g=m.geometry,b=g.boundingSphere||(g.computeBoundingSphere(),g.boundingSphere);m.updateWorldMatrix(true,false);const e=m.matrixWorld.elements,X=b.center.x*e[0]+b.center.y*e[4]+b.center.z*e[8]+e[12],Z=b.center.x*e[2]+b.center.y*e[6]+b.center.z*e[10]+e[14];if(Math.hypot(X-x,Z-z)>b.radius*Math.max(1,Math.hypot(e[0],e[2]))+70){left=1;return}hit=m});if(hit){this.done.add(hit);return hit}if(!left)top.userData.cutAll=1}return null}
  // the pieces of a mesh that are people or motos: they get out of the way by themselves (src/life.js)
  folk(g){const S=this.smash.near;if(S.has(g))return S.get(g);const L=[];if(this.w.life)for(const e of this.w.life.folk())for(const[G,a,b]of e.cuts)if(G===g)L.push([a,b]);S.set(g,L.length?L:null);return S.get(g)}
  *cut(m){const g=m.geometry,p=g.attributes.position,ix=g.index?g.index.array:null,n=ix?ix.length:p.count,V=[new T.Vector3(),new T.Vector3(),new T.Vector3()],W=m.matrixWorld,home=m,o={},tree=m.material===this.w.mTree||m.material.map&&m.material.map===this.w.mTree.map;let work=0;const folk=this.folk(g);
    if(tree){for(let k=0;k+3<p.count;k+=4){if(++work%400===0)yield;const a=V[0].fromBufferAttribute(p,k).applyMatrix4(W),b=V[1].fromBufferAttribute(p,k+1).applyMatrix4(W),c=V[2].fromBufferAttribute(p,k+2).applyMatrix4(W);if(c.y-b.y<2.4)continue;const x=(a.x+b.x)/2,z=(a.z+b.z)/2,d=.2;this.put(x-d,z-d,x+d,z+d,home,0,1)}return}
    for(let i=0;i<n;i+=3){if(++work%500===0)yield;if(folk&&folk.some(f=>i>=f[0]&&i<f[1]))continue;let lo=1e9,hi=-1e9;for(let k=0;k<3;k++){V[k].fromBufferAttribute(p,ix?ix[i+k]:i+k).applyMatrix4(W);lo=Math.min(lo,V[k].y);hi=Math.max(hi,V[k].y)}if(hi-lo<.12)continue;
      const x=(V[0].x+V[1].x+V[2].x)/3,z=(V[0].z+V[1].z+V[2].z)/3;this.at(x,z,o);if(lo>o.y+2.6||hi<o.y+.3)continue;
      // two cuts, so that low walls and things with a gap under them both count
      for(const h of[.5,1.1]){const y=o.y+h;if(y<lo||y>hi)continue;const q=[];for(let k=0;k<3;k++){const a=V[k],b=V[(k+1)%3];if(a.y<y!==b.y<y){const t=(y-a.y)/(b.y-a.y);q.push(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t)}}if(q.length===4){this.put(...q,home,i,0,hi>o.y+MAX);break}}}}
  put(a,b,c,d,home,i=0,trunk=0,tall=false){const r=this.r,q=r.nearest((a+c)/2,(b+d)/2,1);if(q&&q.d<r.hw+.9)return;const L=Math.hypot(c-a,d-b),n=Math.max(1,Math.ceil(L/C)),s={a,b,c,d,home,i,trunk,tall,n:0};if(L<.02)return;let was=null;for(let i=0;i<=n*2;i++){const t=i/(n*2),k=Math.floor((a+(c-a)*t)/C)*65536+Math.floor((b+(d-b)*t)/C);if(k===was)continue;was=k;const l=this.map.get(k);l?l.push(s):this.map.set(k,[s])}}
  // solid things that touch a car: calls hit(x, z, nx, nz, depth) with the place seen from the middle of the car
  touch(p,fx,fz,hit){const rx=-fz,rz=fx,X=.9,Z=2.02,i0=Math.floor((p.x-2.3)/C),i1=Math.floor((p.x+2.3)/C),j0=Math.floor((p.z-2.3)/C),j1=Math.floor((p.z+2.3)/C),n=this.tick=(this.tick||0)+1;
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i*65536+j,L=this.map.get(k);if(!L)continue;for(let q=L.length-1;q>=0;q--){const s=L[q];if(s.n===n)continue;s.n=n;let h=s.home;while(h&&h!==this.w.root)h=h.parent;if(!h){L.splice(q,1);continue}const gone=s.home.geometry.userData.gone;if(gone&&gone.has(s.i)&&!s.trunk)continue;
        // the piece of the wall that is inside the outline of the car
        const ax=(s.a-p.x)*rx+(s.b-p.z)*rz,az=(s.a-p.x)*fx+(s.b-p.z)*fz,dx=(s.c-s.a)*rx+(s.d-s.b)*rz,dz=(s.c-s.a)*fx+(s.d-s.b)*fz;let t0=0,t1=1;for(const[a,d,e]of[[ax,dx,X],[az,dz,Z]]){if(Math.abs(d)<1e-6){if(Math.abs(a)>e)t1=-1;continue}let u=(-e-a)/d,v=(e-a)/d;if(u>v)[u,v]=[v,u];t0=Math.max(t0,u);t1=Math.min(t1,v)}if(t0>=t1)continue;
        const x0=ax+dx*t0,z0=az+dz*t0,x1=ax+dx*t1,z1=az+dz*t1,mx=(x0+x1)/2,mz=(z0+z1)/2;let best=1e9,nx=0,nz=0;const w=(d,a,b)=>{if(d>=0&&d<best){best=d;nx=a;nz=b}};
        w(X-Math.min(x0,x1),-1,0);w(X+Math.max(x0,x1),1,0);w(Z-Math.min(z0,z1),0,-1);w(Z+Math.max(z0,z1),0,1);
        const l=Math.hypot(dx,dz);if(l>.5){let a=-dz/l,b=dx/l,c=ax*a+az*b;if(c>0){a=-a;b=-b;c=-c}w(Math.abs(a)*X+Math.abs(b)*Z+c,a,b)}
        hit(mx*rx+mz*fx,mx*rz+mz*fz,nx*rx+nz*fx,nx*rz+nz*fz,Math.min(best,.25),s)}}}
  // does the thing break? Then the car only loses a little speed
  broke(car,s,x,z,nx,nz){const v=-(car.v.x*nx+car.v.z*nz);if(v<FAST)return false;const S=this.smash,l=Math.hypot(car.v.x,car.v.z);S.dx=car.v.x/l;S.dz=car.v.z/l;if(!S.hit(s,x,z,l))return false;car.v.multiplyScalar(.93);car.hit=Math.max(car.hit,.22);car.broke=(car.broke||0)+1;return true}
}
