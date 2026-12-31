const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x))
// Mobile plates are represented by Euler poles above sectors of the convecting section.
const layouts=new WeakMap()
function layout(g){
 if(layouts.has(g))return layouts.get(g)
 const poles=Array.from({length:10},(_,i)=>{
   const y=1-(2*i+1)/10,r=Math.sqrt(1-y*y),a=i*2.39996+g.seed
   return {x:r*Math.cos(a),y,z:r*Math.sin(a)}
 })
 const ids=g.cells.map(c=>{
   let best=-Infinity,id=0
   poles.forEach((p,i)=>{
     const d=p.x*c.x+p.y*c.y+p.z*c.z
     if(d>best){best=d;id=i}
   })
   return id
 })
 const result={poles,ids}
 layouts.set(g,result)
 return result
}
export function plates(g,mantle){
 const {poles,ids}=layout(g)
 const drive=poles.map((p,i)=>{
   const a=i*Math.PI/5
   let speed=Math.sin(a*3+g.years/8e7+g.seed),up=0
   if(mantle){
     const n=mantle.size,j=Math.floor(n*(.5+.37*Math.cos(a)))+n*Math.floor(n*(.5+.37*Math.sin(a)))
     speed=.3*speed+.09*(mantle.v[j]*Math.cos(a)-mantle.u[j]*Math.sin(a))
     up=mantle.heat[j]
   }
   return {x:p.z*speed,y:p.x*speed,z:p.y*speed,up}
 })
 const next=new Float64Array(ids.length)
 for(const c of g.cells){
   const p=drive[ids[c.id]]
   let lift=0,pressure=0
   for(const j of c.links){
     if(ids[j]===ids[c.id])continue
     const b=g.cells[j],q=drive[ids[j]]
     const converge=clamp(23*((p.x-q.x)*(c.y*b.z-c.z*b.y)+(p.y-q.y)*(c.z*b.x-c.x*b.z)+(p.z-q.z)*(c.x*b.y-c.y*b.x)),-1,1)
     const sinking=c.h<g.sea&&b.h>=g.sea
     lift+=converge>0?converge*(sinking?-.0028:.0021):converge*.001
     pressure+=Math.abs(converge)*(.03+.08*p.up)
   }
   next[c.id]=clamp(c.h+lift,-.19,.235)
   c.reservoir=clamp((c.reservoir||0)*.98+pressure)
   if(c.reservoir>.8){c.lava=.022;c.heat=1;c.reservoir=.12}
 }
 for(const c of g.cells)c.h=next[c.id]
}
export function lavaStep(g){
 const flows=new Float32Array(g.cells.length)
 let active=false
 for(const c of g.cells){
   if(!c.lava)continue
   active=true
   let b=c
   for(const i of c.links)if(g.cells[i].h<b.h)b=g.cells[i]
   const run=Math.min(.43*c.lava,(c.h-b.h)*.28)
   const solid=c.lava<.00015?c.lava:(c.lava-run)*(c.h<g.sea?.58:.095)
   flows[b.id]+=run
   c.lava=Math.max(0,c.lava-solid-run)
   c.h=clamp(c.h+solid,-.19,.235);c.heat=clamp(.65+c.lava*18)
   c.green=0
 }
 if(active)for(const c of g.cells)if(flows[c.id]>.00002)c.lava=(c.lava||0)+flows[c.id]
 return active
}
// Water equivalents are expressed in terrain-height units on equal-weight cells.
// Subtract atmospheric and frozen stores before solving the sea level.
export function reservoirs(g,gravity=1){
 const n=g.cells.length
 let vapor=0,ice=0,water=0,area=0
 for(const c of g.cells){
   const available=Math.max(0,g.sea-c.h)
   const frozen=c.ice||0
   const freeze=clamp(-c.temp*.000035,0,Math.min(.001,available))
   const melt=clamp(c.temp*.000058,0,frozen)
   c.ice=clamp(frozen+freeze-melt,0,.048)
   vapor+=(c.air??.28)*.003
   ice+=c.ice
   water+=available
   if(available)area++
 }
 if(g.water===undefined)g.water=(water+vapor+ice)/n
 const change=(g.water*n-water-vapor-ice)/Math.max(n*.05,area)
 g.sea=clamp(g.sea+clamp(change,-.001,.001),-.14,.14)
 const loss=Math.max(0,((g.forcing||0)+g.temp+22)/Math.max(.15,gravity)-35)
 g.pressure=clamp((g.pressure??1)*Math.exp(-loss*.00008),.015,1)
}
