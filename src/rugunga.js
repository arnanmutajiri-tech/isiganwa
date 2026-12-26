// Murugunga: KK 2 Avenue along the foot of the hill between Kiyovu and Gikondo, from a friend's video of 26 December 2026.
// The street, its bends and the bus stop follow the map. The order of the houses is the order in the video; their exact spots are our guess.
// Building sites, hoardings, names of companies and people in the video are left out.
import * as T from '../vendor/three.js';
import {lerp,hash} from './route.js';
import {kit,front,glass,lit,FRONTS} from './convention.js';
import {builder} from './streets.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
const WHITE=lin('#eceae2'),GREY=lin('#8f9498'),STEEL=lin('#8b9195'),TILE=lin('#5d5a58'),RED=lin('#9a5a40'),CREAM=lin('#d9c7a2'),DARK=lin('#2a2e31'),STONE=lin('#8d7c66'),BLUE=lin('#3a5a78'),GRASS=lin('#3f6424'),TAN=lin('#b3a084');
const stones=(x,Y,H,W,k0)=>{x.fillStyle='#5d5245';x.fillRect(0,Y,W,H);for(let j=0;j*17<H;j++)for(let i=-1;i*25<W;i++){const k=j*40+i+k0,v=hash(k,3),X=i*25+(j%2)*12+hash(k,4)*7,y=Y+j*17+1+hash(k,7)*3;x.fillStyle=`hsl(${26+v*14} ${14+v*16}% ${34+hash(k,5)*26}%)`;x.beginPath();x.moveTo(X+5,y);x.lineTo(X+17+hash(k,6)*5,y+1);x.lineTo(X+23,y+7);x.lineTo(X+19,Math.min(Y+H,y+14));x.lineTo(X+5,Math.min(Y+H,y+15));x.lineTo(X+1,y+8);x.fill()}};
const KINDS={
  // a rough stone wall; the same with a brick wall and white zigzag on top; plain grey plates
  stonewall:[4,1.9,()=>front(256,122,(x)=>{stones(x,0,122,256,1);x.fillStyle='#a99a80';x.fillRect(0,0,256,9)})],
  brickwall:[4,2.9,()=>front(256,186,(x)=>{stones(x,84,102,256,60);x.fillStyle='#b0593a';x.fillRect(0,0,256,84);x.fillStyle='rgba(70,26,14,.3)';for(let j=0;j<12;j++){x.fillRect(0,j*7,256,1);for(let i=0;i<16;i++)x.fillRect(i*16+(j%2)*8,j*7,1,7)}x.fillStyle='#d8cdb8';x.fillRect(0,78,256,7);x.fillStyle='#8e4229';x.fillRect(0,0,256,8);x.fillRect(0,0,22,84);x.fillStyle='#33373a';for(let j=0;j<4;j++)x.fillRect(34,20+j*13,208,6)})],
  platewall:[4,2.4,()=>front(256,154,(x)=>{x.fillStyle='#4b4f57';x.fillRect(0,0,256,154);x.fillStyle='rgba(0,0,0,.22)';for(let i=0;i<16;i++)x.fillRect(i*16,0,3,154);stones(x,112,42,256,90)})],
  // white villas: rows of pillars, balconies and dark windows
  villaw:[18,7,()=>front(1152,448,(x,n)=>{x.fillStyle='#ecebe5';x.fillRect(0,0,1152,448);for(let f=0;f<2;f++)for(let i=0;i<8;i++){const X=i*144,Y=f*224,k=16000+f*8+i;x.fillStyle='rgba(60,60,64,.25)';x.fillRect(X,Y+26,144,14);glass(x,X+26,Y+44,92,f?168:120,k,205);x.fillStyle='rgba(20,26,30,.35)';x.fillRect(X+26,Y+44,92,f?168:120);lit(n,X+28,Y+46,88,f?160:114,k);x.fillStyle='#f6f5f0';x.fillRect(X-8,Y+20,18,204);if(!f){x.fillStyle='#f2f1ea';x.fillRect(X,Y+164,144,8);for(let j=0;j<10;j++)x.fillRect(X+j*14.4+4,Y+170,6,40)}}x.fillStyle='#8b4a3a';x.fillRect(0,216,1152,8)})],
  // white town houses that climb the slope: small deep windows, a door on to a little terrace
  town:[8,7,()=>front(512,448,(x,n)=>{x.fillStyle='#f0f0ed';x.fillRect(0,0,512,448);for(const[X,Y,w,h,k]of[[50,50,78,92,1],[300,40,150,150,2],[60,270,60,80,3],[290,262,170,186,4]]){x.fillStyle='#c9ccca';x.fillRect(X-8,Y-8,w+16,h+16);glass(x,X,Y,w,h,k+16100,205);x.fillStyle='rgba(16,20,24,.5)';x.fillRect(X,Y,w,h);lit(n,X,Y,w,h,k+16100)}x.fillStyle='#d5d6d2';x.fillRect(0,214,512,10)})],
  // the tall brown hospital on the hill: rows of windows, darker bands
  brown:[24,18,()=>front(1536,1152,(x,n)=>{x.fillStyle='#b98a50';x.fillRect(0,0,1536,1152);for(let f=0;f<5;f++){const Y=f*230;x.fillStyle='#86613c';x.fillRect(0,Y,1536,44);for(let i=0;i<12;i++){const X=i*128+22,k=16200+f*12+i;x.fillStyle='#e4e0d4';x.fillRect(X-6,Y+76,96,112);glass(x,X,Y+82,84,100,k,205);x.fillStyle='rgba(20,26,30,.45)';x.fillRect(X,Y+82,84,100);x.fillStyle='#e4e0d4';x.fillRect(X+26,Y+82,5,100);lit(n,X+2,Y+84,80,96,k)}}})],
  // the long white building of three floors with blue glass and an open top floor
  longwhite:[36,10.8,()=>front(1536,461,(x,n)=>{x.fillStyle='#eef0ee';x.fillRect(0,0,1536,461);x.fillStyle='#3b3f41';x.fillRect(40,30,1456,112);for(let i=0;i<9;i++){x.fillStyle='#eef0ee';x.fillRect(i*182+30,20,22,130)}x.fillStyle='#d9dcd9';x.fillRect(40,116,1456,26);n.fillStyle='rgba(255,206,130,.45)';n.fillRect(40,34,1456,80);x.fillStyle='#4d8fb4';x.fillRect(120,158,1296,26);
    for(let i=0;i<20;i++){const X=130+i*64,k=16300+i;glass(x,X,190,56,56,k,205);x.fillStyle='rgba(40,110,150,.4)';x.fillRect(X,190,56,56);lit(n,X,190,56,56,k)}for(let i=0;i<10;i++){const X=130+i*130,k=16330+i;glass(x,X,300,84,100,k,205);x.fillStyle='rgba(30,90,130,.35)';x.fillRect(X,300,84,100);x.fillStyle='#f4f5f3';x.fillRect(X+40,300,5,100);lit(n,X,300,84,100,k)}x.fillStyle='#cfd3d1';x.fillRect(0,440,1536,21)})],
  // plain modern houses: beige concrete, dark metal doors, a strip of glass
  modern:[16,7,()=>front(1024,448,(x,n)=>{x.fillStyle='#b3a68c';x.fillRect(0,0,1024,448);x.fillStyle='rgba(60,50,36,.25)';for(let i=1;i<8;i++)x.fillRect(i*128,0,3,448);x.fillRect(0,214,1024,8);for(let i=0;i<4;i++){const X=i*256+30,k=16400+i;x.fillStyle='#24282b';x.fillRect(X,40,200,120);glass(x,X+6,46,188,108,k,205);x.fillStyle='rgba(18,24,28,.45)';x.fillRect(X+6,46,188,108);lit(n,X+6,46,188,108,k);x.fillStyle=i%2?'#3a3f43':'#5f6a72';x.fillRect(X,262,200,186);x.fillStyle='rgba(0,0,0,.22)';for(let j=0;j<11;j++)x.fillRect(X,262+j*17,200,3)}})]};
