// The racing circuit of the Bugesera final. Our own shape between two low hills and a lake: it is not the drawing of the real
// circuit that is planned there. A Circuit answers the same questions as a Route (where is the road, how high is the ground),
// but it is worked out here from a few points instead of being loaded, and it has grass and gravel before the wall.
import {Route,clamp,lerp,smooth,hash} from './route.js';
const enc=a=>{const b=new Uint8Array(a.buffer);let s='';for(let i=0;i<b.length;i+=8192)s+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(s)};
// metres, x to the east and z to the south; the first point is just behind the start line
export const BUGESERA={id:'bugesera',hw:6.6,level:1352,
  line:[[0,0],[330,-20],[640,-30],[760,-90],[740,-210],[620,-270],[600,-370],[720,-450],[900,-430],[1060,-350],[1180,-240],[1330,-250],[1400,-120],[1310,-20],[1360,130],[1510,200],[1480,370],[1300,400],[1190,290],[1040,310],[960,440],[800,470],[640,390],[520,460],[370,430],[330,310],[180,290],[20,330],[-190,300],[-300,170],[-210,20]],
  // the hills: x, z, height, how wide
  hills:[[-60,-150,58,480],[1450,140,64,400],[640,-760,40,420],[-820,560,46,420],[2150,-520,60,520],[1900,980,52,460],[-1150,-620,70,560]],
  // the lake: middle, half sizes
  lake:{x:640,z:690,a:470,b:135}};
// a closed smooth line through the points (Catmull-Rom), then a point every 4 m
function trace(P,want=4){const n=P.length,out=[],at=(i,t)=>{const p=k=>P[((i+k)%n+n)%n],a=p(-1),b=p(0),c=p(1),d=p(2),q=k=>{const g=(u,v)=>Math.max(1e-3,Math.hypot(u[0]-v[0],u[1]-v[1])**.5),t0=0,t1=g(a,b),t2=t1+g(b,c),t3=t2+g(c,d),s=lerp(t1,t2,t),A1=(t1-s)/(t1-t0)*a[k]+(s-t0)/(t1-t0)*b[k],A2=(t2-s)/(t2-t1)*b[k]+(s-t1)/(t2-t1)*c[k],A3=(t3-s)/(t3-t2)*c[k]+(s-t2)/(t3-t2)*d[k],B1=(t2-s)/(t2-t0)*A1+(s-t0)/(t2-t0)*A2,B2=(t3-s)/(t3-t1)*A2+(s-t1)/(t3-t1)*A3;return(t2-s)/(t2-t1)*B1+(s-t1)/(t2-t1)*B2};return[q(0),q(1)]};
  for(let i=0;i<n;i++)for(let k=0;k<200;k++)out.push(at(i,k/200));let L=0;const s=[0];for(let i=0;i<out.length;i++){const a=out[i],b=out[(i+1)%out.length];L+=Math.hypot(b[0]-a[0],b[1]-a[1]);s.push(L)}
  const m=Math.round(L/want),R=[];for(let j=0,i=0;j<m;j++){const d=L*j/m;while(s[i+1]<d)i++;const t=(d-s[i])/(s[i+1]-s[i]||1),a=out[i],b=out[(i+1)%out.length];R.push([lerp(a[0],b[0],t),lerp(a[1],b[1],t)])}
  // the bends come in and go out softly
  for(let k=0;k<10;k++){const Q=R.map((p,i)=>{const a=R[(i+m-1)%m],b=R[(i+1)%m];return[(a[0]+2*p[0]+b[0])/4,(a[1]+2*p[1]+b[1])/4]});Q.forEach((q,i)=>R[i]=q)}return R}
export const inLake=(D,x,z)=>{const l=D.lake,a=Math.atan2((z-l.z)/l.b,(x-l.x)/l.a);return Math.hypot((x-l.x)/l.a,(z-l.z)/l.b)/(1+.10*Math.sin(3*a)+.05*Math.sin(5*a+1))}; // below 1 = water
// the land as it was before the circuit
export function land(D,x,z){let h=D.level+3.4;for(const[a,b,H,w]of D.hills)h+=H*Math.exp(-((x-a)**2+(z-b)**2)/(w*w));h+=2.2*Math.sin(x*.011+1)*Math.cos(z*.013)+1.1*Math.sin(x*.027+z*.021);const l=inLake(D,x,z);return l<1.6?lerp(D.level+(l<1?-3*(1-l)-.4:.2+(l-1)*2),h,smooth(1.02,1.6,l)):h}
// the quickest way round: the line with the softest bends that still fits on the road. Metres from the middle, + is right
export function bestLine(r){const n=r.n,m=r.hw-1.5;let l=new Float32Array(n);const X=i=>r.x[i]-r.tz[i]*l[i],Z=i=>r.z[i]+r.tx[i]*l[i];
  for(const g of[10,6,4,3,2])for(let k=0;k<700;k++)for(let i=0;i<n;i++){const a=r.w(i-g),b=r.w(i+g),c=r.w(i-2*g),d=r.w(i+2*g),x=(4*(X(a)+X(b))-X(c)-X(d))/6-r.x[i],z=(4*(Z(a)+Z(b))-Z(c)-Z(d))/6-r.z[i];l[i]=clamp(lerp(l[i],-x*r.tz[i]+z*r.tx[i],.8),-m,m)}
  // how sharp that line is
  const q=r.lk0=new Float32Array(n);for(let i=0;i<n;i++){const a=r.w(i-3),b=r.w(i+3),ax=X(i)-X(a),az=Z(i)-Z(a),bx=X(b)-X(i),bz=Z(b)-Z(i),la=Math.hypot(ax,az),lb=Math.hypot(bx,bz);q[i]=(ax*bz-az*bx)/(la*lb)/((la+lb)/2)}for(let k=0;k<4;k++){const Q=q.slice();for(let i=0;i<n;i++)q[i]=(Q[r.w(i-1)]+2*Q[i]+Q[r.w(i+1)])/4}return l}
