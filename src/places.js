// Real places, modelled in code. Every building faces +z, stands on y = 0 and is centred on x.
import * as T from '../vendor/three.js';
const C=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]},WH=[1,1,1];
const cream=C('#e8d6a2'),maroon=C('#4a1717'),navy=C('#223f74'),ochre=C('#b9862f'),dark=C('#17191c'),conc=C('#a39d92'),steel=C('#6f757b');
const white=C('#d6d6cf'),line=C('#a9aaa5'),tan=C('#bfa58d'),brown=C('#6b442c'),sand=C('#cfae84'),timber=C('#a2632b'),green=C('#2c5a4c'),leaf=C('#2d4a22'),blueC=C('#1d63c4');
class Kit{
  constructor(Geo,m){this.G=new Geo(0,1);this.W=new Geo(1,1);this.B=new Geo(1,1);this.m=m;this.Geo=Geo}
  box(x,y,z,w,h,d,c,r=0,g=this.G){g.box(x,y,z,w,h,d,r,c)}
  // glass shows one lit or dark window for each cell
  glass(a,b,h0,h1,nu,nv,c=WH){this.W.quad([a[0],h0,a[1]],[b[0],h0,b[1]],[b[0],h1,b[1]],[a[0],h1,a[1]],[0,0,nu/8,nv/8],c)}
  brick(x,y,z,w,h,d,r=0){const co=Math.cos(r),s=Math.sin(r),P=(a,b,k)=>[x+a*co-b*s,k,z+a*s+b*co],p=[[-w/2,d/2],[w/2,d/2],[w/2,-d/2],[-w/2,-d/2]];for(let i=0;i<4;i++){const a=p[i],b=p[(i+1)%4],L=i%2?d:w;this.B.quad(P(...a,y),P(...b,y),P(...b,y+h),P(...a,y+h),[0,y/2.2,L/2.2,(y+h)/2.2],WH)}}
  tube(x,y,z,r,h,g,c,a0=0,a1=Math.PI*2,n=20,uv=2.2){for(let i=0;i<n;i++){const s=a0+(a1-a0)*i/n,e=a0+(a1-a0)*(i+1)/n,A=[x+Math.sin(s)*r,z+Math.cos(s)*r],B=[x+Math.sin(e)*r,z+Math.cos(e)*r],u0=s*r/uv,u1=e*r/uv;g.quad([A[0],y,A[1]],[B[0],y,B[1]],[B[0],y+h,B[1]],[A[0],y+h,A[1]],g===this.W?[i/8,0,(i+1)/8,h/3/8]:[u0,y/uv,u1,(y+h)/uv],c)}}
  // flat-topped shape with any outline (anticlockwise seen from above when y points up is handled by drawing both sides)
  slab(p,y,h,c,lift){const n=p.length,g=this.G,Y=i=>y+(lift?lift[i]:0);let cx=0,cz=0,cy=0;p.forEach((q,i)=>{cx+=q[0]/n;cz+=q[1]/n;cy+=Y(i)/n});for(let i=0;i<n;i++){const j=(i+1)%n,a=[p[i][0],Y(i),p[i][1]],b=[p[j][0],Y(j),p[j][1]],m=[cx,cy,cz],up=q=>[q[0],q[1]+h,q[2]];g.quad(a,b,up(b),up(a),null,c);g.quad(b,a,up(a),up(b),null,c);for(const[u,v,w]of[[up(a),up(b),up(m)],[b,a,m]]){g.quad(u,v,w,w,null,c);g.quad(v,u,w,w,null,c)}}}
  bar(a,b,side,w,t,c){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],l=Math.hypot(...d);d.forEach((v,i)=>d[i]=v/l);const s=side,n=[d[1]*s[2]-d[2]*s[1],d[2]*s[0]-d[0]*s[2],d[0]*s[1]-d[1]*s[0]],P=(q,i,j)=>[0,1,2].map(k=>q[k]+s[k]*w/2*i+n[k]*t/2*j),o=[[-1,-1],[1,-1],[1,1],[-1,1]];for(let i=0;i<4;i++){const e=o[i],f=o[(i+1)%4],A=P(a,...e),B=P(a,...f),D=P(b,...f),E=P(b,...e);this.G.quad(A,B,D,E,null,c)}const q=o.map(e=>P(b,...e));this.G.quad(q[0],q[1],q[2],q[3],null,c);this.G.quad(q[3],q[2],q[1],q[0],null,c);const r=o.map(e=>P(a,...e));this.G.quad(r[3],r[2],r[1],r[0],null,c);this.G.quad(r[0],r[1],r[2],r[3],null,c)}
  sign(t,w,h,fg,bg){const c=document.createElement('canvas');c.width=1024;c.height=Math.max(32,Math.round(1024*h/w));const x=c.getContext('2d');if(bg){x.fillStyle=bg;x.fillRect(0,0,1024,c.height)}x.fillStyle=fg;x.textAlign='center';x.textBaseline='middle';x.font=`700 ${c.height*(bg?.62:.9)}px Saira,Arial,sans-serif`;x.fillText(t,512,c.height*.53,980);const m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=8;return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map:m,transparent:!bg,alphaTest:bg?0:.3,side:T.DoubleSide,roughness:.6,emissive:0xffffff,emissiveMap:m,emissiveIntensity:.22}))}
  done(extra=[]){const g=new T.Group();for(const o of[this.G.mesh(this.m.flat,3),this.W.mesh(this.m.win,2),this.B.mesh(this.m.brick,3),...extra])if(o){o.updateMatrix();g.add(o)}return g}
}
const LIST={
  'Kigali Airport':{size:[96,12,40],make(k){ // two wings of leaning cream ribs that meet in a point, blue stairs under it
    const X=[];for(const s of[-1,1]){const an=.40,co=Math.cos(an),si=Math.sin(an),L=47,A=[0,16],at=(t,v)=>[A[0]+s*(co*t)+s*si*v,A[1]-si*t+co*v],side=[s*co,0,-si];
      const g=(v,h0,h1,nu,nv,c)=>{const a=at(s>0?0:L,v),b=at(s>0?L:0,v);k.glass(a,b,h0,h1,nu,nv,c)};
      g(-1.2,4.4,11.4,30,2);const yb=(v,h0,h1,c)=>{const a=at(s>0?1:L,v),b=at(s>0?L:1,v);k.G.quad([a[0],h0,a[1]],[b[0],h0,b[1]],[b[0],h1,b[1]],[a[0],h1,a[1]],null,c)};yb(-4.4,0,4.2,ochre);for(let i=0;i<14;i++){const p=at(2+i*3.3,-1);k.box(p[0],0,p[1],.55,4.3,.55,conc)}
      const e0=at(L,-1.2),e1=at(L,-15);s>0?k.G.quad([e0[0],0,e0[1]],[e1[0],0,e1[1]],[e1[0],11.4,e1[1]],[e0[0],11.4,e0[1]],null,cream):k.G.quad([e1[0],0,e1[1]],[e0[0],0,e0[1]],[e0[0],11.4,e0[1]],[e1[0],11.4,e1[1]],null,cream);
      for(let i=0;i<24;i++){const t=3.2+i*1.84,P=(v,h)=>{const p=at(t,v);return[p[0],h,p[1]]},Q=[P(-1,4.35),P(.7,4.5),P(1.5,6.2),P(2.7,10.6),P(3.6,12.1)];for(let j=0;j<4;j++)k.bar(Q[j],Q[j+1],side,j===3?.5:.82,j===0?.55:.62,cream)}
      const r=[at(0,.4),at(L,.4),at(L,-16),at(0,-22)];k.slab(r,11.2,.9,maroon);k.slab([at(0,0),at(L,0),at(L,-15),at(0,-20)],4.1,.35,conc);
      // the big U beside the point, and the stairs
      const sd=[1,0,0],u=2.1*s;let q=[[u*.55,4.2,18.6],[u*.75,3.7,20.2],[u*1.1,4.6,21.2],[u*1.75,12.4,22.2]];for(let j=0;j<3;j++)k.bar(q[j],q[j+1],sd,1.25,1,cream);q=[[u*1.75,12.4,22.2],[u*2.3,12.6,20.4],[u*2.2,6,19]];for(let j=0;j<2;j++)k.bar(q[j],q[j+1],sd,1.1,.8,cream);
      const st=[[s*3,2,22],[s*6.5,2,21.5],[s*12,5.4,19]];for(let j=0;j<2;j++){k.bar(st[j],st[j+1],[0,0,1],2.6,.3,navy);for(const z of[-1.3,1.3]){const a=[...st[j]],b=[...st[j+1]];a[2]+=z;b[2]+=z;a[1]+=.6;b[1]+=.6;k.bar(a,b,[0,0,1],.12,1.1,navy)}}
      const w=k.sign('KIGALI INTERNATIONAL AIRPORT',11,1.15,'#1d2f66','#e9e9e4'),p=at(26,4.1);w.position.set(p[0],11.6,p[1]);w.rotation.y=s*an;X.push(w)}
    k.slab([[-6,14],[0,22.5],[6,14]],12.3,.9,maroon);for(let i=0;i<8;i++)k.box(0,i*.25,24.6-i*.33,5.2,.25,.36,steel);k.box(0,0,18,1.4,4.4,1.4,ochre);k.box(0,0,21.6,6.4,1.9,2.4,steel);return X}},
  'ULK, Gisozi':{size:[78,24,20],make(k){ // white panels, blue glass columns, brown eaves
    const F=3.15,block=(x,w,fl,z,d,cols)=>{const H=fl*F+1;k.box(x,0,z-d/2,w,H,d,white);for(let i=1;i<=fl;i++)k.box(x,i*F-.05,z-d/2,w+.06,.07,d+.06,line);const n=cols,s=w/n;for(let c=0;c<n;c++){const cx=x-w/2+s*(c+.5);k.box(cx+s/2-.03,0,z+.02,.06,H,.04,line);for(let f=0;f<fl;f++){const y=f*F+1;k.box(cx,y-.08,z+.02,1.92,1.86,.07,brown);k.W.quad([cx-.86,y,z+.08],[cx+.86,y,z+.08],[cx+.86,y+1.7,z+.08],[cx-.86,y+1.7,z+.08],[c/8,f/8,(c+1)/8,(f+1)/8],[.55,.8,1.25])}}for(const e of[-1,1])for(let f=0;f<fl;f++)for(let c=0;c<3;c++){const zz=z-d*(.2+.3*c),xx=x+e*(w/2+.04);k.box(xx,f*F+1,zz,.06,1.7,1.7,blueC)}
      k.slab([[x-w/2-1.3,z+1.5],[x+w/2+1.3,z+1.5],[x+w/2+1.3,z-d-1.3],[x-w/2-1.3,z-d-1.3]],H,.75,brown)};
    for(const s of[-1,1]){block(s*13,12,6,6,14,4);block(s*29.5,14,5,8,16,4);k.tube(s*20.8,0,5.4,2.3,15.4,k.W,[.55,.8,1.3],-1.7,1.7,14);k.box(s*20.8,15.4,4.4,5.4,.7,5,brown);k.tube(s*37.6,0,-1,3.4,19,k.G,white,0,6.283,18);k.box(s*20.8,0,1,5,15.5,5,white)}
    k.box(0,0,-1,14,22.4,13,tan);for(let i=1;i<7;i++)k.box(0,i*F-.05,-1,14.06,.07,13.06,line);k.tube(0,5,4.6,3.1,14.8,k.W,[.55,.8,1.35],-1.6,1.6,18);k.tube(0,19.8,4.6,3.3,.5,k.G,steel);k.box(0,22.4,-1,13.4,.5,12.4,white);
    k.slab([[-8,14.5],[8,14.5],[9,5],[-9,5]],5,.9,tan);for(const x of[-6.6,-5.2,5.2,6.6])for(const z of[13.3])k.tube(x,0,z,.42,5,k.G,white,0,6.283,12);
    for(const s of[-1,1])for(let i=0;i<5;i++){const x=s*(12.5+i*5.4);k.slab([[x-2.5,12.6],[x+2.5,12.6],[x+2.5,17],[x-2.5,17]],2.5,.12,blueC);k.box(x,0,14.8,.1,2.5,.1,steel)}
    const g=k.sign('KIGALI INDEPENDENT UNIVERSITY',13.4,1,'#1b2e6b');g.position.set(0,23.6,5);return[g]}},
  'Zaria Court':{size:[66,18,30],make(k){ // balcony wing, round brick tower with a timber canopy, green pavilion
    const F=3.45,x0=-12,L=42,z=2;k.box(x0,0,z-6,L,F*4+.6,10,sand);for(let f=0;f<4;f++){const y=f*F;k.box(x0,y+F-.28,z+.55,L+.5,.62,3.1,sand);k.glass([x0-L/2,z-.95],[x0+L/2,z-.95],y+.1,y+F-.3,20,1,[1,1,1]);for(let i=0;i<=10;i++)k.brick(x0-L/2+i*L/10,y,z+.3,.42,F-.2,2.5);if(f)for(const h of[.62,.84,1.06])k.box(x0,y+h,z+1.95,L,.05,.05,conc)}
    k.box(x0,F*4+.1,z-5,L+1.2,.5,14.2,sand);
    const tx=13.5;k.tube(tx,0,z+1,4.2,17.6,k.B,WH,0,6.283,28);k.brick(tx+5.6,0,z-4,11,10.4,11);k.box(tx+5.6,10.4,z-4,11.4,.5,11.4,conc);k.tube(tx,17.6,z+1,4.35,.4,k.G,conc,0,6.283,28);k.slab(Array.from({length:14},(_,i)=>[tx+Math.sin(i/14*6.283)*4.3,z+1+Math.cos(i/14*6.283)*4.3]),17.6,.3,conc);
    k.glass([tx+2.6,z+1.56],[tx+10.6,z+1.56],4,9.6,6,2,[1.5,1.2,.9]);for(const h of[3.6,6.8])k.box(tx+6.6,h,z+1.5,8.4,.35,.3,conc);k.box(tx+7,13.6,z-3.2,13,.4,12,conc);for(const p of[[tx+12.8,z+2.4],[tx+12.8,z-8]])k.box(p[0],0,p[1],.5,16.5,.5,conc);k.glass([tx+3,z+2.7],[tx+13,z+2.7],14,15,5,.4,[1,1,1]);
    k.slab([[tx-3.6,z+6],[tx+17.5,z+7.5],[tx+16.5,z-11],[tx-2,z-10]],16.6,.45,timber,[1.2,3.4,2.4,.6]);k.slab([[tx-3.7,z+6.1],[tx+17.7,z+7.7],[tx+16.7,z-11.1],[tx-2.1,z-10.1]],17.1,.2,green,[1.2,3.4,2.4,.6]);
    // pavilion with the green eight-sided roof
    const px=-14,pz=11,o=Array.from({length:8},(_,i)=>[px+Math.sin((i+.5)*Math.PI/4)*7,pz+Math.cos((i+.5)*Math.PI/4)*5]);k.slab(o,3.7,.3,timber);k.slab(o,4,.45,green);for(const q of o)k.box(px+(q[0]-px)*.72,0,pz+(q[1]-pz)*.72,.22,3.8,.22,dark);
    k.box(12,0,14.4,24,.5,.5,conc);for(let i=0;i<=40;i++)k.box(i*.6,.4,14.6,.05,1.7,.05,dark);for(let i=0;i<9;i++)k.box(1+i*2.8,.3,13.2,2.2,.9+.3*(i%3),1.2,leaf);
    const g=k.sign('ZARIA COURT',19,2.3,'#e3e4e6');g.position.set(12,1.75,15.1);return[g]}}
};
export const placeSize=n=>LIST[n]&&LIST[n].size;
let mats=null;
export function buildPlace(name,Geo,tex,night){const p=LIST[name];if(!p)return null;
  if(!mats){const cell=(lit)=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<8;i++)for(let j=0;j<8;j++){const r=((i*7+j*13+i*j*3)%11)/11;x.fillStyle=lit?(r>.45?`rgba(255,${200+r*30|0},140,${.5+r*.5})`:'#0a0c10'):`hsl(208 ${22+r*18}% ${20+r*16}%)`;x.fillRect(i*32,j*32,32,32);x.fillStyle=lit?'#000':'#0d1013';x.fillRect(i*32,j*32,32,1.6);x.fillRect(i*32,j*32,1.6,32);x.fillRect(i*32+15,j*32,1.6,32)}const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;return t};
    mats={flat:new T.MeshStandardMaterial({vertexColors:true,roughness:.72}),win:new T.MeshStandardMaterial({map:cell(0),vertexColors:true,roughness:.12,metalness:.35,envMapIntensity:1.4,emissive:0xffffff,emissiveMap:cell(1),emissiveIntensity:0}),brick:new T.MeshStandardMaterial({vertexColors:true,roughness:.9})}}
  mats.brick.map=tex.brick||null;mats.win.emissiveIntensity=night;const k=new Kit(Geo,mats),x=p.make(k);return k.done(x)}
export const lightPlaces=n=>{if(mats)mats.win.emissiveIntensity=n*.6};
