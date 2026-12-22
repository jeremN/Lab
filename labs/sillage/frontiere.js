import {decor} from './decors.js'
import {operate,flightPose} from './flottille.js'
import {aimBatteries} from './batteries.js'
import {prepareCapital} from './capital.js'
import {spinHabitat} from './habitat.js'
import {course,rendezvous,supplyHalo,singularity,docks,evolve,navigate,orbitView,deliver,officers,distance} from './system10.js'
import {graphicsProfile} from './graphics.js'
import {fracture,split} from './fracture.js'
import {renderer,ship,model,random} from './render.js'
import {catalog} from './architecture.js'
import {fleet} from './sim.js'
import {restore,price,exchange,resolve,sortie,sectors,factions,modules} from './frontier.js'
const $=id=>document.getElementById(id),sky=$('sky'),ctx=sky.getContext('2d'),canvas=$('models')
const draw=await renderer(canvas,null,true),key='sillage-frontiere-1',rng=random(77)
let quality='auto'
try{quality=localStorage.getItem('sillage-graphics')||quality}catch{}
const gl=canvas.getContext('webgl2')
const profile=graphicsProfile(quality,navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4||gl?.getParameter(gl.MAX_TEXTURE_SIZE)<8192)
let state=restore(),zone=0,side=0,kind='destroyer',g,paused=false,stick,w,h,r,portrait,last=0,notice=''
try{
 const saved=LabSession.read(key,s=>Array.isArray(s.ports)&&s.ports.length===3&&Number.isInteger(s.day))
 state=restore(saved)
 if(Number.isInteger(saved?.zone)&&saved.zone in sectors)zone=saved.zone
 if(saved?.side===1)side=1
 if(Object.hasOwn(catalog,saved?.kind))kind=saved.kind
}catch{}
function save(){
 try{LabSession.write(key,JSON.stringify({...state,zone,side,kind}))}
 catch{notice='Sauvegarde locale indisponible'}
}
const traffic=ship([241,178,65],false,false,'supply'),station=ship([120,216,255],false,false,'station')
const additions=['shipWorks','battery','refinery'].map(id=>ship([248,165,23],false,false,id))
const opponent=ship([255,90,35],false,false,'corvette')
let halo,civilians,shards,hero,rival,capital,tracking=false,replay=null,records=[],dock=-1
const reduceFittings=matchMedia('(prefers-reduced-motion: reduce)')
const orbit=state.orbit
let savedAt=0
function snapshot(){
 if(records.length&&g.time-records.at(-1).time<.052)return
 const p={...g.p},enemy={...g.enemy}
 records.push({...g,p,enemy,hero,rival,missiles:g.missiles.map(m=>({...m,target:m.target===g.p?p:enemy})),fx:g.fx.map(f=>({...f}))})
 if(records.length>150)records.shift()
}
function replayToggle(){
 if(replay){
  replay=null;screen(!!g)
  if(g){paused=true;$('pause').textContent='Reprendre'}
  else menu()
 }else if(records.length){
  replay={time:records[0].time,index:0}
  screen(true);$('controls').hidden=$('pause').hidden=true
 }
 $('review').textContent=replay?'Retour':'Revoir'
}
$('review').onclick=$('again').onclick=replayToggle
$('tracking').onclick=()=>{tracking=!tracking;$('tracking').textContent=tracking?'Vue large':'Caméra'}
let photoQueued=false
$('photo10').onclick=()=>{photoQueued=true}
function takePhoto(){
 const output=document.createElement('canvas')
 output.width=w;output.height=h
 const c=output.getContext('2d')
 c.drawImage(sky,0,0);c.drawImage(canvas,0,0)
 const a=document.createElement('a');a.download='Sillage.png';a.href=output.toDataURL();a.click()
}
const stars=Array.from({length:680},()=>[rng(),rng(),rng()])
const background=document.createElement('canvas')
function resize(){
 const d=profile.value*Math.min(quality==='film'?3.5:2,devicePixelRatio,Math.sqrt((quality==='film'?3200000:2000000)/innerWidth/innerHeight))
 w=background.width=canvas.width=sky.width=innerWidth*d
 h=background.height=canvas.height=sky.height=innerHeight*d
 portrait=w<h;r=portrait?Math.min(w/20,h/40):Math.min(w/34,h/24)
 const c=background.getContext('2d')
 c.fillStyle='#030813';c.fillRect(0,0,w,h)
 for(let i=0;i<80;i++){
  const [u,v,a]=stars[i],x=u*w,y=(.2+.49*u+.49*(v-.5))*h
  const grad=c.createRadialGradient(x,y,0,x,y,(.04+a*.23)*w)
  grad.addColorStop(0,['#25698238',i%2?'#86446561':'#a45a3670','#564fbb48'][zone])
  grad.addColorStop(1,'#0c294000');c.fillStyle=grad;c.fillRect(0,0,w,h)
 }
 for(const [x,y,a] of stars){c.fillStyle='rgba(220,237,255,'+a+')';c.fillRect(x*w,y*h,a*2,a*2)}
 if(zone===0&&!orbit.active){
  c.save();c.translate(w*.29,h*.43);c.rotate(-.43)
  const radius=Math.max(w,h)*.18
  function ring(a,b){
   for(let i=0;i<80;i++){
    const d=radius*(1.29+i*.018)
    c.beginPath();c.ellipse(0,0,d,d*.18,0,a,b);c.strokeStyle=i%6?'#aacecd52':'#aaf4ff18';c.lineWidth=radius*.006;c.stroke()
   }
  }
  ring(Math.PI,2*Math.PI)
  const grad=c.createRadialGradient(-radius*.67,-radius*.68,0,0,0,radius)
  ;['#bbe9d9','#48889c','#19405c','#071225','#081425','#205070'].forEach((col,i)=>grad.addColorStop([0,.27,.54,.79,.99,1][i],col))
  c.fillStyle=grad;c.beginPath();c.arc(0,0,radius,0,7);c.fill();ring(0,Math.PI);c.restore()
 }
}
addEventListener('resize',resize)
sectors.forEach((s,i)=>$('zone').add(new Option(s,i)))
for(const [id,[name,length]] of Object.entries(catalog))$('kind').add(new Option(name+' · '+length+' m',id))
factions.forEach((s,i)=>$('side').add(new Option(s,i)))
officers.forEach((v,i)=>$('officer').add(new Option(v,i)))
sectors.forEach((v,i)=>$('destination').add(new Option(v,i)))
$('destination').add(new Option('Singularité · danger',3))
$('destination').add(new Option('Halo · fret +16 CR',4))
$('officer').onchange=e=>{orbit.officer=+e.target.value;save()}
$('contract').onclick=()=>{orbit.contract=orbit.contract<0?(zone+1)%3:-1;save();menu()}
function explore(resume=false){
 if(!resume){[orbit.x,orbit.y]=docks[zone];orbit.goal=-1}
 orbit.active=true;resize();save()
 halo??=ship([226,117,43],false,false,'halo',false,'plain','orbis')
 if(!halo.authored&&quality!=='eco'&&!matchMedia('(pointer:coarse)').matches){
  const upgrade=()=>{halo=ship([226,117,43],false,true,'halo',false,'plain','orbis')}
  if(!prepareCapital('halo',quality,upgrade))upgrade()
 }
 capital??=ship([252,182,89],false,false,'dread')
 civilians??=[traffic,ship([123,205,245],false,false,'cistern',false,'race'),ship([252,182,89],false,false,'courier',false,'race')]
 hero=ship([122,222,255],false,false,kind)
 shards=Array.from({length:7},(_,i)=>split(hero,x=>Math.min(6,Math.max(0,Math.floor((x+1.7)*2)))===i).debris).filter(Boolean)
 $('destination').value=orbit.goal>=0?orbit.goal:orbit.contract>=0?orbit.contract:(zone+1)%3
 $('port').hidden=true;$('orbitControls').hidden=false
 $('score').textContent='Carte solaire'
}
$('orbit').onclick=()=>explore()
$('go').onclick=()=>{orbit.goal=+$('destination').value;save()}
$('land').onclick=()=>{
 if(rendezvous(orbit)){if(supplyHalo(state))save();return}
 if(dock<0)return
 zone=dock;orbit.active=false;orbit.goal=-1;stick=null
 notice=deliver(state,dock)?orbit.log:'Amarrage · '+sectors[zone]
 $('orbitControls').hidden=true;screen(false);save();resize();menu()
}
function menu(){
 $('again').hidden=!records.length
 $('officer').value=orbit.officer
 $('contract').textContent=orbit.contract<0?'Accepter · courrier vers '+sectors[(zone+1)%3]:'Annuler le courrier'
 $('job').textContent=orbit.contract<0?'Livraison depuis la carte solaire · 18 CR':'Accoste à '+sectors[orbit.contract]+' en exploration.'

 const q=state.ports[zone],v=price(q)
 $('zone').value=zone;$('side').value=side;$('kind').value=kind
 $('day').textContent='JOUR '+state.day+'   /   '+state.credits+' CR   /   FRET '+state.cargo+'/6'
 $('score').textContent='Frontière · '+state.ports.filter(q=>q.control===100*side).length+'/3'
 $('signal').textContent=state.ports.every(q=>q.control===100*side)?'Système unifié · '+factions[side]:notice||'Construction orbitale · marché local'
 $('league').textContent='Ligue '+(100-q.control)+' %';$('union').textContent=q.control+' % Consortium'
 $('control').value=q.control
 $('info').textContent='Renom '+state.rep[side]+' · '+['Anneaux · espace dégagé','Nébuleuse · guidage perturbé','Arc mobile · intercepteur neutralisé'][zone]
 $('stock').textContent=q.stock+' lots';$('buy').textContent='Acheter '+v;$('sell').textContent='Vendre '+Math.max(1,v-1)
 $('buy').disabled=!q.stock||state.cargo>=6||state.credits<v
 $('sell').disabled=!state.cargo||q.stock>=20
 $('build').replaceChildren()
 modules.forEach((m,i)=>{
  const b=document.createElement('button'),built=q.built&1<<i
  b.textContent=m+(built?' ✓':' · 20');b.disabled=!!built||state.credits<20
  b.onclick=()=>order(i);$('build').append(b)
 })
}
function order(id){if(exchange(state,zone,id)){save();menu()}}
$('buy').onclick=()=>order('buy');$('sell').onclick=()=>order('sell')
$('zone').onchange=e=>{zone=+e.target.value;resize();notice='';save();menu()}
function prepareHull(){if(quality==='film')prepareCapital(kind,quality)}
prepareHull()
$('kind').onchange=e=>{kind=e.target.value;prepareHull();save()}
$('side').onchange=e=>{side=+e.target.value;save();menu()}
const held=new Map(),keys=new Set()
function screen(active){
 $('camera').hidden=!active
 $('controls').hidden=$('pause').hidden=!active;$('port').hidden=$('hangar').hidden=active
 stick=null;held.clear();keys.clear();paused=false;$('pause').textContent='Pause'
}
$('launch').onclick=()=>{
 records=[];tracking=false;$('tracking').textContent='Caméra'
 rival=opponent
 hero=ship([122,222,255],false,quality==='film',kind)
 g=sortie(state,zone,side,kind);screen(true)
}
$('pause').onclick=()=>{
 paused=!paused;stick=null;held.clear();keys.clear()
 $('pause').textContent=paused?'Reprendre':'Pause'
}
addEventListener('blur',()=>{if(g&&!paused)$('pause').click()})
addEventListener('keydown',e=>{if(g||orbit.active){if(g&&e.code==='Escape'&&!e.repeat)$('pause').click();keys.add(e.code);e.preventDefault()}})
addEventListener('keyup',e=>keys.delete(e.code))
for(const id of ['fire','decoy','brake','volley']){
 const b=$(id)
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.set(e.pointerId,id)}
 b.onlostpointercapture=e=>held.delete(e.pointerId)
}
sky.onpointerdown=e=>{
 if((!g&&!orbit.active)||stick||paused||replay)return
 sky.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:e.clientX,y:e.clientY,u:0,v:0}
}
sky.onpointermove=e=>{if(e.pointerId===stick?.id){stick.u=(e.clientX-stick.x)/46;stick.v=(e.clientY-stick.y)/46}}
sky.onlostpointercapture=e=>{if(e.pointerId===stick?.id)stick=null}
function screenVector(){
 const x=stick?stick.u:+keys.has('ArrowRight')-keys.has('ArrowLeft')
 const y=stick?stick.v:+keys.has('ArrowDown')-keys.has('ArrowUp')
 return [x,y]
}
function command(){
 // Only the combat camera rotates in portrait. The solar map stays north-up.
 const [x,y]=screenVector()
 const down=(id,key)=>keys.has(key)||[...held.values()].includes(id)
 return {x:portrait?-y:x,y:portrait?x:y,volley:down('volley','KeyT'),fire:down('fire','Space'),decoy:down('decoy','KeyL'),brake:down('brake','ShiftLeft')}
}
function detach(f){
 const parent=f.pilot?hero:rival
 const part=fracture(parent,f)
 if(f.pilot)hero=part.body
 else rival=part.body
 f.cut=true;f.mesh=part.debris
 if(!f.mesh)return
 f.x+=part.x*Math.cos(f.angle)-part.y*Math.sin(f.angle)
 f.y+=part.y*Math.cos(f.angle)+part.x*Math.sin(f.angle)
}
function ring(x,y,radius,c){
 ctx.strokeStyle=c;ctx.lineWidth=.05;ctx.beginPath();ctx.arc(x,y,radius,0,7);ctx.stroke()
}
function flight(g,hero,rival){
 const {p,enemy:e,time:t}=g
 const bearing=Math.atan2(e.y-p.y,e.x-p.x)-p.a
 if(hero.rig?.fitting&&!reduceFittings.matches)operate(hero,flightPose(hero.authored||kind,p,null,t),t)
 aimBatteries(hero,()=>({bearing:p.jam?0:bearing,age:t-(p.firedAt??-1)}))
 $('score').textContent='Coque '+p.hp+' · Rival '+e.hp+' · '+Math.ceil(90-t)+' s'
 $('signal').textContent=paused?'En pause':p.leak?'Décompression · correction de dérive':p.jam?'Armement endommagé':g.charge?'Arc électrique · défense coupée':p.lost?'Propulsion réduite':'Interception '+(p.guard?p.guard.toFixed(1)+' s':'prête')+' · Distance '+Math.round(Math.hypot(p.x-e.x,p.y-e.y))
 $('signal').textContent+=' · Ergols '+Math.round(100*p.fuel/(.24*fleet[kind].size**3))+' %'
 if(replay)$('signal').textContent='Relecture · ½×'
 $('volley').textContent=g.rack?g.rack.toFixed(1)+' s':'Salve'
 $('fire').textContent=p.jam?'Panne':p.cool?p.cool.toFixed(1)+' s':'Missiles'
 $('decoy').textContent=g.decoy?g.decoy.toFixed(1)+' s':'Leurres'
 ctx.save();ctx.translate(w*.5,h*.5);ctx.scale(r,r)
 if(portrait)ctx.rotate(-Math.PI/2)
 const focus=g.missiles.at(-1)||p,zoom=tracking?2.45:1
 const offsetX=tracking?focus.x:0,offsetY=tracking?focus.y:0
 ctx.scale(zoom,zoom);ctx.translate(-offsetX,-offsetY)
 function put(mesh,x,y,a,size){
  x=(x-offsetX)*zoom;y=(y-offsetY)*zoom
  model(mesh,w/2+r*(portrait?y:x),h/2+r*(portrait?-x:y),a-(portrait?Math.PI/2:0),r*size*zoom,w,h,.33)
 }
 if(zone===2){
  ctx.strokeStyle='#b9daff';ctx.lineWidth=.06;ctx.beginPath()
  for(let i=-40;i<=40;i++)ctx.lineTo(4*Math.sin(t)+Math.sin(i*37+t*17)*.72,i*.25)
  ctx.shadowBlur=14;ctx.shadowColor='#568bff';ctx.stroke();ctx.shadowBlur=0
 }
 ctx.save();ctx.setLineDash([.2,.26])
 for(const b of [p,e]){
  ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+b.vx*2,b.y+b.vy*2)
  ctx.strokeStyle=b===p?'#9aeaff':'#ffb283';ctx.lineWidth=.065;ctx.stroke()
 }
 ctx.restore()
 for(const a of [p,e]){
  const friend=a===p
  put(friend?hero:rival,a.x,a.y,a.a,1)
  ring(a.x,a.y,1.93,friend?'#74dffa99':'#ff9165cf')
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.a)
  ctx.fillStyle='#98edff'
  if(friend){
   for(const s of [-1,1]){
    const lateral=a.rcs+s*a.turn*.54
    ctx.fillRect(s*.87,-Math.sign(lateral)*.32,.085,-lateral*.84)
    if(!(a.lost&(s>0?1:2)))ctx.fillRect(-1.59,s*(hero.rig?.fitting?.span??fleet[kind].span),-Math.max(0,a.main),.11)
   }
  }
  ctx.restore()
 }
 for(const m of g.missiles){
  ctx.save();ctx.translate(m.x,m.y);ctx.rotate(m.a)
  ctx.fillStyle=m.torpedo?'#ffcd55':m.target===p?'#ff874e':'#87edff';ctx.fillRect(-1,-.068,1,.136)
  ctx.fillStyle='#fff';ctx.fillRect(0,-.08,.25,.16);ctx.restore()
 }
 for(const f of g.fx){
  const age=t-f.born,x=f.x+age*2*Math.cos(f.a),y=f.y+age*2*Math.sin(f.a)
  if(f.type==='intercept'&&age<.22){
   ctx.strokeStyle='#ffecac';ctx.lineWidth=.04;ctx.beginPath()
   ctx.moveTo(f.fromX,f.fromY);ctx.lineTo(f.x,f.y);ctx.stroke()
  }
  if(f.mesh)put(f.mesh,x+age*f.vx,y+age*f.vy,f.angle+age*f.side*1.7,1)
  else if(f.type==='breach'||f.type==='engine')continue
  else if(f.type==='gas')ring(x,y,.38*age,'#daffff99')
  else ring(f.x,f.y,age*3,f.type==='impact'?'#ff9461':'#a8ecff')
 }
 ctx.restore()
}
function frame(now){
 if(document.hidden||((paused||!g&&!orbit.active)&&now-last<32&&!photoQueued)){
  requestAnimationFrame(frame);return
 }
 const dt=Math.min(.09,(now-last)/1000);last=now
 if(!paused&&(g||orbit.active)&&profile.sample(dt))resize()
 ctx.drawImage(background,0,0)
 if(zone===1){
  ctx.save()
  ctx.globalCompositeOperation='screen'
  for(let i=0;i<18;i++){
   const [u,v,a]=stars[i+200],t=g?g.time:now*.001
   const x=(u+.13*Math.sin(t*.21+i))*w,y=(v+.18*Math.cos(t*.18+i))*h
   const rad=(.15+a*.21)*Math.min(w,h)
   const fog=ctx.createRadialGradient(x,y,0,x,y,rad)
   fog.addColorStop(0,i%2?'#e6845530':'#a47ddd30');fog.addColorStop(1,'#54233900')
   ctx.fillStyle=fog;ctx.fillRect(x-rad,y-rad,2*rad,2*rad)
  }
  ctx.restore()
 }
 if(!paused&&!replay){
  const before=orbit.log
  evolve(state,dt)
  if(before!==orbit.log&&!g&&!orbit.active){notice=orbit.log;save();menu()}
 }
 if(orbit.active){
  const vector=screenVector()
  if(Math.hypot(...vector)>.04)orbit.goal=-1
  else vector.fill(0)
  dock=navigate(state,dt,vector)
  const nearHalo=rendezvous(orbit)
  $('land').disabled=nearHalo?!state.cargo:dock<0
  $('land').textContent=nearHalo?'Livrer':'Accoster'
  $('route').textContent=nearHalo?'Halo · Fret '+state.cargo+'/6 · 16 CR par unité':course(orbit)?(orbit.goal===4?'Halo':sectors[orbit.goal]||'Singularité')+' · '+Math.ceil(distance([orbit.x,orbit.y],course(orbit)))+' u':dock>=0?sectors[dock]:'Glisse pour piloter ou choisis un cap'
  const near=distance([orbit.x,orbit.y],singularity)<14
  $('signal').textContent=orbit.fall?'Dislocation · capsule éjectée':near?'Puits gravitationnel · éloigne-toi':orbit.log
  spinHabitat(halo,Math.floor(orbit.time*24)*.008)
  const unit=Math.max(r*.68,Math.min(w,h)/33)
  const cargo=decor('convoi',unit*.53,profile.value)
  orbitView({halo,ctx,model,station:decor('relais',unit*2.35,profile.value)||station,traffic:cargo?[cargo,...civilians.slice(1)]:civilians,shards,pirate:opponent,capital,hero,s:state,w,h,r,labels:sectors})
  if(now-savedAt>2000){save();savedAt=now}
 }else if(replay){
  replay.time+=dt*.5
  while(replay.index+1<records.length&&records[replay.index+1].time<=replay.time)replay.index++
  const record=records[replay.index]
  flight(record,record.hero,record.rival)
  if(replay.time>records.at(-1).time+1)replayToggle()
 }else if(g){
  if(!paused){
   const n=Math.ceil(dt*60),input=command()
   for(let i=0;i<n;i++)g.step(dt/n,input)
  }
  for(const f of g.fx)if(!f.cut&&(f.type==='engine'||f.type==='breach'))detach(f)
  snapshot();flight(g,hero,rival)
  if(g.result!==null){
   resolve(state,zone,side,g.result);notice=g.result?'Victoire · influence renforcée':'Repli · secteur fragilisé'
   g=null;screen(false);save();menu()
  }
 }else{
  const x=w*(portrait?.5:.27),y=h*(portrait?.19:.54),scale=r*(portrait?1.8:2.55),a=now*.000093
  model(decor('relais',scale,profile.value)||station,x,y,a,scale,w,h,.78)
  modules.forEach((_,i)=>{
   if(state.ports[zone].built&1<<i){
    const b=a+i*2.094
    model(additions[i],x+Math.cos(b)*scale*1.72,y+Math.sin(b)*scale*1.26,b,scale*.68,w,h)
   }
  })
  for(let i=0;i<1+Math.floor(state.ports[zone].stock/5);i++){
   const b=i*1.254-now*.00023
   model(decor('convoi',scale*.26,profile.value)||traffic,x+Math.cos(b)*scale*2.9,y+Math.sin(b)*scale*1.58,b-1.57,scale*.26,w,h)
  }
 }
 draw([.84,.93,1],2);if(photoQueued){photoQueued=false;takePhoto()}
 requestAnimationFrame(frame)
}
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{
 stick=null;held.clear();keys.clear();last=performance.now()
 if(document.hidden){if(g&&!paused&&!replay)$('pause').click();save()}
})
resize();menu()
if(orbit.active||location.hash==='#systeme')explore(orbit.active)
requestAnimationFrame(frame)
