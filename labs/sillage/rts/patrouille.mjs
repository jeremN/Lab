import {ion} from '../brumes.mjs'
const {hypot,min,max}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export function contact(observer,target){
 const signature=(target.silent?320:1100)+min(1900,(target.heat||0)*1300+(target.thrust?500:0)+(target.rail>0?700:0))
 const optics=(observer.hull==='frigate'?2:1)*(observer.crew==='radar'?1.42:1)*(1-.48*ion(observer))
 return dist(observer,target)<max(target.radar?5500:0,observer.radar?3400*optics:0,signature*optics)
}
export function approach(g,q){
 let nearest=null,d=Infinity
 for(const b of g.ships){
  if(!b.hp||!b.team||b.hp>b.maxHp*.45||!contact(q,b))continue
  if(dist(q,b)<d){nearest=b;d=dist(q,b)}
 }
 return nearest
}
export function board(g,q){
 const b=approach(g,q)
 if(!b||q.team||!q.hp||q.silent||g.front?.result||dist(q,b)>42||
    hypot(q.vx-b.vx,q.vy-b.vy,q.vz-b.vz)>.8||(q.wounds||0)>2)return false
 b.team=0;b.doctrine='';b.queue=[];b.order={mode:'escort',target:q.id,dx:25};b.name='Prise '+b.id
 q.xp=(q.xp||0)+4;q.wounds=(q.wounds||0)+1
 g.yard.news='Abordage réussi · '+b.name
 return true
}
export function operations(g,q,world,dt){
 if(q.team||!q.hp)return
 if(q.wounds&&dist(q,world[3])<180){
  q.care=(q.care||0)+dt
  if(q.care>=45){q.care=0;q.wounds--}
 }
 if(q.boarding!=null){
  const b=g.ships[q.boarding]
  if(!b?.hp||!b.team||q.order.target!==b.id||!contact(q,b)||board(g,q)){
   q.boarding=null
   if(q.order.mode==='boarding')q.order={mode:'drift'}
  }
 }
}
export function supply(a){
 if(a.clock%360)return
 const ports=Object.values(a.worlds).filter(g=>!g.front.result&&g.front.posts.some(p=>!p.owner&&!p.contested))
 const exporters=ports.filter(g=>g.front.exporting&&g.yard.metal>=15000)
 for(const g of exporters){
  const i=g.front.system
  const target=ports.filter(b=>b!==g&&b.yard.metal+5000<g.yard.metal&&
   !a.flights.some(f=>f.i===b.front.system&&f.j===i&&f.ships[0]?.team)).sort((x,y)=>x.yard.metal-y.yard.metal)[0]
  if(!target)continue
  const j=target.front.system
  g.yard.metal-=5000
  ;(a.freight??=[]).push({i,j,duration:280,left:280,auto:true})
 }
}
export function standings(a){
 const scores=[0,0,0]
 for(const g of Object.values(a.worlds)){
  const c=g.front
  if(c.result?.startsWith('Victoire'))scores[0]++
  else for(let i=0;i<3;i++)if(c.posts.filter(p=>p.owner===i&&!p.contested).length>=3)scores[i]++
 }
 return scores
}

// A system short of raw iron offers a higher refining yield. Cargo is
// removed from real holds at dispatch and a shipment locks its quote.
export function orePrice(g){
 const stocks=g.yard.stock.reduce((sum,n)=>sum+n,0)
 const demand=1.38-.43*Math.min(1,stocks/126000)
 const foundry=g.front.posts.some(p=>!p.owner&&!p.contested&&p.role==='forge')
 return Math.round(100*(demand+(foundry?.22:0)+.09*Math.sin(g.time/420+g.front.system)))/100
}
export function cargo(g){
 return g.ships.reduce((n,q)=>n+(!q.team&&q.hp?q.ore||0:0),0)
}
export function shipOre(atlas,i,j,duration){
 const g=atlas.worlds[i],dest=atlas.worlds[j]
 if(!g||!dest||i===j||g.front.result||dest.front.result||cargo(g)<1000)return false
 let amount=1000
 for(const q of g.ships){
  if(!q.hp||q.team||!q.ore)continue
  const n=Math.min(q.ore,amount)
  amount-=n;q.ore-=n
 }
 ;(atlas.freight??=[]).push({i,j,duration,left:duration,ore:1000,rate:orePrice(dest)})
 return true
}