export class Circuit extends Route{
  constructor(D=BUGESERA){
    const P=trace(D.line),n=P.length,X=new Int32Array(n),Z=new Int32Array(n),Y=new Int32Array(n);let L=0;for(let i=0;i<n;i++){const b=P[(i+1)%n];L+=Math.hypot(b[0]-P[i][0],b[1]-P[i][1]);X[i]=Math.round(P[i][0]*100);Z[i]=Math.round(P[i][1]*100)}
    // the road goes over the land, but not steeper than about 8 in 100
    let y=P.map(p=>land(D,p[0],p[1])+.5);const st=L/n;for(let k=0;k<340;k++)y=y.map((v,i)=>(y[(i+n-1)%n]+2*v+y[(i+1)%n])/4);
    for(let k=0;k<400;k++)for(let i=0;i<n;i++){const j=(i+1)%n,d=y[j]-y[i],m=.08*st;if(Math.abs(d)>m){const e=(Math.abs(d)-m)/2*Math.sign(d);y[i]+=e;y[j]-=e}}for(let k=0;k<30;k++)y=y.map((v,i)=>(y[(i+n-1)%n]+2*v+y[(i+1)%n])/4);y.forEach((v,i)=>Y[i]=Math.round(v*50));
    super({id:D.id,hw:D.hw,len:L,n,loop:1,x:enc(X),z:enc(Z),y:enc(Y),st:32,bi:'',bh:'',far:{x:-9e4,z:-9e4,st:18e4,nx:2,nz:2,h:enc(new Int16Array(4))},bd:'',nb:0,s:[]});
    this.D=D;this.circuit=true;this.city=false;this.gap=null;this.mouths=null;this.rough=null;
    for(let k=0;k<6;k++)this.k=this.k.map((v,i)=>(this.k[this.w(i-1)]+2*v+this.k[this.w(i+1)])/4);
    this.sides();this.line=bestLine(this)}
  // for every step and side: how far the wall stands from the edge, where gravel begins (999 = none), how wide the kerb is
  sides(){const n=this.n,R=this.room=new Float32Array(n*2),G=this.gravel=new Float32Array(n*2).fill(999),K=this.kerbs=new Uint8Array(n*2),bend=new Float32Array(n);
    for(let i=0;i<n;i++){let m=0;for(let j=-16;j<=8;j++){const k=this.k[this.w(i+j)];if(Math.abs(k)>Math.abs(m))m=k}bend[i]=m}
    for(let i=0;i<n;i++)for(const s of[0,1]){const out=bend[i]*(s?-1:1),q=i*2+s,near=this.k[i]*(s?-1:1);R[q]=lerp(8,20,smooth(.003,.012,out));if(out>.0095)G[q]=4.2;
      // red kerbs where the cars turn in, touch the inside and run out
      let a=0;for(let j=-7;j<=7;j++)a=Math.max(a,Math.abs(this.k[this.w(i+j)]));K[q]=a>.0042?1:0}
    // the straight with the stands and the pits: walls close by
    this.pit=[-46,66];for(let j=this.pit[0]-14;j<=this.pit[1]+14;j++){const i=this.w(this.startI+j),t=smooth(0,14,Math.min(j-this.pit[0]+14,this.pit[1]+14-j));for(const s of[0,1])R[i*2+s]=lerp(R[i*2+s],s?5:4.5,t)}
    // no wall may stand on another part of the road
    for(let i=0;i<n;i++)for(const s of[0,1]){const S=s?1:-1;for(let l=this.hw+4;l<this.hw+R[i*2+s]+5;l+=1){const q=this.nearest(this.x[i]-this.tz[i]*S*l,this.z[i]+this.tx[i]*S*l,2);if(q&&q.d<l-3){let d=Math.abs(q.i-i);d=Math.min(d,n-d);if(d*this.step>60){R[i*2+s]=Math.min(R[i*2+s],Math.max(3,l-this.hw-8));break}}}}
    for(let k=0;k<14;k++){const Q=R.slice();for(let i=0;i<n;i++)for(const s of[0,1])R[i*2+s]=Math.min(R[i*2+s],(Q[this.w(i-1)*2+s]+2*Q[i*2+s]+Q[this.w(i+1)*2+s])/4+.02)}
    for(let q=0;q<n*2;q++)if(G[q]<900&&R[q]<9)G[q]=999}
  side2(a,s,side){const i=this.w(Math.floor(s)),t=s-Math.floor(s);return lerp(a[i*2+side],a[this.w(i+1)*2+side],clamp(t,0,1))}
  on(x,z,i,o={}){super.lane0(x,z,i,o);const s=o.lat>0?1:0;o.wall=this.side2(this.room,o.s,s);o.far=0;if(o.out>0){o.sand=o.out>this.gravel[o.i*2+s]?1:0;if(o.out<1.25&&this.kerbs[o.i*2+s])o.out=0}return o}
  dem(x,z){return land(this.D,x+this.ox,z+this.oz)}
  ground(x,z,q){q=q||this.nearest(x,z,4);const h=this.dem(x,z);if(!q)return h;const s=q.lat>0?1:0,e=this.hw+this.room[q.i*2+s]+12,t=smooth(e,e+46,q.d);if(t>=1)return h;const y=this.y[q.i]+((x-this.x[q.i])*this.tx[q.i]+(z-this.z[q.i])*this.tz[q.i])*(this.y[this.w(q.i+1)]-this.y[this.w(q.i-1)])/(2*this.step);return lerp(y-1,h,t)}
}
