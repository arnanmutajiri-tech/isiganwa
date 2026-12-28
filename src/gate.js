// The big gate over the start and the finish: a banner across the road and a tall poster on each side. The words change
// during a race: first how far it is from 0 to the end, then the lap, and FINISH when the last lap is driven.
import * as T from '../vendor/three.js';
const FONT='"Saira Extra Condensed","Arial Narrow",Arial,sans-serif',INK='#0f1013',YEL='#f2b705',PAPER='#f6f4ee',GREEN='#1c8a4c',BLUE='#1f8fd0';
const lin=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
export const far=m=>m>=99500?Math.round(m/1000)+' KM':m>=950?(m/1000).toFixed(1).replace('.0','')+' KM':Math.round(m/10)*10+' M';
const tex=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return[c.getContext('2d'),t]};
const chequer=(k,x,y,w,h,s,a=INK,b=PAPER)=>{for(let j=0;j*s<h;j++)for(let i=0;i*s<w;i++){k.fillStyle=(i+j)%2?a:b;k.fillRect(x+i*s,y+j*s,Math.min(s,w-i*s),Math.min(s,h-j*s))}};
const word=(k,s,x,y,size,col,align='center',max=9999)=>{k.font=`800 ${size}px ${FONT}`;k.fillStyle=col;k.textAlign=align;k.textBaseline='middle';k.fillText(s,x,y,max);return Math.min(max,k.measureText(s).width)};
// a winner's cup, h high, standing on y
function cup(k,x,y,h,col){const s=h/100;k.save();k.translate(x,y);k.scale(s,s);k.fillStyle=k.strokeStyle=col;k.lineWidth=8;k.beginPath();k.moveTo(-32,-100);k.lineTo(32,-100);k.bezierCurveTo(32,-58,20,-42,7,-36);k.lineTo(7,-18);k.lineTo(24,-10);k.lineTo(24,0);k.lineTo(-24,0);k.lineTo(-24,-10);k.lineTo(-7,-18);k.lineTo(-7,-36);k.bezierCurveTo(-20,-42,-32,-58,-32,-100);k.fill();for(const d of[-1,1]){k.beginPath();k.moveTo(d*31,-90);k.bezierCurveTo(d*56,-92,d*52,-54,d*20,-50);k.stroke()}k.restore()}
// how: start, lap or finish. d: name of the place, metres of the race, lap that begins, laps
function banner(k,how,d){const W=2048,H=384;
  if(how==='finish'){k.fillStyle=PAPER;k.fillRect(0,0,W,H);chequer(k,0,0,W,H,40);k.fillStyle=YEL;k.beginPath();k.moveTo(330,0);k.lineTo(W-250,0);k.lineTo(W-330,H);k.lineTo(250,H);k.fill();cup(k,440,306,228,INK);cup(k,W-440,306,228,INK);word(k,'FINISH',W/2,208,370,INK,'center',980);return}
  k.fillStyle=how==='start'?YEL:INK;k.fillRect(0,0,W,H);chequer(k,0,0,W,40,20);chequer(k,0,H-40,W,40,20);const c=how==='start'?INK:PAPER,q=how==='start'?INK:YEL,big=how==='start'?'START':`LAP ${d.lap} OF ${d.laps}`,w=word(k,big,60,H/2+10,300,q,'left',760);
  // the way from 0 to the end, as a line with arrows
  const left=how==='start'?d.m:d.m*(1-(d.lap-1)/d.laps),x0=60+w+90,end=left?far(left):'ANYWHERE';k.font=`800 170px ${FONT}`;const e=k.measureText(end).width,x1=W-60-e;if(how==='start'){word(k,'0',x0,H/2+8,170,c,'left')}else word(k,'TO GO',x0,H/2+8,120,c,'left');
  const a=x0+(how==='start'?110:290),b=x1-50,n=Math.max(2,Math.floor((b-a)/74));for(let i=0;i<n;i++){const x=a+(b-a)*(i+.1)/n;k.fillStyle=c;k.globalAlpha=.35+.65*i/(n-1);k.beginPath();k.moveTo(x,H/2-52);k.lineTo(x+26,H/2-52);k.lineTo(x+62,H/2);k.lineTo(x+26,H/2+52);k.lineTo(x,H/2+52);k.lineTo(x+36,H/2);k.fill()}k.globalAlpha=1;word(k,end,W-60,H/2+8,170,c,'right')}
