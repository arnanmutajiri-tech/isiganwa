// KG 7 Avenue in Kacyiru, from a friend's clip of December 2026: royal palms on a green strip, big garden trees over brick walls, a white
// steel fence with yellow green bushes. The offices along it are the outlines and heights of the map.
import {hash} from './route.js';
import {roadside,WHITE,CREAM,LIME} from './roadside.js';
import {isKacyiru} from './where.js';
export function kacyiru(world,Geo,{words}){const r=world.r;if(!world.city||!isKacyiru(r))return[];
  const{F,few,pt,ang,gy,clear,plant,wall,hedge,done}=roadside(world,Geo,words),l=r.hw+4.1;
  const open=i=>[0,1].some(k=>r.open[r.w(i+k)*2+1]);const parts=(i0,i1,f)=>{for(let a=i0;a<i1;){if(open(a)){a++;continue}let b=a;while(b<i1&&!open(b))b++;if(b-a>2)f(a,b);a=b+1}};
  parts(14,62,(a,b)=>wall('bricks',a,b,1.7,l,CREAM));parts(62,84,(a,b)=>hedge(a,b,l-.6,.85));
  // the white fence: two rails and a bar every half metre, bushes behind it
  parts(84,128,(a,b)=>{for(let i=a;i<b;i++){const m=pt(i+.5,l),y=gy(i+.5,l),an=ang(i+.5);for(const h of[.25,1.55])F.box(m[0],y+h,m[1],4.1,.08,.06,an,WHITE);for(let k=0;k<(few?6:9);k++){const p=pt(i+(k+.5)/(few?6:9),l);F.box(p[0],y-.1,p[1],.05,1.85,.05,an,WHITE)}const q=pt(i,l);F.box(q[0],y-.3,q[1],.16,2.2,.16,an,WHITE)}hedge(a,b,l+1.2,1.25,LIME)});
  parts(130,184,(a,b)=>wall('bricks',a,b,1.5,l,CREAM));parts(218,274,(a,b)=>hedge(a,b,l-.6,.8));
  for(let i=10;i<276;i+=few?6:3.4){const k=i*2.3|0;if(i>186&&i<217||open(i|0))continue;plant(hash(k,81)<.66?'avocado':hash(k,81)<.86?'gum':'palm',i,r.hw+7+hash(k,82)*5,.9+.45*hash(k,83),k,.8)}
  return done()}
