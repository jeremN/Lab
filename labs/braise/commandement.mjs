import {titles,secondary,dispatch,terrainFor,legacy,unlocked,bonus} from './front.mjs'
import {sight,price} from './doctrines.mjs'
import {flying,altitude,dam,douse} from './relief.mjs'
import {operation,terrain,gaps,rebuildBridge,embark,land,W,H,missions,start,step,defs,build,train,energy,ready,mobile,visible,dist,cell,order,strike,maps,spawn} from './vallee.mjs'
import {makeView} from './maquette.mjs'
const $=id=>document.getElementById(id),world=$('world'),menu=$('menu'),tray=$('tray'),map=$('map')
const budget=canvasBudget(30),key='braise-vallee-3',hud=$('marks'),c=hud.getContext('2d'),m=map.getContext('2d')
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))
let s=LabSession.read(key,v=>v.tiles?.length===W*H&&maps[v.id]&&Array.isArray(v.units)&&v.units.every(u=>defs[u.type]&&u.queue&&u.path))||start()
legacy(s)
const frontKey='braise-front-4'
const progress=LabSession.read(frontKey,v=>[0,1].every(f=>['won','stars'].every(k=>Array.isArray(v[f]?.[k])&&v[f][k].every(i=>Number.isInteger(i)&&i>=0&&i<12))))||[0,1].map(()=>({won:[],stars:[]}))
function record(){
 if(!s.campaign)return
 const side=progress[s.team]
 for(const k of ['won','stars'])for(const i of s[k])if(!side[k].includes(i))side[k].push(i)
 LabSession.write(frontKey,JSON.stringify(progress))
}
record()
const drill=['#ligue','#directoire'].indexOf(location.hash)
const exercise=location.hash==='#pont',revue=drill>=0||exercise||location.hash==='#revue'
if(revue){
 s=start()
 s.fog=false;s.next=1e9
 s.units=s.units.filter(u=>u.type==='hq'||u.type==='factory'||u.team===1)
 for(const [type,x,y] of [['twin',10.6,21],['walker',13.5,21],['zeppelin',13.7,23],['squad',10,19]]){
  const u=spawn(s,type,0,x,y)
  u.a=-.55
 }
 for(let x=12;x<=15;x++)for(let y=18;y<=21;y++){
  if(s.tiles[cell(x,y)]==='wood')s.tiles[cell(x,y)]='grass'
 }
 if(exercise){
  s.units=s.units.filter(u=>u.type==='hq')
  spawn(s,'engineer',0,26,22.5)
  spawn(s,'twin',0,25,20)
  const bus=spawn(s,'bus',0,26,25)
  spawn(s,'squad',0,25,25);embark(s,bus)
  spawn(s,'tank',1,38,22)
  spawn(s,'factory',1,39,26).hp=86
  s.scars.push({type:'tank',a:.35,x:27.5,y:20,at:-2})
  s.shots.push({x:32,y:22.5,left:0,total:1,damage:240,team:0,special:true,r:3})
  step(s,.01)
  rebuildBridge(s,{x:32,y:22.5})
 }
 if(drill>=0){
  s=start(0,drill)
  s.units=s.units.filter(u=>u.type==='hq')
  s.fog=false;s.next=1e9;s.charge[drill]=100
  const X=x=>drill?W-x:x
  for(let x=4;x<=16;x++)for(let y=17;y<=27;y++){
   const k=cell(X(x),y)
   if(['wood','hill'].includes(s.tiles[k]))s.tiles[k]='grass'
  }
  spawn(s,'lab',drill,X(7),26)
  spawn(s,'factory',drill,X(7),18)
  spawn(s,'power',drill,X(5),25)
  spawn(s,'port',drill,X(7),13)
  spawn(s,'factory',1-drill,X(14),22)
  spawn(s,'squad',1-drill,X(14),25)
  spawn(s,'gun',1-drill,X(15),19)
  if(drill){
   spawn(s,'walker',1,59,20)
   spawn(s,'zeppelin',1,55,24)
  }else{
   spawn(s,'scout',0,9.5,23)
   spawn(s,'scout',0,9,20)
   spawn(s,'tank',0,6,22)
  }
  s.units.filter(u=>u.team!==drill).forEach(u=>u.cool=45)
 }
 s.money[s.team]=900
}
let view
try{view=await makeView(world,budget)}catch(error){
 $('hint').innerHTML='Rendu 3D indisponible. <a href="classique.html">Jouer en classique</a>'
 $('hint').style.pointerEvents='auto'
 throw error
}
const {cam,project,point}=view