function poster(k,how,d,side){const W=256,H=512,f=how==='finish';k.fillStyle=f?INK:side<0?GREEN:BLUE;k.fillRect(0,0,W,H);chequer(k,0,0,W,32,32);chequer(k,0,H-32,W,32,32);
  if(f){cup(k,W/2,300,200,YEL);word(k,side<0?'FIRST':'GO FOR',W/2,362,92,PAPER,'center',220);word(k,side<0?'WINS':'GOLD',W/2,436,92,YEL,'center',220);return}
  if(side<0){word(k,how==='start'?'0':String(d.lap),W/2,190,250,PAPER);word(k,how==='start'?'KM':'LAP',W/2,332,110,YEL);word(k,how==='start'?'YOU START HERE':'KEEP PUSHING',W/2,430,46,PAPER,'center',226)}
  else{cup(k,W/2,250,170,YEL);word(k,'BE FIRST',W/2,322,74,PAPER,'center',226);word(k,d.m?'AFTER '+far(d.m):'YOUR OWN WAY',W/2,410,64,PAPER,'center',226)}}
// q: place and direction {x,y,z,tx,tz,hw}; ground(x,z) tells how high the legs stand. Returns the group and set(how, lap)
export function gate(world,Geo,q,d,ground){const g=new T.Group(),{x,y,z,tx,tz,hw}=q,a=Math.atan2(tz,tx),P=new Geo(0,1),K=lin(INK),S=lin('#9aa0a3'),Y=lin(YEL),L=hw+1.6,E=hw+3.5,at=l=>[x-tz*l,z+tx*l];
  for(const s of[-1,1]){for(const l of[L,E]){const[X,Z]=at(s*l),b=Math.min(y,ground?ground(X,Z):y);P.box(X,b-.6,Z,.26,y+9.4-b,.26,a,K);P.box(X,b-.1,Z,.6,.45,.6,a,Y)}
    for(let h=1.2;h<8.4;h+=1.8){const[X,Z]=at(s*(L+E)/2);P.box(X,y+h,Z,.1,.1,E-L,a,S)}
    // coloured flags on top
    for(let j=0;j<3;j++){const[X,Z]=at(s*(L+(E-L)*j/2)),c=lin([YEL,GREEN,BLUE][j]),ux=tx,uz=tz;P.box(X,y+8.8,Z,.05,2.5,.05,a,S);const A=[X,y+10.4,Z],B=[X-ux*1.2,y+10.45,Z-uz*1.2],C=[X-ux*1.2,y+11.15,Z-uz*1.2],D=[X,y+11.25,Z];P.quad(A,B,C,D,null,c);P.quad(B,A,D,C,null,c)}}
  for(const h of[5.3,8.75])P.box(x,y+h,z,.24,.16,2*E,a,K);g.add(P.mesh(world.mProp,3));
  const[kb,tb]=tex(2048,384),[k1,t1]=tex(256,512),[k2,t2]=tex(256,512),mat=t=>{const m=new T.MeshStandardMaterial({map:t,roughness:.6,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.28});return m},M=[mat(tb),mat(t1),mat(t2)];
  for(const f of[1,-1]){const put=(m,l,h,w,H)=>{const[X,Z]=at(l),b=new T.Mesh(new T.PlaneGeometry(w,H),m);b.position.set(X-f*tx*.19,y+h,Z-f*tz*.19);b.rotation.y=Math.atan2(-f*tx,-f*tz);g.add(b)};put(M[0],0,7.05,2*L-.3,3.3);for(const s of[-1,1])put(M[s*f<0?1:2],s*(L+E)/2,5.6,E-L-.3,3.6)}
  let was='';const set=(how,lap=1)=>{const key=how+lap+d.m+d.laps;if(key===was)return;was=key;const o={...d,lap};banner(kb,how,o);poster(k1,how,o,-1);poster(k2,how,o,1);for(const t of[tb,t1,t2])t.needsUpdate=true};
  g.userData.firm=1;world.root.add(g);return{g,d,set}}
