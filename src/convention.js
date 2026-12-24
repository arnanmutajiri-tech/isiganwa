// The hill of the Kigali Convention Centre: the woven dome, the hall, the hotel round its garden, the two office blocks beside
// the square, and the fountain on the square. Outlines are the real ones, heights come from the building height map.
import * as T from '../vendor/three.js';
import {lerp,hash} from './route.js';
const col=new T.Color(),lin=h=>{col.set(h);return[col.r,col.g,col.b]},W1=[1,1,1];
const CREAM=lin('#e2dccd'),STONE=lin('#b9ad98'),GREY=lin('#8f9294'),DARK=lin('#23272a'),STEEL=lin('#c9ced0'),WOOD=lin('#8a5a38'),PALE=lin('#cfc8b8');
// a front drawn twice: by day, and the lamps behind the glass by night. d(day,night) gets both drawing pads
function front(W,H,draw){const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},a=mk(),b=mk(),n=b.getContext('2d');n.fillStyle='#000';n.fillRect(0,0,W,H);draw(a.getContext('2d'),n);const t=c=>{const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.wrapS=x.wrapT=T.RepeatWrapping;x.anisotropy=8;return x};return[t(a),t(b)]}
const lit=(n,x,y,w,h,k)=>{if(hash(k,91)<.58)return;const v=hash(k,92);n.fillStyle=`hsl(${36+v*8} ${70-v*30}% ${38+v*22}%)`;n.fillRect(x,y,w,h)};
const glass=(x,X,Y,w,h,k,hue=200)=>{const v=hash(k,71),g=x.createLinearGradient(0,Y,0,Y+h);g.addColorStop(0,`hsl(${hue+v*8} ${20+v*16}% ${42+v*18}%)`);g.addColorStop(1,`hsl(${hue+4} 24% ${24+v*12}%)`);x.fillStyle=g;x.fillRect(X,Y,w,h)};
const FRONTS={
  // hotel: pale floor bands, windows set back, wooden screens that change place from floor to floor
  hotel:[24,20.4,()=>front(1024,870,(x,n)=>{x.fillStyle='#ded8ca';x.fillRect(0,0,1024,870);for(let f=0;f<6;f++)for(let i=0;i<8;i++){const X=i*128,Y=f*145,k=f*8+i;x.fillStyle='#b8b1a2';x.fillRect(X,Y+20,128,8);glass(x,X+8,Y+28,112,112,k);x.fillStyle='#2a2f32';x.fillRect(X+62,Y+28,4,112);lit(n,X+10,Y+30,108,108,k);const s=hash(i*5+f*3,17)<.5;x.fillStyle='#93633f';x.fillRect(X+(s?8:84),Y+28,36,112);n.fillStyle='#120b06';n.fillRect(X+(s?8:84),Y+28,36,112);x.fillStyle='#6f4930';for(let j=0;j<6;j++)x.fillRect(X+(s?8:84)+j*6,Y+28,2,112)}})],
  // Kigali Heights: long white floor edges with blue glass between them, shops at the bottom
  heights:[24,27,()=>front(1024,1152,(x,n)=>{x.fillStyle='#e6e5df';x.fillRect(0,0,1024,1152);for(let f=0;f<7;f++){const b=f===6,Y=f*158,h=b?204:120;for(let i=0;i<16;i++){const k=f*16+i+300;glass(x,i*64+2,Y+(b?0:38),60,h,k,202);lit(n,i*64+3,Y+(b?2:40),58,h-4,k)}x.fillStyle='#a9aeb0';x.fillRect(0,Y+34,1024,5);if(!b){x.fillStyle='#c9a77f';for(let i=0;i<1024;i+=256)if(hash(f,i)<.5)x.fillRect(i,Y+38,40,120)}}})],
  // the business centre across the road: pale stone frame, tall windows
  kabc:[20,21,()=>front(1024,1075,(x,n)=>{x.fillStyle='#d5cbb8';x.fillRect(0,0,1024,1075);for(let f=0;f<6;f++)for(let i=0;i<8;i++){const X=i*128,Y=f*179,k=f*8+i+700;x.fillStyle='#a89c86';x.fillRect(X+18,Y+24,92,142);glass(x,X+24,Y+30,80,130,k,196);x.fillStyle='#30363a';x.fillRect(X+62,Y+30,4,130);x.fillRect(X+24,Y+110,80,4);lit(n,X+26,Y+32,76,126,k)}})],
  // ground floor of the congress building: tall glass behind slim stone columns
  hall:[18,6,()=>front(1024,341,(x,n)=>{x.fillStyle='#cfc4b0';x.fillRect(0,0,1024,341);for(let i=0;i<16;i++){glass(x,i*64+8,34,50,307,i+900,190);lit(n,i*64+8,36,50,300,i+900)}x.fillStyle='#8d8371';x.fillRect(0,28,1024,8)})],
  // the big hall: upright wooden slats
  slats:[16,8,()=>front(1024,512,(x,n)=>{x.fillStyle='#e3ddd0';x.fillRect(0,0,1024,512);for(let i=0;i<64;i++){const v=hash(i,33);if(i%16<10){x.fillStyle=`hsl(25 38% ${32+v*14}%)`;x.fillRect(i*16+2,70,9,380);n.fillStyle=`hsl(34 80% ${12+v*12}%)`;n.fillRect(i*16+11,70,5,380)}}})]};
