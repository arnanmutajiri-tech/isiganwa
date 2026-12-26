// Streets matched to photos and drone clips that a friend of Arnan's took and gave to this game (December 2026): the office
// house with the arched roof in Nyarutarama and the tall trees along KG 9 Avenue, the corner at Kisimenti, the palm strip on KN 5 Road,
// the shopping blocks of the city centre, the car-free street by night and a supermarket in Kimironko. No brand names.
import * as T from '../vendor/three.js';
import {lerp,hash} from './route.js';
import {kit,front,glass,lit,FRONTS,OWN} from './convention.js';
import {leafy,palms} from './where.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},W1=[1,1,1];
const WHITE=lin('#e9e8e3'),CREAM=lin('#e4d9c0'),GREY=lin('#8f9294'),DARK=lin('#25282b'),VAULT=lin('#7d8387'),STONE=lin('#b9ad98'),STEEL=lin('#c4cacf'),RAIL=lin('#9db4b8'),ORANGE=lin('#cf8a4e'),PALEOR=lin('#ecc79a'),SLAT=lin('#8a6a4e'),BLUE=lin('#3f86bd'),RED=lin('#b3202a'),BED=['#35551f','#385923','#31501d'].map(lin);

const STREET=[[-95,246],[-108,133],[-117,65],[-124,-14]]; // the middle of the car-free street, from the letters to the north

// ---- which road is this, and where on it
const known=(r,n)=>!!r.real&&!!(r.real.block||[]).some(b=>b[0]===n);
const convention=r=>r.n===519&&known(r,'Kigali Heights'),nyaru=r=>r.n===1063&&known(r,'MTN Centre'),remera=r=>r.n===966&&!!r.real&&!!(r.real.land||[]).some(l=>l[0]==='BK Arena');
// KN 5 Road is a dual carriageway: the green strip with the palms lies between our lanes and the other ones: 1 = on the right, -1 = on the left
export const palmStrip=(r,i)=>convention(r)?(i=r.w(i),+(i>=502||i<=34)):palms(r,r.w(i));
// KG 9 Avenue runs between tall dark trees
export const shady=(r,i,s)=>nyaru(r)?(i=r.w(i),i>=790||i<=150):leafy(r,r.w(i),s);
// nothing grows between the road and the KIGALI letters, so that drivers see them
// and in Musanze neither on the forecourts of the main street nor before the Food Court and the petrol station
export const openView=(r,i,s)=>r.n===858?s<0&&known(r,'Centenary House')&&(i=r.w(i),i>=757&&i<=768):r.n===703&&known(r,'Goico Plaza')?(i=r.w(i),s<0?i>=634&&i<=674||i<=80&&i%16!==9:i>=636&&i<=664||i>=48&&i<=64):r.n===461&&(r.real?.bus||[]).some(b=>b[2]==='Kwanyiranuma')&&(i=r.w(i),i<=67||i>=439||i>=116&&i<=204||i>=208&&i<=250);
// the planted strip along one piece of road: ground cover, royal palms, in a row
export function strip(world,G,tree,at0,i,hw,s=1){const r=world.r,at=(i,l)=>at0(i,s*l),Q=(a,b,c,d,...e)=>s>0?G.quad(a,b,c,d,...e):G.quad(d,c,b,a,...e);for(let k=0;k<2;k++){const a=at(i,hw),b=at(i+1,hw),q=(l,t)=>{const A=at(i,l),B=at(i+1,l);return[lerp(A[0],B[0],t),lerp(A[1],B[1],t),lerp(A[2],B[2],t)]},t0=k/2,t1=(k+1)/2;for(let m=0;m<3;m++){const l0=hw+.3+m*1.15,l1=l0+1.15,c=BED[hash(i*6+k*3+m,71)*3|0].map(v=>v*(.92+.2*hash(i*6+k*3+m,72))),up=(p,h)=>[p[0],p[1]+h,p[2]],h=.24;Q(up(q(l0,t0),h),up(q(l1,t0),h),up(q(l1,t1),h),up(q(l0,t1),h),null,c,[0,1,0])}}
  for(let k=0;k<5;k++){const l=hw+.6+hash(i*5+k,74)*2.6,[x,y,z]=at(i,l),[X,,Z]=at(i+1,l),t=(k+hash(i*5+k,75))/5;world.plant(tree,'grass',lerp(x,X,t),y+.1,lerp(z,Z,t),.2+.16*hash(i*5+k,76),k,.8)}
  if(i%2===0){const[x,y,z]=at(i,hw+2);world.plant(tree,'palm',x,y,z,.62+.16*hash(i,73),i*1.3)}}

