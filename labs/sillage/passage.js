import {radius as freeRadius} from './distances.js'
import {catalog} from './architecture.js'
import {readOrders} from './mandates.js'
import {chapters,endings,assignment,readLog,canSalvage,takeSalvage,resolveLeg} from './odyssey.js'
import {sectors} from './voyage.js'

export function campaign($,launch,home,pilotRecord){
  const key='sillage-passe-1',modal=$('story')
  let log=readLog(null)
  const persist=()=>LabSession.write(key,JSON.stringify(log))
  const prior=LabSession.read(key,s=>Array.isArray(s.journal)&&readLog(JSON.stringify(s)).journal.length===s.journal.length)
  if(prior)log=readLog(JSON.stringify(prior))
  if(log.journal.some(e=>e.ok))pilotRecord?.unlock('campaign')
  function missionLabel(){
    const label=$('storyStart').querySelector('span')
    if(label)label.textContent=log.journal.length?(chapters[log.node]?'Reprendre · '+chapters[log.node][2]:'Épilogue'):'Les voix de la Passe'
  }
  missionLabel()
  function show(result=''){
    missionLabel()
    const entry=chapters[log.node]
    $('act').textContent=entry?.[0]||'Épilogue'
    $('operation').textContent=entry?entry[2]+' · '+sectors[entry[1]]:'Les voix de la Passe'
    $('dispatch').textContent=result
    $('orders').textContent=entry?entry[3]+' '+entry[6]+' s, retour au quai compris. Maintiens Guide ou G pour synchroniser ta vitesse.':endings[log.node]
    $('journal').textContent=log.journal.map(e=>(e.ok?'✓ ':'× ')+chapters[e.node][2]).join('   ·   ')
    $('sideJob').hidden=!canSalvage(log)
    $('embark').textContent=entry?'Décoller':'Nouvelle campagne'
    modal.showModal()
  }
  $('storyStart').onclick=()=>show()
  $('embark').onclick=()=>{
    modal.close()
    if(!chapters[log.node]){
      log=readLog(null)
      persist()
      show()
    }else launch(assignment(log))
  }
  $('sideJob').onclick=()=>{
    modal.close()
    const job=takeSalvage(log)
    launch(assignment(job))
  }
  $('exitStory').onclick=()=>{modal.close();home()}
  modal.oncancel=home
  if(location.hash==='#passe')show()
  return r=>{
    if(r.chapter==='salvage')log=takeSalvage(log)
    log=resolveLeg(log,!r.failed)
    if(!r.failed)pilotRecord?.unlock('campaign')
    let report=r.failed|| (log.bonus?'Blindage chargé pour le départ':'Équipage à quai')
    if(!persist())report+=' · Sauvegarde indisponible'
    show(report)
  }
}

export const passages=['yard','giant','orbit','wreck','flare','moon','well','comet','nebula','ice','relay','binary','pulsar','belt']
export function crossing(options,direction,p){
  const sector=neighbour(options,direction)
  return {...options,sector,docked:false,visited:[...new Set([...options.visited,sector])],
    entry:{x:-direction*12,y:0,vx:p.vx,vy:p.vy,a:p.a,omega:p.omega,hp:p.hp,shield:p.shield,
      fault:p.fault,heat:p.heat,power:p.power,charge:p.charge??1,hot:p.hot===true}}
}
// Copy only simulation fields. A malformed position must not invalidate the voyage.
export function flightState(p){
  if(!p||![p.x,p.y,p.vx,p.vy,p.a,p.omega,p.hp,p.heat,p.shield].every(Number.isFinite)||
     Math.hypot(p.x,p.y)>freeRadius+.001||Math.hypot(p.vx,p.vy)>100||Math.abs(p.a)>1e8||
     Math.abs(p.omega)>100||!Number.isInteger(p.hp)||p.hp<1||p.hp>100||
     p.heat<0||p.heat>1||p.shield<0||p.shield>1.5)return
  const {x,y,vx,vy,a,omega,hp,heat,shield,power,fault,charge}=p
  return {x,y,vx,vy,a,omega,hp,heat,shield,power:[0,1,2,3].includes(power)?power:0,
    fault:['engine','bow','radiator'].includes(fault)?fault:null,hot:p.hot===true,
    charge:Number.isFinite(charge)&&charge>=0&&charge<=1?charge:1}
}
export function resumeSpace(){
  try{
    const {orders,entry,docked,horizons,atlasSkip,atlasStage,facilities,sector,visited,kind,seed,rescuedAt,guilds,delivery,module,salvage,elapsed,course,mined,cargo,industry,commerce}=globalThis.LabSession?LabSession.read('sillage-space',s=>passages.includes(s.sector)&&Array.isArray(s.visited)&&Number.isInteger(s.seed)):JSON.parse(localStorage.getItem('sillage-space'))
    if(passages.includes(sector)&&Array.isArray(visited)&&visited.every(x=>passages.includes(x))&&
      Object.hasOwn(catalog,kind)&&Number.isInteger(seed))
      return {orders:readOrders(orders,passages),entry:flightState(entry),docked:docked===true,horizons,atlasSkip:atlasSkip===true,atlasStage:atlasStage===1||atlasStage===2?atlasStage:0,facilities:validateFacilities(facilities),sector,visited,kind,seed,commerce:commerce===true,course:passages.includes(course)?course:null,
       elapsed:Number.isFinite(elapsed)&&elapsed>=0?elapsed:0,
       mined:Array.isArray(mined)?mined.filter(x=>passages.includes(x)):[],
       cargo:Number.isInteger(cargo)&&cargo>=0&&cargo<=3?cargo:0,
       industry:Number.isInteger(industry)&&industry>=0&&industry<=3?industry:0,guilds:[0,1].map(i=>Number.isSafeInteger(guilds?.[i])?guilds[i]:0),
       delivery:passages.includes(delivery)?delivery:null,module:['drive','cool','capacitor'].includes(module)?module:'',
       salvage:Array.isArray(salvage)?salvage.filter(x=>passages.includes(x)):[],rescuedAt:Array.isArray(rescuedAt)?rescuedAt.filter(x=>passages.includes(x)):[],space:true,flight:'inertia',marks:0}
  }catch{}
}

