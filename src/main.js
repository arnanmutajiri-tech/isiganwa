import * as T from '../vendor/three.js';
import {Route,clamp,lerp,smooth} from './route.js';
import {Car,SPEC} from './physics.js';
import {World,Geo} from './world.js';
import {Circuit,BUGESERA} from './circuit.js';
import {Streets,NightCity} from './kigali-final.js';
import {Track} from './track.js';
import {buildCar,ready,readyRacer,spin as spinning} from './car-model.js';
import {CARS,KINDS,kindOf,paints} from './garage.js';
import {relief,U,Mirror,Shade,street,burn,setRelief} from './look.js';
import {setDetail,finish as detailed,D} from './detail.js';
import {L as LAKE} from './water.js';
import {Sound} from './audio.js';
import {Input} from './input.js';
import {Hud,fmt} from './hud.js';
import {Race} from './race.js';
import {FinalRace,TEAMS,MYTEAM,cornering,PACE} from './final-race.js';
import {RACER,FAST,PAINTS} from './formula.js';
import {Intro,Podium,Replay} from './show.js';
import {open as isOpen,why,unlock,isMaker} from './final.js';
import {openStreets,Path} from './open-streets.js';
import {OpenRace} from './open-race.js';
import {finishArch} from './open-draw.js';
import {Dots,GIVES,PARTS,STEPS,PRICE,prize} from './nitro.js';
import {KEYS,Pad,Half} from './duo.js';
import {Lesson,Tips} from './coach.js';
import {Drive,Ghost} from './ghost.js';
import {Tour,STAGES,MEDALS,medals,award,endWith} from './tour.js';
import {offline} from './offline.js';
import {Remote} from './remote.js';
import {Net,newCode,online,top,post} from './net.js';
const $=s=>document.querySelector(s),base=new URL('../',import.meta.url).href,V=(...a)=>new T.Vector3(...a);
const mem={get(k,d){try{const v=localStorage.getItem('isiganwa.'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('isiganwa.'+k,JSON.stringify(v))}catch{}}};
// the Kigali final became one big lap: times of the short one don't count any more
if(mem.get('kigaliLap',0)!==8.8){try{Object.keys(localStorage).filter(k=>/^isiganwa\.(best|drive)\.kigali\./.test(k)).forEach(k=>localStorage.removeItem(k))}catch{}mem.set('kigaliLap',8.8)}

const PICS=['L3','L5','L6','L7','L8']; // pictures of the finish buildings
// off: kept for later, not on the menu
export const TRIPS=[
  // the levels, from the easiest road to the hardest: how many tight bends, how narrow, how steep, how long
  {id:'remera',file:'zaria-loop',a:'Zaria Court',b:'Amahoro Stadium loop',km:3.9,loop:1,look:'remera',group:'Easy',open:['Remera',29]},
  {id:'zone',file:'zone-loop',a:'Economic Zone',b:'Factory loop',km:2.9,loop:1,look:'industry',group:'Easy',off:1}, // hidden until it has been filmed (January 2027): take off:1 away to bring it back
  {id:'nyarutarama',file:'nyarutarama-loop',a:'Nyarutarama',b:'Golf course loop',km:4.3,loop:1,look:'hills',group:'Easy'},
  {id:'kimironko',file:'kimironko-loop',a:'Kimironko',b:'Market loop',km:4.5,loop:1,look:'street',group:'Medium'},
  {id:'city',file:'city-loop',a:'City centre',b:'City Hall loop',km:3.4,loop:1,look:'downtown',group:'Medium'},
  {id:'rugunga',file:'rugunga-loop',a:'Murugunga',b:'Valley loop',km:3.6,loop:1,look:'valley',group:'Medium'},
  {id:'kimihurura',file:'kimihurura-loop',a:'Kimihurura',b:'Restaurant street loop',km:5.7,loop:1,look:'leafy',group:'Medium',open:['Kimihurura',16]},
  {id:'rwandex',file:'rwandex-loop',a:'Rwandex',b:'Gikondo flower loop',km:3.9,loop:1,look:'gikondo',group:'Medium'},
  {id:'kicukiro',file:'kicukiro-loop',a:'Kicukiro',b:'Bridge loop',km:3.2,loop:1,look:'gikondo',group:'Medium'},
  {id:'kacyiru',file:'kacyiru-loop',a:'Kacyiru',b:'Palm avenue loop',km:2.7,loop:1,look:'convention',group:'Medium'},
  {id:'musanze',file:'musanze-loop',a:'Musanze',b:'loop',km:2.8,loop:1,look:'highland',group:'Medium',open:['Musanze',18]},
  {id:'convention',file:'kcc-loop',a:'Convention Centre',b:'Kigali Heights loop',km:2.1,loop:1,look:'convention',group:'Hard'},
  {id:'pele',file:'pele-loop',a:'Nyamirambo',b:'Pelé Stadium loop',km:2.3,loop:1,look:'nyamirambo',group:'Hard',open:['Nyamirambo',17]},
  {id:'biryogo',file:'nyamirambo-main',a:'Nyamirambo',b:'Main street loop',km:1.8,loop:1,look:'nyamirambo',group:'Hard',open:['Biryogo',10]},
  {id:'gisenyi',file:'gisenyi-loop',a:'Gisenyi',b:'Lake Kivu beach loop',km:2.9,loop:1,look:'lakeside',group:'Hard',open:['Gisenyi',19]},
  {id:'kivu',file:'kivu-loop',a:'Lake Kivu',b:'Lake road loop',km:9.2,loop:1,look:'cornice',group:'Hard'},
  {id:'final',file:'final-loop',a:'Airport road',b:'Zaria Court and back',at:['Zaria Court','Airport and back'],km:7.3,loop:1,once:1,look:'remera',group:'Hard'},
  // the two finals: racing cars, only nitro. They open one after the other (see src/final.js)
  {id:'kigali',file:'kigali-final',a:'Kigali',b:'Night race',say:'One big lap. One silver cup.',long:'One big lap through the night: the Convention Centre, Kimihurura, Kisimenti, Zaria Court, Amahoro and BK Arena. The first three open Bugesera.',km:8.8,loop:1,once:1,laps:1,final:1,sky:'night',look:'convention',pole:207,group:'Finals',view:{sky:[[850,-310,102],[735,-10,74]],aim:[600,-150,14]}},
  {id:'bugesera',circuit:BUGESERA,a:'Bugesera',b:'Racing circuit',say:'Three laps. One gold cup.',long:'Three laps of our own circuit at sunset. No attacks, only nitro. Come first and the gold cup is yours.',km:5.3,pole:123.5,loop:1,once:1,laps:3,final:2,sky:'golden',look:'circuit',group:'Finals'},
  {id:'zaria',file:'zaria-airport',a:'Zaria Court',b:'Kigali Airport',km:2.9,look:'avenue',off:1},
  {id:'ulk',file:'nyarutarama-ulk',a:'Nyarutarama',b:'ULK, Gisozi',km:9,look:'garden',off:1},
  {id:'nyamirambo',file:'nyamirambo',a:'Nyamirambo',b:'One full lap',km:4.8,loop:1,look:'street',off:1},
  {id:'musanze-gisenyi',file:'kigali-gisenyi',a:'Musanze',b:'Gisenyi',km:59.8,s:[1,2],off:1},
  {id:'kigali-musanze',file:'kigali-gisenyi',a:'Kigali',b:'Musanze',km:91.3,s:[0,1],off:1},
  {id:'kigali-gisenyi',file:'kigali-gisenyi',a:'Kigali',b:'Gisenyi',km:151.1,s:[0,2],off:1}];
const TIMES={ // light for each time of day
  sunrise:{sky:'sunrise',el:9,sun:0xffc48a,si:3.1,hemi:.42,fog:0xe7bf97,fd:.00020,exp:1.0,top:0x8fa6c4,lamps:.0},
  day:{sky:'day',el:50,sun:0xfff2df,si:3.9,hemi:.55,fog:0xb7cbdc,fd:.00012,exp:.92,top:0x2f6db5,lamps:0},
  sunset:{sky:'sunset',el:7,sun:0xffb07c,si:2.6,hemi:.8,fog:0xc98a78,fd:.00022,exp:1.05,top:0x51395c,lamps:.55},
  golden:{sky:'sunset',el:13,sun:0xffcb92,si:3.7,hemi:1.0,fog:0xd2a893,fd:.00011,exp:1.12,top:0x56659a,lamps:.35}, // the Bugesera final
  night:{sky:null,el:38,sun:0x9db8ff,si:.6,hemi:1.5,fog:0x0b111c,fd:.00030,exp:1.25,top:0x0a1122,lamps:1}};
// how the computer drivers behave. Your own car is the same in all three
export const SKILLS=[{name:'Beginner',k:.89,lo:.84,hi:1,save:.7},{name:'Intermediate',k:1,lo:.9,hi:1.07,save:.5},{name:'Hard',k:1.07,lo:.97,hi:1.12,save:.3}];
const LEVELS=TRIPS.filter(t=>!t.off),won=medals(mem),tour=new Tour(mem); // won: road id > level > 1 gold, 2 silver, 3 bronze
const goodLaps=t=>t.km>3.3?1:2; // keeps a race to a few minutes
const Q={low:{px:1,shadow:0,post:0,view:420,grid:12,trees:.45,aniso:2},medium:{px:1.25,shadow:1024,post:0,view:700,grid:16,trees:.75,aniso:4},high:{px:1.75,shadow:2560,far:62,post:1,view:1000,grid:24,trees:1,aniso:8},ultra:{px:0,shadow:4096,far:80,post:1,view:1400,grid:32,trees:1.35,aniso:16}};
// "4K" draws as many points as a 4K screen has, also on a smaller screen, where it makes every edge finer. For strong computers only
const fourK=()=>Math.min(3,Math.max(1,Math.sqrt(3840*2160/(innerWidth*innerHeight))));
const tv=!!window.tv,phone=!tv&&matchMedia('(pointer:coarse)').matches,weak=phone||tv; // weak: draws fewer points when the picture isn't smooth
const opt=Object.assign({trip:'remera',laps:1,skill:0,goal:1,swap:0,time:'day',rain:0,gears:'auto',quality:weak?'medium':'high',steer:'wheel',mode:'power',team:'',others:['','','','',''],paint:PAINTS[0],car:'umusambi',car2:'ingwe',name:''},mem.get('options',{}));if(!(weak?['clock','power','open','friends','tour']:['clock','power','open','friends','duo','tour']).includes(opt.mode))opt.mode='power';
if(phone&&!mem.get('sharp',0)){opt.quality='medium';mem.set('sharp',1)} // phones used to start on low
if(!PAINTS.includes(opt.paint))opt.paint=PAINTS[0];if(!Array.isArray(opt.others))opt.others=['','','','',''];if(opt.mode==='tour'){opt.trip=tour.road(opt.skill);opt.laps=0}
if(opt.mode==='open'&&!TRIPS.some(t=>t.id===opt.trip&&t.open))opt.trip='remera';
if(!TRIPS.some(t=>t.id===opt.trip&&!t.off)){opt.trip='remera';opt.swap=0}if(![1,2,3].includes(opt.laps))opt.laps=opt.mode==='tour'?goodLaps(TRIPS.find(t=>t.id===opt.trip)):1;if(!SKILLS[opt.skill])opt.skill=0;opt.car=kindOf(opt.car);opt.car2=kindOf(opt.car2);if(!TIMES[opt.time]||opt.time==='golden')opt.time='day';if(!Q[opt.quality])opt.quality='medium';if(phone&&opt.quality==='ultra')opt.quality='high';
if(tv){if(opt.quality!=='low')opt.quality=window.tvLight||!mem.get('tvlow',0)?'low':'medium';mem.set('tvlow',1);opt.gears='auto';document.body.classList.add('tv')} // Low at first, Medium at most, so that a television keeps up

let R,scene,cam,sun,hemi,dome,composer,fx,bloom,pm,tex={},route,world,car,model,rain,ghostT=0,state='load',view=mem.get('view',0),fov=62,shake=0,camP=V(),camL=V(),t0=0,time=0,count=0,lapS=0,done=false,wrong=0,mute=mem.get('mute',false),lights=null,orbit=0,back=0,envT=null,race=null,clock=0,cps=[],roster=null,room=null,guest=false,goMsg=null,sent=0,coach=null,lesson=false;
const snd=new Sound(),hud=new Hud(),cache={};
const inp=new Input((a,e)=>act(a,e)),net=new Net(m=>heard(m));
let dev=mem.get('device',null);if(!dev){dev=[...crypto.getRandomValues(new Uint8Array(16))].map(v=>(v%36).toString(36)).join('');mem.set('device',dev)}

function initGL(){
  R=new T.WebGLRenderer({canvas:$('#c'),antialias:!window.tvLight,powerPreference:'high-performance'});R.toneMapping=T.CustomToneMapping;/* film colours, in look.js */R.shadowMap.type=T.PCFShadowMap;R.info.autoReset=false;if(tv)R.debug.checkShaderErrors=false;
  // a computer without a real graphics card starts on Medium. Anyone can choose another setting, and that is kept
  if(!weak&&!mem.get('options',0)){const g=R.getContext(),x=g.getExtension('WEBGL_debug_renderer_info'),card=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';if(/SwiftShader|llvmpipe|Basic Render|Intel(?!.*\bArc\b)/i.test(card))opt.quality='medium'}
  scene=new T.Scene();cam=new T.PerspectiveCamera(62,1,.06,32000);sun=new T.DirectionalLight(0xffffff,3);sun.castShadow=true;scene.add(sun,sun.target);hemi=new T.HemisphereLight(0xcfe0ff,0x5a4a36,.5);scene.add(hemi);
  dome=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,depthTest:false,fog:false,uniforms:{map:{value:null},has:{value:0},az:{value:0},top:{value:new T.Color()},hor:{value:new T.Color()},night:{value:0},det:D.tDet,puff:{value:0},sd:{value:V(0,1,0)},sc:{value:new T.Color()},env:{value:0}},
    vertexShader:'varying vec3 d;void main(){d=normalize(position);vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 d;uniform sampler2D map;uniform sampler2D det;uniform float has,az,night,env,puff;uniform vec3 top,hor,sd,sc;float h(vec3 p){return fract(sin(dot(p,vec3(12.98,78.23,37.7)))*43758.5);}
void main(){vec3 n=normalize(d);float e=asin(clamp(n.y,-1.,1.)),a=(atan(n.x,-n.z)-az)/3.14159;a=mod(a+.5,2.);float back=smoothstep(1.,1.5,a)*smoothstep(2.,1.5,a);float u=a>1.?2.-a:a,v=clamp(e/.62,0.,1.);
vec3 g=mix(hor,top,pow(clamp(n.y,0.,1.),.55));vec3 c=g;if(has>.5){vec3 t=texture2D(map,vec2(clamp(u,.002,.998),.02+v*.96)+(texture2D(det,vec2(a*3.,e*3.)).ga-.5)*vec2(.0035,.007)).rgb;t*=1.+puff*smoothstep(.45,1.,min(t.r,max(t.g,t.b)));t=mix(t,g,back*.55);c=mix(t,g,smoothstep(.72,1.,v));c=mix(hor,c,smoothstep(-.01,.11,e));}
float s=max(dot(n,sd),0.);if(night>.5){vec3 q=floor(n*260.),w=fract(n*260.)-.5;float b=h(q+3.),st=step(.993,h(q))*smoothstep(.02,.3,n.y);c+=st*b*b*b*1.6*vec3(1.,.97,.9)*exp(-dot(w,w)*(60.-30.*b));c+=vec3(.75,.82,1.)*smoothstep(.99955,.9997,s)*2.;c+=vec3(.05,.07,.12)*pow(s,60.);c+=vec3(.16,.09,.04)*exp(-max(e,0.)*9.)*.35;}
else c+=sc*(pow(s,900.)*14.+pow(s,40.)*.16);if(n.y<0.)c=mix(hor,env>.5?hor*.30:hor,smoothstep(0.,-.12,n.y));gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}));dome.frustumCulled=false;dome.renderOrder=-10;scene.add(dome);scene.fog=new T.FogExp2(0xffffff,.0001);pm=new T.PMREMGenerator(R);
  // soft photo look: a little speed blur, darker corners, gentle contrast
  const rt=new T.WebGLRenderTarget(4,4,{type:T.HalfFloatType,samples:4});rt.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType);composer=new T.EffectComposer(R,rt);composer.addPass(new T.RenderPass(scene,cam));bloom=new T.UnrealBloomPass(new T.Vector2(256,256),.22,.5,1.0);composer.addPass(bloom);
  fx=new T.ShaderPass({uniforms:{tDiffuse:{value:null},k:{value:0},sw:{value:new T.Vector2()},c:{value:new T.Vector2(.5,.52)},sp:{value:new T.Vector2()},sk:{value:0},sc:{value:new T.Color()},tD:{value:null},tA:{value:null},aS:{value:new T.Vector2()},ao:{value:1},vw:{value:new T.Vector4()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform sampler2D tDiffuse;uniform float k,sk;uniform vec2 c,sp,sw;uniform vec3 sc;uniform sampler2D tD;uniform sampler2D tA;uniform vec2 aS;uniform float ao;uniform vec4 vw;float r(vec2 p){return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5);}
float zz(vec2 u){return vw.z*vw.w/(vw.w-texture2D(tD,u).x*(vw.w-vw.z));}
// the shade is worked out at half size, so take what lies at the same distance around this point
float shade(){float z=zz(v),s=0.,n=.0001;for(int i=0;i<4;i++){vec2 u=v+(vec2(float(i&1),float(i>>1))*2.-1.)*aS;float w=exp(-abs(zz(u)-z)/z*30.)+.001;s+=texture2D(tA,u).r*w;n+=w;}return s/n;}
void main(){vec2 d=v-c;float l=length(d*vec2(1.5,1.)),m=k*smoothstep(.22,.95,l);/* in a bend the street sweeps past sideways; the own car stays sharp */vec2 bl=d*m+sw*smoothstep(9.,18.,zz(v));vec3 a=vec3(0.);float j=r(gl_FragCoord.xy);for(int i=0;i<8;i++)a+=texture2D(tDiffuse,v-bl*((float(i)+j)/8.-(m>0.?0.:.5))).rgb;a/=8.;{vec2 p=1./vec2(textureSize(tDiffuse,0));vec3 w=(texture2D(tDiffuse,v+vec2(p.x,0.)).rgb+texture2D(tDiffuse,v-vec2(p.x,0.)).rgb+texture2D(tDiffuse,v+vec2(0.,p.y)).rgb+texture2D(tDiffuse,v-vec2(0.,p.y)).rgb)*.25;a=max(a+clamp(a-w,-.12,.12)*.45*(1.-smoothstep(0.,.012,length(bl))),0.);}if(ao>0.)a*=mix(1.,shade(),smoothstep(5.,1.2,max(a.r,a.g)));if(sk>0.){vec2 w=(sp-v)*.82;vec3 g=vec3(0.);for(int i=0;i<12;i++){float q=(float(i)+j)/12.;vec2 y=v+w*q;vec3 t=texture2D(tDiffuse,y).rgb*exp(-dot(sp-y,sp-y)*30.);g+=min(t,vec3(3.))*smoothstep(.9,2.6,min(t.r,t.g*1.25))*(1.-q*.6);}a+=g/12.*sk*sc*exp(-dot(sp-v,sp-v)*1.6);}a*=1.-.34*smoothstep(.45,1.15,l);float y=dot(a,vec3(.3,.6,.1));a=mix(vec3(y),a,1.1);gl_FragColor=vec4(a,1.);}`});shadeAO=new Shade();{const go=fx.render;fx.render=function(r,w,b,...z){const u=this.uniforms,t=Math.tan(cam.fov*Math.PI/360);u.tD.value=b.depthTexture;u.vw.value.set(t*cam.aspect,t,cam.near,cam.far);if(u.ao.value>0){u.tA.value=shadeAO.draw(r,b,u.vw.value);u.aS.value.set(1/shadeAO.rt.width,1/shadeAO.rt.height)}go.call(this,r,w,b,...z)}}composer.addPass(fx);composer.addPass(new T.OutputPass());
  // rain streaks
  const n=1400,p=new Float32Array(n*6),s=new Float32Array(n*2);for(let i=0;i<n;i++){const x=Math.random(),y=Math.random(),z=Math.random();p.set([x,y,z,x,y,z],i*6);s[2*i+1]=1}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(s,1));
  rain=new T.LineSegments(g,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{t:{value:0},o:{value:V()},vel:{value:V()},b:{value:.4}},vertexShader:'attribute float e;uniform float t;uniform vec3 o,vel;varying float a;void main(){vec3 B=vec3(26.,14.,26.);vec3 f=vec3(0.,-13.,0.);vec3 p=mod(position*B+f*t-o,B)-B*.5+o;p-=(f-vel)*e*.026;a=1.-e;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',fragmentShader:'varying float a;uniform float b;void main(){gl_FragColor=vec4(vec3(.8,.86,.95),b*a);}'}));rain.frustumCulled=false;rain.visible=false;scene.add(rain);
  mirror=new Mirror(R);spray=new Dots(560,false,.30);scene.add(spray.o);
  model=garage(0,opt.car);scene.add(model.group);size();addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,350))}
// ---- the cars. Each one is shaped the first time it is chosen, and kept
const cars={};function garage(who,kind,color=CARS[kind].color){const id=who+kind,m=cars[id]||(cars[id]=buildCar({kind,color,plate:who?'ISIGANWA':'ARNAN 01'}));m.paint.color.set(color);m.group.traverse(o=>{if(o.material)o.material.needsUpdate=true});return m}
// in the finals everybody drives the racing car; its colour and team name are the player's choice
const myTeam=()=>(opt.team||'').trim()||MYTEAM,teams=()=>TEAMS.map((t,i)=>(opt.others[i]||'').trim()||t);
function racingCar(){const m=cars.racer||(cars.racer=buildCar({kind:RACER,mine:1,color:opt.paint,team:myTeam()}));m.paint.color.set(opt.paint);if(m.team!==myTeam()){m.team=myTeam();m.name(m.team)}m.group.traverse(o=>{if(o.material)o.material.needsUpdate=true});return m}
function changeCar(){const F=!!trip().final;if(F||model.kind!==opt.car){const m=F?racingCar():garage(0,opt.car);if(m===model)return;scene.remove(model.group);scene.add(m.group);model=m}if(room)net.send({t:'car',k:opt.car})}
const shapeAll=(i=0)=>setTimeout(()=>{if(i>=KINDS.length){if(state==='menu'&&trip().final)readyRacer();return}if(state==='menu')ready(KINDS[i++]);shapeAll(i)},350);
// phones have very fine screens, so they get more pixels. `res` goes down by itself if the phone can't keep up
const res0=tv?window.tvLight?.5:.67:1;let res=res0,good=0;const PPX={low:1.25,medium:2,high:2},px=()=>tv?Math.min(devicePixelRatio||1,1920/innerWidth)*res:!phone&&opt.quality==='ultra'?fourK():Math.min(devicePixelRatio||1,phone?PPX[opt.quality]*res:Q[opt.quality].px);
function size(){const w=innerWidth,h=innerHeight;R.setPixelRatio(px());R.setSize(w,h,false);composer.setPixelRatio(px());composer.setSize(w,h);mirror.size(Math.round(w*px()),Math.round(h*px()));cam.aspect=w/h;cam.updateProjectionMatrix()}
async function loadTex(){const L=new T.TextureLoader(),one=(k,f,srgb=1,rep=1)=>new Promise(r=>L.load(base+'assets/'+f,t=>{if(srgb)t.colorSpace=T.SRGBColorSpace;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;tex[k]=t;hud.load();r()},undefined,()=>{tex[k]=null;hud.load();r()}));
  await Promise.all([one('road','road.jpg'),one('roadN','road-n.jpg',0),one('grass','grass.jpg'),one('fields','fields.jpg'),one('dirt','dirt.jpg'),one('paving','paving.jpg'),one('roof','roof.jpg'),one('brick','brick.jpg'),one('facades','facades.jpg',1,0),one('city','city.webp',1,0),one('cityM','city-m.webp',0,0),one('plants','plants.webp',1,0),one('sky-sunrise','sky-sunrise.jpg',1,0),one('sky-day','sky-day.jpg',1,0),one('sky-sunset','sky-sunset.jpg',1,0),one('sky-rain','sky-rain.jpg',1,0)])}
function setTime(){
  const k=TIMES[hour()],wet=wetNow()?1:0,night=hour()==='night',f=new T.Color(k.fog),top=new T.Color(k.top);let sky=k.sky;if(wet&&!night){sky='rain';f.lerp(new T.Color(0x9aa2a8),hour()==='day'?1:.65);top.lerp(new T.Color(0x59636c),.9)}
  const sunAz={sunrise:.38,sunset:.42,day:.9,golden:.5,night:.7}[hour()];const az=sunAz-(sky==='sunrise'?.12*Math.PI:sky==='sunset'?.13*Math.PI:0),el=k.el*Math.PI/180;const dir=V(Math.sin(sunAz)*Math.cos(el),Math.sin(el),-Math.cos(sunAz)*Math.cos(el));sun.userData.dir=dir;
  const u=dome.material.uniforms;u.map.value=sky?tex['sky-'+sky]:null;u.has.value=u.map.value?1:0;u.az.value=az;u.top.value.copy(top);u.hor.value.copy(f);u.night.value=night?1:0;u.sd.value.copy(dir);u.sc.value.set(k.sun);if(wet)u.sc.value.setScalar(0);
  sun.color.set(k.sun);sun.intensity=k.si*(wet?night?.7:.22:1);hemi.intensity=k.hemi*(wet?1.5:trip().final&&night?1.7:1);hemi.color.copy(top).lerp(new T.Color(0xffffff),.45);hemi.groundColor.set(night?0x0a0a0c:0x57462f);scene.fog.color.copy(f);scene.fog.density=k.fd*(wet?3.2:1);R.toneMappingExposure=k.exp;
  u.puff.value=night||wet?0:hour()==='day'?.7:.5;u.env.value=1;const s=new T.Scene(),d=dome.clone();s.add(d);const tm=R.toneMapping;R.toneMapping=T.NoToneMapping;if(envT)envT.dispose();envT=pm.fromScene(s,0,.1,10);R.toneMapping=tm;u.env.value=0;scene.environment=envT.texture;scene.environmentIntensity=night?1.0:wet?.9:.8;
  const lamps=wet&&!night?Math.max(k.lamps,.35):k.lamps;world&&world.setNight(lamps,wet);rain.visible=!!wet;rain.material.uniforms.b.value=night?.16:.34;car&&(car.wet=wet);bloom.strength=night?trip().final?.22:.5:.24;U.uLa.value=lamps*(night?trip().final?.45:1:.45);{const w=night?.05:hour()==='day'?wet?.42:.55:.32;U.uWall.value.setRGB(w,w*.88,w*.74).lerp(f,.15)}U.uMir.value=0;mirror.off=false;fx.uniforms.sc.value.set(k.sun);lights=lamps>0||wet}
function setQuality(){const q=Q[opt.quality];{const n=opt.quality==='low'?0:opt.quality==='medium'?1:2;setRelief(n);setDetail(n)}if(mirror){mirror.off=false;U.uMir.value=0}R.shadowMap.enabled=!!q.shadow;sun.castShadow=!!q.shadow;if(q.shadow){sun.shadow.mapSize.set(q.shadow,q.shadow);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}const c=sun.shadow.camera;const h=q.far||48;c.left=c.bottom=-h;c.right=c.top=h;c.near=1;c.far=420;c.updateProjectionMatrix();sun.shadow.bias=-.00025;sun.shadow.normalBias=.06}
  for(const k in tex)if(tex[k]){tex[k].anisotropy=q.aniso}scene.traverse(o=>{if(o.material)o.material.needsUpdate=true});size()}
const trip=()=>TRIPS.find(t=>t.id===opt.trip);
// the finals choose their own hour, and it is dry there
const hour=()=>trip().sky||opt.time,wetNow=()=>trip().sky?0:opt.rain;
export const names=()=>{const t=trip();if(openOn())return[t.a,aim()?aim().name:'Open streets'];return opt.swap&&!t.loop?[t.b,t.a]:[t.a,t.b]};
// loops keep their times apart for 1, 2 and 3 laps
const laps=()=>trip().laps?opt.mode==='clock'?1:trip().laps:(trip().loop&&!trip().once?opt.laps:1),kind=()=>trip().loop?trip().laps&&opt.mode==='clock'?'l1':trip().once||opt.laps===3?'0':'l'+opt.laps:opt.swap?'1':'0';
const bestKey=()=>`best.${opt.trip}.${kind()}`;
// roads that were not real yet also need the pictures of their finish buildings
async function oldPics(){if(tex.L3!==undefined)return;const L=new T.TextureLoader();await Promise.all(PICS.map(k=>L.loadAsync(`${base}assets/${k}.webp`).then(t=>{t.colorSpace=T.SRGBColorSpace;tex[k]=t},()=>{tex[k]=null})))}
// a road that can't be fetched: go back to the one before, or start on any road that is saved here
async function noRoad(){if(world&&shown){Object.assign(opt,shown);mem.set('options',opt);hud.sync();toMenu();hud.toast(navigator.onLine?'That road didn’t load. Please try again':'That road isn’t saved on this device yet. Open it once with internet and it will be');return}
  for(const t of LEVELS)if(t.id!==opt.trip&&await offline.has(`data/${t.file}.json`)){opt.trip=t.id;opt.swap=0;hud.sync();return loadTrip()}hud.fail()}
let shown=null;
// open streets: the roads whose whole neighbourhood can be driven, and the place where a race through it ends (none = drive freely)
const openOn=()=>opt.mode==='open'&&!!trip().open,aim=()=>route&&route.net&&opt.goal?route.net.aims[opt.goal-1]:null;
// houses hide what is far away in the streets, so less of it is drawn
const near=q=>({...q,view:Math.min(q.view,{420:340,700:460,1000:640,1400:850}[q.view]||q.view)}),grade=()=>route&&route.net?near(Q[opt.quality]):Q[opt.quality];
async function loadTrip(){
  const t=trip(),job=loadTrip.n=(loadTrip.n||0)+1;state='load';document.body.dataset.state='load';hud.loading(names());
  if(t.circuit){await new Promise(r=>setTimeout(r,30));endRace();if(world){world.dispose();world=null;arch=null}route=cache[t.id]=cache[t.id]||new Circuit(t.circuit);route.laps=laps();world=new Track(scene,route,tex,Q[opt.quality],{names:names()});return ready2(t)}
  try{cache[t.file]=cache[t.file]||await hud.fetch(`${base}data/${t.file}.json`)}catch(e){if(job===loadTrip.n)await noRoad();return}if(job!==loadTrip.n)return;
  const d=cache[t.file];if(d.real&&!d.tex){const L=new T.TextureLoader(),one=(f,c)=>L.loadAsync(`${base}data/${t.file}-${f}.webp`).then(x=>{if(c)x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x});try{d.tex=await Promise.all([one('ground',0),one('sky',1),...['kigali-street','clay-tiles',t.look==='remera'?'paving-zigzag':t.look==='nyamirambo'?'paving-hex':'paving-clay'].map(f=>L.loadAsync(`${base}assets/${f}.webp`).then(x=>{x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;if(f!=='kigali-street')x.wrapS=x.wrapT=T.RepeatWrapping;return x}))])}catch{if(job===loadTrip.n)await noRoad();return}if(job!==loadTrip.n)return}if(!d.real)await oldPics();if(d.tex)[tex.ground,tex.sat,tex.street,tex.tiles,tex.clay]=d.tex;let a=0,b=d.n-1;if(t.s){a=d.stops[t.s[0]][1];b=d.stops[t.s[1]][1]}if(opt.swap&&!t.loop)[a,b]=[b,a];
  const open=openOn();let streets=null;if(open){try{streets=cache[t.file+'-streets']=cache[t.file+'-streets']||await hud.fetch(`${base}data/${t.file}-streets.json`)}catch{if(job===loadTrip.n)await noRoad();return}if(job!==loadTrip.n)return}
  await new Promise(r=>setTimeout(r,30));endRace();if(world){world.dispose();world=null;arch=null}route=new(t.final?Streets:Route)(d,a,b);if(open){openStreets(route,streets);opt.goal=Math.min(opt.goal,route.net.aims.length)}route.laps=laps();world=new(t.final?NightCity:World)(scene,route,tex,open?near(Q[opt.quality]):Q[opt.quality],{names:open?[t.a,t.b]:t.at||names(),look:t.look||'country'});await ready2(t,open,job)}
// the road is there: put the car on it, draw what stands near, and show the menu
async function ready2(t,open=false,job=loadTrip.n){car=new Car(route,t.final?FAST:SPEC);inp.quick=!!car.S.quick;changeCar();car.auto=opt.gears==='auto';setTime();hud.route(route,names());shown={trip:opt.trip,swap:opt.swap,laps:opt.laps,open,mode:opt.mode};
  const i=route.startI;let left=1,total=0,h=0;while(left>0){left=world.update(route.x[i],route.z[i],i,6);total=Math.max(total,left);hud.build(1-left/Math.max(1,total));if(++h%2===0)await new Promise(r=>setTimeout(r,0));if(job!==loadTrip.n)return}
  if(tv){await prepare();if(job!==loadTrip.n)return}toMenu();if(room)net.send({t:'ready',v:1})}
// a television's small chip needs seconds to get all materials ready, and its browser closes a page that is silent for that long.
// So there they are made one at a time, with a pause after each
let held=false;const made=new WeakMap();async function prepare(...roots){let lamps='';scene.traverseVisible(o=>{if(o.isLight)lamps+=o.type[0]+(o.castShadow?1:0)});for(const root of roots.length?roots:[scene]){const L=[];root.traverse(o=>{if(o.material)L.push(o)});for(const o of L)for(const q of[].concat(o.material)){const all=[...Object.values(q),...Object.values(q.uniforms||{}).map(u=>u&&u.value)];for(const x of all)if(x&&x.isTexture&&!x.isRenderTargetTexture&&x.image&&!made.has(x)){made.set(x,1);R.initTexture(x);await new Promise(r=>setTimeout(r,0))}}for(const o of L){const m=o.material,ms=Array.isArray(m)?m:[m],k=`${lamps}${!!o.isInstancedMesh}${!!(o.instanceColor)}${o.receiveShadow}${R.shadowMap.enabled}`;if(ms.every(q=>made.get(q)===k))continue;ms.forEach(q=>made.set(q,k));const kids=o.children;o.children=[];const wait=R.compileAsync(o,cam,scene);o.children=kids;await Promise.race([wait,new Promise(r=>setTimeout(r,1500))]);for(const p of R.info.programs)if(!made.has(p)){made.set(p,1);p.getUniforms();await new Promise(r=>setTimeout(r,0))}await new Promise(r=>setTimeout(r,0))}}}
async function slowly(){held=true;hud.msg('Ready?');try{await prepare();await prepare(extras())}catch(e){console.error(e)}held=false;if(state==='count'){hud.msg('');if(race)warm()}}
// ---- the grand finals
let show=null,cool=null,stand=null,replay=null;
function endShow(){replay=null;$('#title').classList.remove('re');if(show){show.dispose();show=null}if(stand){stand.dispose();stand=null}cool=null;snd.crowd=0;$('#title').classList.remove('on');document.body.classList.remove('final');if(trip().final&&world&&route){scene.fog.density=TIMES[hour()].fd;evening(-1)}}
// the light goes down a little with every lap, and the lamps come on
function evening(lap){const k=TIMES[hour()],d=k.lamps>0&&hour()!=='night'?clamp(lap/Math.max(1,route.laps-1),0,1):0;if(hour()==='night')return;sun.intensity=k.si*(1-.55*d);hemi.intensity=k.hemi*(1-.30*d);const n=k.lamps+(1-k.lamps)*d;world.setNight(n,0);U.uLa.value=n*(.45+.4*d);scene.environmentIntensity=.8-.3*d}
const seen={};
function finalRace(friends){const p=friends?goMsg.players:null,t=trip();route.laps=t.laps;document.body.classList.add('final');
  race=new FinalRace({scene,route,car,ai:SKILLS[friends?1:opt.skill],pace:[.87,.95,1.01][friends?1:opt.skill],color:opt.paint,team:myTeam(),teams:teams(),slot:slot(t),seed:1,friends:p&&p.filter(q=>q.id!==room.you),myId:p?room.you:'me',myName:p?p.find(q=>q.id===room.you).name:'You',send:p?m=>net.send(m):null,on:raceNews});race.final=1;replay=friends||calm.matches?null:new Replay(race,()=>model.group);
  settle();goMsg=null;cps=[];clock=0;hud.race(race,phone);banners(-1);time=0;done=false;lapS=0;wrong=0;hud.start();hud.msg('');world.lights&&world.lights(0);world.screen&&world.screen(null);
  // the first time after the menu the show is played; after that the race starts at once
  if(!friends&&!seen[t.id]&&!calm.matches){seen[t.id]=1;show=new Intro({scene,route,race,plane:t.final===2,...(t.view||{})});state='show';document.body.dataset.state='show';show.title=0}else toLights();
  snap(1);warm()}
function toLights(){state='count';document.body.dataset.state='drive';count=5.1+Math.random()*1.1;redLights.n=redLights.t=0;snap(1)}
function redLights(dt){redLights.t+=dt;const n=Math.min(5,Math.floor(redLights.t/.9)+0);if(n!==redLights.n&&count>0){redLights.n=n;world.lights(n);snd.beep(440,.2)}count-=dt;if(count<=0){world.lights(0);hud.msg('Go!');snd.beep(880,.45);state='drive';document.body.dataset.go='';setTimeout(()=>hud.msg(''),900)}}
// where you start: your best single lap against the best laps of the other five
function slot(t=trip()){const b=mem.get(`best.${t.id}.l1`,null);if(b==null||!t.pole)return 5;return[0,1,2,3,4].filter(i=>t.pole*(1+i*.012)/[.87,.95,1.01][opt.skill]<b).length}
function showtime(dt){const px=innerHeight*R.getPixelRatio()/2/Math.tan(cam.fov*Math.PI/360),T0=$('#title');
  if(show instanceof Intro){const t=show.t;if(show.title===0&&t>.5){show.title=1;T0.querySelector('small').textContent='The grand final';T0.querySelector('b').textContent=trip().a;T0.querySelector('span').textContent=trip().say;T0.classList.add('on')}if(show.title===1&&t>4){show.title=2;T0.classList.remove('on')}if(show.title===2&&t>4.6){show.title=3;snd.jets()}snd.crowd=t<4.4?.25:.8;scene.fog.density=TIMES[hour()].fd*(show.high?.45:1);
    if(!show.tick(dt,px)){show.dispose();show=null;scene.fog.density=TIMES[hour()].fd;toLights()}return}
  if(replay&&show===replay){if(replay.on)return;show=replay=null;T0.classList.remove('on','re')}
  if(cool!=null&&!stand){cool+=dt;snd.crowd=1;const in3=race.all.filter(c=>c.end!=null).length;if(cool>2.6&&(in3>=Math.min(3,race.all.length)||cool>9)){
      // your best pass, once more
      if(replay&&replay.ok){hud.msg('');replay.start();show=replay;const e=replay.eye;while(world.update(e.x,e.z,replay.best.i,20)>0);T0.querySelector('small').textContent='Replay';T0.querySelector('b').textContent=T0.querySelector('span').textContent='';T0.classList.add('on','re');return}
      // the others are on their way: their time is worked out from where they are
      if(!room)for(const c of race.all)if(c.end==null)c.end=clock+(race.goal()-c.s)*route.step/Math.max(c.v,50);
      hud.msg('');const o=race.order(),k=o.indexOf(race.me)+1,i=route.startI,f=world.podiumAt?world.podiumAt():{p:V(route.x[i],route.y[i],route.z[i]),face:V(-route.tx[i],0,-route.tz[i])};stand=show=new Podium({scene,...f,best:o.slice(0,3),gold:trip().final===2,place:trip().a,side:k>3});stand.k=k;for(const c of race.all)if(!c.me)c.m.group.visible=false;race.quiet=1}}
  if(stand){stand.tick(dt,px);snd.crowd=Math.max(.35,.95-stand.t*.03);
    if(!stand.told&&stand.t>(stand.k>3?3.2:6.5)){stand.told=1;document.body.dataset.state='done';hud.result(race,names(),room?guest?'guest':'host':null,room?null:level(stand.k));stand.shift=innerWidth>900?1.7:0}}}
let rec=null,ghost=null,arch=null;
function dropArch(){if(!arch)return;world.root.remove(arch);arch.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material.map&&o.material.emissiveMap){o.material.map.dispose();o.material.dispose()}}});arch=null}
function endRace(){rec=null;endShow();hud.behind(null);if(ghost){ghost.dispose();ghost=null}if(coach){coach.close();coach=null}document.body.classList.remove('lesson');if(race){race.dispose();race=null}if(duo){duo[1].model.group.visible=false;duo=null;document.body.classList.remove('duo');if(world)world.eyes.length=1;model.group.visible=true;size()}}
function park(){car.reset(route.startI-(route.loop?3:2),route.hw*.45);for(let i=0;i<240;i++)car.step(1/300,{gas:0,brake:0,steer:0,hand:0,hold:1});car.v.set(0,0,0)}
// drums and our own tune in the grand finals: calm in the opening, only drums at the red lights, everything on the podium
function band(){const on=trip().final&&race instanceof FinalRace&&document.body.classList.contains('final')&&!lesson,m=!on?null:show instanceof Intro?'intro':cool!=null||stand?'podium':state==='count'?'wait':state==='drive'?race.me.s-route.startI>(race.goal()-route.startI)*.86?'last':'race':null;snd.music(m,m==='last'?1:.9)}
function toMenu(){for(const k in seen)delete seen[k];lesson=false;if(weak)easier();if(route)route.laps=laps();if(room&&state!=='load'&&state!=='menu'){if(guest){hud.toast('Leaving the room');leaveRoom()}else net.send({t:'lobby'})}endRace();model.group.visible=true;hud.race(null);showTop();state='menu';document.body.dataset.state='menu';park();orbit=0;hud.menu(mem.get(bestKey(),null));snap();fresh()}
function steering(ask=1){const how=ok=>{inp.useTilt=ok;inp.arrows=opt.steer==='arrows';document.body.dataset.steer=ok?'tilt':opt.steer==='arrows'?'arrows':'wheel'};how(opt.steer==='tilt'&&inp.tilt!=null);
  if(ask&&inp.touch.on&&opt.steer==='tilt'&&inp.tilt==null)inp.askTilt().then(ok=>{if(opt.steer!=='tilt')return;how(ok);if(!ok)hud.toast('Tilt is not available here, so use the wheel')})}
// phones: use the whole screen, sideways, where the browser allows it
function whole(){if(tv){const e=document.documentElement;if(!document.fullscreenElement&&e.requestFullscreen)e.requestFullscreen().catch(()=>{});return}if(!phone)return;const d=parent.document,e=d.documentElement,side=()=>{try{parent.screen.orientation.lock('landscape').catch(()=>{})}catch{}};if(d.fullscreenElement||!e.requestFullscreen||matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches){side();return}e.requestFullscreen({navigationUI:'hide'}).then(side,()=>{})}
function drive(){snd.start();steering();if(weak)easier();const friends=room&&goMsg;if(opt.mode==='friends'&&!friends)return;endRace();if(opt.mode==='duo'){startDuo();return}document.body.classList.toggle('final',!!trip().final&&opt.mode!=='clock');if(route.net&&!aim()){park();dropArch()}else if(opt.mode==='clock'){route.laps=laps();park();rec=new Drive(car,opt.car);const g=mem.get(`drive.${opt.trip}.${kind()}`,null);if(g)ghost=new Ghost(scene,g)}else if(trip().final){finalRace(friends);return}else{const p=friends?goMsg.players:null;if(route.net){dropArch();const g=aim(),q=route.net.spot(g.s,0,g.f,{});arch=finishArch(world,Geo,route.net,{...q,hw:route.net.P[g.f-1].hw})}route.laps=lesson?40:laps();race=new(route.net?OpenRace:Race)({aim:aim(),scene,route,car,kind:opt.car,lesson,ai:SKILLS[friends?1:opt.skill],rivals:lesson?2:5,up:lesson||friends?{}:garageOf().up,seed:friends?goMsg.seed:1+Math.random()*9999|0,friends:p&&p.filter(q=>q.id!==room.you),myId:p?room.you:'me',myName:p?p.find(q=>q.id===room.you).name:'You',send:p?m=>net.send(m):null,on:raceNews});settle();const c={race,car,phone:inp.touch.on};if(lesson){document.body.classList.add('lesson');coach=new Lesson({...c,say:t=>hud.warn(t),done:taught});race.want=o=>coach.want(o);race.beside=o=>o===coach.front&&!!coach.step?.front}else if(!friends&&!tv&&opt.skill===0)coach=new Tips(c)}goMsg=null;cps=[];clock=0;
  hud.race(race,phone);banners(-1);if(route.rough)route.rough.smash.mend();state='count';document.body.dataset.state='drive';count=3.6;time=0;done=false;lapS=0;wrong=0;hud.start();hud.msg('');snap(1);if(race)tv?slowly():warm();if(tv&&(told=(told||0)+1)<4)hud.toast('Press Up once to go. Left and right steer. Down brakes. OK is nitro. Back pauses.',8000)}
let told=0;
// kinds of material that some roads only show halfway: lit signs, fronts, painted parts without a picture, and the water of a fountain
let extra=null;function extras(){if(extra)return extra;extra=new T.Group();const g=new T.PlaneGeometry(.01,.01),map=new T.DataTexture(new Uint8Array(4).fill(255),1,1);map.colorSpace=T.SRGBColorSpace;map.needsUpdate=true;g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(12).fill(1),3));
  for(const o of[{map,emissiveMap:map,emissive:0xffffff,transparent:true,alphaTest:.3},{map,emissiveMap:map,emissive:0xffffff,transparent:true,alphaTest:.3,side:T.DoubleSide},{map,emissiveMap:map,emissive:0xffffff,side:T.DoubleSide},{map,emissiveMap:map,emissive:0xffffff,vertexColors:true},{map,emissiveMap:map,emissive:0xffffff,vertexColors:true,alphaTest:.5,side:T.DoubleSide},{map,vertexColors:true},{vertexColors:true}])for(const receiveShadow of[true,false]){const m=new T.Mesh(g,new T.MeshStandardMaterial(o));m.receiveShadow=receiveShadow;m.frustumCulled=false;extra.add(m)}
  // the fronts of buildings that only come round a corner later
  for(const foot of[0,1])for(const o of[{},{alphaTest:.5,side:T.DoubleSide}]){const m=new T.Mesh(g,detailed(new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,vertexColors:true,...o}),2,foot));m.receiveShadow=true;m.frustumCulled=false;extra.add(m)}
  for(const fine of[0,1])for(const alphaTest of[0,.5]){const k=relief(new T.MeshStandardMaterial({map,emissiveMap:map,emissive:0xffffff,vertexColors:true,alphaTest})),m=new T.Mesh(g,fine?detailed(k,2):k);m.receiveShadow=true;m.frustumCulled=false;extra.add(m)}
  {const m=new T.Mesh(g,detailed(new T.MeshStandardMaterial({vertexColors:true}),1));m.receiveShadow=true;m.frustumCulled=false;extra.add(m)}
  // the shadows of things with a picture on them
  {const m=new T.InstancedMesh(g,new T.MeshStandardMaterial({map}),1);m.setMatrixAt(0,new T.Matrix4());m.castShadow=true;m.frustumCulled=false;extra.add(m)}
  for(const o of[{map},{map,alphaTest:.5},{map,alphaTest:.5,side:T.DoubleSide}]){const m=new T.Mesh(g,new T.MeshStandardMaterial(o));m.castShadow=m.receiveShadow=true;m.frustumCulled=false;extra.add(m)}
  const jet=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,opacity:.5,depthWrite:false}));jet.frustumCulled=false;extra.add(jet);return extra}
// draws every effect of a race once, behind the first picture of the start
function warm(){const m=race.me;m.p.copy(car.p);const end=race.P.warm(car.p,new T.Vector3(0,0,-1).applyQuaternion(car.q));m.place(0);m.fl.visible=true;spray.add(car.p.x,car.p.y,car.p.z,0,0,0,MIST,.1,.1);const x=extras();x.position.copy(car.p);draw(.001);/* the shadows count the lamps of the picture before, so one without the extras first */scene.add(x);draw(.001);scene.remove(x);if(!Q[opt.quality].post)R.compile(world.root,cam,scene);end();m.place(0);snap(1);draw(.001)}
function settle(c=car){for(let i=0;i<240;i++)c.step(1/300,{gas:0,brake:0,steer:0,hand:0,hold:1});c.v.set(0,0,0)}
// ---- two players on one computer
let duo=null,model2=null,halves=null;
const eye=()=>({camP:V(),camL:V(),fov:62,first:true,shake:0,o:{},h:0});
function startDuo(){
  {const m=garage(1,opt.car2,paints([{kind:opt.car},{kind:opt.car2}])[1]);if(m!==model2){if(model2)scene.remove(model2.group);model2=m;scene.add(m.group)}}
  if(!halves){halves=[0,1].map(i=>new Half($('#duo'),i))}
  if(world)while(world.update(route.x[route.startI],route.z[route.startI],route.startI,6,1)>0);
  const two=new Car(route);two.wet=car.wet;car.auto=two.auto=true;
  race=new(route.net?OpenRace:Race)({aim:aim(),scene,route,car,kind:opt.car,myName:'Player 1',duo:{car:two,kind:opt.car2,name:'Player 2',color:'#d3222b'},seed:1+Math.random()*9999|0,on:duoNews});settle(car);settle(two);
  duo=race.own.map((c,i)=>({c,car:c.car,model:i?model2:model,pad:new Pad(KEYS[i]),half:halves[i],...eye()}));document.body.classList.add('duo');
  hud.race(race,phone);banners(-1);if(route.rough)route.rough.smash.mend();state='count';document.body.dataset.state='drive';count=3.6;time=0;done=false;hud.start();hud.msg('');size()}
function duoNews(w,a,b,c){const p=c&&duo&&duo.find(p=>p.c===c);
  if(w==='got')chime(.12);if(w==='nitro'){const q=b||a;snd.nitro(q.me?.8:.3)}if(w==='gain'&&p)p.half.gain(a,b);
  if(w==='home'&&p){p.half.say(race.own.every(o=>o===c||o.end==null)?'You won!':'You made it!');snd.beep(880,.5)}}
const chime=v=>{snd.beep(1180,.09,v);snd.beep(1760,.14,v*.8)};
// after the finish: brake to a stop, without going into reverse
const halt=(c,steer)=>({gas:0,brake:c.speed>1.5?.55:0,steer,analog:1,hand:c.speed>1.5?0:1,hold:1});
function countdown(dt){if(trip().final){redLights(dt);return}const c0=Math.ceil(count);count-=dt;const c=Math.ceil(count);if(c!==c0){if(c>0&&c<=3){hud.msg(String(c));snd.beep(440,.16)}else if(c<=0){hud.msg('Go!');snd.beep(880,.45);state='drive';document.body.dataset.go='';setTimeout(()=>hud.msg(''),900)}}}
function logicDuo(dt){
  if(state==='count')countdown(dt);const s=state;if(s==='drive')time+=dt;
  for(const p of duo){let I=p.pad.read(inp.k,dt);if(s==='count')I={...I,gas:0,brake:0,hand:0,hold:1};if(s==='done'||p.c.end!=null)I=halt(p.car,I.steer);const c=p.car;
    c.update(dt,I);p.c.press=s==='drive'&&I.nitro?1:0;if(s==='count')c.rpm=lerp(c.rpm,inp.k[p.pad.k.gas]?4300:900,.12)}
  race.update(dt,s!=='count',time);if(s==='drive'&&time>5&&route.loop&&!route.net)banners(clamp(Math.floor((Math.max(...race.own.map(c=>c.s))-route.startI)/route.n),0,route.laps-1));alive(dt);const o=race.order();
  for(const p of duo){const c=p.car;if(c.hit>.15&&!p.h){snd.thump(clamp(c.hit,.2,1));p.shake=Math.min(.5,c.hit*.6);p.h=1}if(c.hit<.1)p.h=0;p.shake*=Math.exp(-dt*6);p.half.tick(p.c,o.indexOf(p.c)+1,(race.goal()-p.c.s)*route.step,route,race.all);const away=s==='drive'&&p.c.end==null&&!c.loose&&(c.v.x*c.o.tx+c.v.z*c.o.tz)<-3;p.w=away?(p.w||0)+dt:0;if(p.w>1.2){p.w=-1;p.half.say('Wrong way')}}
  const first=o[0].end;if(s==='drive'&&first!=null&&(o[1].end!=null&&time>o[1].end+2||time>first+30)){state='done';document.body.dataset.state='done';hud.duel(race,names())}}
// put one player's car and camera in charge while their half is worked out and drawn
function as(p,f){const k=[car,model,camP,camL,fov,first,shake,camera.o,cam.aspect,cam.fov],b0=back;back=p.pad.back;if(back!==p.was){p.was=back;p.first=true}car=p.car;model=p.model;camP=p.camP;camL=p.camL;fov=p.fov;first=p.first;shake=p.shake;camera.o=p.o;f();p.fov=fov;p.first=first;p.shake=shake;[car,model,camP,camL,fov,first,shake]=k;camera.o=k[7];back=b0;cam.aspect=k[8];cam.fov=k[9]}
function drawDuo(dt){spinning(duo[0].car.v.length());LAKE.uLake.value=0;LAKE.uT.value=(LAKE.uT.value+dt)%2000;const w=innerWidth/2,h=innerHeight;R.setScissorTest(true);duo.forEach((p,i)=>as(p,()=>{
    cam.aspect=w/h;cam.fov=fov;cam.updateProjectionMatrix();camera(dt);for(const q of duo){q.model.group.visible=true;if(q!==p){q.model.glass.opacity=.62;q.model.glass.side=T.DoubleSide}q.model.update(q.car,{brake:q.car.gear===0?0:q.car.brk,lights,night:hour()==='night'});q.model.show(true)}
    if(view===2)model.drawDials(Math.abs(car.speed)*3.6,car.rpm,car.gear===0?'R':car.gear===1?'N':String(car.gear-1));race.P.update(i?0:dt,p.c.s,race.all,h*R.getPixelRatio()/2/Math.tan(cam.fov*Math.PI/360));around(i?0:dt);R.setViewport(i*w,0,w,h);R.setScissor(i*w,0,w,h);U.uMir.value=0;effects(i?0:dt);R.render(scene,cam)}));R.setScissorTest(false);R.setViewport(0,0,innerWidth,h);cam.updateProjectionMatrix()}
// what happens in the race: words, sounds and shakes
function raceNews(w,a,b){if(coach)coach.heard(w,a);
  if(w==='got')chime(.14);if(w==='nitro'){const d=b.p.distanceTo(car.p);if(d<90)snd.nitro(b.me?1:.6-d/160)}
  if(w==='gain')hud.gain(a,b);if(w==='clean')hud.gain('Clean bend',16)}
function finish(){if(race instanceof FinalRace){race.me.end=time;state='done';done=true;document.body.dataset.state='show';snd.beep(880,.5);if(room)net.send({t:'end',time});hud.msg(race.rank===1?'You won!':`P${race.rank}`);cool=0;return}if(race){race.me.end=time;state='done';done=true;document.body.dataset.state='done';snd.beep(880,.5);if(room)net.send({t:'end',time});hud.result(race,names(),room?guest?'guest':'host':null,room?null:route.net?{say:race.rank<4?'Try another way, or a finish further away.':'Look at the map: another street may be quicker.'}:level(race.rank),room||lesson?0:earn(race.rank));return}
  if(online){const e={road:roadKey(),time,cp:cps.slice(0,9),dev,name:opt.name,phone};post(e).then(r=>{if(r)hud.place(r.place);else if(!navigator.onLine){later(e);hud.placeLater()}showTop()})}
  done=true;state='done';document.body.dataset.state='done';const k=bestKey(),b=mem.get(k,null),nb=b==null||time<b;if(nb)mem.set(k,time);{const g=`drive.${opt.trip}.${kind()}`,was=mem.get(g,null);if(rec&&(!was||time<was.time))mem.set(g,rec.save(time))}snd.beep(880,.5);hud.finish(time,nb?null:b,names(),route.length*route.laps/time*3.6)}
// bottles: every race against the computer earns some, and they buy upgrades for the nitro
const garageOf=()=>mem.get('nitro',{n:0,up:{}});
function earn(place){const g=garageOf(),n=prize(place,opt.skill);g.n+=n;mem.set('nitro',g);return n}
function buy(k){const g=garageOf(),s=g.up[k]||0;if(s>=STEPS||g.n<PRICE[s])return;g.n-=PRICE[s];g.up[k]=s+1;mem.set('nitro',g);snd.start();chime(.2);hud.shop()}
// what the player is told after a race: the medal, and which road comes next
function level(place){const shut=TRIPS.filter(t=>t.final&&!t.off&&!isOpen(t,won,LEVELS)),news=()=>{const t=shut.find(t=>isOpen(t,won,LEVELS));if(t){mem.set('gate',t.id);if(t.final===2)endWith(t.id)}return t};const medal=award(mem,won,opt.trip,opt.skill,place),name=SKILLS[opt.skill].name,t=trip();
  if(opt.mode==='tour'){const r=tour.add(opt.skill,race.order().map(c=>c.me?'You':c.name)),l=tour.of(opt.skill).leg;hud.sync();if(!r.ok)return{say:'Come in the first three to go on to the next stage.'};const table=tour.table(opt.skill);
    return r.over?{say:`The tour is over: you came ${PLACE[r.rank]} with ${table[r.rank-1][1]} points.`,medal:r.rank<4?r.rank:0,big:r.rank<4?`${MEDALS[r.rank]} in the Tour of Rwanda, ${name}`:'',table,next:'again',nextSay:'A new tour'}:{say:`${r.points} points. Next is stage ${l+1}, ${LEVELS.find(q=>q.id===STAGES[l]).a}.`,table,next:'stage',nextSay:'Next stage',medal,big:medal?`${MEDALS[medal]} medal, ${name}`:''}}
  const fresh=news();hud.sync();if(fresh)return{medal:won[t.id]?.[opt.skill]||0,big:`${fresh.a} is open!`,say:`The grand final in ${fresh.a} is waiting for you.`,next:fresh.id,nextSay:`Go to ${fresh.a}`};
  if(t.final)return{medal:won[t.id]?.[opt.skill]||0,big:place===1?`The ${t.final===2?'gold':'silver'} cup is yours`:medal?`${MEDALS[medal]} medal, ${name}`:'',say:place>3?'So close. Follow another car to fill your nitro, then use it on a straight.':t.final===2?place===1?'You are the champion of Isiganwa. Murakoze!':'On the podium of the last final. Murakoze!':'',next:null};
  const nx=LEVELS[LEVELS.indexOf(t)+1],had=won[t.id]?.[opt.skill];return{medal:place<4?had:0,big:medal?`${MEDALS[medal]} medal, ${name}`:place<4?`You already have ${MEDALS[had].toLowerCase()} here`:'',say:place>3?'The first three get a medal.':nx&&isOpen(nx,won,LEVELS)?`Next is ${nx.a}.`:nx?why(nx,won,LEVELS):'',next:place<4&&nx&&isOpen(nx,won,LEVELS)?nx.id:null,nextSay:'Next road'}}
const PLACE=['','first','second','third','fourth','fifth','sixth'];
// the tour chooses the road and the laps
function stage(){const id=tour.road(opt.skill);opt.mode='tour';hud.sync();if(opt.trip===id&&route&&state!=='load'){opt.laps=goodLaps(trip());setLaps();return}opt.trip=id;opt.swap=0;opt.laps=goodLaps(trip());mem.set('options',opt);hud.sync();loadTrip()}
// ---- offline: everything is saved after the first visit, and a newer version takes over at the menu
let newer=false;const again=()=>{if(!tv)return true;const n=Date.now(),w=mem.get('tvnew',0);if(n-w<6e5)return false;mem.set('tvnew',n);return mem.get('tvnew',0)===n}; // a television never opens the page again and again
function fresh(){offline.more();if(newer&&!room&&!(document.activeElement&&document.activeElement.matches('input'))&&again())parent.location.reload()}
const keep=()=>offline.start(()=>{newer=true;if(!window.ok||state==='menu')fresh()});if(offline.saved)keep();
// lap times set without internet wait here for the leaderboard
async function sendTimes(){if(!online||!navigator.onLine)return;const w=mem.get('waiting',{});for(const k in w){if(await post(w[k])===null)break;delete w[k]}mem.set('waiting',w)}
function later(e){const w=mem.get('waiting',{});if(!w[e.road]||e.time<w[e.road].time)w[e.road]=e;mem.set('waiting',w)}
for(const e of['online','offline'])addEventListener(e,()=>{hud.sync();if(e==='online'){sendTimes().then(showTop);offline.check()}});
function nextLevel(id){if(mem.get('gate',0)===id){mem.set('gate',0);gateOpens(TRIPS.find(t=>t.id===id))}if(id==='lesson'){lesson=false;drive();return}if(id==='again')tour.restart(opt.skill);if(id==='again'||id==='stage'){endRace();stage();if(state==='done')toMenu();return}opt.trip=id;opt.laps=goodLaps(trip());mem.set('options',opt);endRace();if(newer&&again()){parent.location.reload();return}loadTrip()}
// the golden gate opens once for every final
function gateOpens(t){const g=$('#gate');g.querySelector('p').textContent=t.a;g.classList.add('on');snd.start();snd.beep(660,.3);setTimeout(()=>snd.beep(990,.7),900);setTimeout(()=>g.classList.remove('on'),4600)}
addEventListener('hashchange',()=>{if(/^#k-/i.test(location.hash))location.reload()});
// ---- the lesson, always on the first road
async function learn(){if(room)return;whole();opt.mode='power';if(opt.trip!==LEVELS[0].id){opt.trip=LEVELS[0].id;opt.laps=1;await loadTrip()}hud.sync();lesson=true;drive()}
function taught(){mem.set('learned',1);state='done';document.body.dataset.state='done';snd.beep(880,.5);hud.taught()}
function act(a,e){
  if(a==='mute'){if(duo&&e&&e.code==='KeyM')return;mute=!mute;mem.set('mute',mute);hud.toast(mute?'Sound off':'Sound on')}
  if(a==='reset2'){if(duo&&state==='drive'){const p=duo[1];toRoad(p.car,-1)}return}
  if(e&&e.code==='Escape'&&(document.fullscreenElement||document.webkitFullscreenElement)){full();return}
  if(a==='full')full();if(a==='enter'){if(document.activeElement&&document.activeElement.matches('button,a'))return;if(state==='menu')go()}
  if(state==='drive'||state==='count'){if(a==='view'){view=(view+1)%3;mem.set('view',view);snap(1);hud.toast(['Behind the car','Bonnet','Inside'][view])}if(a==='lights')lights=!lights;if(a==='pause')pause(true);if(a==='reset'&&state==='drive')toRoad(car);if((a==='up'||a==='down')&&!duo){if(car.auto){car.auto=false;hud.toast('Manual gears')}car.shift(a==='up'?1:-1)}}
  else if(a==='pause'&&state==='pause')pause(false)}
// back on the road, on the one the car was on
const toRoad=(c,s=1)=>{if(route.net){race&&race.from?race.home(c):c.home();return}const f=c.o.f||0;c.reset(c.i,s*.4*(f?route.forks[f-1].hw:route.hw),f)};
function pause(p){inp.letGo();if(p){if(room)hud.toast('Your friends are still driving');pause.was=state;state='pause';document.body.dataset.state='pause';hud.pause()}else{state=pause.was||'drive';document.body.dataset.state='drive'}}
function full(){const d=document,e=d.documentElement;try{const p=d.fullscreenElement||d.webkitFullscreenElement?(d.exitFullscreen||d.webkitExitFullscreen).call(d):(e.requestFullscreen||e.webkitRequestFullscreen).call(e);if(p&&p.catch)p.catch(()=>hud.toast('Full view is not available here'));if(phone&&screen.orientation&&screen.orientation.lock)screen.orientation.lock('landscape').catch(()=>{})}catch{hud.toast('Full view is not available here')}}
let first=false;const A=V(),B=V(),Cc=V(),qy=new T.Quaternion();
function snap(){first=true}
// the camera looks for the ground of the road that the car is on
const under=()=>{const o=camera.o=camera.o||{};o.f=car.o.f||0;o.j=car.o.j;return o};
// people who ask their device for less movement get a still menu, no shaking and no speed blur
const calm=matchMedia('(prefers-reduced-motion:reduce)'),jolt=()=>calm.matches?0:Math.random()-.5;
function camera(dt){
  if(show){show.cam(cam);return}const f=A.set(0,0,-1).applyQuaternion(car.q),sp=car.v.length();model.body.visible=true;const rear=back&&state!=='menu',inside=state!=='menu'&&view===2&&!rear;model.glass.opacity=inside?.10:.62;model.glass.side=inside?T.FrontSide:T.DoubleSide;if(model.driver)model.driver.visible=!inside;
  if(state==='menu'){if(!calm.matches)orbit+=dt*.10;const a=Math.atan2(f.x,f.z)+(innerWidth>900?-.62:.6)+Math.sin(orbit)*.3,d=cam.aspect<1?11:innerWidth>900?7.6:6.2;camP.set(car.p.x+Math.sin(a)*d,car.p.y+.62+Math.sin(orbit*.7)*.18,car.p.z+Math.cos(a)*d);const gy=route.ground(camP.x,camP.z)+.5;camP.y=Math.max(camP.y,gy);cam.position.copy(camP);const side=innerWidth>900?.12:cam.aspect>1?.5:0;cam.up.set(0,1,0);cam.lookAt(car.p.x+Math.cos(a)*-side,car.p.y+(innerWidth>900?-.55:cam.aspect<1?.25:-.5),car.p.z+Math.sin(a)*side);setFov(42);return}
  // looking back: from in front of the car, over it, at whoever is chasing
  if(rear){const d=5.4,g=Cc.set(car.p.x+f.x*d,car.p.y+f.y*d+1.75,car.p.z+f.z*d),n=route.on(g.x,g.z,car.i,under());g.y=Math.max(g.y,n.y+.8);cam.position.copy(g);cam.position.y+=jolt()*shake*.3;cam.up.set(0,1,0);cam.lookAt(car.p.x-f.x*9,car.p.y-f.y*9+.55,car.p.z-f.z*9);first=true;fov=66;setFov(66);return}
  if(view===0){const vd=B.copy(car.v);vd.y*=.6;if(sp>5&&car.fwdV>0)vd.normalize().lerp(f,car.S.quick?.32:.55).normalize();else vd.copy(f);const up=model.tall||0,d=(model.eyeX===0?5.5:4.9)+sp*.018+up*.8,h=1.55+up;Cc.set(car.p.x-vd.x*d,car.p.y-vd.y*d*.8+h,car.p.z-vd.z*d);if(first){camP.copy(Cc);camL.copy(vd)}else{camL.lerp(vd,1-Math.exp(-dt*(car.S.quick?10:6.5))).normalize();Cc.set(car.p.x-camL.x*d,car.p.y-camL.y*d*.8+h,car.p.z-camL.z*d);camP.x=Cc.x;camP.z=Cc.z;camP.y+=(Cc.y-camP.y)*(1-Math.exp(-dt*14))}
    const n=route.on(camP.x,camP.z,car.i,under());camP.y=Math.max(camP.y,n.y+.7);cam.position.copy(camP);cam.up.set(0,1,0);const sh=shake+sp*.00012;cam.position.x+=jolt()*sh*.35;cam.position.y+=jolt()*sh*.35;cam.lookAt(car.p.x+camL.x*6,car.p.y+.85+up*.5+camL.y*5,car.p.z+camL.z*6)}
  else{const p=view===1?B.set(0,model.hood[0]-SPEC.cg,model.hood[1]):B.set(model.eyeX??-.37,model.eye[0]-SPEC.cg,model.eye[1]);p.applyQuaternion(car.q).add(car.p);cam.position.copy(p);cam.quaternion.copy(car.q);const look=qy.setFromAxisAngle(Cc.set(0,1,0),-car.steer*(view===2?.35:.12)+(car.drift||0)*.6);cam.quaternion.multiply(look).multiply(qy.setFromAxisAngle(Cc.set(1,0,0),view===2?-.085:-.03));cam.position.y+=jolt()*(shake*.12+sp*.00004)}
  first=false;setFov((view===2?66:view===1?68:60)+clamp(sp/60,0,1)*(view===0?15:9))}
function setFov(v){if(cam.aspect<1)v*=1.2;fov+=(v-fov)*.12;if(Math.abs(cam.fov-fov)>.05){cam.fov=fov;cam.updateProjectionMatrix()}}
// people and motos beside the road; touching a moto costs a little speed
// water, or too far away: the car is on the road again. And what it broke on the way
const BACK={water:'Too deep! Back on the road',far:'Back on the road',long:'Back on the road'};
function wild(c,say){if(c.returned){say(BACK[c.returned]);if(c.returned==='water')snd.splash();c.returned=null}if(tv){c.still=state==='drive'&&time>2&&(inp.gas>.3||inp.brake>.3)&&c.v.length()<1?(c.still||0)+1:0;if(c.still>150){c.still=0;act('reset');return}}const held=duo?c.thr>.3||c.brk>.3:inp.gas>.3||inp.brake>.3;c.jam=state==='drive'&&c.loose&&held&&c.v.length()<1?(c.jam||0)+1:0;if(c.jam===130&&!tv)say(phone?'Stuck? Tap Reset':duo&&c===duo[1].car?'Stuck? Press Backspace':'Stuck? Press R');if(c.broke){snd.crack(clamp(c.v.length()/30,.35,1));const m=race&&race.own.find(o=>o.car===c);if(m&&state==='drive')m.give(GIVES.smash,'Smash');c.broke=0}}
function alive(dt){if(route.rough)route.rough.smash.tick(dt);if(state!=='menu'){if(duo)for(const p of duo)wild(p.car,t=>p.half.say(t));else wild(car,t=>{hud.toast(t);snap()})}const L=world&&world.life;if(!L)return;const S=solo[0];if(!race){racers();S.car=car}L.update(dt,race?race.all:solo,race?race.own.map(own):[own(S)],bump)}
const own=c=>({p:c.p,f:c.car.f,o:c.car.o});
function bump(c,k,x,z,who){if(who)snd.boing();const b=c.car;if(!b)return;b.v.multiplyScalar(1-k*.55);if(b.hit<k)b.hit=k}
function logic(dt){
  inp.speed=car.v.length();inp.update(dt);const s=state;let I=inp;if(s==='menu'||s==='load')I={gas:0,brake:0,steer:Math.sin(orbit*2)*.0,hand:0,hold:1};
  if(s==='count'){countdown(dt);I={gas:0,brake:0,steer:inp.steer,analog:inp.analog,hand:0,hold:1};}
  if(s==='show')I={gas:0,brake:0,steer:0,hand:0,hold:1};if(race)race.me.press=inp.nitro&&s==='drive'?1:0;
  if(s==='done')I=halt(car,inp.steer);
  if(s!=='menu')back=(s==='drive'||s==='count')&&inp.back?1:0;car.update(dt,I);if(race&&s!=='menu'){if(state==='drive'||state==='done')clock+=dt;race.update(dt,state==='drive'||state==='done'||state==='pause',state==='done'?clock:time);if(room&&(sent+=dt)>.1&&state!=='count'){sent=0;net.send({t:'s',d:race.packet()})}hud.raceTick(race,state==='done'&&!lesson);if(race.final&&s!=='count'&&(logic.sc=(logic.sc||0)+dt)>.7){logic.sc=0;onScreen()}if(coach&&state==='drive')coach.tick(dt,inp)}if(s==='count'){car.rpm=lerp(car.rpm,inp.gas?4200+Math.random()*250:900,.12)}
  if(s!=='load')alive(dt);
  if(car.hit>.15&&!logic.h){snd.thump(clamp(car.hit,.2,1));shake=Math.min(.5,car.hit*.6);logic.h=1}if(car.hit<.1)logic.h=0;shake*=Math.exp(-dt*6);if(car.shifted){car.shifted=0}
  if(ghost)hud.behind(ghost.tick(time,car.p),ghost);if(state==='drive'){time+=dt;clock=time;if(replay)replay.note(dt,time);if(rec)rec.tick(time,car);const dl=car.i-lapS;let p=car.i-route.startI;if(route.net){}else if(route.loop){if(p<-route.n/2)p+=route.n;prog(p)}else if(!route.net&&cps.length<9&&car.i>=route.startI+(route.endI-route.startI)*(cps.length+1)/10)cps.push(time);if(!route.loop&&!route.net)if(car.i>=route.endI)finish();
    if(route.forks.length&&!lesson)twoRoads();if(race&&route.net&&race.left===0)finish();
    const o=car.o,away=(car.v.x*o.tx+car.v.z*o.tz)<-3;wrong=away&&!route.net&&!car.loose?wrong+dt:0;hud.wrong(wrong>1.2)}
  const togo=race&&race.G?race.left:null;if(togo!=null&&time<.1)logic.all=togo;hud.update(car,route,time,route.net?togo==null?0:clamp(1-togo/(logic.all||togo||1),0,1):route.loop?((logic.n||0)+(logic.lap||0))/route.laps:clamp((car.i-route.startI)/(route.endI-route.startI),0,1),state,car.auto,togo)}
// the big screen beside the start: the lap of the first car, and the first three
function onScreen(){if(!race||!race.final||!world.screen)return;const o=race.order(),lap=clamp(Math.floor((o[0].s-route.startI)/route.n)+1,1,route.laps);world.screen({lap,laps:route.laps,last:lap===route.laps,done:o[0].end!=null,top:o.slice(0,3).map(c=>({name:c.me?'You':c.name,color:c.color,me:!!c.me}))})}
// the words on the gates: the whole way before the start, then the lap, then the finish
function banners(lap){if(trip().final)evening(lap);document.body.dataset.go=lap<0?'wait':'';if(world)world.tell(route.net?race&&race.left||0:route.length*route.laps,route.laps,lap)}
// tells the driver once in a race that there are two roads ahead
function twoRoads(){for(const F of route.forks){if(!F.jump)continue;const d=(F.a+6-car.i)*route.step;if(d>20&&d<130&&!car.o.f&&!logic['f'+F.id]){logic['f'+F.id]=1;hud.toast(`A jump on the ${F.side>0?'right':'left'}. Go fast over the ramp`)}}}
function prog(p){ // a lap only counts if the whole loop was driven
  const f=clamp(p/route.n,0,1),l=logic.lap||0;if(f-l<.36&&l-f<.2)logic.lap=f;if(time<1){logic.lap=0;logic.n=0}if(cps.length<9&&((logic.n||0)+logic.lap)/route.laps>=(cps.length+1)/10)cps.push(time);if(time>5&&f<.6)banners(logic.n||0);if(logic.lap>.62&&f+1-logic.lap<.38&&p>=0&&time>5){logic.lap=f;logic.n=(logic.n||0)+1;if(logic.n>=route.laps){logic.n=route.laps-1;logic.lap=1;finish()}else if(!lesson){const l=logic.n+1;hud.msg(l===route.laps?'Last lap':'Lap '+l);if(trip().final)evening(l-1);snd.beep(660,.2);setTimeout(()=>hud.msg(''),1400)}}}
// sun, sky and rain follow the car that is being drawn
function around(dt){const f=Cc.set(0,0,-1).applyQuaternion(car.q);
  const s=sun.shadow.camera.right,g=2*s/(sun.shadow.mapSize.x||1024),dir=sun.userData.dir;B.copy(replay&&replay.on&&replay.me||car.p);if(state!=='menu')B.addScaledVector(f,back?-s*.55:s*.55);B.x=Math.round(B.x/g/4)*g*4;B.z=Math.round(B.z/g/4)*g*4;sun.target.position.copy(B);sun.position.copy(B).addScaledVector(dir,220);sun.target.updateMatrixWorld();
  dome.scale.setScalar(100);dome.position.copy(cam.position);if(rain.visible){const u=rain.material.uniforms;u.t.value=(u.t.value+dt)%1000;u.o.value.copy(cam.position);u.vel.value.copy(car.v)}}
// the light on the road, and water or smoke behind the wheels
const MIST=new T.Color(.72,.76,.80),SMOKE=new T.Color(.62,.60,.58),EARTH=new T.Color(.56,.36,.24),STRAW=new T.Color(.50,.45,.32),dustC=new T.Color();let mirror=null,spray=null,shadeAO=null;
const solo=[{p:null,f:null,vel:null,brk:0}];
function racers(){if(race){for(const c of race.own)c.brk=c.car.gear===0?0:c.car.brk;return race.all}const s=solo[0];s.p=car.p;s.f=car.f||s.f||V(0,0,-1);s.vel=car.v;s.brk=car.gear===0?0:car.brk;return solo}
function effects(dt){const L=racers(),wet=!!wetNow(),on=state==='menu'||lights||wet;street(route,car,L,{wet,lamp:U.uLa.value,tail:on?hour()==='night'?.85:wet?.38:hour()==='sunset'?.4:0:0});burn(dt);
  if(dt>.002){if(wet)for(const c of L){const v=Math.hypot(c.vel.x,c.vel.z);if(v<9||c.p.distanceToSquared(car.p)>8100)continue;let n=clamp(v/60,0,1)*150*dt+Math.random();for(;n>1;n--){const s=Math.random()<.5?-.72:.72;spray.add(c.p.x-c.f.x*1.7-c.f.z*s,c.p.y-.32,c.p.z-c.f.z*1.7+c.f.x*s,c.vel.x*.55+(Math.random()-.5)*2,1+Math.random()*1.7,c.vel.z*.55+(Math.random()-.5)*2,MIST,.5+Math.random()*.6,.35+Math.random()*.35,1.5)}}
    for(const q of duo?duo.map(p=>p.car):[car])if(q.v.length()>6&&!wet)for(let i=2;i<4;i++){const h=q.wh[i];if(h.gnd&&(Math.abs(h.sa)>.2||Math.abs(h.slip)>.35)&&Math.random()<dt*70)spray.add(h.P.x,h.P.y+.12,h.P.z,q.v.x*.2,.5+Math.random()*.6,q.v.z*.2,SMOKE,.7+Math.random()*.5,.7+Math.random()*.6,-.5)}}
  if(dt>.002&&!wet&&state!=='menu')for(const c of L){const v=Math.hypot(c.vel.x,c.vel.z);if(v<4||c.p.distanceToSquared(car.p)>8100)continue;const own=c.car||(c.p===car.p?car:null),o=own&&own.o,F=o?o.f:c.fk,fork=F&&route.forks&&route.forks[F-1],off=!!o&&!F&&o.out>1.7,earth=fork&&fork.surf===2;if(!earth&&!off||own&&!own.wh.some(h=>h.gnd))continue;
    dustC.copy(earth?EARTH:STRAW).multiplyScalar(hour()==='night'?.22:hour()==='day'?1:.72);let n=clamp(v/22,0,1)*(earth?170:46)*(phone?.6:1)*dt+Math.random();
    for(;n>1;n--){const s=(Math.random()<.5?-.7:.7)+(Math.random()-.5)*.3;spray.add(c.p.x-c.f.x*2.25-c.f.z*s,c.p.y-.36,c.p.z-c.f.z*2.25+c.f.x*s,c.vel.x*.15+(Math.random()-.5)*1.6,.4+Math.random()*.9,c.vel.z*.15+(Math.random()-.5)*1.6,dustC,(earth?.9:.6)+Math.random()*.9,.8+Math.random()*.9,.15)}}
  spray.update(dt,innerHeight*R.getPixelRatio()/2/Math.tan(cam.fov*Math.PI/360))}
// High only: the wet road mirrors the street, and low sun makes rays
function shine(dt){cam.updateMatrixWorld();const want=wetNow()&&!mirror.off?1:0;U.uMir.value=want?Math.min(1,U.uMir.value+dt*2+(window.__hold?1:0)):Math.max(0,U.uMir.value-dt*2);
  if(want){const o=car.o,q=route.spot((o.s??car.i)+30/route.step,0,o.f||0,shine.o=shine.o||{}),L=Math.hypot(q.x-car.p.x,q.z-car.p.z)||1,g=(q.y-o.y)/L*(back?0:1);B.set(car.p.x+o.tz*o.lat,o.y,car.p.z-o.tx*o.lat);if(!mirror.draw(scene,cam,world,B,o.tx,o.tz,clamp(g,-.15,.15)))U.uMir.value=0}
  if(world.water){const held=LAKE.uLake.value>0&&!window.__hold&&(shine.n=(shine.n||0)+1)%2;if(!held)LAKE.uLake.value=0;/* every second picture is enough */if(!held&&!want&&!mirror.off&&cam.position.y>world.water.position.y+.4&&world.water.visible){B.set(cam.position.x,world.water.position.y,cam.position.z);if(mirror.draw(scene,cam,world,B,0,1,0,1))LAKE.uLake.value=1}}
  const u=fx.uniforms,d=sun.userData.dir;cam.getWorldDirection(B);const s=B.dot(d);u.sk.value=s>.15&&!wetNow()&&hour()!=='night'?clamp((s-.15)*2.2,0,1)*(hour()==='day'?.3:.6):0;if(u.sk.value){B.copy(d).multiplyScalar(1000).add(cam.position).project(cam);u.sp.value.set(B.x*.5+.5,B.y*.5+.5)}}
// how far the picture turned since the last one, for the blur in bends
const lastDir=V();function sweepBlur(dt){const s=fx.uniforms.sw.value.set(0,0);if(state==='drive'&&!back&&!calm.matches&&dt>.004&&lastDir.lengthSq()>0){B.copy(lastDir).multiplyScalar(1000).add(cam.position).project(cam);if(Math.hypot(B.x,B.y)<.3&&B.z<1)s.set(-B.x,-B.y).multiplyScalar(.5*Math.min(1,.011/dt)).clampLength(0,.022)}cam.getWorldDirection(lastDir)}
function draw(dt){
  if(world.tick)world.tick(dt);const tv=replay&&replay.on;if(tv)replay.tick(dt);camera(dt);const f=A.set(0,0,-1).applyQuaternion(car.q);if(race){const m=race.me;race.P.update(dt,m.s,race.all,innerHeight*R.getPixelRatio()/2/Math.tan(cam.fov*Math.PI/360))}model.update(car,{brake:car.gear===0?0:car.brk,lights,night:hour()==='night',beams:!phone||!!lights});model.show(true);spinning(state==='menu'?0:car.v.length());if(tv&&replay.on)replay.tick(0);if(view===2&&!back)model.drawDials(Math.abs(car.speed)*3.6,car.rpm,car.gear===0?'R':car.gear===1?'N':String(car.gear-1),race?.me.fuel);
  around(dt);effects(dt);LAKE.uT.value=(LAKE.uT.value+dt)%2000;if(!Q[opt.quality].post)LAKE.uLake.value=0;
  if(Q[opt.quality].post){shine(dt);fx.uniforms.k.value=state==='menu'||calm.matches?0:back?0:clamp((car.v.length()-14)/60,0,1)*(view?.10:.16);sweepBlur(dt);composer.render(dt)}else R.render(scene,cam)}
let last=0,fps=60,slow=0;
function frame(n){requestAnimationFrame(frame);R.info.reset();const dt=Math.min(.05,(n-last)/1000||.016),raw=(n-last)/1000;last=n;if(!car||!world||state==='load'||window.__hold||held)return;
  if(duo){if(state!=='pause'){logicDuo(dt);duo.forEach((p,i)=>world.update(p.car.p.x,p.car.p.z,p.car.i,1,i));drawDuo(dt)}}else if(state!=='pause'||room){if(show||cool!=null)showtime(dt);logic(dt);const e=replay&&replay.on&&replay.me;e?world.update(e.x,e.z,replay.best.i,1):world.update(car.p.x,car.p.z,car.i,1);draw(dt)}band();snd.update(car,view===2&&!show,wetNow(),!mute&&(state==='drive'||state==='count'||state==='done'||state==='show'));
  if(tv&&good<90&&++good===90)try{localStorage.removeItem('isiganwa.tvtry')}catch{}
  if(weak){if(raw<(tv?3:.5)&&(state==='drive'&&time>2||tv&&state==='menu'))pace(raw);return}
  // if the device can't keep up, step the graphics down once
  if(raw<.5&&state==='drive'){fps+=(1/Math.max(raw,.004)-fps)*.03;if(fps<46&&time>4&&(opt.quality==='high'||opt.quality==='ultra')){fx.uniforms.ao.value=0;if(wetNow()||world.water)mirror.off=true}if(fps<(opt.quality==='ultra'?40:29)&&time>4){slow+=dt;if(slow>3){slow=0;fps=45;const k={ultra:'high',high:'medium',medium:'low'}[opt.quality];if(k){opt.quality=k;world.q=grade();world.again();setQuality();hud.toast(`Graphics set to ${k} for a smoother drive`)}}}else slow=0}}
// phones: every two seconds, if the drive isn't smooth, draw fewer pixels, then simpler graphics. If fewer pixels don't help
// (some phones hold everything at 30 pictures a second to save battery), go back to the sharp picture
const P2={t:0,n:0,was:0,idle:0,stop:0};
function pace(raw){const p=P2;if(p.stop)return;p.t+=raw;p.n++;if(p.t<2)return;const f=p.n/p.t;p.t=p.n=0;if(f>=48){p.was=0;return}
  if(p.was&&f<p.was*1.06){if(++p.idle>1){p.idle=0;p.was=0;res=res0;if(f<27)simpler();else{p.stop=1;size()}return}}else p.idle=0;p.was=f;
  if(res>(tv?.4:.6)){res*=.85;size()}else simpler()}
// simpler graphics rebuild everything, which stops a phone for a moment, so that waits for the menu or the next start
function simpler(){P2.stop=1;P2.next={high:'medium',medium:'low'}[opt.quality]}
function easier(){const k=P2.next;Object.assign(P2,{t:0,n:0,was:0,idle:0,stop:0,next:null});if(!k||!world)return;opt.quality=k;mem.set('options',opt);hud.sync();res=res0;world.q=grade();world.again();setQuality()}
// ---- friends
const roadKey=()=>`${opt.trip}.${kind()}`;
async function showTop(){const k=roadKey();hud.top(null);if(!online||opt.mode!=='clock')return;const t=await top(k);if(k===roadKey()&&opt.mode==='clock')hud.top(t)}
function setLaps(){if(!route)return;route.laps=laps();if(state==='menu'){hud.menu(mem.get(bestKey(),null));showTop()}}
function go(){whole();if(opt.mode==='tour'){if(tour.of(opt.skill).leg>=STAGES.length)tour.restart(opt.skill);if(opt.trip!==tour.road(opt.skill)){stage();return}}if(opt.mode!=='friends'){drive();return}if(room&&!guest)net.send({t:'start'})}
function enter(code,fresh){opt.name=hud.myName();mem.set('options',opt);hud.roomNote(fresh?'Opening your room':'Looking for the room');net.join(code,opt.name,fresh)}
function leaveRoom(){net.leave();room=null;guest=false;hud.room(null)}
// the online server has its own list of roads; if a new road isn't on it yet, friends race on another one
const known={};async function knows(){const id=opt.trip;return known[id]=known[id]||!!await top(id+'.0')}
async function shareSet(){if(room&&!guest&&!await knows()){hud.toast('Friends can’t race on this road just yet, so here is another one');opt.trip='remera';opt.swap=0;hud.sync();loadTrip()}if(room&&!guest)net.send({t:'set',o:{trip:opt.trip,swap:opt.swap,laps:opt.laps,time:opt.time,rain:opt.rain,power:0}})}
function heard(m){
  if(m.t==='no'){room=null;hud.room(null);hud.roomNote(m.why)}
  else if(m.t==='lost'){const was=room;room=null;guest=false;hud.room(null);hud.roomNote(m.was?'The connection to the room was lost.':'The room can’t be reached. Check your internet and try again.');if(was&&state!=='menu'&&state!=='load')hud.toast('Connection lost. You can still finish the road')}
  else if(m.t==='room'){const first=!room;if(first)net.send({t:'car',k:opt.car});room={you:m.you,host:m.host,players:m.players,phase:m.phase,code:net.code};guest=m.host!==m.you;hud.room(room);if(!guest){if(first)shareSet().then(()=>{if(state==='menu')net.send({t:'ready',v:1})})}else{const o=m.o,trip0=opt.trip+opt.swap;const sky=opt.time!==o.time||opt.rain!==o.rain;Object.assign(opt,{trip:o.trip,swap:o.swap,laps:o.laps||3,time:o.time,rain:o.rain});hud.sync();if(trip0!==opt.trip+opt.swap&&state!=='drive')loadTrip();else{setLaps();if(sky&&world){setTime();lights=TIMES[hour()].lamps>0||!!wetNow()}if(first&&state==='menu')net.send({t:'ready',v:1})}}}
  else if(m.t==='go'){goMsg=m;drive()}
  else if(m.t==='back'){if(state!=='menu'&&state!=='load'){state='menu';toMenu()}}
  else if(race){if(m.t==='s')race.hear(m.id,m.d);else if(m.t==='left'){const c=race.all.find(o=>o.id===m.id);if(c)hud.toast(`${c.name} left`);race.gone(m.id)}else race.heard(m)}}
async function start(){
  try{initGL()}catch(e){console.error(e);hud.fail('This browser can’t show 3D graphics. Try Chrome, Edge or Safari on another device.');return}
  hud.bind({opt,TRIPS,LEVELS,won,names,isOpen:t=>isOpen(t,won,LEVELS),why:t=>why(t,won,LEVELS),slot,PAINTS,TEAMS,MYTEAM,paint:()=>{if(trip().final)changeCar()},learn,learned:()=>mem.get('learned',0),next:nextLevel,save:()=>mem.set('options',opt),best:()=>mem.get(bestKey(),null),bestOf:id=>mem.get(`best.${id}.0`,null),drive:go,trip:()=>{if(opt.mode==='power')opt.laps=goodLaps(trip());shareSet();loadTrip()},time:()=>{shareSet();setTime();lights=TIMES[hour()].lamps>0||!!wetNow()},goal:()=>{hud.menu(null)},aims:()=>route&&route.net?route.net.aims:[],skill:()=>{if(opt.mode==='tour')stage()},tour,fresh:()=>{tour.restart(opt.skill);stage()},mode:()=>{if(opt.mode!=='friends'&&room)leaveRoom();if(opt.mode==='tour')stage();else if((opt.mode==='open')!==!!shown?.open){if(opt.mode==='open'&&!trip().open)opt.trip='remera';loadTrip()}hud.sync();showTop()},make:()=>enter(newCode(),1),enter:c=>enter(c,0),leave:leaveRoom,share:shareSet,car:changeCar,laps:()=>{shareSet();setLaps()},isGuest:()=>guest,garageOf,buy,online,quality:()=>{world.q=grade();world.again();setQuality()},steer:steering,gears:()=>{car.auto=opt.gears==='auto'},resume:()=>pause(false),menu:toMenu,race:()=>{lesson=false;drive()},again:()=>{if(room){if(!guest)net.send({t:'lobby'})}else drive()},full,view:()=>act('view'),reset:()=>act('reset'),pause:()=>act('pause')});
  if(tv){$('#nitro kbd').textContent='OK';inp.remote=new Remote({pause:()=>pause(true),resume:()=>pause(false),menu:toMenu})}if(phone||!tv&&matchMedia('(any-pointer:coarse)').matches&&innerWidth<1100){inp.touch.on=true;document.body.classList.add('touch')}inp.bindTouch(document);steering(0);
  // leaving the page pauses the race, and an iPhone needs a touch to bring the sound back
  // in the turned game, names and codes are typed in a box outside it
  for(const[id,say]of[['#name','Your name'],['#code','The room code, 5 letters']]){const i=$(id);i.addEventListener('focus',()=>{if(window.turned){i.readOnly=true;i.blur()}});i.addEventListener('click',()=>{if(!window.turned){i.readOnly=false;return}i.readOnly=true;parent.ask(say,i.value,i.maxLength,v=>{i.value=v;i.dispatchEvent(new Event('change'))})})}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&!room&&(state==='drive'||state==='count'))pause(true)});addEventListener('pointerdown',()=>{if(snd.c&&snd.c.state!=='running'&&!document.hidden)snd.c.resume()});
  addEventListener('gesturestart',e=>e.preventDefault());$('#touch').addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
  const key=await unlock(mem,parent.location,parent.history);if(isOpen(TRIPS.find(t=>t.final===2),won,LEVELS)){endWith('bugesera');if(opt.mode==='tour')opt.trip=tour.road(opt.skill)}if(trip().final&&!isOpen(trip(),won,LEVELS))opt.trip='remera';hud.sync();if(key===2)setTimeout(()=>hud.toast('Welcome, Arnan. The finals are open for you'),2500);
  await loadTex();setQuality();requestAnimationFrame(frame);await loadTrip();window.ok=1;sendTimes();if(!offline.saved)keep();fresh();shapeAll();const h=location.hash.match(/^#r-([A-Z2-9]{5})$/i);if(h&&online){opt.mode='friends';hud.sync();hud.code(h[1].toUpperCase())}}
// used by the automatic checks
window.testEnd=()=>{finish();return race.rank};
window.game={tick:logic,get show(){return show},step(secs,dt=1/30){window.__hold=1;for(let t=0;t<secs;t+=dt){if(show||cool!=null)showtime(dt);logic(dt)}draw(dt);draw(dt);return R.domElement.toDataURL('image/jpeg',.85)},endNow(n=1){race.all.filter(c=>!c.me).forEach((c,i)=>{if(i<n-1)c.end=time-5+i});if(race.me)race.me.s=race.goal();finish()},testClock(){car.i=0;finish()},reraceTest(){drive();count=0.01;return this.run(500)},get coach(){return coach},get duo(){return duo},duoStep(secs){for(let t=0;t<secs;t+=1/60){logicDuo(1/60);if(t%.1<.017)duo.forEach((p,i)=>world.update(p.car.p.x,p.car.p.z,p.car.i,3,i))}},duoDraw(){duo.forEach((p,i)=>{while(world.update(p.car.p.x,p.car.p.z,p.car.i,20,i)>0);});drawDuo(.016);drawDuo(.016)},run(secs){ // drives by itself, without drawing, to check timing and finishing
    window.__hold=1;let t=0;inp.update=function(){if(race&&race.W){ // through the open streets, by the shortest way
      if(time<.1){this.u=0;this.log='';this.way=null}const P=this.way||race.W[0],n=this.u||0,f=car.f||{x:0,z:-1};let b=1e9;for(let j=Math.max(0,Math.floor(n)-3);j<Math.min(P.n,n+12);j++){const d=(P.x[j]-car.p.x)**2+(P.z[j]-car.p.z)**2;if(d<b){b=d;this.u=j}}if(car.v.length()<1&&time>3){if((this.st=(this.st||0)+1)>180){this.st=0;this.log=(this.log||'')+` stuck at ${car.p.x|0},${car.p.z|0}`;act('reset');const A=race.from(car.o);if(A.length>4){this.way=new Path(route.net,A);this.u=0;return}}}else this.st=0;const T=P.at(this.u+(3.5+car.speed*.42)/P.step,0),dx=T.x-car.p.x,dz=T.z-car.p.z;let vt=30;for(let j=0;j<22;j++)vt=Math.min(vt,Math.sqrt(5/Math.max(Math.abs(P.k[P.w(this.u+j)]),1e-4)+8*j*P.step));this.steer=clamp(Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz)*2.6,-1,1);this.analog=1;this.gas=car.speed<vt?.9:0;this.brake=car.speed>vt+1?.7:0;this.hand=0;return}
      if(time<.1){this.st=0;this.log=''}if(car.v.length()<1&&time>3){if(++this.st>180){this.st=0;this.log=(this.log||"")+` stuck at ${car.i}`;act('reset')}}else this.st=0;
      const r=route,sp=car.speed,fk=window.forkTest&&r.forkAt(car.i+(car.o.f?0:25)),F=fk&&r.forks[fk-1],T=r.spot((car.o.s??car.i)+(5+sp*.55)/r.step*(F?F.scale:1),0,F&&r.forkAt((car.o.s??car.i)+(5+sp*.55)/r.step*F.scale)?fk:0,this.so=this.so||{}),f=car.f||{x:r.tx[car.i],z:r.tz[car.i]};let vt=60;for(let j=0;j<45;j++)vt=Math.min(vt,Math.sqrt((F?5.5:7)/Math.max(Math.abs(F&&F.j(car.i)+j>=0?F.k[Math.min(F.n-1,Math.round(F.j(car.i))+j)]:r.k[r.w(car.i+j)]),1e-4)+12*j*r.step));if(car.S!==SPEC){const l=r.spot(((car.o.s??car.i)+(4+sp*.30)/r.step),0,0,this.so);const w=r.w(Math.round((car.o.s??car.i)+(4+sp*.30)/r.step)),q=r.line?r.line[w]:0;T.x=l.x-r.tz[w]*q;T.z=l.z+r.tx[w]*q;vt=PACE.top;for(let j=0;j<70;j++){const v=cornering((r.lk0||r.k)[r.w(car.i+j)],.97);vt=Math.min(vt,Math.sqrt(v*v+2*PACE.brake*.9*j*r.step))}this.nitro=vt>sp+12?1:0}else this.nitro=vt>sp+14&&!this.idle?1:0;this.gas=sp<vt?1:0;this.brake=sp>vt+1?.8:0;const dx=T.x-car.p.x,dz=T.z-car.p.z;this.hand=0;this.back=0;this.analog=1;this.steer=clamp(Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz)*(car.S===SPEC?3.2:8),-1,1)};
    let worst=0;while(t<secs&&state!=='done'){if(show||cool!=null)showtime(1/60);logic(1/60);if(replay&&(t*60|0)%5===0)model.update(car,{brake:0,lights});if(window.onStep)window.onStep(t);if(race)race.P.update(1/60,race.me.s,race.all,700);t+=1/60;if((t*60|0)%4===0){const a=performance.now();world.update(car.p.x,car.p.z,car.i,1);worst=Math.max(worst,performance.now()-a)}}return `${state} after ${time.toFixed(1)} s, at ${car.i} of ${route.n}, slowest world piece ${worst.toFixed(0)} ms, pieces ${world.chunks.size}+${world.cells.size}`+(inp.log||'')+(race?' | '+race.order().map(c=>`${c.name} ${c.end!=null?c.end.toFixed(1):((race.goal()-c.s)*route.step|0)+' m left'}`).join(', '):'')},opt,get car(){return car},get route(){return route},get state(){return state},get race(){return race},look(b){back=b;inp.back=b},get room(){return room},get info(){return R.info.render},inp,TIMES,U,get mirror(){return mirror},get fx(){return fx},async go(o,at,v,secs=1.2,drv){window.__hold=1;Object.assign(opt,o);setQuality();if(o.trip||o.swap!==undefined||!world)await loadTrip();else setTime();if(v===-1){document.body.dataset.state='menu';for(let i=0;i<3;i++){orbit=at||0;camera(.01);setFov(42);fov=42}draw(.016);R.info.autoReset;return 1}
    view=v;drive();state='drive';hud.msg('');const i=Math.round(at);car.reset(i,0);while(world.update(car.p.x,car.p.z,car.i,20)>0);const sp=drv??20;car.v.set(route.tx[i]*sp,0,route.tz[i]*sp);car.wh.forEach(h=>h.om=sp/SPEC.R);car.gear=4;time=12;for(let t=0;t<secs;t+=1/60){const r=route,k=r.w(car.i+Math.round((5+car.speed*.5)/r.step)),dx=r.x[k]-car.p.x,dz=r.z[k]-car.p.z,f=car.f||V(r.tx[i],0,r.tz[i]);inp.update=function(){this.gas=.7;this.brake=0;this.hand=0;this.analog=1;this.steer=clamp(Math.atan2(f.x*dz-f.z*dx,f.x*dx+f.z*dz)*3,-1,1)};logic(1/60);camera(1/60)}fov=cam.fov;R.info.reset();draw(1/60);return R.info.render.calls+' draws '+R.info.render.triangles+' triangles'},get world(){return world},see(){snap();R.info.reset();draw(1/60);return R.info.render.calls},shot(p,l){cam.position.set(...p);cam.up.set(0,1,0);cam.lookAt(...l);cam.fov=55;cam.updateProjectionMatrix();dome.position.copy(cam.position);R.info.reset();if(Q[opt.quality].post)shine(0);R.render(scene,cam);return R.domElement.toDataURL('image/jpeg',.85)},snap(){draw(.016);return R.domElement.toDataURL('image/jpeg',.85)}};
start();
