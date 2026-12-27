// The main street of Nyamirambo (KN 2 Avenue and KN 119 Street in Biryogo), from clips that a friend of Arnan's gave to this game
// (December 2026): the building with the wavy balconies by KN 115 Street, the green mosque after the KN 7 crossing with its rings of
// light, the white mosque behind the shops, and the long low rows of clothes shops with their goods outside. No brand names.
// The painted car-free street (KN 126 Street and the piece of KN 113 Street that leads to it) stands where the map has it. Its green, blue and
// white waves are known from articles; the pattern, the tables and the parasols are our own design.
// Streets, outlines and the places of the two mosques follow the map; which row of shops stands exactly where is our reading of the clips.
import * as T from '../vendor/three.js';
import {lerp,hash} from './route.js';
import {kit,front,glass,lit,FRONTS} from './convention.js';
import {builder,roofDown} from './streets.js';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},UP=[0,1,0],DOWN=[0,-1,0];
const WHITE=lin('#eceae2'),MINT=lin('#cfdacb'),CREAM=lin('#e2cd92'),GREEN=lin('#3f9a4a'),LIME=lin('#8fc23c'),DGREEN=lin('#2c5f49'),GREY=lin('#8f9498'),PALE=lin('#cfcdc4'),STEEL=lin('#6d7276'),DARK=lin('#202325'),BROWN=lin('#8a4634'),BROWN2=lin('#7c3e2e'),TEAL=lin('#4fa7a0'),STONE=lin('#b9a27c'),YELLOW=lin('#f0c31e'),ORANGE=lin('#d9773f'),SKIN=lin('#4a3226'),WALL=lin('#d8cfb4'),GOLD=lin('#c9a648');
const CLOTH=['#b3202c','#1f3f77','#f0efe9','#222428','#d99a1f','#2f7d56','#7b3f7f','#5fa3c7','#c96d8a','#6b5a45','#dfd3b0','#3b4a53'].map(lin),CLOTHH=['#b3202c','#1f3f77','#f0efe9','#222428','#d99a1f','#2f7d56','#7b3f7f','#5fa3c7','#c96d8a','#6b5a45','#dfd3b0','#3b4a53'];
// ---- a low row of clothes shops: open metal doors, clothes hung on the walls and in the doorways, plain boards above
const shops=(wall,fascia,door,k0,{trim=0,boards=['#b0302c','#2f7d56','#e9e6dc','#2f6d99','#d9a92f'],n=8,bright=.5,tile=0}={})=>[24,3.7,()=>front(1536,237,(x,m)=>{const W=1536/n;x.fillStyle=wall;x.fillRect(0,0,1536,237);
  if(tile)for(let r=0;r<20;r++)for(let i=0;i<48;i++){const v=hash(i+r*50,k0);x.fillStyle=`hsl(${34+v*8} ${16+v*18}% ${52+hash(i*3+r,k0+1)*24}%)`;x.fillRect(i*32+(r%2)*16,r*12,31,11)}
  for(let i=0;i<n;i++){const X=i*W,k=k0+i,c=hash(k,1),w=W-26;x.fillStyle='#1c1a18';x.fillRect(X+13,64,w,173);
    if(c<.8){const G=x.createLinearGradient(0,64,0,237);G.addColorStop(0,'#2c2622');G.addColorStop(1,'#4a4038');x.fillStyle=G;x.fillRect(X+13,64,w,173);
      // shirts and dresses on hangers, two rows, some gaps, folded things on a shelf below
      const hang=(g,q,j)=>{if(hash(k*13+j,q+20)<.16)return;const e=(w-10)/9,u=X+16+j*e+hash(k*31+j,q+8)*5,y=70+q*74+hash(k*7+j,q)*6,h=42+hash(k*31+j,q+2)*24,b=e*(.78+.2*hash(k*5+j,q+4));g.fillStyle=CLOTHH[hash(k*17+j,q+5)*12|0];g.beginPath();g.moveTo(u+b*.36,y);g.lineTo(u+b*.64,y);g.lineTo(u+b,y+9);g.lineTo(u+b*.9,y+22);g.lineTo(u+b*.8,y+17);g.lineTo(u+b*.84,y+h);g.lineTo(u+b*.16,y+h);g.lineTo(u+b*.2,y+17);g.lineTo(u+b*.1,y+22);g.lineTo(u,y+9);g.fill();if(g===x){x.fillStyle='rgba(0,0,0,.16)';x.fillRect(u+b*.5,y+8,b*.34,h-8)}};
      for(let q=0;q<2;q++)for(let j=0;j<9;j++)hang(x,q,j);x.fillStyle='rgba(12,10,8,.28)';x.fillRect(X+13,64,w,173);
      const L=m.createLinearGradient(0,64,0,237);L.addColorStop(0,`rgba(255,248,232,${bright})`);L.addColorStop(1,`rgba(255,226,180,${bright*.45})`);m.fillStyle=L;m.fillRect(X+13,64,w,173);m.globalAlpha=.7;for(let q=0;q<2;q++)for(let j=0;j<9;j++)hang(m,q,j);m.globalAlpha=1;
      // the two leaves of the metal door, folded back
      x.fillStyle=door;for(const u of[X+4,X+W-22]){x.fillRect(u,62,18,175);x.fillStyle='rgba(255,255,255,.18)';x.fillRect(u+3,70,12,60);x.fillRect(u+3,142,12,80);x.fillStyle=door}}
    else{x.fillStyle=door;x.fillRect(X+13,64,w,173);x.fillStyle='rgba(0,0,0,.2)';for(let j=0;j<4;j++)x.fillRect(X+13+j*w/4,64,3,173);x.fillRect(X+13,148,w,4)}
    if(hash(k,9)<.62){x.fillStyle=boards[hash(k,10)*boards.length|0];x.fillRect(X+10+hash(k,11)*14,34,w*(.55+.4*hash(k,12)),26);x.fillStyle='rgba(255,255,255,.55)';x.fillRect(X+26+hash(k,11)*14,44,w*.32,5);m.fillStyle='rgba(255,240,214,.3)';m.fillRect(X+10,34,w*.7,26)}}
  x.fillStyle=fascia;x.fillRect(0,0,1536,30);x.fillStyle='rgba(0,0,0,.18)';x.fillRect(0,28,1536,4);if(trim){x.fillStyle=trim;x.fillRect(0,30,1536,5);for(let i=0;i<=n;i+=4){x.fillRect(i*W-4,0,8,237)}}x.fillStyle='rgba(96,62,40,.35)';x.fillRect(0,222,1536,15)})];
