// Open streets: every real street round a loop can be driven, and cars choose their own way.
// A street between two junctions is a "lane": its own points, heights, width and edges. Lanes that meet share the height
// of their junction. The free space of a car is all lanes and the loop together: walls, gates and houses stand at the edges.
// The numbers come from tools/streets.py
import {clamp,lerp,smooth} from './route.js';
const dec=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
const C=16,FAR=20,CELL=192; // squares of the search map; how far from a street the ground is shaped by it; squares of the world
const key=(x,z)=>Math.floor(x/C)*65536+Math.floor(z/C);
const put=(m,k,v)=>{const a=m.get(k);a?a.push(v):m.set(k,[v])};
export class Net{
  constructor(r,d){this.r=r;this.gone=new Set(d.gone);this.mo={};
    const X=dec(d.x,Int16Array),Z=dec(d.z,Int16Array),L=dec(d.lim,Uint8Array),K=dec(d.kind,Uint8Array),N=d.nodes.map(p=>({x:p[0]/10,z:p[1]/10,l:[]}));let o=0;
    this.nodes=N;this.P=d.p.map(([a,b,w,surf,name,n,len],q)=>{const F={id:q+1,a,b,hw:w/10,surf,name,n,len:len/10,step:len/10/(n-1),x:new Float32Array(n),z:new Float32Array(n),y:new Float32Array(n),tx:new Float32Array(n),tz:new Float32Array(n),k:new Float32Array(n),lim:[new Float32Array(n),new Float32Array(n)],kind:[new Uint8Array(n),new Uint8Array(n)],w:i=>clamp(i,0,n-1),scale:1,md:new Float32Array(n)};
      for(let i=0;i<n;i++,o++){F.x[i]=X[o]/10;F.z[i]=Z[o]/10;for(const s of[0,1]){F.lim[s][i]=L[o*2+s]/20;F.kind[s][i]=K[o*2+s]}}
      for(let i=0;i<n;i++){const u=F.w(i-1),v=F.w(i+1),x=F.x[v]-F.x[u],z=F.z[v]-F.z[u],l=Math.hypot(x,z)||1;F.tx[i]=x/l;F.tz[i]=z/l}
      for(let i=0;i<n;i++){const u=F.w(i-1),v=F.w(i+1);F.k[i]=(F.tx[u]*F.tz[v]-F.tz[u]*F.tx[v])/(2*F.step)}
      if(a>=0)N[a].l.push([F,0]);if(b>=0)N[b].l.push([F,n-1]);return F});
    // a street that just stops has a flat end; the others pass into each other
    for(const F of this.P)F.dead=[F.a>=0&&N[F.a].l.length<2,F.b>=0&&N[F.b].l.length<2];
    this.heights();
    this.near=new Map();this.draw=new Map();for(const F of this.P)for(let i=0;i<F.n-1;i++){const e=F.hw+FAR,x0=Math.min(F.x[i],F.x[i+1])-e,x1=Math.max(F.x[i],F.x[i+1])+e,z0=Math.min(F.z[i],F.z[i+1])-e,z1=Math.max(F.z[i],F.z[i+1])+e,s={F,i};
        for(let a=Math.floor(x0/C);a<=Math.floor(x1/C);a++)for(let b=Math.floor(z0/C);b<=Math.floor(z1/C);b++)put(this.near,a*65536+b,s);
        put(this.draw,Math.floor((F.x[i]+F.x[i+1])/2/CELL)*65536+Math.floor((F.z[i]+F.z[i+1])/2/CELL),s)}
    this.graph();
    // where a race can end: the nearest place on a street
    this.aims=(d.aims||[]).map(([name,x,z])=>{let b=null,D=1e9;for(const F of this.P)if(F.hw>=2.8)for(let i=3;i<F.n-3;i++){const e=(F.x[i]-x)**2+(F.z[i]-z)**2;if(e<D){D=e;b={name,f:F.id,s:i,hw:F.hw}}}return b});this.names=this.loopNames()}
  // the loop's own names come from its name plates
  loopNames(){const r=this.r,S=(r.real&&r.real.signs||[]).filter(s=>/Ave|Road/.test(s[2]));return i=>{let b='',D=1e9;for(const[j,,n]of S){let d=Math.abs(j-i);d=Math.min(d,r.n-d);if(d<D){D=d;b=n}}return b}}
  street(o){if(o.f)return this.P[o.f-1].name||(this.P[o.f-1].surf===2?'Small street':'Side street');return this.names(o.i||0)}
  // the real ground, evened out like a road, level at the junctions and with the loop, never steeper than one in six
  heights(){const r=this.r,N=this.nodes,y=[],E=[],at=[],pin=[];for(const n of N){y.push(r.dem(n.x,n.z));pin.push(null)}
    for(const F of this.P){const id=[];for(let i=0;i<F.n;i++){const m=r.nearest(F.x[i],F.z[i],2);F.md[i]=m?m.d:99;let k=i===0&&F.a>=0?F.a:i===F.n-1&&F.b>=0?F.b:-1;if(k<0){k=y.length;y.push(r.dem(F.x[i],F.z[i]));pin.push(null)}if(m&&m.d<r.hw+34){r.fit(r,F.x[i],F.z[i],m.i,this.mo);pin[k]=[this.mo.y,1-smooth(r.hw+1,r.hw+34,Math.abs(this.mo.lat))]}id.push(k);if(i)E.push([id[i-1],k,F.step])}at.push(id)}
    const m=y.length,S=new Float64Array(m),W=new Float64Array(m);for(let q=0;q<45;q++){S.fill(0);W.fill(0);for(const[a,b]of E){S[a]+=y[b];W[a]++;S[b]+=y[a];W[b]++}for(let i=0;i<m;i++)if(W[i])y[i]=y[i]*.5+S[i]/W[i]*.5}
    for(let i=0;i<m;i++)if(pin[i])y[i]=lerp(y[i],pin[i][0],pin[i][1]);
    for(let q=0;q<400;q++){let bad=0;for(const[a,b,l]of E){const g=l*.155,e=y[b]-y[a];if(Math.abs(e)<=g+.001)continue;const c=(Math.abs(e)-g)*Math.sign(e)/2,u=pin[a]&&pin[a][1]>.9,v=pin[b]&&pin[b][1]>.9;if(u&&v)continue;bad=1;y[a]+=u?0:v?2*c:c;y[b]-=v?0:u?2*c:c}if(!bad)break}
    this.P.forEach((F,q)=>{for(let i=0;i<F.n;i++)F.y[i]=y[at[q][i]]})}
  // distance from a piece of a lane; t is how far along it
  seg(s,x,z,o){const F=s.F,i=s.i,ex=F.x[i+1]-F.x[i],ez=F.z[i+1]-F.z[i],u=((x-F.x[i])*ex+(z-F.z[i])*ez)/(ex*ex+ez*ez||1),t=clamp(u,0,1),dx=x-F.x[i]-ex*t,dz=z-F.z[i]-ez*t;o.t=t;o.u=u;o.dx=dx;o.dz=dz;o.d=Math.hypot(dx,dz);o.sd=-dx*ez+dz*ex>=0?1:0;return o}
  // the loop near a place, or null
  main(x,z){const r=this.r,q=r.nearest(x,z,1);if(!q||q.d>28)return null;r.fit(r,x,z,q.i,this.mo);return this.mo}
  // height of the streets at a place. e is how far beyond the edge it still counts
  level(x,z,e,p){const L=this.near.get(key(x,z));if(!L)return null;const o=this.so||(this.so={});let W=0,S=0;for(const s of L){this.seg(s,x,z,o);let w=s.F.hw+e-o.d;if(w<=0)continue;w=p===2?w*w:w**4;W+=w;S+=w*lerp(s.F.y[s.i],s.F.y[s.i+1],o.t)}return W?S/W:null}
  y(x,z){const r=this.r,m=this.main(x,z),l=m?Math.abs(m.lat):99,my=m?m.y:0;if(l<r.hw+2.2)return my;const v=this.level(x,z,4,2);if(v===null)return m&&l<r.hw+9?my:r.ground(x,z);return l<r.hw+9?lerp(my,v,smooth(r.hw+2.2,r.hw+9,l)):v}
  // the ground beside the streets; h is what it would be without them, q the nearest point of the loop
  ground(x,z,h,q){const L=this.near.get(key(x,z));if(!L)return h;const o=this.go||(this.go={});let W=0,S=0,e=99,low=1e9;for(const s of L){this.seg(s,x,z,o);let w=s.F.hw+FAR-1-o.d;if(w<=0)continue;const v=o.d-s.F.hw;e=Math.min(e,v);/* where two streets lie side by side, the ground follows the lower one, or it would cover it */if(v<6&&o.u>=0&&o.u<=1)low=Math.min(low,lerp(s.F.y[s.i],s.F.y[s.i+1],o.t));w**=4;W+=w;S+=w*lerp(s.F.y[s.i],s.F.y[s.i+1],o.t)}if(!W)return h;const t=smooth(4.6,FAR-1,e),m=q?1-smooth(this.r.hw+1,this.r.hw+8,q.d):0;const v=S/W;return lerp((low<v?lerp(low,v,smooth(3,6.5,e)):v)-.24,h,Math.max(t,m))}
  // where a car is: the nearest street, its direction and the height there. Same answer as Route.on()
  on(x,z,i,o={}){const r=this.r,m=this.main(x,z),q=this.oo||(this.oo={});let e=99,b=null;if(m){e=Math.abs(m.lat)-r.hw;Object.assign(o,m);o.f=0;o.hw=r.hw;o.j=0;o.F=null}
    let t=0,d=0;for(const s of this.near.get(key(x,z))||[]){this.seg(s,x,z,q);const v=q.d-s.F.hw;if(v<e-(b||!m?0:.6)){e=v;b=s;t=q.t;d=q.d*(q.sd?1:-1)}}
    if(b){const F=b.F,k=b.i;let tx=lerp(F.tx[k],F.tx[k+1],t),tz=lerp(F.tz[k],F.tz[k+1],t);const l=Math.hypot(tx,tz)||1;o.tx=tx/l;o.tz=tz/l;o.lat=d;o.f=F.id;o.F=F;o.j=t>.5?k+1:k;o.s=k+t;o.hw=F.hw;o.g=(F.y[k+1]-F.y[k])/F.step;o.i=m?m.i:o.i??i;o.sand=0}
    else if(!m){o.i=i;o.tx=o.tx??1;o.tz=o.tz??0;o.lat=o.lat||0;o.hw=o.hw||4;o.g=0;o.f=o.f||0;o.s=o.s??i}
    o.near=0;o.out=e;o.y=this.y(x,z);return o}
  // how far a place is beyond the space that is free for cars (below 0 = free), with the way out. skip leaves out one lane
  pen(x,z,g={},skip=null,loop=1){g.e=99;const m=loop&&this.main(x,z);if(m){const s=Math.sign(m.lat)||1;g.e=Math.abs(m.lat)-this.r.hw-1.35;g.nx=-m.tz*s;g.nz=m.tx*s;g.tx=m.tx;g.tz=m.tz;g.F=null}
    const o=this.po||(this.po={});for(const s of this.near.get(key(x,z))||[]){const F=s.F;if(F===skip)continue;this.seg(s,x,z,o);if(o.d-13>g.e)continue;const L=F.lim[o.sd],i=s.i;let e,nx,nz;const end=o.u<0&&i===0?0:o.u>1&&i===F.n-2?1:-1;
      if(end>=0&&F.dead[end]){const k=end?i+1:i,q=end?1:-1,u=(x-F.x[k])*F.tx[k]*q+(z-F.z[k])*F.tz[k]*q,v=Math.abs(-(x-F.x[k])*F.tz[k]+(z-F.z[k])*F.tx[k])-L[k];e=Math.max(u,v);if(e>=g.e)continue;if(u>v){nx=F.tx[k]*q;nz=F.tz[k]*q}else{const w=o.sd?1:-1;nx=-F.tz[k]*w;nz=F.tx[k]*w}}
      else{e=o.d-(end>=0?Math.min(F.lim[0][end?i+1:i],F.lim[1][end?i+1:i]):lerp(L[i],L[i+1],o.t))+.05;if(e>=g.e)continue;const l=o.d||1;nx=o.dx/l;nz=o.dz/l}
      g.e=e;g.nx=nx;g.nz=nz;g.tx=-nz;g.tz=nx;g.F=F}return g}
  // the nearest lane as src/forks.js tells it
  lane(x,z){let b=null,D=1e9;const o=this.lo||(this.lo={});let u=0,lat=0;for(const s of this.near.get(key(x,z))||[]){this.seg(s,x,z,o);const e=o.d-s.F.hw;if(e<D){D=e;b=s;u=o.t;lat=o.d*(o.sd?1:-1)}}if(!b)return null;return{f:b.F,i:u>.5?b.i+1:b.i,u:0,lat,d:D+b.F.hw}}
  spot(s,lat,f,o={}){const F=this.P[f-1],v=clamp(s,0,F.n-1.001),i=Math.floor(v),t=v-i,tx=lerp(F.tx[i],F.tx[i+1],t),tz=lerp(F.tz[i],F.tz[i+1],t),x=lerp(F.x[i],F.x[i+1],t)-tz*lat,z=lerp(F.z[i],F.z[i+1],t)+tx*lat;Object.assign(o,{tx,tz,g:(F.y[i+1]-F.y[i])/F.step,i:0,j:i,x,z,y:this.y(x,z),sand:0});return o}
  // ---- ways through the streets
  // junctions, and every step of the loop where a street begins, joined by edges {a,b,len,cost,f,j0,j1}
  graph(){const r=this.r,G=this.G=[],E=this.E=[],on=new Map();for(const n of this.nodes)G.push({x:n.x,z:n.z,e:[]});
    const M=i=>{i=r.w(i);if(!on.has(i)){on.set(i,G.length);G.push({x:r.x[i],z:r.z[i],m:i,e:[]})}return on.get(i)};this.M=M;
    const add=(a,b,len,cost,f,j0,j1)=>{const e={a,b,len,cost,f,j0,j1};E.push(e);G[a].e.push(e);if(a!==b)G[b].e.push(e)};
    for(const F of this.P)add(F.a<0?M(-1-F.a):F.a,F.b<0?M(-1-F.b):F.b,F.len,F.len*(F.surf===2?1.3:1.05)*(F.hw<2.6?1.15:1),F.id,0,F.n-1);M(r.startI);
    const S=[...on.keys()].sort((a,b)=>a-b);S.forEach((a,i)=>{const b=S[(i+1)%S.length],n=b>a?b-a:b+r.n-a;add(on.get(a),on.get(b),n*r.step,n*r.step,0,a,a+n)});
    // where on an edge is point j of its lane, in metres from its start
    this.loopE=E.filter(e=>!e.f).sort((a,b)=>a.j0-b.j0)}
  edge(f,s){if(f)return this.E[f-1];const r=this.r;s=((s%r.n)+r.n)%r.n;for(const e of this.loopE)if(s>=e.j0&&s<e.j1||s+r.n<e.j1)return e;return this.loopE[0]}
  along(e,s){const r=this.r;if(e.f)return clamp(s*this.P[e.f-1].step,0,e.len);s=((s%r.n)+r.n)%r.n;if(s<e.j0)s+=r.n;return clamp((s-e.j0)*r.step,0,e.len)}
  // how far it is from every junction to a place {f,s}; w can make some edges longer
  field(to,w){const G=this.G,D=new Float64Array(G.length).fill(1e9),L=new Float64Array(G.length).fill(1e9),e=this.edge(to.f,to.s),a=this.along(e,to.s),k=w?w(e):1,H=[];const seed=(n,l)=>{const c=l*e.cost/e.len*k;if(c<D[n]){D[n]=c;L[n]=l;H.push(n)}};seed(e.a,a);seed(e.b,e.len-a);const from=new Array(G.length).fill(null);
    while(H.length){let m=0;for(let i=1;i<H.length;i++)if(D[H[i]]<D[H[m]])m=i;const n=H.splice(m,1)[0];for(const q of G[n].e){const o=q.a===n?q.b:q.a,c=D[n]+q.cost*(w?w(q):1);if(c<D[o]-1e-6){if(!H.includes(o))H.push(o);D[o]=c;L[o]=L[n]+q.len;from[o]=q}}}
    return{D,L,from,to,e,at:a}}
  // metres left from a place to the end of a field, by the best way
  left(F,f,s){const e=this.edge(f,s),a=this.along(e,s);let b=Math.min(F.L[e.a]+a,F.L[e.b]+e.len-a);if(e===F.e)b=Math.min(b,Math.abs(a-F.at));return b}
  // the best way from a place to the end of a field: points [x,z,half width]
  way(F,f,s,turn=0){const P=[],r=this.r,go=(e,u,v)=>{// from u to v metres along an edge
      const S=e.f?this.P[e.f-1]:r,st=S.step,j0=e.f?0:e.j0,n=Math.max(1,Math.ceil(Math.abs(v-u)/st));for(let i=0;i<=n;i++){const q=j0+lerp(u,v,i/n)/st,k=Math.floor(q),t=q-k,A=S.w(k),B=S.w(k+1);P.push([lerp(S.x[A],S.x[B],t),lerp(S.z[A],S.z[B],t),S.hw])}};
    let e=this.edge(f,s),a=this.along(e,s),ca=F.D[e.a]+a*e.cost/e.len,cb=F.D[e.b]+(e.len-a)*e.cost/e.len;if(turn>0)ca=1e9;if(turn<0)cb=1e9;
    if(e===F.e&&(!turn||Math.sign(F.at-a)===turn)){go(e,a,F.at);return P}
    let n;if(ca<cb){go(e,a,0);n=e.a}else{go(e,a,e.len);n=e.b}
    for(let k=0;k<200&&F.from[n];k++){e=F.from[n];if(e.a===n){go(e,0,e.len);n=e.b}else{go(e,e.len,0);n=e.a}}
    e=F.e;n===e.a&&(n!==e.b||F.at<e.len/2)?go(e,0,F.at):go(e,e.len,F.at);return P}
}
// puts the streets on a route: no second roads and shortcuts then, because those streets are part of the net
export function openStreets(r,d){r.forks=[];r.gap=null;const N=r.net=new Net(r,d);for(let c=0;c<r.nch;c++){r.str[c]=[];r.bld[c]=r.bld[c].filter(b=>b.lm||N.pen(b.x,b.z).e>Math.min(b.a,b.b)/2)}
  r.open.fill(0);for(const[a,b,s]of r.real&&r.real.open||[])for(let i=a;i<=b;i++)r.open[r.w(i)*2+(s>0?1:0)]=1;
  r.nearF=new Uint8Array(r.n);r.mouths=[new Uint8Array(r.n*2),new Uint8Array(r.n*2)];
  for(let j=0;j<r.n*2;j++){const i=j>>1,k=r.w(i+1),t=j%2/2,x=lerp(r.x[i],r.x[k],t),z=lerp(r.z[i],r.z[k],t);for(const s of[-1,1]){const l=s*(r.hw+1.2),q=N.lane(x-r.tz[i]*l,z+r.tx[i]*l);if(q&&q.d<q.f.hw+1.4){r.mouths[s>0?1:0][j]=1;r.open[i*2+(s>0?1:0)]=1;for(let m=-5;m<=5;m++)r.nearF[r.w(i+m)]=1}}}
  return N}
