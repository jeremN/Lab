import {worksSeason,garden} from './megas.js'
import {harvestLoss} from './air.js'
import {affinity,nation} from './commonwealth.js'
const {min,max,floor}=Math
export const monuments=['Aiguilles de Borée','Forum solaire','Lunarium','Voiles de Nérée','Jardins suspendus','Portique des vents']
export const policies=['Équilibre','Mécaniser','Dépolluer','Bâtir au large','Reconstruire']
export function priority(c,n){
 if(!c||!Number.isInteger(n)||!policies[n])return
 ;(c.region??={}).policy=n
}
// One bounded ledger per city. Processed grain is counted only in the silo
// until consumed locally or delivered. No population is duplicated offshore.
export function territoriesSeason(w,g){
 const total=g.logistics={flights:[],ships:[],harvest:0,aid:0,rigs:0,airports:0,offshore:0,losses:0}
 const active=g.cities.filter(c=>c.pop&&c.depot)
 const index=new Map(active.map(c=>[c.k,c]))
 for(const c of g.cities)if(!index.has(c.k)&&c.region){c.region.air=false;c.region.fire=0;delete c.region.samples;delete c.region.spoiled}
 for(const c of active){
  const k=c.k,d=c.depot,r=c.region??={},choice=r.policy||0
  const spent=cost=>{if(d.steel<cost)return false;d.steel-=cost;return true}
  r.fire=max(0,(r.fire||0)-1)
  r.works=max(0,(r.works||0)-1)
  if(d.damage<r.damage)r.works=3
  const drought=c.water<24||c.desert
  const fire=drought&&g.waterways?.cover[k]>12&&(w.turn*19+k)%43===0
  const flood=c.flood&&!c.dam&&(w.turn+k)%7===0
  const surge=c.port&&c.storm&&(w.turn+k)%11===0
  if(fire||flood||surge||c.shock===w.turn){
   r.event=fire?'Incendie':flood?'Crue':surge?'Submersion':'Séisme';r.since=w.turn
   if(fire){r.fire=3;g.waterways.cover[k]=max(0,g.waterways.cover[k]-19)}
   if(surge&&r.sea)r.sea--
   if(c.shock!==w.turn)d.damage=min(d.blocks,d.damage+1)
   const loss=min(c.grain,1+floor(c.pop/9))
   c.grain-=loss;total.losses+=loss
  }else if(choice===4&&d.damage&&spent(2)){
   d.damage--;r.works=3
  }
  r.damage=d.damage
  const blocks=d.blocks-d.damage
  d.housing=24+7*blocks
  r.air=c.pop>=30&&blocks>=4&&c.skill>=2&&!r.fire&&!c.storm
  r.metro=c.pop>=75&&blocks>=9&&c.skill>=3
  if(r.air)total.airports++
 }
 worksSeason(g,active)
 for(const c of active){
  const k=c.k,d=c.depot,r=c.region,choice=r.policy||0
  const spent=cost=>{if(d.steel<cost)return false;d.steel-=cost;return true}
  const blocks=d.blocks-d.damage,drought=c.water<24||c.desert
  const clean=choice===2&&g.currents&&g.waterways&&spent(1)
  if(clean){
   g.currents.haze[k]=max(0,g.currents.haze[k]-14)
   g.waterways.cover[k]=min(100,g.waterways.cover[k]+6)
  }
  r.sea=r.sea||0
  if(c.port&&c.skill>=3&&blocks>=5&&r.sea<3&&!c.storm&&
   (choice===3||(!choice&&r.metro&&d.steel>=12&&(w.turn+k)%5===0))&&spent(5))r.sea++
  total.offshore+=r.sea
  r.machines=c.skill&&c.harvest>0&&!r.fire&&c.power?.balance>=-8?
   min(choice===1?4:2,floor(blocks/2)+(choice===1?1:0)):0
  if(r.machines>2&&!spent(1))r.machines=2
  total.rigs+=r.machines
  if(g.currents&&!clean)g.currents.haze[k]=min(100,g.currents.haze[k]+r.machines)
  const farms=r.machines*(drought?1:2)
  const lost=harvestLoss(r,g.currents?.haze[k]||0,farms)
  r.yield=min(500-c.grain,farms-lost+garden(c)+(c.storm?0:r.sea*2))
  c.grain+=r.yield;total.harvest+=r.yield
  r.silo=r.silo||0
  r.milled=min(max(0,c.grain-2*c.pop),r.machines*2,24-r.silo)
  c.grain-=r.milled;r.silo+=r.milled
  r.local=min(r.silo,max(0,c.pop-c.grain))
  c.grain+=r.local;r.silo-=r.local
  r.sent=0;r.received=0
 }
 const deliver=(a,b,capacity,log)=>{
  const delay=max(a.urban?.delay||0,b.urban?.delay||0)
  const n=min(max(1,capacity-delay),a.region.silo,max(0,b.pop*2-b.grain))
  if(!n)return
  a.region.silo-=n;a.region.sent+=n;b.grain+=n;b.region.received+=n
  total.aid+=n;g.traded=(g.traded||0)+n;log.push([a.k,b.k,n])
 }
 // Ships use surveyed lanes. Air bridges reach isolated runways after sea aid.
 for(const l of Object.values(g.roads||{})){
  if(l.kind!=='mer')continue
  const a=index.get(l.a),b=index.get(l.b)
  if(!a?.port||!b?.port||a.storm||b.storm||affinity(g,a,b)<=-12)continue
  deliver(a,b,6,total.ships);deliver(b,a,6,total.ships)
 }
 const airports=active.filter(c=>c.region.air)
 const needs=airports.filter(c=>c.grain<c.pop*2).sort((a,b)=>a.grain/a.pop-b.grain/b.pop)
 for(const a of airports){
  if(!a.region.silo||!needs.length)continue
  const b=needs.find(c=>c!==a&&c.grain<c.pop*2&&affinity(g,a,c)>-12)
  if(b)deliver(a,b,3,total.flights)
 }
}