// ---- fronts
Object.assign(FRONTS,{
  // shopping blocks in the city centre: a cream frame, dark glass, balconies with glass rails, brown slats at the corner, shops below
  frame:[24,14,()=>front(1024,597,(x,n)=>{x.fillStyle='#e2d8c3';x.fillRect(0,0,1024,597);for(let f=0;f<4;f++){const Y=f*149.3,b=f===3;for(let i=0;i<8;i++){const X=i*128,k=f*8+i+11000,bal=!b&&i%4===1;x.fillStyle='#2d3336';x.fillRect(X+(i%2?0:10),Y+24,118,b?125:112);glass(x,X+(i%2?3:13),Y+28,112,b?121:104,k,205);x.fillStyle='rgba(22,28,32,.45)';x.fillRect(X+(i%2?3:13),Y+28,112,b?121:104);lit(n,X+(i%2?3:13),Y+30,112,b?117:100,k);x.fillStyle='#24292c';for(const u of[38,76])x.fillRect(X+u,Y+28,3,b?121:104);x.fillRect(X+4,Y+62,120,3);
        if(bal||!b&&i%4===2){x.fillStyle='rgba(150,190,196,.85)';x.fillRect(X,Y+92,128,42);x.fillStyle='#c9ced0';x.fillRect(X,Y+90,128,4)}if(b){x.fillStyle=['#2f6d99','#b0402f','#e0b83a','#3c7f58','#e6e2d6','#26292c'][hash(k,5)*6|0];x.fillRect(X+4,Y+6,120,22)}else if(hash(k,7)<.3){x.fillStyle=['#dfe3e4','#3d78a8','#c9a24a'][hash(k,8)*3|0];x.fillRect(X+20,Y+8,84,14)}}
      if(!b)for(const X of[0]){x.fillStyle='#5b4636';x.fillRect(X,Y,58,149.5);x.fillStyle='#a58667';for(let j=0;j<7;j++)x.fillRect(X+2+j*8,Y,4,149.5);n.fillStyle='#000';n.fillRect(X,Y,58,149)}}})],
  // the white block beside it: orange panels, ribbon windows, white balconies
  panel:[20,12,()=>front(1024,614,(x,n)=>{x.fillStyle='#ebe9e3';x.fillRect(0,0,1024,614);for(let f=0;f<4;f++)for(let i=0;i<8;i++){const X=i*128,Y=f*153.5,k=f*8+i+11100,b=f===3;if(!b&&i%4===3){x.fillStyle='#c4683a';x.fillRect(X+10,Y,108,153.5);x.fillStyle='#a9552c';for(let j=1;j<4;j++)x.fillRect(X+10,Y+j*38,108,2);continue}glass(x,X+6,Y+36,116,b?117:86,k,205);x.fillStyle='rgba(20,30,36,.3)';x.fillRect(X+6,Y+36,116,b?117:86);lit(n,X+6,Y+38,116,b?113:82,k);x.fillStyle='#4a5054';x.fillRect(X+62,Y+36,4,b?117:86);if(b){x.fillStyle=['#1f5fa8','#e6e2d6','#b0402f','#2f7f8c'][hash(k,5)*4|0];x.fillRect(X+4,Y+8,120,24)}}})],
  // shops painted blue
  bluehouse:[16,7.2,()=>front(1024,461,(x,n)=>{x.fillStyle='#3f86bd';x.fillRect(0,0,1024,461);x.fillStyle='#e2b94c';x.fillRect(0,208,1024,16);for(let i=0;i<8;i++){const X=i*128,k=i+11200;glass(x,X+22,54,84,118,k,205);x.fillStyle='#e9ecee';x.fillRect(X+62,54,5,118);lit(n,X+22,56,84,114,k);x.fillStyle=['#20262a','#7d2a24','#2a4a63'][hash(k,5)*3|0];x.fillRect(X+8,276,112,185);glass(x,X+16,290,96,171,k+20,200);lit(n,X+16,292,96,167,k+20);x.fillStyle='#f0eee6';x.fillRect(X+6,236,116,34)}})],
  // offices in white bands with black glass
  bands:[24,17,()=>front(1024,725,(x,n)=>{x.fillStyle='#eceae4';x.fillRect(0,0,1024,725);for(let f=0;f<5;f++)for(let i=0;i<12;i++){const X=i*85.4,Y=f*145,k=f*12+i+11300;glass(x,X,Y+44,86,101,k,210);x.fillStyle='rgba(14,18,22,.62)';x.fillRect(X,Y+44,86,101);lit(n,X+3,Y+48,80,92,k);x.fillStyle='#1c2023';x.fillRect(X,Y+44,4,101);x.fillStyle='#b9bdbd';x.fillRect(X,Y+76,86,4)}})],
  // flats: pale grey frames, deep balconies in between
  greyflats:[22,20,()=>front(1024,931,(x,n)=>{x.fillStyle='#b7b3ac';x.fillRect(0,0,1024,931);for(let f=0;f<6;f++)for(let i=0;i<8;i++){const X=i*128,Y=f*155,k=f*8+i+11400;if(i%4===3){x.fillStyle='#8c8780';x.fillRect(X,Y,128,155);glass(x,X+44,Y+40,40,74,k,205);lit(n,X+44,Y+42,40,70,k);continue}x.fillStyle='#4b4a48';x.fillRect(X+8,Y+18,112,130);glass(x,X+26,Y+40,76,108,k,208);x.fillStyle='rgba(20,24,28,.4)';x.fillRect(X+26,Y+40,76,108);lit(n,X+26,Y+42,76,104,k);x.fillStyle='#d8d5ce';x.fillRect(X+8,Y+108,112,40);x.fillStyle='#8f8b84';x.fillRect(X+8,Y+104,112,5)}})],
  // the orange house at Kisimenti: a balcony with a pale edge along every floor
  balcony:[20,15.6,()=>front(1024,799,(x,n)=>{x.fillStyle='#d08a50';x.fillRect(0,0,1024,799);for(let f=0;f<5;f++)for(let i=0;i<8;i++){const X=i*128,Y=f*160,k=f*8+i+11500,b=f===4;if(b){x.fillStyle='#4a3a2e';x.fillRect(X,Y,128,160);glass(x,X+10,Y+40,108,120,k,200);lit(n,X+10,Y+42,108,116,k);x.fillStyle=['#26292c','#b0402f','#e6e2d6','#2f6d99'][hash(k,5)*4|0];x.fillRect(X+6,Y+8,116,28);continue}x.fillStyle='#7a4c2b';x.fillRect(X,Y+20,128,90);glass(x,X+18,Y+30,92,80,k,205);lit(n,X+18,Y+32,92,76,k);x.fillStyle='#4b2f1c';x.fillRect(X+62,Y+30,4,80);x.fillStyle='#ecc58f';x.fillRect(X,Y+104,128,46);x.fillStyle='#b8743f';x.fillRect(X,Y+148,128,6)}})],
  // black glass between two pale pillars
  black:[20,24.7,()=>front(1024,1265,(x,n)=>{for(let f=0;f<7;f++)for(let i=0;i<10;i++){const X=i*102.4,Y=f*180.7,k=f*10+i+11600;glass(x,X,Y,103,181,k,212);x.fillStyle='rgba(10,12,15,.6)';x.fillRect(X,Y,103,181);lit(n,X+4,Y+6,95,168,k);x.fillStyle='#0f1113';x.fillRect(X,Y,4,181);x.fillRect(X,Y,103,5);x.fillStyle='rgba(255,255,255,.05)';x.fillRect(X+8,Y+10,34,160)}})],
  // a supermarket by night: bright shelves behind the glass
  shelves:[14,3.5,()=>front(1024,256,(x,n)=>{x.fillStyle='#24282a';x.fillRect(0,0,1024,256);const shelf=(g,k0)=>{for(let i=0;i<8;i++){const X=i*128+6;g.fillStyle='#e8e2cf';g.fillRect(X,44,116,206);for(let s=0;s<5;s++){for(let j=0;j<14;j++){const v=hash(j+s*14,i+k0);g.fillStyle=`hsl(${[8,32,46,46,205,95,0][v*7|0]} ${v*7%1<.35?12:46}% ${40+(v*13%1)*34}%)`;{const w=hash(j+s*14,i+k0+9)*10;g.fillRect(X+3+j*8,54+s*40+w,6.8,28-w)}}g.fillStyle='#8d8674';g.fillRect(X,82+s*40,116,4)}}};shelf(x,5);x.fillStyle='rgba(30,36,40,.35)';x.fillRect(0,44,1024,206);shelf(n,5);n.fillStyle='rgba(0,0,0,.25)';n.fillRect(0,0,1024,256);for(const g of[x,n]){g.fillStyle=g===x?'#1b1e20':'#000';for(let i=0;i<=8;i++)g.fillRect(i*128-4,40,8,216);g.fillRect(0,40,1024,6);g.fillStyle='#d98a35';g.fillRect(0,4,560,34);g.fillStyle='#4d9fb0';g.fillRect(560,4,464,34)}})]});

