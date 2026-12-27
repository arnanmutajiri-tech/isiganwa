// The music of the grand finals: Rwandan drums and a tune of our own, all made in code. Nobody's song and nobody's recording.
// Drums: the big igihumurizo, the middle inyahura and the small, sharp ishakwe that leads, with amayugi (the bells that dancers wear
// on their legs) and clapping hands. The tune is played on an inanga (a plucked zither) and answered by an ikembe (a thumb piano).
const RATE=24000,STEP=60/118/3; // twelve steps in a bar
const NOTE=d=>146.83*2**(([0,2,4,7,9][(d%5+5)%5]+12*Math.floor(d/5))/12); // five notes to the octave, from D
// the tune: [step, note, how strong] for each bar. A question of four bars, then its answer
const TUNE=[[[0,5,1],[2,6,.7],[3,7,1],[6,6,.8],[8,5,.6],[9,3,.8]],[[0,5,1],[3,4,.8],[6,3,.9],[8,2,.6],[9,3,.8]],[[0,5,1],[2,6,.7],[3,7,.9],[5,8,.7],[6,9,1],[9,7,.8]],[[0,6,.9],[3,5,1],[6,5,.7]],
  [[0,9,1],[2,8,.7],[3,7,.9],[6,8,.9],[9,7,.8]],[[0,6,1],[2,7,.7],[3,6,.9],[6,5,1]],[[0,3,.9],[2,5,.7],[3,6,.9],[6,7,1],[8,6,.7],[9,5,.8]],[[0,3,.9],[3,4,.8],[6,5,1]]];