let ids=[],action='',effects=[],paused=false,editing=false,brush='wood',last=0,stamp=0,note='',until=0,drag=null,pinch=null,group=0
const pointers=new Map(),own=()=>s.units.filter(u=>u.team===s.team&&!u.cargoOf),selected=()=>own().filter(u=>ids.includes(u.id))
const tell=(text)=>{note=text;until=performance.now()+3400}
function focus(p){if(p){cam.x=p.x;cam.y=p.y;view.update()}}
function reset(){
 tracks=[];trackClock=0
 view.rebuild(s);effects=[];ids=[];action='';tray.hidden=true;paused=false
 frameBase()
 $('level').selectedIndex=s.id;$('faction').selectedIndex=s.team
 tell(maps[s.id][0]+' · '+(s.campaign?missions[s.op]:'Détruis les QG ennemis'))
}
let portrait=null
function frameBase(){
 portrait=world.clientHeight>world.clientWidth
 if(revue){
  if(drill>=0)Object.assign(cam,{x:drill?54.5:9.5,y:22,angle:portrait?(drill?1:-1)*Math.PI/2:0,tilt:.82,span:portrait?11:13})
  else if(exercise)Object.assign(cam,{x:32,y:22,angle:portrait?-Math.PI/2:0,tilt:.82,span:portrait?12:14})
  else Object.assign(cam,{x:12,y:22,angle:0,tilt:.68,span:portrait?8.6:8})
  view.update();return
 }
 const aspect=world.clientWidth/world.clientHeight
 cam.angle=portrait?(s.team?1:-1)*Math.PI/2:s.team?Math.PI:0
 cam.span=portrait?Math.min(18,aspect*34):Math.min(26,48/aspect)
 const offset=portrait?cam.span/aspect/Math.sin(cam.tilt)/2:cam.span*aspect/2
 focus({x:s.team?64-offset:offset,y:s.units.find(v=>v.type==="hq"&&v.team===s.team)?.y??22})
}
function resize(){
 if(portrait!==(world.clientHeight>world.clientWidth))frameBase()
 view.resize()
 hud.width=hud.clientWidth;hud.height=hud.clientHeight
}
function save(){if(!editing&&!revue)LabSession.write(key,JSON.stringify(s))}
addEventListener('resize',resize)
addEventListener('pagehide',save)
document.onvisibilitychange=()=>{if(document.hidden){save();paused=true}}
function togglePause(){paused=!paused;$('stop').textContent=paused?'▶':'II'}
$('stop').onclick=togglePause
$('base').onclick=()=>focus(own().find(u=>u.type==='hq'))
function zoom(k){cam.span=clamp(cam.span*k,8,66);view.update()}
$('in').onclick=()=>zoom(.77)
$('out').onclick=()=>zoom(1.3)
$('angle').onclick=()=>{cam.angle+=Math.PI/4;view.update()}
function shift(a,b){
 cam.x=clamp(cam.x+a.x-b.x,0,W);cam.y=clamp(cam.y+a.y-b.y,0,H);view.update()
}
world.ondblclick=e=>{
 const p=point(e.clientX,e.clientY)
 focus(p);zoom(.7)
}
world.onwheel=e=>{
 e.preventDefault()
 const p=point(e.clientX,e.clientY)
 zoom(Math.exp(e.deltaY*.001))
 shift(p,point(e.clientX,e.clientY))
}
map.onpointerdown=e=>{const b=map.getBoundingClientRect();focus({x:(e.clientX-b.left)*W/b.width,y:H-(e.clientY-b.top)*H/b.height})}
function hide(){tray.hidden=true;action='';tray.classList.remove('radial')}
function wheel(x,y){
 const p=point(x,y)
 if(p.x<0||p.y<0||p.x>=W||p.y>=H)return
 const choices=['power','gun','camp','wall','mine','radar']
 sheet(choices.map(t=>[defs[t][0],defs[t][1]+' ⚙',()=>{
  const error=build(s,t,s.team,p.x,p.y)
  tell(error||'Construction · '+defs[t][0])
 }]))
 tray.classList.add('radial')
 const b=world.getBoundingClientRect()
 tray.style.setProperty('--posX',clamp(x-b.left,143,b.width-143)+'px')
 tray.style.setProperty('--posY',clamp(y-b.top,126,b.height-126)+'px')
 Array.from(tray.children).forEach((el,i)=>{
  const a=i*Math.PI/3
  el.style.setProperty('--dx',(i===6?0:Math.sin(a)*102)+'px')
  el.style.setProperty('--dy',(i===6?0:-Math.cos(a)*90)+'px')
 })
}
function sheet(options){
 tray.replaceChildren();action=''
 for(const [name,sub,fn] of options.concat([['Fermer','',hide]])){
  const b=document.createElement('button')
  b.textContent=name
  if(sub){const p=document.createElement('small');p.textContent=sub;b.append(p)}
  b.onclick=()=>{hide();fn()}
  tray.append(b)
 }
 tray.hidden=false
}
function setMode(mode,text){action=mode;tell(text)}
$('build').onclick=()=>sheet(Object.keys(defs).filter(t=>t!=='hq'&&!defs[t][3]).map(t=>{
 const [name,cost,,,,,,watts]=defs[t]
 return [name,cost+' ⚙ '+(t==='wall'?'Arrête les tirs directs au sol':'')+(watts?(watts>0?'+':'')+watts+' ⚡':''),()=>setMode(t,'Touche le terrain · '+name)]
}))
$('train').onclick=()=>sheet(Object.keys(defs).filter(t=>defs[t][8]&&(!s.team||t!=='scout')).map(t=>{
 const [name,cost,,,,,,,base]=defs[t]
 return [name,price(t,cost,s.team)+' ⚙ · '+defs[base][0],()=>tell(train(s,t,s.team)||name+' en production')]
}))
$('select').onclick=()=>{hide();ids=own().filter(u=>mobile(u)&&u.type!=='truck').map(u=>u.id);tell(ids.length+' unités · touche la destination')}
let groupStart=0
$('group').onpointerdown=()=>groupStart=performance.now()
$('group').onclick=()=>{
 if(!s.groups[group].length||performance.now()-groupStart>450){
  s.groups[group]=[...ids];tell('Groupe '+(group+1)+' mémorisé')
 }else{ids=[...s.groups[group]];focus(selected()[0])}
}
$('orders').onclick=()=>sheet([
 ['Reconstruire','Génie · 8 s',()=>{
  if(!gaps(s).length)return tell('Tous les ponts sont intacts')
  if(!own().some(u=>u.type==='engineer'))return tell('Former → Génie à la caserne')
  setMode('bridge','Touche la croix jaune du pont à rétablir')
 }],
 ['Éteindre','25 ⚙ · incendie',()=>setMode('water','Rayon 3,5 cases · ou poste un ingénieur à moins de 2,6 cases')],
 ['Tenir','Feu libre',()=>{for(const u of selected()){u.path=[];u.hold=true;delete u.job;delete u.mark}}],
 ['Ralliement','Renforts',()=>setMode('rally','Touche la destination des renforts')],
 ['Autre groupe','1 ⇄ 2',()=>{group=1-group;$('group').textContent='Groupe '+(group+1)}],
 ['Embarquer','Transport',()=>{
  const v=selected().find(u=>u.type==='bus')
  const error=embark(s,v)
  if(error)return tell(error)
  ids=[v.id];tell('Escouade embarquée')
 }],
 ['Débarquer','Transport',()=>{
  if(!selected().some(v=>v.type==='bus'&&s.units.some(u=>u.cargoOf===v.id)))return tell('Choisis un transport chargé')
  setMode('land','Touche le sol à moins de 4 cases du transport')
 }],
 ['Déployer','Convoi QG',()=>{
  const v=selected().find(u=>u.type==='rig')
  if(!v||s.tiles[cell(v.x,v.y)]==='bridge')return tell('Choisis un convoi hors des ponts')
  spawn(s,'hq',s.team,v.x,v.y).build=5;s.units=s.units.filter(u=>u!==v);ids=[]
 }],
 ['Réparer','25 ⚙',()=>{
  const v=selected()[0]
  if(v&&v.hp<v.max&&s.money[s.team]>=25){s.money[s.team]-=25;v.hp=Math.min(v.max,v.hp+80)}
  else tell('Choisis une unité endommagée et réserve 25 crédits')
 }]
])
$('power').onclick=()=>setMode('strike',s.team?'Canon ferroviaire · vise le centre de la salve':'Rayon orbital · vise un losange turquoise')
function tap(x,y){
 if(!tray.hidden)return hide()
 const p=point(x,y)
 if(p.x<0||p.y<0||p.x>=W||p.y>=H)return
 if(editing)return editCell(p)
 if(action){
  let error
  if(action==='strike')error=strike(s,s.team,p.x,p.y)
  else if(action==='bridge')error=rebuildBridge(s,p)
  else if(action==='land')error=land(s,selected().find(v=>v.type==='bus'&&s.units.some(u=>u.cargoOf===v.id)),p)
  else if(action==='water')error=douse(s,p.x,p.y)
  else if(action==='rally'){
   for(const u of own())if(!mobile(u))u.rally={x:p.x,y:p.y}
  }else error=build(s,action,s.team,p.x,p.y)
  if(!error||action==='strike')hide()
  return tell(error||'Ordre confirmé')
 }
 let closest,range=24
 for(const u of s.units){
  if(u.cargoOf||u.team!==s.team&&!visible(s,u))continue
  const screen=project(u.x,u.y,u.type==='zeppelin'?2.42:flying(u)?1.7:u.type==='walker'?.91:mobile(u)?.28:.65)
  const d=Math.hypot(x-screen.x,y-world.getBoundingClientRect().top-screen.y)
  if(d<range){range=d;closest=u}
 }
 if(closest?.team===s.team){
  ids=[closest.id];return tell(defs[closest.type][0]+' · '+Math.ceil(closest.hp)+' PV'+(altitude(s,closest.x,closest.y)>.9&&!flying(closest)&&defs[closest.type][4]?' · hauteur +1,5 portée':'')+(closest.queue.length?' · file '+closest.queue.length:''))
 }
 const troops=selected().filter(mobile)
 if(!troops.length)return tell('Choisis une unité ou touche Troupes')
 let count=0
 troops.forEach((u,i)=>{
  const target=closest||p
  if(order(s,u,target.x+(i%3)*.51,target.y+Math.floor(i/3)*.54)||order(s,u,target.x,target.y))count++
  if(closest)u.mark=closest.id
 })
 tell(count?count+' en route':'Accès bloqué')
}
function pair(){
 const [a,b]=pointers.values()
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,dist(a,b)),a:Math.atan2(b.y-a.y,b.x-a.x)}
}
world.oncontextmenu=e=>e.preventDefault()
world.onpointerdown=e=>{
 world.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(pointers.size>=2){pinch=pair();drag=null;return}
 drag={x:e.clientX,y:e.clientY,t:performance.now(),p:point(e.clientX,e.clientY),box:e.shiftKey}
}
world.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return
 const x=e.clientX,y=e.clientY
 pointers.set(e.pointerId,{x,y})
 if(pinch&&pointers.size===2){
  const n=pair(),anchor=point(pinch.x,pinch.y)
  cam.angle+=n.a-pinch.a;zoom(pinch.d/n.d)
  shift(anchor,point(n.x,n.y));pinch=n
 }else if(drag){
  if(!drag.moved&&Math.hypot(x-drag.x,y-drag.y)<7)return
  if(!drag.moved)drag.box||=performance.now()-drag.t>330
  drag.moved=true
  if(drag.box){drag.b={x,y};return}
  shift(drag.p,point(x,y))
 }
}
world.onpointerup=e=>{
 pointers.delete(e.pointerId)
 if(drag?.b){
  ids=own().filter(u=>{
   const p=project(u.x,u.y);p.y+=world.getBoundingClientRect().top
   return mobile(u)&&(drag.x-p.x)*(e.clientX-p.x)<=0&&(drag.y-p.y)*(e.clientY-p.y)<=0
  }).map(u=>u.id)
 }else if(drag&&!drag.moved){
  if(!editing&&!action&&performance.now()-drag.t>450)wheel(e.clientX,e.clientY)
  else tap(e.clientX,e.clientY)
 }
 pinch=drag=null
}
world.onlostpointercapture=world.onpointercancel=e=>{if(pointers.delete(e.pointerId))pinch=drag=null}
maps.forEach(([label])=>$('level').add(new Option(label)))
budget.panel(menu,world,resize)
function guide(){
 hide()
 $('objective').textContent=(s.end||maps[s.id][0])+' · '+(s.campaign?titles[s.op]+' · '+missions[s.op]+(s.op===5||s.op===11?'':' ou détruire les QG ennemis')+' · '+(bonus(s)?'★ ':'☆ ')+secondary(s.op)+' · '+dispatch(s.op)+(s.dispatched?' (passé)':' à 40 s'):'Escarmouche · Détruire les QG ennemis')
 $('next').hidden=!s.campaign
 $('fog').textContent=s.fog?'Dissiper la brume':'Activer la brume'
 menu.showModal()
}
$('pause').onclick=guide
$('resume').onclick=()=>menu.close()
$('view').onclick=()=>{cam.tilt=cam.tilt>.9?.82:1.29;view.update()}
$('fog').onclick=()=>{s.fog=!s.fog;menu.close()}
function begin(id,team,op=null){
 if((s.time>2||s.campaign)&&!s.end&&!editing&&!confirm('Remplacer la bataille en cours ? Les secteurs conquis restent acquis.'))return
 s=op===null?start(id,team):operation(op,team,progress[team])
 editing=false
 if(!s.campaign){
  s.money.fill(Number($('funds').value));s.interval=Number($('pace').value)
  s.next=s.interval;s.fog=$('mist').checked
 }
 $('front').close();menu.close();reset();save()
}
function miniature(i){
 const id=terrainFor[i],{tiles,towns}=terrain(id,12+i*37)
 const [,grass,wood,road,water]=maps[id]
 const palette={grass,wood,road,water,bridge:'#ffe5a0',hill:'#785640',block:'#444b49'}
 const card=document.createElement('canvas')
 card.width=W;card.height=H
 const ctx=card.getContext('2d')
 tiles.forEach((tile,k)=>{
  ctx.fillStyle=palette[tile];ctx.fillRect(k%W,H-1-Math.floor(k/W),1,1)
 })
 for(const t of towns){
  ctx.fillStyle='#653822';ctx.fillRect(t.x-2,H-t.y-2,5,5)
  ctx.fillStyle='#fff9cb';ctx.fillRect(t.x-1,H-t.y-1,3,3)
 }
 return card
}
function board(team){
 const {won,stars}=progress[team]
 const grid=$('regions')
 grid.replaceChildren()
 $('report').textContent=(team?'Directoire':'Ligue')+' · '+(won.length===12?'Front conquis':won.length+'/12 secteurs')+' · '+stars.length+' ★  +'+15*stars.length+' crédits'
 function pick(i){
  Array.from(grid.children).forEach((el,j)=>el.setAttribute('aria-pressed',String(j===i)))
  $('brief').innerHTML='<b>'+maps[terrainFor[i]][0]+' · '+titles[i]+'</b><br>'+missions[i]+'<br>★ '+secondary(i)+' (+15 crédits)<br>⚑ '+dispatch(i)+' à 40 s'
  $('deploy').textContent=won.includes(i)?'Rejouer ce secteur':'Déployer les troupes'
  $('deploy').onclick=()=>begin(terrainFor[i],team,i)
 }
 titles.forEach((name,i)=>{
  const el=document.createElement('button')
  el.disabled=!unlocked(won,i)&&!won.includes(i)
  el.innerHTML='<small>'+(stars.includes(i)?'★':won.includes(i)?'✓':el.disabled?'–':'⚑')+' '+String(i+1).padStart(2,'0')+'</small><span>'+name+'</span>'
  el.prepend(miniature(i))
  el.onclick=()=>pick(i)
  grid.append(el)
 })
 const i=titles.findIndex((_,j)=>!won.includes(j)&&unlocked(won,j))
 pick(i<0?11:i)
 $('front').showModal()
}
$('back').onclick=()=>$('front').close()
$('skirmish').onclick=()=>begin($('level').selectedIndex,$('faction').selectedIndex)
$('campaign').onclick=()=>board($('faction').selectedIndex)
$('next').onclick=()=>board(s.team)
function editor(){
 sheet(['wood','hill','road','grass'].map((t,i)=>[['Bois','Colline','Route','Prairie'][i],'',()=>{brush=t;tell('Touche une case · Ordres pour les outils')}]).concat([
  ['Générer','Nouveau relief',()=>{s=start(s.id,s.team,Math.floor(Math.random()*99000));s.fog=false;view.rebuild(s)}],
  ['Partager','Lien',async()=>{
   const url=new URL(location.href)
   url.hash=btoa(JSON.stringify([s.id,s.seed,s.edits]))
   try{await navigator.clipboard.writeText(url.href);tell('Lien copié')}catch{prompt('Lien de la carte',url.href)}
  }],
  ['Jouer','Cette carte',()=>{editing=false;s.fog=true;save();tell('Bataille lancée')}]
 ]))
}
const orders=$('orders').onclick
$('orders').onclick=()=>editing?editor():orders()
$('edit').onclick=()=>{
 if(!s.end&&s.time>2&&!confirm('Ouvrir une nouvelle carte ? Ta sauvegarde restera intacte jusqu’à Jouer.'))return
 editing=true;s=start($('level').selectedIndex,$('faction').selectedIndex);s.fog=false
 menu.close();reset();editor()
}
function editCell(p){
 const i=cell(p.x,p.y)
 if(['water','bridge'].includes(s.tiles[i])||s.wells.concat(s.towns,s.units).some(u=>dist(p,u)<1.5))return tell('Case réservée')
 if(s.edits.length>=180)return tell('Limite de 180 modifications')
 s.edits=s.edits.filter(([j])=>j!==i);s.edits.push([i,brush]);s.tiles[i]=brush
 view.rebuild(s)
}
if(location.hash.length>1&&location.hash.length<6000){
 try{
  const [id,seed,edits]=JSON.parse(atob(location.hash.slice(1)))
  if(Number.isInteger(id)&&maps[id]&&Number.isInteger(seed)&&Array.isArray(edits)&&edits.length<=180&&edits.every(e=>Array.isArray(e)&&Number.isInteger(e[0])&&['wood','hill','road','grass'].includes(e[1]))){
   editing=true;s=start(id,0,seed,edits);s.fog=false
  }
 }catch{}
}
const ink=['#00fff2','#ff5331']
let tracks=[],trackClock=0
function overlay(){
 const w=hud.width,h=hud.height
 c.clearRect(0,0,w,h)
 if(trackClock>s.time){tracks=[];trackClock=0}
 if(s.time-trackClock>.27){
  trackClock=s.time
  for(const u of s.units)if(['truck','how','tank','bus'].includes(u.type)&&u.path.length&&visible(s,u)){
   tracks.push({x:u.x,y:u.y,a:u.a,t:s.time})
  }
  tracks=tracks.filter(t=>s.time-t.t<12).slice(-360)
 }
 for(const t of tracks){
  c.strokeStyle='rgba(77,44,21,'+(.24*(1-(s.time-t.t)/12))+')'
  c.lineWidth=Math.max(1,w/900)
  for(const d of [-.48,.48]){
   const a=project(t.x+Math.sin(t.a)*d,t.y-Math.cos(t.a)*d)
   const b=project(t.x+Math.sin(t.a)*d+.33*Math.cos(t.a),t.y-Math.cos(t.a)*d+.33*Math.sin(t.a))
   c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()
  }
 }
 if(action&&defs[action]){
  c.fillStyle='#11343235';c.fillRect(0,0,w,h)
  c.strokeStyle='#c7fff2a1';c.lineWidth=1.5
  const mines=action==='mine'
  for(const u of mines?s.wells:own().filter(v=>!mobile(v)&&ready(v)&&v.type!=='wall')){
   const p=project(u.x,u.y),r=Math.min(w,h)/cam.span*(mines?2:10)
   c.beginPath();c.ellipse(p.x,p.y,r,r*Math.sin(cam.tilt),0,0,Math.PI*2);c.stroke()
  }
 }
 if(s.fog){
  c.fillStyle='rgba(16,39,54,.34)';c.fillRect(0,0,w,h)
  c.globalCompositeOperation='destination-out'
  for(const u of own())if(ready(u)){
   const {x,y}=project(u.x,u.y),r=Math.min(w,h)/cam.span*(u.type==='radar'&&energy(s,u.team)>=0?17:sight(u))
   c.save();c.translate(x,y);c.scale(1,Math.sin(cam.tilt))
   const g=c.createRadialGradient(0,0,r*.65,0,0,r);g.addColorStop(0,'black');g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
  }
  c.globalCompositeOperation='source-over'
 }
 for(const u of s.units){
  if(u.cargoOf||u.team!==s.team&&!visible(s,u))continue
  const p=project(u.x,u.y)
  if(ids.includes(u.id)&&u.path.length){
   c.beginPath();c.moveTo(p.x,p.y)
   for(const a of u.path){const q=project(a.x,a.y);c.lineTo(q.x,q.y)}
   c.setLineDash([6,5]);c.strokeStyle='#fff4c2';c.lineWidth=2;c.stroke();c.setLineDash([])
  }
  if(u.type==='wall'&&s.time-u.blocked<.45){
   c.strokeStyle='#ffdd8b';c.lineWidth=3;c.beginPath();c.arc(p.x,p.y,5+26*(s.time-u.blocked),0,Math.PI*2);c.stroke()
  }
  if(u.hp<u.max||u.build||u.queue.length){
   const {x,y}=project(u.x,u.y,2)
   c.fillStyle='#153737';c.fillRect(x-16,y,32,5);c.fillStyle=u.build?'#ffc856':ink[u.team];c.fillRect(x-15,y+1,30*(u.build?1-u.build/5:u.hp/u.max),3)
   if(u.queue.length){c.fillStyle='#153737';c.fillRect(x-28,y-16,56,15);c.fillStyle='white';c.textAlign='center';c.fillText(u.queue.length+' · '+Math.ceil(u.queue[0].left)+' s',x,y-5)}
  }
 }
 for(const gap of gaps(s)){
  const {x,y}=project(gap.x,gap.y,.5)
  c.fillStyle='#153737';c.beginPath();c.arc(x,y,13,0,Math.PI*2);c.fill()
  c.font='bold 17px sans-serif';c.fillStyle='#ffda65';c.textAlign='center'
  c.fillText(gap.work?Math.ceil(8-gap.work):'×',x,y+6)
  c.strokeStyle=c.fillStyle;c.lineWidth=3;c.beginPath();c.arc(x,y,13,-Math.PI/2,Math.PI*gap.work/4-Math.PI/2);c.stroke()
 }
 for(const u of s.units)if(u.markedUntil>s.time&&visible(s,u)){
  const {x,y}=project(u.x,u.y,2.4)
  c.beginPath();c.moveTo(x,y-7);c.lineTo(x+7,y);c.lineTo(x,y+7);c.lineTo(x-7,y);c.closePath()
  c.fillStyle='#063c48';c.fill();c.strokeStyle='#52ffe6';c.lineWidth=2;c.stroke()
 }
 if(s.rail?.target){
  c.strokeStyle='#ffbc58';c.lineWidth=2;c.setLineDash([6,4])
  c.beginPath()
  for(let i=0;i<=40;i++){
   const a=i*Math.PI/20,q=project(s.rail.target.x+2.45*Math.cos(a),s.rail.target.y+4.45*Math.sin(a))
   c.lineTo(q.x,q.y)
  }
  c.stroke();c.setLineDash([])
 }
 for(const t of s.towns)if(t.timer){
  const {x,y}=project(t.x,t.y,2.1)
  c.fillStyle='#153737';c.fillRect(x-21,y-6,42,6);c.fillStyle=ink[t.by];c.fillRect(x-20,y-5,10*t.timer,4)
 }
 for(const t of s.towns)if(s.time-t.delivery<3){
  const {x,y}=project(t.x,t.y,2.4)
  c.fillStyle='#153737';c.fillRect(x-25,y-14,50,21)
  c.fillStyle='#ffda65';c.font='bold 14px sans-serif';c.textAlign='center';c.fillText('+60 ⚙',x,y+1)
 }
 if(drag?.b){
  c.strokeStyle='#fff6d0';c.strokeRect(drag.x,drag.y-world.getBoundingClientRect().top,drag.b.x-drag.x,drag.b.y-drag.y)
 }
 m.setTransform(5,0,0,-5,0,220)
 const palette={road:'#ceae7f',wood:'#38604a',hill:'#726045',water:'#298699',bridge:'#f2d394',block:'#66737a'}
 for(let i=0;i<s.tiles.length;i++){m.fillStyle=palette[s.tiles[i]]||'#86935e';m.fillRect(i%W,i/W|0,1,1)}
 for(const gap of gaps(s)){m.fillStyle='#ffe161';m.fillRect(gap.x-1,gap.y-1,2,2)}
 const hub=dam(s)
 if(hub){m.fillStyle='#ffe161';m.fillRect(hub.x-1.6,hub.y-1,3.2,2)}
 for(const f of s.fires||[]){m.fillStyle='#ff6900';m.fillRect(f.i%W,f.i/W|0,1.6,1.6)}
 for(const p of s.wells){m.fillStyle='#ffcb59';m.fillRect(p.x-1,p.y-1,2,2)}
 for(const u of s.units)if(!u.cargoOf&&(u.team===s.team||visible(s,u))){
  const r=u.type==='hq'?1.9:.92;m.fillStyle=ink[u.team];m.fillRect(u.x-r,u.y-r,r*2,r*2)
 }
 const b=world.getBoundingClientRect()
 m.strokeStyle='white';m.lineWidth=.55;m.beginPath()
 for(const [x,y] of [[b.left,b.top],[b.right,b.top],[b.right,b.bottom],[b.left,b.bottom]]){
  const pt=point(x,y);m.lineTo(pt.x,pt.y)
 }
 m.closePath();m.stroke()
}
function frame(now){
 const elapsed=(now-last)/1000,dt=Math.min(.09,elapsed);last=now
 if(!menu.open&&!document.hidden){
  budget.sample(elapsed,resize)
  if(!paused&&!editing&&!s.end){
   let changed=false
   const was=s.dispatched
   step(s,dt,(p,r)=>{effects.push({x:p.x,y:p.y,radius:r?.79:.35,age:0});if(r&&p.terrainChanged)changed=true})
   if(!was&&s.dispatched)tell(dispatch(s.op))
   if(changed)view.rebuild(s)
   effects=effects.filter(e=>(e.age+=dt*1.6)<1)
   if(now-stamp>4500){save();stamp=now}
   if(s.end){save();if(!revue){record();guide()}}
  }
  view.draw(s,ids,effects);overlay()
  $('stock').classList.toggle('low',energy(s,s.team)<0)
  $('stock').textContent=Math.floor(s.money[s.team])+' ⚙  ·  '+energy(s,s.team)+' ⚡'
  $('power').textContent=s.team&&s.rail?.target?(s.rail.offline?'Hors ligne':'Rail '+s.rail.index+'/6'):(s.team?'Rail ':'Rayon ')+Math.floor(s.charge[s.team])+'%'
  $('stop').textContent=paused?'▶':'II'
  $('hint').textContent=now<until?note:editing?'Éditeur · Ordres pour les outils':action?'Touche une cible · Troupes pour annuler':paused?'Pause tactique · donne tes ordres':s.end|| (energy(s,s.team)<0?'Panne · construis une centrale':s.campaign&&!ids.length?missions[s.op]+(s.op===5||s.op===11?'':' · '+Math.floor(s.score||0)):ids.length?'Sélection × '+selected().length+' · touche la destination':'Glisse pour explorer · touche une unité')
  for(const b of document.querySelectorAll('footer button'))b.disabled=editing&&b.id!=='orders'
 }
 requestAnimationFrame(frame)
}
reset();resize()
if(location.hash==="#front"){guide();board(s.team)}
if(revue){
 $('pause').textContent='Retour'
 $('pause').onclick=()=>{history.replaceState(null,'','index.html');location.reload()}
 $('pause').setAttribute('aria-label','Revenir à la partie')
 tell(drill>=0?'Pouvoir prêt · vise l’usine adverse':exercise?'Le Génie rétablit le pont · protège le chantier':'Manœuvres libres · sans sauvegarde')
}
requestAnimationFrame(frame)