// the house with the arched roof on KG 9 Avenue: white bands and black glass, a grey half-barrel along the middle, its end closed by a
// black half circle in a white bow, flat roofs left and right and a dark stair tower by the road
OWN['-174.4,-459.5']=archHouse;
function archHouse(K,p,y,h){const{F,plain,walls,roof,crown,inset}=K,top=y+h,[a,b,c,d]=p;walls(p,y,top,'bands');roof(p,top,GREY);crown(p,top,1,WHITE);for(let f=1;f<5;f++){const e=inset(p,-.55),q=y+f*3.4;plain(e,q-.2,q+.45,WHITE);roof(e,q+.45,WHITE);roofDown(F,e,q-.2,lin('#a9a7a1'))}
  // u from a to b (the street side is a), v from the south front to the north one
  const at=(u,v,q)=>[lerp(lerp(a[0],b[0],u),lerp(d[0],c[0],u),v),q,lerp(lerp(a[1],b[1],u),lerp(d[1],c[1],u),v)],U=[.16,.84],R=7.6,N=18,arc=(t,o=0)=>{const m=t*Math.PI;return[lerp(U[0],U[1],.5-Math.cos(m)*(.5+o*.02)),top+Math.sin(m)*(R+o)]};
  for(let i=0;i<N;i++){const[u0,h0]=arc(i/N),[u1,h1]=arc((i+1)/N),mid=arc((i+.5)/N);for(let k=0;k<6;k++){const v0=k/6*1.04-.02,v1=(k+1)/6*1.04-.02,q=[at(u0,v0,h0),at(u1,v0,h1),at(u1,v1,h1),at(u0,v1,h0)],n=[at(.6,0,0)[0]-at(.5,0,0)[0],0,at(.6,0,0)[2]-at(.5,0,0)[2]],s=(mid[0]-.5)*8,cc=VAULT.map(v=>v*(k%2?1:.93));K.quad(q[0],q[1],q[2],q[3],cc,[n[0]*s,1,n[2]*s])}
    for(const[v,s]of[[-.021,1],[1.021,-1]]){const nz=[(a[0]-d[0])*s,0,(a[1]-d[1])*s];K.quad(at(u0,v,top),at(u1,v,top),at(u1,v,h1),at(u0,v,h0),i%3?DARK:lin('#3a4a55'),nz);
      const o0=arc(i/N,1.1),o1=arc((i+1)/N,1.1),e=.012*s,V=v-e;K.quad(at(u0,V,h0-.3),at(u1,V,h1-.3),at(o1[0],V,o1[1]),at(o0[0],V,o0[1]),WHITE,nz);K.quad(at(o0[0],V,o0[1]),at(o1[0],V,o1[1]),at(o1[0],V+.05*s,o1[1]),at(o0[0],V+.05*s,o0[1]),WHITE,[0,1,0])}}
  const t=[at(.015,.04),at(.14,.04),at(.14,.3),at(.015,.3)].map(q=>[q[0],q[2]]);plain(t,y,top+4.6,DARK);roof(t,top+4.6,GREY);crown(t,top+4.6,.6,WHITE);const e=inset(p,-3);plain([e[0],e[3],p[3],p[0]].map(q=>q),y+3.6,y+4,WHITE)}