export const isRugunga=r=>r.n===900&&(r.real?.bus||[]).some(b=>b[2]==='Murugunga');
export function rugunga(world,Geo,{words}){const r=world.r;if(!world.city||!r.real||!isRugunga(r))return[];Object.assign(FRONTS,KINDS);
  const K=kit(world,Geo,words),{F,out,dx,dz,gable,add,wallQuad,quad}=K,{take,block,side}=builder(world,K),few=world.q.trees<.9,Tr=new Geo(1,1);
  const pt=(i,l)=>{const a=Math.floor(i),t=i-a,p=side(a,l),q=side(a+1,l);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]},ang=i=>{const p=pt(i-.5,0),q=pt(i+.5,0);return Math.atan2(q[1]-p[1],q[0]-p[0])},gy=(i,l)=>{const p=pt(i,l);return r.ground(p[0],p[1])};
  const clear=(x,z,R)=>{for(const m of world.city.tr.values())for(let i=m.length;i--;){const o=m[i];if(Math.hypot((o.x??o[0])-x,(o.z??o[1])-z)<R)m.splice(i,1)}};
  const lot=(i,l,w,d,h,kind,o={})=>{const[x,z]=pt(i,l);clear(x,z,Math.max(w,d)*.55);for(let u=-w/2;u<=w/2;u+=5){const a=ang(i);take(x-dx+Math.cos(a)*u,z-dz+Math.sin(a)*u,d*.6+4)}return block(x-dx,z-dz,w,d,ang(i)+(o.turn||0),h,kind,{m:3,...o})};
  const plant=(k,i,l,s,n=0,d=1)=>{const[x,z]=pt(i,l),q=r.nearest(x,z,6);if(q&&q.d<r.hw+2.6)return;world.plant(Tr,k,x,r.ground(x,z)-.05,z,s,n+i*1.7,d)};
  // a wall beside the pavement, one picture for every four metres; it steps with the road
  const wall=(kind,i0,i1,h,l=-(r.hw+4.3),cap=GREY)=>{for(let i=i0;i<i1;i++){const a=pt(i,l),b=pt(i+1,l),y=Math.min(gy(i,l),gy(i+1,l))-.1,up=Math.max(gy(i,l),gy(i+1,l))+h,s=-Math.sign(l),an=ang(i+.5),n=[-Math.sin(an)*s,0,Math.cos(an)*s];const q=o=>[[a[0]+n[0]*o,y,a[1]+n[2]*o],[b[0]+n[0]*o,y,b[1]+n[2]*o],[b[0]+n[0]*o,up,b[1]+n[2]*o],[a[0]+n[0]*o,up,a[1]+n[2]*o]];wallQuad(kind,q(.15),n);wallQuad(kind,q(-.15),n.map(v=>-v));F.box((a[0]+b[0])/2,up-.02,(a[1]+b[1])/2,4.15,.12,.5,an,cap);F.box(a[0],y,a[1],.42,up-y+.16,.46,an,cap);world.city.tr&&clear((a[0]+b[0])/2,(a[1]+b[1])/2,2.4)}};
  // a ridge roof with its own colour over a block
  const lid=(b,h,rise,c,w=WHITE)=>gable(b.p,b.y+h,rise,c,w,1);
  // ---- the bend at the foot of the hill, in the order of the video
  wall('stonewall',752,765,1.7);for(let k=0;k<10;k++)plant('avocado',752.5+k*1.25,-(16+hash(k,1)*7),.62+.25*hash(k,2),k,.9);
  {const b=lot(768.5,-27,22,12,7,'villaw',{floors:2,edge:WHITE});lid(b,7,2.4,RED);wall('platewall',765,773,1.5,-(r.hw+7),CREAM);
    // the row of very tall palms before the villa, flowers and yellow-green plants along the kerb
    for(let k=0;k<9;k++)plant('palm',763.6+k*1.15,-(r.hw+9.2+(k%2)*2.6),1.3+.22*hash(k,5),k);if(!few)for(let k=0;k<26;k++)plant('grass',765+k*.34,-(r.hw+4.2+hash(k,6)*1.6),.55+.2*hash(k,7),k,1.35)}
  {const b=lot(776.6,-22,19,11,7,'modern',{top:CREAM});wall('platewall',774,776,1.6);const c=lot(782.4,-27,20,13,10,'modern',{floors:3,edge:CREAM,top:CREAM});}
  // higher up the slope: more white villas between palms, and the tall brown building
  for(const[i,l,w]of[[771,-52,19],[778,-55,21],[785,-50,18]]){const b=lot(i,l,w,11,7,'villaw',{floors:2,edge:WHITE,high:1});lid(b,7,2.2,i===778?RED:TILE)}for(let k=0;k<(few?6:14);k++)plant('palm',767+k*1.6,-(39+hash(k,8)*4),.8+.3*hash(k,9),k);
  {lot(790,-74,30,15,18,'brown',{high:1,floors:5,edge:lin('#8a6640'),top:lin('#6d4e30')});const[x,z]=pt(790,-66),y=r.ground(x,z);for(let k=0;k<12;k++){const a=k/12*6.283;F.box(x+Math.cos(a)*1.9,y-2,z+Math.sin(a)*1.9,1.1,21.5,.5,a+1.57,k%3?lin('#40505a'):lin('#8a6640'))}}
  // white town houses going up in steps
  for(let k=0;k<6;k++){const b=lot(789.6+k*1.25,-(23+k*5.4),7.6,7.4,7,'town',{high:1,top:WHITE,rim:.7});}wall('stonewall',786,793,1.2);
  for(const[i,l,s]of[[794.5,-15,1.15],[796,-18,1.25],[797.4,-14.5,1.05]])plant('avocado',i,l,s,1,.72);
  wall('platewall',798,802,2.2);
  // the mast of steel bars that carries the power lines
  {const i=803.2,l=-19,[x,z]=pt(i,l),y=r.ground(x,z),H=26,n=9,w=t=>lerp(1.7,.4,t);clear(x,z,6);take(x-dx,z-dz,7);for(let k=0;k<n;k++){const y0=y+H*k/n,h=H/n,a=w(k/n);for(const[u,v]of[[1,1],[1,-1],[-1,1],[-1,-1]])F.box(x+u*a,y0-(k?0:1),z+v*a,.15,h+(k?0:1),.15,0,STEEL);for(const s of[1,-1]){F.box(x,y0+h-.1,z+s*a,2*a,.1,.08,0,STEEL);F.box(x+s*a,y0+h-.1,z,.08,.1,2*a,0,STEEL);for(const o of[1,-1]){const A=[x-a*o,y0,z+s*a],B=[x+a*o,y0+h,z+s*a],q=[A,B,[B[0],B[1]+.16,B[2]],[A[0],A[1]+.16,A[2]]];F.quad(...q,null,STEEL);F.quad(q[1],q[0],q[3],q[2],null,STEEL)}}}for(const h of[.68,.84])F.box(x,y+H*h,z,6.4,.18,.3,.6,STEEL)}
  // ---- the straight part: thick green gardens, then the grass slope with the white villa and the long white building
  for(let k=0;k<(few?14:34);k++)plant(['avocado','banana','fan'][hash(k,11)*3|0],804.5+k*.72,-(r.hw+7+hash(k,12)*5),.34+.24*hash(k,13),k,.95);wall('stonewall',804,816,.7);
  for(let i=816;i<838;i++)for(let l=8;l<30;l+=5){const[x,z]=pt(i,-l);take(x-dx,z-dz,6);clear(x,z,3)}
  {const b=lot(833.6,-31,20,12,7,'villaw',{high:1,floors:2,edge:WHITE,m:9});lid(b,7,3,TILE);wall('stonewall',826,838,.7);for(let i=829;i<838;i++){const p=pt(i+.5,-22.5);F.box(p[0],gy(i+.5,-22.5)-.4,p[1],4.1,1.9,.12,ang(i+.5),BLUE)}for(const[i,l]of[[829.5,-17],[838.6,-20]]){const[x,z]=pt(i,l);clear(x,z,5);plant('avocado',i,l,.8,2,.85)}plant('cypress',838,-31,1.1)}
  {const b=lot(844,-25,38,13,10.8,'longwhite',{floors:3,edge:WHITE,top:GREY,m:9});wall('brickwall',838,851,2.6,-(r.hw+4.3),RED);wall('brickwall',852,857,2.3,-(r.hw+4.3),RED);for(const i of[839.5,842.5,848])plant('fan',i,-(r.hw+7),.42,i)}
  // ---- the valley side: a steel guard rail, then a light fence with wild green behind it
  for(let i=744;i<758;i++){const l=r.hw+2.4,a=pt(i+.5,l),y=gy(i+.5,l);F.box(a[0],y+.42,a[1],4.1,.32,.09,ang(i+.5),STEEL);const p=pt(i,l);F.box(p[0],gy(i,l)-.2,p[1],.12,.95,.14,ang(i),GREY)}
  const reeds=(i0,i1,s,step,far)=>{for(let i=i0;i<i1;i+=step*(few?2.4:1)){const k=i*7.3,l=s*(r.hw+7+hash(k,14)*far),p=pt(i,l);if(world.city.free&&!world.city.free(p[0],p[1],2))continue;plant(hash(k,15)<.52?'banana':hash(k,15)<.78?'fan':'avocado',i,l,.3+.22*hash(k,16),k,1.05)}};
  for(let i=758;i<829;i++){const l=r.hw+6,p=pt(i,l);F.box(p[0],gy(i,l)-.2,p[1],.07,1.9,.07,ang(i),GREY)}reeds(746,829,1,.55,16);reeds(226,344,1,.8,20);reeds(226,340,-1,.8,20);
  // ---- KK 4 Avenue in Gikondo: brick walls and casuarinas like those in the clip of the streets beside it (our guess for this stretch)
  for(let i=606;i<648;i++)if(!r.open[i*2+1]&&!r.open[i*2+3])wall('brickwall',i,i+1,2.3,r.hw+4.3,RED);
  for(let i=533;i<704;i+=few?6:3.2){const k=i*2.7|0;if(i>606&&i<650)continue;for(const s of[1,-1])if(hash(k,s+17)<.6&&!r.open[(i|0)*2+(s>0?1:0)])plant(hash(k,s+18)<.6?'gum':'avocado',i,s*(r.hw+7+hash(k,s+19)*4),.75+.4*hash(k,s+20),k,.82)}
  add(Tr.mesh(world.mTree,2));return K.done()}
// where the walls, hedges and trees of this file stand, so that nothing else is put there
export const atRugunga=(r,i,s)=>isRugunga(r)&&(i=r.w(i),s<0?i>=750&&i<=858:i>=743&&i<=829);
