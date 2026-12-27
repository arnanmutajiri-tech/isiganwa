// The shortcut with a ramp: it goes through a building site that we made up (no real site and no company), under an
// unfinished house, up a wooden ramp and over a bed of loose sand. Who jumps far enough misses the sand.
import * as T from '../vendor/three.js';
import {clamp,lerp,hash} from './route.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},C={conc:lin('#a19c92'),conc2:lin('#8b867c'),steel:lin('#8f9698'),rust:lin('#7a4a30'),wood:['#a47c4e','#94703f','#b08a5a','#87643a'].map(lin),yel:lin('#e8a914'),blk:lin('#17181a'),red:lin('#c4321f'),wht:lin('#e2dfd6'),org:lin('#ef5a17'),net:lin('#2f7d56'),mab:['#3c7f63','#357258'].map(lin),blue:lin('#2b5f94'),brick:lin('#a34a2c'),block:lin('#98948b')};
// a bar between any two points, w thick
export function bar(P,a,b,w,c){let x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2];const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;let ux=-z,uy=0,uz=x,m=Math.hypot(ux,uz);if(m<.01){ux=1;uz=0;m=1}ux/=m;uz/=m;const vx=y*uz-z*uy,vy=z*ux-x*uz,vz=x*uy-y*ux,h=w/2,K=(p,i,j)=>[p[0]+(ux*i+vx*j)*h,p[1]+(uy*i+vy*j)*h,p[2]+(uz*i+vz*j)*h],S=[[-1,-1],[1,-1],[1,1],[-1,1]];
  for(let k=0;k<4;k++){const s=S[k],t=S[(k+1)%4],i=(s[0]+t[0])/2,j=(s[1]+t[1])/2;P.quad(K(a,...t),K(a,...s),K(b,...s),K(b,...t),null,c,[ux*i+vx*j,uy*i+vy*j,uz*i+vz*j])}}
