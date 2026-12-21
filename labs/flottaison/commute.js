import {berths,connected,resident} from './drift.js'

// Build shortest paths only when the city or the shift changes. A shared
// route cache avoids searching the same path for each member of a family.
export function journeys(g,connections){
 const active=connected(g),homes=berths(g),paths=new Map()
 const graph=new Map(active.map(p=>[p.id,[]]))
 for(const e of connections){
  const {a,b}=e.link
  if(!graph.has(a)||!graph.has(b))continue
  graph.get(a).push({e,to:b,back:false})
  graph.get(b).push({e,to:a,back:true})
 }
 function find(a,b){
  const key=a+','+b
  if(paths.has(key))return paths.get(key)
  const queue=[a],visited=new Map([[a,[]]])
  for(const id of queue){
   if(id===b)break
   for(const edge of graph.get(id))if(!visited.has(edge.to)){
    visited.set(edge.to,[...visited.get(id),edge]);queue.push(edge.to)
   }
  }
  paths.set(key,visited.get(b))
  return paths.get(key)
 }
 const workplaces=[['dock','harbour','salvage'],['foundry','store','crane'],['clinic','water'],['lab','power'],['farm','kitchen','home']]
 const list=[]
 for(const r of g.sea.crew){
  const {job,ill,sleeping}=resident(g,r)
  if(ill||sleeping)continue
  const home=homes[r.id-1]||active[0]
  const choices=active.filter(q=>q!==home&&workplaces[job].includes(q.type))
  const work=choices[r.id%choices.length]||active.find(q=>q!==home)
  if(!work)continue
  const route=find(home.id,work.id)
  if(route?.length)list.push({id:r.id,family:r.family,job,route})
  if(list.length===120)break
 }
 return list
}

// Cross each span along its deformed deck. At intermediate berths people
// skirt the building along the outer rim, rather than passing through it.
export function walk(r,time,objects,point){
 const n=r.route.length,cycle=n*2-1
 const phase=(time*.28+r.id*.723)%(2*cycle+.65)
 const step=Math.min(cycle-1e-6,phase>cycle+.65?2*cycle+.65-phase:phase)
 r.working=phase>=cycle&&phase<=cycle+.65
 const k=Math.floor(step),v=step-k,i=k>>1
 const {e,back,to}=r.route[i]
 if(k%2===0){
  point.lerpVectors(e.start,e.end,back?1-v:v)
  point.y-=e.sag*4*v*(1-v)
 }else{
  const next=r.route[i+1],a=back?e.start:e.end,b=next.back?next.e.end:next.e.start
  const origin=objects.get(to).deck.position
  const angle=Math.atan2(a.z-origin.z,a.x-origin.x)
  const delta=Math.atan2(b.z-origin.z,b.x-origin.x)-angle
  const theta=angle+v*Math.atan2(Math.sin(delta),Math.cos(delta))
  const radius=(1-v)*Math.hypot(a.x-origin.x,a.z-origin.z)+v*Math.hypot(b.x-origin.x,b.z-origin.z)
  point.set(origin.x+radius*Math.cos(theta),a.y+(b.y-a.y)*v,origin.z+radius*Math.sin(theta))
 }
 point.y+=.018*Math.sin(time*8+r.id)
}
