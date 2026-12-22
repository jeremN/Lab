import {cell,sector,coord,homes,sites,build,rescue,deliver,total,take,capacity,connected,load,kg} from './drift.js'
import {climate} from './archipelago.js'

const row=id=>Math.floor(id/6)
const column=id=>coord(id).charCodeAt(0)-65
export const basin=id=>Math.floor(id/36)
export function hazard(g,id,turn=g.turn){
 const {temperature,front}=climate(g,id,turn)
 const cyclone=sector(g,id).cyclone
 const severity=(cyclone?5:0)+Math.max(0,4-temperature,temperature-32)/6+(front===2?1:0)
 return {temperature,severity,cyclone}
}
// Evaluate the six landfalls in each adjacent basin. Cost includes the
// temperature at arrival, crossing duration and the projected path there.
export function passage(g,i){
 const c=g.society.cities[i],start=c.id,y=row(start),x=column(start)
 const depart=g.turn+(3-(g.turn+i)%3)%3
 let best=null
 for(const sign of [-1,1]){
  const target=sign===1?(basin(start)+1)*6:basin(start)*6-1
  if(target<0||target>=24)continue
  if(c.heading&&sign!==c.heading&&basin(start)+c.heading>=0&&basin(start)+c.heading<4)continue
  const steps=Math.abs(target-y)
  let routes=[{x,ids:[start],cost:0}]
  for(let n=1;n<=steps;n++){
   const choices=new Map()
   for(const path of routes)for(const offset of [0,-1,1]){
    const next=path.x+offset
    if(next<0||next>5)continue
    const ids=path.ids.slice()
    let cost=path.cost
    if(offset)ids.push(cell(next,y+sign*(n-1)))
    ids.push(cell(next,y+sign*n))
    for(let k=path.ids.length;k<ids.length;k++){
     const risk=hazard(g,ids[k],depart+3*(k-1))
     cost+=1+risk.severity*(n===steps&&k===ids.length-1?3:1)
    }
    if(!choices.has(next)||cost<choices.get(next).cost)choices.set(next,{x:next,ids,cost})
   }
   routes=[...choices.values()]
  }
  for(const path of routes){
   const cost=path.cost
   if(!best||cost<best.cost)best={...path,cost,sign,depart}
  }
 }
 return best
}
export function migrate(g,i,notes){
 if((g.turn+i)%3)return
 const c=g.society.cities[i],from=basin(c.id)
 const route=passage(g,i)
 c.id=route.ids[1]
 c.heading=route.sign
 if(basin(c.id)!==from)notes.push('Passage vers '+coord(c.id))
}
export function encounter(g,i){
 const c=g.society.cities[i]
 if(!c||g.end||c.id!==g.sea.id||g.world.skirmish||g.ocean.raid)return null
 const distress=c.stock<=6||hazard(g,c.id).severity>=2
 const room=homes(g)-g.people
 const goods=[2,0,2,0][i]
 const available=connected(g).reduce((n,p)=>n+Math.max(0,Math.floor((capacity(g,p)-load(p))/kg[goods])),0)
 return {goods,distress,
  trade:c.stock>=3&&total(g,1)>=1&&available>=3&&g.turn>=c.due,
  rescue:distress&&c.helped!==g.turn?Math.max(0,Math.min(6,c.people-12,room)):0,
  merge:!c.joined&&(c.ally||c.relation>=3)&&c.people>=24&&room>=-12&&sites(g).length>0}
}
export function rendezvous(g,i,action){
 const state=encounter(g,i)
 if(!state||!['trade','rescue','merge'].includes(action)||!state[action])return false
 const c=g.society.cities[i]
 if(action==='trade'){
  take(g,1,1)
  deliver(g,state.goods,3)
  c.stock-=3;c.due=g.turn+3
  g.ocean.trade+=3
 }else if(action==='rescue'){
  const saved=rescue(g,state.rescue)
  c.people-=saved;c.helped=g.turn
  g.sea.trust++
 }else{
  const {x,z}=sites(g)[0]
  const copy={...g,mode:'sandbox'}
  const p=build(copy,'tower',x,z)
  if(!p)return false
  g.seq=copy.seq
  c.people-=rescue(g,12)
  g.sea.mergers++;c.joined=true
 }
 c.relation=Math.min(10,c.relation+1)
 return true
}
