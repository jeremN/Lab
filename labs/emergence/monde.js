import {controls} from './archives.js?v=240'
import {openPlanet} from './planet.js?v=250'
import {initialize,commission,projects,ready,mobilize,services,hypotheses} from './recovery.js'
import {crafts,jobs} from './nations.js'
import {large,W,N,create,advance,intervene,methods,names,climates,adopt,proven} from './basin.js?v=250'
import {diorama} from './diorama.js'
const $=id=>document.getElementById(id)
const recovery=large&&new URLSearchParams(location.search).has('reprise')
const newWorld=(seed,climate)=>{
 const world=create(seed,climate,garden())
 return recovery?initialize(world):world
}
const key=recovery?'emergence-reprise-31':large?'emergence-continent-3':'emergence-monde-2',seasons=['Printemps','Été','Automne','Hiver']
const percent=x=>Math.round(x*100)+' %'
const label={civ:'Civilisations',map:'Observatoire',works:'Aménagement',academy:'Académie',life:'Lignées',past:'Histoire',settings:'Le monde du Val'}
const land={site:'Chantier',house:'Maison',field:'Champ',school:'Académie',canal:'Canal'}
function garden(){
 try{return JSON.parse(localStorage.getItem('emergence-field-1'))?.practice||[]}catch{return []}
}
function valid(s){
 return s.version===2&&Number.isInteger(s.turn)&&Array.isArray(s.cells)&&s.cells.length===N&&
  s.history?.length&&s.lines?.length>=3&&Array.isArray(s.events)&&s.river?.length===N/W&&
  (!large||s.towns?.length===4&&s.towns.every(t=>Array.isArray(t.workers)&&Array.isArray(t.craft))&&s.links?.length===6&&Array.isArray(s.annals))&&
  (!recovery||ready(s))&&s.cells.every(a=>Number.isFinite(a.h)&&a.id?.length===3&&a.id.every(i=>i===-1||s.lines[i]))
}
function load(){
 return LabSession.read(key,valid)||newWorld(247,0)
}
let w=load(),active='',tool='',selected=-1,timer,remaining=0,continuous=false,branch=0,index=-1
if(large){
 document.title='Émergence 3.0 · Les civilisations'
 $('world').setAttribute('aria-label','Continent, quatre villages et littoral')
 $('other').href='monde.html';$('other').textContent='Retour au Val ↗'
 $('nation').hidden=false
 for(const n of ['Territoires','Nappes'])$('layer').add(new Option(n))
 for(const t of w.towns)$('town').add(new Option(t.name))
 $('town').onchange=panel
 $('pact').onchange=()=>{
  const link=w.links.find(l=>l.a===0&&l.b===$('town').selectedIndex)
  if(link)link.policy=[0,3,-4][$('pact').selectedIndex]
  save();panel()
 }
 $('message').textContent='Ouvre Peuples ou lance une saison avec ▶'
}
if(recovery){
 document.title='Émergence 23.0 · Les relais du ciel'
 $('recoveryLink').href='monde.html?continent';$('recoveryLink').textContent='Les civilisations 3.0 ↗'
 $('grid').hidden=false
 $('globe').hidden=false
 controls(()=>w,valid,world=>{
  if(!LabSession.write(key,JSON.stringify(world)))return false
  $('planet').addEventListener('close',()=>$('globe').click(),{once:true})
  w=world;savedTurn=w.turn;index=selected=-1
  $('planet').close()
  return true
 },advance)
 $('globe').onclick=()=>{
  pause()
  openPlanet(w,save,()=>{advance(w);index=-1;save()})
 }
 $('planet').addEventListener('close',render)
 $('priority').onchange=e=>{mobilize(w.towns[0],e.target.selectedIndex);save();panel()}
 $('layer').add(new Option('Desserte'))
 $('layer').add(new Option('Front de pluie'))
 $('layer').add(new Option('Pollution · vert → rouge'))
 for(const [i,name] of projects.entries()){
  const b=document.createElement('button')
  b.textContent=name
  b.onclick=()=>{if(commission(w.towns[0],i)){save();panel()}}
  $('works').append(b)
 }
 $('coverage').onclick=()=>{
  $('layer').selectedIndex=$('layer').selectedIndex===5?0:5
  render()
 }
 $('message').textContent='Peuples · Choisis le premier réseau à reconstruire'
}
// Avoid allocating a second WebGL renderer under the planet on first load.
const orbitFirst=recovery&&new URLSearchParams(location.search).has('orbite')
let view