const pane=(x,n,X,Y,w,h,k,tint)=>{glass(x,X,Y,w,h,k,205);x.fillStyle=tint||'rgba(18,28,34,.42)';x.fillRect(X,Y,w,h);lit(n,X+2,Y+2,w-4,h-4,k)};
const KINDS={
  rowcream:shops('#dfc27c','#e3cd94','#2f7d56',14000,{trim:'#35a596',bright:.42}),
  rowgrey:shops('#b9bfc2','#9fb0bb','#5f6d75',14100,{boards:['#e9e6dc','#33383c','#8a9aa3']}),
  rowpale:shops('#d8d3c6','#e4e1d8','#7d8a86',14200,{bright:.7}),
  rowgreen:shops('#cfcab9','#2c5f49','#2f7d56',14300,{boards:['#2c5f49','#3c7a5e','#2c5f49']}),
  rowlime:shops('#8fc23c','#ecd884','#f0eee6',14400,{boards:['#c23a2c','#8e2f28','#e9e6dc']}),
  rowtile:shops('#b7a88c','#8c4b3a','#4c6a7d',14500,{tile:1,boards:['#e9e6dc','#2f6d99','#7d2f2a']}),
  roworange:shops('#cf7440','#b85a2e','#6b2b20',14600,{boards:['#f0e6cf','#d2542b'],bright:.4}),
  // behind the wavy balconies: brown doors and windows on every floor, green shop boards and shutters at street level
  wavy:[27,17.2,()=>front(1536,978,(x,n)=>{x.fillStyle='#dfe2da';x.fillRect(0,0,1536,978);for(let f=0;f<4;f++){const Y=f*194;x.fillStyle='rgba(70,64,54,.28)';x.fillRect(0,Y+20,1536,18);for(let i=0;i<12;i++){const X=i*128,k=14700+f*12+i;if(i%4===3){x.fillStyle='#7a5a3c';x.fillRect(X+26,Y+44,66,146);x.fillStyle='rgba(0,0,0,.2)';x.fillRect(X+58,Y+44,3,146)}else pane(x,n,X+12,Y+48,104,120,k);x.fillStyle='#c9cdc4';x.fillRect(X-5,Y+18,10,176)}
      // bulbs under the slab above wash the wall at night
      for(let i=0;i<12;i++){const G=n.createRadialGradient(i*128+64,Y+22,4,i*128+64,Y+22,120);G.addColorStop(0,'rgba(255,214,138,.62)');G.addColorStop(1,'rgba(255,190,110,0)');n.fillStyle=G;n.fillRect(i*128-60,Y+18,248,150)}}
    x.fillStyle='#4aa457';x.fillRect(0,786,900,52);x.fillStyle='rgba(255,255,255,.6)';x.fillRect(60,806,230,9);x.fillRect(480,806,190,9);x.fillStyle='#27305c';x.fillRect(900,772,636,66);x.fillStyle='#c93344';x.fillRect(980,792,360,20);n.fillStyle='rgba(120,255,140,.85)';n.fillRect(0,786,900,52);n.fillStyle='rgba(255,235,220,.25)';n.fillRect(900,772,636,66);
    for(let i=0;i<10;i++){const X=i*153.6;if(i<6){x.fillStyle=i%2?'#c9b277':'#d8c48c';x.fillRect(X+8,842,138,136);x.fillStyle='rgba(0,0,0,.16)';for(let y=848;y<978;y+=9)x.fillRect(X+8,y,138,2);n.fillStyle='rgba(255,196,104,.42)';n.fillRect(X+8,842,138,136)}else{x.fillStyle='#231f1c';x.fillRect(X+8,842,138,136);for(let j=0;j<9;j++){x.fillStyle=CLOTHH[hash(i*9+j,3)*12|0];x.fillRect(X+14+j*14.5,852,12,74)}n.fillStyle='rgba(255,240,214,.5)';n.fillRect(X+8,842,138,136)}}})],
  wavyside:[14,17.2,()=>front(800,983,(x,n)=>{x.fillStyle='#d5d9d2';x.fillRect(0,0,800,983);for(let f=0;f<5;f++)for(let i=0;i<4;i++){x.fillStyle='#b9beb7';x.fillRect(0,f*196+188,800,8);pane(x,n,i*200+44,f*196+54,112,84,14800+f*4+i)}})],
  // grey panels, two bands of blue glass, sand-coloured fins at one end
  panelblue:[24,14.8,()=>front(1400,863,(x,n)=>{x.fillStyle='#a9afb1';x.fillRect(0,0,1400,863);x.fillStyle='rgba(60,66,70,.5)';for(let i=0;i<=20;i++)x.fillRect(i*70,0,2,690);for(let j=0;j<=10;j++)x.fillRect(0,j*69,1400,2);for(const Y of[92,300,508]){glass(x,0,Y,930,92,Y,203);x.fillStyle='rgba(96,170,205,.42)';x.fillRect(0,Y,930,92);for(let i=0;i<14;i++){lit(n,i*66+4,Y+4,58,84,14900+Y+i);x.fillStyle='#8a9093';x.fillRect(i*66,Y,3,92)}}
    for(let i=0;i<4;i++){const X=930+i*118;x.fillStyle='#cbb894';x.fillRect(X,0,56,690);x.fillStyle='rgba(60,46,26,.2)';x.fillRect(X+44,0,12,690);glass(x,X+56,0,62,690,i+5,203);x.fillStyle='rgba(120,190,220,.4)';x.fillRect(X+56,0,62,690);for(let j=0;j<8;j++)lit(n,X+58,j*86+4,58,78,14960+i*8+j)}
    x.fillStyle='#8c3b32';x.fillRect(0,690,1400,26);for(let i=0;i<9;i++)pane(x,n,i*155+8,720,139,143,14990+i,'rgba(40,44,46,.45)')})],
  // not finished yet: grey floors and balconies, dark openings
  greyfloors:[24,17,()=>front(1400,992,(x,n)=>{x.fillStyle='#74797c';x.fillRect(0,0,1400,992);for(let f=0;f<5;f++){const Y=f*198;for(let i=0;i<7;i++){const X=i*200;x.fillStyle='#2c3033';x.fillRect(X+14,Y+30,172,130);pane(x,n,X+24,Y+40,152,120,15000+f*7+i,'rgba(24,30,34,.6)');x.fillStyle='#666b6e';x.fillRect(X-9,Y,18,198)}x.fillStyle='#8d9295';x.fillRect(0,Y+160,1400,34);x.fillStyle='#565b5e';x.fillRect(0,Y+190,1400,6)}})],
  // walls of the small houses with a tin roof
  tealhouse:[16,3.6,()=>front(1024,230,(x,n)=>{x.fillStyle='#ddd8c6';x.fillRect(0,0,1024,230);x.fillStyle='rgba(120,90,60,.28)';x.fillRect(0,196,1024,34);for(let i=0;i<6;i++){const X=i*170.7+40;if(i%3===1){x.fillStyle='#c79a3c';x.fillRect(X,60,82,170);continue}x.fillStyle='#3f9c98';x.fillRect(X-6,54,96,112);pane(x,n,X+4,64,76,92,15100+i,'rgba(60,150,150,.3)');x.fillStyle='#e8e4d6';x.fillRect(X+38,64,5,92)}})],
  yellowhouse:[11,3.6,()=>front(800,262,(x,n)=>{x.fillStyle='#e6c25c';x.fillRect(0,0,800,262);x.fillStyle='#8fc23c';x.fillRect(0,214,800,48);x.fillStyle='#5d2f28';for(let i=0;i<6;i++)x.fillRect(110+i*26,44,16,9);for(const X of[70,470]){x.fillStyle='#8fc23c';x.fillRect(X-22,72,250,190);x.fillStyle='#2b2622';x.fillRect(X,84,206,178);for(let j=0;j<10;j++){x.fillStyle=CLOTHH[hash(j+X,7)*12|0];x.fillRect(X+5+j*20,94,17,70+hash(j,8)*30)}n.fillStyle='rgba(255,230,190,.5)';n.fillRect(X,84,206,178)}x.fillStyle='#7d2b2b';x.fillRect(560,16,190,44)})],
  // the green mosque: white walls, pointed windows with green frames
  greenmosque:[16,6.6,()=>front(1024,422,(x,n)=>{x.fillStyle='#eceee6';x.fillRect(0,0,1024,422);x.fillStyle='#4aa457';x.fillRect(0,0,1024,24);x.fillRect(0,396,1024,26);const arch=(g,X,o)=>{g.beginPath();g.moveTo(X-44-o,372);g.lineTo(X-44-o,150);g.quadraticCurveTo(X-40-o,86,X,56-o*1.6);g.quadraticCurveTo(X+40+o,86,X+44+o,150);g.lineTo(X+44+o,372);g.fill()};for(let i=0;i<6;i++){const X=i*170.7+85;x.fillStyle='#4aa457';arch(x,X,13);x.fillStyle='#24423a';arch(x,X,0);x.fillStyle='#dfe8da';x.fillRect(X-3,60,6,312);x.fillRect(X-44,200,88,5);n.fillStyle='rgba(190,255,205,.4)';arch(n,X,0);x.fillStyle='#57ab60';x.fillRect(X+78,24,14,372)}})],
  whitemosque:[16,7,()=>front(1024,448,(x,n)=>{x.fillStyle='#eef0ee';x.fillRect(0,0,1024,448);for(let i=0;i<6;i++)for(const[Y,h]of[[60,130],[250,150]]){const X=i*170.7+46;x.fillStyle='#cdd3d2';x.fillRect(X-8,Y-8,94,h+16);pane(x,n,X,Y,78,h,15200+i*2+(Y>99),'rgba(30,60,70,.4)')}x.fillStyle='#2f4a4f';x.fillRect(0,0,1024,12);x.fillRect(0,214,1024,10)})]};