const REPLY=[[[7,8],[10,7]],[[5,5],[7,6],[10,5]],[[8,9],[11,10]],[[4,7],[5,8],[8,7],[10,5]],[[5,9],[8,10],[11,9]],[[7,7],[8,8],[10,7]],[[5,8],[11,8]],[[8,8],[9,7],[10,5]]],BASS=[0,3,2,3,0,2,3,0];
// drums: strength at each of the twelve steps
const S=s=>[...s].map(c=>c==='.'?0:+c/9);
const BEAT={ishakwe:[S('9.57.57.57.5'),S('9.57.59.5757')],inyahura:[S('..8..6..8.6.'),S('..8..68.8.68')],big:[S('9.....7.6...'),S('9..5..7.6..7')],bells:S('6.36.36.36.3'),claps:S('...8.....8..')};
const make=(c,secs,f)=>{const n=Math.round(secs*RATE),b=c.createBuffer(1,n,RATE),d=b.getChannelData(0);let s=77;const r=()=>(s=s*16807%2147483647)/1073741824-1;f(d,n,r);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.9/m*Math.min(1,(n-i)/400);return b};
// a skin over a wooden body: a few tones that die away, and the knock of the stick
const drum=(c,f,long,knock,bright)=>make(c,long*4,(d,n,r)=>{const M=[[1,1,1],[1.59,.55,1.7],[2.14,.35,2.4],[2.65,.22,3.2],[3.5,.14,4.5]],p=M.map(()=>0);let l=0;for(let i=0;i<n;i++){const t=i/RATE,bend=1+.35*Math.exp(-t*38);let v=0;M.forEach(([q,a,k],j)=>{p[j]+=6.28318*f*q*bend/RATE;v+=Math.sin(p[j])*a*(j?bright:1)*Math.exp(-t*k/long)});l+=(r()-l)*.45;d[i]=Math.tanh(v*1.2)+l*knock*Math.exp(-t*90)}});
// a string that is plucked and rings, with the little buzz of the inanga
const string=(c,f)=>make(c,1.5,(d,n,r)=>{const P=RATE/f-.48,N=Math.ceil(P)-1,fr=N+1-P,b=new Float32Array(N+2);let e=0;for(let i=0;i<=N;i++)b[i]=e+=(r()-e)*.55;let k=0,last=0;for(let i=0;i<n;i++){const a=b[k%(N+1)],z=b[(k+1)%(N+1)],v=a*(1-fr)+z*fr,o=.996*(.52*v+.48*last);last=v;b[k%(N+1)]=o;d[i]=v+.12*Math.max(0,v-.25);k++}});
// an iron tongue over a hollow box
const tongue=(c,f)=>make(c,1.1,(d,n,r)=>{for(let i=0;i<n;i++){const t=i/RATE,w=6.28318*t*f;d[i]=Math.sin(w)*Math.exp(-t*4.5)+.35*Math.sin(w*2.01)*Math.exp(-t*8)+.3*Math.sin(w*5.4)*Math.exp(-t*26)+.12*r()*Math.exp(-t*180)}});
const bells=c=>make(c,.22,(d,n,r)=>{const F=[3150,4230,5480,6870];for(let i=0;i<n;i++){const t=i/RATE;let v=0;for(const f of F)v+=Math.sin(6.28318*f*t+f)*(1+.6*Math.sin(t*310));d[i]=(v*.3+r()*.35)*Math.exp(-t*24)*Math.min(1,t*300)}});
const claps=c=>make(c,.2,(d,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/RATE,x=r();a+=(x-a)*.5;b+=(a-b)*.13;let e=0;for(const o of[0,.011,.019,.031])if(t>=o)e+=Math.exp(-(t-o)*70);d[i]=(a-b)*e}});
export class Music{
  constructor(c,out){this.c=c;const g=this.g=c.createGain();g.gain.value=0;const room=c.createDelay(.3),back=c.createGain(),tone=c.createBiquadFilter();room.delayTime.value=.13;back.gain.value=.26;tone.type='lowpass';tone.frequency.value=2400;
    // a short echo, as from houses across the street
    g.connect(out);this.wet=c.createGain();this.wet.gain.value=.3;this.wet.connect(room);room.connect(tone).connect(back).connect(room);tone.connect(g);
    this.K={big:drum(c,58,.30,.5,.7),inyahura:drum(c,112,.17,.7,.9),ishakwe:drum(c,236,.075,1.4,1.3),bells:bells(c),claps:claps(c)};this.N={};this.mode=null;this.n=0;this.at=0;this.bar0=0}
  note(kind,d){const k=kind+d;return this.N[k]=this.N[k]||(kind==='s'?string:tongue)(this.c,NOTE(d))}
  hit(b,t,v,pan=0){const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=1+(Math.random()-.5)*.012;g.gain.value=v*(.92+Math.random()*.16);let o=s.connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;o=o.connect(p)}o.connect(this.g);o.connect(this.wet);s.start(Math.max(0,t+Math.random()*.006))}
  // one of the twelve steps of a bar
  step(n,t,mode){const k=n%12,bar=Math.floor(n/12),K=this.K,b2=bar%4===3?1:0,D=(id,v,pan)=>{const p=BEAT[id],a=Array.isArray(p[0])?p[b2]:p;if(a[k])this.hit(K[id],t,a[k]*v,pan)};
    const tune=(i,v)=>{for(const[s,d,a]of TUNE[i])if(s===k)this.hit(this.note('s',d),t,a*v,-.25)},reply=(i,v)=>{for(const[s,d]of REPLY[i])if(s===k)this.hit(this.note('t',d),t,v,.35)},bass=(i,v)=>{if(k===0||k===6)this.hit(this.note('s',BASS[i]-(k?0:5)+(k?2:5)),t,v,0)};
    if(mode==='intro'){bass(bar%8,.5);tune(bar%8,.62);if(k===0)this.hit(K.big,t,.75);if(bar>=2){D('bells',.22,.3);if(k===6||k===8)this.hit(K.big,t,.45)}if(bar>=3)D('inyahura',.4,-.2);return}
    // the red lights: only the drums, closer and closer together
    if(mode==='wait'){if(k%3===0)this.hit(K.big,t,.8);if(bar>0||k>5)this.hit(K.ishakwe,t,.12+.03*(n%24)/2,.2);return}
    // the race goes round in 32 bars: drums, the tune, drums and thumb piano, everything together
    const part=mode==='podium'?3:mode==='last'?(bar%16<8?3:1):Math.floor(bar/8)%4,i=bar%8,loud=part===3?1:.88;
    D('big',.95*loud,0);D('inyahura',.55*loud,-.3);D('ishakwe',.36*loud,.25);D('bells',(part?.2:.13),.45);if(part===3||mode==='podium')D('claps',.4,-.45);
    if(k===0&&i===0)this.hit(K.big,t,1);if(i===7&&k>5)this.hit(K.ishakwe,t,.2+.05*(k-6),.25); // a roll into the next part
    if(part===1||part===3){tune(i,.6);bass(i,.42)}if(part===2){reply(i,.34);bass(i,.34)}if(part===3)reply(i,.27)}
  // call it for every picture. mode: null = quiet, intro, wait, race, last (the end of the race), podium
  play(mode,level=1){const t=this.c.currentTime;if(mode!==this.mode){const change=!(this.mode==='race'&&mode==='last');if(mode&&change){this.n=0;this.at=t+.06}this.mode=mode;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(mode?level:0,t,mode?.05:.35);this.level=level}else if(mode&&Math.abs(level-this.level)>.02){this.level=level;this.g.gain.setTargetAtTime(level,t,.4)}
    if(!mode)return;if(this.at<t-.2){const m=Math.ceil((t-this.at)/STEP);this.n+=m;this.at+=m*STEP}
    while(this.at<t+.22){this.step(this.n++,this.at,mode);this.at+=STEP}}
}
export {STEP};
