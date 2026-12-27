// Everything that stands round a racing circuit: tarmac, kerbs, grass, gravel, walls, the stands and the pits, and the land
// of Bugesera beyond them, with its lake, red earth roads, villages, trees and the flag of Rwanda. It is built once, and it
// answers to the same calls as World.
import * as T from '../vendor/three.js';
import {clamp,lerp,smooth,hash} from './route.js';
import {World,Geo,LOOKS} from './world.js';
import {finish} from './detail.js';
import {gate} from './gate.js';
import {bigScreen} from './screen.js';
import {inLake,land} from './circuit.js';
const C=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},FONT='"Saira Extra Condensed","Arial Narrow",Arial,sans-serif';
const BLUE=C('#1f8fd0'),YEL=C('#f2c511'),GRN=C('#1c7a3c'),GRASS=[.92,1.02,.62],GRASS2=[.76,.88,.50],SAND=C('#b99a6c'),CONC=C('#b9b7ae'),DARK=C('#24282b'),STEEL=C('#9aa0a3'),WHITE=C('#f1efe8'),TYRE=C('#17181a'),EARTH=C('#9a5636');
LOOKS.circuit={trees:[['avocado',.4],['gum',.62],['banana',.8],['cypress',.88],['palm',1]],kerb:['#1f8fd0','#f2c511'],paint:null};
const paper=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t};
// the flag: blue over half of it with the sun near the fly, then yellow, then green
export const flagTex=()=>paper(384,256,(k,w,h)=>{k.fillStyle='#00a1de';k.fillRect(0,0,w,h/2);k.fillStyle='#fad201';k.fillRect(0,h/2,w,h/4);k.fillStyle='#20603d';k.fillRect(0,h*3/4,w,h/4);k.translate(w*.83,h*.25);k.fillStyle='#e5be01';k.beginPath();k.arc(0,0,h*.075,0,7);k.fill();for(let i=0;i<24;i++){k.save();k.rotate(i*Math.PI/12);k.beginPath();k.moveTo(-h*.013,-h*.09);k.lineTo(h*.013,-h*.09);k.lineTo(0,-h*.185);k.fill();k.restore()}});
// zigzags and diamonds of imigongo
export const imigongoTex=(rep=8)=>paper(1024,128,(k,w,h)=>{k.fillStyle='#f1ece0';k.fillRect(0,0,w,h);const s=w/rep;for(let i=0;i<rep;i++)for(const[r,c]of[[.5,'#17130f'],[.38,'#f1ece0'],[.27,'#a8371d'],[.14,'#f1ece0'],[.06,'#17130f']]){k.fillStyle=c;k.beginPath();k.moveTo(s*(i+.5),h*(.5-r));k.lineTo(s*(i+.5+r),h/2);k.lineTo(s*(i+.5),h*(.5+r));k.lineTo(s*(i+.5-r),h/2);k.fill()}k.fillStyle='#17130f';k.fillRect(0,0,w,7);k.fillRect(0,h-7,w,7)});
// a row of people: different clothes, some with a small flag
const SHIRT=['#d8432f','#f2b321','#1f8fd0','#1c7a3c','#f1efe8','#7d3fc4','#e8702a','#e46a9a','#22262c','#2fb0a0'],SKIN=['#3a2418','#4a2e1e','#5a3a27','#6b452e'];
export const crowdTex=()=>paper(1024,96,(k,w,h)=>{k.fillStyle='#4a4038';k.fillRect(0,0,w,h);for(let row=0;row<2;row++)for(let i=0;i<46;i++){const q=i+row*50,x=(i+.25+row*.5)*w/46+(hash(q,1)-.5)*7,y=15+row*21+hash(q,2)*7,c=SHIRT[hash(q,3)*SHIRT.length|0],up=hash(q,5)<.3;k.fillStyle=c;k.beginPath();k.roundRect(x-10,y+6,20,h,7);k.fill();if(up){k.strokeStyle=SKIN[q%4];k.lineWidth=4;for(const d of[-1,1]){k.beginPath();k.moveTo(x+d*8,y+12);k.lineTo(x+d*11,y-9);k.stroke()}}k.fillStyle=SKIN[hash(q,4)*4|0];k.beginPath();k.arc(x,y,6,0,7);k.fill();k.fillStyle='#15110f';k.beginPath();k.arc(x,y-1.5,6,Math.PI,0);k.fill();if(hash(q,6)<.13){k.fillStyle='#00a1de';k.fillRect(x+9,y-15,22,7);k.fillStyle='#fad201';k.fillRect(x+9,y-8,22,4);k.fillStyle='#20603d';k.fillRect(x+9,y-4,22,4)}}});
// a round roof like the lid of a woven basket
const basketTex=()=>paper(512,512,(k,w)=>{k.fillStyle='#e9dcbc';k.fillRect(0,0,w,w);k.translate(w/2,w/2);for(let r=18;r<w*.72;r+=7){k.strokeStyle=r%2?'#d9c79c':'#dfcfa8';k.lineWidth=2;k.beginPath();k.arc(0,0,r,0,7);k.stroke()}for(const[a,b,c]of[[70,125,'#7a2c1b'],[150,215,'#1c1512']]){k.fillStyle=c;for(let i=0;i<12;i++){k.save();k.rotate(i*Math.PI/6);k.beginPath();k.moveTo(0,-a);k.lineTo((b-a)*.42,-(a+b)/2);k.lineTo(0,-b);k.lineTo(-(b-a)*.42,-(a+b)/2);k.fill();k.restore()}}k.strokeStyle='#1c1512';k.lineWidth=9;k.beginPath();k.arc(0,0,w/2-6,0,7);k.stroke()});
export const signTex=(s,bg='#0f1013',fg='#f6f4ee',w=1024,h=128)=>paper(w,h,k=>{k.fillStyle=bg;k.fillRect(0,0,w,h);k.fillStyle=fg;k.font=`800 ${h*.78|0}px ${FONT}`;k.textAlign='center';k.textBaseline='middle';k.fillText(s,w/2,h*.55,w*.94)});
export class Track{
  constructor(scene,route,tex,q,info={}){this.scene=scene;this.r=route;this.q=q;this.tex=tex;this.L=LOOKS.circuit;this.kerb=this.L.kerb.map(C);this.eyes=[];this.chunks=new Map();this.cells=new Map();this.names=info.names||['',''];this.life=null;this.night=0;this.glow=[];this.root=new T.Group();scene.add(this.root);
    World.prototype.mats.call(this,tex);{const m=this.mRoad,was=m.onBeforeCompile;m.onBeforeCompile=s=>{was(s);
      // a racing road: no line in the middle, and dark rubber where the cars turn
      s.fragmentShader=s.fragmentShader.replace('step(fract(y/9.),.42)','0.').replace('float soil=','diffuseColor.rgb*=.80-.20*smoothstep(3.2,.4,abs(x+3.1*sin(y*.011)+1.3*sin(y*.027)))*(.6+.8*e2.g);float soil=.4*')}}
    finish(this.mProp,1);finish(this.mKerb,3);finish(this.mPaint,1);const std=o=>new T.MeshStandardMaterial({roughness:.85,...o});
    this.own={grass:std({map:tex.grass,vertexColors:true,roughness:.96}),sand:std({map:tex.dirt,color:0xe6c79a,vertexColors:true,roughness:1}),glass:std({color:0x26333c,roughness:.12,metalness:.5}),lake:std({color:0x33586a,roughness:.08,metalness:.25,envMapIntensity:1.3})};
    this.cloths();
    this.build();
    // the gate over the line
    const i=route.startI,o=this.gates=[gate(this,Geo,{x:route.x[i],y:route.y[i],z:route.z[i],tx:route.tx[i],tz:route.tz[i],hw:route.hw+.6},{m:route.length*route.laps,laps:route.laps},(x,z)=>this.r.y[i])];o[0].set('start');this.lamps(i);bigScreen(this,Geo,route.w(i+27),-(route.hw+route.room[route.w(i+27)*2]+22),9)}
  // imigongo, people, basket lids and flags
  cloths(){const std=o=>new T.MeshStandardMaterial({roughness:.85,...o});this.own=Object.assign(this.own||{},{art:std({map:imigongoTex()}),crowd:std({map:crowdTex(),emissive:0xffffff,emissiveIntensity:0}),basket:std({map:basketTex(),side:T.DoubleSide}),flag:std({map:flagTex(),side:T.DoubleSide})});
    for(const k of['art','crowd'])this.own[k].map.wrapS=T.RepeatWrapping;this.own.crowd.emissiveMap=this.own.crowd.map;this.t={value:0};
    this.own.flag.onBeforeCompile=s=>{s.uniforms.t=this.t;s.vertexShader='uniform float t;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=uv.x;transformed.z+=sin(a*7.-t*5.+position.y)*.22*a;transformed.y-=a*a*.25;}')}}
  // the podium stands on the grass in front of the pits, and looks across the road at the big stand
  podiumAt(){const r=this.r,i=r.w(r.startI+14),p=this.lv(i,r.hw+11.5);return{p:new T.Vector3(p[0],p[1]-.1,p[2]),face:new T.Vector3(r.tz[i],0,-r.tx[i])}}
  // five red lights under the gate: tell how many are on (0 = go)
  lamps(i){const r=this.r,g=this.five=new T.Group(),G=new Geo(0,1);G.box(0,-.75,0,7.4,1.5,.3,0,TYRE);g.add(G.mesh(this.mProp,1));this.bulb=[0,1,2,3,4].map(k=>{const m=new T.MeshBasicMaterial({color:0x2a0b0b,toneMapped:false});for(const y of[-.34,.34]){const o=new T.Mesh(new T.CircleGeometry(.27,20),m);o.position.set((k-2)*1.4,y,.17);g.add(o)}return m});g.position.set(r.x[i]-r.tx[i]*.45,r.y[i]+4.4,r.z[i]-r.tz[i]*.45);g.rotation.y=Math.atan2(-r.tx[i],-r.tz[i]);this.root.add(g)}
  lights(n){this.bulb&&this.bulb.forEach((m,k)=>m.color.setHex(k<n?0xff1a0e:0x2a0b0b))}
  tell(m,laps,lap){const d=this.gates[0].d;d.m=m;d.laps=laps;this.gates[0].set(lap<0?'start':lap>=laps?'finish':'lap',lap+1)}
  update(){return 0}
  again(){this.root.remove(this.land);this.land.traverse(o=>o.geometry&&o.geometry.dispose());this.build();this.setNight(this.night,0)}
  setNight(n,wet){this.night=n;this.wet.value=wet;this.mPool.opacity=n*.6;this.mPool.visible=n>0;this.mLamp.color.setRGB(...(n?[9,7.6,5.6]:[.5,.5,.5]));this.own.crowd.emissiveIntensity=n*.22;for(const m of this.glow)m.emissiveIntensity=n*m.userData.glow}
  tick(dt){this.t.value=(this.t.value+dt)%1000}
  dispose(){this.scene.remove(this.root);this.root.traverse(o=>o.geometry&&o.geometry.dispose());for(const k in this.own){const m=this.own[k];if(m.map&&!Object.values(this.tex).includes(m.map))m.map.dispose();m.dispose()}}
  // a place beside the road: l metres to the right of the middle, dy above the tarmac there
  at(i,l,dy=0){const r=this.r,k=r.w(i),e=Math.max(0,Math.abs(l)-r.hw);return[r.x[k]-r.tz[k]*l,r.y[k]+dy-e*.02,r.z[k]+r.tx[k]*l]}
  put(geo,mat,o){const m=geo.mesh(mat,o);if(m)this.land.add(m);return m}
  build(){const r=this.r,hw=r.hw,n=r.n,O=this.own;this.land=new T.Group();this.root.add(this.land);this.ground();
    const step=60;for(let c=0;c<n;c+=step){const e=Math.min(n,c+step),road=new Geo(1,0),grass=new Geo(1,1),sand=new Geo(1,1),kerb=new Geo(0,1),wall=new Geo(0,1),art=new Geo(1,0),lat=[-hw-.05,-hw*.5,0,hw*.5,hw+.05];
      const band=(G,i,a,b,ya,yb,col,k=.25,a2=a,b2=b)=>{const p=this.at(i,a,ya),q=this.at(i,b,yb),u=this.at(i+1,b2,yb),v=this.at(i+1,a2,ya),uv=[0,i*k*r.step,Math.abs(b-a)*k,(i+1)*k*r.step];b>a?G.quad(p,q,u,v,uv,col):G.quad(q,p,v,u,uv,col)};
      for(let i=c;i<=e;i++){const j=r.w(i),g=(r.y[r.w(i+1)]-r.y[r.w(i-1)])/(2*r.step),L=Math.hypot(1,g);for(const l of lat){const p=this.at(i,l);road.v(p[0],p[1],p[2],-r.tx[j]*g/L,1/L,-r.tz[j]*g/L,l/6,i*r.step/6)}if(i<e){const k=(i-c)*5;for(let m=0;m<4;m++){const a=k+m;road.i.push(a,a+1,a+5,a+1,a+6,a+5)}}}
      for(let i=c;i<e;i++)for(const s of[0,1]){const S=s?1:-1,q=r.w(i)*2+s,q2=r.w(i+1)*2+s,R=r.room[q],R2=r.room[q2],G=r.gravel[q],k0=r.kerbs[q]||r.kerbs[q2],pit=this.inPit(i),w=pit?0:1.25;
        // kerbs in the colours of the flag, a painted strip behind them
        if(k0)for(let m=0;m<2;m++){const x=(i*2+m)%6,col=x<2?BLUE:x<4?YEL:GRN,half=(a,h)=>{const p=this.at(i,a,h),v=this.at(i+1,a,h);return[p,v].map((_,z)=>[0,1,2].map(y=>lerp(p[y],v[y],(m+z)/2)))},[a0,a1]=half(S*(hw+.02),.015),[b0,b1]=half(S*(hw+.75),.07),[c0,c1]=half(S*(hw+1.3),.012);for(const[p,u,v,z]of[[a0,b0,b1,a1],[b0,c0,c1,b1]])S>0?kerb.quad(p,u,v,z,null,col):kerb.quad(u,p,z,v,null,col)}
        const g0=k0?1.28:.03,col=(i>>2)%2?GRASS:GRASS2;
        if(pit)band(grass,i,S*(hw+g0),S*(hw+R),.004,.004,[.62,.62,.64],.25,S*(hw+g0),S*(hw+R2));
        else if(G<900){band(grass,i,S*(hw+g0),S*(hw+G),-.02,-.02,col);band(sand,i,S*(hw+G),S*(hw+R),-.03,-.03,[1,1,1],.3,S*(hw+G),S*(hw+R2))}else band(grass,i,S*(hw+g0),S*(hw+R),-.02,-.02,col,.25,S*(hw+g0),S*(hw+R2));
        // the wall, with a band of imigongo; piles of tyres where cars may fly off
        const a=S*(hw+R),a2=S*(hw+R2),t=.35*S,h=1.05,face=(G2,l,l2,y0,y1,uv,cc)=>{const p=this.at(i,l,y0),u=this.at(i+1,l2,y0),v=this.at(i+1,l2,y1),z=this.at(i,l,y1);S<0?G2.quad(p,u,v,z,uv,cc):G2.quad(u,p,z,v,uv,cc)};
        face(wall,a,a2,-.4,.22,null,CONC);face(art,a,a2,.22,.86,[i*.25,0,i*.25+.25,1]);face(wall,a,a2,.86,h,null,CONC);band(wall,i,a,a+t,h,h,CONC,.25,a2,a2+t);{const p=this.at(i,a+t,-1.6),u=this.at(i+1,a2+t,-1.6),v=this.at(i+1,a2+t,h),z=this.at(i,a+t,h);S<0?wall.quad(u,p,z,v,null,CONC):wall.quad(p,u,v,z,null,CONC)}
        if(G<900&&R>12)for(let m=0;m<2;m++){const p=this.at(i,a-S*.55),p2=this.at(i+1,a2-S*.55),x=lerp(p[0],p2[0],m*.5),z=lerp(p[2],p2[2],m*.5),an=Math.atan2(r.tz[r.w(i)],r.tx[r.w(i)]);wall.box(x,p[1]-.05,z,1.95,.45,.85,an,TYRE);wall.box(x,p[1]+.4,z,1.95,.2,.86,an,(i+m)%3===0?BLUE:(i+m)%3===1?YEL:GRN);wall.box(x,p[1]+.6,z,1.95,.35,.84,an,TYRE)}
        // the bank behind the wall, down to the land
        band(grass,i,a+t,S*(hw+R+15),-.25,-1.25,GRASS,.12,a2+t,S*(hw+R2+15))}
      this.put(road,this.mRoad,2);this.put(grass,O.grass,2);this.put(sand,O.sand,2);this.put(kerb,this.mKerb,2);this.put(wall,this.mProp,3);this.put(art,O.art,2)}
    {const cc=paper(256,32,k=>{for(let a=0;a<16;a++)for(let b=0;b<2;b++){k.fillStyle=(a+b)%2?'#17181a':'#e9e7df';k.fillRect(a*16,b*16,16,16)}}),i=r.startI,l=new T.Mesh(new T.PlaneGeometry(hw*2,1.4).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:cc,roughness:.8,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6}));l.rotation.order='YXZ';l.rotation.y=Math.atan2(-r.tx[i],-r.tz[i]);l.rotation.x=Math.atan((r.y[r.w(i+1)]-r.y[r.w(i-1)])/(2*r.step));l.position.set(r.x[i],r.y[i]+.02,r.z[i]);this.land.add(l);
      // places on the grid
      const P=new Geo(0,1);for(let k=0;k<6;k++){const j=i-1.35-1.2*k+.72,q=Math.floor(j),t=j-q,S=(k%2?1:-1)*hw*.45,M=(x,u)=>{const a=this.at(q,S+x,.015),b=this.at(q+1,S+x,.015);return[0,1,2].map(y=>lerp(a[y],b[y],t+u/r.step))};for(const[x0,x1,u0,u1]of[[-1.2,1.2,0,.14],[-1.2,-1.08,-1.2,0],[1.08,1.2,-1.2,0]])P.quad(M(x0,u0),M(x1,u0),M(x1,u1),M(x0,u1),null,WHITE)}this.put(P,this.mPaint,2)}
    this.pits();this.stands();this.poles();this.country()}
  inPit(i){const r=this.r,p=r.pit;let d=r.w(i)-r.startI;if(d>r.n/2)d-=r.n;return d>=p[0]&&d<p[1]}
  // the shape of the land, with the lake
  ground(){const r=this.r,D=r.D,g=this.q.trees<.6?16:12,x0=-1150,x1=2350,z0=-1100,z1=1300,nx=Math.ceil((x1-x0)/g),nz=Math.ceil((z1-z0)/g),P=new Float32Array((nx+1)*(nz+1)*3),K=new Float32Array(P.length),U=new Float32Array((nx+1)*(nz+1)*2),ix=[];
    for(let j=0,k=0;j<=nz;j++)for(let i=0;i<=nx;i++,k++){const X=x0+i*g,Z=z0+j*g,x=X-r.ox,z=Z-r.oz,y=r.ground(x,z),l=inLake(D,X,Z);P.set([x,y,z],k*3);U.set([X/192,Z/192],k*2);const f=smooth(.45,.7,.5+.5*Math.sin(X*.009+Math.sin(Z*.012)*2)*Math.cos(Z*.008+1)+hash(i>>2,j>>2)*.12);K.set([l<1.06?.9:.10+.12*hash(i,j),f*.75,.55+.3*hash(i,j+7)],k*3)}
    for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}
    const G=new T.BufferGeometry();G.setAttribute('position',new T.BufferAttribute(P,3));G.setAttribute('color',new T.BufferAttribute(K,3));G.setAttribute('uv',new T.BufferAttribute(U,2));G.setIndex(ix);G.computeVertexNormals();const m=new T.Mesh(G,this.mTer);m.receiveShadow=true;this.land.add(m);
    const w=new T.Mesh(new T.PlaneGeometry(D.lake.a*2.5,D.lake.b*2.6).rotateX(-Math.PI/2),this.own.lake);w.position.set(D.lake.x-r.ox,D.level,D.lake.z-r.oz);this.land.add(w);
    // the hills further away
    const F=48,S=26000,p=new Float32Array((F+1)**2*3),c=new Float32Array(p.length),I=[];for(let j=0,k=0;j<=F;j++)for(let i=0;i<=F;i++,k++){const X=(i/F-.5)*S+600,Z=(j/F-.5)*S+100,inn=X>x0-300&&X<x1+300&&Z>z0-300&&Z<z1+300,far=smooth(1500,9000,Math.hypot(X-600,Z-100)),v=.75+.5*hash(i,j);p.set([X-r.ox,inn?D.level-14:D.level+8+30*hash(i*3,j)+far*(60+300*hash(i,j*5)*hash(i>>1,j>>1)),Z-r.oz],k*3);c.set([.10*v,.16*v,.06*v],k*3)}for(let j=0;j<F;j++)for(let i=0;i<F;i++){const a=j*(F+1)+i;I.push(a,a+F+1,a+1,a+1,a+F+1,a+F+2)}const Q=new T.BufferGeometry();Q.setAttribute('position',new T.BufferAttribute(p,3));Q.setAttribute('color',new T.BufferAttribute(c,3));Q.setIndex(I);Q.computeVertexNormals();const o=new T.Mesh(Q,this.mFar);o.frustumCulled=false;this.land.add(o)}
  // the pits on the right: a wall, a lane, and a long building with garages below and a terrace above
  pits(){const r=this.r,B=new Geo(0,1),art=new Geo(1,0),cr=new Geo(1,0),gl=new Geo(0,0),lane=new Geo(1,0),L=new Geo(0,0),a=r.startI+r.pit[0]+6,b=r.startI+r.pit[1]-10,l0=r.hw+5.4,l1=l0+11,l2=l1+15,cols=['#d8432f','#1f8fd0','#f2b321','#1c7a3c','#7d3fc4','#e8702a','#e9e7df','#2fb0a0'].map(C);
    const Q=(G,i,la,ya,lb,yb,uv,c,j=i+1)=>G.quad(this.lv(j,la,ya),this.lv(i,la,ya),this.lv(i,lb,yb),this.lv(j,lb,yb),uv,c);
    for(let i=a-10;i<b+10;i++)lane.quad(this.lv(i,l0),this.lv(i,l1),this.lv(i+1,l1),this.lv(i+1,l0),[0,i*.66,1.8,i*.66+.66]);
    for(let i=a;i<b;i+=2){const c=cols[(i-a)/2%8|0],y0=0,j=i+2,dx=.35;
      // garage: dark inside, a coloured frame, a door half up
      Q(B,i,l1+4,0,l1+4,4,null,C('#33373b'),j);Q(B,i,l1,3.1,l1,4.4,null,c,j);for(const k of[i,j]){const p=this.lv(k,l1+2);B.box(p[0],p[1]-.5,p[2],.4,4.9,4.2,Math.atan2(r.tz[r.w(k)],r.tx[r.w(k)]),WHITE)}
      Q(art,i,l1-.05,4.4,l1-.05,5.2,[0,0,1,1],null,j);Q(gl,i,l1+1.2,5.2,l1+1.2,8.2,null,null,j);Q(cr,i,l1+.4,5.15,l1+.4,6.35,[i*.16,0,i*.16+.36,1],null,j);
      B.quad(this.lv(i,l1,5.2),this.lv(i,l2,5.2),this.lv(j,l2,5.2),this.lv(j,l1,5.2),null,CONC);B.quad(this.lv(i,l1-2.6,8.9),this.lv(i,l2,8.2),this.lv(j,l2,8.2),this.lv(j,l1-2.6,8.9),null,WHITE);B.quad(this.lv(i,l2,7.9),this.lv(i,l1-2.6,8.55),this.lv(j,l1-2.6,8.55),this.lv(j,l2,7.9),null,CONC);Q(B,i,l1-2.6,8.55,l1-2.6,8.9,null,YEL,j);B.quad(this.lv(i,l2,-2),this.lv(j,l2,-2),this.lv(j,l2,8.2),this.lv(i,l2,8.2),null,CONC);Q(L,i,l1-.2,8.3,l1-.2,8.42,null,null,j)}
    for(const[i,S]of[[a,1],[b,-1]]){const p=[this.lv(i,l1,-2),this.lv(i,l2,-2),this.lv(i,l2,8.2),this.lv(i,l1,8.6)];S>0?B.quad(p[0],p[1],p[2],p[3],null,CONC):B.quad(p[1],p[0],p[3],p[2],null,CONC)}
    this.put(lane,this.mStreet,2);this.put(B,this.mProp,3);this.put(art,this.own.art,2);this.put(gl,this.own.glass,2);this.put(cr,this.own.crowd,2);this.put(L,this.mLamp,0);
    // the name on the roof
    const m=new T.MeshStandardMaterial({map:signTex('BUGESERA','#0f1013','#f2b705',1024,140),roughness:.6,emissive:0xffffff,emissiveIntensity:0});m.emissiveMap=m.map;m.userData.glow=.9;this.glow.push(m);for(const i of[a+18,b-18]){const o=new T.Mesh(new T.PlaneGeometry(22,3),m),p=this.lv(i,l1-2.5,10.4),k=r.w(i);o.position.set(...p);o.rotation.y=Math.atan2(r.tz[k],-r.tx[k]);this.land.add(o)}}
  lv(i,l,y=0){const p=this.at(i,l,0);p[1]=this.r.y[this.r.w(i)]+y;return p}
  stands(){const r=this.r,s=r.startI,list=[[s-40,s+52,-1,this.q.trees<.6?9:12,1]];
    // smaller ones where the cars brake
    const near=(x,z)=>r.nearest(x-r.ox,z-r.oz,8).i;for(const[x,z,k]of[[760,-90,14],[720,-450,12],[1400,-120,12],[1480,370,14],[640,390,14],[-300,170,12]]){const i=near(x,z)-k,out=r.k[r.w(i+k)]>0?-1:1;list.push([i,i+k*2,out,6,0])}this.seats(list)}
  // seats in steps with people, and round roofs like basket lids. list: [from step, to step, side, rows, roof]
  seats(list){const r=this.r,B=new Geo(0,1),cr=new Geo(1,0),art=new Geo(1,0),L=new Geo(0,0),lid=[],few=this.q.trees<.6;
    const stand=(a,b,S,rows,roof)=>{for(let i=a;i<b;i+=2){const j=i+2,l0=S*(r.hw+Math.max(r.room[r.w(i)*2+(S>0?1:0)],r.room[r.w(j)*2+(S>0?1:0)])+3.2),q=(G,la,ya,lb,yb,uv,c)=>{const v=[this.lv(i,la,ya),this.lv(j,la,ya),this.lv(j,lb,yb),this.lv(i,lb,yb)];S<0?G.quad(v[0],v[1],v[2],v[3],uv,c):G.quad(v[1],v[0],v[3],v[2],uv,c)};
        q(B,l0,-1.6,l0,1,null,CONC);q(art,l0-S*.03,.95,l0-S*.03,1.95,[0,0,1.6,1]);
        for(let k=0;k<rows;k++){const l=l0+S*k*.95,y=1.2+k*.62;q(B,l,y,l+S*.95,y,null,CONC);if(k)q(B,l,y-.62,l,y,null,CONC);const u=hash(i,k)*5;q(cr,l+S*.5,y,l+S*.5,y+1.08,[u,0,u+.37,1])}
        const e=l0+S*rows*.95,h=1.2+rows*.62;const v=[this.lv(i,e,-3),this.lv(j,e,-3),this.lv(j,e,h+1.1),this.lv(i,e,h+1.1)];S<0?B.quad(v[1],v[0],v[3],v[2],null,WHITE):B.quad(v[0],v[1],v[2],v[3],null,WHITE);
        if(i===a||j>=b){const k=i===a?i:j,w=[this.lv(k,l0,-2),this.lv(k,e,-2),this.lv(k,e,h+1.1),this.lv(k,l0,1.9)],f=(i===a)===(S>0);f?B.quad(w[0],w[1],w[2],w[3],null,WHITE):B.quad(w[1],w[0],w[3],w[2],null,WHITE)}
        if(roof&&(i-a)%4===2){const m=l0+S*rows*.5,p=this.lv(i,m,0),R=9.3;B.box(p[0],p[1]-1,p[2],.5,h+7.6,.5,0,WHITE);lid.push([p[0],p[1]+h+6.4,p[2],R,(i-a)%8===2?0:.55]);const f=this.lv(i,l0-S*1.5,h+4.9),d=this.lv(i+1,l0-S*1.5,h+4.9);L.quad(d,f,[f[0],f[1]+.14,f[2]],[d[0],d[1]+.14,d[2]])}}};
    for(const o of list)stand(...o);
    this.put(B,this.mProp,3);this.put(cr,this.own.crowd,2);this.put(art,this.own.art,2);this.put(L,this.mLamp,0);
    const g=new T.ConeGeometry(1,.30,few?16:32,1,true),P=g.attributes.position,U=g.attributes.uv;for(let k=0;k<P.count;k++)U.setXY(k,.5+P.getX(k)*.5,.5+P.getZ(k)*.5);const m=new T.InstancedMesh(g,this.own.basket,lid.length),M=new T.Matrix4(),q=new T.Quaternion();lid.forEach(([x,y,z,R,up],k)=>m.setMatrixAt(k,M.compose(new T.Vector3(x,y+up,z),q,new T.Vector3(R,R*.8,R))));m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();if(lid.length)this.land.add(m)}
  // flags of Rwanda, lamps on masts, boards that count down to a bend
  poles(){const r=this.r,B=new Geo(0,1),L=new Geo(0,0),F=[],flag=(i,l,h,w)=>{const p=this.lv(i,l,0);B.box(p[0],p[1]-2,p[2],.14,h+2.2,.14,0,WHITE);F.push([p[0],p[1]+h-w*.36,p[2],w,Math.atan2(-r.tz[r.w(i)],r.tx[r.w(i)])+2.6])},s=r.startI;
    for(let k=0;k<12;k++)flag(s-36+k*8,-(r.hw+7.4),7.5+(k%2)*.8,3.3);for(const k of[-4,4])flag(s+k*3,r.hw+38,19,9);
    let last=-99;for(let i=0;i<r.n;i++)if(Math.abs(r.k[i])>.012&&i-last>42&&!this.inPit(i)){last=i;const S=r.k[i]>0?-1:1,R=r.room[i*2+(S>0?1:0)];for(let k=-2;k<=2;k++)flag(i+k*3,S*(r.hw+R+1.5),8,3.6)}
    for(let i=4;i<r.n;i+=22){const S=(i/22|0)%2?1:-1,l=S*(r.hw+r.room[i*2+(S>0?1:0)]+(this.inPit(i)?(S>0?32:19):2.2)),p=this.lv(i,l,0),a=Math.atan2(r.tz[i],r.tx[i]);B.box(p[0],p[1]-2,p[2],.42,20,.42,a,STEEL);B.box(p[0],p[1]+17.4,p[2],4.4,1.7,.25,a,DARK);const nx=r.tz[i]*S,nz=-r.tx[i]*S,q=(u,y)=>[p[0]+r.tx[i]*u+nx*.16,p[1]+y,p[2]+r.tz[i]*u+nz*.16];for(let k=0;k<4;k++){const u=-2.05+k*1.05,v=[q(u,17.55),q(u+.9,17.55),q(u+.9,18.9),q(u,18.9)];S>0?L.quad(v[1],v[0],v[3],v[2]):L.quad(...v)}}
    this.put(B,this.mProp,1);this.put(L,this.mLamp,0);
    this.wave(F);
    for(let i=0;i<r.n;i++)if(Math.abs(r.k[i])>.011&&[...Array(26)].every((_,k)=>Math.abs(r.k[r.w(i-k-1)])<.011))for(const d of[150,100,50]){const j=i-Math.round(d/r.step),S=r.k[i]>0?-1:1,t=this['b'+d]||(this['b'+d]=new T.MeshStandardMaterial({map:signTex(String(d),'#f6f4ee','#0f1013',128,128),roughness:.6})),p=this.lv(j,S*(r.hw+2.6),1.1),o=new T.Mesh(new T.PlaneGeometry(1.1,1.1),t),k=r.w(j);o.position.set(...p);o.rotation.y=Math.atan2(-r.tx[k],-r.tz[k]);this.land.add(o)}}
  // the cloth of the flags: x, y, z, how wide, which way
  wave(F){const g=new T.PlaneGeometry(1,.667,10,1).translate(.5,0,0),m=new T.InstancedMesh(g,this.own.flag,F.length),M=new T.Matrix4(),q=new T.Quaternion(),Y=new T.Vector3(0,1,0);F.forEach(([x,y,z,w,a],k)=>m.setMatrixAt(k,M.compose(new T.Vector3(x,y,z),q.setFromAxisAngle(Y,a),new T.Vector3(w,w,w*.3))));m.castShadow=true;m.frustumCulled=false;this.land.add(m)}
  // red earth roads, villages with their banana gardens, big trees, papyrus by the lake
  country(){const r=this.r,D=r.D,G=this.q.trees,X=v=>v-r.ox,Z=v=>v-r.oz,clear=(x,z,m)=>{const q=r.nearest(x,z,3);return !q||q.d>r.hw+r.room[q.i*2+(q.lat>0?1:0)]+m},wet=(x,z)=>inLake(D,x+r.ox,z+r.oz)<1.12;
    const ways=[[[-1100,-420],[-700,-330],[-420,-180],[-380,40],[-460,300],[-300,560],[60,640],[180,900],[120,1250]],[[-420,-180],[-120,-420],[260,-560],[420,-820],[980,-760],[1500,-560],[2300,-640]],[[1500,-560],[1720,-200],[1700,240],[1760,560],[1300,760],[1240,1250]],[[320,-190],[560,60],[860,120],[980,-60],[1150,20]]],red=new Geo(1,0),W=new Geo(1,1),R=new Geo(1,1),homes=[];
    // the inner road ends at a small village in the middle of the circuit
    for(const w of ways){const p=[];for(let i=0;i<w.length-1;i++){const a=w[Math.max(0,i-1)],b=w[i],c=w[i+1],d=w[Math.min(w.length-1,i+2)],n=Math.ceil(Math.hypot(c[0]-b[0],c[1]-b[1])/9);for(let k=0;k<n;k++){const t=k/n;p.push([0,1].map(q=>.5*(2*b[q]+(c[q]-a[q])*t+(2*a[q]-5*b[q]+4*c[q]-d[q])*t*t+(3*b[q]-a[q]-3*c[q]+d[q])*t*t*t)))}}
      for(let i=0;i<p.length-1;i++){const[a,b]=p[i],[c,d]=p[i+1],q=p[Math.min(p.length-1,i+2)],l=Math.hypot(c-a,d-b),l2=Math.hypot(q[0]-c,q[1]-d)||1,nx=-(d-b)/l*3,nz=(c-a)/l*3,mx=l2>1?-(q[1]-d)/l2*3:nx,mz=l2>1?(q[0]-c)/l2*3:nz,V=(x,z)=>[X(x),r.ground(X(x),Z(z))+.32,Z(z)];if(!clear(X(a),Z(b),16)||!clear(X(c),Z(d),16)||wet(X(a),Z(b)))continue;red.quad(V(a-nx,b-nz),V(a+nx,b+nz),V(c+mx,d+mz),V(c-mx,d-mz),[0,i*1.5,1,i*1.5+1.5]);
        for(const S of[-1,1])if(hash(i,S*7+w.length)<.34){const m=11+hash(i,S)*22,x=X(a+nx/3*S*m),z=Z(b+nz/3*S*m);if(clear(x,z,26)&&!wet(x,z)&&!homes.some(h=>Math.hypot(h.x-x,h.z-z)<15))homes.push({x,z,a:8+hash(i,3)*5,b:6.5+hash(i,4)*3,r:Math.atan2(d-b,c-a),id:i*13+S+w.length*97,k:0})}}}
    const L=this.L;for(const h of homes)World.prototype.house.call(this,h,W,R,false,0,0,0);this.put(red,this.mTrack,2);this.put(W,this.mWall,3);this.put(R,this.mRoof,3);
    // trees, sorted into squares so that what lies behind you is not drawn
    const sq=new Map(),tree=(k,x,z,s,m)=>{if(!clear(x,z,m)||(k!=='grass'&&wet(x,z))||homes.some(h=>Math.abs(h.x-x)<9&&Math.abs(h.z-z)<9))return;const q=Math.floor(x/420)*999+Math.floor(z/420);let t=sq.get(q);if(!t)sq.set(q,t=new Geo(1,1));World.prototype.plant.call(this,t,k,x,r.ground(x,z),z,s,hash(x,z)*6)};
    homes.forEach((h,j)=>{for(let k=0;k<5*G;k++){const a=hash(j,k)*6.28,d=12+hash(j,k+9)*9;tree(k%5<3?'banana':'avocado',h.x+Math.cos(a)*d,h.z+Math.sin(a)*d,.8+.4*hash(k,j),18)}});
    const N=Math.round(2300*G);for(let k=0;k<N;k++){const c=hash(k>>4,5),x=X(-1100+3350*(hash(k>>4,1)))+(hash(k,2)-.5)*240,z=Z(-1050+2250*hash(k>>4,3))+(hash(k,4)-.5)*240;tree(c<.35?'avocado':c<.6?'gum':c<.7?'cypress':c<.9?'avocado':'banana',x,z,.8+.6*hash(k,6),20)}
    // a row of big trees behind the wall, where there is no stand
    for(let i=0;i<r.n;i+=3)for(const S of[-1,1]){if(this.inPit(i)||hash(i,S+3)>.55*G+.1)continue;const q=i*2+(S>0?1:0),l=S*(r.hw+r.room[q]+20+hash(i,S)*26),p=this.at(i,l);tree(hash(i,S+8)<.6?'avocado':hash(i,S+8)<.8?'palm':'gum',p[0],p[2],.85+.5*hash(i,S+5),18)}
    for(let k=0;k<700*G;k++){const a=hash(k,71)*6.283,e=1.02+hash(k,72)*.07,l=D.lake,g=e*(1+.10*Math.sin(3*a)+.05*Math.sin(5*a+1));tree('grass',X(l.x+Math.cos(a)*l.a*g),Z(l.z+Math.sin(a)*l.b*g),1.2+hash(k,73),6)}
    for(const t of sq.values())this.put(t,this.mTree,1)}
}
