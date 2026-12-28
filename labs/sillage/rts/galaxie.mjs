import {aid} from './ligues.mjs'
import {lanes,blockade} from './confins.mjs'
import {settle} from './comptoir.mjs'
import {contact,supply,standings} from './patrouille.mjs'
import {init,bodies,step} from './orbites.mjs?v=230'
import {systems} from './capitaines.mjs?v=220'

// Positions in light-years in the plane of the campaign.
export const stars=[[7,31],[24,12],[39,34],[54,13],[71,33],[90,14],[90,55],[60,56],[32,59],[9,54]]
export const distanceLY=(i,j)=>Math.hypot(...stars[i].map((x,k)=>x-stars[j][k]))/5
export const cost=(q,d)=>Math.ceil(d*q.dry*.009)
export const eligible=q=>q.hp>0&&!q.team&&q.kind!=='tanker'&&q.wing==null
export const galaxy=()=>({worlds:{},flights:[],clock:0,news:[]})
function note(a,s){
 a.news.unshift(s)
 a.news.length=Math.min(5,a.news.length)
}
export function quote(a,i,j,ids){
 const from=a.worlds[i],to=a.worlds[j]
 if(!from||i===j||!stars[j])return {error:'Choisis une autre étoile'}
 if(to?.front.result)return {error:'Front clos · relance la campagne locale pour y revenir'}
 const fleet=from.ships.filter(q=>eligible(q)&&ids.includes(q.id))
 if(!fleet.length)return {error:'Sélectionne un bâtiment de combat'}
 const wing=from.ships.filter(q=>q.hp&&fleet.some(s=>s.id===q.wing))
 const d=distanceLY(i,j)
 if(fleet.some(q=>cost(q,d)>q.fuel))return {error:'Ergols insuffisants · ravitaille au quai'}
 if(!from.ships.some(q=>!q.team&&q.hp&&!fleet.includes(q)&&!wing.includes(q)))return {error:'Conserve une unité dans le système'}
 const duration=Math.ceil(d*Math.max(...fleet.map(q=>q.kind==='cruiser'?43:30)))
 return {fleet,wing,d,duration,fuel:fleet.reduce((s,q)=>s+cost(q,d),0)}
}
function leave(a,i,j,units,duration){
 const flight={i,j,duration,left:duration,ships:structuredClone(units)}
 for(const q of units){
  // Keep the index for live projectiles and outstanding orders.
  q.hp=0;q.departed=true;q.queue=[];q.order={mode:'drift'}
 }
 a.flights.push(flight)
 return flight
}
export function send(a,i,j,ids){
 const v=quote(a,i,j,ids)
 if(v.error)return false
 a.worlds[j]??=init(true,j)
 const f=leave(a,i,j,[...v.fleet,...v.wing],v.duration)
 for(const q of f.ships)if(q.wing==null)q.fuel-=cost(q,v.d)
 return true
}
function arrive(a,f){
 const g=a.worlds[f.j],world=bodies(g.time,g.front)
 const team=f.ships[0].team
 const at=team?9:3,anchor=world[at]
 const offset=g.ships.length
 const ids=new Map(f.ships.map((q,k)=>[q.id,offset+k]))
 for(const [k,q] of f.ships.entries()){
  if(q.wing!=null)q.wing=ids.get(q.wing)
  if(g.ships.some(s=>s.hp&&s.name===q.name))q.name+=" · "+systems[f.i]
  const dy=42*(k+1)
  Object.assign(q,{id:offset+k,x:anchor.x+80,y:anchor.y+dy,z:anchor.z,
   vx:anchor.vx,vy:anchor.vy,vz:anchor.vz,thrust:0,queue:[],review:0,link:null,eta:null,
   order:team?{mode:'sector',target:-6}:{mode:'escort',target:-3,dx:80,dy},phase:'Arrivée'})
  g.ships.push(q)
 }
 for(const id of f.picket||[]){
  const q=g.ships[id]
  if(eligible(q)&&q.order.mode==='sector'&&q.order.target===-9)q.order={mode:'intercept',target:offset}
 }
 note(a,systems[f.j]+' · '+(team?'Incursion':'Arrivée')+' · '+f.ships.map(q=>q.name).join(', '))
}
// A picket engages at the hostile entry point during final braking.
export function intercept(a,system,flight,ids){
 if(!a.flights.includes(flight)||flight.j!==system||!flight.ships[0].team||flight.picket)return false
 const g=a.worlds[system]
 if(g.front.result)return false
 const picket=g.ships.filter(q=>eligible(q)&&ids.includes(q.id))
 if(!picket.length)return false
 flight.picket=picket.map(q=>q.id)
 for(const q of picket){
  q.doctrine='';q.queue=[];q.order={mode:'sector',target:-9}
 }
 return true
}
export function advance(a,active){
 a.clock++
 for(const g of Object.values(a.worlds)){
  const receipt=settle(g,a)
  if(receipt){
   note(a,systems[g.front.system]+' · '+receipt)
   g.front.log.unshift({time:g.time,text:receipt});g.front.log.length=Math.min(8,g.front.log.length)
  }
 }
 for(const g of Object.values(a.worlds)){
  if(g===active||g.front.result||g.front.stage===1&&!g.front.route)continue
  const stage=g.front.stage
  step(g)
  if(g.front.result||stage!==g.front.stage)note(a,systems[g.front.system]+' · '+(g.front.result||'Nouvel objectif'))
 }
 aid(a);lanes(a);supply(a)
 if(a.clock%60===0&&a.victor==null){
  const scores=standings(a),team=scores.findIndex(n=>n>=3)
  a.hold=team<0?0:team===a.leader?(a.hold||0)+60:0
  a.leader=team
  if(a.hold>=600){a.victor=team;note(a,'Hégémonie · '+['Ligue','Directoire','Nomades'][team])}
 }
 crossing(a)
 for(const f of a.freight||[]){
  if(--f.left>0)continue
  const blocked=blockade(a,a.worlds[f.j])||a.flights.some(b=>b.i===f.j&&b.j===f.i&&b.ships[0]?.team)
  const port=a.worlds[blocked?f.i:f.j]
  if(f.ore===1000){
   const amount=blocked?1000:Math.round(1000*f.rate)
   port.yard.metal+=amount
   note(a,systems[blocked?f.i:f.j]+' · '+(blocked?'Fret rapatrié':'Minerai raffiné')+' · +'+amount+' t')
   continue
  }
  port.yard.metal+=5000
  note(a,systems[f.j]+(blocked?' · Blocus, fret rapatrié':' · 5 kt livrées'))
 }
 if(a.freight?.length)a.freight=a.freight.filter(f=>f.left>0)
 for(let k=a.flights.length-1;k>=0;k--){
  const f=a.flights[k]
  if(!f.ships.length){a.flights.splice(k,1);continue}
  if(--f.left<=0){arrive(a,f);a.flights.splice(k,1)}
 }
 // AI redeploys a real reserve ship to a weaker front.
 if(a.clock%600===0){
  const open=Object.values(a.worlds).filter(g=>!g.front.result)
  for(const team of [1,2]){
   if(a.peace?.[team]>a.clock)continue
   const troops=g=>g.ships.filter(q=>q.team===team&&q.hp)
   open.sort((x,y)=>troops(x).length-troops(y).length)
   const strong=open.at(-1),weak=open[0]
   if(!strong||troops(strong).length-troops(weak).length<2)continue
   const i=strong.front.system,j=weak.front.system
   leave(a,i,j,[troops(strong).at(-1)],Math.ceil(distanceLY(i,j)*43))
   note(a,'Alerte · renfort ennemi vers '+systems[j])
  }
 }
}

