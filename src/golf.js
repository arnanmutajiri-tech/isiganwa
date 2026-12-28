// The golf course below Nyarutarama: its lake and ponds, and a flag on every green. The grass and the sand are in the ground map (tools/real.py)
import * as T from '../vendor/three.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
export function golfCourse(world,Geo){const r=world.r,D=r.real,dx=r.dx||0,dz=r.dz||0;if(!(D.water||[]).length)return;
  const W=new Geo(0,0),P=new Geo(0,1),EDGE=lin('#6f6a5c'),POLE=lin('#f1f1ec'),RED=lin('#c5282f');
  for(const poly of D.water){const p=poly.map(([x,z])=>[x+dx,z+dz]),h=p.map(q=>r.ground(q[0],q[1])).sort((a,b)=>a-b),y=h[h.length*.6|0]+.12,X=p.map(q=>q[0]),Z=p.map(q=>q[1]);(r.ponds=r.ponds||[]).push({p,y,box:[Math.min(...X),Math.min(...Z),Math.max(...X),Math.max(...Z)]});
    for(const t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[])){const[a,b,c]=t.map(i=>[p[i][0],y,p[i][1]]),up=(b[0]-a[0])*(c[2]-a[2])-(b[2]-a[2])*(c[0]-a[0])<0;up?W.quad(a,b,c,c,null,null,[0,1,0]):W.quad(b,a,c,c,null,null,[0,1,0])}
    // the bank: where the ground is lower than the water, a stone edge closes the gap
    p.forEach((a,i)=>{const b=p[(i+1)%p.length];for(const[m,n]of[[a,b],[b,a]])P.quad([m[0],y-3,m[1]],[n[0],y-3,n[1]],[n[0],y+.06,n[1]],[m[0],y+.06,m[1]],null,EDGE)})}
  for(const[x0,z0]of D.flags||[]){const x=x0+dx,z=z0+dz,y=r.ground(x,z);P.box(x,y,z,.06,2.4,.06,0,POLE);for(const s of[1,-1])P.quad([x,y+1.85,z],[x+.75*s,y+1.95,z],[x+.75*s,y+2.2,z],[x,y+2.38,z],null,RED,[0,0,s])}
  const add=m=>{if(m){m.updateMatrix();m.matrixAutoUpdate=false;world.root.add(m)}};
  add(W.mesh(new T.MeshStandardMaterial({color:0x2f4a48,roughness:.12,metalness:.25,envMapIntensity:1.3}),0));add(P.mesh(world.mProp,2))}
