// The big screen beside the start: which lap it is and who is in front. It is drawn again only when the words change.
import * as T from '../vendor/three.js';
const FONT='"Saira Extra Condensed","Arial Narrow",Arial,sans-serif',W=768,H=432;
// world gets a screen(o) that everybody can call. i = step of the road, l = metres to the right of its middle, w = how wide
export function bigScreen(world,Geo,i,l,w=9){const r=world.r,c=document.createElement('canvas');c.width=W;c.height=H;const k=c.getContext('2d'),t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;let was='';
  const h=w*H/W,x=r.x[i]-r.tz[i]*l,z=r.z[i]+r.tx[i]*l,y=Math.max(r.y[i],r.ground(x,z))+4.6,g=new T.Group(),B=new Geo(0,1),D=[.02,.022,.025],S=[.32,.34,.36];
  B.box(0,-.25,-.35,w+.5,h+.5,.5,0,D);for(const s of[-1,1])B.box(s*w*.36,-7.5,-.5,.45,8+h,.45,0,S);B.box(0,-2.6,-.5,w*.72,.25,.25,0,S);g.add(B.mesh(world.mProp,1));
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t,color:0xd8d8d8,toneMapped:false}));m.position.y=h/2;g.add(m);
  // it looks at the cars that come from the line, turned a little to the road
  const e=Math.sign(l)*.42;g.position.set(x,y,z);g.rotation.y=Math.atan2(-r.tx[i],-r.tz[i])+e;world.root.add(g);
  const words=(s,X,Y,size,col,al='left',max=W-60)=>{k.fillStyle=col;k.font=`800 ${size}px ${FONT}`;k.textAlign=al;k.textBaseline='middle';k.fillText(s,X,Y,max)};
  const draw=o=>{const key=JSON.stringify(o||0);if(key===was)return;was=key;k.fillStyle='#07090c';k.fillRect(0,0,W,H);['#00a1de','#fad201','#20603d'].forEach((q,j)=>{k.fillStyle=q;k.fillRect(j*W/3,H-16,W/3+1,16)});
    if(!o){words('MURAHO',W/2,150,170,'#f6f4ee','center');words(world.names[0].toUpperCase(),W/2,310,130,'#f2b705','center')}
    else{k.fillStyle=o.last?'#d3222b':'#14181d';k.fillRect(0,0,W,120);words(o.done?'FINISH':o.last?'LAST LAP':`LAP ${o.lap} OF ${o.laps}`,W/2,64,104,'#f6f4ee','center');o.top.forEach((q,j)=>{const Y=172+j*88;k.fillStyle=q.color;k.fillRect(30,Y-32,16,64);words(String(j+1),72,Y+3,78,'#8d949b');words(q.name.toUpperCase(),130,Y+3,78,q.me?'#f2b705':'#f6f4ee','left',W-170)})}t.needsUpdate=true};
  world.screen=draw;draw(null);return g}
