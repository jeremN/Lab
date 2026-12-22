// Service contracts are separate from cargo, scans and the campaign log.
export const offers={
 rescue:{name:'Secours',object:'Capsule',pay:130,guild:1},
 salvage:{name:'Récupération',object:'Boîte noire',pay:165,guild:0}
}
export function readOrders(raw,sectors){
 const done={}
 for(const id of sectors)if(Object.hasOwn(offers,raw?.done?.[id]))done[id]=raw.done[id]
 const a=raw?.active
 const active=a&&sectors.includes(a.origin)&&!done[a.origin]&&Object.hasOwn(offers,a.type)&&[0,1,2].includes(a.stage)?
  {origin:a.origin,type:a.type,stage:a.stage}:null
 return {done,active,paused:!!active&&raw.paused===true}
}
export function accept(plan,type){
 const book=plan.orders
 if(!Object.hasOwn(offers,type)||book.active||book.done[plan.sector]||plan.horizons.refuge)return false
 book.active={origin:plan.sector,type,stage:0}
 plan.course=null
 return true
}
export function destination(plan){
 const a=plan.orders?.active
 return a?(a.stage===2?'yard':a.origin):null
}
export function align(plan,r,heading){
 const a=plan.orders?.active
 r.order=null
 if(!a||plan.orders.paused||plan.horizons.refuge)return
 const dest=destination(plan)
 if(dest!==plan.sector){
  plan.course=dest
  r.order={gate:true,x:22*heading(plan),y:0,vx:0,vy:0}
 }else{
  plan.course=null
  if(a.stage===2)r.order=r.port
  else{
   r.order={contact:true,x:0,y:0,vx:0,vy:0}
   driftContact(plan,r.order)
  }
 }
}
function driftContact(plan,t){
 const a=plan.orders.active,phase=plan.elapsed*.31+plan.seed%17
 const side=a.type==='rescue'?1:-1
 t.x=a.stage?3.4+Math.sin(phase):-2.8
 t.y=a.stage?side*(2.35+.56*Math.cos(phase)):-side*1.65
 t.vx=a.stage?.31*Math.cos(phase):0
 t.vy=a.stage?-side*.1736*Math.sin(phase):0
}
export function advanceOrder(plan,r,p,dt,heading){
 const a=plan.orders?.active,t=r.order
 if(!a||!t||t.gate||r.scan||plan.horizons.refuge)return
 const offer=offers[a.type]
 if(t.port){
  if(!r.done||plan.sector!=='yard'||a.stage!==2)return
  plan.orders.done[a.origin]=a.type
  plan.orders.active=null
  plan.guilds[offer.guild]++
  plan.horizons.cash=Math.min(1e7,plan.horizons.cash+offer.pay)
  plan.course=null;r.order=null;r.collect=false
  return 'Atlas · '+offer.name+' terminé · +'+offer.pay+' crédits'
 }
 driftContact(plan,t)
 const radius=a.stage?1.38:1.9,limit=a.stage?(a.type==='rescue'?1.05:.7):1.6
 const near=Math.hypot(p.x-t.x,p.y-t.y)<radius
 r.hold=near&&Math.hypot(p.vx-t.vx,p.vy-t.vy)<limit?r.hold+dt:0
 if(r.hold<1)return
 r.hold=0;a.stage++
 align(plan,r,heading)
 return a.stage===1?'Signal décodé · '+offer.object+' à la dérive':offer.object+' à bord · Retour au chantier Atlas'
}
