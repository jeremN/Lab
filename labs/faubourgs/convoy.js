'use strict'
const convoy=(()=>{
 const districts=[[-21,0],[0,-21],[21,0]]
 const units=['bois','vivres','écus']
 const speed=8
 function restore(v,src){
  v.caravans=src.caravans===true
  if(!Array.isArray(src.cargo))return
  v.cargo=districts.map((_,i)=>{
   const q=src.cargo[i]
   if(!q||!(v.claims&1<<i)||![q.x,q.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=40)||
     !Number.isFinite(q.done)||q.done<0||q.done>1)return null
   if(![[3],[5],[3,6,9,12]][i].includes(q.qty)||![[4],[1,2,3,4],[3]][i].includes(q.paid))return null
   return {x:q.x,z:q.z,done:q.done,qty:q.qty,paid:q.paid}
  })
 }
 // Find a dry corridor by comparing short lateral detours. Keep bridge
 // crossings from the terrain router intact, and penalise tree cover.
 function corridor(a,b,items,route,hall){
  const length=Math.hypot(b[0]-a[0],b[1]-a[1])
  if(length<2)return [a,b]
  const n=Math.ceil(length/1.5),vx=(b[0]-a[0])/length,vz=(b[1]-a[1])/length
  const obstacles=[]
  for(const o of items){
   if(o===hall||o.x==null)continue
   const r=o.kind==='Maison'?Math.hypot(o.w,o.d)*.46+.33:o.kind==='Tour'?o.w*.6+.32:
    ['Halle','Château','Entrepôt','Fournil','Hôtel de ville','Monastère','Moulin à vent'].includes(o.kind)?o.w*1.35+.3:
    o.kind==='Arbre'?o.w*1.15:0
   if(r&&Math.abs((o.x-a[0])*vz-(o.z-a[1])*vx)<6+r)obstacles.push({x:o.x,z:o.z,r,tree:o.kind==='Arbre'})
  }
  let prev=[{p:a,score:0,k:0}]
  for(let j=1;j<=n;j++){
   const next=[]
   for(let k=-6;k<=6;k++){
    if(j===n&&k)continue
    const x=a[0]+vx*length*j/n-k*.85*vz,z=a[1]+vz*length*j/n+k*.85*vx
    if(Math.max(Math.abs(x),Math.abs(z))>18)continue
    let best
    for(const node of prev){
     if(Math.abs(k-node.k)>2)continue
     const [u,v]=node.p,dx=x-u,dz=z-v,d=Math.hypot(dx,dz)
     let score=node.score+d+Math.abs(k)*.06
     if(best&&score>=best.score)continue
     for(const o of obstacles){
      const t=Math.max(0,Math.min(1,((o.x-u)*dx+(o.z-v)*dz)/(d*d)))
      if(Math.hypot(u+dx*t-o.x,v+dz*t-o.z)<o.r)score+=o.tree?2:80
     }
     if(best&&score>=best.score)continue
     if(route({x:u,z:v},{x,z})?.length!==2)continue
     best={p:[x,z],k,score,prev:node}
    }
    if(best)next.push(best)
   }
   prev=next
  }
  if(!prev.length)return [a,b]
  const points=[]
  for(let node=prev[0];node;node=node.prev)points.unshift(node.p)
  return points
 }
 function road(i,hall,route,items){
  const [x,z]=districts[i]
  const path=route(hall,{x:x*.85,z:z*.85})
  if(!path)return
  const legs=items&&path.length===2?corridor(path[0],path[1],items,route,hall):path
  const points=[...legs,[x,z]].reverse()
  let length=0
  const edges=[]
  for(let n=1;n<points.length;n++){
   const [u,v]=points[n-1],[a,b]=points[n],d=Math.hypot(a-u,b-v)
   if(!d)continue
   edges.push({u,v,dx:(a-u)/d,dz:(b-v)/d,start:length})
   length+=d
  }
  return {length,points,edges}
 }
 function position(path,done){
  const distance=done*path.length
  const e=path.edges.findLast(e=>e.start<=distance)
  return [e.u+(distance-e.start)*e.dx,e.v+(distance-e.start)*e.dz,Math.atan2(e.dx,e.dz)]
 }
 function inspect(v,i,items,route){
  const q=v.cargo?.[i]
  const halls=items.filter(o=>o.kind==='Halle')
  const original=q&&halls.find(o=>o.x===q.x&&o.z===q.z)
  const stores=items.filter(o=>o.kind==='Entrepôt'&&o.stage===3)
  for(const hall of original?[original]:halls){
   const path=road(i,hall,route,items)
   if(!path)continue
   const linked=stores.filter(o=>route(o,hall))
   if(!linked.length)continue
   return {hall,path,stores:linked.filter(o=>!o.inTransit)}
  }
 }
 function offer(v,i,link,[pay,qty]){
  if(!link)return 'Route ou liaison manquante'
  if((v.neighbors||[9,10,12])[i]<qty)return 'Stock du domaine insuffisant'
  if(i===1&&v.coins<pay)return 'Écus insuffisants'
  if(!link.stores.length)return 'Entrepôt en transit'
  const store=link.stores.find(o=>i===1?(o.stock||0)+qty<=18:o.stock>=pay)
  if(!store)return i===1?'Libérer cinq places au dépôt':'Vivres insuffisants au dépôt'
  return store
 }
 function dispatch(v,i,link,price){
  if(v.cargo?.[i]||!(v.claims&1<<i))return false
  const store=offer(v,i,link,price)
  if(typeof store==='string')return false
  const [paid,qty]=price
  v.neighbors??=[9,10,12]
  v.neighbors[i]-=qty
  if(i===1)v.coins-=paid
  else store.stock-=paid
  v.cargo??=[null,null,null]
  v.cargo[i]={x:link.hall.x,z:link.hall.z,done:0,qty,paid}
  return true
 }
 function travel(v,i,link){
  const q=v.cargo?.[i]
  if(!q||!link)return false
  q.done=Math.min(1,q.done+speed/link.path.length)
  if(q.done<1)return false
  if(i===1){
   const store=link.stores.find(o=>(o.stock||0)+q.qty<=18)
   if(!store)return false
   store.stock=(store.stock||0)+q.qty
  }else if(i===0)v.wood+=q.qty
  else v.coins+=q.qty
  v.cargo[i]=null
  return true
 }
 function wagon(path,q,i){
  const [x,z,a]=position(path,q.done)
  origin(x,Math.max(.35,height(x,z)),z,a)
  const wood=0x713e24,brass=0xeaa947
  box(wood,0,.39,0,.91,.16,1.48)
  for(const side of [-1,1]){
   for(const end of [-1,1]){
    const y=end*.49
    part('post',wood,side*.52,.31,y,.29,.13,.29,Math.PI/2)
    part('post',brass,side*.597,.31,y,.095,.05,.095,Math.PI/2)
    box(wood,side*.43,.69,end*.64,.075,.61,.08)
   }
   for(let j=0;j<2;j++)box(0xb6753b,side*.45,.55+j*.19,0,.07,.13,1.45)
   box(wood,side*.28,.43,1.08,.06,.085,.93)
  }
  for(const j of [-1,0,1]){
   if(i===0)part('post',0xd1a267,.21*j,.8,0,.10,1.38,.10,0,0,Math.PI/2)
   else if(i===1)ball(0xf5dfaa,.11*j,.74,.4*j,.56,.67,.53)
   else box(brass,0,.72,j*.41,.68,.44,.38)
  }
  box(wood,-.42,1.18,-.56,.055,.89,.06)
  box([0x438962,0x337493,0xab4240][i],-.18,1.5,-.56,.48,.28,.045)
  box(0x356369,0,.55,1.43,.34,.64,.24)
  ball(0xebbc88,0,.98,1.43,.29,.31,.29)
  part('post',brass,0,1.12,1.43,.255,.09,.255)
  for(const s of [-1,1])box(wood,.095*s,.17,1.43,.12,.34,.13)
 }
 return {districts,units,speed,restore,road,position,inspect,offer,dispatch,travel,wagon}
})()