export const mainStreet=D=>(D.bus||[]).some(b=>b[2]==='Kwanyiranuma');
export function nyamiramboStreet(world,Geo,{words}){const r=world.r,D=r.real;const main=D&&mainStreet(D),stadium=D&&(D.bus||[]).some(b=>b[2]==='Kuryanyuma');if(!D||!world.city||!main&&!stadium)return[];Object.assign(FRONTS,KINDS);
  const K=kit(world,Geo,words),{F,out,dx,dz,plain,walls,roof,crown,rect,quad,wallQuad,gable,add}=K,{take,block,facing,side}=builder(world,K),few=world.q.trees<.9,Tr=new Geo(1,1),Pv=new Geo(1,0),Paint=new Geo(1,1);
  // small lights: warm bulbs, a cold white strip, green rings
  const light=(c,g)=>{const m=new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:0,roughness:.5});m.userData.glow=g;out.push(m);return{m,g:new Geo(0,0)}},warm=light(0xffd493,2.6),cold=light(0xbfd8ff,2.4),green=light(0x3dffa0,2.2);
  const ang=i=>{i=r.w(Math.round(i));return Math.atan2(r.tz[i],r.tx[i])},pt=(i,l)=>{const a=Math.floor(i),t=i-a,p=side(a,l),q=side(a+1,l);return[lerp(p[0],q[0],t),lerp(p[1],q[1],t)]},shut=(i,s)=>!r.open[r.w(i)*2+(s>0?1:0)];
  // u metres along the street and o metres away from it, seen from a spot beside the road
  const spot=(i,l)=>{const[X,Z]=pt(i,l),a=ang(i),c=Math.cos(a),n=Math.sin(a),s=Math.sign(l),y=r.ground(X,Z),at=(u,o,h=0)=>[X+c*u-n*o*s,y+h,Z+n*u+c*o*s];return{a,y,at,box:(u,o,h,w,H,d,col,g=F,b=0)=>{const p=at(u,o);g.box(p[0],y+h,p[2],w,H,d,a+b,col)}}};
  const clear=(x,z,R)=>{for(const m of world.city.tr.values())for(let i=m.length;i--;){const o=m[i];if(Math.hypot((o.x??o[0])-x,(o.z??o[1])-z)<R)m.splice(i,1)}};
  // take the plain houses and trees of the map out of a strip beside the road
  const strip=(i0,i1,s,l1)=>{for(let i=i0;i<=i1;i++)for(let l=8;l<=l1;l+=4){const[x,z]=pt(i,s*l);take(x-dx,z-dz,5);clear(x,z,4)}};
  const lot=(i,l,w,d,h,kind,o={})=>{const[x,z]=pt(i,l);return block(x-dx,z-dz,w,d,ang(i),h,kind,{m:Math.min(w,d)*.62,...o})};
  // paving from the kerb stones to the shop fronts
  const pave=(i0,i1,s,l1)=>{const l0=r.hw+2.05;for(let i=i0;i<i1;i++)for(let k=0;k<2;k++){const a=lerp(l0,l1,k/2)*s,b=lerp(l0,l1,(k+1)/2)*s,g=(j,l)=>{const[x,z]=pt(j,l),j0=r.w(j);return[x,Math.max(r.ground(x,z)+.07,Math.abs(l)<l0+.1?r.y[j0]+.12:-1e9),z]},q=[g(i,a),g(i+1,a),g(i+1,b),g(i,b)],u=q.map(v=>[v[0]/1.8,v[2]/1.8]),up=(q[1][0]-q[0][0])*(q[2][2]-q[0][2])-(q[1][2]-q[0][2])*(q[2][0]-q[0][0])<0;up?Pv.quad(q[0],q[1],q[2],q[3],[(i%4)*2.2,a/1.8,(i%4+1)*2.2,b/1.8],null,UP):Pv.quad(q[1],q[0],q[3],q[2],[(i%4+1)*2.2,a/1.8,(i%4)*2.2,b/1.8],null,UP)}};
  // ---- what stands outside a shop: rails of clothes, dressed dummies, shoes on a cloth, a yellow parasol with a small table
  const dummy=(S,u,o,k)=>{const c=CLOTH[hash(k,1)*12|0],t=CLOTH[hash(k,2)*12|0];for(const e of[-.09,.09])S.box(u+e,o,.04,.13,.82,.15,c);S.box(u,o,.84,.32,.34,.2,t);S.box(u,o,1.16,.42,.22,.22,t);for(const e of[-.25,.25])S.box(u+e,o,.86,.09,.5,.13,t);S.box(u,o,1.38,.09,.08,.09,SKIN);S.box(u,o,1.45,.16,.21,.18,SKIN)};
  const parasol=(S,u,o,col=YELLOW)=>{const c=S.at(u,o),y=S.y,n=8,R=1.35;S.box(u,o,0,.06,2.5,.06,STEEL);for(let i=0;i<n;i++){const a=i/n*6.283,b=(i+1)/n*6.283,P=(t,h,q)=>[c[0]+Math.cos(t)*q,y+h,c[2]+Math.sin(t)*q],v=col.map(e=>e*(i%2?.93:1));quad(P(a,2.08,R),P(b,2.08,R),[c[0],y+2.62,c[2]],[c[0],y+2.62,c[2]],v,UP);quad(P(a,2.07,R),P(b,2.07,R),[c[0],y+2.6,c[2]],[c[0],y+2.6,c[2]],v.map(e=>e*.55),DOWN);quad(P(a,1.92,R),P(b,1.92,R),P(b,2.08,R),P(a,2.08,R),v,[Math.cos((a+b)/2),0,Math.sin((a+b)/2)])}S.box(u,o,0,.7,.72,.5,col)};
  const goods=(i0,i1,s,l,k0)=>{for(let i=i0;i<i1;i+=few?2:1){const k=k0+i*3,c=hash(k,31),S=spot(i+.5,s*(l-1));if(c<.36){S.box(0,.35,1.72,2.1,.05,.05,STEEL);for(const u of[-1.05,1.05])S.box(u,.35,0,.05,1.75,.05,STEEL);for(let j=0;j<8;j++)S.box(-.9+j*.26,.35,.78+.12*hash(k,j),.2,.92-.12*hash(k,j),.34,CLOTH[hash(k*7+j,3)*12|0])}else if(c<.62)for(let j=0;j<3;j++)dummy(S,-1+j*.95,.4-.3*(j%2),k*5+j);else if(c<.76){S.box(0,.1,0,2.3,.06,1.1,CLOTH[7]);for(let j=0;j<12;j++)S.box(-1+(j%6)*.4,-.15+(j>5?.45:0),.06,.26,.12,.14,CLOTH[hash(k*3+j,4)*12|0])}else if(c<.86)parasol(S,0,-.15)}};
  // a row of shops from i0 to i1. Gaps stay open where a side street comes in
  const row=(i0,i1,s,kind,k0,{l=9.4,d=8,h=3.7,top=PALE,lip=1.3,out=1,step=5}={})=>{strip(i0,i1,s,l+d-2);for(let i=i0;i<i1;i+=step){const e=Math.min(i1,i+step);let ok=e-i>1;for(let j=i;j<=e;j++)if(!shut(j,s))ok=0;if(!ok)continue;const m=(i+e)/2,[a,b]=[pt(i,s*l),pt(e,s*l)],w=Math.hypot(b[0]-a[0],b[1]-a[1]),{p,y}=lot(m,s*(l+d/2),w,d,h,kind,{top,m:6,rim:.35});
      // the edge of the roof stands out over the doors
      const S=spot(m,s*l),q=y-S.y+h;S.box(0,-lip/2,q-.12,w,.14,lip,top);S.box(0,-lip,q-.42,w,.44,.08,top);pave(i,e,s,l+.2);
      for(let u=-w/2+1.5;u<w/2;u+=3)S.box(u,-.35,q-.24,.5,.07,.18,WHITE,cold.g);if(out)goods(i,e,s,l,k0)}};
  // a small house with a tin roof
  const house=(i,l,w,d,kind,{rise=1.5,col=BROWN,edge=GREEN,h=3.5}={})=>{const s=Math.sign(l);strip(Math.floor(i-w/8),Math.ceil(i+w/8),s,Math.abs(l)+d/2-2);const b=lot(i,l,w,d,h,kind,{top:edge,m:6,rim:0});gable(b.p,b.y+h+.02,rise,col,WHITE,.8);pave(Math.floor(i-w/8),Math.ceil(i+w/8),s,Math.abs(l)-d/2+.2);return b};
  if(main)mainRoad();else stadiumRoad();
  function fenceWall(i,l,h,col,cap){if(!shut(i,Math.sign(l)))return;const a=pt(i,l),b=pt(i+1,l),y0=r.ground(a[0],a[1]),y1=r.ground(b[0],b[1]),an=Math.atan2(b[1]-a[1],b[0]-a[0]),w=Math.hypot(b[0]-a[0],b[1]-a[1])+.05,x=(a[0]+b[0])/2,z=(a[1]+b[1])/2,m=Math.min(y0,y1);F.box(x,m-.6,z,w,h+.6+Math.abs(y1-y0)/2,.22,an,col);F.box(x,m+h+Math.abs(y1-y0)/2,z,w,.12,.34,an,cap)}
  // rings of eight or more sides
  function tube(x,z,y0,y1,R0,R1,col,n=8,cap=0){for(let i=0;i<n;i++){const a=(i+.5)/n*6.283,b=(i+1.5)/n*6.283,m=(a+b)/2,P=(t,h,R)=>[x+Math.cos(t)*R,h,z+Math.sin(t)*R];quad(P(a,y0,R0),P(b,y0,R0),P(b,y1,R1),P(a,y1,R1),col,[Math.cos(m),.01,Math.sin(m)]);if(cap)quad(P(a,y1,R1),P(b,y1,R1),[x,y1,z],[x,y1,z],col,UP),quad(P(a,y0,R0),P(b,y0,R0),[x,y0,z],[x,y0,z],col.map(v=>v*.6),DOWN)}}
  function ring(x,z,y,R,g,n=8){for(let i=0;i<n;i++){const a=(i+1)/n*6.283;g.box(x+Math.cos(a)*R*.924,y,z+Math.sin(a)*R*.924,.09,.13,R*.77,a,WHITE)}}
  function dome(x,z,y,R,col,k=1.05,n=18,m=8){for(let i=0;i<n;i++)for(let j=0;j<m;j++){const S=(i,j)=>{const a=i/n*6.283,t=j/m*1.5708;return[x+Math.cos(a)*Math.cos(t)*R,y+Math.sin(t)*R*k,z+Math.sin(a)*Math.cos(t)*R]},a=(i+.5)/n*6.283,t=(j+.5)/m*1.5708;quad(S(i,j),S(i+1,j),S(i+1,j+1),S(i,j+1),col.map(v=>v*(i%2?.93:1)),[Math.cos(a)*Math.cos(t),Math.sin(t),Math.sin(a)*Math.cos(t)])}F.box(x,y+R*k-.1,z,.1,1.5,.1,0,GOLD)}
  function greenMosque(){strip(53,63,-1,26);const{p,y}=lot(57.5,-22,24,13,6.6,'greenmosque',{m:12,top:WHITE}),top=y+6.6,C=pt(57.5,-22);
    tube(C[0],C[1],top,top+1.5,3.9,3.9,WHITE,16);dome(C[0],C[1],top+1.5,3.8,GREEN,1.12);for(const i of[55.2,59.8]){const q=pt(i,-17.5);tube(q[0],q[1],top,top+1,1.6,1.6,WHITE,12);dome(q[0],q[1],top+1,1.55,GREEN,1.2,12,6)}
    // the minaret: a square foot, white ribs, three galleries with green edges, a white and green top. At night the edges are rings of light
    const m=pt(60.6,-13),g=r.ground(m[0],m[1]),a=ang(60);F.box(m[0],g-1,m[1],4.2,4.6,4.2,a,WHITE);F.box(m[0],g+3.5,m[1],4.5,.3,4.5,a,GREEN);tube(m[0],m[1],g+3.6,g+19.4,1.5,1.35,WHITE,8);for(let i=0;i<8;i++){const t=(i+.5)/8*6.283;F.box(m[0]+Math.cos(t)*1.5,g+3.6,m[1]+Math.sin(t)*1.5,.2,15.6,.34,t,i%2?GREEN:MINT)}
    for(const[h,R,L]of[[10.2,2.75,green],[14.4,2.6,cold],[18.4,2.5,green]]){tube(m[0],m[1],g+h-1.1,g+h,1.4,R,WHITE,8);tube(m[0],m[1],g+h,g+h+.28,R,R,GREEN,8,1);tube(m[0],m[1],g+h+.28,g+h+1.15,R-.12,R-.12,WHITE,8);ring(m[0],m[1],g+h+.08,R+.07,L.g)}
    tube(m[0],m[1],g+19.4,g+21.6,1.15,1.15,MINT,8);for(let i=0;i<8;i++){const t=(i+.5)/8*6.283;F.box(m[0]+Math.cos(t)*1.18,g+19.7,m[1]+Math.sin(t)*1.18,.12,1.5,.5,t,DARK)}tube(m[0],m[1],g+21.6,g+22,1.7,1.7,WHITE,8,1);dome(m[0],m[1],g+22,1.35,GREEN,1.25,12,6);
    for(let i=53;i<67;i++)fenceWall(i,-(r.hw+4),2.5,WALL,MINT);{const S=spot(55.5,-(r.hw+3.85));S.box(0,-.05,0,2.6,2.3,.12,DGREEN);for(const u of[-1.5,1.5])S.box(u,0,0,.4,2.9,.4,WHITE)}}
  // the mosque whose slim white minaret rises behind the shops
  function whiteMosque(){strip(195,204,1,42);const{p,y}=lot(199.5,31,29,18,7,'whitemosque',{m:14,top:WHITE}),C=pt(199.5,31);tube(C[0],C[1],y+7,y+8,3.2,3.2,WHITE,14);dome(C[0],C[1],y+8,3.1,PALE,1);const m=pt(201.5,19.4),g=r.ground(m[0],m[1]),SL=lin('#51656a');F.box(m[0],g-1,m[1],3,6.6,3,ang(200),WHITE);tube(m[0],m[1],g+5.6,g+24,1.15,.85,WHITE,10);for(const[h,R]of[[10,1.95],[15,1.8],[19.4,1.6]]){tube(m[0],m[1],g+h-.9,g+h,1,R,SL,10);tube(m[0],m[1],g+h,g+h+.95,R,R,WHITE,10,1);tube(m[0],m[1],g+h+.95,g+h+1.1,R+.08,R+.08,SL,10,1);for(let i=0;i<5;i++){const t=i/5*6.283;F.box(m[0]+Math.cos(t)*1.05,g+h+1.4,m[1]+Math.sin(t)*1.05,.12,1.5,.4,t,SL)}}tube(m[0],m[1],g+24,g+24.4,1.3,1.3,SL,10,1);tube(m[0],m[1],g+24.4,g+27.4,.85,.04,WHITE,10);F.box(m[0],g+27.2,m[1],.08,1,.08,0,GOLD)}
  // ---- the car-free street: waves of paint on the ground, tables under parasols, plants in tubs, posts that keep the cars out.
  // line = its middle on the map, b = half its width, seats from metre s0 to s1 but not where a street crosses, posts at one end or both
  function carFree(line,b,k0,s0,s1,cross=[],ends=2){const L=[0];for(let i=1;i<line.length;i++)L.push(L[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const all=L.at(-1);
    const on=(d,l)=>{let i=1;while(i<line.length-1&&L[i]<d)i++;const p=line[i-1],q=line[i],m=L[i]-L[i-1],t=(d-L[i-1])/m,ux=(q[0]-p[0])/m,uz=(q[1]-p[1])/m;return{x:lerp(p[0],q[0],t)-r.ox-uz*l,z:lerp(p[1],q[1],t)-r.oz+ux*l,a:Math.atan2(uz,ux)}};
    for(let d=1;d<all;d+=2)for(const l of[-b,0,b]){const p=on(d,l);take(p.x-dx,p.z-dz,2);clear(p.x,p.z,2.5)}
    // the paint, from one edge to the other: green, white line, light blue, blue, white line, green
    const wave=(d,k)=>Math.sin(d*.42+k)*.5+Math.sin(d*.19+k*2.1)*.55,edges=d=>{const m=wave(d,k0),n=wave(d,k0+.9);return[-b,-1.5+m,-1.32+m,-.1+m*.6+n*.4,1.25+n,1.43+n,b]},cols=['#3f9a55','#e8e8e0','#6fb6d2','#2f62b8','#e8e8e0','#3f9a55'].map(lin),step=few?2:1,N=Math.floor(all/step);
    const at=(d,l)=>{const p=on(d,l);return[p.x,r.ground(p.x,p.z)+.2,p.z]};
    for(let j=0;j<N;j++){const d=j*all/N,e=(j+1)*all/N,A=edges(d),B=edges(e);for(let q=0;q<6;q++){const w=.86+.14*hash(j*7+q,k0);Paint.quad(at(d,A[q+1]),at(e,B[q+1]),at(e,B[q]),at(d,A[q]),null,cols[q].map(v=>v*w),UP)}}
    // people sit at the tables; in front of them a tub with a small plant
    const sitter=(S,u,o,s,k)=>{const c=CLOTH[hash(k,1)*12|0],t=CLOTH[hash(k,2)*12|0];S.box(u,o,.44,.34,.16,.3,t);S.box(u-s*.2,o,.44,.4,.15,.28,t);S.box(u-s*.38,o,0,.13,.5,.26,t);S.box(u,o,.58,.24,.52,.4,c);S.box(u-s*.14,o,.8,.34,.1,.46,c);S.box(u,o,1.12,.17,.24,.17,SKIN)};
    for(let d=s0,j=0;d<s1;d+=few?9:5.5,j++)for(const s of[-1,1]){const k=k0*50+j*2+(s>0?1:0),p=on(d+(s>0?2:0),s*(b+1.25)),S={...p,y:r.ground(p.x,p.z)+.06};if(hash(k,41)<.14||cross.some(v=>Math.abs(v-d-1)<5.5))continue;const c=Math.cos(p.a),n=Math.sin(p.a);S.at=(u,o,h=0)=>[p.x+c*u-n*o,S.y+h,p.z+n*u+c*o];S.box=(u,o,h,w,H,D,col,g=F)=>{const q=S.at(u,o);g.box(q[0],S.y+h,q[2],w,H,D,p.a,col)};
      take(p.x-dx,p.z-dz,1.6);clear(p.x,p.z,3);parasol(S,0,0,[YELLOW,ORANGE,lin('#b3202a'),lin('#2f7d56')][hash(k,42)*4|0]);S.box(.12,0,1.86,.14,.12,.14,WHITE,warm.g);
      for(const e of[-1,1]){S.box(e*.85,0,.4,.44,.06,.44,WHITE);S.box(e*1.05,0,.42,.05,.46,.44,WHITE);for(const f of[-.17,.17])S.box(e*.85,f,0,.38,.4,.05,WHITE);if(hash(k+e,43)<.6)sitter(S,e*.85,0,e,k*3+e)}
      {const u=2.5,q=S.at(u,-s*.7);S.box(u,-s*.7,0,.6,.55,.6,j%2?DARK:ORANGE);j%2?world.plant(Tr,'fan',q[0],S.y+.5,q[2],.34+.08*hash(k,44),k,1):world.plant(Tr,'grass',q[0],S.y+.5,q[2],.8,k,.9)}}
    for(const d of ends>1?[.4,all-.4]:[.4])for(let l=-b+.4;l<=b;l+=1.45){const p=on(d,l),y=r.ground(p.x,p.z);F.box(p.x,y,p.z,.16,.95,.16,p.a,WHITE);F.box(p.x,y+.6,p.z,.17,.16,.17,p.a,lin('#2f62b8'))}}
  function mainRoad(){
  carFree([[40017.9,27249.7],[40041,27183.6],[40052.3,27146.6],[40062.9,27115.5],[40069.4,27093.6],[40083.4,27049]],3.6,1,6,205,[70,141.6]);
  carFree([[40028.6,27104.7],[40035.5,27106.9],[40059.2,27114.3]],3.2,2,3,24,[],1);
  // ---- KN 119 Street going north. First the lime shops and the grey building that is not finished
  row(440,452,1,'rowlime',100,{top:lin('#ecd884'),l:9.6});lot(446,26,27,14,17,'greyfloors',{m:11,floors:5,edge:GREY,top:GREY});row(441,453,-1,'rowpale',150,{l:9,d:7});
  // the yellow house with the red-brown roof, and the steel hoops for bicycles
  {const S=(house(457.6,13.4,10.5,8,'yellowhouse',{edge:LIME}),spot(457.6,8.1));for(let k=0;k<5;k++){const u=-4+k*1.9;for(const e of[-.38,.38])S.box(u,e,0,.06,.72,.06,STEEL);for(let j=0;j<5;j++){const t=(j+.5)/5*Math.PI;S.box(u,Math.cos(t)*.38,.66+Math.sin(t)*.22,.06,.14,.24,STEEL)}}for(let k=0;k<3;k++)dummy(spot(457.6,9),1.6+k*.9,-.1,k+70)}
  // ---- the building with the wavy balconies
  {strip(2,9,1,24);const{p,y}=lot(5.7,16.6,27,14,17.2,'wavy',{m:11,top:WHITE}),f=facing(p),L=f.l,ux=(f.e[0]-f.s[0])/L,uz=(f.e[1]-f.s[1])/L,n=[f.nx,0,f.nz],P=(u,o,h)=>[f.s[0]+ux*u+f.nx*o,y+h,f.s[1]+uz*u+f.nz*o],N=few?32:56,O=u=>.45+1.25*Math.pow(Math.abs(Math.sin(u/L*Math.PI*4)),.8),a0=Math.atan2(uz,ux);
    // plain ends instead of the shop front
    p.forEach((s,i)=>{const e=p[(i+1)%p.length],l=Math.hypot(e[0]-s[0],e[1]-s[1]);if(l>18)return;const c=[(p[0][0]+p[2][0])/2,(p[0][1]+p[2][1])/2],o=[(s[0]+e[0])/2-c[0],(s[1]+e[1])/2-c[1]],q=Math.hypot(...o),v=[o[0]/q*.06,o[1]/q*.06];wallQuad('wavyside',[[s[0]+v[0],y,s[1]+v[1]],[e[0]+v[0],y,e[1]+v[1]],[e[0]+v[0],y+17.2,e[1]+v[1]],[s[0]+v[0],y+17.2,s[1]+v[1]]],[o[0]/q,0,o[1]/q])});
    for(let k=1;k<=5;k++){const h=k*3.42+(k===5?.1:0);for(let j=0;j<N;j++){const u0=j/N*L,u1=(j+1)/N*L,o0=O(u0),o1=O(u1),m=(j+.5)/N,sl=[n[0]*L/N-ux*(o1-o0),0,n[2]*L/N-uz*(o1-o0)];
        quad(P(u0,0,h),P(u1,0,h),P(u1,o1,h),P(u0,o0,h),PALE,UP);quad(P(u0,0,h-.3),P(u1,0,h-.3),P(u1,o1,h-.3),P(u0,o0,h-.3),PALE.map(v=>v*.72),DOWN);quad(P(u0,o0,h-.3),P(u1,o1,h-.3),P(u1,o1,h+.16),P(u0,o0,h+.16),MINT,sl);
        if(k===5)continue;const A=P((u0+u1)/2,(o0+o1)/2,0),l=Math.hypot(L/N,o1-o0),an=Math.atan2(P(u1,o1,0)[2]-P(u0,o0,0)[2],P(u1,o1,0)[0]-P(u0,o0,0)[0]);for(const q of[.55,1.02])F.box(A[0],y+h+q,A[2],l+.02,.06,.06,an,WHITE);if(j%2===0)F.box(A[0],y+h+.1,A[2],.05,.95,.05,an,WHITE);if(j%(few?6:4)===1)warm.g.box(A[0],y+h-.42,A[2],.16,.14,.16,an,WHITE)}}
    // the cold strip of light over the shops at the near end
    for(let j=0;j<4;j++){const A=P(j*1.9+1,O(j*1.9+1)+.12,3);cold.g.box(A[0],y+3.28,A[2],1.9,.14,.12,a0,WHITE)}
    pave(2,9,1,9.8);for(const u of[-9,-1,7]){const S=spot(5.7,8.3),q=S.at(u,0);world.plant(Tr,'fan',q[0],S.y,q[2],.95+.1*hash(u+20,1),u+30,1)}goods(6,9,1,9.4,220)}
  // the white house with teal windows and its red-brown roof, then the shop with a front of split stone
  house(12,13.6,15,8.5,'tealhouse',{edge:PALE});row(14,17,1,'rowtile',260,{l:9.8,step:3,top:STONE});
  // ---- bright clothes shops on the left, the orange shop with its high board, more on the right
  row(1,16,-1,'rowcream',300,{l:9.2,d:6.5,top:CREAM});row(19,33,-1,'rowpale',340,{l:9,d:7,top:WHITE});row(36,44,-1,'rowgreen',380,{l:9,d:7,top:DGREEN});row(44,48,-1,'roworange',420,{l:9.2,d:7,top:ORANGE,step:4});{const S=spot(46,-9.1);S.box(0,-.2,4,11,1.9,.2,ORANGE);S.box(0,-.32,4.5,7,.8,.06,CREAM)}
  row(20,25,1,'rowcream',460,{l:9.4,top:CREAM});row(29,33,1,'rowlime',480,{l:9.4,top:lin('#ecd884'),step:4});row(36,48,1,'rowgrey',500,{l:9.6,top:GREY});
  // ---- the green mosque behind its wall, right after the crossing
  greenMosque();
  // the long pale wall behind the bus stop on the other side
  for(let i=56;i<69;i++)fenceWall(i,r.hw+5.4,2.3,WALL,WHITE);
  // ---- back along KN 2 Avenue: grey panels with blue glass, a tall grey building, then the long rows of clothes shops
  row(117,128,1,'rowtile',560,{l:9.2,d:7,top:BROWN});row(116,126,-1,'rowcream',580,{l:9.4,d:7,top:CREAM});
  strip(131,137,1,30);lot(133.6,21,18,24,18.6,'greyfloors',{m:12,floors:5,edge:GREY,top:GREY});strip(138,143,1,22);lot(140.4,16,24.6,12.5,14.8,'panelblue',{m:12,top:GREY});pave(131,144,1,9.6);
  row(150,163,-1,'rowpale',620,{l:9.4,d:7});row(150,163,1,'rowgreen',650,{l:9.2,d:7,top:DGREEN});row(167,181,-1,'rowcream',680,{l:9.2,top:CREAM});row(167,181,1,'rowgrey',720,{l:9.4,top:GREY});
  // the blue and white house of many floors that looks over the yellow row
  lot(175,-24,11,10,15,'wavyside',{m:7,top:lin('#7f9fc4')});
  row(185,193,1,'rowgrey',760,{l:9.2,d:7,top:lin('#9fb0bb')});row(195,204,1,'rowgreen',800,{l:9.2,d:6.5,top:DGREEN});row(185,195,-1,'rowpale',840,{l:9.2,d:7});
  {const S=spot(190,-8);for(let k=-3;k<=3;k++)S.box(k*2.6,0,0,.3,3.2,.3,lin('#a3232b'))}
  whiteMosque();
  row(208,221,1,'rowcream',880,{l:9.4,top:CREAM});row(214,221,-1,'rowgreen',900,{l:9.2,top:DGREEN});row(222,234,1,'rowtile',940,{l:9.4,top:BROWN});row(222,234,-1,'rowgrey',980,{l:9.2,top:lin('#9fb0bb')});
  // the orange house with a white rail along its veranda
  {const b=house(240,-14,15,8,'tealhouse',{edge:WHITE,col:BROWN2}),S=spot(240,-9.3);plain(b.p,b.y,b.y+.02,ORANGE);for(let k=0;k<=6;k++)S.box(-7+k*2.33,0,0,.1,2.9,.1,WHITE);S.box(0,0,.95,14,.07,.07,WHITE);S.box(0,0,.45,14,.07,.07,WHITE);S.box(0,1,2.9,15,.1,3,BROWN)}
  row(240,250,1,'rowpale',1020,{l:9.4});row(272,284,1,'rowtile',1060,{l:9.6,d:7,top:BROWN,out:0});row(276,288,-1,'rowcream',1100,{l:9.6,d:7,top:CREAM,out:0});
  }
  // ---- the road round the Pelé stadium: the same low shops where the map has houses close to the street, and Kuryanyuma with its stop
  function stadiumRoad(){row(27,38,1,'rowcream',100,{l:13,top:CREAM});row(33,39,-1,'rowpale',130,{l:13,d:7});row(52,66,1,'rowgrey',160,{l:12.5,top:GREY});row(62,70,-1,'rowcream',200,{l:12.5,d:7,top:CREAM});row(74,86,1,'rowgreen',230,{l:12.5,top:DGREEN});row(76,82,-1,'rowtile',260,{l:12.5,top:BROWN});
    row(373,382,1,'rowpale',300,{l:12});row(385,392,1,'rowlime',330,{l:11,top:lin('#ecd884')});row(395,400,1,'rowtile',360,{l:10.5,top:BROWN});row(406,413,1,'rowcream',390,{l:12,top:CREAM});row(416,424,1,'rowgreen',420,{l:9.6,d:7,top:DGREEN});row(434,442,-1,'rowgrey',450,{l:12,top:GREY});row(461,468,-1,'rowpale',480,{l:11})}
  for(const L of[warm,cold,green])add(L.g.mesh(L.m,0));add(Pv.mesh(world.mSide,2));add(Paint.mesh(world.mPaint,2));add(Tr.mesh(world.mTree,1));return K.done()}