const made={},frontMat=(k,out)=>{const t=made[k]=made[k]||FRONTS[k][2](),m=new T.MeshStandardMaterial({map:t[0],emissiveMap:t[1],emissive:0xffffff,emissiveIntensity:0,vertexColors:true,roughness:.42,metalness:.12});m.userData.glow=.7;out.push(m);return m};
// the dome's skin, twelve turns high: pale panes in a woven frame by day, blue, yellow and green light by night
function skin(){return front(2048,1536,(x,n)=>{const R=12,h=128,N=32,w=64;for(let r=0;r<R;r++)for(let i=0;i<N;i++){const X=i*w,Y=r*h,c=(hash(i>>2,r*3+1)*1.6+hash(i>>4,r>>1)*1.8)%3,hue=c<1.45?44:c<2.35?218:108;for(let t=0;t<4;t++){const v=hash(i*4+t,r+11),P=[[X,Y,X+w,Y],[X+w,Y,X+w,Y+h],[X+w,Y+h,X,Y+h],[X,Y+h,X,Y]][t],go=q=>{q.beginPath();q.moveTo(P[0],P[1]);q.lineTo(P[2],P[3]);q.lineTo(X+w/2,Y+h/2);q.closePath();q.fill()};x.fillStyle=`hsl(${c<1.6?34+v*10:205} ${c<1.6?20+v*14:10+v*8}% ${34+v*22}%)`;go(x);n.fillStyle=`hsl(${hue} ${hue===44?92:85}% ${(hue===218?30:32)+v*18}%)`;go(n)}}
  for(const q of[x,n]){q.strokeStyle=q===x?'#d6d2c6':'#0a0a0c';q.lineWidth=3;for(let r=0;r<R;r++)for(let i=0;i<=N;i++){q.beginPath();q.moveTo(i*w,r*h);q.lineTo((i+1)*w,(r+1)*h);q.moveTo((i+1)*w,r*h);q.lineTo(i*w,(r+1)*h);q.stroke()}}})}
