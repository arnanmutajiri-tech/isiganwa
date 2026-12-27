// Tour of Rwanda: five races in a row. Points for every place, and the first three go on to the next stage.
// Medals: the first three get one, on each road and for each level.
export const STAGES=['remera','city','musanze','gisenyi','final'],POINTS=[10,8,6,4,2,1],MEDALS=['','Gold','Silver','Bronze'];
// the last stage: the Bugesera final when it is open to this player, the Airport road until then
export const endWith=id=>{STAGES[4]=id};
export class Tour{
  constructor(mem){this.mem=mem;this.all=mem.get('tour',{})} // level > {leg, pts: name > points, best: medal}
  of(skill){return this.all[skill]||(this.all[skill]={leg:0,pts:{},best:0})}
  road(skill){return STAGES[Math.min(this.of(skill).leg,STAGES.length-1)]}
  restart(skill){const t=this.of(skill);t.leg=0;t.pts={};this.mem.set('tour',this.all)}
  table(skill){return Object.entries(this.of(skill).pts).sort((a,b)=>b[1]-a[1]||(a[0]==='You'?-1:0))}
  // names in the order they came in. Only counts if you are in the first three
  add(skill,names){const t=this.of(skill),place=names.indexOf('You')+1;if(t.leg>=STAGES.length)this.restart(skill);if(place>3)return{ok:false};names.forEach((n,i)=>t.pts[n]=(t.pts[n]||0)+(POINTS[i]||0));t.leg++;const over=t.leg>=STAGES.length,rank=this.table(skill).findIndex(e=>e[0]==='You')+1;if(over&&rank<4&&(!t.best||rank<t.best))t.best=rank;this.mem.set('tour',this.all);return{ok:true,over,rank,points:POINTS[place-1]}}
}
// road > level > 1 gold, 2 silver, 3 bronze. Wins from before the medals count as gold
export function medals(mem){let m=mem.get('medals',null);if(!m){m={};const w=mem.get('won',{});for(const id in w)m[id]={[w[id]-1]:1};mem.set('medals',m)}return m}
export function award(mem,m,road,skill,place){if(place>3)return 0;const r=m[road]||(m[road]={});if(r[skill]&&r[skill]<=place)return 0;r[skill]=place;mem.set('medals',m);return place}
