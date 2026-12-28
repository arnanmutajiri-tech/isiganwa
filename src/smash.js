// Things that break when a car drives into them: walls, gates, fences, hedges, stalls and parked cars. Whatever is taller
// than MAX (houses, big poles) and the walls round the quiet places stand firm. The broken piece leaves the drawn shape,
// and a handful of blocks in its own colour fly off in its place.
import * as T from '../vendor/three.js';
import {clamp} from './route.js';
export const MAX=2.85,FAST=4.5; // metres above the ground; metres a second into the thing
const N=110,m4=new T.Matrix4(),q4=new T.Quaternion(),e3=new T.Euler(),v3=new T.Vector3(),s3=new T.Vector3(),c3=new T.Color();
export class Smash{
  constructor(rough){this.R=rough;const w=this.w=rough.w;this.L=[];this.k=0;this.old=[];this.near=new WeakMap();
    // always in the picture, so that nothing has to be prepared in a race
    const m=this.m=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({roughness:.9}),N);m.frustumCulled=false;m.castShadow=m.receiveShadow=true;m4.makeScale(0,0,0);for(let i=0;i<N;i++){m.setMatrixAt(i,m4);m.setColorAt(i,c3.set(0xffffff))}m.userData.cutAll=1;w.root.add(m)}
  // the part of the world that a mesh belongs to, or null if it is something that has to stay whole
  top(m){let h=m;while(h&&h.parent!==this.w.root)h=h.parent;if(!h||h.userData.firm)return null;const w=this.w;return(w.place||[]).some(p=>p.g===h)?null:h}
  // a car hits s at x, z with speed v (metres a second); true = it broke
  hit(s,x,z,v){if(s.trunk||s.tall)return false;const R=this.R,T0=this.top(s.home);if(!T0)return false;
    // a door or a low window belongs to its house
    const C=4;for(let i=Math.floor((x-1.3)/C);i<=Math.floor((x+1.3)/C);i++)for(let j=Math.floor((z-1.3)/C);j<=Math.floor((z+1.3)/C);j++)for(const q of R.map.get(i*65536+j)||[]){if(!q.tall||q.trunk)continue;const dx=q.c-q.a,dz=q.d-q.b,l=Math.hypot(dx,dz);if(l<.8)continue;const t=clamp(((x-q.a)*dx+(z-q.b)*dz)/(l*l),0,1);if(Math.hypot(x-q.a-dx*t,z-q.b-dz*t)<1.2)return false}
    const G=R.at(x,z,this.g=this.g||{}).y,rad=1.35;let n=0,lo=1e9,hi=-1e9,x0=1e9,x1=-1e9,z0=1e9,z1=-1e9,col=null,big=0;
    T0.traverse(m=>{if(!m.isMesh||m.isInstancedMesh||R.soft.has(m.material)||m.userData.firm||m===T0&&m.grid)return;const g=m.geometry,ix=g.index,p=g.attributes.position;if(!ix||!p)return;m.updateWorldMatrix(true,false);const e=m.matrixWorld.elements;if(Math.abs(e[0]-1)>1e-4||Math.abs(e[5]-1)>1e-4||Math.abs(e[10]-1)>1e-4)return;const ox=e[12],oy=e[13],oz=e[14],A=ix.array,P=p.array,X=x-ox,Z=z-oz,folk=R.folk(g);let a0=1e9,a1=-1;
      for(let i=0;i<A.length;i+=3){const a=A[i]*3,b=A[i+1]*3,c=A[i+2]*3;if(a===b)continue;const ax=Math.min(P[a],P[b],P[c]);if(ax>X+rad)continue;const bx=Math.max(P[a],P[b],P[c]);if(bx<X-rad||bx-ax>16)continue;const az=Math.min(P[a+2],P[b+2],P[c+2]);if(az>Z+rad)continue;const bz=Math.max(P[a+2],P[b+2],P[c+2]);if(bz<Z-rad||bz-az>16)continue;
        const l=Math.min(P[a+1],P[b+1],P[c+1])+oy,h=Math.max(P[a+1],P[b+1],P[c+1])+oy;const K=bx-ax+bz-az>5?R.at((ax+bx)/2+ox,(az+bz)/2+oz,this.g).y:G;if(h>K+MAX||h<K+.2)continue;if(folk&&folk.some(f=>i>=f[0]&&i<f[1]))continue;
        if(!g.boundingSphere)g.computeBoundingSphere();this.old.push([g,i,A[i],A[i+1],A[i+2]]);(g.userData.gone=g.userData.gone||new Set()).add(i);const sz=(bx-ax+bz-az)*(h-l);if(sz>big&&g.attributes.color){big=sz;const k=g.attributes.color.array,s=g.attributes.color.itemSize;col=[k[A[i]*s],k[A[i]*s+1],k[A[i]*s+2]];/* a wall with a picture on it has its colour from there */if(Math.min(...col)>.8)col=m.material.map?[.52,.4,.27]:col}
        A[i+1]=A[i+2]=A[i];a0=Math.min(a0,i);a1=Math.max(a1,i+3);n++;lo=Math.min(lo,l);hi=Math.max(hi,h);x0=Math.min(x0,ax+ox);x1=Math.max(x1,bx+ox);z0=Math.min(z0,az+oz);z1=Math.max(z1,bz+oz)}
      if(a1>0){ix.addUpdateRange(a0,a1-a0);ix.needsUpdate=true}});
    if(!n)return false;this.fly(x,z,Math.max(lo,G),hi,[x0,x1,z0,z1],col||[.55,.47,.38],v);return true}
  fly(x,z,lo,hi,B,c,v){const n=clamp(7+v*.45,8,18)|0;for(let i=0;i<n;i++){const k=this.k++%N,a=Math.random()*6.28,s=.12+Math.random()*.34,px=clamp(x+(Math.random()-.5)*3,B[0],B[1]),pz=clamp(z+(Math.random()-.5)*3,B[2],B[3]);
      this.L[k]={x:px,y:lo+Math.random()*Math.max(.3,hi-lo),z:pz,g:lo,vx:this.dx*v*(.35+Math.random()*.6)+Math.cos(a)*2,vz:this.dz*v*(.35+Math.random()*.6)+Math.sin(a)*2,vy:1.5+Math.random()*(2+v*.12),r:[a,a*2,a*3],w:[(Math.random()-.5)*12,(Math.random()-.5)*8,(Math.random()-.5)*12],s:[s*1.5,s*.8,s],t:0};
      const f=.75+Math.random()*.4;this.m.setColorAt(k,c3.setRGB(c[0]*f,c[1]*f,c[2]*f))}this.m.instanceColor.needsUpdate=true}
  tick(dt){let on=0;for(let k=0;k<N;k++){const o=this.L[k];if(!o)continue;on=1;o.t+=dt;const h=o.s[1]*.5;if(!o.still){o.vy-=9.8*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.z+=o.vz*dt;for(let i=0;i<3;i++)o.r[i]+=o.w[i]*dt;if(o.vy<0)o.g=this.R.at(o.x,o.z,this.g2=this.g2||{}).y;if(o.y<o.g+h&&o.vy<0){o.y=o.g+h;o.vy*=-.32;o.vx*=.6;o.vz*=.6;for(let i=0;i<3;i++)o.w[i]*=.5;if(o.vy<.5){o.still=1;o.r[0]=o.r[2]=0}}}
      const f=clamp((7-o.t)*1.5,0,1);if(f<=0)this.L[k]=null;m4.compose(v3.set(o.x,o.y,o.z),q4.setFromEuler(e3.set(...o.r)),s3.set(o.s[0]*f,o.s[1]*f,o.s[2]*f));this.m.setMatrixAt(k,m4)}
    if(on)this.m.instanceMatrix.needsUpdate=true}
  // a new race: everything stands again
  mend(){for(const[g,i,a,b,c]of this.old){const x=g.index;if(!x||!g.userData.gone)continue;x.array[i]=a;x.array[i+1]=b;x.array[i+2]=c;x.clearUpdateRanges();x.needsUpdate=true}for(const[g]of this.old)g.userData.gone=null;this.old=[];m4.makeScale(0,0,0);for(let i=0;i<N;i++){this.L[i]=null;this.m.setMatrixAt(i,m4)}this.m.instanceMatrix.needsUpdate=true}
}