// tools to build with a real outline: walls with a front, roofs, name signs. done() puts everything in the scene
function kit(world,Geo,words){const r=world.r,D=r.real,out=[],dx=r.dx||0,dz=r.dz||0,F=new Geo(0,1),geo={},G=k=>geo[k]=geo[k]||new Geo(1,1);
  const low=p=>p.reduce((a,q)=>{const h=r.ground(q[0],q[1]);return[Math.min(a[0],h),Math.max(a[1],h)]},[1e9,-1e9]),land=n=>(D.land||[]).find(l=>l[0]===n),ring=(l,k=0)=>l[3].map((d,i)=>{const a=i/72*Math.PI*2;return[l[1]+dx+Math.cos(a)*(d-k),l[2]+dz+Math.sin(a)*(d-k)]});
  const area=p=>p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a[0]*b[1]-b[0]*a[1]},0);
  // walls round an outline from y0 up to y1. The picture is repeated so that its floors keep their real height
  const walls=(p,y0,y1,k,tint=W1,inside=0)=>{const[w,h]=FRONTS[k];if(area(p)>0!==!!inside)p=[...p].reverse();const g=G(k);let u=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.05)continue;const n=p.length>40?0:Math.max(1,Math.round(l/w*8))/8,u1=n?0:u,u2=n||u+l/w;u=u2;g.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],[u1,1-(y1-y0)/h,u2,1],tint)}};
  const plain=(p,y0,y1,c,inside=0)=>{if(area(p)>0!==!!inside)p=[...p].reverse();p.forEach((a,i)=>{const b=p[(i+1)%p.length];F.quad([a[0],y0,a[1]],[b[0],y0,b[1]],[b[0],y1,b[1]],[a[0],y1,a[1]],null,c)})};
  const roof=(p,y,c)=>{const v=p.map(q=>new T.Vector2(q[0],q[1]));for(const t of T.ShapeUtils.triangulateShape(v,[])){const[a,b,d]=t.map(i=>[p[i][0],y,p[i][1]]),up=(b[0]-a[0])*(d[2]-a[2])-(b[2]-a[2])*(d[0]-a[0])<0;up?F.quad(a,b,d,d,null,c,[0,1,0]):F.quad(b,a,d,d,null,c,[0,1,0])}};
  const crown=(p,y,h,c)=>{plain(p,y,y+h,c);plain(p,y,y+h,c,1)}; // a low wall round the roof, seen from both sides
  const rect=(x,z,w,d,a)=>[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>[x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a)]);
  const sign=(text,a,b,y,h,fg='#ffffff')=>{const g=new Geo(1,0),nx=-(b[1]-a[1]),nz=b[0]-a[0],l=Math.hypot(nx,nz),o=.25/l;g.quad([a[0]+nx*o,y,a[1]+nz*o],[b[0]+nx*o,y,b[1]+nz*o],[b[0]+nx*o,y+h,b[1]+nz*o],[a[0]+nx*o,y+h,a[1]+nz*o],[0,0,1,1]);const m=new T.MeshStandardMaterial({map:words(text,fg),transparent:true,alphaTest:.3,emissive:0xffffff,emissiveIntensity:.3,roughness:.5});m.emissiveMap=m.map;const o2=g.mesh(m,0);o2.updateMatrix();world.root.add(o2)};
  const add=m=>{if(m){m.updateMatrix();m.matrixAutoUpdate=false;world.root.add(m)}},done=()=>{add(F.mesh(world.mProp,3));for(const k in geo)add(geo[k].mesh(frontMat(k,out),3));return out};
  return{r,D,out,dx,dz,F,low,land,ring,area,walls,plain,roof,crown,rect,sign,add,done}}
// office blocks, hotels and flats that people know, with their exact outline: [name on the roof or '', height, front, outline]
export function knownBlocks(world,Geo,{words}){const K=kit(world,Geo,words),{r,D,dx,dz,low,area,walls,plain,roof,crown,sign}=K;if(!(D.block||[]).length)return[];
  for(const[name,h,kind,poly]of D.block||[]){const p=poly.map(([x,z])=>[x+dx,z+dz]),[a,b]=low(p),y=lerp(a,b,.45)+.2;plain(p,a-3,y,STONE);walls(p,y,y+h,kind);crown(p,y+h,1.2,kind==='kabc'?STONE:CREAM);roof(p,y+h,GREY);
    // the name on the long side that a driver sees while coming closer
    let best=null;const q=area(p)>0?[...p].reverse():p;q.forEach((e,i)=>{const f=q[(i+1)%q.length],l=Math.hypot(f[0]-e[0],f[1]-e[1]),m=r.nearest((e[0]+f[0])/2,(e[1]+f[1])/2,3);if(!m||l<4)return;const at=r.w(m.i-10),nx=-(f[1]-e[1])/l,nz=(f[0]-e[0])/l,s=(nx*(r.x[at]-(e[0]+f[0])/2)+nz*(r.z[at]-(e[1]+f[1])/2))/Math.hypot(r.x[at]-(e[0]+f[0])/2,r.z[at]-(e[1]+f[1])/2),v=l*Math.max(0,s);if(!best||v>best[0])best=[v,e,f,l]});
    if(best&&name.length>5){const[,e,f,l]=best,t0=.5-11/l,back=l<24?2.5/l:0,nx=(f[1]-e[1])*back,nz=-(f[0]-e[0])*back,mx=t=>[lerp(e[0],f[0],t)+nx,lerp(e[1],f[1],t)+nz];sign(name.toUpperCase(),mx(t0),mx(1-t0),y+h+1.3,2.7,'#f4f1ea')}}
  return K.done()}