// a way made smooth enough for a car: even steps, rounded corners
export class Path{
  constructor(net,P,step=4){const r=net.r,q=[P[0]];for(const p of P)if(Math.hypot(p[0]-q[q.length-1][0],p[1]-q[q.length-1][1])>.6)q.push(p);const D=[0];for(let i=1;i<q.length;i++)D.push(D[i-1]+Math.hypot(q[i][0]-q[i-1][0],q[i][1]-q[i-1][1]));const L=D[D.length-1],n=Math.max(4,Math.round(L/1)),A=[];let k=0;for(let i=0;i<=n;i++){const d=L*i/n;while(k<D.length-2&&D[k+1]<d)k++;const t=(d-D[k])/(D[k+1]-D[k]||1);A.push([0,1,2].map(c=>lerp(q[k][c],q[k+1][c],t)))}
    const R=7,B=A.map((p,i)=>{let x=0,z=0,w=0;const m=Math.min(R,i,n-i);for(let j=-m;j<=m;j++){const h=m+1-Math.abs(j);x+=A[i+j][0]*h;z+=A[i+j][1]*h;w+=h}return[x/w,z/w]});
    const c=[0];for(let i=1;i<=n;i++)c.push(c[i-1]+Math.hypot(B[i][0]-B[i-1][0],B[i][1]-B[i-1][1]));const len=c[n],N=this.n=Math.max(4,Math.round(len/step)+1);this.len=len;this.step=len/(N-1);for(const f of['x','z','y','tx','tz','k','hw'])this[f]=new Float32Array(N);this.w=i=>clamp(i,0,N-1);k=0;
    for(let i=0;i<N;i++){const d=len*i/(N-1);while(k<n-1&&c[k+1]<d)k++;const t=(d-c[k])/(c[k+1]-c[k]||1);this.x[i]=lerp(B[k][0],B[k+1][0],t);this.z[i]=lerp(B[k][1],B[k+1][1],t);this.y[i]=net.y(this.x[i],this.z[i]);this.hw[i]=Math.min(A[k][2],A[Math.min(n,k+3)][2],A[Math.max(0,k-3)][2])}
    for(let i=0;i<N;i++){const a=this.w(i-1),b=this.w(i+1),x=this.x[b]-this.x[a],z=this.z[b]-this.z[a],l=Math.hypot(x,z)||1;this.tx[i]=x/l;this.tz[i]=z/l}
    for(let i=0;i<N;i++){const a=this.w(i-1),b=this.w(i+1);this.k[i]=(this.tx[a]*this.tz[b]-this.tz[a]*this.tx[b])/(2*this.step)}
    this.net=net}
  at(u,lat,o={}){const v=clamp(u,0,this.n-1.001),i=Math.floor(v),t=v-i,tx=lerp(this.tx[i],this.tx[i+1],t),tz=lerp(this.tz[i],this.tz[i+1],t),x=lerp(this.x[i],this.x[i+1],t)-tz*lat,z=lerp(this.z[i],this.z[i+1],t)+tx*lat;return Object.assign(o,{x,z,y:this.net.y(x,z),tx,tz,g:(this.y[i+1]-this.y[i])/this.step,i})}
}
