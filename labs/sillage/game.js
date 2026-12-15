import {renderer,model,ship,rock,random} from './render.js'
import {fleet,duel,drift,dragCommand,thumbCommand} from './sim.js'
import {backdrop} from './sky.js'
const $=id=>document.getElementById(id)
const canvas=$('fx'),ctx=canvas.getContext('2d')
let scene=$('scene'),draw,redraw=true
async function fallback(){
  const replacement=scene.cloneNode()
  scene.replaceWith(replacement);scene=replacement
  draw=await renderer(scene,null,true);redraw=true
}
draw=await renderer(scene, fallback).catch(e=>{$('info').textContent=e.message;throw e})
backdrop($('sky'))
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
let blue,hero,red='#ff835e',quality=1,samples=0,sampleTime=0
const rival=ship([255,95,34],true),rocks=Array.from({length:22},(_,i)=>rock(i<4?4:3))
const lunarSurface=rock(4,true)
const rand=random(723)
const fragments=Array.from({length:12},()=>rock(1))
const debris=Array.from({length:160},(_,i)=>({x:rand()*60-30,y:rand()*46-23,r:.04+.24*rand()**3,mesh:fragments[i%12]}))
const tau=Math.PI*2
const X=x=>w/2+(x-cx)*scale,Y=y=>top+(y-cy)*scale*.84
function resize(){
  if(w!==innerWidth||h!==innerHeight)grip=null
  w=innerWidth;h=innerHeight;redraw=true;dpr=Math.min(devicePixelRatio,2)*quality
  canvas.width=w*dpr;canvas.height=h*dpr
  sizeScene()
  ctx.setTransform(dpr,0,0,dpr,0,0)
}
function sizeScene(){
  // Supersample static inspection views without raising the duel's pixel budget.
  const ratio=$('settings').hidden?dpr:Math.max(dpr,Math.min(2,2600/Math.max(w,h)))
  scene.width=w*ratio;scene.height=h*ratio
}
resize();addEventListener('resize',resize)
function paint(){
  redraw=true;blue=$('paint').value
  hue=blue.slice(1).match(/../g).map(v=>parseInt(v,16))
  hero=ship(hue,false,false,hull.value)
  droneHull=hull.value==='flagship'?ship(hue,false,false,'drone'):null
  displayHull=null;inspectRival=false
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
function reset(){
  world=duel(Date.now(),Number($('level').value),effect,flight.value,hull.value)
  particles=[];parry=0;cx=cy=0;scale=0
}
reset()
function clear(){
  grip=turn=null;keys.clear();input.launch=input.dash=input.fire=input.braking=false;mouse=null
  joystick.x=joystick.y=0;$('stick').firstElementChild.style.transform=''
}
function screen(next){
  mode=next;clear();redraw=true
  const run=mode==='run',paused=mode==='pause'
  $('panel').hidden=run;$('score').hidden=mode==='intro'
  $('stick').hidden=pilot.value!=='stick'
  $('controls').hidden=!run||!touch;$('tips').hidden=run||touch
  $('pause').hidden=mode==='intro'||mode==='end'
  $('settings').hidden=!paused;sizeScene()
  $('setup').hidden=paused
  $('setup').textContent='Réglages'
  $('title').textContent=paused?'En pause':mode==='end'?(world.player.hp?'Victoire':'Défaite'):'Duel orbital'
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
$('start').onclick=()=>{
  if(mode!=='pause')reset();audio?.resume()
  screen('run');$('start').blur()
}
function pause(){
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
    if(grip.command)grip.command=thumbCommand(grip,grip.x,grip.y)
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
  const x=e.clientX-b.left-50,y=e.clientY-b.top-50,l=Math.max(32,Math.hypot(x,y))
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
  input.angle=mouse?Math.atan2((mouse.clientY-Y(p.y))/.84,mouse.clientX-X(p.x)):null
  input.brake=input.braking||keys.has('ShiftLeft')||keys.has('ShiftRight')
  world.step({...input,fire:input.fire||keys.has('KeyF')||(thumb()&&!!grip&&autoPulse.checked)},dt)
  input.dash=input.launch=false
  for(const a of particles){a.x+=a.vx*dt;a.y+=a.vy*dt;a.life-=dt}
  particles=particles.filter(a=>a.life>0)
  if(!p.hp||!world.bot.hp)screen('end')
}
function glow(x,y,r,c){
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
  ctx.shadowColor=c;ctx.shadowBlur=9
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
  const q={...p}
  ctx.fillStyle=blue
  for(let i=1;i<=180&&(q.vx||q.vy||m);i++){
    drift(q,m,1/120)
    if(i%9)continue
    if(Math.hypot(q.x,q.y)>25||world.rocks.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<o.r+1.08*p.size))break
    ctx.globalAlpha=1-i/200
    ctx.beginPath();ctx.arc(X(q.x),Y(q.y),1.65,0,tau);ctx.fill()
  }
  ctx.globalAlpha=1
  const speed=Math.hypot(p.vx,p.vy).toFixed(1)
  const force=Math.round((p.thrust||0)*100)
  const message=speed+' u/s   ·   Poussée '+force+' %'+(!touch?'   ·   Maj pour freiner':'')
  if($('telemetry').textContent!==message)$('telemetry').textContent=message
}
function render(dt){
  const {player:p,bot:b}=world,menu=mode==='intro'
  const f=scale?1-Math.exp(-dt*5):1
  cx+=((p.x+b.x)/2-cx)*f;cy+=((p.y+b.y)/2-cy)*f
  top=h*(menu?(h<550?.32:.37):touch?.45:.5)
  const target=menu?Math.min(w/24,h/21):Math.min(w/(Math.abs(p.x-b.x)+9),h/(Math.abs(p.y-b.y)*.84+13),w/22,h/16)
  scale+=(target-scale)*f
  ctx.clearRect(0,0,w,h)
  if(!$('settings').hidden){
    const radius=Math.min(w/3.96,zoom*Math.min(w/5.15,h*.156))
    $('swap').textContent=inspectRival?'Voir ma coque':'Voir le rival'
    $('magnify').textContent=zoom===1?'Zoom +':'Zoom −'
    const a=inspectionAngle,x=w*.5,y=h*(h<540?.22:w<h?.32:.29)
    displayHull??=ship(hue,false,true,hull.value)
    if(inspectRival)displayRival??=ship([255,95,34],true,true)
    model(inspectRival?displayRival:displayHull,x,y,a,radius,w,h,inspectionTilt)
    const span=inspectRival?.51:fleet[hull.value].span
    for(const side of [-span,0,span]){
      const dx=side?-1.66:-1.6
      glow(x+radius*(dx*Math.cos(a)-side*Math.sin(a)),y+radius*Math.cos(inspectionTilt)*(dx*Math.sin(a)+side*Math.cos(a)),radius*(side?.29:.14),inspectRival?red:blue)
    }
    draw()
    return
  }
  if(world.moon)drawMoon(world.moon)
  if(world.inertial&&mode==='run')forecast(world.moon,p)
  ring(X(0),Y(0),26*scale,0,tau,'#b3edff66',2)
  for(const [i,o] of [...world.rocks,...debris].entries()){
    if(o===world.moon)continue
    const x=X(o.x),y=Y(o.y),r=o.r*scale
    if(o.mesh&&r<1)continue
    if(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r)continue
    if(!o.mesh){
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
    model(mesh,x,y,o.spin??(clock*.19+i*2.31),r,w,h)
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
    model(m,X(o.x),Y(o.y),o.a,scale*o.size,w,h)
    hud(o,c)
  }
  draw()
  if(grip?.command){
    const {startX:x,startY:y,command:u}=grip
    ctx.save()
    ctx.beginPath();ctx.arc(x,y,40,0,tau)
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
    swarm.disabled=world.recharge>0
    const label=world.recharge?'Drones · '+Math.ceil(world.recharge)+' s':touch?'Drones':'E · Drones'
    if(swarm.textContent!==label)swarm.textContent=label
  }
  const score=p.hp+'  /  '+b.hp
  if($('score').textContent!==score)$('score').textContent=score
  $('dash').style.opacity=p.charge<1?.45:1
}
let last=performance.now(),acc=0
function frame(now){
  requestAnimationFrame(frame)
  if(document.hidden||(!redraw&&(mode==='pause'||mode==='end'))){last=now;return}
  if(!redraw&&((mode==='intro'&&now-last<33)||!$('settings').hidden))return
  const dt=Math.min(.1,(now-last)/1000);last=now
  if(mode==='run'){
    sampleTime+=dt
    if(++samples>=60){
      const adjusted=sampleTime>2.25?Math.max(.65,quality-.15):sampleTime<1.17?Math.min(1,quality+.05):quality
      if(adjusted!==quality){quality=adjusted;resize()}
      samples=sampleTime=0
    }
  }
  if(mode==='run'){
    acc+=dt*(world.slow>0?.25:1)
    world.slow=Math.max(0,world.slow-dt)
    while(acc>=1/120&&mode==='run'){step(1/120);acc-=1/120}
  }else acc=0
  if(mode==='run'||mode==='intro')clock+=dt
  render(dt);redraw=false
}
requestAnimationFrame(frame)
