const range=(q,b)=>Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z)
export const tank=q=>(q.baseMass??q.dry)*(q.kit?.tank?.52:.32)
export const status=q=>[q.torn?'Réservoir percé':'',q.jam>0?'Batterie bloquée':'',q.hot?'Circuit thermique rompu':'',q.breaches?'Décompression':''].filter(Boolean).join(' · ')
export function wreck(g,q){
 const list=g.wrecks??=[]
 if(list.some(p=>p.id===q.id))return
 const {x,y,z,vx,vy,vz,id}=q
 list.push({x,y,z,vx,vy,vz,id,metal:Math.ceil(q.dry*.22),name:q.name})
 if(list.length>24)list.shift()
}
export function local(g,world,dt,gravity){
 const c=g.front
 if(g.wrecks?.length)g.wrecks=g.wrecks.filter(p=>{
  const a=gravity(p,world)
  for(const k of ['x','y','z']){p['v'+k]+=a[k]*dt;p[k]+=p['v'+k]*dt}
  if(world.some(b=>b.mu&&range(p,b)<b.r))return false
  for(const q of g.ships){
   if(q.team||!q.hp||q.order.mode!=='salvage'||q.order.prize!==p.id)continue
   if(range(q,p)<60&&Math.hypot(q.vx-p.vx,q.vy-p.vy,q.vz-p.vz)<1){
    const amount=Math.min(p.metal,Math.max(0,(q.kind==='tanker'?36000:6000)-q.ore),80*dt)
    q.ore+=amount;p.metal-=amount
    if(!p.metal||!amount){q.order={mode:'dock',target:-3,dx:10};g.yard.news='Ferraille à bord · retour au quai'}
   }else Object.assign(q.order,{x:p.x,y:p.y,z:p.z,vx:p.vx,vy:p.vy,vz:p.vz})
  }
  return p.metal>0
 })
 for(const q of g.ships){
  if(q.order?.mode==='salvage'&&!g.wrecks?.some(p=>p.id===q.order.prize)){
   q.order=q.ore?{mode:'dock',target:-3,dx:10}:{mode:'drift'}
  }
 }
 if(!c)return
 for(const [j,out] of (c.moons||[]).entries()){
  if(!out)continue
  const b=world[j+1]
  const hostile=g.ships.filter(q=>q.hp&&q.team&&range(q,b)<b.r+800).length
  const guard=g.ships.filter(q=>q.hp&&!q.team&&range(q,b)<b.r+800).length
  out.siege=Math.max(0,Math.min(240,out.siege+dt*(hostile>guard?1:-2)))
  if(out.siege>=240){c.moons[j]=null;g.yard.news=b.name+' · colonie évacuée';continue}
  if(out.siege)continue
  out.ore=Math.min(18000,out.ore+dt*(j?7:4))
  if(out.factory){
   const take=Math.min(out.ore,dt*6)
   out.ore-=take;out.goods+=take*1.25
  }
  out.clock+=dt
  if(out.clock>=240){
   const paid=Math.floor(out.goods+out.ore*.55)
   g.yard.metal+=paid;out.goods=out.ore=0;out.clock=0
   g.yard.news=b.name+' · navette +'+paid+' t'
  }
 }
}
export function colony(g,j){
 if(!g.front||g.front.result||![0,1].includes(j))return false
 const moons=g.front.moons??=[null,null],out=moons[j],cost=out?5500:8000
 if(g.yard.metal<cost||out?.factory||out?.siege)return false
 g.yard.metal-=cost
 if(out)out.factory=true
 else moons[j]={ore:0,goods:0,clock:0,siege:0}
 return true
}
// Private convoys use the same clock as fleet transfers. The route
// closes when a hostile controls both outer posts of either endpoint.
export function blockade(a,g){
 if(!g)return 0
 const [x,y]=g.front.posts.slice(3)
 return x.owner>0&&x.owner===y.owner&&!x.contested&&!y.contested&&!(a.peace?.[x.owner]>a.clock)?x.owner:0
}
export function lanes(a){
 const list=a.civils??=[]
 const entries=Object.entries(a.worlds).filter(([,g])=>!g.front.result)
 if(entries.length>=2&&a.clock%300===0){
  const n=Math.floor(a.clock/300),[i,g]=entries[n%entries.length],[j,d]=entries[(n+1)%entries.length]
  if(!blockade(a,g)&&!blockade(a,d)){
   const duration=180+Math.abs(i-j)*30
   list.push({i:+i,j:+j,left:duration,duration,name:n%2?'Oriflamme':'Hélios',risk:n%3===0})
  }
 }
 for(const f of list){
  const dest=a.worlds[f.j],from=a.worlds[f.i]
  if(--f.left>0)continue
  const pirate=f.risk&&!f.guard&&!(a.peace?.[2]>a.clock)
  if(blockade(a,dest)||blockade(a,from))f.result='Blocus'
  else if(pirate){dest.front.reserve[2]+=1800;f.result='Pillage nomade'}
  else{dest.yard.metal+=1800;from.yard.metal+=500;f.result='Livraison · +1,8 kt'}
  a.news.unshift(f.name+' · '+f.result);a.news.length=Math.min(5,a.news.length)
 }
 a.civils=list.filter(f=>f.left>0)
}
export function shipping(a,map,g,save){
 const root=document.getElementById('private')
 root.replaceChildren()
 for(const b of map.querySelectorAll('button')){
  const w=a.worlds[Number(b.dataset.system)]
  if(!w)continue
  const owners=[0,1,2].map(team=>w.front.posts.filter(p=>p.owner===team&&!p.contested).length)
  const team=owners.indexOf(Math.max(...owners))
  b.style.boxShadow='0 0 '+(8+owners[team]*5)+'px '+['#52edc777','#ff6f4688','#ab73ff99'][team]
  if(blockade(a,w))b.dataset.status='BLOCUS'
 }
 for(const f of [...a.civils||[],...a.freight||[],...a.flights]){
  const start=map.children[f.i],end=map.children[f.j]
  if(!start||!end)continue
  const ratio=1-f.left/f.duration
  const marker=document.createElement('span')
  marker.style.cssText='position:absolute;pointer-events:none;color:#fdcd81;transform:translate(-50%,-50%);z-index:2'
  for(const k of ['left','top'])marker.style[k]=parseFloat(start.style[k])*(1-ratio)+parseFloat(end.style[k])*ratio+'%'
  marker.textContent=f.ships?'➤':f.risk?'⚠':'◆';map.append(marker)
  if(!f.name)continue
  const row=document.createElement('button')
  row.textContent=f.name+' · '+start.textContent+' → '+end.textContent+' · '+f.left+' s'+(f.guard?' · Escorté':f.risk?' · Escorte 0,6 kt':'')
  row.disabled=!f.risk||f.guard||g.yard.metal<600||!!g.front.result
  row.onclick=()=>{g.yard.metal-=600;f.guard=true;row.disabled=true;row.textContent=f.name+' · Escorte affectée';save()}
  root.append(row)
 }
 if(!root.childNodes.length)root.textContent='Trafic civil · une liaison tous les 300 s entre deux fronts ouverts.'
}