export const roofDown=(F,p,y,c)=>{for(const t of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(q[0],q[1])),[])){const[a,b,d]=t.map(i=>[p[i][0],y,p[i][1]]);const up=(b[0]-a[0])*(d[2]-a[2])-(b[2]-a[2])*(d[0]-a[0])<0;up?F.quad(b,a,d,d,null,c,[0,-1,0]):F.quad(a,b,d,d,null,c,[0,-1,0])}};

// what a street builder needs: take a plain house away, put a real one there, and find the side that looks at the road
export function builder(world,K){const{r,dx,dz,rect,plain,walls,roof,crown,inset,F}=K;
  // take the plain house at this spot out of the map, so that the real one can stand there
  const take=(x,z,m=14)=>{for(const a of world.city.bl.values())for(let i=a.length;i--;)if(Math.hypot(a[i].x-x-dx,a[i].z-z-dz)<m)a.splice(i,1)};
  // a block on its true outline: floors stand out a little, a dark band or a pale wall round the roof
  const block=(x,z,w,d,a,h,kind,{m=14,floors=0,edge=WHITE,top=WHITE,band=0,rim=1.1,high=0}={})=>{take(x,z,m);const p=rect(x+dx,z+dz,w,d,a),g=p.map(q=>r.ground(q[0],q[1])),near=high?null:r.nearest(x+dx,z+dz,3),y=high?lerp(Math.min(...g),Math.max(...g),.6):near?Math.max(Math.min(r.y[near.i]+.2,Math.max(...g)+.6),Math.min(...g)):Math.max(...g);plain(p,Math.min(...g)-1.5,y,STONE);walls(p,y,y+h,kind);roof(p,y+h,GREY);
    for(let f=1;f<floors;f++){const e=inset(p,-.45),q=y+h*f/floors;plain(e,q-.18,q+.22,edge);roof(e,q+.22,edge);roofDown(F,e,q-.18,edge.map(v=>v*.7))}
    if(band){const e=inset(p,-1.1);plain(e,y+h,y+h+band,top);roof(e,y+h+band,GREY);roofDown(F,e,y+h,top.map(v=>v*.6))}else if(rim)crown(p,y+h,rim,top);return{p,y}};
  // the edge of an outline that looks at the road: its ends, and the way out of the wall
  const facing=p=>{let b=null;p.forEach((s,i)=>{const e=p[(i+1)%p.length],m=[(s[0]+e[0])/2,(s[1]+e[1])/2],n=r.nearest(m[0],m[1],3);if(n&&(!b||n.d<b.d)){const l=Math.hypot(e[0]-s[0],e[1]-s[1]);let nx=(e[1]-s[1])/l,nz=-(e[0]-s[0])/l;const c=p.reduce((t,q)=>[t[0]+q[0]/p.length,t[1]+q[1]/p.length],[0,0]);if((m[0]-c[0])*nx+(m[1]-c[1])*nz<0){nx=-nx;nz=-nz}b={d:n.d,s,e,l,nx,nz}}});return b};
  const side=(i,l)=>{i=r.w(i);return[r.x[i]-r.tz[i]*l,r.z[i]+r.tx[i]*l]};
  return{take,block,facing,side}}

