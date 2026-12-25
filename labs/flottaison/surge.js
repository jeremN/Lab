import {shear} from '../shared/swell.js'
import {driftContact} from '../shared/drift-contact.js'

// Resolve one simultaneous round at a time. A severed line passes only
// part of its load to the remaining ties at each end, never to itself.
export function surge(g,risk,angle,strength){
 const dx=Math.cos(angle),dz=Math.sin(angle)
 const docks=new Map(g.docks.map(p=>[p.id,p]))
 const rows=new Map(risk.map(r=>[r.id,r])),debris=[],failures=[]
 const hulls=risk.map(r=>docks.get(r.id))
 const lines=[]
 for(const e of g.links){
  if(e.broken||!rows.has(e.a)||!rows.has(e.b))continue
  const a=docks.get(e.a),b=docks.get(e.b),x=b.x-a.x,z=b.z-a.z
  const length=Math.max(.01,Math.hypot(x,z)),incidence=Math.abs(x*dx+z*dz)/length
  const u=Math.max(0,rows.get(e.a).force),v=Math.max(0,rows.get(e.b).force)
  const bending=shear(rows.get(e.a).energy,rows.get(e.b).energy,length)
  const load=bending*(e.welded?1.3:.55)+Math.max(u,v)*(.92+.19*incidence)+.6*Math.abs(u-v)+
    Math.max(0,length-1)*1.24+.12*(a.damage+b.damage)
  lines.push({e,load,limit:strength(g,e)+2,round:null})
 }
 let round=0
 const sent=new Set()
 while(true){
  const snapped=lines.filter(({e,load,limit,round})=>round===null&&
   (load>limit||rows.get(e.a).sinks||rows.get(e.b).sinks))
  if(!snapped.length)break
  const released=new Map()
  for(const line of snapped){
   const {e,load,limit}=line
   line.round=round;failures.push(e)
   for(const id of [e.a,e.b])released.set(id,(released.get(id)||0)+.17*Math.min(limit,load))
  }
  const survivors=lines.filter(l=>l.round===null),degree=new Map()
  for(const {e} of survivors)for(const id of [e.a,e.b])degree.set(id,(degree.get(id)||0)+1)
  for(const line of survivors)for(const id of [line.e.a,line.e.b])
   line.load+=(released.get(id)||0)/degree.get(id)
  // One loose assembly per source hull, with a bounded travel budget.
  for(const id of [...released.keys()].sort((a,b)=>a-b)){
   if(sent.has(id))continue
   sent.add(id)
   const p=docks.get(id),power=rows.get(id).energy
   if(power<.38)continue
   const {target,travel}=driftContact(p,dx,dz,.85+power*1.65,hulls,.44)
   const track={id,x:p.x,z:p.z,travel,round,target:target?.id??0,damage:0}
   debris.push(track)
   if(!target)continue
   const r=rows.get(target.id)
   if(r.sinks||target.reinforced||target.defense===2||target.defense===3&&g.storm.closed)continue
   track.damage=power>1.15&&travel<1?2:1
   r.loss+=track.damage
   r.sinks=r.id!==1&&target.damage+r.loss>=10
   for(const line of survivors)if(line.e.a===r.id||line.e.b===r.id)line.load+=track.damage*.65
  }
  round++
 }
 return {risk,failures,lines,debris,cascades:lines.filter(l=>l.round>0).length}
}
export function validTracks(list){
 return list===undefined||Array.isArray(list)&&list.length<=81&&list.every(q=>q&&
  [q.id,q.target,q.round,q.damage].every(v=>Number.isSafeInteger(v)&&v>=0)&&
  q.round<=486&&q.damage<=2&&Number.isFinite(q.x)&&Number.isFinite(q.z)&&
  Math.abs(q.x)<=6&&Math.abs(q.z)<=6&&Number.isFinite(q.travel)&&q.travel>=0&&q.travel<=3.2)
}
