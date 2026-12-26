// The cars to choose from. Our own designs in four styles, next to the yellow hatchback of car-model.js. Only the look differs:
// all of them stand on the same wheels as far as physics.js knows, so every car drives the same and the leaderboard stays fair.
// The names are Rwandan animals. No real makers, badges or copied shapes.
import * as T from '../vendor/three.js';
import {clamp,lerp,smooth} from './route.js';
import {SPEC} from './physics.js';
export const CARS={
  umusambi:{name:'Umusambi',say:'Hatchback',color:'#f2b705'}, // crowned crane
  ingwe:{name:'Ingwe',say:'Supercar',color:'#c8141c'}, // leopard
  kagoma:{name:'Kagoma',say:'Sports coupe',color:'#8d949b'}, // eagle
  ingagi:{name:'Ingagi',say:'Big 4x4',color:'#2c5a3f'}, // gorilla
  intashya:{name:'Intashya',say:'Rally car',color:'#1c62c4'}}; // swallow
export const KINDS=Object.keys(CARS),kindOf=k=>CARS[k]?k:KINDS[0];
// which colour each player's car gets: its own one, unless somebody before them in the list drives the same car
export function paints(list,used=['#d3222b','#1f6fd6','#1f9d57','#e9e7df','#e8702a','#7d3fc4','#f2b705']){const seen={};return list.map(p=>{const k=kindOf(p.kind),n=seen[k]=(seen[k]||0)+1;if(n===1)return CARS[k].color;const near=c=>new T.Color(c).getHSL({}).h,own=near(CARS[k].color);return used.filter(c=>{const d=Math.abs(near(c)-own);return Math.min(d,1-d)>.06||c==='#e9e7df'})[n-2]||used[4]})}

const FW=-SPEC.front,RW=SPEC.wheelbase-SPEC.front,pw=(v,n)=>Math.sign(v)*Math.abs(v)**n,bell=(v,c,w)=>Math.exp(-(((v-c)/w)**2));
// a smooth line through points that never overshoots them
function curve(...P){const n=P.length,d=[],m=[];for(let i=0;i<n-1;i++)d.push((P[i+1][1]-P[i][1])/(P[i+1][0]-P[i][0]));for(let i=0;i<n;i++)m.push(i===0?d[0]:i===n-1?d[n-2]:d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]));
  return x=>{if(x<=P[0][0])return P[0][1];if(x>=P[n-1][0])return P[n-1][1];let i=0;while(x>P[i+1][0])i++;const h=P[i+1][0]-P[i][0],t=(x-P[i][0])/h,a=t*t,b=a*t;return(2*b-3*a+1)*P[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*P[i+1][1]+(b-a)*h*m[i+1]}}