export function streets(world,Geo,{words}){const r=world.r,D=r.real;if(!D||!world.city)return[];const city=known(r,'Centenary House'),kim=known(r,'Kimironko Market');if(!city&&!kim&&!nyaru(r)&&!remera(r))return[];
  const K=kit(world,Geo,words),{F,out,dx,dz,add}=K,dimWarm=new T.MeshStandardMaterial({color:0xfff1d2,emissive:0xffd9a0,emissiveIntensity:0,roughness:.5});dimWarm.userData.glow=2.2;let lamps=null;const lampGeo=()=>lamps=lamps||new Geo(0,0);
  const{take,block,facing,side}=builder(world,K);
  if(nyaru(r)){ // the red and white mast among the trees on the other side of the avenue
    const[x,z]=side(907,-34),y=r.ground(x,z),H=30,n=10,w=t=>lerp(1.5,.35,t);for(let k=0;k<n;k++){const c=k%2?WHITE:RED,y0=y+H*k/n,h=H/n,a=w(k/n);for(const[u,v]of[[1,1],[1,-1],[-1,1],[-1,-1]])F.box(x+u*a,y0-(k?0:1),z+v*a,.16,h+(k?0:1),.16,0,c);for(const s of[1,-1]){F.box(x,y0+h-.1,z+s*a,2*a,.1,.08,0,c);F.box(x+s*a,y0+h-.1,z,.08,.1,2*a,0,c);const A=[x-a,y0,z+s*a],B=[x+a,y0+h,z+s*a];for(const o of[0,1]){const q=o?[A,[A[0],A[1]+.2,A[2]],[B[0],B[1]+.2,B[2]],B]:[B,[B[0],B[1]+.2,B[2]],[A[0],A[1]+.2,A[2]],A];F.quad(...q,null,c)}}}for(let k=0;k<3;k++){const a=k*2.1;F.box(x+Math.cos(a)*.8,y+H-4,z+Math.sin(a)*.8,.3,2.2,.3,a,WHITE)}}
  if(remera(r)){ // Kisimenti: the orange house with its balconies, and the black glass block between two pale pillars
    block(-163,4,36.7,34.8,.346,15.6,'balcony',{m:12,floors:5,edge:PALEOR,top:ORANGE});
    const b=block(-142.2,-62.1,39.7,20.8,.291,24.7,'black',{m:12,top:DARK,band:.9}),f=facing(b.p),yy=b.y;for(const t of[.3,.74]){const x=lerp(f.s[0],f.e[0],t)+f.nx*.35,z=lerp(f.s[1],f.e[1],t)+f.nz*.35;F.box(x,yy,z,1.9,24.7,1,Math.atan2(f.e[1]-f.s[1],f.e[0]-f.s[0]),WHITE)}}
  if(city){ // KN 2 Avenue in the shopping quarter
    block(68.3,-601.5,27.8,18,2.463,11.6,'panel',{floors:4,edge:WHITE});block(-118.4,-755.8,24.3,12.9,0,7.2,'bluehouse',{m:9,top:BLUE});block(-152.5,-762.4,26,15.7,-2.942,10.6,'panel',{m:9,floors:4});block(-475.2,-675.5,43.3,21.5,-.487,14,'frame',{floors:4,edge:CREAM,top:DARK,band:1.5});
    carFree(world,Geo,K,lampGeo())}
  if(kim){ // a supermarket near the bus stop of that name: bright shelves, a roof of slats over the door, orange letters above it
    const{p,y}=block(-23.6,80.1,20.5,11.3,-1.215,5.2,'panel',{m:6,top:DARK}),f=facing(p),ux=(f.e[0]-f.s[0])/f.l,uz=(f.e[1]-f.s[1])/f.l,at=(u,o,h)=>[f.s[0]+ux*u+f.nx*o,h,f.s[1]+uz*u+f.nz*o],w0=f.l*.14,w1=f.l*.86,n=[f.nx,0,f.nz],an=Math.atan2(uz,ux);
    const q=[at(w0,.5,y-.3),at(w1,.5,y-.3),at(w1,.5,y+3.5),at(w0,.5,y+3.5)];K.wallQuad('shelves',q,n);for(const u of[w0,w1])K.quad(at(u,0,y-.3),at(u,.5,y-.3),at(u,.5,y+3.5),at(u,0,y+3.5),DARK,u===w0?[-ux,0,-uz]:[ux,0,uz]);
    for(let i=0;i<=16;i++){const[x,,z]=at(lerp(w0-.6,w1+.6,i/16),1.5,0);F.box(x,y+3.85,z,.1,.16,2.6,an,SLAT)}for(const o of[.5,2.7]){const[x,,z]=at((w0+w1)/2,o,0);F.box(x,y+3.7,z,w1-w0+1.4,.16,.12,an,DARK)}
    const g=new Geo(1,0),s=[at(w0+.6,.9,y+4.1),at(w1-.6,.9,y+4.1),at(w1-.6,.9,y+5.9),at(w0+.6,.9,y+5.9)],fl=(s[1][0]-s[0][0])*n[2]*-1+(s[1][2]-s[0][2])*n[0]<0;const t=words('SUPERMARKET','#ff9a3c'),m=new T.MeshStandardMaterial({map:t,emissiveMap:t,emissive:0xffffff,emissiveIntensity:.2,transparent:true,alphaTest:.3,roughness:.5});m.userData.glow=1.5;out.push(m);fl?g.quad(s[1],s[0],s[3],s[2],[0,0,1,1]):g.quad(s[0],s[1],s[2],s[3],[0,0,1,1]);add(g.mesh(m,0))}
  if(lamps){out.push(dimWarm);add(lamps.mesh(dimWarm,0))}
  return K.done()}

