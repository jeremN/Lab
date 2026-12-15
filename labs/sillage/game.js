import {cometField,cometY,dustAxis} from './comets.js'
import {navigation} from './navigation.js'
import {renderer,model,ship,rock,random} from './render.js'
import {fleet,duel,drift,dragCommand,thumbCommand} from './sim.js'
import {graphicsProfile} from './graphics.js'
import {skyPainter,skies} from './sky.js'
const $=id=>document.getElementById(id)
const canvas=$('fx'),ctx=canvas.getContext('2d')
let scene=$('scene'),draw,redraw=true
async function fallback(){
  const replacement=scene.cloneNode()
  scene.replaceWith(replacement);scene=replacement
  draw=await renderer(scene,null,true);redraw=true
}
draw=await renderer(scene, fallback).catch(e=>{$('info').textContent=e.message;throw e})
const paintSky=skyPainter($('sky'))
const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
const hull=$('hull'),swarm=$('swarm')
let droneHull
try{
  const saved=localStorage.getItem('sillage-hull')
  if(Object.hasOwn(fleet,saved))hull.value=saved
}catch{}
hull.onchange=()=>{
  try{localStorage.setItem('sillage-hull',hull.value)}catch{}
  paint()
  if(mode==='intro')reset()
  pilotTip()
}
const pilot=$('pilot')
$('pilotOption').hidden=!touch
const autoPulse=$('autoPulse')
try{
  const saved=localStorage.getItem('sillage-pilot')
  if(['direct','stick','thumb'].includes(saved))pilot.value=saved
  autoPulse.checked=localStorage.getItem('sillage-auto')!=='off'
}catch{}
const thumb=()=>touch&&pilot.value==='thumb'
autoPulse.onchange=()=>{
  try{localStorage.setItem('sillage-auto',autoPulse.checked?'on':'off')}catch{}
  pilotTip()
}
let grip=null
const keys=new Set(),input={x:0,y:0},joystick={x:0,y:0}
let w,h,dpr,scale,cx,cy,top,mode='intro',world,mouse,clock=0,parry=0,particles=[],audio
let inspectionAngle=-.56,inspectionTilt=.67,turn=null,displayHull,displayRival,hue,inspectRival=false,zoom=1
const graphics=$('graphics')
try{
  const saved=localStorage.getItem('sillage-graphics')
  if(['auto','eco','high','film'].includes(saved))graphics.value=saved
}catch{}
let viewer=false,filmMesh,filmZoom=false
const cinematic=()=>viewer||graphics.value==='film'
const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4
let profile=graphicsProfile(graphics.value,modest)
let blue,hero,red='#ff835e',quality=profile.value
const light=new Float32Array(3)
function illumination(){
  const sector=world?.route?.sector||'duel'
  const color=skies[sector].light
  const p=world.player,port=world.route?.port
  const stationLight=port?Math.max(0,1-Math.hypot(p.x-port.x,p.y-port.y+3.6)/9):0
  const eclipse=world.moon&&p.x>world.moon.x?Math.max(0,1-Math.abs(p.y-world.moon.y-10*Math.sin(world.time*.22))/3):0
  for(let i=0;i<3;i++)light[i]=color[i]*(1-.82*eclipse)+stationLight*(.17+.083*i)
  return light
}
graphics.onchange=()=>{
  try{localStorage.setItem('sillage-graphics',graphics.value)}catch{}
  displayHull=displayRival=null
  profile=graphicsProfile(graphics.value,modest)
  quality=profile.value;resize()
}
const rival=ship([255,95,34],true),rocks=Array.from({length:22},(_,i)=>rock(i<4?4:3))
const lunarSurface=rock(4,true)
const rand=random(723)
const fragments=Array.from({length:12},()=>rock(1))
const debris=Array.from({length:160},(_,i)=>({x:rand()*60-30,y:rand()*46-23,r:.04+.24*rand()**3,mesh:fragments[i%12]}))
const tau=Math.PI*2
const X=x=>w/2+(x-cx)*scale,Y=y=>top+(y-cy)*scale*.84
function resize(){
  if(w!==innerWidth||h!==innerHeight)grip=null
  w=innerWidth;h=innerHeight;redraw=true
  dpr=Math.min(devicePixelRatio,graphics.value==='eco'?1.25:2,Math.sqrt(2200000/(w*h)))
  if(world)sectorSky()
  canvas.width=w*dpr;canvas.height=h*dpr
  sizeScene()
  ctx.setTransform(dpr,0,0,dpr,0,0)
}
function sizeScene(){
  // Supersample static inspection views without raising the duel's pixel budget.
  const budget=graphics.value==='eco'?580000:(cinematic()||graphics.value==='high')?3200000:touch?1300000:2200000
  const ratio=$('settings').hidden?Math.min(Math.max(1,dpr*quality),Math.sqrt(budget/(w*h))):
    Math.min(2,2600/Math.max(w,h),Math.sqrt(3200000/(w*h)))
  scene.width=w*ratio;scene.height=h*ratio
}
resize();addEventListener('resize',resize)
function paint(){
  redraw=true;blue=$('paint').value
  hue=blue.slice(1).match(/../g).map(v=>parseInt(v,16))
  hero=ship(hue,false,false,hull.value)
  droneHull=hull.value==='flagship'?ship(hue,false,false,'drone'):null
  filmMesh=displayHull=null;inspectRival=false
}
paint();$('paint').onchange=paint
$('swap').onclick=()=>{inspectRival=!inspectRival;redraw=true}
$('magnify').onclick=()=>{zoom=zoom===1?1.42:1;redraw=true}
function tone(freq,duration){
  if(!audio||audio.state!=='running')return
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.24,t+duration)
  g.gain.value=.075;g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(audio.destination);o.start();o.stop(t+duration)
}
function effect(type,p){
  tone({launch:630,dock:990,hit:120,dash:350,pulse:780,parry:1420,spark:210}[type],type==='pulse'?.13:.36)
  if(type==='parry')parry=.8
  if(type==='pulse')return
  for(let i=0;i<32;i++){
    const a=rand()*tau,v=rand()*10
    particles.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.2+rand()*.45,color:type==='dash'||type==='parry'?blue:'#ffba64'})
  }
}
const flight=$('flight')
try{
  const saved=localStorage.getItem('sillage-flight')
  if(['inertia','assist','orbit'].includes(saved))flight.value=saved
}catch{}
let trip=null,station,tug,wreckHull,hangar=false,historyFrames=[],replayEnd,replayStart,finalWorld,photo=false
const arrival=navigation($,options=>{
  trip=options
  if(trip.sector==='wreck')wreckHull??=ship([241,178,87],false,false,'wreck')
  station??=ship([120,235,255],false,false,'station')
  tug??=ship([255,176,81],false,false,'drone')
  hull.value=trip.kind;paint();reset();screen('run')
},home,done=>{
  finalWorld=world;replayEnd=done;replayStart=performance.now()
  mode='review'
})
$('hangar').onclick=()=>{
  $('map').close();hangar=true
  screen('pause')
  $('title').textContent='Hangar orbital'
  $('info').textContent='Glisse pour faire tourner la coque.'
  $('settings').classList.add('browse')
  $('menu').hidden=$('pause').hidden=$('score').hidden=true
  $('start').textContent='Retour au quai'
}
function exitHangar(){
  hangar=false
  $('settings').classList.remove('browse')
  screen('arrival');$('panel').hidden=true
  $('map').showModal()
}
function home(){
  trip=null;historyFrames=[]
  reset();screen('intro')
}
$('menu').onclick=home
$('reachOption').hidden=$('leftOption').hidden=!touch
function ergonomics(){
  document.body.classList.toggle('left',$('left').checked)
  try{localStorage.setItem('sillage-hand',JSON.stringify([$('left').checked,$('reach').value]))}catch{}
}
try{
  const [left,radius]=JSON.parse(localStorage.getItem('sillage-hand')||'[false,"40"]')
  $('left').checked=!!left
  if(['28','40','56'].includes(radius))$('reach').value=radius
}catch{}
$('left').onchange=$('reach').onchange=ergonomics
ergonomics()
function snapshotFlight(){
  const r=world.route
  const targets=r.targets.map(o=>({...o}))
  historyFrames.push({...world,player:{...world.player},rocks:world.rocks.map(o=>o===world.moon?o:{...o}),
    drones:world.drones.map(d=>({...d})),route:{...r,objects:r.objects.map(o=>({...o})),survivors:r.survivors.map(o=>({...o})),targets,port:targets.at(-1),ships:r.ships.map(s=>({...s})),convoy:r.convoy&&{...r.convoy}}})
  if(historyFrames.length>60)historyFrames.shift()
}
$('photo').onclick=()=>{
  if(mode!=='run')return
  clear();photo=true;render(0)
  const out=document.createElement('canvas')
  out.width=canvas.width;out.height=canvas.height
  const c=out.getContext('2d')
  c.fillStyle='#040d1a';c.fillRect(0,0,out.width,out.height)
  for(const layer of [$('sky'),scene,canvas]){
    const f=Math.max(out.width/layer.width,out.height/layer.height)
    c.drawImage(layer,(out.width-layer.width*f)/2,(out.height-layer.height*f)/2,layer.width*f,layer.height*f)
  }
  photo=false
  const a=document.createElement('a')
  a.href=out.toDataURL();a.download='Sillage-'+trip.seed+'.png';a.click()
}
function sectorSky(){
  paintSky(world.route?.sector||'duel',trip?.seed||72,w/h,graphics.value==='eco'||(touch&&graphics.value==='auto'))
}
function reset(){
  historyFrames=[]
  if(trip)world=duel(trip.seed,0,effect,trip.flight,trip.kind,trip)
  else world=duel(Date.now(),Number($('level').value),effect,flight.value,hull.value)
  sectorSky()
  particles=[];parry=0;cx=cy=0;scale=0
}
reset()
function clear(){
  grip=turn=null;keys.clear();input.guide=input.launch=input.dash=input.fire=input.braking=false;mouse=null
  joystick.x=joystick.y=0;$('stick').firstElementChild.style.transform=''
}
function screen(next){
  mode=next;clear();redraw=true
  const run=mode==='run',paused=mode==='pause'
  document.body.classList.toggle('travelling',!!trip)
  $('photo').hidden=!run||!trip
  $('menu').hidden=!paused
  $('fire').textContent=trip?'Guide':'Pulse'
  $('level').parentElement.hidden=$('flight').parentElement.hidden=!!trip
  $('swap').hidden=!!trip
  if(trip)inspectRival=false
  $('pilotOption').hidden=!touch
  $('panel').hidden=run;$('score').hidden=mode==='intro'
  $('stick').hidden=pilot.value!=='stick'
  $('controls').hidden=!run||!touch;$('tips').hidden=run||touch
  $('pause').hidden=mode==='intro'||mode==='end'
  $('settings').hidden=!paused;sizeScene()
  $('setup').hidden=paused
  $('setup').textContent='Réglages'
  $('title').textContent=paused?'En pause':mode==='end'?(world.player.hp?'Victoire':'Défaite'):'Duel orbital'
  if(paused&&trip)$('title').textContent='Escale en pause'
  $('start').textContent=paused?'Reprendre':mode==='end'?'Rejouer':'Lancer le duel'
  pilotTip()
  swarm.hidden=!run||world.kind!=='flagship'
  hull.disabled=$('level').disabled=$('flight').disabled=paused
  $('brake').hidden=$('telemetry').hidden=!run||!world.inertial
  canvas.style.cursor=run?'crosshair':'default'
}
function pilotTip(){
  $('autoOption').hidden=!thumb()
  const steer=thumb()?'Pose le pouce où tu veux et glisse pour piloter. ':
    pilot.value==='direct'?'Glisse depuis ton vaisseau ou juste en dessous. ':'Pilote avec le manche à gauche. '
  const pulse=thumb()&&autoPulse.checked?'Pulse se déclenche au toucher. ':'Maintiens Pulse pour tirer. '
  const coast=flight.value==='orbit'?'La lune dévie ta trajectoire.':'Relâche pour garder ta vitesse.'
  if(touch)$('info').textContent=steer+pulse+(flight.value==='assist'?'Relâche pour ralentir.':coast+' Maintiens Freiner pour ralentir.')
  else $('info').textContent=flight.value!=='assist'?coast+' Maintiens Maj pour freiner.':'Vise à la souris. Esquive juste avant le contact pour renvoyer une impulsion.'
  if(trip){
    $('autoOption').hidden=true
    $('info').textContent=touch?'Maintiens Guide pour rejoindre la cible. Relâche pour reprendre la main.':'Maintiens G pour rejoindre la cible. Maj pour freiner.'
  }
  if(hull.value==='flagship')$('info').textContent+=' Drones '+(touch?'':'(E) ')+'· +1 PV au retour.'
}
pilot.onchange=()=>{
  try{localStorage.setItem('sillage-pilot',pilot.value)}catch{}
  pilotTip()
}
flight.onchange=()=>{
  try{localStorage.setItem('sillage-flight',flight.value)}catch{}
  if(mode==='intro')reset()
  pilotTip()
}
screen('intro')
$('setup').onclick=()=>{
  redraw=true;$('settings').hidden=!$('settings').hidden
  sizeScene()
  $('setup').textContent=$('settings').hidden?'Réglages':'Fermer'
}
$('previewKind').innerHTML=hull.innerHTML
$('previewKind').onchange=()=>{filmMesh=null;redraw=true}
$('closeup').onclick=()=>{
  filmZoom=!filmZoom;redraw=true
  $('closeup').textContent=filmZoom?'Zoom −':'Zoom +'
}
function preview(show){
  viewer=show;redraw=true;turn=null
  $('viewer').hidden=!show;$('panel').hidden=show
  $('pause').hidden=show||mode==='intro'||mode==='end'||hangar
  $('score').hidden=show||mode==='intro'||hangar
  $('tips').hidden=show||touch
  $('previewKind').value=hull.value
  filmMesh=null
  document.body.classList.toggle('viewing',show)
}
$('cinema').onclick=()=>preview(true)
$('back').onclick=()=>preview(false)
if(['#hangar','#cinema'].includes(location.hash))$('setup').click()
if(location.hash==='#cinema')preview(true)
$('start').onclick=()=>{
  if(hangar)return exitHangar()
  if(mode!=='pause')reset();audio?.resume()
  screen('run');$('start').blur()
}
function pause(){
  if(viewer)return preview(false)
  if(hangar)return exitHangar()
  if(mode==='run')screen('pause')
  else if(mode==='pause')screen('run')
}
$('pause').onclick=pause
$('sound').onclick=()=>{
  if(audio){audio.close();audio=null}
  else {audio=new AudioContext();tone(520,.27)}
  $('sound').setAttribute('aria-pressed',String(!!audio))
  $('mute').style.display=audio?'none':''
}
function leave(){
  if(mode==='run')screen('pause')
  audio?.suspend()
}
addEventListener('blur',leave)
addEventListener('pagehide',leave)
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()})
addEventListener('focus',()=>audio?.resume())
addEventListener('keydown',e=>{
  if($('map').open)return
  if(e.code==='Escape'&&!e.repeat)pause()
  if(mode!=='run')return
  keys.add(e.code)
  if(e.code==='KeyE'&&!e.repeat)input.launch=true
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)input.dash=true}
})
addEventListener('keyup',e=>keys.delete(e.code))
canvas.onpointermove=e=>{
  if(grip?.id===e.pointerId){
    grip.x=e.clientX;grip.y=e.clientY
    if(grip.command)grip.command=thumbCommand(grip,grip.x,grip.y,+$("reach").value)
    else if(Math.hypot(grip.x-grip.startX,grip.y-grip.startY)>5)grip.moving=true
  }else if(turn?.id===e.pointerId){
    inspectionTilt=Math.max(-1.1,Math.min(1.37,turn.tilt+(e.clientY-turn.y)*4/h))
    inspectionAngle=turn.angle+(e.clientX-turn.x)*tau/w
    redraw=true
  }else if(e.pointerType==='mouse')mouse=e
}
function hold(el,start,stop){
  el.onpointerdown=e=>{if(mode==='run'){el.setPointerCapture(e.pointerId);start(e)}}
  el.onlostpointercapture=stop
}
// Capture only the steering finger. Pulse, dodge and braking remain independent.
hold(canvas,e=>{
  if(e.pointerType==='mouse'){mouse=e;input.fire=true;return}
  if(!touch||pilot.value==='stick'||grip)return
  if(thumb()){
    const x=e.clientX,y=e.clientY
    mouse=null
    grip={id:e.pointerId,x,y,startX:x,startY:y,command:{x:0,y:0}}
    return
  }
  if(!scale)return
  const p=world.player,x=e.clientX,y=e.clientY
  const dx=X(p.x)-x,dy=Y(p.y)-y
  const radius=Math.max(42,scale*2.15*world.player.size)
  if(Math.hypot(dx,dy)>radius&&Math.hypot(dx,dy+48)>radius)return
  mouse=null
  grip={id:e.pointerId,x,y,startX:x,startY:y,dx,dy,moving:false}
  if(world.inertial)grip.command={x:0,y:0}
},e=>{
  if(e.pointerType==='mouse')input.fire=false
  if(e.pointerId===grip?.id)grip=null
})
hold($('brake'),()=>input.braking=true,()=>input.braking=false)
canvas.addEventListener('pointerdown',e=>{
  if($('settings').hidden)return
  turn={id:e.pointerId,x:e.clientX,y:e.clientY,tilt:inspectionTilt,angle:inspectionAngle}
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('lostpointercapture',()=>turn=null)
hold($('fire'),()=>{mouse=null;input.fire=true},()=>input.fire=false)
swarm.onclick=()=>input.launch=true
$('dash').onpointerdown=()=>input.dash=true
function steer(e){
  const b=$('stick').getBoundingClientRect()
  const x=e.clientX-b.left-50,y=e.clientY-b.top-50,l=Math.max(+$("reach").value,Math.hypot(x,y))
  joystick.x=x/l;joystick.y=y/l
  $('stick').firstElementChild.style.transform='translate('+x/l*32+'px,'+y/l*32+'px)'
}
hold($('stick'),steer,()=>{joystick.x=joystick.y=0;$('stick').firstElementChild.style.transform=''})
$('stick').onpointermove=e=>{if($('stick').hasPointerCapture(e.pointerId))steer(e)}
function step(dt){
  const key=(...codes)=>Number(codes.some(c=>keys.has(c)))
  input.x=joystick.x+key('KeyD','ArrowRight')-key('KeyA','KeyQ','ArrowLeft')
  input.y=joystick.y+key('KeyS','ArrowDown')-key('KeyW','KeyZ','ArrowUp')
  const p=world.player
  if(grip?.command){
    input.x=grip.command.x;input.y=grip.command.y
  }else if(grip?.moving&&scale){
    const command=dragCommand(grip,p,X(p.x),Y(p.y),scale,!!world.moon,input.dash)
    input.x=command.x;input.y=command.y
  }
  input.guide=!!trip&&(keys.has('KeyG')||input.fire)
  input.angle=mouse&&!trip?Math.atan2((mouse.clientY-Y(p.y))/.84,mouse.clientX-X(p.x)):null
  input.brake=input.braking||keys.has('ShiftLeft')||keys.has('ShiftRight')
  world.step({...input,fire:input.fire||keys.has('KeyF')||(thumb()&&!!grip&&autoPulse.checked)},dt)
  input.dash=input.launch=false
  for(const a of particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt}
  particles=particles.filter(a=>a.life>0)
  if(trip){
    const r=world.route
    if(p.thrust>.1&&Math.floor(world.time*5)!==Math.floor((world.time-dt)*5))tone(65+p.thrust*28,.32)
    if(trip.record&&Math.round(world.time*120)%8===0)snapshotFlight()
    if(r.done||r.failed){
      tone(r.done?750:170,.65)
      screen('arrival')
      $('panel').hidden=true
      arrival(r,historyFrames.length>2)
    }
    return
  }
  if(!p.hp||!world.bot.hp)screen('end')
}
function glow(x,y,r,c){
  if(x<-r||y<-r||x>w+r||y>h+r)return
  const g=ctx.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,'#ffffff');g.addColorStop(.13,c);g.addColorStop(.38,c+'62');g.addColorStop(1,c+'00')
  ctx.fillStyle=g;ctx.fillRect(x-r,y-r,2*r,2*r)
}
function line(x,y,a,b,c,width){
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(a,b);ctx.stroke()
}
function ring(x,y,r,start,end,c,width){
  ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.ellipse(x,y,r,r*.84,0,start,end);ctx.stroke()
}
function hud(p,c){
  const x=X(p.x),y=Y(p.y),r=scale*p.size,co=Math.cos(p.a),si=Math.sin(p.a)
  ctx.shadowColor=c;ctx.shadowBlur=quality>.75?9:0
  for(let i=0;i<p.maxHp;i++){
    const a=.31+i*2.5/p.maxHp
    ring(x,y,r*2.08,a,a+2.2/p.maxHp,i<p.hp?c:c+'33',Math.max(2,r*.07))
  }
  ring(x,y,r*2.08,3.43,6,c+'44',1)
  ring(x,y,r*2.08,3.43,3.43+p.charge*2.57,c,1.6)
  if(p.guard||p.flash)ring(x,y,r*2.35,0,tau,p.guard?'#ffffff':red,4)
  ctx.shadowBlur=0
  if(p.thrust>.05){
    const lateral=-p.tx*si+p.ty*co,forward=p.tx*co+p.ty*si
    const jet=(u,v,du,dv)=>{
      const a=x+r*(u*co-v*si),b=y+r*.84*(u*si+v*co)
      line(a,b,a+r*(du*co-dv*si),b+r*.84*(du*si+dv*co),'#ccfaffaa',Math.max(1,r*.047))
      glow(a,b,r*.17,'#88dcff')
    }
    if(Math.abs(lateral)>.1)for(const u of [-.9,.61])jet(u,-Math.sign(lateral)*(u<0?.65:.31),0,-lateral*.41)
    if(forward<-.15)for(const v of [-.15,.15])jet(1.48,v,-forward*.45,v)
  }
  if(world.inertial&&mode==='run'&&!p.guard&&p.tx*co+p.ty*si<=.01)return
  for(const s of [-1,1]){
    const span=p.span
    const a=x+r*(-1.66*co-s*span*si),b=y+r*(-1.66*si+s*span*co)*.84
    const len=r*(.27+.92*Math.max(0,(p.tx??.32)*co+(p.ty??0)*si)+.07*Math.sin(clock*31)+(p.guard?.85:0))
    const plume=ctx.createLinearGradient(a,b,a-len*co,b-len*si*.84)
    plume.addColorStop(0,'#eaffff');plume.addColorStop(.24,c+'bf');plume.addColorStop(1,c+'00')
    line(a,b,a-len*co,b-len*si*.84,plume,r*.18)
    line(a,b,a-len*co,b-len*si*.84,plume,r*.07)
    glow(a,b,r*.33,c)
  }
}
function drawMoon(m){
  const x=X(m.x),y=Y(m.y),r=m.r*scale
  const halo=ctx.createRadialGradient(x,y,r*.85,x,y,r*1.5)
  halo.addColorStop(0,'#62bfff1f');halo.addColorStop(1,'#52b9ff00')
  ctx.fillStyle=halo;ctx.fillRect(x-2*r,y-2*r,r*4,r*4)
  model(lunarSurface,x,y,.3+clock*.01,r,w,h)
}
function forecast(m,p){
  const q={...p},comets=world.route?.sector==='comet'?world.route.objects:null
  ctx.fillStyle=blue
  for(let i=9;i<=180&&(q.vx||q.vy||m||comets);i+=9){
    if(m)for(let j=0;j<9;j++)drift(q,m,1/120)
    else drift(q,null,9/120)
    const t=world.time+i/120
    if(comets)cometField(comets,q,t,9/120)
    const hit=o=>Math.hypot(o.x-q.x,(comets?cometY(o,t):o.y)-q.y)<o.r+1.08*p.size
    if(Math.hypot(q.x,q.y)>25||world.rocks.some(hit)||world.route?.contacts.some(hit))break
    ctx.globalAlpha=1-i/200
    ctx.beginPath();ctx.arc(X(q.x),Y(q.y),1.65,0,tau);ctx.fill()
  }
  ctx.globalAlpha=1
  const speed=Math.hypot(p.vx,p.vy).toFixed(1)
  const force=Math.round((p.thrust||0)*100)
  const message=speed+' u/s   ·   Poussée '+force+' %'+(!touch?'   ·   Maj pour freiner':'')
  if($('telemetry').textContent!==message)$('telemetry').textContent=message
}
let cometTail
const nuclei=[]
function makeTail(){
  const sprite=document.createElement('canvas')
  sprite.width=512;sprite.height=512
  const c=sprite.getContext('2d'),noise=random(73)
  c.globalCompositeOperation='lighter'
  // Integrate translucent dust and ion layers once for the distant plume.
  for(const ions of [false,true])for(let i=0;i<320;i++){
    const t=i/320,d=t*11
    const x=400+32*(ions?-d:dustAxis(d))+(noise()-.5)*(ions?4:24)*t
    const y=48+32*d,r=ions?6+t*12:24+t*54
    const haze=c.createRadialGradient(x,y,0,x,y,r)
    haze.addColorStop(0,ions?'#65caff':'#ffe6c1')
    haze.addColorStop(.38,ions?'#408bfe99':'#d7c4a188')
    haze.addColorStop(1,'#426fde00')
    c.globalAlpha=(ions?.18:.048)*(1-t)**1.4
    c.fillStyle=haze;c.fillRect(x-r,y-r,2*r,2*r)
  }
  return sprite
}
function drawComets(route){
  const p=world.player,detail=cinematic()?180:quality<.76?24:72
  const thrustX=p.tx??0,thrustY=p.ty??0
  cometTail??=makeTail()
  ctx.save()
  ctx.globalCompositeOperation='lighter'
  for(const o of route.objects){
    const x=X(o.x),y=Y(o.y),radius=scale*o.r
    if(x<-4*scale||x>w+13*scale||y>h+4*scale||y<-scale*13)continue
    ctx.drawImage(cometTail,x-12.5*scale,y-1.5*scale*.84,16*scale,16*scale*.84)
    const lod=cinematic()?4:quality<.76?2:3
    nuclei[lod]??=rock(lod,false,true)
    model(nuclei[lod],x,y,o.a,radius,w,h)
    // A soft outer corona leaves the nucleus itself in shadow.
    const halo=ctx.createRadialGradient(x,y,0,x,y,scale*4.2)
    halo.addColorStop(0,'#5deaff00');halo.addColorStop(o.r/4.2,'#94ecff68')
    halo.addColorStop(.45,'#78bbff23');halo.addColorStop(1,'#548aed00')
    ctx.fillStyle=halo;ctx.fillRect(x-4.2*scale,y-4.2*scale,8.4*scale,8.4*scale)
    const jx=Math.cos(o.a),jy=Math.sin(o.a)
    const jet=ctx.createLinearGradient(x,y,x+3*scale*jx,y+3*scale*.84*jy)
    jet.addColorStop(0,'#d3fdffbb');jet.addColorStop(1,'#5bbfff00')
    for(let i=-3;i<=3;i++){
      const a=o.a+i*.046
      line(x+radius*jx*.88,y+radius*jy*.74,x+scale*3*Math.cos(a),y+scale*2.52*Math.sin(a),jet,Math.max(1,scale*.048))
    }
    for(let i=0;i<detail;i++){
      const f=(i*.618034+world.time*(.17+.022*(i%6)))%1
      const depth=Math.sin(i*37+o.index),d=f*10.8
      let u=o.x+dustAxis(d)+depth*(.8+.115*d),v=o.y+d
      if(i%3===0){
        const a=o.a-f*2.4+depth*.23,l=o.r+f*4
        u=o.x+Math.cos(a)*l;v=o.y+Math.sin(a)*l
      }
      const dx=u-p.x,dy=v-p.y
      const blast=Math.max(0,-dx*thrustX-dy*thrustY)*Math.exp(-.4*(dx*dx+dy*dy))
      u-=blast*thrustX*1.6;v-=blast*thrustY*1.6
      const size=Math.max(.65,scale*(.026+.015*depth))
      ctx.globalAlpha=(1-f)*.77
      ctx.fillStyle=i%3?'#ffe9c3':'#abecff'
      ctx.fillRect(X(u),Y(v),size,size)
    }
    ctx.globalAlpha=1
  }
  ctx.restore()
}
function drawFrontier(r){
  if(r.sector==='wreck'){
    for(const o of r.objects){
      model(wreckHull,X(o.x),Y(o.y),o.a,scale*o.r,w,h)
      if(quality>.75)for(let k=0;k<6;k++){
        const a=k*1.7+o.x
        model(fragments[k],X(o.x+Math.cos(a)*3.1),Y(o.y+Math.sin(a)*1.6),a,scale*.14,w,h)
      }
    }
    for(const s of r.survivors)if(!s.lost){
      model(tug,X(s.x),Y(s.y),s.a,scale*.71,w,h)
      glow(X(s.x),Y(s.y),scale*.39,s.safe?'#80ffad':'#ffb865')
    }
  }else if(r.sector==='comet'){
    drawComets(r)
  }else if(r.sector==='relay'){
    for(const o of r.objects){
      const x=X(o.x),c=o.active?'#ff785f':'#65ffbc'
      for(const y of [-3.6,8.5]){
        model(station,x,Y(y),Math.PI*.5,scale*.58,w,h)
        glow(x,Y(y),scale,c)
      }
      if(o.active){
        const flare=ctx.createLinearGradient(x-scale*1.6,0,x+scale*1.6,0)
        flare.addColorStop(0,c+'00');flare.addColorStop(.5,c+'88');flare.addColorStop(1,c+'00')
        ctx.fillStyle=flare;ctx.fillRect(x-scale*1.6,Y(-3.6),scale*3.2,Y(8.5)-Y(-3.6))
      }
      ctx.save()
      if(!o.active)ctx.setLineDash([3,14])
      line(x,Y(-3.6),x,Y(8.5),c,o.active?2:1);ctx.restore()
    }
  }
}
function drawRoute(r,p){
  drawFrontier(r)
  const t=r.next,port=r.port
  const sx=X(port.x),sy=Y(port.y)-scale*3.1
  model(station,sx,sy,0,scale*1.6,w,h)
  for(const side of [-1,1]){
    const x=sx+side*1.44*scale
    line(x,sy+scale*.65,x,Y(port.y)+scale*.45,'#9bdeff77',1.3)
    glow(x,Y(port.y),scale*.25,'#ffc980')
  }
  for(const s of r.ships)model(tug,X(s.x),Y(s.y),s.a,scale*.65,w,h)
  if(r.convoy)model(tug,X(r.convoy.x),Y(r.convoy.y),r.convoy.a,scale,w,h)
  for(const [i,o] of r.targets.entries()){
    if(i<r.index)continue
    const x=X(o.x),y=Y(o.y),active=t===o
    if(!o.port&&!o.sample){
      model(tug,x,y,Math.PI/2,scale*.27,w,h)
      glow(x,y,scale*.55,active?'#ffbf6a':blue)
    }
    if(!photo)ring(x,y,scale*(o.port?1.55:o.sample?1.07:2),0,tau,active?'#ffd18c':'#a3ebff77',active?2:1)
  }
  if(photo)return
  const x=X(t.x),y=Y(t.y)
  if(r.hold)ring(x,y,scale*(t.sample?1.25:1.76),0,tau*Math.min(1,r.hold/(t.sample?3:.65)),'#7fffd5',4)
  const tx=Math.max(26,Math.min(w-26,x)),ty=Math.max(h<550?82:130,Math.min(h-100,y))
  ctx.save()
  ctx.setLineDash([3,8]);line(X(p.x),Y(p.y),tx,ty,'#ffe0a25e',1)
  ctx.setLineDash([]);ctx.fillStyle='#ffdc97';ctx.font='bold 13px system-ui';ctx.textAlign='center'
  if(x!==tx||y!==ty){
    ctx.save();ctx.translate(tx,ty);ctx.rotate(Math.atan2(y-ty,x-tx))
    ctx.beginPath();ctx.moveTo(11,0);ctx.lineTo(-5,-6);ctx.lineTo(-5,6);ctx.fill();ctx.restore()
  }
  if(t.sample&&Math.hypot(X(p.x)-tx,Y(p.y)-ty)<1.6*scale){
    ctx.shadowColor="#00151e";ctx.shadowBlur=4
    ctx.fillText("ÉOS",Math.min(w-26,tx+1.6*scale),ty-10)
  }else ctx.fillText(t.port?'QUAI':t.sample?'ÉOS':String(r.index+1),tx,ty-10)
  ctx.restore()
}
function routeStatus(r){
  const n=r.targets.length-1
  if(r.next.sample)return 'Éos · '+Math.floor(r.hold*100/3)+' % · Δv '+r.relative.toFixed(2)+' / 1,15'
  if(r.survivors.length&&!r.next.port)return 'Vesta · '+r.saved+'/3 sauvés · '+Math.max(0,Math.ceil(r.next.deadline-world.time))+' s'
  if(r.next.port)return 'Quai · Δv '+r.relative.toFixed(1)+' / 0,95'+(r.job==='tanker'?' · Fret '+(3-r.damage)+'/3':'')
  if(r.job==='corvette')return 'Scan '+(r.index+1)+'/3 · '+Math.ceil(40-world.time)+' s'
  if(r.job==='flagship')return 'Capsule '+(r.index+1)+'/3 · Lance les drones'
  if(r.job==='frigate')return 'Convoi '+(r.index+1)+'/3 · Ralentis sous 2,8'
  return 'Balise '+(r.index+1)+'/'+n+' · '+(touch?'Maintiens Guide':'Maintiens G')
}
function render(dt){
  const {player:p,bot:b}=world,menu=mode==='intro'
  const f=scale?1-Math.exp(-dt*5):1
  const focus=world.route?.next||b
  const weight=trip?Math.min(.26,3/Math.max(1,Math.hypot(focus.x-p.x,focus.y-p.y))):.5
  cx+=(p.x+(focus.x-p.x)*weight-cx)*f;cy+=(p.y+(focus.y-p.y)*weight-cy)*f
  if(trip){
    cx=p.x+Math.max(-3,Math.min(3,cx-p.x))
    cy=p.y+Math.max(-3,Math.min(3,cy-p.y))
  }
  top=h*(menu?(h<550?.32:.37):touch?.45:.5)
  const target=world.route?.next.sample&&cinematic()?Math.min(w/10,h/10):trip?Math.min(w/17,h/15)*(cinematic()?1.28:1):menu?Math.min(w/24,h/21):Math.min(w/(Math.abs(p.x-b.x)+9),h/(Math.abs(p.y-b.y)*.84+13),w/22,h/16)
  scale+=(target-scale)*f
  ctx.clearRect(0,0,w,h)
  if(!$('settings').hidden){
    if(viewer){
      const kind=$('previewKind').value
      filmMesh??=ship(hue,false,true,kind,true)
      const r=Math.min(w*.246,h*.285)*(filmZoom?1.41:1),x=w*.5,y=h*.48
      model(filmMesh,x,y,inspectionAngle,r,w,h,inspectionTilt)
      draw(illumination(),2)
      for(const side of [-1,1]){
        const a=inspectionAngle,sy=side*fleet[kind].span
        const u=x+r*(-1.68*Math.cos(a)-sy*Math.sin(a))
        const v=y+Math.cos(inspectionTilt)*r*(-1.68*Math.sin(a)+sy*Math.cos(a))
        const bright=Math.max(0,-Math.sin(a)*Math.sin(inspectionTilt))
        if(bright>.01){
          const plume=r*.58*bright
          const x2=u-plume*Math.cos(a),y2=v-plume*Math.cos(inspectionTilt)*Math.sin(a)
          const light=ctx.createLinearGradient(u,v,x2,y2)
          light.addColorStop(0,'#c7e9ffbb');light.addColorStop(1,'#477bff00')
          line(u,v,x2,y2,light,r*.044)
          glow(u,v,r*(.115+bright*.42),'#6fb9ff')
        }
      }
      return
    }
    const radius=Math.min(w/3.96,zoom*Math.min(w/5.15,h*.156))
    $('swap').textContent=inspectRival?'Voir ma coque':'Voir le rival'
    $('magnify').textContent=zoom===1?'Zoom +':'Zoom −'
    const a=inspectionAngle,x=w*.5,y=h*(h<540?.22:w<h?.32:.29)
    displayHull??=ship(hue,false,true,hull.value,cinematic())
    if(inspectRival)displayRival??=ship([255,95,34],true,true,"frigate",cinematic())
    model(inspectRival?displayRival:displayHull,x,y,a,radius,w,h,inspectionTilt)
    const span=inspectRival?.51:fleet[hull.value].span
    for(const side of [-span,0,span]){
      const dx=side?-1.66:-1.6
      glow(x+radius*(dx*Math.cos(a)-side*Math.sin(a)),y+radius*Math.cos(inspectionTilt)*(dx*Math.sin(a)+side*Math.cos(a)),radius*(side?.29:.14),inspectRival?red:blue)
    }
    draw(illumination(),cinematic()?2:graphics.value==='eco'?.65:1)
    return
  }
  if(world.moon)drawMoon(world.moon)
  if(trip?.sector==='ice'){
    for(let i=0;i<Math.floor(85*quality);i++){
      const a=i*2.4+world.time*.026,r=15+2.5*Math.sin(i*12.3)
      const x=X(Math.cos(a)*r),y=Y(Math.sin(a)*r)
      if(x>0&&x<w&&y>0&&y<h)model(fragments[i%12],x,y,a,scale*.16,w,h,.57,true)
    }
  }
  if(trip)drawRoute(world.route,p)
  if(!photo&&world.inertial&&mode==='run')forecast(world.moon,p)
  if(!photo)ring(X(0),Y(0),26*scale,0,tau,'#b3edff66',2)
  for(const [i,o] of [...world.rocks,...debris].entries()){
    if(o===world.moon)continue
    const x=X(o.x),y=Y(o.y),r=o.r*scale
    if(o.mesh&&r<1/quality)continue
    if(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r)continue
    if(!o.mesh&&r>8&&quality>.7){
      const shade=ctx.createLinearGradient(x,y,x-3*r,y+3*r)
      shade.addColorStop(0,'#01071624');shade.addColorStop(1,'#01071600')
      ctx.fillStyle=shade
      for(let k=0;k<6;k++){
        const d=r*(.44+k*.064)
        ctx.beginPath()
        ctx.moveTo(x-d,y-d);ctx.lineTo(x+d,y+d)
        ctx.lineTo(x-3.7*r+d,y+3.7*r+d);ctx.lineTo(x-3.7*r-d,y+3.7*r-d);ctx.fill()
      }
    }
    const id=o.meshId
    const mesh=o.mesh||(o.fragment?fragments[id%12]:rocks[(quality<.8||r<30)&&id<4?id+4:id])
    model(mesh,x,y,o.spin??(clock*.19+i*2.31),r,w,h,.57,trip?.sector==='ice')
    if(o.flash)glow(x,y,r*1.4,'#ffb36b')
    if(!o.mesh&&!o.fragment&&r>18){
      for(let j=0;j<(quality<.8?6:14);j++){
        const a=i*53+j*2.4+clock*.014
        const reach=r*(1.07+.032*j*j/6),size=r*(.012+.053*Math.cos(i+j)**6)
        if(size<.75)continue
        model(fragments[j%12],x+reach*Math.sin(a),y+reach*.86*Math.cos(a),a+clock*.16,size,w,h)
      }
    }
  }
  for(const d of world.drones){
    if(!droneHull||d.age<0)continue
    const r=Math.max(scale*.26,5)
    model(droneHull,X(d.x),Y(d.y),d.angle,r,w,h)
    glow(X(d.x)-r*Math.cos(d.angle),Y(d.y)-r*.84*Math.sin(d.angle),r*.63,blue)
  }
  for(const [o,m,c] of [[p,hero,blue],[b,rival,red]]){
    if(trip&&o===b)continue
    const hullMesh=o===p&&(cinematic()||quality>=.95&&scale*p.size>32)?(displayHull??=ship(hue,false,true,hull.value,cinematic())):m
    model(hullMesh,X(o.x),Y(o.y),o.a,scale*o.size,w,h)
    if(!photo&&mode!=='review')hud(o,c)
    if(trip&&Math.sin(world.time*5)>.35)glow(X(o.x),Y(o.y)-scale*.32,scale*.28,'#ff9b67')
  }
  draw(illumination(),cinematic()?2:quality)
  if(world.route?.density>.01){
    ctx.save()
    ctx.globalAlpha=world.route.density*.23
    ctx.fillStyle='#bad6dd';ctx.fillRect(0,0,w,h)
    ctx.restore()
  }
  if(trip&&world.moon){
    const m=world.moon
    const shadowY=m.y+10*Math.sin(world.time*.22)
    const shade=ctx.createLinearGradient(0,Y(shadowY-3),0,Y(shadowY+3))
    shade.addColorStop(0,'#00061900');shade.addColorStop(.5,'#000619bb');shade.addColorStop(1,'#00061900')
    ctx.fillStyle=shade;ctx.fillRect(X(m.x)+m.r*scale,Y(shadowY-3),w,scale*5.04)
  }
  if(photo||mode==='review')return
  if(grip?.command){
    const {startX:x,startY:y,command:u}=grip
    ctx.save()
    ctx.beginPath();ctx.arc(x,y,+$("reach").value,0,tau)
    ctx.fillStyle='#06142588';ctx.fill()
    ctx.lineWidth=1.5;ctx.strokeStyle=blue+'aa';ctx.stroke()
    line(x,y,grip.x,grip.y,blue,3)
    ctx.beginPath();ctx.arc(grip.x,grip.y,19,0,tau)
    ctx.fillStyle=blue+'70';ctx.fill();ctx.stroke()
    if(u.x||u.y){
      const a=Math.atan2(u.y,u.x),r=Math.max(32,scale*p.size*2.7)
      ctx.beginPath();ctx.arc(X(p.x),Y(p.y),r,a-.27,a+.27)
      ctx.lineWidth=4;ctx.strokeStyle=blue;ctx.stroke()
    }
    ctx.restore()
  }else if(grip){
    const x=X(p.x),y=Y(p.y)
    const tx=grip.moving?grip.x+grip.dx:x,ty=grip.moving?grip.y+grip.dy:y
    ctx.save()
    ctx.setLineDash([4,5])
    line(x,y,tx,ty,blue+'b0',1.6)
    ctx.setLineDash([])
    ring(tx,ty,12,0,tau,blue,1.8)
    ring(grip.x,grip.y,28,0,tau,blue+'aa',1.5)
    ctx.restore()
  }
  ctx.globalCompositeOperation='lighter'
  for(const a of world.pulses){
    const c=a.owner===p?blue:'#ff994a',x=X(a.x),y=Y(a.y)
    line(x,y,X(a.x-a.vx*.085),Y(a.y-a.vy*.085),c,2)
    glow(x,y,scale*.51,c)
  }
  for(const a of particles){
    ctx.globalAlpha=Math.min(1,a.life*3)
    line(X(a.x),Y(a.y),X(a.x-a.vx*.034),Y(a.y-a.vy*.034),a.color,1.6)
  }
  ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  if(parry>0){
    ctx.fillStyle='white';ctx.font='bold 17px monospace';ctx.textAlign='center'
    ctx.fillText('P A R A D E',w/2,h*.25);parry-=dt
  }
  if(!swarm.hidden){
    const recall=trip&&world.drones.some(d=>d.age>1&&d.age<4)
    swarm.disabled=world.recharge>0&&!recall
    const label=recall?'Rappel':world.recharge?'Drones · '+Math.ceil(world.recharge)+' s':touch?'Drones':'E · Drones'
    if(swarm.textContent!==label)swarm.textContent=label
  }
  const score=trip?routeStatus(world.route):p.hp+'  /  '+b.hp
  if($('score').textContent!==score)$('score').textContent=score
  $('dash').style.opacity=p.charge<1?.45:1
}
let last=performance.now(),acc=0
function frame(now){
  requestAnimationFrame(frame)
  if(mode==='review'){
    const snap=historyFrames[Math.floor((now-replayStart)*.015)]
    if(snap){world=snap;render(.067)}
    else{world=finalWorld;mode='arrival';replayEnd()}
    last=now;return
  }
  if(mode==='arrival'){last=now;return}
  if(document.hidden||(!redraw&&(mode==='pause'||mode==='end'))){last=now;return}
  if(!redraw&&(mode==='intro'||!$('settings').hidden)){last=now;return}
  if(mode==='run'&&now-last<(graphics.value==='eco'?31:15))return
  const previous=last,dt=Math.min(.1,(now-last)/1000);last=now
  if(mode==='run'){
    if(profile.sample((now-previous)/1000)){quality=profile.value;sizeScene()}
    acc+=dt*(world.slow>0?.25:1)
    world.slow=Math.max(0,world.slow-dt)
    while(acc>=1/120&&mode==='run'){step(1/120);acc-=1/120}
  }else acc=0
  if(mode==='run'||mode==='intro')clock+=dt
  render(dt);redraw=false
}
requestAnimationFrame(frame)