// yellow boards with black arrows; d: -1 left, 0 straight on, 1 right
const arrows=(d,text)=>{const c=document.createElement('canvas');c.width=512;c.height=256;const x=c.getContext('2d');x.fillStyle='#f2b20c';x.fillRect(0,0,512,256);x.strokeStyle='#141414';x.lineWidth=12;x.strokeRect(10,10,492,236);x.lineCap='butt';x.lineJoin='miter';x.lineWidth=d||text?34:28;const top=text?96:128;
  for(let i=-1;i<2;i++){x.save();x.translate(256+i*(d?120:0),top+(d?0:i*64+(text?0:4)));x.rotate(d*Math.PI/2);x.beginPath();x.moveTo(-46,22);x.lineTo(0,-24);x.lineTo(46,22);x.stroke();x.restore();if(!d&&text)break}
  if(text){x.fillStyle='#141414';x.font='700 62px Saira,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(text,256,200,470)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
export function jumpSite(world,Geo,F,add,glow){
  const r=world.r,J=F.jump,L=J.lip,few=world.q.trees<.9,P=new Geo(0,1),sand=new Geo(1,0),lamp=new Geo(0,0),pool=new Geo(1,0),side=F.side;
  // m metres along the shortcut, l beside its middle, h above the track
  const at=(m,l=0,h=0)=>{const v=clamp(m/F.step,0,F.n-1.01),i=v|0,t=v-i,tx=lerp(F.tx[i],F.tx[i+1],t),tz=lerp(F.tz[i],F.tz[i+1],t);return[lerp(F.x[i],F.x[i+1],t)-tz*l,lerp(F.y[i],F.y[i+1],t)+h,lerp(F.z[i],F.z[i+1],t)+tx*l]},
    ang=m=>{const i=Math.round(clamp(m/F.step,0,F.n-1));return Math.atan2(F.tz[i],F.tx[i])},
    box=(m,l,h,along,high,wide,c,turn=0)=>{const p=at(m,l,h);P.box(p[0],p[1],p[2],along,high,wide,ang(m)+turn,c)},
    floor=(m,l)=>{const p=at(m,l);return r.ground(p[0],p[2])-at(m)[1]},gone=(m,l,k)=>{const p=at(m,l),q=r.nearest(p[0],p[2],3);return q&&q.d<r.hw+k};
  // ---- the ramp: planks on steel poles
  const up=u=>J.h*clamp(1+u/J.up,0,1)**1.7,W=F.hw+1.25;
  for(let u=-J.up;u<-.01;u+=.5){const c=C.wood[Math.floor(hash(u*2+90,3)*4)],a=.045,q=(l,k)=>at(L+u+k,l,up(u+k)+a);P.quad(q(-W,0),q(W,0),q(W,.488),q(-W,.488),null,u>-1?C.yel:c);if(u>-1)for(let l=-W;l<W-.3;l+=1.1)P.quad(q(l,.02).map((v,i)=>i===1?v+.01:v),q(l+.55,.02).map((v,i)=>i===1?v+.01:v),q(l+.55,.48).map((v,i)=>i===1?v+.01:v),q(l,.48).map((v,i)=>i===1?v+.01:v),null,C.blk)}
  {const e=at(L,-W,J.h+.05),f=at(L,W,J.h+.05),g=at(L,W,J.h-.2),k=at(L,-W,J.h-.2);P.quad(f,e,k,g,null,C.yel)}
  for(const s of[-1,1]){for(let u=-J.up+3;u<=0;u+=1.4){const h=up(u);for(const l of[W-.08,W-2.4,W-4.6])bar(P,at(L+u-.05,s*l,-.2),at(L+u-.05,s*l,h),.07,C.steel);if(u>-J.up+4.4)bar(P,at(L+u-1.45,s*(W-.08),.05),at(L+u-.05,s*(W-.08),h-.05),.05,C.steel)}bar(P,at(L-J.up*.6,s*(W-.08),up(-J.up*.6)-.05),at(L,s*(W-.08),J.h-.06),.09,C.steel)
    for(let u=-J.up;u<0;u+=1)P.quad(...(s>0?[at(L+u,s*W,up(u)-.22),at(L+u+1,s*W,up(u+1)-.22),at(L+u+1,s*W,up(u+1)+.06),at(L+u,s*W,up(u)+.06)]:[at(L+u+1,s*W,up(u+1)-.22),at(L+u,s*W,up(u)-.22),at(L+u,s*W,up(u)+.06),at(L+u+1,s*W,up(u+1)+.06)]),null,Math.round(u+J.up)%2?C.red:C.wht)
    // poles with flags show from far away where the edge is
    const f=at(L-.2,s*(W+.5),-.3),t=at(L-.2,s*(W+.5),4.4);bar(P,f,t,.09,C.wht);for(const k of[1,-1]){const a=at(L-.2,s*(W+.5),4.35),b=at(L-.2,s*(W+.5),3.35),c=at(L+1.4,s*(W+.6),3.8),n=[k*F.tz[20],0,-k*F.tx[20]];P.quad(...(k>0?[a,b,c,c]:[b,a,c,c]),null,C.org,n)}
    // plastic barriers beside the ramp and the run-up
    for(let m=L-J.up-12;m<L+J.sand+4;m+=2.3){const l=s*(F.hw+1.85);if(m>L-J.up-1&&m<L&&few)continue;box(m,l,0,2.1,.32,.5,Math.round(m/2.3)%2?C.red:C.wht);box(m,l,.32,2.05,.5,.24,Math.round(m/2.3)%2?C.red:C.wht)}}
  // ---- the bed of sand, and heaps of sand and gravel beside it
  {const n=few?10:22,k=10,S=(i,j)=>{const u=i/n,v=j/k*2-1,e=Math.min(1,Math.min(u,1-u)*7)*Math.min(1,(1-Math.abs(v))*5),b=hash(i*31+j*7,5);return at(L+.6+u*(J.sand-.4),v*(F.hw+1.5),.03+e*(.05+.11*b))};
    for(let i=0;i<=n;i++)for(let j=0;j<=k;j++){const p=S(i,j),a=S(Math.min(n,i+1),j),b=S(Math.max(0,i-1),j),c=S(i,Math.min(k,j+1)),d=S(i,Math.max(0,j-1)),X=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],Z=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];let y=[Z[1]*X[2]-Z[2]*X[1],Z[2]*X[0]-Z[0]*X[2],Z[0]*X[1]-Z[1]*X[0]];const l=Math.hypot(...y)*(y[1]<0?-1:1)||1;y=y.map(v=>v/l);sand.v(...p,...y,i*.5,j*.35)}
    for(let i=0;i<n;i++)for(let j=0;j<k;j++){const a=i*(k+1)+j;sand.i.push(a,a+1,a+k+2,a,a+k+2,a+k+1)}}
  const heap=(m,l,R,H,k)=>{const n=14,c=at(m,l,floor(m,l)-.1),b=sand.k,q=5;for(let a=0;a<=q;a++)for(let i=0;i<=n;i++){const t=i/n*6.2832,g=a/q,w=R*g*(1+.16*(hash((i%n)+k*50,a+2)-.5)*(a?1:0)),y=H*(1-g)**1.15*(1+.12*(hash((i%n)+k*50,a+9)-.5)*(a&&a<q?1:0)),s=H/R,d=Math.hypot(1,s);sand.v(c[0]+Math.cos(t)*w,c[1]+y,c[2]+Math.sin(t)*w,a?Math.cos(t)*s/d:0,a?1/d:1,a?Math.sin(t)*s/d:0,Math.cos(t)*w*.4,Math.sin(t)*w*.4)}
    for(let a=0;a<q;a++)for(let i=0;i<n;i++){const v=b+a*(n+1)+i;sand.i.push(v,v+n+2,v+n+1,v,v+1,v+n+2)}};
  heap(L+6,10.5,3.4,2.3,1);heap(L+12,-11,4,2.7,2);heap(L+13,12.4,2.6,1.7,3);heap(L-30,11,2.4,1.5,4);
  // ---- the unfinished house over the track: pillars, floors, stairs of poles and planks
  const B0=66,B1=99,mid=(B0+B1)/2,base=at(mid)[1],hs=[5.3,8.7,12.1],yy=m=>base-at(m)[1];
  for(let m=B0+.4;m<=B1;m+=(B1-B0-.8)/5)for(const l of[-12.6,-6.4,6.4,12.6]){const top=hs[2]+(Math.abs(l)>7?0:1.2);box(m,l,-1.5,.42,top+1.5+yy(m),.42,C.conc);for(const[a,b]of[[-.13,-.13],[.13,.13],[-.13,.13],[.13,-.13]])bar(P,at(m+a,l+b,top+yy(m)),at(m+a,l+b,top+1.1+.2*hash(m*3+l,a*9)+yy(m)),.035,C.rust)}
  for(const[k,h]of hs.entries()){const g=k===2?B1-10:B1,p=at((B0+g)/2,0),a=ang(mid);P.box(p[0],base+h-.28,p[2],g-B0+1.2,.28,27,a,C.conc2);const u=at((B0+g)/2,0);P.quad(...[[-1,-1],[1,-1],[1,1],[-1,1]].map(([s,t])=>{const q=at(s<0?B0-.6:g+.6,t*13.5);return[q[0],base+h-.285,q[2]]}),null,C.conc2,[0,-1,0])
    for(const l of[-6.4,6.4]){const x=at(B0,l),z=at(g,l);bar(P,[x[0],base+h-.45,x[2]],[z[0],base+h-.45,z[2]],.4,C.conc)}}
  // block walls half built on the lower floors
  for(const[m,l,w,h,y]of[[72.7,12.6,6,2.1,0],[85.7,12.6,6.1,3.1,0],[79.2,-12.6,6.1,1.4,0],[92,-12.6,6,2.6,0],[72.7,12.6,6,1.9,5.3],[79.2,-12.6,6.1,2.7,5.3],[92,-12.6,6,1.2,5.3]]){box(m,l,(y?yy(m)+y:-.6),w,h+(y?0:.6),.2,C.block);for(let q=.4;q<h;q+=.4){const s=Math.sign(l);bar(P,at(m-w/2,l+s*.11,q+(y?yy(m)+y:0)),at(m+w/2,l+s*.11,q+(y?yy(m)+y:0)),.02,C.conc2)}}
  // scaffolding on both long sides and over the way in, with planks and green net
  for(const s of[-1,1]){const l=s*14.3;for(let m=B0;m<=B1+.1;m+=few?6.6:3.3){for(const e of[0,1.1])bar(P,at(m,l+s*e,-.8),at(m,l+s*e,yy(m)+13.4),.06,C.steel);if(m<B1-1&&!few)bar(P,at(m,l+s*1.1,yy(m)+(m/3.3%2<1?.4:5)),at(m+3.3,l+s*1.1,yy(m)+(m/3.3%2<1?5:.4)),.045,C.steel)}
    for(const h of[2.2,4.6,7,9.4,11.8]){for(const e of[0,1.1])bar(P,at(B0,l+s*e,yy(B0)+h),at(B1,l+s*e,yy(B1)+h),.055,C.steel);const p=at(mid,l+s*.55);if(h>3)P.box(p[0],base+h+.05,p[2],B1-B0,.05,.85,ang(mid),C.wood[Math.round(h)%4])}
    if(s*side<0||!few){const a=at(B0+1,l+s*1.16),b=at(B1-14,l+s*1.16),q=[[a[0],base+7,a[2]],[b[0],base+7,b[2]],[b[0],base+13,b[2]],[a[0],base+13,a[2]]];P.quad(...q,null,C.net);P.quad(q[1],q[0],q[3],q[2],null,C.net)}}
  for(const h of[5.7,8.1,10.5]){bar(P,at(B0-1.4,-14,yy(B0)+h),at(B0-1.4,14,yy(B0)+h),.055,C.steel);const p=at(B0-1,0);P.box(p[0],base+h+.04,p[2],.8,.05,28,ang(B0),C.wood[Math.round(h)%4])}for(let l=-14;l<=14;l+=few?7:3.5)bar(P,at(B0-1.4,l,Math.abs(l)>6?-.6:yy(B0)+5.4),at(B0-1.4,l,yy(B0)+13.2),.06,C.steel);
  // yellow and black stripes on the two pillars at the way in
  for(const s of[-1,1])for(let h=0;h<4;h++)box(B0+.4,s*6.4,.3+h*.5,.46,.5,.46,h%2?C.blk:C.yel);
  // ---- crane
  {const m=mid+20,l=-side*22,o=at(m,l),y=r.ground(o[0],o[2]),H=31,a=ang(m)+.5,K=(x,h,z)=>[o[0]+x*Math.cos(a)-z*Math.sin(a),y+h,o[2]+x*Math.sin(a)+z*Math.cos(a)],e=.75;for(const x of[-e,e])for(const z of[-e,e])bar(P,K(x,-.5,z),K(x,H,z),.16,C.yel);const st=few?3.1:1.55;for(let h=0,k=0;h<H-.1;h+=st,k=1-k)for(const[x0,z0,x1,z1]of[[-e,-e,e,-e],[e,-e,e,e],[e,e,-e,e],[-e,e,-e,-e]])bar(P,K(k?x1:x0,h,k?z1:z0),K(k?x0:x1,h+st,k?z0:z1),.07,C.yel);
    P.box(...K(0,-.4,0),3.6,.9,3.6,a,C.conc);P.box(...K(1.4,H-.2,1),1.3,1.9,1.2,a,C.wht);for(const z of[-.55,.55])bar(P,K(-9,H+.6,z),K(27,H+.6,z),.13,C.yel);bar(P,K(-1,H+1.7,0),K(26.5,H+1.7,0),.13,C.yel);for(let x=0,k=0;x<26;x+=few?2.6:1.3,k=1-k)for(const z of[-.55,.55])bar(P,K(x,k?H+.6:H+1.7,k?z:0),K(x+(few?2.6:1.3),k?H+1.7:H+.6,k?0:z),.06,C.yel);bar(P,K(0,H,0),K(0,H+6,0),.35,C.yel);bar(P,K(0,H+6,0),K(17,H+1.7,0),.06,C.blk);bar(P,K(0,H+6,0),K(-8,H+.7,0),.06,C.blk);P.box(...K(-8,H-1.2,0),1.8,1.9,1.5,a,C.conc);bar(P,K(15,H+.5,0),K(15,H-13,0),.05,C.blk);P.box(...K(15,H-13.9,0),2.6,.12,.9,a,C.wood[0]);P.box(...K(15,H-13.8,0),2.2,.5,.7,a,C.brick)}
  // ---- green iron sheets round the site
  for(const s of[-1,1])for(let m=48,k=0;m<222;m+=1.1,k++){const l=s*16.4;if(gone(m,l,6)||gone(m+1.1,l,6))continue;const p=at(m+.55,l),y=r.ground(p[0],p[2]);P.box(p[0],y-.5,p[2],1.1,2.75,.05+.07*(k%2),ang(m),C.mab[k%2]);if(k%3===0)bar(P,at(m,l-s*.1,y-at(m)[1]-.4),at(m,l-s*.1,y-at(m)[1]+2.2),.09,C.wood[k%4])}
  // ---- small things: site hut, bricks, blocks, pipes, mixer, wheelbarrow
  const put=(m,l,f)=>{if(gone(m,l,5))return;f(floor(m,l))};
  put(58,-11,h=>{box(58,-11,h-.1,6,2.65,2.5,C.blue);for(let q=-2.8;q<3;q+=.4)box(58+q,-9.72,h,.14,2.4,.05,C.blue.map(v=>v*.8));box(57,-9.7,h+.05,.9,2,.08,C.wht);box(59.4,-9.7,h+1,1.2,.9,.08,C.blk);box(58,-11,h+2.55,6.2,.12,2.7,C.wht)});
  for(const[m,l,c]of[[108,10,C.brick],[110,10.2,C.brick],[108.6,12.2,C.brick],[112,-10,C.block],[114,-10.3,C.block],[56,11,C.block]])put(m,l,h=>{box(m,l,h,1.5,.14,1.1,C.wood[1]);for(let k=0;k<4;k++)box(m+.03*(k%2),l,h+.14+k*.26,1.42,.25,1.02,c.map(v=>v*(k%2?1:.86)))});
  put(L-30,-10.5,h=>{for(let k=0;k<7;k++){const q=[0,1,2,3,.5,1.5,2.5][k]*.42,y=k<4?.21:.57;bar(P,at(L-33,-10.5+q,h+y),at(L-27,-10.5+q,h+y),.36,C.conc)}});
  put(L+20,10,h=>{const p=at(L+20,10,h+1.15);for(let k=0;k<8;k++){const t=k/8*6.283;bar(P,[p[0]+Math.cos(t)*.28,p[1]-.45,p[2]+Math.sin(t)*.28],[p[0]+Math.cos(t)*.42,p[1]+.35,p[2]+Math.sin(t)*.42],.3,C.org)}for(const[a,b]of[[-.6,-.4],[.6,-.4],[0,.6]])bar(P,at(L+20+a,10+b,h-.1),at(L+20,10,h+.9),.07,C.blk)});
  // ---- cones: they show the way in and the way out
  const cone=(m,l)=>{const p=at(m,l),h=.02;P.box(p[0],p[1]+h,p[2],.4,.05,.4,ang(m),C.org);for(let k=0;k<4;k++){const R=[.15,.115,.08,.045,.015],n=8,c=k%2?C.wht:C.org;for(let i=0;i<n;i++){const s=i/n*6.2832,t=(i+1)/n*6.2832,q=(a,j)=>[p[0]+Math.cos(a)*R[j],p[1]+h+.05+j*.17,p[2]+Math.sin(a)*R[j]];P.quad(q(t,k),q(s,k),q(s,k+1),q(t,k+1),null,c)}}};
  for(const s of[-1,1])for(const[a,b]of[[18,62],[L+30,F.len-18]])for(let m=a;m<b;m+=few?6:3.6)if(!gone(m,s*(F.hw+.9),1.2))cone(m,s*(F.hw+.9));
  // ---- boards with arrows
  const board=(d,text,places)=>{const m=new T.MeshStandardMaterial({map:arrows(d,text),roughness:.6,vertexColors:true,emissive:0xffffff,emissiveIntensity:0});m.emissiveMap=m.map;m.userData.glow=.5;glow.push(m);const S=new Geo(1,1);for(const[x,y,z,a,w,h]of places){const nx=-Math.cos(a),nz=-Math.sin(a),ux=-Math.sin(a),uz=Math.cos(a),c=(u,v,o)=>[x+ux*u+nx*o,y+v,z+uz*u+nz*o];for(const u of[-w*.36,w*.36])bar(P,c(u,-.5,-.06),c(u,h+1,-.06),.08,C.steel);S.quad(c(-w/2,1,.04),c(w/2,1,.04),c(w/2,1+h,.04),c(-w/2,1+h,.04),[0,0,1,1],[1,1,1],[nx,0,nz]);P.quad(c(w/2,1,0),c(-w/2,1,0),c(-w/2,1+h,0),c(w/2,1+h,0),null,C.steel,[-nx,0,-nz])}add(S.mesh(m,1))};
  const main=(i,l)=>{i=r.w(i);return[r.x[i]-r.tz[i]*l,r.y[i],r.z[i]+r.tx[i]*l,Math.atan2(r.tz[i],r.tx[i])]},fl=(m,l)=>{const p=at(m,l,floor(m,l));return[...p,ang(m)]};
  board(side,'SHORTCUT',[[...main(F.a+15,side*(r.hw+3.8)),5,2.5]]);
  board(0,'',[[...fl(L-20,F.hw+3.4),2,1.6],[...fl(L-20,-F.hw-3.4),2,1.6]]);
  board(0,'JUMP',[[...fl(L-46,(F.hw+3.2)*-side),2.8,1.4]]);
  // ---- light at night
  for(const m of[40,B0+8,B1-6,L-14,L+16,L+44]){const s=m%4<2?1:-1,l=s*(F.hw+3.6);if(gone(m,l,3))continue;const in1=m>B0&&m<B1,h=in1?4.8:6.5;if(!in1){bar(P,at(m,l,floor(m,l)-.3),at(m,l,h),.12,C.steel)}const p=at(m,in1?0:l-s*.4,h-.1);lamp.box(p[0],p[1],p[2],.5,.12,.5,ang(m),[1,1,1]);
    for(let k=-6;k<6;k++)for(let q=-2;q<2;q++){const V=(d,e)=>{const u=m+d-L;return at(m+d,e,.07+(u>-J.up&&u<0?up(u):0))};pool.quad(V(k,q*2.4),V(k,(q+1)*2.4),V(k+1,(q+1)*2.4),V(k+1,q*2.4),[.5+q/4,.5+k/12,.75+q/4,.5+(k+1)/12])}}
  // people of the site stand well away from the track
  if(world.city)for(const[m,l,t]of few?[[60,-8.6,1]]:[[60,-8.4,1],[106,13.6,3],[L+24,12.4,4],[L-34,-13,2]])put(m,l,h=>{const p=at(m,l,h);world.city.person(P,p[0],p[1]+.02,p[2],t,hash(m,8));world.city.tube(P,p[0],p[1]+1.66,p[2],.14,.07,.12,C.yel,0,0,8)});
  // sand: drawn here, light brown with fine grain
  const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),D=x.createImageData(128,128);for(let i=0;i<16384;i++){const g=hash(i,77)*30+hash(i>>3,78)*10-20+7*Math.sin((i%128)/128*12.566+3*Math.sin((i>>7)/128*6.283));D.data.set([205+g,176+g,130+g*.9,255],i*4)}x.putImageData(D,0,0);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;const sm=new T.MeshStandardMaterial({map:t,roughness:1});
  add(P.mesh(world.mProp,3));add(sand.mesh(sm,2));add(lamp.mesh(world.mLamp,0));add(pool.mesh(world.mPool,0))}
