// The see-through car: your own best drive on this road, played again next to you. Clock mode only.
// A drive is kept as places five times a second (steps in centimetres, and which way the car points), about 25 KB for a race.
import * as T from '../vendor/three.js';
import {rivalCar} from './car-model.js';
const STEP=.2,pack=a=>{const b=new Uint8Array(a.buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)},open=s=>new Int16Array(Uint8Array.from(atob(s),c=>c.charCodeAt(0)).buffer);
export class Drive{ // writes down the drive that is going on now
  constructor(car,kind){this.kind=kind;this.p0=car.p.toArray();this.at=this.p0.map(v=>v*100);this.d=[];this.n=0;this.add(car)}
  add(car){const p=car.p.toArray(),q=car.q.toArray();for(let k=0;k<3;k++){const s=Math.max(-32767,Math.min(32767,Math.round(p[k]*100-this.at[k])));this.at[k]+=s;this.d.push(s)}for(const v of q)this.d.push(Math.round(v*32767));this.n++}
  tick(time,car){while(time>=this.n*STEP)this.add(car)}
  save(time){return{time,kind:this.kind,p0:this.p0,d:pack(Int16Array.from(this.d))}}
}
const vs='varying vec3 vN,vV;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vV=-p.xyz;gl_Position=projectionMatrix*p;}';
const fs='varying vec3 vN,vV;uniform float o;void main(){float r=1.-abs(dot(normalize(vN),normalize(vV)));gl_FragColor=vec4(mix(vec3(.30,.62,.85),vec3(.95,1.05,1.1),r*r),o*(.20+.70*r*r));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}';
export class Ghost{
  constructor(scene,g){this.scene=scene;this.time=g.time;const a=open(g.d),n=a.length/7|0,at=g.p0.map(v=>v*100);this.P=[];this.Q=[];for(let i=0;i<n;i++){const k=i*7;for(let j=0;j<3;j++)at[j]+=a[k+j];this.P.push(new T.Vector3(...at).multiplyScalar(.01));this.Q.push(new T.Quaternion(a[k+3],a[k+4],a[k+5],a[k+6]).normalize())}
    this.mat=new T.ShaderMaterial({uniforms:{o:{value:1}},vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:true});const m=this.m=rivalCar('#bfe6ff',g.kind);this.g=m.group;const flat=[];this.g.traverse(o=>{if(o.isMesh){o.castShadow=false;if(o.material.alphaMap)flat.push(o);else{o.material=this.mat;o.renderOrder=4}}});flat.forEach(o=>o.removeFromParent());scene.add(this.g);
    this.p=new T.Vector3();this.color='#bfe6ff';this.near=0;this.roll=0}
  // time: of the race, me: my car. Tells how many seconds I am behind this drive (less than 0: in front)
  tick(time,me){const P=this.P,Q=this.Q,n=P.length-1,k=Math.min(time/STEP,n),i=Math.min(k|0,n-1),f=k-i;const old=this.old||(this.old=new T.Vector3().copy(P[0]));this.p.lerpVectors(P[i],P[i+1],f);this.g.position.copy(this.p);this.g.quaternion.slerpQuaternions(Q[i],Q[i+1],f);this.roll+=old.distanceTo(this.p)/.33;old.copy(this.p);for(const w of this.m.wheels)w.spin.rotation.x=-this.roll;
    const d=this.p.distanceTo(me);this.mat.uniforms.o.value=Math.min(1,Math.max(.12,(d-2)/7))*(time>this.time+1?0:1);this.g.visible=this.mat.uniforms.o.value>0;
    let j=this.near;while(j<n&&j<this.near+40&&P[j+1].distanceToSquared(me)<=P[j].distanceToSquared(me)+.0001)j++;this.near=j;return j>=n?null:time-j*STEP}
  dispose(){this.scene.remove(this.g);this.m.dispose();this.mat.dispose()}
}
