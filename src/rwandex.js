// Rwandex and Gikondo, from two clips of a friend (December 2026): the small roundabout full of flowers with its palm, the steel bow behind
// it, the yellow and the orange buildings, the street that runs down under casuarina trees, and the red ribbed wall at the bottom.
// Streets and house outlines follow the map; the exact spots of these buildings are our guess. Names of companies are left out.
import {hash} from './route.js';
import {roadside,lin,WHITE,GREY,STEEL,TILE,RED,CREAM,DARK} from './roadside.js';
import {isRwandex} from './where.js';
const BLACK=lin('#141414'),KERB=lin('#dfcb98'),PAVER=lin('#a58a68'),EARTH=lin('#7c4a30'),FLOWERS=['#ddd9ee','#8a6fc0','#c8452f','#e3c04a','#f1efe8'].map(lin),GREEN=['#3f6a25','#4c7a2c','#35581f','#5f8432'].map(lin);
export function rwandex(world,Geo,{words}){const r=world.r;if(!world.city||!isRwandex(r))return[];
  const{F,dx,dz,sign,few,take,pt,ang,gy,clear,lot,plant,wall,done}=roadside(world,Geo,words);
  // ---- the round island: kerb of black and yellow stones, a ring of pavers, grass, then flowers that rise to the middle
  {const[x,z]=pt(958,-(r.hw+9.6)),y=Math.max(r.ground(x,z),gy(958,-(r.hw+3)))+.06;clear(x,z,11);take(x-dx,z-dz,13);
    const ring=(q0,q1,y0,y1,c)=>{const n=48;for(let i=0;i<n;i++){const a=i/n*6.28319,b=(i+1)/n*6.28319,P=(q,t,h)=>[x+Math.cos(t)*q,y+h,z+Math.sin(t)*q];F.quad(P(q0,b,y0),P(q0,a,y0),P(q1,a,y1),P(q1,b,y1),null,typeof c==='function'?c(i):c,q0===q1?undefined:[0,1,0])}},kb=i=>i%4<2?BLACK:KERB;
    ring(6.9,6.9,-1.2,.2,kb);ring(6.9,6.6,.2,.2,kb);ring(6.6,5.4,.2,.22,i=>PAVER.map(v=>v*(.9+.2*hash(i,61))));ring(5.4,4.4,.22,.42,GREEN[1]);ring(4.4,2.4,.42,.72,GREEN[2]);ring(2.4,.02,.72,.85,EARTH);
    for(let k=0;k<(few?160:520);k++){const a=hash(k,62)*6.283,q=Math.sqrt(hash(k,63))*4.9,h=.25+.3*hash(k,64),X=x+Math.cos(a)*q,Z=z+Math.sin(a)*q,b=y+.22+.5*(1-q/5);F.box(X,b,Z,.34+.3*hash(k,65),h,.34+.3*hash(k,66),a,GREEN[hash(k,67)*4|0]);for(let m=0;m<2;m++)F.box(X+.16*(hash(k,69+m)-.5),b+h,Z+.16*(hash(k,75+m)-.5),.17,.13,.17,a+m,FLOWERS[(a*2.2+hash(k,68+m))%5|0])}
    world.plant&&plant('palm',958,-(r.hw+9.9),.62,1,1,1);
    F.box(x+2.6,y+.3,z-1.5,.13,7.2,.13,0,STEEL);F.box(x+3.4,y+7.3,z-1.5,1.8,.1,.12,0,STEEL);F.box(x+4.1,y+7.2,z-1.5,.5,.08,.22,0,WHITE);F.box(x-2.7,y+.3,z+2,.55,1,.4,.4,WHITE);
    // the steel bow behind the island
    const[bx,bz]=pt(953,-(r.hw+25)),by=r.ground(bx,bz),an=ang(953)+.6;let p=null;for(let i=0;i<=16;i++){const t=i/16*Math.PI,q=[bx+Math.cos(an)*Math.cos(t)*7,by+3+Math.sin(t)*3.4,bz+Math.sin(an)*Math.cos(t)*7];if(p)for(const o of[0,.6]){const u=v=>[v[0],v[1]+o,v[2]],d=v=>[v[0],v[1]+o-.17,v[2]];F.quad(d(p),d(q),u(q),u(p),null,STEEL);F.quad(d(q),d(p),u(p),u(q),null,STEEL)}p=q}for(const s of[-1,1])F.box(bx+Math.cos(an)*7*s,by-.4,bz+Math.sin(an)*7*s,.22,3.9,.22,an,STEEL)}
  // ---- round about the junction: the yellow building, a price board of a petrol station, the grey one with balconies, the orange one
  lot(968,r.hw+17,24,13,10,'yellowshop',{floors:3,edge:CREAM,top:CREAM});
  {const[x,z]=pt(974,r.hw+4.6),y=r.ground(x,z),a=ang(974);clear(x,z,3);F.box(x,y-.3,z,.4,6.4,1.5,a,DARK);for(let k=0;k<4;k++)F.box(x,y+1.7+k*1.05,z,.46,.8,1.35,a,lin('#d8622a'));F.box(x,y+5.7,z,.46,.5,1.5,a,lin('#f0b52e'))}
  lot(5,r.hw+18,17,13,16.5,'greybalcony',{floors:5,edge:WHITE,top:GREY});lot(17,r.hw+19,26,13,10.5,'orangeflats',{floors:3,edge:CREAM,top:lin('#d98a4e')});
  // ---- KK 559 Street: an even row of casuarinas, higher than the houses, on both sides
  for(let i=24;i<100;i+=few?5:2.6){const k=i*3|0;for(const s of[1,-1])if(hash(k,s+71)<.85)plant(hash(k,s+72)<.82?'gum':'cypress',i,s*(r.hw+4.4+hash(k,s+73)*3),.85+.4*hash(k,s+74),k,.8)}
  // ---- the bottom of the hill and Rwandex: the orange wall at the bend, then the long red wall in steps
  wall('orangewall',112,122,2,r.hw+4,CREAM);wall('ribwall',123,160,3.2,r.hw+4,RED);
  return done()}
