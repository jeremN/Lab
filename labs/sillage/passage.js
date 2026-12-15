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

export const passages=['yard','giant','orbit','wreck','flare','moon','well','comet','nebula','ice','relay']
export function crossing(options,direction,p){
  const index=(passages.indexOf(options.sector)+direction+passages.length)%passages.length
  const sector=passages[index]
  return {...options,sector,visited:[...new Set([...options.visited,sector])],
    entry:{x:-direction*12,y:0,vx:p.vx,vy:p.vy,a:p.a,omega:p.omega,hp:p.hp,shield:p.shield,
      fault:p.fault,heat:p.heat,power:p.power}}
}
export function resumeSpace(){
  try{
    const {sector,visited,kind,seed,rescuedAt}=JSON.parse(localStorage.getItem('sillage-space'))
    if(passages.includes(sector)&&Array.isArray(visited)&&visited.every(x=>passages.includes(x))&&
      ['frigate','corvette','tanker','flagship','courier','salvager','survey'].includes(kind)&&Number.isInteger(seed))
      return {sector,visited,kind,seed,rescuedAt:Array.isArray(rescuedAt)?rescuedAt.filter(x=>passages.includes(x)):[],space:true,flight:'inertia',marks:0}
  }catch{}
}