// ---- the shapes. Metres from the ground (y), z- is the nose. L half length, MID middle, W half width, R wheel, Ra wheel arch,
// deck: height of the bonnet, shoulders and tail; bump: wings over the wheels; roof: height of the cabin; belt: where it starts
const SHAPES={
  ingwe:{L:2.17,MID:.09,W:.965,R:.345,Ra:.402,low:.17,r:.075,nF:4,nR:4.6,
    deck:curve([-2.08,.50],[-1.7,.62],[-1.25,.72],[-.7,.80],[.2,.84],[1,.93],[1.9,.95],[2.26,.93]),bump:(f,z)=>.085*bell(z,-1.22,.42)*bell(f,.84,.24)+.055*bell(z,1.36,.5)*bell(f,.86,.26)-.035*bell(z,-1.3,.7)*bell(f,0,.4),
    side:(y,z)=>1-.075*smooth(.5,.18,y)-.05*smooth(.62,.95,y)-.055*bell(z,.25,.55)*bell(y,.52,.2)+.02*bell(z,1.36,.45)*bell(y,.72,.2),nose:y=>.05+.36*smooth(.30,.62,y),tail:y=>.10*smooth(.75,.2,y)+.04*smooth(.8,.95,y),
    cab:{z0:-1.08,z1:1.86,zw:-.12,zr:.42,top:curve([-1.08,.735],[-.62,1.0],[-.12,1.145],[.15,1.165],[.5,1.14],[1.2,1.02],[1.86,.935]),wide:curve([-1.08,.70],[-.3,.78],[.4,.77],[1.86,.50]),n:3,tum:.13,bow:.30},side0:-.62,side1:.52,bp:[],inn:{y:-.215,z:.07,back:0},eye:[.985,.27],hood:[.98,-.95],flame:[.03,.17],plate:[.62,2.275],plateF:[.33,-2.09]},
  kagoma:{L:2.2,MID:.03,W:.94,R:.342,Ra:.398,low:.18,r:.085,nF:3.8,nR:4.4,
    deck:curve([-2.15,.66],[-1.8,.76],[-1.2,.85],[-.62,.93],[.6,.95],[1.6,.985],[2.0,.985],[2.22,.955]),bump:(f,z)=>.035*bell(z,-1.2,.5)*bell(f,.86,.22)+.03*bell(z,1.36,.55)*bell(f,.9,.24)+.018*bell(f,.42,.13)*smooth(-.5,-1,z),
    side:(y,z)=>1-.06*smooth(.5,.2,y)-.05*smooth(.74,1,y)+.012*bell(y,.76,.045)-.02*bell(z,.1,.6)*bell(y,.55,.2)+.035*bell(z,1.4,.5)*bell(y,.74,.18),nose:y=>.03+.15*smooth(.45,.74,y),tail:y=>.12*smooth(.7,.2,y)+.05*bell(y,.68,.1),
    cab:{z0:-.74,z1:1.98,zw:.02,zr:.72,top:curve([-.74,.91],[-.35,1.12],[.02,1.285],[.35,1.32],[.75,1.29],[1.4,1.14],[1.98,.98]),wide:curve([-.74,.72],[0,.79],[.8,.77],[1.98,.60]),n:3.2,tum:.16,bow:.26},side0:-.42,side1:1.12,bp:[.52],inn:{y:-.10,z:.07,back:0},eye:[1.115,.33],hood:[1.06,-.95],flame:[.02,.14],plate:[.66,2.245],plateF:[.40,-2.165]},
  ingagi:{L:2.03,MID:.07,W:.93,R:.405,Ra:.485,low:.44,r:.05,nF:9,nR:11,
    deck:curve([-1.96,1.10],[-1.2,1.135],[-.7,1.16],[2.1,1.17]),bump:(f,z)=>.022*bell(f,0,.42)*smooth(-.7,-.95,z),
    side:(y,z)=>1-.025*smooth(.7,.42,y)-.012*smooth(.95,1.17,y)+.01*bell(y,.98,.03),nose:y=>.015+.03*smooth(.9,1.12,y),tail:()=>.01,
    cab:{z0:-.74,z1:2.07,zw:-.40,zr:1.98,top:curve([-.74,1.155],[-.40,1.80],[-.2,1.875],[.6,1.90],[1.7,1.885],[1.98,1.84],[2.07,1.165]),wide:curve([-.74,.86],[2.07,.89]),n:9,tum:.10,bow:.06},side0:-.42,side1:1.84,bp:[.42,1.22],inn:{y:.30,z:.22,back:1,trim:-.32},eye:[1.515,.46],hood:[1.42,-.95],flame:[.16,.08],tall:.4,plate:[.60,2.186],plateF:[.62,-2.125]},
  intashya:{L:1.89,MID:.05,W:.905,R:.335,Ra:.40,low:.22,r:.075,nF:4.2,nR:5.4,
    deck:curve([-1.83,.74],[-1.5,.84],[-1,.92],[-.7,.955],[.8,.985],[1.94,1.0]),bump:(f,z)=>.03*bell(z,-1.2,.4)*bell(f,.86,.22),
    side:(y,z)=>1-.045*smooth(.5,.2,y)-.04*smooth(.75,1,y)+.045*bell(z,1.36,.42)*bell(y,.62,.2)+.045*bell(z,-1.22,.42)*bell(y,.62,.2),nose:y=>.03+.12*smooth(.5,.82,y),tail:y=>.05*smooth(.9,.3,y),
    cab:{z0:-.84,z1:1.86,zw:-.22,zr:1.30,top:curve([-.84,.945],[-.5,1.20],[-.22,1.40],[.1,1.465],[.7,1.475],[1.3,1.43],[1.62,1.24],[1.86,1.0]),wide:curve([-.84,.74],[0,.80],[1.3,.78],[1.86,.70]),n:4,tum:.17,bow:.20},side0:-.50,side1:1.42,bp:[.36],inn:{y:.0,z:.09,back:1},eye:[1.21,.35],hood:[1.06,-.98],flame:[.03,-.09],plate:[.60,1.955],plateF:[.36,-1.85]}};