// A reversible circuit, shuffled once per seed. The two gates always agree
// with both the chart and the destination announced by the flight computer.
const routes=new Map()
export function circuit(seed){
 if(!seed)return passages
 if(routes.has(seed))return routes.get(seed)
 let x=seed
 const list=passages.slice()
 for(let i=list.length-1;i>0;i--){
  x=(Math.imul(x,1664525)+1013904223)>>>0
  const j=x%(i+1)
  ;[list[i],list[j]]=[list[j],list[i]]
 }
 if(routes.size>24)routes.clear()
 routes.set(seed,list)
 return list
}
export function neighbour(plan,direction){
 const list=circuit(plan.seed)
 return list[(list.indexOf(plan.sector)+direction+list.length)%list.length]
}
export function atlasCall(plan,route){
 if(!route.freighter)return
 if(route.loaded){
  route.loaded=false
  if(!plan.atlasStage){
   plan.atlasStage=1
   return 'Cargo · Conteneur arrimé · Maintiens Guide pour rejoindre Atlas'
  }
 }
 if(route.done&&plan.atlasStage===1){
  plan.atlasStage=2
  plan.guilds[0]++
  return 'Atlas · Conteneur livré · Ligue +1'
 }
}
export function portCall(plan){
 const rep=plan.guilds??=[0,0]
 if(plan.delivery===plan.sector){
  rep[0]++;plan.delivery=null
  return 'Ligue marchande · Livraison reçue · Rang '+rep[0]
 }
 if(!plan.delivery){
  plan.delivery=neighbour(plan,1)
  return 'Fret embarqué · Cap à droite vers '+sectors[plan.delivery]
 }
 return 'Destination · '+sectors[plan.delivery]
}

// Global time advances only while flying. Every sector queries the same lanes.
export function merchantAt(plan,i){
 const list=circuit(plan.seed),sign=i%2?-1:1
 const progress=(plan.elapsed||0)/(26+i%4*3)+i*.79+plan.seed%29/13
 const fraction=progress%1,index=(list.length+sign*(Math.floor(progress)%list.length))%list.length
 return {sector:list[index],x:sign*(fraction*38-19),y:Math.sin(fraction*Math.PI*2+i)*1.95,a:sign<0?Math.PI:0}
}
export function nextHeading(plan){
 const list=circuit(plan.seed)
 const dest=plan.course||plan.delivery
 if(!dest||!list.includes(dest)||dest===plan.sector)return 0
 return (list.indexOf(dest)-list.indexOf(plan.sector)+list.length)%list.length<=list.length/2?1:-1
}
export function mine(plan,route,p,dt){
 route.drilling=false
 if(!route.ore||route.ore.depleted)return false
 const o=route.ore
 if(Math.hypot(o.x-p.x,o.y-p.y)>2.6||Math.hypot(p.vx,p.vy)>1.65)return false
 o.progress+=dt*(plan.kind==='miner'?2:1)
 if(o.progress<4){route.drilling=true;return false}
 o.depleted=true
 plan.mined.push(route.sector)
 plan.cargo++
 return true
}

export function validateFacilities(value){
  return Object.fromEntries(passages.filter(k=>['cool','shield','cargo'].includes(value?.[k])).map(k=>[k,value[k]]))
}
export function localFacility(plan,port,p,dt){
  const facility=plan.facilities?.[plan.sector]
  if(!facility||Math.hypot(port.x-p.x,port.y-p.y)>7)return
  if(facility==='cool')p.heat=Math.max(0,p.heat-dt*.24)
  if(facility==='shield'&&p.shield<1)p.shield=Math.min(1,p.shield+dt*.21)
}