export function conventionArea(world,Geo,{words}){const K=kit(world,Geo,words),{r,out,dx,dz,F,low,land,ring,walls,plain,roof,crown,rect,add}=K;if(!land('Convention dome'))return out;
  // ---- the congress building under the dome
  const base=land('Convention Centre'),dome=land('Convention dome'),bp=ring(base,1),cx=dome[1]+dx,cz=dome[2]+dz,[g0,g1]=low(bp),Y=lerp(g0,g1,.55)+5.6;
  // a wide terrace on glass walls; the hill rises to it, so the lower part is stone
  plain(bp,g0-3,Y-5.6,STONE);walls(bp,Y-5.6,Y,'hall');plain(ring(base,.4),Y-.5,Y+.35,CREAM);roof(bp,Y,PALE);crown(ring(base,1.2),Y,1,CREAM);
  const LL=(lo,la)=>[(lo-29.7)*111320*Math.cos(1.75*Math.PI/180)-r.ox,-(la+1.72)*110574-r.oz],[hx,hz]=LL(30.09475,-1.95492),hall=rect(hx,hz,80,58,.2);
  walls(hall,Y,Y+6.6,'slats');plain(rect(hx,hz,81.5,59.5,.2),Y+6.4,Y+7.3,CREAM);roof(rect(hx,hz,81.5,59.5,.2),Y+7.3,lin('#dedcd4'));plain(rect(hx,hz,60,38,.2),Y+7.3,Y+8.6,GREY);roof(rect(hx,hz,60,38,.2),Y+8.6,PALE);
  // the wing between the dome and the hotel
  for(const[lo,la,w,d]of[[30.09335,-1.95443,56,15],[30.0935,-1.95468,17,44]]){const[x,z]=LL(lo,la),p=rect(x,z,w,d,.12);walls(p,Y-6,Y+10,'hotel');crown(p,Y+10,.9,CREAM);roof(p,Y+10,PALE)}
  // ---- the dome: one ramp that winds up twelve times, each turn a little narrower than the last
  const R=31.5,H=35,TU=12,N=96,S=new Geo(1,1),L=new Geo(0,0),prof=u=>u<.16?lerp(.955,1,Math.sin(u/.16*Math.PI/2)):Math.sqrt(Math.max(0,1-((u-.16)/.86)**2.15)),pt=(u,i,o=0)=>{const a=i/N*Math.PI*2,q=R*prof(Math.min(1,u))+o;return[cx+Math.cos(a)*q,Y+Math.max(0,Math.min(1,u))*H,cz+Math.sin(a)*q]};
  for(let k=-1;k<TU;k++)for(let i=0;i<N;i++){const u=(k+i/N)/TU,v=(k+(i+1)/N)/TU,e=1/TU;if(v+e<=0||u>.965)continue;const a=pt(u,i,.15),b=pt(v,i+1,.15),c=pt(v+e,i+1,-.75),d=pt(u+e,i,-.75),t=(k+1)/TU;
    S.quad(b,a,d,c,[(i+1)/N*2,1-t,i/N*2,1-t+1/TU]);if(u>0){const a1=pt(u,i,-.7),b1=pt(v,i+1,-.7),a2=pt(u,i,.95),b2=pt(v,i+1,.95),up=(q,h)=>[q[0],q[1]+h,q[2]];F.quad(b2,a2,up(a2,.3),up(b2,.3),null,STEEL);F.quad(up(b2,.3),up(a2,.3),up(a1,.3),up(b1,.3),null,PALE,[0,1,0]);F.quad(a2,b2,b1,a1,null,GREY,[0,-1,0]);
      if(i%2===0){const m=pt((u+v)/2,i+.5,1.05);L.box(m[0],m[1]+.3,m[2],.34,.22,.34,i/N*6.283,W1)}}}
  const cap=.965,ct=Y+cap*H;for(let i=0;i<N;i+=4){const a=pt(cap,i),b=pt(cap,i+4);F.quad([b[0],ct,b[2]],[a[0],ct,a[2]],[cx,ct+2.2,cz],[cx,ct+2.2,cz],null,STEEL)}F.box(cx,ct+1.8,cz,.22,8,.22,0,STEEL);for(const q of[0,2.1,4.2])F.box(cx+Math.cos(q)*1.6,ct+1,cz+Math.sin(q)*1.6,.12,3.4,.12,0,STEEL);
  const[td,tn]=skin(),mS=new T.MeshStandardMaterial({map:td,emissiveMap:tn,emissive:0xffffff,emissiveIntensity:0,roughness:.5,metalness:.05,envMapIntensity:.7,vertexColors:true});mS.userData.glow=1.25;out.push(mS);
  // ---- the hotel: a shield-shaped ring round a garden
  const ho=land('Radisson Blu'),o1=ring(ho,.5),i1=ring(ho,17),[h0,h1]=low(o1),hb=lerp(h0,h1,.5)+.4,ht=hb+22;
  plain(o1,h0-3,hb+1.6,STONE);walls(o1,hb+1.6,ht,'hotel');walls(i1,hb-2,ht,'hotel',W1,1);for(let i=0;i<72;i++){const j=(i+1)%72,q=(p,y)=>[p[0],y,p[1]];F.quad(q(i1[i],ht),q(i1[j],ht),q(o1[j],ht),q(o1[i],ht),null,PALE,[0,1,0])}crown(o1,ht,1.1,CREAM);crown(i1,ht,1.1,CREAM);
  // ---- the square where the roundabout was: a round fountain on light paving
  const[fx,fz]=[43660-r.ox,25825-r.oz],fy=r.ground(fx,fz),W=lin('#5f8f9c');const ringAt=(r0,r1,y0,y1,c,n=40)=>{for(let i=0;i<n;i++){const s=i/n*6.283,t=(i+1)/n*6.283,P=(q,a,y)=>[fx+Math.cos(a)*q,y,fz+Math.sin(a)*q];F.quad(P(r0,t,y0),P(r0,s,y0),P(r1,s,y1),P(r1,t,y1),null,c)}};
  ringAt(9.6,9.6,fy-1.5,fy+.7,CREAM);ringAt(9.6,8.9,fy+.7,fy+.7,CREAM);ringAt(8.9,8.9,fy+.7,fy+.4,CREAM);ringAt(8.9,.01,fy+.45,fy+.45,W);const J=new Geo(0,0);for(let i=0;i<13;i++){const a=i/12*6.283,q=i<12?5.8:0,h=i<12?3.2:6.4,x=fx+Math.cos(a)*q,z=fz+Math.sin(a)*q;for(const o of[0,1.571]){const c=Math.cos(o)*.16,s=Math.sin(o)*.16;for(const k of[1,-1])J.quad([x-c*k,fy+.4,z-s*k],[x+c*k,fy+.4,z+s*k],[x+c*k*.25,fy+h,z+s*k*.25],[x-c*k*.25,fy+h,z-s*k*.25])}}
  // pale rings in the paving
  const A=new Geo(0,1);for(const[r0,r1,c]of[[9,16,'#b3a999'],[16,17.5,'#8c6a56'],[17.5,25,'#aaa090'],[25,33,'#b3a999'],[33,34.5,'#8c6a56'],[34.5,42,'#aaa090'],[42,49,'#b3a999'],[49,50.5,'#8a8175']])for(let i=0;i<72;i++){const P=(q,j)=>{const a=j/72*6.28319,x=fx+Math.cos(a)*q,z=fz+Math.sin(a)*q;return[x,r.ground(x,z)+.07,z]};A.quad(P(r0,i+1),P(r1,i+1),P(r1,i),P(r0,i),null,lin(c),[0,1,0])}
  add(A.mesh(world.mPaint,2));add(S.mesh(mS,3));add(L.mesh(world.mLamp,0));add(J.mesh(new T.MeshBasicMaterial({color:0xdfeff5,transparent:true,opacity:.5,depthWrite:false}),0));
  return K.done()}
