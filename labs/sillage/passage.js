import {chapters,endings,assignment,readLog,canSalvage,takeSalvage,resolveLeg} from './odyssey.js'
import {sectors} from './voyage.js'

export function campaign($,launch,home){
  const key='sillage-passe-1',modal=$('story')
  let log=readLog(null)
  try{log=readLog(localStorage.getItem(key))}catch{}
  function show(result=''){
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
      try{localStorage.removeItem(key)}catch{}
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
    let report=r.failed|| (log.bonus?'Blindage chargé pour le départ':'Équipage à quai')
    try{localStorage.setItem(key,JSON.stringify(log))}catch{report+=' · Sauvegarde indisponible'}
    show(report)
  }
}

export const passages=['yard','giant','orbit','wreck','flare','moon','well','comet','nebula','ice','relay','binary','pulsar','belt']
export function crossing(options,direction,p){
  const sector=neighbour(options,direction)
  return {...options,sector,visited:[...new Set([...options.visited,sector])],
    entry:{x:-direction*12,y:0,vx:p.vx,vy:p.vy,a:p.a,omega:p.omega,hp:p.hp,shield:p.shield,
      fault:p.fault,heat:p.heat,power:p.power}}
}
export function resumeSpace(){
  try{
    const {sector,visited,kind,seed,rescuedAt,guilds,delivery,module,salvage}=JSON.parse(localStorage.getItem('sillage-space'))
    if(passages.includes(sector)&&Array.isArray(visited)&&visited.every(x=>passages.includes(x))&&
      ['frigate','corvette','tanker','flagship','courier','salvager','survey','miner','supply'].includes(kind)&&Number.isInteger(seed))
      return {sector,visited,kind,seed,guilds:[0,1].map(i=>Number.isSafeInteger(guilds?.[i])?guilds[i]:0),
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
