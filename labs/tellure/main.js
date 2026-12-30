import {observatory} from './observatoire.js'
import {fracture} from './fracture.mjs'
let split=null
import {biosphere} from './effets.js'
import {cluster,irradiance,drift} from './evolution.mjs'
import {mesh,planet,brush,climate,system,orbit,clamp,snapshot,recover,tectonics,nearest,forecast} from './monde.mjs'
import {heavens} from './ciel.js'
import {surface} from './sol.js'
const T=THREE,$=s=>document.getElementById(s),canvas=document.querySelector('canvas'),V=T.Vector3
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,mobile=matchMedia('(pointer:coarse)').matches
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,preserveDrawingBuffer:true})
renderer.localClippingEnabled=true
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.001,320)
const catalogue=observatory(T,camera)
const root=new T.Group();scene.add(root)
const sun=new T.DirectionalLight(0xffefd6,2.4),sky=new T.HemisphereLight(0xc0eaff,0x94858c,1.08)
scene.add(sun,sky)
const budget=canvasBudget(45),geo=mesh(),key='tellure.v1'
let game,bodies,locked=false,stored=null
function fresh(seed){
 game=planet(geo,seed);bodies=system()
 for(let i=0;i<6;i++)climate(game,false)
}
try{
 const raw=stored=localStorage.getItem(key)
 if(raw){
  const result=recover(geo,raw);game=result.g;bodies=result.bodies;climate(game,false)
 }else fresh(53)
}catch{fresh(53);locked=true}
const air=heavens(scene,root,mobile),soil=surface(root,geo,air.common)
const life=biosphere(root,air)
const home=new V(),light=new V(),normal=new V(),target=new V(),eye=new V(),north=new V(),east=new V(),axis=new V(0,0,1)
const ray=new T.Raycaster(),ptr=new T.Vector2(),pointers=new Map(),history=[]
let tool='move',tab='shape',yaw=-.42,pitch=.21,dist=3.9,want=dist,cut=false,follow=false,systemView=false
let nextClimate=0,nextOrbit=0,pause=false,speed=1,clock=0,day=0,dirty=true,elapsed=0,stamp=0,toast=0,autoSave=0,lastPaint=null
$('spin').checked=!reduced;$('day').checked=!reduced
function sync(){
 $('level').value=game.sea*1000;$('climate').value=game.temp;$('degrees').textContent=game.temp+' °C'
}
sync()
function resize(){
 const w=innerWidth,h=innerHeight
 camera.aspect=w/h
 renderer.setPixelRatio(Math.min(2,budget.ratio(w,h)));renderer.setSize(w,h,false)
}
resize();addEventListener('resize',resize)
const globe=new T.IcosahedronGeometry(1,4)
const lunar=new T.MeshStandardMaterial({color:0xa69b92,flatShading:true})
const other=new T.MeshStandardMaterial({color:0xdc9a6d,flatShading:true})
const cold=other.clone(),mild=other.clone()
cold.color.setHex(0x9acaee);mild.color.setHex(0x5ca894)
const stellar=new T.MeshBasicMaterial({color:0xffe6a1})
const objects=new Map(),routes=new T.Group();scene.add(routes)
const pathMat=new T.LineBasicMaterial({color:0x9ecce9,transparent:true,opacity:.37})
function predict(){
 routes.visible=systemView&&dist>9
 if(!routes.visible||clock<nextOrbit)return
 nextOrbit=clock+1.6
 for(const o of routes.children)o.geometry.dispose()
 routes.clear()
 forecast(bodies).forEach((a,i)=>{
  if(!i||bodies[i].kind==='moon')return
  const geo=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(a,3))
  routes.add(new T.Line(geo,pathMat))
 })
}
const sunSprite=document.createElement('canvas');sunSprite.width=sunSprite.height=128
const cx=sunSprite.getContext('2d'),glow=cx.createRadialGradient(64,64,5,64,64,64)
glow.addColorStop(0,'#fff0ae');glow.addColorStop(.24,'#ffb74c99');glow.addColorStop(1,'#ff691100')
cx.fillStyle=glow;cx.fillRect(0,0,128,128)
const flare=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(sunSprite),transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
flare.scale.setScalar(13);scene.add(flare)
function syncBodies(){
 for(const [b,o] of objects)if(!bodies.includes(b)){scene.remove(o);objects.delete(b)}
 for(const b of bodies){
  if(b.kind==='home')continue
  if(!objects.has(b)){
   const o=new T.Mesh(globe,['sun','star'].includes(b.kind)?stellar:b.kind==='world'?other:lunar)
   if(b.kind==='star'){
    const halo=flare.clone()
    halo.position.set(0,0,0);halo.scale.setScalar(8);o.add(halo)
   }
   objects.set(b,o);scene.add(o)
  }
  const o=objects.get(b);o.position.copy(b);o.scale.setScalar(b.r)
  if(b.kind==='world'){
   const flux=irradiance(bodies,b,game.years)
   o.material=flux<.55?cold:flux>1.45?other:mild
  }
  if(b.kind==='sun')flare.position.copy(o.position)
 }
 home.copy(bodies[1]);root.position.copy(home);air.common.center.value.copy(home)
}
const fragments=new T.Group();root.add(fragments)
const debris=Array.from({length:90},(_,i)=>{
 const o=new T.Mesh(globe,i%4?lunar:stellar);fragments.add(o);o.visible=false;return o
})
function shatter(p){
 for(const o of debris){
  const v=new V(Math.random()-.5,Math.random()-.5,Math.random()-.5)
  o.position.copy(p);o.scale.setScalar(.006+Math.random()*.018)
  o.userData={v:v.addScaledVector(p,.49),life:.4+Math.random()*1.8}
  o.visible=true
 }
}
function message(txt){$('status').textContent=txt;toast=performance.now()+3600}
function remember(){
 nextOrbit=0
 history.push(snapshot(game,bodies));if(history.length>6)history.shift()
}
function save(){
 if(locked)return false
 try{
  if(localStorage.getItem(key)!==stored){locked=true;message('Monde modifié ailleurs · sauvegarde suspendue');return false}
  const data=snapshot(game,bodies);localStorage.setItem(key,data);stored=data;return true
 }
 catch{locked=true;message('Stockage indisponible · session temporaire');return false}
}
if(locked)message('Copie illisible ou stockage bloqué · session temporaire')
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
function rebuild(){soil.update(game);life.update(game);dirty=false}
function adjust(){
 climate(game,false);dirty=true;sync()
}
function uncut(){if(cut)dirty=true;cut=false;soil.cut(false);air.core.visible=false}
function restoreGlobe(){
 if(!split)return
 split.dispose();split=null;root.visible=true
}
function reset(){
 restoreGlobe()
 catalogue.update(bodies,game.years,false)
 for(const o of debris)o.visible=false
 uncut();follow=systemView=false;tool='move';want=3.9;yaw=-.42;pitch=.21;actions()
}
function collision(a,b){
 nextOrbit=0
 if(a.kind==='home'){
  const dir=new V().copy(b).sub(a).normalize()
  brush(game,dir,'impact',clamp(b.r*2.7,.17,.48),1.2);shatter(dir);adjust()
  if(b.kind==='ejecta')return
  const ejected=Math.min(b.m*.36,.006)
  for(let i=0;i<6&&bodies.length<16;i++){
   const t=i*1.047,r=1.32+i*.029,v=Math.sqrt(a.m/r)
   a.m-=ejected/6
   bodies.push({x:a.x+r*Math.cos(t),y:a.y,z:a.z+r*Math.sin(t),vx:a.vx-v*Math.sin(t),vy:a.vy+.015*i,vz:a.vz+v*Math.cos(t),m:ejected/6,r:.022,kind:'ejecta'})
  }
  $('rings').checked=true
  message('Impact · éjectas en orbite')
 }else message('Fusion orbitale · masse réunie')
}
function satellite(){
 if(bodies.length>=16){message('Limite de 16 corps');return}
 const a=bodies[1],t=bodies.length*2.4,r=2.2+Math.random()*.89,v=Math.sqrt(a.m/r)
 bodies.push({x:a.x+Math.cos(t)*r,y:a.y,z:a.z+Math.sin(t)*r,vx:a.vx-v*Math.sin(t),vy:a.vy+.07,vz:a.vz+v*Math.cos(t),m:.002,r:.127,kind:'moon'})
}
function newPlanet(){
 if(bodies.length>=16){message('Limite de 16 corps');return}
 if(!systemView)choose('system')
 const star=bodies[0],t=2.4*bodies.length,r=5+Math.random()*14,v=Math.sqrt(star.m/r)
 bodies.push({x:star.x+r*Math.cos(t),y:star.y,z:star.z+r*Math.sin(t),vx:star.vx-v*Math.sin(t),vy:star.vy+.27,vz:star.vz+v*Math.cos(t),kind:'world',m:.29,r:.58})
 nextOrbit=0
}
function meteor(){
 if(bodies.length>=16){message('Limite de 16 corps');return}
 const a=bodies[1],v=new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 bodies.push({x:a.x+v.x*2.3,y:a.y+v.y*2.3,z:a.z+v.z*2.3,vx:a.vx-v.x*2,vy:a.vy-v.y*2,vz:a.vz-v.z*2,m:.002,r:.105,kind:'rock'})
 if(pause)$('pause').click()
 message('Météorite en approche')
}
const sets={
 shape:[['move','Tourner'],['mountain','Élever'],['sea','Creuser'],['undo','Annuler']],
 life:[['move','Tourner'],['rain','Pluie'],['forest','Forêt'],['bug','Suivre'],['undo','Annuler']],
 rock:[['fracture','Fracturer'],['slice','Coupe'],['plates','Plaques'],['eon','+1 Ga'],['lava','Volcan'],['impact','Cratère'],['undo','Annuler']],
 sky:[['system','Système'],['moon','Lune +'],['planet','Astre +'],['binary','Binaire'],['ring','Anneaux'],['drop','Impact'],['undo','Annuler']]
}
function actions(){
 $('actions').replaceChildren()
 for(const [id,name] of sets[tab]){
  const b=document.createElement('button');b.textContent=id==='fracture'&&split?'Réunir':name;b.id=id
  b.setAttribute('aria-pressed',String(id==='slice'?cut:id==='bug'?follow:id==='system'?systemView:id==='ring'?$('rings').checked:id===tool))
  b.disabled=id==='undo'&&!history.length&&!split;b.onclick=()=>choose(id);$('actions').append(b)
 }
 document.querySelectorAll('nav button').forEach(b=>b.setAttribute('aria-pressed',String(tab===b.dataset.tab)))
}
function choose(id){
 if(split){reset();if(id==='fracture'||id==='undo'){message('Planète restaurée');return}}
 if(id==='fracture'){
  reset();if(dirty)rebuild()
  split=fracture(T,geo,game,soil.land)
  root.visible=false;split.system.position.copy(home);scene.add(split.system)
  split.tick(0);want=5.8
  if(pause)$('pause').click()
  actions();message('Fracture réversible · 22 blocs et 560 débris')
  return
 }
 if(id==='undo'){
  if(history.length){const prev=recover(geo,history.pop());game=prev.g;bodies=prev.bodies;adjust();reset();message('État précédent restauré')}
  return
 }
 if(id==='system'){
  if(systemView)reset()
  else{reset();systemView=true;nextOrbit=0;want=56;pitch=1.07;yaw=0;message('Gravité mutuelle · distances stylisées')}
 }else if(id==='ring')$('rings').checked=!$('rings').checked
 else if(id==='binary'){
  remember()
  bodies=cluster(system(),game.seed+Math.floor(game.years/25000))
  reset();systemView=true;want=innerWidth<innerHeight?156:129;pitch=1.38;yaw=0;nextOrbit=0
  message('Deux soleils · Annuler restaure les orbites')
 }
 else if(id==='planet'){remember();newPlanet()}
 else if(id==='moon'){remember();satellite();if(!systemView)want=6.9}
 else if(id==='drop'){remember();reset();meteor()}
 else if(id==='slice'){
  if(cut)reset()
  else{reset();cut=true;soil.cut(true);air.core.visible=true;want=3.95;message('Du centre au bord · noyau, manteau, croûte')}
  dirty=true
 }else if(id==='eon'){
  remember()
  for(let i=0;i<16;i++){game.years+=62500000;drift(game)}
  game.forcing=clamp(irradiance(bodies,bodies[1],game.years)-1,-1,1)*18
  adjust();message('Un milliard d’années · extrapolation géologique')
 }else if(id==='plates'){remember();tectonics(game);adjust();message('Soulèvement et rift')}
 else if(id==='bug'){
  if(follow)reset()
  else if(soil.bugs[0].group.visible){reset();follow=true;want=.074;message('Coccinelle · glisse pour reprendre la caméra')}
  else message('Crée des terres tempérées pour accueillir la vie')
 }else{
  if(split||cut||follow||systemView)reset()
  tool=id
  if(id!=='move')message('Un doigt pour peindre · deux pour naviguer')
 }
 actions()
}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{
 tab=b.dataset.tab;if(split||cut||follow||systemView)reset();tool='move';actions()
})
$('new').onclick=()=>{
 if(!confirm('Créer un nouveau monde ? Annuler permettra de revenir au précédent pendant cette session.'))return
 remember();fresh(Math.floor(Math.random()*1e6));sync();reset();dirty=true
}
$('home').onclick=reset
$('options').onclick=()=>{$('info').textContent=soil.update(game);$('settings').showModal()}
$('art').onchange=()=>{air.common.art.value=$('art').selectedIndex;soil.land.material.flatShading=!!$('art').selectedIndex;soil.land.material.needsUpdate=true}
$('level').onchange=()=>{remember();game.sea=+$('level').value/1000;adjust();actions()}
$('climate').onchange=()=>{remember();game.temp=+$('climate').value;adjust();actions()}
$('rings').onchange=actions
$('save').onclick=()=>{$('info').textContent=save()?'Monde enregistré sur cet appareil':'Stockage indisponible ou copie incompatible'}
$('photo').onclick=()=>canvas.toBlob(b=>{
 if(!b)return
 const link=document.createElement('a');link.download='Tellure-'+game.seed+'.png';link.href=URL.createObjectURL(b);link.click();setTimeout(()=>URL.revokeObjectURL(link.href),4000)
})
$('pause').onclick=()=>{pause=!pause;$('pause').textContent=pause?'▶':'II';$('pause').setAttribute('aria-label',pause?'Reprendre':'Suspendre')}
$('speed').onclick=()=>{speed=speed===1?10:speed===10?100:1;$('speed').textContent='×'+speed}
function zoom(f){
 if(split)split.manual=true
 if(follow)follow=false
 want=clamp(want*f,systemView?10:split?1.55:cut?2.45:.086,systemView?180:split?20:10)
 actions()
}
$('plus').onclick=()=>zoom(.68);$('minus').onclick=()=>zoom(1.47)
canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(.001*e.deltaY))}
function paint(e){
 ptr.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight)
 ray.setFromCamera(ptr,camera)
 const hit=ray.intersectObject(soil.land,false)[0]
 if(!hit)return
 const dir=hit.point.sub(home).normalize(),radius=+$('brush').value*.01
 if(lastPaint&&lastPaint.distanceTo(dir)<radius*.16)return
 const first=!lastPaint
 if(first){remember();actions()}
 brush(game,dir,tool,radius,first?1:.52);dirty=true;lastPaint=dir
 if(tool==='impact')shatter(dir)
}
const gap=()=>{const [a,b]=pointers.values();return b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0}
let gesture=false
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 if(pointers.size>1)gesture=true
 if(follow){follow=false;actions()}
}
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return
 const d=gap();pointers.set(e.pointerId,e)
 if(d)zoom(d/Math.max(1,gap()))
 if(tool==='move'||gesture){
  const k=Math.min(1,dist)*.006/(d?2:1)
  yaw-=(e.clientX-prev.clientX)*k;pitch=clamp(pitch+(e.clientY-prev.clientY)*k,-1.49,1.49)
 }else if(tool!=='impact'&&tool!=='lava')paint(e)
}
function end(e){
 if(!pointers.has(e.pointerId))return
 if(e.type==='pointerup'&&!gesture&&tool!=='move')paint(e)
 pointers.delete(e.pointerId)
 if(!pointers.size){
  if(lastPaint)adjust()
  lastPaint=null;gesture=false
 }
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=end
function view(dt){
 dist+=(want-dist)*(1-Math.exp(-dt*6))
 if(follow){
  const bug=soil.bugs[0].group
  if(!bug.visible){reset();message('La coccinelle a quitté la surface')}
  else{normal.copy(bug.position).normalize();pitch=Math.asin(normal.y);yaw=Math.atan2(normal.x,normal.z)}
 }
 normal.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 east.set(Math.cos(yaw),0,-Math.sin(yaw));north.crossVectors(normal,east).normalize()
 const local=clamp((2.1-dist)/1.53)
 let radius=1
 if(local>0)radius=follow?soil.bugs[0].group.position.length():1+Math.max(game.sea,nearest(game.cells,normal).h)
 target.copy(home).addScaledVector(normal,radius*local)
 if(systemView)target.lerp(bodies[0],clamp((dist-4)/28))
 const tilt=local*clamp((.55-dist)*2.1)*.86
 camera.position.copy(target).addScaledVector(normal,dist*Math.cos(tilt)).addScaledVector(north,-dist*Math.sin(tilt))
 camera.up.copy(north);camera.lookAt(target)
 const factor=clamp((dist-.9)/2)
 const frameScale=1+factor*(camera.aspect>.88?(innerHeight<520?.59:.31):.09)
 camera.fov=2*Math.atan(.365*frameScale/Math.min(1,camera.aspect))*180/Math.PI
 camera.setViewOffset(innerWidth,innerHeight,0,factor*Math.min(42,innerHeight*.057),innerWidth,innerHeight)
 camera.near=dist>12?.1:.001;camera.updateProjectionMatrix();camera.updateMatrixWorld()
 air.sky.position.copy(camera.position)
 if(cut){
  eye.copy(normal).addScaledVector(east,.94).normalize()
  soil.clip.setFromNormalAndCoplanarPoint(eye.clone().negate(),home)
  air.core.quaternion.setFromUnitVectors(axis,eye);air.core.scale.setScalar(.999+game.sea)
 }
}
function frame(now){
 requestAnimationFrame(frame)
 const dt=Math.min(.09,(now-stamp)/1000);stamp=now
 if(document.hidden)return
 budget.sample(dt,resize)
 const running=!pause&&!$('settings').open
 if(split){
  if(running){
   const r=split.tick(dt*Math.min(3,Math.sqrt(speed)))
   if(!split.manual)want=Math.max(want,Math.min(15,3.55*(r+.76)))
  }
  view(dt);renderer.render(scene,camera)
  return
 }
 if(running){
  clock+=dt;elapsed+=dt*speed;autoSave+=dt
  if($('day').checked)day+=dt*.083
  if(!pointers.size&&!follow&&!cut&&!systemView&&tool==='move'&&$('spin').checked&&dist>2)yaw+=dt*.032
  const delta=dt*.085*Math.min(speed,12),steps=Math.ceil(delta/.008)
  for(let i=0;i<steps;i++)orbit(bodies,delta/steps,collision)
  if(elapsed>=2&&!lastPaint&&clock>=nextClimate){
   nextClimate=clock+.18
   const cycles=Math.floor(elapsed/2)
   elapsed%=2
   game.forcing=clamp(irradiance(bodies,bodies[1],game.years)-1,-1,1)*18
   climate(game);game.years+=(cycles-1)*25000;dirty=true
  }
  if(autoSave>22){save();autoSave=0}
 }
 if(dirty)rebuild()
 syncBodies();soil.wildlife(game,running?dt:0);view(dt);predict();soil.meadow(game,normal,dist<.38)
 light.set(Math.sin(day-1.22),.48,Math.cos(day-1.22)).normalize()
 sun.position.copy(light);air.common.sun.value.copy(light);air.common.time.value=clock
 const level=1+game.sea
 life.frame(game,clock,cut,$("cloud").checked,normal)
 air.ocean.visible=!cut;air.ocean.scale.setScalar(level);air.common.sea.value=level
 air.haze.visible=!cut&&dist>1.5;air.haze.scale.setScalar(level+.16)
 air.clouds.scale.setScalar(level+.11);air.clouds.visible=!cut&&$('cloud').checked&&dist>.55
 air.rings.visible=!cut&&$('rings').checked
 for(const o of debris)if(o.visible){
  if(running){o.position.addScaledVector(o.userData.v,dt);o.userData.life-=dt}
  o.visible=o.userData.life>0
 }
 $('age').textContent=game.years>=1e9?(game.years/1e9).toFixed(2)+' Ga':game.years>=1e6?(game.years/1e6).toFixed(2)+' Ma':Math.round(game.years/1000)+' ka'
 const details=catalogue.update(bodies,game.years,systemView&&dist>10)
 if(details)$('status').textContent=details
 else if(now>toast)$('status').textContent=follow?'Suivi · coccinelle':cut?'Coupe · noyau, manteau, croûte':systemView?bodies.length+' corps · '+bodies.filter(b=>['home','world'].includes(b.kind)&&Math.abs(irradiance(bodies,b,game.years)-1)<.45).length+' en zone tempérée':tab==='life'?'Herbivores · '+(game.herds||[]).reduce((n,h)=>n+h[1],0):tool==='move'?'Glisse pour tourner · Pince pour zoomer':'Un doigt pour peindre · deux pour naviguer'
 renderer.render(scene,camera)
}
actions();requestAnimationFrame(frame)
