// The music of the grand finals: Rwandan drums and a heavy tune of our own, all made in code. Nobody's song and nobody's recording.
// Drums: the big igihumurizo, the middle inyahura and the small, sharp ishakwe that leads, with amayugi (the bells that dancers wear
// on their legs) and clapping hands. The tune is a growling bass and deep horns, after the amakondera, the horns of the old royal court.
const RATE=24000,STEP=60/118/3; // twelve steps in a bar
const NOTE=d=>73.42*2**(([0,3,5,7,10][(d%5+5)%5]+12*Math.floor(d/5))/12); // five notes to the octave, dark ones, from a low D
// the bass: a note for each step, a dot = the last note rings on, a dash = silence
const LOW={c:-1,D:0,F:1,G:2,A:3,C:4,d:5};
const RIFF=['D-DF.DG.FD.c','D-DF.DA.GF.-','D-DF.DG.FD.c','c-cD.FG.AC.-','G-GA.GC.AG.F','D-DF.DG.FD.c','F-FG.FA.GF.c','A-AA-AC-CCAC'].map(r=>[...r].map((n,i)=>{if(!(n in LOW))return null;let l=1;while(r[i+l]==='.')l++;return[LOW[n],l]}));
// the horns: [step, note, how many steps long] for each bar. A call of four bars, then its answer, higher
const HORN=[[[0,5,5],[6,6,3],[9,7,3]],[[0,8,8],[9,7,3]],[[0,6,5],[6,7,3],[9,6,3]],[[0,7,8],[9,6,3]],[[0,5,5],[6,7,3],[9,8,3]],[[0,9,8],[9,8,3]],[[0,8,3],[3,9,3],[6,8,3],[9,7,3]],[[0,8,8],[9,9,3]]];
// drums: strength at each of the twelve steps
const S=s=>[...s].map(c=>c==='.'?0:+c/9);
const BEAT={ishakwe:[S('9.57.57.57.5'),S('9.57.59.5757')],inyahura:[S('..8..6..8.6.'),S('..8..68.8.68')],big:[S('9.....7.6...'),S('9..5..7.6..7')],bells:S('6.36.36.36.3'),claps:S('...8.....8..')};
// the drums alone answer each other: the big ones call, the small ones reply
const SOLO={big:[S('9..9..9.99..'),S('9.....9.....')],inyahura:[S('9..9..9.99..'),S('..99.9.99.99')],ishakwe:[S('......5.55..'),S('9.9999.99999')]};
const make=(c,secs,f)=>{const n=Math.round(secs*RATE),b=c.createBuffer(1,n,RATE),d=b.getChannelData(0);let s=77;const r=()=>(s=s*16807%2147483647)/1073741824-1;f(d,n,r);let m=0;for(let i=0;i<n;i++)m=Math.max(m,Math.abs(d[i]));for(let i=0;i<n;i++)d[i]*=.9/m*Math.min(1,(n-i)/400);return b};
// a skin over a wooden body. The deep tone is for good speakers; the skin (skin = its pitch) and the crack of the stick
// lie where the small speakers of laptops and phones can play them, so that everybody hears the drums
const drum=(c,f,long,skin,crack)=>make(c,long*4,(d,n,r)=>{const M=[[1,1,1],[1.59,.5,1.7],[2.14,.3,2.4]],K=[[1,1],[1.51,.7],[2.27,.45],[3.1,.25]],p=M.map(()=>0),q=K.map(()=>0);let l=0,h=0;for(let i=0;i<n;i++){const t=i/RATE,bend=1+.45*Math.exp(-t*34);let v=0,w=0;M.forEach(([m,a,k],j)=>{p[j]+=6.28318*f*m*bend/RATE;v+=Math.sin(p[j])*a*Math.exp(-t*k/long)});K.forEach(([m,a],j)=>{q[j]+=6.28318*skin*m*(1+.25*Math.exp(-t*60))/RATE;w+=Math.sin(q[j])*a*Math.exp(-t*(2.2+j)/long)});const x=r();l+=(x-l)*.6;h+=(l-h)*.12;d[i]=Math.tanh(v*1.1)*.62+Math.tanh(w*1.3)*.75+(l-h)*crack*Math.exp(-t*70)}});
// a saw tooth without the hiss of a hard edge
const saw=(p,s)=>{let v=2*p-1;if(p<s){const t=p/s;v-=t+t-t*t-1}else if(p>1-s){const t=(p-1)/s;v-=t*t+t+t+1}return v};
// some saws a hair apart, a filter that opens and closes, and a hard push that makes them growl
const voice=(c,f,secs,o)=>make(c,secs,(d,n)=>{const P=o.det.map((x,j)=>[j*.37%1,f*x/RATE]);let a=0,b=0,z=0;for(let i=0;i<n;i++){const t=i/RATE,vib=1+(o.vib||0)*Math.min(1,t*2)*Math.sin(33*t);let v=0;for(const q of P){q[0]=(q[0]+q[1]*vib)%1;v+=saw(q[0],q[1])}v=v/P.length+(o.sub||0)*Math.sin(6.28318*f*t);const k=1-Math.exp(-6.28318*(o.lo+(o.hi-o.lo)*(1-Math.exp(-t*o.up))*Math.exp(-t*o.down))/RATE);a+=(v-a)*k;b+=(a-b)*k;const y=Math.tanh(b*o.push);z+=(y-z)*.004;d[i]=(y-z)*Math.min(1,t*o.att)}});
const bassNote=(c,f)=>voice(c,f,1,{det:[1,1.006,.5],sub:.5,lo:420,hi:2600,up:400,down:5,push:3.2,att:300});
const hornNote=(c,f)=>voice(c,f,2.2,{det:[1,1.005,.995,.5],vib:.004,lo:500,hi:2300,up:14,down:.7,push:2.4,att:28});
const bells=c=>make(c,.22,(d,n,r)=>{const F=[3150,4230,5480,6870];for(let i=0;i<n;i++){const t=i/RATE;let v=0;for(const f of F)v+=Math.sin(6.28318*f*t+f)*(1+.6*Math.sin(t*310));d[i]=(v*.3+r()*.35)*Math.exp(-t*24)*Math.min(1,t*300)}});
const claps=c=>make(c,.2,(d,n,r)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/RATE,x=r();a+=(x-a)*.5;b+=(a-b)*.13;let e=0;for(const o of[0,.011,.019,.031])if(t>=o)e+=Math.exp(-(t-o)*70);d[i]=(a-b)*e}});
export class Music{
  constructor(c,out){this.c=c;const g=this.g=c.createGain();g.gain.value=0;const room=c.createDelay(.3),back=c.createGain(),tone=c.createBiquadFilter();room.delayTime.value=.13;back.gain.value=.26;tone.type='lowpass';tone.frequency.value=2400;
    // a short echo, as from houses across the street
    g.connect(out);this.wet=c.createGain();this.wet.gain.value=.3;this.wet.connect(room);room.connect(tone).connect(back).connect(room);tone.connect(g);
    // the tune has its own way out, so that it can step aside for a moment at each big drum
    this.low=c.createGain();this.low.connect(g);this.low.connect(this.wet);
    this.K={big:drum(c,62,.26,178,1.5),inyahura:drum(c,118,.15,325,1.6),ishakwe:drum(c,250,.07,610,2.2),bells:bells(c),claps:claps(c)};this.N={};this.mode=null;this.n=0;this.at=0;this.bar0=0;
    this.todo=[...new Set([...RIFF.flat().filter(Boolean).map(x=>'b'+x[0]),...HORN.flat().map(x=>'h'+x[1]),...HORN.flat().map(x=>'h'+(x[1]-5))])]}
  note(k){return this.N[k]=this.N[k]||(k[0]==='b'?bassNote:hornNote)(this.c,NOTE(+k.slice(1)))}
  // a note that is held for some seconds and then let go
  hold(k,t,secs,v,pan=0){const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=this.note(k);g.gain.setValueAtTime(v,t);g.gain.setValueAtTime(v,t+secs*.86);g.gain.linearRampToValueAtTime(0,t+secs+.05);let o=s.connect(g);if(pan&&c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;o=o.connect(p)}o.connect(this.low);s.start(t);s.stop(t+secs+.08)}
  hit(b,t,v,pan=0){const c=this.c,s=c.createBufferSource(),g=c.createGain();s.buffer=b;s.playbackRate.value=1+(Math.random()-.5)*.012;g.gain.value=v*(.92+Math.random()*.16);let o=s.connect(g);if(c.createStereoPanner){const p=c.createStereoPanner();p.pan.value=pan;o=o.connect(p)}o.connect(this.g);o.connect(this.wet);s.start(Math.max(0,t+Math.random()*.006))}
  // one of the twelve steps of a bar
  step(n,t,mode){const k=n%12,bar=Math.floor(n/12),K=this.K,b2=bar%4===3?1:0,i=bar%8,D=(id,v,pan,B=BEAT,w=b2)=>{const p=B[id],a=Array.isArray(p[0])?p[w]:p;if(a[k]){this.hit(K[id],t,a[k]*v,pan);if(id==='big'){const G=this.low.gain;G.setValueAtTime(.45,t);G.linearRampToValueAtTime(1,t+.17)}}};
    const riff=v=>{const x=RIFF[i][k];if(x)this.hold('b'+x[0],t,x[1]*STEP*.92,v)},horns=v=>{for(const[s,d,l]of HORN[i])if(s===k){this.hold('h'+d,t,l*STEP,v,-.2);this.hold('h'+(d-5),t,l*STEP,v*.8,.2)}};
    // the flight over the city: slow big drums and the horns, then the bass comes in
    if(mode==='intro'){horns(.3);if(k===0||k===6)this.hit(K.big,t,k?.7:1);if(bar>=2){riff(.32);D('inyahura',.7,-.2);D('bells',.18,.3)}if(bar>=4)D('ishakwe',.45,.25);return}
    // the red lights: only the drums, closer and closer together
    if(mode==='wait'){if(k%3===0)this.hit(K.big,t,1);if(bar>0||k>5)this.hit(K.ishakwe,t,.2+.05*(n%24)/2,.2);return}
    // the race goes round in 32 bars: drums and bass, with the horns, the drums alone, everything together
    const part=mode==='podium'?3:mode==='last'?(bar%16<8?3:1):Math.floor(bar/8)%4;
    if(part===2&&i<4){const w=i%2;for(const id of['big','inyahura','ishakwe'])D(id,id==='ishakwe'?.75:1,id==='big'?0:id==='ishakwe'?.25:-.3,SOLO,w);D('claps',.4,-.45);return}
    D('big',1.2,0);D('inyahura',1,-.3);D('ishakwe',.65,.25);D('bells',.16,.45);if(part===3)D('claps',.45,-.45);
    if(k===0&&i===0)this.hit(K.big,t,1);if(i===7&&k>5)this.hit(K.ishakwe,t,.35+.07*(k-6),.25); // a roll into the next part
    riff(.27);if(part===1||part===3)horns(part===3?.23:.2)}
  // call it for every picture. mode: null = quiet, intro, wait, race, last (the end of the race), podium
  play(mode,level=1){if(mode&&this.todo.length)this.note(this.todo.pop()); // one note is prepared for each picture, so that nothing stops
    const t=this.c.currentTime;if(mode!==this.mode){const change=!(this.mode==='race'&&mode==='last');if(mode&&change){this.n=0;this.at=t+.06}this.mode=mode;this.g.gain.cancelScheduledValues(t);this.g.gain.setTargetAtTime(mode?level:0,t,mode?.05:.35);this.level=level}else if(mode&&Math.abs(level-this.level)>.02){this.level=level;this.g.gain.setTargetAtTime(level,t,.4)}
    if(!mode)return;if(this.at<t-.2){const m=Math.ceil((t-this.at)/STEP);this.n+=m;this.at+=m*STEP}
    while(this.at<t+.22){this.step(this.n++,this.at,mode);this.at+=STEP}}
}
export {STEP};
