import {affinity,nation,knows,pact} from './commonwealth.js'
import {delta,index} from './freight.js'
const {min,max,ceil,floor}=Math
export const names={ore:'minerai',oil:'pétrole',steel:'acier'}
export const works=['Piste','Route','Autoroute','Rail']
export function depot(c){
 return c.depot??={ore:3,oil:5,steel:2,vein:140+c.k%147,well:80+c.k%121,
  blocks:0,housing:0,damage:0}
}
export function lineId(a,b){return min(a,b)*4608+max(a,b)}
export function link(g,a,b){return g.roads?.[lineId(a,b)]}
export function capacity(g,a,b){
 const l=link(g,a.k,b.k)
 const delay=max(a.urban?.delay||0,b.urban?.delay||0)
 return -delay+Number(g.societies?.[nation(a)]?.culture===2)*2+[8,12,17,24][l?.level||0]+(affinity(g,a,b)>=12?2:0)+(g.epoch?.blocs[pact(nation(a),nation(b))]===1?3:0)
}
export function crossing(a,b,h){
 const dx=delta(b%96,a%96),dy=floor(b/96)-floor(a/96)
 let sea=0
 for(let i=1;i<16;i++){
  const t=i/16
  if(h[index(a%96+t*dx,floor(a/96)+dy*t)]<=0)sea++
 }
 return sea>5?'mer':sea?'pont':'terre'
}
export function extract(g,links){
 g.roads??={}
 g.freight=[]
 for(const c of g.cities){
  const d=depot(c)
  d.output=0
  if(!c.pop)continue
  const factor=g.directives?.[c.k]==='reserve'?0:c.policy==='clean'?1:2
  const ore=min(d.vein,42-d.ore,!factor||c.k%4===0?0:factor+c.skill)
  const oil=min(d.well,36-d.oil,!factor||c.k%3===0?0:factor+Number(!!c.port))
  d.ore+=max(0,ore);d.vein-=max(0,ore)
  d.oil+=max(0,oil);d.well-=max(0,oil)
 }
 for(const [i,c] of g.cities.entries()){
  if(!c.pop)continue
  for(const key of ['oil','ore','steel']){
   const d=c.depot
   if(d[key]>=3)continue
   const other=links[i].find(q=>q.pop&&affinity(g,c,q)>-12&&q.depot[key]>=7)
   if(!other)continue
   const l=link(g,c.k,other.k)
   const price=g.epoch?.prices[key]||1
   const n=min(other.depot[key]-4,max(1,floor((80+(c.firm?.fund||0))/price)),key==='oil'&&l?.pipe?6:l?.level?4:2)
   d[key]+=n;other.depot[key]-=n
   g.freight.push([other.k,c.k,n,key])
  }
 }
}
export function build(w,h){
 const g=w.globe,map=new Map(g.cities.map(c=>[c.k,c]))
 for(const c of g.cities){
  if(!c.pop)continue
  const d=c.depot
  const cost=knows(g,c,1)?1:2
  const state=g.societies[nation(c)]
  const units=min(ceil(c.pop/24)+Number(state.culture===4),floor(d.ore/cost),max(0,36-d.steel),state.movement==='Grèves'?0:c.power.balance<0?1:3)
  d.output=units;d.ore-=cost*units;d.steel+=units
  if(d.damage&&d.steel>=2&&c.shock!==w.turn){d.damage--;d.steel-=2}
  const target=min(12,floor(c.pop/7)+Number(c.grain>c.pop*3))
  if(d.blocks<target&&c.grain>c.pop+2&&d.steel>=3){
   d.steel-=3;c.grain-=2;d.blocks++;d.started=w.turn
  }
  d.housing=24+max(0,d.blocks-d.damage)*7
 }
 for(const [a,b,n,key] of [...g.routes,...g.freight]){
  const source=map.get(a),dest=map.get(b)
  if(!source||!dest||a===b)continue
  const id=lineId(a,b)
  const l=g.roads[id]??={a,b,kind:crossing(a,b,h),level:0,flow:0,oil:0}
  l.flow+=n;l.last=w.turn
  if(key==='oil')l.oil+=n
  const d=source.depot
  const cost=(l.kind==='pont'?4:2)+l.level
  if(l.level<3&&l.flow>=[6,25,60][l.level]&&d.steel>=cost){
   l.level++;d.steel-=cost
  }
  if(!l.pipe&&l.oil>=6&&d.steel>=3){l.pipe=true;d.steel-=3}
  if(!l.grid&&l.level&&d.steel>=2){l.grid=true;d.steel-=2}
  l.metro=l.level>=2&&source.depot.blocks+dest.depot.blocks>=10&&l.kind!=='mer'
 }
}
