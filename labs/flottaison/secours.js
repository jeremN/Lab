import {pier,transfer,span,connected} from './drift.js'
import {evacuate} from './society.js'

export function railLink(g,a,b){
 return !a.away&&!b.away&&a.flood!==4&&b.flood!==4&&span(a,b)<2.1&&
  Math.min(g.urban.blocks[a.id]?.stage||0,g.urban.blocks[b.id]?.stage||0)>=3&&(a.id+b.id)%3!==0
}
// Calculate each transfer from the same snapshot. A wet deck cannot
// transmit newly received water across a second joint in the same shift.
export function runoff(g,notes){
 const online=new Set(connected(g)),inflow=new Map(),remaining=new Map()
 let lifted=0,moved=0,evacuated=0
 for(const p of g.docks){
  if(p.away||p.flood===4)continue
  let water=p.wash||0
  if(p.defense===5&&online.has(p)&&!p.fire){
   if(p.flood)p.flood--
   lifted+=Math.min(water,4);water=Math.max(0,water-4)
  }
  remaining.set(p,water)
 }
 for(const e of g.links){
  if(e.broken)continue
  let a=pier(g,e.a),b=pier(g,e.b)
  if(!remaining.has(a)||!remaining.has(b))continue
  if(g.storm.closed&&(a.defense===3||b.defense===3))continue
  if(remaining.get(b)>remaining.get(a))[a,b]=[b,a]
  if(remaining.get(a)-remaining.get(b)>=2){
   remaining.set(a,remaining.get(a)-1)
   inflow.set(b,(inflow.get(b)||0)+1)
  }
  if(!railLink(g,a,b)||!online.has(a)||!online.has(b))continue
  if(a.stock[2]<b.stock[2])[a,b]=[b,a]
  if(a.stock[2]>b.stock[2]+1&&transfer(g,a,b,2))moved++
 }
 for(const [p,left] of remaining){
  const water=left+(inflow.get(p)||0)
  p.wash=Math.min(12,Math.max(0,water-1))
  if(water>=3&&p.id!==1){
   if(!g.society.shelters.includes(p.id)&&evacuate(g,p))evacuated++
   p.flood=Math.min(3,(p.flood||0)+1)
   p.damage=Math.min(10,p.damage+1)
  }
 }
 if(lifted)notes.push('Pompage · '+lifted+' unités')
 if(moved)notes.push('Monorail · '+moved+' livraisons de vivres')
 if(evacuated)notes.push('Évacuation · '+evacuated+' quartiers')
}

// A rescue cutter follows existing moorings, never crossing a sunken hull.
export function castaways(g,notes){
 if(g.society.response===2){
  const stranded=g.docks.filter(p=>p.adrift>0).sort((a,b)=>b.adrift-a.adrift)
  const rescue=stranded.find(p=>tow(g,p))
  if(rescue)notes.push('Remorquage · nº '+rescue.id)
 }
 const online=new Set(connected(g))
 for(const p of g.docks){
  if(online.has(p)||p.away||p.flood===4){p.adrift=0;continue}
  p.adrift=Math.min(9,(p.adrift||0)+1)
  if(p.adrift===1)notes.push('Signal de détresse · nº '+p.id)
  if(p.adrift>=3)p.damage=Math.min(10,p.damage+1)
  if(p.adrift>=3||g.society.response===1){
   if(['tower','home'].includes(p.type)&&!g.society.shelters.includes(p.id)){
    evacuate(g,p);notes.push('Foyers évacués · nº '+p.id)
   }
  }
 }
}
export function tow(g,p){
 if(!g.docks.includes(p)||p.away||p.flood===4||g.sea.fuel<2)return false
 const online=new Set(connected(g))
 if(online.has(p))return false
 const route=new Map([[p,null]])
 for(const current of route.keys()){
  if(online.has(current)){
   g.sea.fuel-=2
   for(let q=current;route.get(q);){
    const {edge,from}=route.get(q)
    edge.broken=false;edge.stress=0
    from.adrift=0;from.flood=0;from.wash=0;from.damage=Math.min(4,from.damage)
    q=from
   }
   return true
  }
  for(const edge of g.links){
   if(edge.a!==current.id&&edge.b!==current.id)continue
   const other=pier(g,edge.a===current.id?edge.b:edge.a)
   if(other&&!other.away&&other.flood!==4&&!route.has(other))route.set(other,{edge,from:current})
  }
 }
 return false
}
