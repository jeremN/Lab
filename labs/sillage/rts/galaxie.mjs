import {init,bodies,step} from './orbites.mjs?v=100'
import {systems} from './capitaines.mjs?v=100'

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
  if(g===active||g.front.result||g.front.stage===1&&!g.front.route)continue
  const stage=g.front.stage
  step(g)
  if(g.front.result||stage!==g.front.stage)note(a,systems[g.front.system]+' · '+(g.front.result||'Nouvel objectif'))
 }
 for(let k=a.flights.length-1;k>=0;k--){
  const f=a.flights[k]
  if(--f.left<=0){arrive(a,f);a.flights.splice(k,1)}
 }
 // AI redeploys a real reserve ship to a weaker front.
 if(a.clock%600===0){
  const open=Object.values(a.worlds).filter(g=>!g.front.result)
  for(const team of [1,2]){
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
 const signature=1100+Math.min(1900,(q.heat||0)*1300+(q.thrust?500:0)+(q.rail>0?700:0))
 return g.ships.some(s=>!s.team&&s.hp&&Math.hypot(s.x-q.x,s.y-q.y,s.z-q.z)<signature*(s.hull==='frigate'?2:1))
}