function message(text){$('message').textContent=text}
let savedTurn=-1
function save(){
 try{if(LabSession.write(key,JSON.stringify(w)))savedTurn=w.turn}catch{message('Stockage local indisponible · Partie en mémoire')}
}
function pause(){
 clearTimeout(timer);if(remaining)render();continuous=false;remaining=0
 $('play').textContent='▶';$('play').setAttribute('aria-label','Observer en continu')
 if(w.turn!==savedTurn)save()
}
let paintedAt=0
function run(){
 if(document.hidden)return pause()
 const n=continuous?1:Math.min(large?16:50,remaining)
 const deadline=performance.now()+12
 let count=0
 do{advance(w);count++}while(count<n&&performance.now()<deadline)
 if(!continuous)remaining-=count
 index=-1
 if(!remaining||performance.now()-paintedAt>=120){render();paintedAt=performance.now()}
 const event=w.events[0]
 message(remaining?'Génération '+w.turn+' · '+remaining+' restantes':event.turn>=w.turn-count?'G'+event.turn+' · '+event.text:w.moves+' déplacements · '+w.grain+' sacs récoltés')
 if(continuous&&w.turn-savedTurn>=12)save()
 if(remaining||continuous)timer=setTimeout(run,continuous?640:8)
 else pause()
}
function start(n){
 if(tool)openPanel('')
 pause();continuous=!n;remaining=n
 $('play').textContent='Ⅱ';$('play').setAttribute('aria-label','Pause')
 run()
}
$('play').onclick=()=>continuous||remaining?pause():start(0)
for(const [id,n] of [['step',1],['hundred',100],['thousand',1000]])$(id).onclick=()=>start(n)
for(const id of ['zoomIn','zoomOut','spin','fit'])$(id).onclick=()=>view.move(id)
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
addEventListener('pagehide',pause)
function openPanel(id){
 active=id
 $('panel').hidden=!id
 for(const name in label)$(name).hidden=name!==id
 for(const b of document.querySelectorAll('nav button'))b.setAttribute('aria-pressed',String(b.dataset.open===id))
 $('heading').textContent=label[id]||''
 $('panel').scrollTop=0
 if(id==='settings'){
  pause();$('seed').value=w.origin;$('climate').selectedIndex=w.climate
 }
 if(tool)message('Observation · Touche une parcelle')
 tool=''
 panel()
}
for(const b of document.querySelectorAll('[data-open]'))b.onclick=()=>openPanel(active===b.dataset.open&&!$('panel').hidden?'':b.dataset.open)
$('close').onclick=()=>openPanel('')
$('options').onclick=()=>openPanel(active==='settings'?'':'settings')
addEventListener('keydown',e=>{if(e.key==='Escape')openPanel('')})
for(const b of document.querySelectorAll('[data-tool]'))b.onclick=()=>{
 pause()
 tool=b.dataset.tool
 selected=-1
 message(b.textContent+' · Touche le terrain')
 $('panel').hidden=true
}
$('inspect').onclick=()=>openPanel('map')
function select(i){
 selected=i
 if(tool){
  pause()
  const error=intervene(w,i,tool)
  message(error||w.events[0].text+' · Terrain pour changer')
  save()
 }else{
  view.focus?.(i);openPanel('map')
  message('Parcelle '+(i%W+1)+' · '+(Math.floor(i/W)+1))
 }
 render()
}
function list(id,strings){
 $(id).replaceChildren(...strings.map(s=>{const li=document.createElement('li');li.textContent=s;return li}))
}
function history(){
 const data=w.history,n=data.length-1,metric=$('metric').value
 const pos=index<0?n:Math.min(n,index)
 const values=data.map(h=>h[metric]??h.count[metric])
 const high=Math.max(1,...values)
 $('cursor').max=n;$('cursor').value=pos
 const c=$('chart').getContext('2d')
 c.clearRect(0,0,600,174)
 c.beginPath()
 values.forEach((v,i)=>c.lineTo(9+582*i/Math.max(1,n),163-148*v/high))
 c.lineWidth=4;c.strokeStyle='#23674e';c.stroke()
 c.fillStyle='#b14822';c.fillRect(7+582*pos/Math.max(1,n),0,4,174)
 const h=data[pos]
 $('report').textContent='G'+h.turn+' · '+h.weather+' · '+h.people+' habitants · '+h.grain+' sacs récoltés · '+h.food+' en réserve · '+h.trees+' arbres · Débit '+percent(h.flow)+' · '+names.map((a,i)=>a+' '+h.count[i]).join(' · ')
 const map=w.atlas?.findLast(frame=>frame.turn<=h.turn)
 $('atlas').hidden=!map
 if(map){
  const ctx=$('raster').getContext('2d')
  const palette=['#174b62','#4499ad','#acc475','#307653','#d39746','#fff4de','#675f62','#d8422e']
  for(let i=0;i<N;i++){
   ctx.fillStyle=palette[map.raster[i]]
   ctx.fillRect(i%W,Math.floor(i/W),1,1)
  }
  $('atlasDate').textContent='Année '+Math.floor(map.turn/4)+' · '+w.towns.map((t,i)=>t.name+' '+map.pop[i]).join(' · ')
 }
 list('events',w.events.filter(e=>e.turn<=h.turn).slice(0,30).map(e=>'G'+e.turn+' · '+e.text))
}
function lineage(){
 const pop=new Uint16Array(w.lines.length)
 for(const a of w.cells)for(const id of a.id)if(id>=0)pop[id]++
 $('census').textContent=names.map((n,i)=>n+' '+w.count[i]).join(' · ')+' · '+w.moves+' déplacements'
 const select=$('branch')
 select.replaceChildren()
 for(let i=w.lines.length-1;i>=0;i--)select.add(new Option(names[w.lines[i].k]+' № '+(i+1)+' · '+(pop[i]||'disparue'),i))
 select.value=branch
 const t=w.lines[branch],path=[]
 for(let id=branch;id>=0&&path.length<=w.lines.length;id=w.lines[id].parent)path.push('№ '+(id+1))
 $('ancestry').textContent=path.join(' ← ')+' · Apparition G'+t.born+(t.end?' · Disparition G'+t.end+' · '+t.cause:' · '+pop[branch]+' parcelles')+' · Humidité préférée '+percent(t.water)+' · Mobilité '+percent(t.roam)
}
function panel(){
 if(active==='civ'){
  const id=$('town').selectedIndex,v=w.towns[id],l=w.links.find(q=>q.a===0&&q.b===id)
  $('pact').disabled=!l;$('pact').selectedIndex=l?[0,3,-4].indexOf(l.policy):0
  $('economy').textContent=w.towns.map(a=>a.name+' '+a.people).join(' · ')+' · '+w.trades+' sacs échangés · '+w.migrants+' migrations'
  $('local').textContent=v.food+' sacs · '+v.wood+' bois · '+v.homes+' maisons · '+(v.catch||0)+' poissons · '+(v.craft.map(k=>crafts[k]).join(', ')||'Aucune technique')+(l?' · Confiance '+l.trust+' %':'')
  if(recovery){
   const g=v.grid
   $('supply').textContent='Eau '+g.water+' / '+Math.ceil(v.people/3)+' · Énergie '+g.energy+' · Fret '+g.freight+' sacs par saison'
   $('sanitation').textContent='Santé '+(g.healthIndex??100)+' % · Eau contaminée à '+(g.pollution??0)+' % · Réserve '+(g.store||0)+' · Fret disponible '+(g.remaining??g.freight)+' · Climat +'+(w.warming||0).toFixed(2)+' °C'
   for(const [i,b] of [...$('works').children].entries())b.disabled=!!id||!v.people||!!g.site||g.built?.includes(i)
   $('buildings').textContent=(g.built?.map(i=>projects[i]).join(', ')||'Aucun équipement')+' · '+(g.spares??9)+' pièces dans les ruines'+(g.site?' · '+projects[g.site.i]+' '+g.site.stage+'/4':'')
   $('priority').disabled=!!id||!v.people
   $('priority').selectedIndex=g.priority
   $('repair').textContent=g.health.map((n,i)=>services[i]+' '+n+' %').join(' · ')+(id?' · Gestion autonome':g.health[g.priority]===100?' · Réseau restauré':v.wood?' · 1 bois par saison':' · Bois épuisé')
   const a=g.trial
   $('experiment').textContent=!v.people?'Université abandonnée':a?hypotheses[a.k]+' · '+a.n+'/4 saisons'+(g.energy<2?' · Alimentation insuffisante':''):'En attente d’une hypothèse'
   $('findings').replaceChildren(...g.tests.slice(0,3).map(r=>{
    const row=document.createElement('p')
    row.textContent=crafts[r.k]+' · '+(r.valid?'Adopté':'Non concluant')+' · Témoin '+r.base.toFixed(1)+' / Essai '+r.treated.toFixed(1)
    return row
   }))
   $('legend').hidden=$('layer').selectedIndex!==5
  $('coverage').textContent=$('layer').selectedIndex===5?'Retour au relief':'Voir la desserte'
  }
  list('news',w.annals.slice(0,20).map(e=>'G'+e.turn+' · '+e.text))
 }else if(active==='map'){
  const a=w.cells[selected]
  $('parcel').textContent=a?[(land[a.land]||(a.ocean?'Mer':a.lake?'Lac':a.ruin?'Ruines':a.river?'Rivière':a.tree?'Forêt':'Prairie')),a.fire?'Feu':a.flood?'Inondation':'','Humidité '+percent(a.wet),...a.id.map((id,k)=>id>=0?names[k]+' № '+(id+1):'')].filter(Boolean).join(' · '):'Choisis une parcelle.'
  if(large&&a){
   const roles=w.towns.flatMap(v=>v.workers.slice(0,v.people).filter(p=>p.i===selected).map(p=>jobs[p.job]))
   if(recovery)$('parcel').textContent+=' · Pluie '+Math.round((a.rain??w.rain)*100)+' mm'
   $('parcel').textContent+=' · Nappe '+percent(a.table)+(a.border>=0?' · '+w.towns[a.border].name:'')+(a.fish?' · '+Math.floor(a.fish)+' poissons':'')+' '+roles.join(', ')
  }
  if(a)for(const id of a.id)if(id>=0){
   const b=document.createElement('button');b.textContent='Suivre '+names[w.lines[id].k]+' № '+(id+1)
   b.onclick=()=>{branch=id;openPanel('life')};$('parcel').append(b)
  }
 }else if(active==='life')lineage()
 else if(active==='past')history()
 else if(active==='academy'){
  const t=w.trials[w.study]
  $('study').selectedIndex=w.study
  $('results').textContent=t.n?t.n+' essais · Témoin '+t.control+' sacs · Essai '+t.trial+' sacs · Écart moyen '+(t.sum/t.n).toFixed(1)+' · Succès '+percent(t.wins/t.n):'Avance d’une saison pour lancer le premier essai.'
  $('adopt').disabled=!proven(t)||w.practice.includes(w.study)
  $('village').textContent='Dernière récolte · '+w.grain+' sacs. '+(w.practice.map(i=>methods[i]).join(' · ')||'Culture traditionnelle')+' · Débit aval '+percent(w.flow)
 }
}
function render(){
 $('biome').textContent=recovery?'Val · 23.0':climates[w.climate]
 $('season').textContent=seasons[w.turn?(w.turn+3)%4:0]+' · G'+w.turn
 $('weather').textContent=w.weather+' · '+Math.round(w.rain*100)+' mm'
 $('stock').innerHTML=[[w.people,'Habitants'],[w.food,'Sacs'],[w.wood,'Bois']].map(([n,s])=>'<div>'+n+'<small>'+s+'</small></div>').join('')
 if(!$('planet').open){
  view??=diorama($('world'),select)
  view.update(w,$('layer').selectedIndex,selected)
 }
 panel()
}
methods.forEach(s=>$('study').add(new Option(s)))
climates.forEach(s=>$('climate').add(new Option(s)))
$('layer').onchange=render
$('study').onchange=e=>{w.study=e.target.selectedIndex;panel();save()}
$('adopt').onclick=()=>{adopt(w);panel();save();message(w.events[0].text)}
$('branch').onchange=e=>{branch=+e.target.value;lineage()}
$('metric').onchange=history
$('cursor').oninput=e=>{pause();index=+e.target.value;history()}
$('generate').onclick=()=>{
 if(!$('seed').reportValidity()||!confirm('Remplacer le monde actuel et sa chronique ? Les jardins et la réserve seront conservés.'))return
 pause();w=newWorld(+$('seed').value,$('climate').selectedIndex)
 selected=index=-1;branch=0;$('layer').selectedIndex=0
 view.move('fit');openPanel('');render();save();message('Nouveau monde · Graine '+w.origin)
}
if(orbitFirst)$('globe').click()
render();save()