// Passive sensor envelope in km. Hot engines and firing reveal distant ships.
export function detected(g,q){
 if(!g.front||!q.team||!q.hp)return true
 return g.ships.some(s=>!s.team&&s.hp&&contact(s,q))
}

// Symmetric constant thrust, coast and braking profile. Mean speed = 80% of peak.
export function progress(f){
 const t=1-Math.max(0,f.left)/f.duration
 return t<.2?t*t/.32:t>.8?1-(1-t)**2/.32:(t-.1)/.8
}
export function crossing(a){
 const flights=a.flights
 for(let i=0;i<flights.length;i++)for(let j=i+1;j<flights.length;j++){
  const u=flights[i],v=flights[j]
  if(u.i!==v.j||u.j!==v.i||!u.ships.length||!v.ships.length||u.ships[0].team===v.ships[0].team)continue
  if(progress(u)+progress(v)>=1||progress({...u,left:u.left-1})+progress({...v,left:v.left-1})<1)continue
  // Simultaneous salvos. A surviving wing becomes autonomous if its carrier is lost.
  for(const [attack,defense] of [[u,v],[v,u]]){
   attack.ships.forEach((q,k)=>{
    const target=defense.ships[k%defense.ships.length]
    const n=Math.min(q.ammo,q.hull==='destroyer'?4:2)
    q.ammo-=n
    const damage=Math.round((q.kind==='cruiser'?24:11)+(target.kit?.armor?9:13)*n)
    target.hp=Math.max(0,target.hp-damage)
    target.reactor=Math.max(0,target.reactor-Math.floor(damage*.16))
    target.breaches++
   })
  }
  for(const f of [u,v]){
   f.contact=a.clock
   f.ships=f.ships.filter(q=>q.hp)
   for(const q of f.ships)if(q.wing!=null&&!f.ships.some(s=>s.id===q.wing)){
    q.wing=null;q.doctrine='attack'
   }
  }
  note(a,'Interception · '+systems[u.i]+' ⇄ '+systems[u.j]+' · '+u.ships.length+' / '+v.ships.length+' survivants')
 }
}
export function treaty(a,g,team){
 if(![1,2].includes(team)||g.front.result||g.yard.metal<8000||a.peace?.[team]>a.clock)return false
 g.yard.metal-=8000
 a.peace??={}
 a.peace[team]=a.clock+600
 return true
}
export function convoy(a,i,j){
 const g=a.worlds[i],dest=a.worlds[j]
 if(i===j||!g||!dest||dest.front.result||g.yard.metal<5000||g.front.result?.startsWith('Défaite'))return false
 if(a.flights.some(f=>f.i===j&&f.j===i&&f.ships[0].team))return false
 g.yard.metal-=5000
 const duration=Math.ceil(distanceLY(i,j)*55)
 ;(a.freight??=[]).push({i,j,duration,left:duration})
 return true
}
