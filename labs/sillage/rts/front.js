import {sectorMap,envoy} from './ligues.mjs'
import {shipping} from './confins.mjs'
import {market} from './comptoir.mjs'
import {standings,orePrice,cargo,shipOre} from './patrouille.mjs'
let watchFlight
export function connect(fn){watchFlight=fn}
import {treaty,convoy,stars,galaxy,intercept,send,eligible,advance,quote,distanceLY} from './galaxie.mjs?v=230'
import {systems} from './capitaines.mjs?v=220'
import {colors,zones,first,chooseRoute,objective,owned,titles,factions} from './campagne.mjs'
const $=id=>document.getElementById(id)
const slot=i=>'sillage.nacre.campaign.v1'+(i?'.'+i:'')
const params=new URLSearchParams(location.search)
export const system=params.has('campagne')&&systems.map((_,i)=>String(i)).includes(params.get('system'))?Number(params.get('system')):0
import {imperial} from './hegemonie/pacte.mjs'
const key=imperial?'sillage.hegemonie.v1':'sillage.atlas.v1'
if(imperial)factions[0]='Hégémonie'
let atlas=galaxy(),previous=null,blocked=false
import {key as portKey,readPort,reinforce} from '../shipyard.mjs'
let port
function refreshPort(){
 try{port=readPort(localStorage.getItem(portKey))}catch{port=null}
}
refreshPort()
window.addEventListener('storage',e=>{if(e.key===portKey||!e.key)refreshPort()})
import {attack,pressure,restoreRig} from '../siege35.mjs'
export function damage35(game){
 return pressure(atlas,game)
}
export function fix35(game){return restoreRig(game)}
export function simulate(game){
 attack(atlas,game)
 if(port)reinforce(game,port,Date.now())
 const n=atlas.news[0]
 advance(atlas,game)
 if(n!==atlas.news[0])$('guide').textContent=atlas.news[0]
}
export const campaign=new URLSearchParams(location.search).has('campagne')
export function restore(){
 if(!campaign)return null
 try{
  previous=localStorage.getItem(key)
  if(previous){
   const a=JSON.parse(previous)
   if(a.civils&&(!Array.isArray(a.civils)||a.civils.length>8||!a.civils.every(f=>a.worlds[f.i]&&a.worlds[f.j]&&Number.isFinite(f.left)&&f.left>0&&f.duration>=f.left)))throw Error()
   if(a.freight&&(!Array.isArray(a.freight)||!a.freight.every(f=>a.worlds[f.i]&&a.worlds[f.j]&&Number.isFinite(f.left))))throw Error()
   if(!a.worlds||!Array.isArray(a.flights)||!Array.isArray(a.news)||!Number.isFinite(a.clock)||
    !Object.values(a.worlds).every(valid)||!a.flights.every(f=>a.worlds[f.j]&&Array.isArray(f.ships)&&f.ships.length&&f.left>0))throw Error()
   atlas=a
  }else if(!imperial)for(let i=0;i<3;i++){
   try{
    const old=JSON.parse(localStorage.getItem(slot(i)))
    if(valid(old)){old.front.system=i;atlas.worlds[i]=old}
   }catch{/* Leave the unreadable legacy slot untouched. */}
  }
  if(!previous&&!Object.keys(atlas.worlds).length)atlas.seed=Math.floor(Math.random()*4294967296)
  if(Number.isInteger(atlas.seed))sectorMap(stars,atlas.seed)
  return atlas.worlds[system]
 }catch{blocked=true;return null}
}
function valid(g){
 try{
  const c=g?.front
  if(![0,1,2].includes(c?.stage)||!Number.isFinite(g.time)||!Array.isArray(c.log))return null
  if(![c.reserve,c.next,c.invasion].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))return null
  if(!Array.isArray(c.posts)||c.posts.length!==5||!c.posts.every(p=>[-1,0,1,2].includes(p.owner)&&Number.isFinite(p.progress)))return null
  if(g.wrecks&&(!Array.isArray(g.wrecks)||g.wrecks.length>24||!g.wrecks.every(q=>[q.x,q.y,q.z,q.vx,q.vy,q.vz,q.metal].every(Number.isFinite))))return null
  if(c.moons&&(!Array.isArray(c.moons)||c.moons.length!==2||!c.moons.every(o=>!o||[o.ore,o.goods,o.siege,o.clock].every(Number.isFinite))))return null
  if(g.ships.length>=7&&g.ships.every((q,i)=>q.id===i&&[q.x,q.y,q.z,q.vx,q.vy,q.vz,q.hp].every(Number.isFinite)&&q.order&&Array.isArray(q.queue))&&g.yard?.stock&&Array.isArray(g.shots))return g
 }catch{}
 return null
}
export function commandPanel({state,send,pause,restart,selectFleet}){
 let last=-1,log='',lastPhase=-1,ended=false
 const link=$('scenario')
 link.href=campaign?'./':'?campagne=1'
 link.textContent=campaign?'Vol libre':'Campagne'
 if(!campaign)return {frame(){},save(){},reset:restart}
 document.body.classList.add('campaign')
 const ribbon=$('campaign'),report=$('report')
 ribbon.hidden=false
 const controls=zones.map(([name],i)=>{
  const btn=document.createElement('button')
  btn.textContent=(i+1)+' '+name
  btn.onclick=()=>deploy(i)
  $('sectors').append(btn)
  const row=document.createElement('button')
  row.onclick=()=>{report.close();deploy(i)}
  $('situation').append(row)
  return {btn,row}
 })
 function deploy(i){
  if(state().front.result)return
  send({mode:'sector',target:-(first+i)})
  $('guide').textContent=zones[i][0]+' · Maintenir une unité de combat sur place 90 s'
 }
 function save(){
  try{
   if(blocked||localStorage.getItem(key)!==previous)throw Error()
   atlas.worlds[system]=state()
   const data=JSON.stringify(atlas)
   localStorage.setItem(key,data)
   previous=data
   $('saved').textContent='Sauvegarde locale · T+'+state().time+' s'
   return true
  }catch{$('saved').textContent='Sauvegarde bloquée · vérifie les autres onglets et le stockage';return false}
 }
 function reset(){
  if(state().front.shipment||[...atlas.flights,...(atlas.freight||[])].some(f=>f.i===system||f.j===system)){
   $('saved').textContent='Attends la fin des transits avant de réinitialiser ce système.'
   return
  }
  if(!confirm('Recommencer le système '+systems[system]+' et remplacer sa flotte ?'))return
  report.close();restart();lastPhase=-1;ended=false;last=-1;log='';save()
 }
 function open(){
  pause();save();network(state(),save);market(state(),atlas,save)
  $('dock').close()
  if(!report.open)report.showModal()
 }
 $('mission').onclick=open
 $('dismiss').onclick=()=>report.close()
 $('restartFront').onclick=reset
 $('sendAll').onclick=()=>{selectFleet();report.close()}
 for(const route of ['forge','raid'])$(route).onclick=()=>{
  if(chooseRoute(state(),route)){save();report.close()}
 }
 window.addEventListener('pagehide',save)
 window.addEventListener('pageshow',e=>{if(e.persisted&&previous!==localStorage.getItem(key))location.reload()})
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}})
 function frame(){
  const g=state(),c=g.front
  const choice=c.stage===1&&!c.route
  const changed=c.stage!==lastPhase
  if(changed||last<0||g.time-last>=30){save();last=g.time}
  if((choice&&changed)||(c.result&&!ended)){open();ended=!!c.result}
  lastPhase=c.stage
  const danger=c.invasion.findIndex(n=>n>0)
  const objectiveText=objective(c)
  $('mission').textContent='0'+(c.stage+1)+'　'+objectiveText+'　›'
  $('mission').classList.toggle('danger',!c.result&&(danger>=0||c.cut>0))
  $('chapter').textContent=titles[c.stage]
  $('directive').textContent=objectiveText
  $('routes').hidden=!choice
  $('warning').textContent=danger>=0&&!c.result?factions[danger]+' menace de gagner dans '+Math.ceil(900-c.invasion[danger])+' s':''
  $('balance').textContent=factions.map((name,i)=>name+' '+owned(c,i)).join('  ·  ')
  const shipments=(c.imports||0)+c.posts.reduce((rate,p,i)=>rate+(!p.contested&&p.owner===0?(i===1?9:5)+(p.station?(p.role==='forge'?10:3):0):0),0)
  $('income').textContent=(imperial?'Hégémonie':'Ligue')+' · +'+shipments+' t/s'
  controls.forEach(({btn,row},i)=>{
   const p=c.posts[i],color=colors[p.owner]||'#ffe4aa',name=zones[i][0]
   const status=p.contested?'Contesté':p.progress?factions[p.claim]+' '+Math.floor(p.progress/90*100)+'%':factions[p.owner]||'Libre'
   for(const el of [btn,row]){
    el.disabled=!!c.result
    el.style.setProperty('--flag',color)
    el.style.setProperty('--gain',p.progress/90*100+'%')
    el.style.setProperty('--claim',colors[p.claim]||color)
    el.title=name+' · '+status
   }
   btn.classList.toggle('clash',p.contested)
   row.textContent=(i+1)+'　'+name+'　·　'+status
  })
  const history=c.log.slice(0,4).map(n=>'T+'+n.time+'　'+n.text).join('\n')
  if(history!==log){
   $('history').textContent=history
   if(log)$('guide').textContent=c.log[0].text
   log=history
  }
  if(c.result)pause()
 }
 return {frame,save,reset}
}