export const shape=k=>SHAPES[k];

// old Rwandan imigongo patterns: diamonds and zigzags in black, white and red earth
let pattern=null;function imigongo(){if(pattern)return pattern;const c=document.createElement('canvas');c.width=1024;c.height=128;const x=c.getContext('2d');x.fillStyle='#f3efe4';x.fillRect(0,0,1024,128);
  for(let i=0;i<16;i++){const X=i*64+32;for(const[r,col]of[[64,'#17130f'],[48,'#f3efe4'],[34,'#a8371d'],[18,'#f3efe4'],[8,'#17130f']]){x.fillStyle=col;x.beginPath();x.moveTo(X,64-r);x.lineTo(X+r*.5,64);x.lineTo(X,64+r);x.lineTo(X-r*.5,64);x.fill()}}x.fillStyle='#17130f';x.fillRect(0,0,1024,5);x.fillRect(0,123,1024,5);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return pattern=new T.MeshStandardMaterial({map:t,roughness:.42,side:T.DoubleSide})}

// puts the outside of one of these cars together. add(geometry, material) places a piece, grid makes a bent sheet
export function shell(kind,{add,grid,m}){const D=SHAPES[kind],{L,MID,W,Ra,R,r,low,cab}=D,{paint,black,plastic,dark,glass,chrome,head,tail,revm}=m;
  const nOf=oz=>oz<0?D.nF:D.nR,box=(w,h,d,x,y,z,mat,rx=0)=>{const o=add(new T.BoxGeometry(w,h,d),mat);o.position.set(x,y,z);o.rotation.x=rx;return o},rod=(R1,len,x,y,z,mat,ax='x',seg=14)=>{const o=add(new T.CylinderGeometry(R1,R1,len,seg),mat);if(ax==='x')o.rotation.z=Math.PI/2;if(ax==='z')o.rotation.x=Math.PI/2;o.position.set(x,y,z);return o};
  const ring=t=>{const a=t*Math.PI*2,c=-Math.cos(a),n=nOf(c);return[pw(Math.sin(a),2/n),pw(c,2/n)]};
  const push=(oz,y)=>oz<0?D.nose(y)*smooth(.62,1,-oz):-D.tail(y)*smooth(.62,1,oz);
  const top=(f,z)=>D.deck(z)+D.bump(f,z)-.012*f*f;
  const at=(ox,oz,y,off)=>{const z=oz*L+MID,k=D.side(y,z);return[ox*(W*k+off),y,z+push(oz,y)+oz**3*off]},skin=(t,y,off=0)=>at(...ring(t),y,off);
  const arch=(z,s)=>{if(s<.6)return 0;let b=0;for(const c of[FW,RW]){const d=Math.abs(z-c);if(d<Ra)b=Math.max(b,R+Math.sqrt(Ra*Ra-d*d))}return b};
  const TS=(()=>{const a=[0];let last=0;for(let i=1;i<=3000;i++){const t=i/3000,[ox,oz]=ring(t),z=oz*L+MID;let near=9;for(const c of[FW,RW])near=Math.min(near,Math.abs(Math.abs(z-c)-Ra));const s=Math.abs(ox);if(t-last>=(s>.6&&near<.04?.0009:s>.6&&near<.3?.004:.0085)||i===3000){a.push(t);last=t}}a[a.length-1]=1;return a})(),nu=TS.length-1;
  // ---- painted body: sides, a rounded edge, then the bonnet, shoulders and tail
  const ns=16,nr=5,nl=14,edge=1-r/W;
  {const g=grid(nu,ns+nr+nl,(u,v,i,j)=>{const[ox,oz]=ring(TS[i]),z=oz*L+MID,s=Math.abs(ox),h=top(1,z),y0=Math.max(low+.05*smooth(.8,1,Math.abs(oz)),arch(z,s));
      if(j<=ns){const y=lerp(Math.min(y0,h-r),h-r,j/ns),p=at(ox,oz,y,0);let b=0;if(s>.6)for(const c of[FW,RW])b=Math.max(b,bell(Math.hypot(z-c,y-R)-Ra,.02,.055)*.036);p[0]+=Math.sign(p[0])*b;return p}
      const q=at(ox,oz,h-r,0);if(j<=ns+nr){const a=(j-ns)/nr*Math.PI/2;return[q[0]*(1-r*(1-Math.cos(a))/W),h-r+Math.sin(a)*r,q[2]+push(oz,h)*0-Math.sign(oz)*r*(1-Math.cos(a))*oz*oz]}
      const f=1-(j-ns-nr)/nl;return[q[0]*edge*f,top(f,z),q[2]-Math.sign(oz)*r*oz*oz]});
    const P=g.attributes.position,I=g.index.array,o=[];for(let k=0;k<I.length;k+=3){const a=I[k],b=I[k+1],c=I[k+2],x=Math.abs(P.getX(a)+P.getX(b)+P.getX(c))/3,y=(P.getY(a)+P.getY(b)+P.getY(c))/3,z=(P.getZ(a)+P.getZ(b)+P.getZ(c))/3;if(y>D.deck(z)-.06&&z>cab.z0+.16&&z<Math.min(cab.z1-.12,D.side1+.1)&&x<cab.wide(z)-.07)continue;o.push(a,b,c)}g.setIndex(o);
    const C=new Float32Array(P.count*3);for(let i=0;i<P.count;i++){const y=P.getY(i),z=P.getZ(i);let k=lerp(.5,1,smooth(low-.05,low+.34,y));for(const c of[FW,RW])k=Math.min(k,lerp(.42,1,smooth(Ra-.02,Ra+.09,Math.hypot(z-c,y-R))));C.fill(k,i*3,i*3+3)}g.setAttribute('color',new T.BufferAttribute(C,3));add(g,paint)}
  add(grid(nu,3,(u,v,i,j)=>{const[ox,oz]=ring(TS[i]),z=oz*L+MID,b=Math.max(low-.045,arch(z,Math.abs(ox))),y=lerp(b,Math.max(b,low+.055),j/3);return at(ox,oz,y,j===0?-.05:.012)}),plastic);
  add(grid(nu,2,(u,v,i,j)=>{const[ox,oz]=ring(TS[i]),z=oz*L+MID,y=Math.max(low,arch(z,Math.abs(ox))),p=at(ox,oz,y,-.012);if(j===1){p[0]*=.66;p[1]=Math.min(y,top(.6,z)-.09)}if(j===2){p[0]=0;p[1]=Math.min(y,.45)}return p}),dark);
  // ---- sheets that lie on the body: at the side, the nose, the tail, or on top
  const Y=(y,u)=>typeof y==='function'?y(u):y;
  const side=(s,z0,z1,y0,y1,off,mat,n=20,k=6)=>add(grid(n,k,(u,v)=>{const oz=(lerp(z0,z1,u)-MID)/L;return at(s*(1-Math.min(1,Math.abs(oz))**nOf(oz))**(1/nOf(oz)),oz,lerp(Y(y0,u),Y(y1,u),v),off)},false),mat);
  const end=(e,x0,x1,y0,y1,off,mat,n=20,k=5)=>add(grid(n,k,(u,v)=>{const x=lerp(x0,x1,u),q=e<0?D.nF:D.nR;return at(x,e*(1-Math.min(.9999,Math.abs(x))**q)**(1/q),lerp(Y(y0,u),Y(y1,u),v),off)},false),mat);
  const lid=(x0,x1,z0,z1,off,mat,n=10,k=14)=>add(grid(n,k,(u,v)=>{const z=lerp(Y(z0,u),Y(z1,u),v),oz=clamp((z-MID)/L,-1,1),n=nOf(oz),w=(1-Math.abs(oz)**n)**(1/n)*W*D.side(D.deck(z),z)*edge,x=lerp(x0,x1,u),f=Math.min(1,Math.abs(x)/Math.max(w,.01));return[x,top(f,z)+off,z+push(oz,top(1,z)-r)-Math.sign(oz)*r*oz*oz]},false),mat);
  // ---- cabin: arches from one side over the roof to the other, cut into windows, posts and roof
  const can=(a,z,off=0)=>{const th=a*Math.PI,b=D.deck(z)-.05,h=Math.max(.002,cab.top(z)-b),w=cab.wide(z),sy=Math.sin(th)**(2/cab.n),x=-pw(Math.cos(th),2/cab.n)*w*(1-cab.tum*sy*Math.min(1,h/.35)),q=(x/w)**2;return[x+Math.sign(x)*off*(1-sy*.6),b+h*sy+off*sy,z+cab.bow*q*smooth(cab.zw+.45,cab.z0,z)-cab.bow*.5*q*smooth(cab.zr,cab.z1,z)-off*.6*smooth(cab.zw+.05,cab.zw-.1,z)+off*.6*smooth(cab.zr-.05,cab.zr+.1,z)]};
  const pane=(a0,a1,z0,z1,mat,off=0,n=16,k=24)=>{const o=add(grid(n,k,(u,v)=>can(lerp(a0,a1,u),lerp(z0,z1,v),off),false),mat);if(mat===glass)o.renderOrder=2;return o};
  const c1=.205,c2=.262,both=f=>{f(a=>a);f(a=>1-a)};
  pane(c2,1-c2,cab.z0,cab.zw,glass,0,24);pane(c2,1-c2,cab.zw,cab.zr,D.roofBlack?black:paint,0,24);
  const sill=Math.asin(.13**(cab.n/2))/Math.PI; // the lowest 13 % of the side windows is a dark edge
  both(a=>{pane(a(c1),a(c2),cab.z0,cab.z1,paint,.004,5,70);pane(a(sill*.9),a(c1),D.side0,D.side1,glass);pane(a(0),a(c1),cab.z0,D.side0,black,.002);pane(a(0),a(c1),D.side1,cab.z1,paint,.002);pane(a(0),a(sill),D.side0,D.side1,black,.006,3);for(const z of D.bp)pane(a(sill),a(c1),z-.035,z+.035,black,.006,8,3)});
  pane(c2,1-c2,cab.zw-.035,cab.zw+.02,black,.004,24,3);pane(c2,1-c2,cab.z0,cab.z0+.05,black,.003,24,3);
  // seams, handles, mirrors
  const seam=(s,z,y0,y1)=>side(s,z-.004,z+.004,y0,y1,.0018,dark,1,12);
  const mirror=(z,y,x=cab.wide(z)+.15)=>{for(const s of[1,-1]){const q=add(new T.SphereGeometry(.1,20,14),black);q.scale.set(1.05,.62,.72);q.position.set(s*x,y,z);box(.16,.022,.05,s*(x-.10),y-.045,z+.02,black);const g=add(new T.CircleGeometry(.075,20),chrome);g.scale.set(1.15,.68,1);g.position.set(s*x,y,z+.074);g.castShadow=false}};
  const pipes=(rr=.06)=>{for(const s of[1,-1]){const y=.225+D.flame[0],z=2.02+D.flame[1],e=add(new T.CylinderGeometry(rr,rr,.16,22,1,true),chrome);e.rotation.x=Math.PI/2;e.position.set(s*.52,y,z-.06);const d=add(new T.CircleGeometry(rr-.003,22),dark);d.position.set(s*.52,y,z-.04)}};
  const S=[1,-1];
  if(kind==='ingwe'){
    end(-1,-.60,.60,.205,.315,.010,dark,34);for(const s of S){end(-1,s*.70,s*.93,.22,u=>lerp(.36,.42,u),.010,dark,14);end(-1,s*.645,s*.665,.19,.38,.03,black,2);
      lid(s*.56,s*.80,u=>lerp(-1.98,-1.62,u),u=>lerp(-1.80,-1.40,u),.004,black,10,8);lid(s*.58,s*.78,u=>lerp(-1.93,-1.63,u),u=>lerp(-1.90,-1.60,u),.010,head,10,2);lid(s*.62,s*.75,u=>lerp(-1.82,-1.62,u),u=>lerp(-1.76,-1.56,u),.010,head,6,2);
      side(s,.50,1.0,u=>lerp(.60,.36,u),u=>lerp(.70,.80,u),.006,dark,16,8);side(s,.62,.98,u=>lerp(.60,.56,u),u=>lerp(.615,.585,u),.022,black,8,1);side(s,-.85,1.0,.215,.245,.035,black,20,2);
      seam(s,-.66,.24,.82);seam(s,.46,.24,.84);side(s,-.66,.46,.232,.238,.0018,dark,20,1);side(s,.28,.40,.72,.735,.012,black,6,1);
      end(1,s*.40,s*.90,.735,.80,.006,black,16,3);for(const y of[.748,.775])end(1,s*.42,s*.885,y,y+.012,.012,tail,16,1);end(1,s*.30,s*.38,.70,.715,.010,revm,4,1)}
    box(1.24,.022,.24,0,.158,-1.90,black);end(1,-.93,.93,.80,.812,.010,tail,40,1);end(1,-.70,.70,.21,.42,.008,dark,30);for(const x of[-.42,-.21,0,.21,.42])box(.014,.17,.42,x,.235,2.08,black,-.16);
    // slats over the engine, and a thin tail wing on two feet
    pane(c2,1-c2,cab.zr,1.52,black,.002,24,20);pane(c2,1-c2,1.52,cab.z1,paint,0,24,10);for(let i=0;i<6;i++){const z=.60+i*.155;pane(.33,.67,z,z+.05,black,.022,12,2)}
    {const w=add(grid(30,8,(u,v)=>{const x=(u-.5)*1.62,a=v*Math.PI*2;return[x,1.105+Math.sin(a)*.014+Math.cos(a)*.022,2.06+Math.cos(a)*.13]},false),black);w.castShadow=true;for(const s of S){box(.02,.17,.13,s*.50,1.01,2.04,black);box(.016,.09,.28,s*.81,1.095,2.06,black)}}
    lid(-.004,.004,-1.95,-1.1,.0025,dark,1,20);mirror(-.60,.965);pipes(.066)}
  if(kind==='kagoma'){
    // a wide low mouth, a slim row of upright bars, and lamps drawn as three short lines
    end(-1,-.90,.90,.255,u=>.375+.03*Math.abs(u*2-1),.010,dark,40);end(-1,-.88,.88,.30,.312,.020,paint,40,1);end(-1,-.52,.52,.52,u=>.60-.012*Math.abs(u*2-1),.008,dark,30);for(let i=0;i<14;i++){const x=-.49+i*.0754;end(-1,x-.004,x+.004,.525,.59,.016,chrome,1,3)}
    for(const s of S){end(-1,s*.60,s*.965,u=>lerp(.59,.61,u),u=>lerp(.665,.70,u),.006,black,18,4);for(let i=0;i<3;i++)end(-1,s*(.63+i*.105),s*(.70+i*.108),u=>.612+i*.007,u=>.655+i*.010,.012,head,6,3);
      seam(s,-.62,.26,.93);seam(s,.60,.26,.95);side(s,-.62,.60,.262,.268,.0018,dark,20,1);side(s,.38,.52,.80,.815,.014,paint,6,1);side(s,-1.0,1.0,.235,.262,.022,plastic,20,2);side(s,-.80,-.70,u=>.60,u=>lerp(.74,.70,u),.006,dark,5,3);
      end(1,s*.05,s*.955,.80,.826,.012,tail,24,1);end(1,s*.55,s*.80,.755,.772,.010,revm,8,1);lid(s*.012,s*.02,1.98,2.0,.001,dark,1,1)}
    end(1,-.96,.96,.785,.84,.006,black,40,2);end(1,-.72,.72,.23,.40,.008,plastic,30);for(const x of[-.3,-.1,.1,.3])box(.014,.12,.36,x,.235,2.06,plastic,-.16);box(1.2,.02,.16,0,.165,-2.0,plastic);
    pane(c2,1-c2,cab.zr,1.80,glass,0,24);pane(c2,1-c2,1.80,cab.z1,paint,0,24,8);pane(c2,1-c2,cab.zr-.02,cab.zr+.03,black,.004,24,3);
    add(grid(34,6,(u,v)=>{const x=(u-.5)*1.46,z=lerp(1.98,2.16,v);return[x,.966+.075*v*v-.03*Math.abs(x)**3,z-.12*x*x]},false),paint);
    for(const s of S)lid(s*.50,s*.508,-1.9,-.85,.0025,dark,1,20);mirror(-.42,1.045);pipes(.062)}
  if(kind==='ingagi'){
    for(const s of S){ // wide dark arches, steps, square lamps
      for(const c of[FW,RW])add(grid(30,3,(u,v)=>{const a=lerp(-.18,Math.PI+.18,u),q=Ra-.01+(v>.4?.075:0),k=v<.2||v>.8?0:.05;return[s*(W*.985+k),R+Math.sin(a)*q,c-Math.cos(a)*q]},false),plastic);
      side(s,-.66,.80,.44,.52,.035,plastic,16,2);box(.20,.045,1.35,s*.985,.40,.07,plastic);
      seam(s,-.60,.52,1.15);seam(s,.42,.52,1.15);seam(s,1.22,.70,1.15);side(s,.22,.36,1.03,1.052,.02,plastic,4,1);side(s,1.02,1.16,1.03,1.052,.02,plastic,4,1);side(s,-1.66,1.95,.955,.985,.012,plastic,30,2);
      end(-1,s*.60,s*.94,.80,1.02,.012,black,10,4);end(-1,s*.64,s*.90,.835,.985,.022,head,8,3);end(-1,s*.68,s*.86,.72,.755,.016,chrome,6,1);
      end(1,s*.86,s*.97,.72,1.04,.014,black,5,4);end(1,s*.875,s*.955,.88,1.02,.022,tail,4,3);end(1,s*.875,s*.955,.75,.80,.022,revm,4,1);box(.24,.34,.02,s*.77,.36,-.70,dark);box(.24,.34,.02,s*.77,.36,1.90,dark);
      box(.045,.045,2.0,s*.66,1.965,.75,plastic);for(const z of[-.1,.75,1.6])box(.04,.09,.04,s*.66,1.925,z,plastic)}
    end(-1,-.58,.58,.80,1.02,.010,dark,20);for(let i=0;i<3;i++)end(-1,-.575,.575,.83+i*.066,.858+i*.066,.026,i===1?chrome:black,20,1);
    box(1.80,.20,.20,0,.62,-2.02,plastic);box(.9,.14,.05,0,.50,-2.05,chrome,.35);for(const s of S){const h=add(new T.TorusGeometry(.045,.014,8,16),chrome);h.position.set(s*.60,.60,-2.13);rod(.05,.03,s*.42,.735,-2.05,head,'z',18)}rod(.028,1.1,0,.80,-2.10,plastic);for(const s of S)rod(.028,.16,s*.54,.74,-2.10,plastic,'y');
    box(1.80,.18,.16,0,.60,2.10,plastic);for(let i=0;i<8;i++)box(1.34,.03,.05,0,1.985,-.16+i*.26,plastic);box(1.10,.075,.07,0,2.0,-.30,black);for(let i=0;i<6;i++)box(.14,.05,.02,-.425+i*.17,2.0,-.338,head);
    box(.34,.22,.46,-.38,2.10,1.25,plastic);for(const s of S)box(.03,.22,.02,.15+s*.10,2.1,.9,plastic);{const j=box(.30,.24,.40,.22,2.11,1.2,black);j.material=paint;j.geometry.setAttribute('color',new T.BufferAttribute(new Float32Array(72).fill(.8),3))}
    pane(c2,1-c2,1.985,cab.z1,paint,0,24,12);{const g=add(new T.PlaneGeometry(1.14,.42),glass);g.position.set(0,1.52,2.085);g.rotation.x=-.05}
    {const w=add(new T.CylinderGeometry(.36,.36,.22,40),m.rubber);w.rotation.x=Math.PI/2;w.position.set(.10,1.02,2.215);const c=add(new T.CylinderGeometry(.24,.25,.03,36),paint);c.rotation.x=Math.PI/2;c.position.set(.10,1.02,2.335);const d=add(new T.TorusGeometry(.17,.012,8,36),black);d.position.set(.10,1.02,2.352)} // spare wheel
    rod(.045,.95,.90,1.52,-.62,plastic,'y');box(.11,.13,.13,.90,2.03,-.62,plastic);lid(-.42,-.41,-1.88,-.8,.003,dark,1,12);lid(.41,.42,-1.88,-.8,.003,dark,1,12);lid(-.30,.30,-1.05,-.86,.006,plastic,8,3);mirror(-.52,1.30);
    pipes(.045)}
  if(kind==='intashya'){
    const im=imigongo(),white=new T.MeshStandardMaterial({color:0xf1f0ea,roughness:.4,side:T.DoubleSide}),flap=new T.MeshStandardMaterial({color:0xc4311b,roughness:.8,side:T.DoubleSide});
    end(-1,-.60,.60,.27,.44,.010,dark,30);end(-1,-.50,.50,.60,.655,.010,dark,26);
    for(const s of S){end(-1,s*.60,s*.97,u=>lerp(.60,.64,u),u=>lerp(.705,.755,u),.006,black,16,4);end(-1,s*.66,s*.93,u=>lerp(.622,.655,u),u=>lerp(.69,.735,u),.014,head,12,3);end(-1,s*.72,s*.92,.30,.42,.010,dark,10);
      side(s,-.70,.86,u=>lerp(.40,.46,u),u=>lerp(.60,.66,u),.006,im,26,4);side(s,-1.66,-.76,.735,.765,.006,white,14,1);side(s,-.70,1.75,.735,.765,.006,white,30,1);
      seam(s,-.66,.28,.95);seam(s,.40,.28,.97);side(s,.20,.33,.83,.845,.014,paint,5,1);box(.26,.36,.015,s*.78,.24,-.76,flap);box(.26,.36,.015,s*.78,.24,1.84,flap);side(s,-.86,1.0,.21,.25,.035,plastic,18,2);
      end(1,s*.80,s*.965,.60,.93,.008,black,8,6);end(1,s*.82,s*.955,.80,.90,.014,tail,6,3);end(1,s*.82,s*.955,.70,.735,.014,revm,6,1);end(1,s*.82,s*.955,.63,.665,.014,tail,6,1);
      lid(s*.10,s*.24,-1.76,-.90,.004,white,4,16);lid(s*.42,s*.62,-1.30,-1.05,.005,dark,6,4)}
    // four lamps on the nose for night stages
    box(1.02,.05,.06,0,.74,-1.86,plastic);for(const x of[-.40,-.135,.135,.40]){rod(.105,.10,x,.835,-1.86,black,'z',26);for(const[q,mat,z]of[[.092,white,-1.915],[.042,head,-1.918]]){const l=add(new T.CircleGeometry(q,26),mat);l.position.set(x,.835,z);l.rotation.y=Math.PI}}
    box(.42,.075,.34,0,.965,-1.06,black);box(.38,.05,.02,0,.965,-1.235,dark);box(.30,.075,.30,0,1.495,.18,black);box(.26,.05,.02,0,1.495,.025,dark);
    pane(c2,1-c2,cab.zr,1.72,glass,0,24);pane(c2,1-c2,1.72,cab.z1,paint,0,24,6);pane(c2,1-c2,cab.zr-.02,cab.zr+.02,black,.004,24,3);
    // tall wing at the back of the roof
    for(const[y,z,w]of[[1.60,1.62,.15],[1.47,1.55,.08]])add(grid(26,8,(u,v)=>{const x=(u-.5)*1.42,a=v*Math.PI*2;return[x,y+Math.sin(a)*.013+Math.cos(a)*.035,z+Math.cos(a)*w]},false),black);for(const s of S){box(.022,.24,.38,s*.71,1.545,1.60,flap);box(.02,.20,.10,s*.34,1.52,1.50,black)}
    end(1,-.80,.80,.835,.850,.004,dark,30,1);end(1,-.78,.78,.25,.44,.010,plastic,30);lid(-.004,.004,-1.7,-.9,.002,dark,1,14);mirror(-.46,1.065);pipes(.058)}
}
// wheels: how wide the tyre is, how many spokes, how thick, and their colour
export const WHEELS={umusambi:{R:.325,w:1,n:5,t:1,col:0x6a6e72},ingwe:{R:.345,w:1.22,n:10,t:.55,col:0x2a2c2f,rough:.35},kagoma:{R:.342,w:1.08,n:10,t:.6,col:0x85898d},ingagi:{R:.405,w:1.22,n:6,t:1.35,col:0x26282a,rough:.55,rim:.80},intashya:{R:.335,w:1.05,n:8,t:.75,col:0xf0efe9,rough:.4,metal:.1}};
