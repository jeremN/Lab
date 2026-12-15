import {renderer,model,ship,rock,random} from './render.js'
import {duel,drift} from './sim.js'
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
const keys=new Set(),input={x:0,y:0},joystick={x:0,y:0}
let w,h,dpr,scale,cx,cy,top,mode='intro',world,mouse,clock=0,parry=0,particles=[],audio
let inspectionAngle=-.56,turn=null
let blue,hero,red='#ff835e',quality=1,samples=0,sampleTime=0
const rival=ship([255,95,34],true),rocks=Array.from({length:22},(_,i)=>rock(i<4?4:3))
const rand=random(723)
const debris=Array.from({length:160},()=>({x:rand()*60-30,y:rand()*46-23,r:.04+.24*rand()**3,mesh:rock(1)}))
const tau=Math.PI*2
const X=x=>w/2+(x-cx)*scale,Y=y=>top+(y-cy)*scale*.84
function resize(){
  w=innerWidth;h=innerHeight;redraw=true;dpr=Math.min(devicePixelRatio,2)*quality
  for(const c of [scene,canvas]){c.width=w*dpr;c.height=h*dpr}
  ctx.setTransform(dpr,0,0,dpr,0,0)
}
resize();addEventListener('resize',resize)
function paint(){
  redraw=true;blue=$('paint').value
  hero=ship([parseInt(blue.slice(1,3),16),255,parseInt(blue.slice(5),16)])
}
paint();$('paint').onchange=paint
function tone(freq,duration){
  if(!audio||audio.state!=='running')return
  const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime
  o.frequency.value=freq;o.frequency.exponentialRampToValueAtTime(freq*.24,t+duration)
  g.gain.value=.075;g.gain.exponentialRampToValueAtTime(.0001,t+duration)
  o.connect(g).connect(audio.destination);o.start();o.stop(t+duration)
}
function effect(type,p){
  tone({hit:120,dash:350,pulse:780,parry:1420,spark:210}[type],type==='pulse'?.13:.36)
  if(type==='parry')parry=.8
  if(type==='pulse')return
  for(let i=0;i<32;i++){
    const a=rand()*tau,v=rand()*10
    particles.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:.2+rand()*.45,color:type==='dash'||type==='parry'?blue:'#ffba64'})
  }
}
const orbital=()=>$('flight').value==='orbit'
function reset(){
  world=duel(Date.now(),Number($('level').value),effect,orbital())
  particles=[];parry=0;cx=cy=0;scale=0
}
reset()
function clear(){
  turn=null;keys.clear();input.dash=input.fire=input.braking=false;mouse=null
  joystick.x=joystick.y=0;$('stick').firstElementChild.style.transform=''
}
function screen(next){
  mode=next;clear();redraw=true
  const run=mode==='run',paused=mode==='pause'
  $('panel').hidden=run;$('score').hidden=mode==='intro'
  $('controls').hidden=!run||!touch;$('tips').hidden=run||touch
  $('pause').hidden=mode==='intro'||mode==='end'
  $('settings').hidden=!paused
  $('setup').hidden=paused
  $('setup').textContent='Réglages'
  $('title').textContent=paused?'En pause':mode==='end'?(world.player.hp?'Victoire':'Défaite'):'Duel orbital'
  $('start').textContent=paused?'Reprendre':mode==='end'?'Rejouer':'Lancer le duel'
  $('info').textContent=touch?'Pilote à gauche. Maintiens Pulse pour viser automatiquement. Esquive juste avant le contact.':'Vise à la souris. Esquive juste avant le contact pour renvoyer une impulsion.'
  $('level').disabled=$('flight').disabled=paused
  $('brake').hidden=$('telemetry').hidden=!run||!world.moon
  if(orbital())flightTip()
  canvas.style.cursor=run?'crosshair':'default'
}
function flightTip(){
  $('info').textContent='La poussée change ta vitesse. Les points indiquent ta dérive sous gravité. '+(touch?'Maintiens Freiner pour ralentir.':'Maintiens Maj pour freiner.')
}
$('flight').onchange=()=>{
  if(orbital())flightTip()
  else $('info').textContent='Freinage automatique dès que tu relâches les commandes.'
}
screen('intro')
$('setup').onclick=()=>{
  redraw=true;$('settings').hidden=!$('settings').hidden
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
  if(e.code==='Space'){e.preventDefault();if(!e.repeat)input.dash=true}
})
addEventListener('keyup',e=>keys.delete(e.code))
canvas.onpointermove=e=>{
  if(turn?.id===e.pointerId){
    inspectionAngle=turn.angle+(e.clientX-turn.x)*tau/w
    redraw=true
  }else if(e.pointerType==='mouse')mouse=e
}
function hold(el,start,stop){
  el.onpointerdown=e=>{if(mode==='run'){el.setPointerCapture(e.pointerId);start(e)}}
  el.onlostpointercapture=stop
}
hold(canvas,e=>{if(e.pointerType==='mouse'){mouse=e;input.fire=true}},()=>input.fire=false)
hold($('brake'),()=>input.braking=true,()=>input.braking=false)
canvas.addEventListener('pointerdown',e=>{
  if($('settings').hidden)return
  turn={id:e.pointerId,x:e.clientX,angle:inspectionAngle}
  canvas.setPointerCapture(e.pointerId)
})
canvas.addEventListener('lostpointercapture',()=>turn=null)
hold($('fire'),()=>{mouse=null;input.fire=true},()=>input.fire=false)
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
  input.angle=mouse?Math.atan2((mouse.clientY-Y(p.y))/.84,mouse.clientX-X(p.x)):null
  input.brake=input.braking||keys.has('ShiftLeft')||keys.has('ShiftRight')
  world.step({...input,fire:input.fire||keys.has('KeyF')},dt)
  input.dash=false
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
  const x=X(p.x),y=Y(p.y),r=scale,co=Math.cos(p.a),si=Math.sin(p.a)
  ctx.shadowColor=c;ctx.shadowBlur=9
  for(let i=0;i<5;i++){
    const a=.31+i*.5
    ring(x,y,r*2.08,a,a+.44,i<p.hp?c:c+'33',Math.max(2,r*.07))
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
  for(const s of [-1,1]){
    const span=p===world.player?.38:.51
    const a=x+r*(-1.66*co-s*span*si),b=y+r*(-1.66*si+s*span*co)*.84
    const len=r*(.27+.92*Math.max(0,(p.tx??.32)*co+(p.ty??0)*si)+.07*Math.sin(clock*31)+(p.guard?.85:0))
    const plume=ctx.createLinearGradient(a,b,a-len*co,b-len*si*.84)
    plume.addColorStop(0,'#eaffff');plume.addColorStop(.24,c+'bf');plume.addColorStop(1,c+'00')
    line(a,b,a-len*co,b-len*si*.84,plume,r*.18)
    line(a,b,a-len*co,b-len*si*.84,plume,r*.07)
    glow(a,b,r*.33,c)
  }
}
function gravityView(m,p){
  const x=X(m.x),y=Y(m.y),r=m.r*scale
  const halo=ctx.createRadialGradient(x,y,r*.85,x,y,r*1.5)
  halo.addColorStop(0,'#62bfff80');halo.addColorStop(1,'#52b9ff00')
  ctx.fillStyle=halo;ctx.fillRect(x-2*r,y-2*r,r*4,r*4)
  const lit=ctx.createRadialGradient(x+r*.71,y-r*.66,r*.04,x+r*.48,y-r*.48,r*1.45)
  for(const [t,col] of [[0,'#d4f7ff'],[.27,'#689bb4'],[.52,'#28435e'],[.69,'#0c182b'],[1,'#040b14']])lit.addColorStop(t,col)
  ctx.beginPath();ctx.ellipse(x,y,r,r*.84,0,0,tau);ctx.fillStyle=lit;ctx.fill()
  ctx.save();ctx.clip()
  for(let i=0;i<38;i++){
    const a=2.4*i,l=.13*Math.sqrt(i)*r
    ring(x+l*Math.cos(a),y+l*Math.sin(a),(.04+.027*Math.sin(i))*r,0,tau,'#b1daff25',1.3)
  }
  ctx.restore()
  const q={...p}
  ctx.fillStyle=blue
  for(let i=1;i<=180;i++){
    drift(q,m,1/120)
    if(i%9)continue
    if(Math.hypot(q.x,q.y)>25||world.rocks.some(o=>Math.hypot(o.x-q.x,o.y-q.y)<o.r+1.08))break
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
    const radius=Math.min(w/4.55,h*.164)
    const a=inspectionAngle,x=w*.5,y=h*(h<540?.2:.29)
    model(hero,x,y,a,radius,w,h)
    for(const side of [-.38,0,.38]){
      const dx=side?-1.66:-1.6
      glow(x+radius*(dx*Math.cos(a)-side*Math.sin(a)),y+radius*.84*(dx*Math.sin(a)+side*Math.cos(a)),radius*(side?.29:.14),blue)
    }
    draw()
    return
  }
  if(world.moon)gravityView(world.moon,p)
  ring(X(0),Y(0),26*scale,0,tau,'#b3edff66',2)
  for(const [i,o] of [...world.rocks,...debris].entries()){
    if(o===world.moon)continue
    const x=X(o.x),y=Y(o.y),r=o.r*scale
    if(x<-2*r||x>w+2*r||y<-2*r||y>h+2*r)continue
    if(!o.mesh){
      const shade=ctx.createLinearGradient(x,y,x-3*r,y+3*r)
      shade.addColorStop(0,'#01071689');shade.addColorStop(1,'#01071600')
      ctx.fillStyle=shade;ctx.beginPath()
      ctx.moveTo(x-r*.66,y-r*.66);ctx.lineTo(x+r*.66,y+r*.66)
      ctx.lineTo(x-3*r,y+4.4*r);ctx.lineTo(x-4.4*r,y+3*r);ctx.fill()
    }
    model(o.mesh||rocks[i],x,y,clock*.03+i*2.31,r,w,h)
  }
  for(const [o,m,c] of [[p,hero,blue],[b,rival,red]]){
    model(m,X(o.x),Y(o.y),o.a,scale,w,h)
    hud(o,c)
  }
  draw()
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