export function exportState(game){return campaign?{...atlas,worlds:{...atlas.worlds,[system]:game}}:game}
export function network(game,save){
 if(!campaign)return
 atlas.worlds[system]=game
 for(const g of Object.values(atlas.worlds))
  g.front.imports=3*Object.values(atlas.worlds).filter(o=>o!==g&&o.front.result?.startsWith('Victoire')).length
 $('tradeNetwork').textContent='Importations · '+game.front.imports+' t/s · '+atlas.flights.length+' en transit'
 if(!save)return
 const dialog=$('transit'),map=$('galaxy'),pick=$('fleetPick')
 $('atlas').onclick=()=>{
  dialog.showModal()
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   map.animate([{opacity:.25,transform:'scale(1.7)'},{opacity:1,transform:'scale(1)'}],{duration:480,easing:'ease-out'})
  }
  $('dominance').textContent='Majorités · '+standings(atlas).map((n,i)=>factions[i]+' '+n).join(' / ')+(atlas.victor!=null?' · Hégémonie de '+factions[atlas.victor]:' · 3 systèmes pendant 600 s · '+(atlas.hold||0)+' s')
  $('exporting').checked=!!game.front.exporting
  $('exporting').onchange=()=>{game.front.exporting=$('exporting').checked;save()}
  $('origin').textContent='DÉPART  /  '+systems[system].toUpperCase()+'     ·     1 victoire = +3 t/s ailleurs'
  let target=(system+1)%systems.length
  const ids=new Set()
  function refresh(){
   const v=quote(atlas,system,target,[...ids])
   map.style.setProperty("--angle",Math.atan2((stars[target][1]-stars[system][1])*map.clientHeight/70,(stars[target][0]-stars[system][0])*map.clientWidth/100)+"rad")
   map.style.setProperty("--distance",Math.hypot((stars[target][1]-stars[system][1])*map.clientHeight/70,(stars[target][0]-stars[system][0])*map.clientWidth/100)+"px")
   map.style.setProperty("--x",stars[system][0]+"%")
   map.style.setProperty("--y",stars[system][1]/70*100+"%")
   const label=systems[target]+' · '+distanceLY(system,target).toFixed(1)+' al'
   $('estimate').textContent=label+' · '+(v.error||v.duration+' s · '+v.fuel+' t d’ergols')
   $('launch').disabled=!!v.error
   $('trade').disabled=!atlas.worlds[target]||target===system||game.yard.metal<5000||!!atlas.worlds[target].front.result
   const buyer=atlas.worlds[target]
   $('oreDeal').disabled=!buyer||target===system||!!buyer.front.result||!!game.front.result||cargo(game)<1000
   $('oreDeal').textContent='Exporter 1 kt de minerai · soutes '+Math.floor(cargo(game))+' t'+(buyer?' · rendement ×'+orePrice(buyer):' · ouvrir le front')
   $('visit').textContent='Voir '+systems[target]
   for(const [i,b] of [...map.querySelectorAll('button')].entries())b.classList.toggle('chosen',i===target)
  }
  function draw(){
   map.replaceChildren();pick.replaceChildren();ids.clear()
   for(const [i,[x,y]] of stars.entries()){
    const b=document.createElement('button')
    b.style.left=x+'%';b.style.top=y/70*100+'%'
    b.dataset.system=i;b.textContent=systems[i]
    b.disabled=i===system
    const front=atlas.worlds[i]?.front
    b.dataset.status=i===system?'ICI':front?.result?.split(' ')[0]||(front?owned(front,0)+'/5':'')
    b.onclick=()=>{target=i;refresh()}
    map.append(b)
   }
   shipping(atlas,map,game,save)
   for(const q of game.ships.filter(eligible)){
    const row=document.createElement('label'),check=document.createElement('input')
    check.type='checkbox'
    check.onchange=()=>{if(check.checked)ids.add(q.id);else ids.delete(q.id);refresh()}
    row.append(check,q.name+' · '+Math.round(q.hp/q.maxHp*100)+' %')
    pick.append(row)
   }
   $('traffic').textContent=atlas.flights.map(f=>{
    const phase=f.left/f.duration
    return (f.picket?'Interception · ':f.ships[0].team?'⚠ ':f.ships.length+' × ')+systems[f.i]+' → '+systems[f.j]+' · '+
     (phase>.8?'Accélération':phase<.2?'Freinage':'Transit')+' · '+f.left+' s'
   }).concat(atlas.news.slice(0,2)).join('\n')
   function action(title,fn){
    const b=document.createElement('button')
    b.textContent=title;b.onclick=fn;$('traffic').append(b)
   }
   for(const f of atlas.freight||[])$('traffic').append((f.ore?' · Fer vers ':' · Fret vers ')+systems[f.j]+' · '+f.left+' s')
   $('traffic').append(document.createElement('br'))
   for(const f of atlas.flights){
    if(watchFlight)action('◉ '+systems[f.i]+' → '+systems[f.j],()=>watchFlight(atlas,f,()=>{save();draw()}))
    if(f.j!==system||!f.ships[0].team||f.picket||game.front.result)continue
    const btn=document.createElement('button')
    btn.textContent='Intercepter le convoi de '+systems[f.i]
    btn.onclick=()=>{
     if(!intercept(atlas,system,f,[...ids])){$('estimate').textContent='Sélectionne une escorte';return}
     if(save())draw()
     else $('estimate').textContent=$('saved').textContent
    }
    $('traffic').append(document.createElement('br'),btn)
   }
   $('traffic').append(document.createElement('br'),'Carte '+(atlas.seed??'historique'))
   for(const team of [1,2]){
    const remaining=atlas.peace?.[team]-atlas.clock
    const v=atlas.ties?.[team]
    if(v?.ally>atlas.clock)$('traffic').append(' · Alliance '+factions[team]+' '+(v.ally-atlas.clock)+' s')
    if(!game.front.result){
     if(v?.next>atlas.clock)$('traffic').append(' · Contact dans '+(v.next-atlas.clock)+' s')
     else for(const [key,name] of [['scan','Espionner · 1 kt'],...(remaining>0?[['aid','Alliance logistique · 6 kt']]:v?.intel?[['cut','Saboter · 2,5 kt']]:[])]){
      action(factions[team]+' · '+name,()=>{
       if(envoy(atlas,game,team,key)){save();draw()}
       else $('estimate').textContent='Réserves insuffisantes'
      })
     }
    }
    if(remaining>0)$('traffic').append(' · '+factions[team]+' '+remaining+' s')
    else if(!game.front.result)action('Pacte de transit · '+factions[team]+' · 8 kt',()=>{
     if(treaty(atlas,game,team)){save();draw()}
     else $('estimate').textContent='8 kt de métal nécessaires'
    })
   }
   refresh()
  }
  $('oreDeal').onclick=()=>{
   if(shipOre(atlas,system,target,Math.ceil(distanceLY(system,target)*55))){save();draw()}
  }
  $('trade').onclick=()=>{
   if(!convoy(atlas,system,target)){$('estimate').textContent='Route bloquée';return}
   save();draw()
  }
  $('backStar').onclick=()=>dialog.close()
  $('visit').onclick=()=>{
   if(save()){
    const dest=target
    const visit=()=>location.assign('?campagne=1&system='+dest+(imperial?'&empire=1':''))
    if(matchMedia('(prefers-reduced-motion: reduce)').matches){visit();return}
    const node=map.querySelector('[data-system="'+dest+'"]')
    map.style.transformOrigin=node.style.left+' '+node.style.top
    dialog.inert=true
    map.animate([{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(3.2)'}],{duration:440,fill:'forwards',easing:'ease-in'}).finished.then(visit,visit)
    addEventListener('pageshow',()=>{dialog.inert=false;map.getAnimations().forEach(a=>a.cancel())},{once:true})
   }
   else $('estimate').textContent=$('saved').textContent
  }
  $('launch').onclick=()=>{
   const before=structuredClone(atlas)
   if(!send(atlas,system,target,[...ids]))return
   if(!save()){
    atlas=before;Object.assign(game,before.worlds[system]);atlas.worlds[system]=game
    $('estimate').textContent=$('saved').textContent
    return
   }
   draw()
   $('tradeNetwork').textContent='Départ confirmé · relance le temps sur un front actif'
  }
  draw()
 }
}
