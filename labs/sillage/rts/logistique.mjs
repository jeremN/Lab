// Resources are tonnes. Orbital targets use the negative body index.
import {tank} from './confins.mjs'
export const plans={
 corvette:{label:'Épervier',cost:18000,duration:180},
 cruiser:{label:'Rempart',cost:48000,duration:420}
}
export const capacity=q=>q.kind==='tanker'?36000:6000
export const shipLimit=6
export const allies=g=>g.ships.filter(q=>!q.team&&q.hp>0)
export function logistics(){
 return {metal:20000,stock:[72000,54000],build:null,serial:1,news:'Quai 07 opérationnel'}
}
export function build(g,kind){
 const p=plans[kind],yard=g.yard
 if(!p||yard.build||yard.metal<p.cost||allies(g).length>=shipLimit)return false
 yard.metal-=p.cost
 yard.build={kind,remaining:p.duration*(yard.fast?.7:1)}
 yard.news=p.label+' en construction'
 return true
}
export function task(g,q,mode,site=4){
 if(!q||!q.hp||q.team)return null
 if(mode==='mine'&&g.yard.stock[site-4]>0&&q.ore<capacity(q))return {mode,target:-site,dx:18}
 if(mode==='dock')return {mode,target:-3,dx:6+q.id*2}
 if(mode==='supply'&&q.id!==2&&g.ships[2].hp&&g.ships[2].cargo)return {mode,target:2,dx:3+q.id}
 return null
}
function refill(q,stock,dt){
 const fuel=Math.min(stock,tank(q)-q.fuel,dt*80)
 q.fuel+=fuel
 const rounds=Math.min(Math.floor((stock-fuel)/25),q.kind==='corvette'?8-q.ammo:14-q.ammo,Math.floor(dt))
 q.ammo+=rounds
 return fuel+25*rounds
}
export function service(g,world,dt,make){
 const y=g.yard
 for(const q of g.ships){
  q.link=null
  const o=q.order
  if(!q.hp||!['mine','dock','supply'].includes(o.mode))continue
  const t=o.target<0?world[-o.target]:g.ships[o.target]
  if(t.hp===0)continue
  const dist=Math.hypot(t.x-q.x,t.y-q.y,t.z-q.z)
  const speed=Math.hypot(q.vx-t.vx,q.vy-t.vy,q.vz-t.vz)
  if(dist>Math.abs(o.dx)+10||speed>.22)continue
  q.link=o.target
  q.eta=null
  if(o.mode==='mine'){
   const i=-o.target-4
   const rate=q.kind==='tanker'?240:45
   const take=Math.min(y.stock[i],capacity(q)-q.ore,dt*rate)
   q.ore+=take;y.stock[i]-=take;q.phase='Extraction'
   q.eta=Math.min(y.stock[i],capacity(q)-q.ore)/rate
   if(!y.stock[i]||q.ore>=capacity(q)){
    q.link=null;q.eta=null;q.order=task(g,q,'dock')
    y.news=q.name+' rejoint le quai'
   }
   continue
  }
  if(o.mode==='dock'){
   const delivery=Math.min(q.ore,450*dt)
   y.metal+=delivery;q.ore-=delivery
   q.phase=delivery?'Déchargement':'Entretien'
   refill(q,Infinity,dt)
   q.reactor=Math.min(100,q.reactor+dt)
   q.hp=Math.min(q.maxHp,q.hp+dt)
   q.leak=q.breaches=q.jam=0;q.hot=q.torn=false
   if(q.hp===q.maxHp&&q.reactor===100)q.damage=null
   if(q.kind==='tanker')q.cargo=Math.min(72000,q.cargo+dt*800)
   if(q.ammo<(q.kind==='corvette'?8:14)||q.ore||q.hp<q.maxHp||q.reactor<100||q.fuel<tank(q)||q.kind==='tanker'&&q.cargo<72000)continue
  }else{
   t.cargo-=refill(q,t.cargo,dt);q.phase='Transfert'
   if(t.cargo>0&&(q.fuel<tank(q)||t.cargo>=25&&q.ammo<(q.kind==='corvette'?8:14)))continue
  }
  q.link=null
  y.news=q.name+' ravitaillé'
  q.order=q.queue.shift()||{mode:'escort',target:o.target,dx:o.dx}
 }
 if(y.build&&(y.build.remaining-=dt)<=0){
  const q=make(y.build.kind,g.ships.length,world[3],++y.serial)
  g.ships.push(q);y.build=null;y.news=q.name+' en service'
 }
}
