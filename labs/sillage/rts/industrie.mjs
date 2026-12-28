import {tank} from './confins.mjs'
import {first,zones,radius} from './campagne.mjs'
export const paint=[0xffffff,0xff8049,0x71bcff,0xd18cff]
export function equip(q,kit){
 q.baseForce??=q.force
 q.baseMass??=q.dry
 q.kit=kit
 q.force=q.baseForce*(kit.drive?1.26:1)
 q.dry=q.baseMass*((kit.armor?1.16:1)+(kit.tank?.09:0)+(kit.cooler?.04:0))
 q.fuel=Math.min(q.fuel,tank(q))
}
export function upgrade(g,i){
 const p=g.front?.posts[i]
 if(!p||p.owner!==0||p.contested||p.station||g.yard.metal<10000)return false
 p.station=true;g.yard.metal-=10000
 return true
}
export function specialize(g,i,role){
 const p=g.front?.posts[i]
 if(!p?.station||p.owner||p.contested||p.role||g.yard.metal<6000||!['depot','forge'].includes(role))return false
 g.yard.metal-=6000;p.role=role
 return true
}
export function freight(g,i){
 const q=g.ships[2],p=g.front.posts
 if(!q.hp||!i||[0,i].some(j=>p[j]?.owner!==0||p[j].contested))return false
 q.queue=[];q.order={mode:'trade',target:-first,route:i}
 return true
}
export function industry(g,world,dt){
 const p=g.front.posts,q=g.ships[2],o=q.order
 for(const [i,s] of p.entries()){
  if(!s.station||s.owner!==0||s.contested)continue
  const b=world[first+i]
  if(s.magazine){
   s.rounds??=0
   if(s.rounds<36&&g.yard.metal>=25){
    s.press=(s.press||0)+dt
    if(s.press>=12){s.press-=12;s.rounds++;g.yard.metal-=25}
   }
  }
  if(s.slip&&g.yard.build)g.yard.build.remaining-=dt*.22
  if(s.clinic)for(const unit of g.ships)if(!unit.team&&unit.hp&&unit.wounds&&Math.hypot(unit.x-b.x,unit.y-b.y,unit.z-b.z)<240){
   unit.care=(unit.care||0)+dt
   if(unit.care>=22){unit.care=0;unit.wounds--}
  }
  g.yard.metal+=(s.role==="forge"?10:3)*dt
  for(const a of g.ships)if(!a.team&&a.hp&&Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<240){
   if(s.magazine&&s.rounds&&a.kind!=='tanker'&&a.ammo<(a.kind==='corvette'?8:14)){a.ammo++;s.rounds--}
   if(s.screen)a.pdc=Math.max(-20,a.pdc-dt*.72)
   a.hp=Math.min(a.maxHp,a.hp+(s.role==="depot"?.48:.12)*dt)
   const fuel=Math.min(g.yard.metal,Math.max(0,tank(a)-a.fuel),(s.role==="depot"?24:6)*dt)
   a.fuel+=fuel;g.yard.metal-=fuel
  }
 }
 if(!q.hp||o.mode!=='trade')return
 if([0,o.route].some(i=>p[i].owner!==0||p[i].contested)){
  g.yard.news='Liaison interrompue · Atlas rentre au quai'
  q.order={mode:'dock',target:-3,dx:12};return
 }
 const b=world[-o.target]
 if(Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z)>(o.target===-first?90:radius)||Math.hypot(q.vx-b.vx,q.vy-b.vy,q.vz-b.vz)>(o.target===-first?.8:1.6))return
 const loading=o.target===-first
 if(!loading)g.yard.metal+=12000
 g.yard.news=loading?'Atlas chargé pour '+zones[o.route][0]:'Livraison Atlas · +12 kt'
 q.order=q.queue.shift()||{mode:'trade',route:o.route,target:-(first+(loading?o.route:0))}
}
