// Kimihurura, from a friend's drive of December 2026: the low stone wall and the restaurants under tall trees on KG 28 Avenue, the round
// park with its pines and steel rail, the clipped hedge, the glass office with blue bars and the orange wall on KG 4 Avenue.
// Streets, bends and house outlines follow the map. Which restaurant stands where is our guess, and their real names are left out.
import {hash} from './route.js';
import {roadside,lin,WHITE,GREY,STEEL,TILE,RED,CREAM,DARK,WOOD,STONE,HEDGE,LIME} from './roadside.js';
import {isKimihurura} from './where.js';
export function kimihurura(world,Geo,{words}){const r=world.r;if(!world.city||!isKimihurura(r))return[];
  const{F,dx,dz,gable,sign,few,take,pt,ang,gy,clear,lot,plant,wall,hedge,done}=roadside(world,Geo,words);
  // ---- the corner after the two right turns: the low stone wall, wild green on top of it
  wall('kimiwall',262,296,1.1,-(r.hw+3.4),STONE);for(let k=0;k<(few?10:24);k++)plant(['avocado','gum','avocado'][k%3],263+k*1.4,-(r.hw+6.4+hash(k,31)*4),.42+.3*hash(k,32),k,.85);
  // ---- KG 28 Avenue: restaurants in garden houses, on the right; a hedge, a wooden roof over the gate, a pale board with one word
  const SPOTS=[[306,'RESTAURANT','#7a2f22',RED],[322,'COFFEE','#3d2a1e',TILE],[341,'GRILL','#20262a',RED],[358,'KIDS CLUB','#1f6b66',TILE],[373,'HOTEL','#1f3f63',RED],[389,'BISTRO','#5a2438',TILE]];
  SPOTS.forEach(([i,t,c,ro],k)=>{for(let j=-4;j<=5;j++)for(const l of[9,17,25]){const p=pt(i+j,r.hw+l);take(p[0]-dx,p[1]-dz,9)}const w=16+hash(k,33)*5,b=lot(i,r.hw+14.5+hash(k,34)*2,w,10.5,6.6,'terrace',{floors:2,edge:WHITE});gable(b.p,b.y+6.6,2.5,ro,WHITE,1);
    // the gate: four posts and a flat roof of beams
    const g=i-4,l=r.hw+4.6,a=ang(g),p=pt(g,l),y=gy(g,l),co=Math.cos(a),si=Math.sin(a);clear(p[0],p[1],5);for(const u of[-1.7,1.7])for(const v of[-1,1])F.box(p[0]+co*u-si*v,y-.3,p[1]+si*u+co*v,.18,3.1,.18,a,WOOD);for(let j=0;j<8;j++){const u=-1.9+j*.54;F.box(p[0]+co*u,y+2.8,p[1]+si*u,.12,.16,2.9,a,WOOD)}
    hedge(i-3,i+4,r.hw+3.6,.95,k%2?LIME:HEDGE);
    // the board stands across the road, so that drivers can read it; plain on both sides
    const q=pt(i+4.6,r.hw+3.5),h=gy(i+4.6,r.hw+3.5);F.box(q[0],h-.2,q[1],.14,2.6,.14,ang(i+4.6),DARK);F.box(q[0],h+2.3,q[1],.2,1.15,3.1,ang(i+4.6),lin(k%2?'#e9e6dc':c));{const an=ang(i+4.6),nx=-Math.cos(an),nz=-Math.sin(an),e=(v,o=.17)=>[q[0]+nx*o-Math.sin(an)*v,q[1]+nz*o+Math.cos(an)*v];sign(t,e(-1.4),e(1.4),h+2.5,.75,k%2?c:'#f4efe2')}});
  // ---- the round park: a steel rail and tall pines on the left, a clipped hedge and feathery trees on the right
  for(let i=506;i<655;i++){const l=-(r.hw+1.5),p=pt(i+.5,l),y=gy(i+.5,l);for(const o of[.62,.84])F.box(p[0],y+o,p[1],4.12,.12,.09,ang(i+.5),o>.7?STEEL:WHITE);{const q=pt(i,l);F.box(q[0],y-.2,q[1],.12,1.2,.12,ang(i),GREY)}}
  for(let i=506;i<655;i+=few?2.6:1.1){const k=i*3.1|0;plant(hash(k,41)<.55?'cypress':hash(k,41)<.8?'gum':'avocado',i,-(r.hw+5+hash(k,42)*13),1+.55*hash(k,43),k,.74,1)}
  hedge(508,652,r.hw+3,.75);for(let i=508;i<652;i+=few?3.4:1.5){const k=i*2.7|0;plant(hash(k,44)<.55?'gum':hash(k,44)<.8?'avocado':'cypress',i,r.hw+5.4+hash(k,45)*4,.85+.4*hash(k,46),k,.8)}
  for(let i=516;i<650;i+=17)plant('grass',i,r.hw+4,1.1,i,1.1);
  // ---- after the park: royal palms, the glass office with the blue bars, the orange wall, white offices behind it
  {const b=lot(672,r.hw+27,34,18,14,'bluebars',{floors:4,edge:DARK,top:DARK});void b;hedge(662,684,r.hw+3.2,.7)}
  wall('orangewall',686,726,2,r.hw+4.2,CREAM);for(let i=656;i<744;i+=5){plant('palm',i,r.hw+(i>=686&&i<726?6.6:4.4),.86+.2*hash(i,51),i);if(i%2)plant('palm',i+2,-(r.hw+3.6),.8+.2*hash(i,52),i)}
  lot(706,r.hw+34,38,16,14,'whitebands',{floors:4,edge:WHITE,top:WHITE});for(let k=0;k<(few?6:14);k++)plant('avocado',688+k*2.6,r.hw+9+hash(k,53)*5,.7+.3*hash(k,54),k,.9);
  return done()}
