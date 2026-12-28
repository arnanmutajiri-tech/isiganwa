// A route: a real road (centre line + height), the hills around it, and what stands beside it.
import {ramp,makeForks,forkGround,nearFork} from './forks.js';
import {openEdges} from './rough.js';
import {raise,clearDeck,wider} from './bridge.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
export const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,v)=>{v=clamp((v-a)/(b-a),0,1);return v*v*(3-2*v)};
export const hash=(a,b=0)=>{let h=Math.imul(a|0,374761393)+Math.imul(b|0,668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296};

export class Route{
  // from/to are road point numbers; to < from drives the road the other way
  constructor(d,from=0,to=d.n-1){
    this.hw=d.hw;this.loop=!!d.loop;this.city=d.len<20000;this.real=d.real||null;this.laps=1;this.credit=d.credit;
    const X=dec(d.x,Int32Array),Z=dec(d.z,Int32Array),Y=dec(d.y,Int32Array),rev=to<from;
    const lo=Math.max(0,Math.min(from,to)-(this.loop?0:60)),hi=Math.min(d.n-1,Math.max(from,to)+(this.loop?0:60)),n=hi-lo+1;
    const g=i=>rev?hi-i:lo+i;
    this.ox=X[g(0)]/100;this.oz=Z[g(0)]/100;
    this.n=n;this.x=new Float32Array(n);this.z=new Float32Array(n);this.y=new Float32Array(n);
    for(let i=0;i<n;i++){const k=g(i);this.x[i]=X[k]/100-this.ox;this.z[i]=Z[k]/100-this.oz;this.y[i]=Y[k]/50}
    this.step=d.len/(this.loop?d.n:d.n-1);
    this.startI=this.loop?6:Math.max(4,rev?hi-from:from-lo);this.endI=this.loop?this.startI:Math.min(n-6,rev?hi-to:to-lo);
    this.length=this.loop?d.len:(this.endI-this.startI)*this.step;
    // direction and bend of the road at each point
    this.tx=new Float32Array(n);this.tz=new Float32Array(n);this.k=new Float32Array(n);
    for(let i=0;i<n;i++){const a=this.w(i-1),b=this.w(i+1);let x=this.x[b]-this.x[a],z=this.z[b]-this.z[a],l=Math.hypot(x,z)||1;this.tx[i]=x/l;this.tz[i]=z/l}
    for(let i=0;i<n;i++){const a=this.w(i-1),b=this.w(i+1);this.k[i]=(this.tx[a]*this.tz[b]-this.tz[a]*this.tx[b])/(2*this.step)}
    // hills
    this.st=d.st;this.bs=d.st*16;const bi=dec(d.bi,Int16Array);this.bh=dec(d.bh,Int16Array);this.bm=new Map();
    for(let i=0;i<bi.length/2;i++)this.bm.set(bi[2*i]*65536+bi[2*i+1],i*256);
    this.far=d.far;const K=d.real&&d.real.shore;if(K){const p=K[1],x=p.map(q=>q[0]),z=p.map(q=>q[1]),e=6,b=[Math.min(...x)+e,Math.max(...x)-e,Math.min(...z)+e,Math.max(...z)-e];this.lk={y:K[0],p,x:b[0],z:b[2],w:Math.ceil((b[1]-b[0])/5),h:Math.ceil((b[3]-b[2])/5)};this.lk.d=new Float32Array(this.lk.w*this.lk.h).fill(NaN);const E=this.lk.e=new Float64Array(p.length*5);p.forEach((q,i)=>{const a=p[(i||p.length)-1],ex=q[0]-a[0],ez=q[1]-a[1];E.set([a[0],a[1],ex,ez,1/(ex*ex+ez*ez||1)],i*5)});
      // how soon the land may rise behind the shore: a flat beach, or a road cut into the hill
      this.lk.r=d.id==='kivu-loop'?[9,42]:[40,120]}this.peaks=d.peaks?{...d.peaks,H:dec(d.peaks.h,Int16Array)}:null;this.farH=dec(d.far.h,Int16Array);
    // road points by 32 m square, to find the nearest one fast
    this.cells=new Map();for(let i=0;i<n;i++){const k=this.ck(this.x[i],this.z[i]);let c=this.cells.get(k);c?c.push(i):this.cells.set(k,[i])}
    // buildings and side streets, sorted by where they are along the road
    this.CH=40;this.nch=Math.ceil(n/this.CH);this.bld=Array.from({length:this.nch},()=>[]);this.str=Array.from({length:this.nch},()=>[]);
    const b=dec(d.bd,Int16Array);for(let j=0;j<d.nb;j++){const o=j*7,i=g(b[o]),k=rev?hi-b[o]:b[o]-lo;if(k<0||k>=n)continue;
      this.bld[k/this.CH|0].push({x:this.x[k]+b[o+1]/10,z:this.z[k]+b[o+2]/10,a:b[o+3]/10,b:b[o+4]/10,r:b[o+5]/1000,h:b[o+6]/10,id:b[o]*31+b[o+1]+b[o+2]*7,k})}
    if(d.real){const B=dec(d.real.b,Int16Array);for(let i=0;i<d.real.nb;i++){const o=i*10;if(B[o+9]>450)continue;const x=B[o]/10,z=B[o+1]/10,q=this.nearest(x,z,3);if(q)this.bld[q.i/this.CH|0].push({x,z,a:B[o+2]/10,b:B[o+3]/10,r:B[o+4]/1000,h:B[o+5]/10,id:0,lm:1,k:q.i})}}
    this.open=new Uint8Array(n*2);this.street=new Uint8Array(n*2);
    for(const s of d.s){const p=[];for(let i=1;i<s.length;i+=2)p.push(s[i]-this.ox,s[i+1]-this.oz);
      let q=null;for(let i=0;i<p.length&&!q;i+=2)q=this.nearest(p[i],p[i+1],5);
      if(!q)q=this.nearest(p[0],p[1],6);if(!q)continue;
      if(!d.real||s[0])this.str[q.i/this.CH|0].push({w:s[0]?3.4:2.3,p,main:s[0]});
      for(const e of[0,p.length-2]){const t=this.nearest(p[e],p[e+1],1);if(t&&Math.abs(t.lat)<this.hw+6)for(let j=-1;j<=1;j++)this.open[this.w(t.i+j)*2+(t.lat>0?1:0)]=this.street[this.w(t.i+j)*2+(t.lat>0?1:0)]=1}}
    // sides without trees, bushes and walls, such as in front of a market: [first, last, side]
    if(!rev)for(const[a,b,s]of d.real&&d.real.open||[])for(let i=a;i<=b;i++)this.open[this.w(i)*2+(s>0?1:0)]=1;
    this.forks=[];if(!rev&&this.loop)raise(this,d.id);if(!rev&&this.loop)makeForks(this,d);openEdges(this,d.id);if(this.bridge)clearDeck(this);
    // how built-up each part of the road is (0 countryside, 1 town)
    this.town=new Float32Array(this.nch);for(let c=0;c<this.nch;c++){let q=0;for(let j=-1;j<=1;j++)q+=(this.bld[c+j]||[]).length;this.town[c]=this.city?1:clamp((q-14)/22,0,1)}
  }
  w(i){return this.loop?((i%this.n)+this.n)%this.n:clamp(i,0,this.n-1)}
  ck(x,z){return Math.floor(x/32)*65536+Math.floor(z/32)}
  nearest(x,z,r=2){let b=1e9,bi=-1;const cx=Math.floor(x/32),cz=Math.floor(z/32);
    for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const c=this.cells.get((cx+i)*65536+cz+j);if(c)for(const k of c){const d=(this.x[k]-x)**2+(this.z[k]-z)**2;if(d<b){b=d;bi=k}}}
    if(bi<0)return null;return{i:bi,d:Math.sqrt(b),lat:(x-this.x[bi])*-this.tz[bi]+(z-this.z[bi])*this.tx[bi]}}
  // exact place on the road near point number i: how far along, how far to the side (+ is right), height.
  // o remembers which road it was on: o.f is 0 on the main road, or the number of a second road (see forks.js), with o.j its point there
  on(x,z,i,o={}){
    if(this.net){this.net.on(x,z,i,o);o.far=0;return this.rough&&o.out>3.5?this.rough.lay(o,x,z):o}
    o=this.lane0(x,z,i,o);o.far=0;return this.rough&&o.out>3.5?this.rough.lay(o,x,z):o}
  lane0(x,z,i,o){
    if(!this.forks.length){this.fit(this,x,z,i,o);o.f=0;o.hw=this.hw;o.out=Math.abs(o.lat)-this.hw;return o}
    const t=this.tmp||(this.tmp={});let F=this.forks[(o.f||0)-1];
    if(F){this.fit(F,x,z,o.j??0,o);const j=o.s,q=o.i,first=j<14,last=j>F.n-15;o.near=first||last?F.id:0;o.out=Math.abs(o.lat)-F.hw;
      if(o.near){this.fit(this,x,z,first?F.a+6:F.b-6,t,9);const e=Math.abs(t.lat)-this.hw;if(j<=.02||j>=F.n-1.02||Math.abs(t.lat)<Math.abs(o.lat)-.6){Object.assign(o,t);o.f=0;o.hw=this.hw;o.near=F.id;o.out=Math.min(e,o.out);return o}o.out=Math.min(e,o.out);o.y=lerp(t.y,o.y,smooth(this.hw,this.hw+8,Math.abs(t.lat)))}
      o.j=q;o.s=F.s(j);o.i=this.w(Math.round(o.s));o.hw=F.hw;return o}
    this.fit(this,x,z,i,o);o.f=0;o.hw=this.hw;o.out=Math.abs(o.lat)-this.hw;if(this.bridge)o.out-=wider(this,o);o.near=this.nearF[o.i];
    if(o.near&&Math.abs(o.lat)>1.5){F=this.forks[o.near-1];this.fit(F,x,z,o.i<(F.a+F.b)/2?6:F.n-7,t,9);const e=Math.abs(t.lat)-F.hw;if(t.s>.05&&t.s<F.n-1.05){const m=Math.min(e,o.out);if(e<1.6){const y=lerp(o.y,t.y,smooth(this.hw,this.hw+8,Math.abs(o.lat)));o.y=t.y=y}if(Math.abs(t.lat)<Math.abs(o.lat)-.6){Object.assign(o,t);o.f=F.id;o.j=t.i;o.near=F.id;o.s=F.s(t.s);o.i=this.w(Math.round(o.s));o.hw=F.hw}o.out=m}}
    return o}
  // how far a point is over the edge of the other road at a junction, and which way back; null if there is no other road
  other(x,z,o){const F=this.forks[o.near-1];if(!F)return null;const t=this.tmp2||(this.tmp2={});if(o.f)this.fit(this,x,z,o.j<F.n/2?F.a+6:F.b-6,t,9);else{this.fit(F,x,z,o.i<(F.a+F.b)/2?6:F.n-7,t,9);if(t.s<.05||t.s>F.n-1.05)return null}t.hw=o.f?this.hw:F.hw;return t}
  // a place told by s, side and road number: the other way round from on()
  spot(s,lat,f,o={}){if(this.net&&f)return this.net.spot(s,lat,f,o);const F=this.forks[f-1],P=F||this,v=F?clamp(F.j(this.loop?F.a+(((s-F.a)%this.n)+this.n)%this.n:s),0,F.n-1.001):s,a=Math.floor(v),t=v-a,i=P.w(a),j=P.w(a+1),tx=lerp(P.tx[i],P.tx[j],t),tz=lerp(P.tz[i],P.tz[j],t),x=lerp(P.x[i],P.x[j],t)-tz*lat,z=lerp(P.z[i],P.z[j],t)+tx*lat;this.fit(P,x,z,i,o);return{x,z,y:o.y,tx:o.tx,tz:o.tz,g:o.g,i:F?this.w(Math.round(s)):o.i,j:o.i}}
  // the second road or the open street with this number
  lane(f){return(this.net?this.net.P:this.forks)[f-1]||null}
  // the second road (or the upper road of a bridge) that a car off the road has come to, or null; y is the height of the car
  join(x,z,y){if(this.net)return null;const k=this.onDeck&&this.onDeck(x,z,-.5)&&this.nearest(x,z,2);if(k&&Math.abs(this.y[k.i]+.55-y)<1.3)return{f:0,i:k.i,j:0};if(!this.forks.length)return null;const q=nearFork(this,x,z);if(!q||q.d>q.f.hw-.3||Math.abs(q.f.y[q.i]+.55-y)>1.3||q.i<2||q.i>q.f.n-3)return null;return{f:q.f.id,j:q.i,i:this.w(Math.round(q.f.s(q.i)))}}
  // which second road passes a place s, or 0
  forkAt(s){if(!this.forks.length)return 0;s=this.w(Math.floor(s));for(const F of this.forks)if(s>=F.a&&s<F.b)return F.id;return 0}
  fit(P,x,z,i,o,R=5){
    let b=1e9,bi=P.w(i);for(let j=i-R;j<=i+R;j++){const k=P.w(j),d=(P.x[k]-x)**2+(P.z[k]-z)**2;if(d<b){b=d;bi=k}}
    let a=bi,f=(x-P.x[bi])*P.tx[bi]+(z-P.z[bi])*P.tz[bi];if(f<0)a=P.w(bi-1);let c=P.w(a+1);if(c===a){a=P.w(a-1);c=P.w(a+1)}
    const ex=P.x[c]-P.x[a],ez=P.z[c]-P.z[a],l2=ex*ex+ez*ez||1,t=clamp(((x-P.x[a])*ex+(z-P.z[a])*ez)/l2,0,1);
    let tx=lerp(P.tx[a],P.tx[c],t),tz=lerp(P.tz[a],P.tz[c],t);const l=Math.hypot(tx,tz)||1;tx/=l;tz/=l;
    // smooth curve between points, so 4 m pieces don't feel like corners
    const h1=P.y[a],h2=P.y[c],m1=(h2-P.y[P.w(a-1)])/2,m2=(P.y[P.w(c+1)]-h1)/2,t2=t*t,t3=t2*t;
    o.i=t>.5?c:a;o.s=a+t;o.tx=tx;o.tz=tz;o.lat=(x-lerp(P.x[a],P.x[c],t))*-tz+(z-lerp(P.z[a],P.z[c],t))*tx;
    o.y=(2*t3-3*t2+1)*h1+(t3-2*t2+t)*m1+(-2*t3+3*t2)*h2+(t3-t2)*m2;o.g=((6*t2-6*t)*h1+(3*t2-4*t+1)*m1+(-6*t2+6*t)*h2+(3*t2-2*t)*m2)/P.step;if(P.jump)ramp(P,o);else o.sand=0;return o}
  // the hill; level where a stadium was dug into it
  // how far a place is from the lake shore: above 0 on land, below 0 in the water; worked out once every 5 m and kept
  shore(x,z){const L=this.lk;x=(x-L.x)/5;z=(z-L.z)/5;const i=Math.floor(x),j=Math.floor(z);if(i<0||j<0||i>=L.w-1||j>=L.h-1)return null;const g=(a,b)=>{const k=b*L.w+a;let v=L.d[k];if(v!==v){const X=L.x+a*5,Z=L.z+b*5;const E=L.e;let m=1e12,c=1;for(let q=0;q<E.length;q+=5){const ex=E[q+2],ez=E[q+3],px=X-E[q],pz=Z-E[q+1];let t=(px*ex+pz*ez)*E[q+4];t=t<0?0:t>1?1:t;const dx=px-t*ex,dz=pz-t*ez,s=dx*dx+dz*dz;if(s<m)m=s;if(pz<0!==pz-ez<0&&px<pz/ez*ex)c=-c}v=L.d[k]=c*Math.sqrt(m)}return v},u=x-i,v=z-j;return lerp(lerp(g(i,j),g(i+1,j),u),lerp(g(i,j+1),g(i+1,j+1),u),v)}
  dem(x,z){let h=this.hill(x,z);if(this.lk){const Y=this.lk.y,d=this.shore(x,z);if(d===null){if(h<Y+.6)h=Math.min(h,Y-3)}else if(d<0)h=Y-.05-Math.min(4,-d*.12);else if(d<120)h=Math.max(Y+.02+Math.min(1.6,d*.07),lerp(Math.min(h,Y+.05+d*.09),h,smooth(...this.lk.r,d)))}for(const[a,b,u,v,l,w,y,e]of this.real&&this.real.flat||[]){const X=x-a,Z=z-b,d=Math.hypot(Math.max(0,Math.abs(X*u+Z*v)-l),Math.max(0,Math.abs(Z*u-X*v)-w));if(d<e)h=lerp(y,h,smooth(0,e,d))}return h}
  hill(x,z){const st=this.st;x=(x+this.ox)/st;z=(z+this.oz)/st;const i=Math.floor(x),j=Math.floor(z),u=x-i,v=z-j;const a=this.dp(i,j),b=this.dp(i+1,j),c=this.dp(i,j+1),d=this.dp(i+1,j+1);
    if(a!==a||b!==b||c!==c||d!==d)return this.farAt(x*st,z*st);return(a*(1-u)+b*u)*(1-v)+(c*(1-u)+d*u)*v}
  dp(i,j){const o=this.bm.get((i>>4)*65536+(j>>4));return o===undefined?NaN:this.bh[o+(j&15)*16+(i&15)]/5}
  farAt(x,z){const f=this.far;x=clamp((x-f.x)/f.st,0,f.nx-1.01);z=clamp((z-f.z)/f.st,0,f.nz-1.01);const i=x|0,j=z|0,u=x-i,v=z-j,h=this.farH,o=j*f.nx+i;return((h[o]*(1-u)+h[o+1]*u)*(1-v)+(h[o+f.nx]*(1-u)+h[o+f.nx+1]*u)*v)/5}
  // ground height beside the road: flat next to it, then cut or bank into the real hill
  ground(x,z,q){q=q||this.nearest(x,z,2);const h=this.side(x,z,q);if(this.net)return this.net.ground(x,z,h,q);return this.forks.length?forkGround(this,x,z,h,q&&!(this.deck&&this.deck[q.i])?q.d:999):h}
  side(x,z,q){const h=this.dem(x,z);if(!q)return h;const e=this.hw+(this.city?9:7),t=smooth(e,e+34,q.d);if(t>=1)return h;
    const Y=this.gy||this.y,y=Y[q.i]+((x-this.x[q.i])*this.tx[q.i]+(z-this.z[q.i])*this.tz[q.i])*(Y[this.w(q.i+1)]-Y[this.w(q.i-1)])/(2*this.step);return lerp(y-.12-.25*(1-smooth(this.hw+3,e,q.d)),h,t)}
}