// The car-free street by the KIGALI letters: a path of orange bricks, pale slabs in the grass, a row of tall royal palms with a clipped
// hedge, stone benches, and round lamps on both sides
function carFree(world,Geo,K,L){const{r,F,dx,dz,add}=K,LINE=STREET.map(([x,z])=>[x+dx,z+dz]),len=[0];LINE.forEach((p,i)=>{if(i)len.push(len[i-1]+Math.hypot(p[0]-LINE[i-1][0],p[1]-LINE[i-1][1]))});const all=len[len.length-1];
  const P=(s,l)=>{let i=1;while(i<LINE.length-1&&len[i]<s)i++;const a=LINE[i-1],b=LINE[i],d=len[i]-len[i-1],t=(s-len[i-1])/d,u=[(b[0]-a[0])/d,(b[1]-a[1])/d];return[a[0]+u[0]*(s-len[i-1])-u[1]*l,a[1]+u[1]*(s-len[i-1])+u[0]*l,Math.atan2(u[1],u[0])]};
  for(const m of[world.city.bl,world.city.tr])for(const a of m.values())for(let i=a.length;i--;){const o=a[i],x=o.x??o[0],z=o.z??o[1];for(let s=0;s<=all;s+=4){const p=P(s,2);if(Math.hypot(p[0]-x,p[1]-z)<(o.x==null?8:7.5)){a.splice(i,1);break}}}
  const A=new Geo(0,1),Tr=new Geo(1,1),Pv=new Geo(1,0),SL=lin('#b9b2a2'),GR=lin('#4f7a2c'),ED=lin('#8f5a37'),q=(s,l,h=.1)=>{const[x,z]=P(s,l);return[x,r.ground(x,z)+h,z]},flat=(s0,s1,l0,l1,c,h)=>A.quad(q(s0,l0,h),q(s0,l1,h),q(s1,l1,h),q(s1,l0,h),null,c,[0,1,0]);
  for(let s=0;s+2<=all;s+=2){Pv.quad(q(s,-3.5),q(s,3.5),q(s+2,3.5),q(s+2,-3.5),[0,s/2.1,7/2.1,(s+2)/2.1],W1,[0,1,0]);for(const l of[-3.9,3.5])flat(s,s+2,l,l+.4,ED,.11);flat(s,s+2,3.9,7.3,GR,.09);if(hash(s,83)<.97)for(const l of[4.2,5.25,6.3])flat(s+.3,s+1.2,l,l+.72,SL.map(v=>v*(.9+.2*hash(s+l,84))),.12);
    const[x,z,a]=P(s+1,8.3);F.box(x,r.ground(x,z)-.2,z,2.05,1.05,1.1,a,lin('#35551f').map(v=>v*(.85+.3*hash(s,85))))}
  for(let s=4;s<all;s+=9){const[x,z]=P(s,9.6);world.plant(Tr,'palm',x,r.ground(x,z),z,1.05+.15*hash(s,86),s);if(s%2){const[u,v,a]=P(s+3,7.3);F.box(u,r.ground(u,v)-.1,v,1.8,.55,.5,a,SL)}}
  for(let s=2,k=0;s<all;s+=10,k++){const[x,z]=P(s,k%2?-4.6:7.6),y=r.ground(x,z);F.box(x,y-.3,z,.12,4.5,.12,0,DARK);for(let j=0;j<6;j++){const t=j/6*6.283,e=(j+1)/6*6.283,g=(v,a)=>[x+Math.cos(a)*[.1,.3,.27,.04][v],y+[4.2,4.45,4.7,4.95][v],z+Math.sin(a)*[.1,.3,.27,.04][v]];for(let v=0;v<3;v++)L.quad(g(v,e),g(v,t),g(v+1,t),g(v+1,e),null,W1)}}
  // shelters of dark slats with a bench inside, and one closed black stall, from the photos of the street by night
  for(let s=30,k=0;s<all;s+=46,k++){const[x,z,a]=P(s,-7.2),y=Math.max(r.ground(x,z),...[-2,2].map(d=>{const q=P(s+d,-7.2);return r.ground(q[0],q[1])})),co=Math.cos(a),si=Math.sin(a),box=(u,o,h,w,H,d,c)=>F.box(x+co*u-si*o,y+h,z+si*u+co*o,w,H,d,a,c);if(k%4===2){box(0,0,-.3,3.6,2.9,2.4,DARK);for(let j=0;j<11;j++)for(const o of[-1.23,1.23])box(0,o,.1+j*.23,3.3,.05,.06,GREY);box(0,0,2.6,3.9,.12,2.8,GREY);continue}
    for(const u of[-2,2])for(const o of[-1.4,1.4])box(u,o,-.4,.14,3.1,.14,DARK);for(let j=0;j<15;j++)box(-2.05+j*.293,0,2.72,.09,.16,3.2,SLAT);for(const o of[-1.4,1.4])box(0,o,2.6,4.4,.14,.12,DARK);for(let j=0;j<8;j++)box(0,-1.42,.35+j*.27,4,.1,.06,SLAT);box(0,-.85,.38,3.4,.1,.6,SLAT);for(const u of[-1.4,1.4])box(u,-.85,-.2,.12,.6,.5,DARK)}
  add(Pv.mesh(world.mSide,2));add(A.mesh(world.mPaint,2));add(Tr.mesh(world.mTree,1))}
