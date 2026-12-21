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
