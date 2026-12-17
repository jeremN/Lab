import {rescue,districts} from './salvage.js'
import {model,renderer,ship,rock,random} from './render.js'
import {articulate} from './mechanics.js'
const $=id=>document.getElementById(id),space=$('space'),ctx=space.getContext('2d'),scene=$('scene')
const draw=await renderer(scene,null,true)
const tug=ship([241,179,73],false,true,'fork'),wing=ship([81,218,250],false,true,'corvette')
const rocks=[rock(2),rock(2),rock(2)],pod=ship([240,174,55],false,false,'modulePod')
const rng=random(827),stars=Array.from({length:500},()=>[rng(),rng(),rng()])
const key='sillage-releve-1'
let progress=0
try{progress=Math.min(3,Math.max(0,parseInt(localStorage.getItem(key))||0))}catch{}
let stage=progress%3,g=rescue(stage),playing=false,paused=false,stick,previous=0,w,h,scale,cam,grip=0
const keys=new Set(),held=new Map()
function resize(){
 const d=Math.min(1.6,devicePixelRatio)
 w=scene.width=space.width=innerWidth*d;h=scene.height=space.height=innerHeight*d
 scale=Math.min(w/19,h/18)
}
resize();addEventListener('resize',resize)
function menu(result=''){
 playing=false;paused=false;stick=null;held.clear();keys.clear()
 $('panel').hidden=false;$('controls').hidden=$('pause').hidden=true
 $('district').textContent='RELAIS  '+(stage+1)+' / 03   ·   '+districts[stage].toUpperCase()
 $('title').textContent=result||'Relève orbitale'
 $('brief').textContent='Ramène le module avec Élingue ou protège le remorqueur en corvette. Glisse pour pousser, relâche pour dériver. Maintiens Guide pour suivre le chenal et Pulse pour écarter les débris.'
 $('tip').textContent=progress?['','Serres en ligne · coque renforcée','Atelier en ligne · recharge accélérée','Observatoire en ligne · trajectoires visibles'][progress]:'Station hors tension'
}
menu()
function launch(escort){
 g=rescue(stage,escort,progress);playing=true;grip=0
 $('panel').hidden=true;$('controls').hidden=$('pause').hidden=false;$('pause').textContent='Pause'
}
$('tow').onclick=()=>launch(false);$('escort').onclick=()=>launch(true)
function pause(){
 if(!playing)return
 paused=!paused;stick=null;keys.clear();held.clear()
 $('pause').textContent=paused?'Reprendre':'Pause'
}
$('pause').onclick=pause
addEventListener('blur',()=>{if(playing&&!paused)pause()})
document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing&&!paused)pause()})
addEventListener('keydown',e=>{if(e.key==='Escape'&&!e.repeat)pause();keys.add(e.code);if(e.code==='Space')e.preventDefault()})
addEventListener('keyup',e=>keys.delete(e.code))
for(const id of ['guide','brake','pulse']){
 const el=$(id)
 el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);held.set(e.pointerId,id)}
 el.onlostpointercapture=e=>held.delete(e.pointerId)
}
space.onpointerdown=e=>{
 if(!playing||paused||stick)return
 space.setPointerCapture(e.pointerId)
 stick={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
}
space.onpointermove=e=>{if(e.pointerId===stick?.id){stick.dx=e.clientX-stick.x;stick.dy=e.clientY-stick.y}}
space.onlostpointercapture=e=>{if(e.pointerId===stick?.id)stick=null}
function input(){
 const down=(id,key)=>keys.has(key)||[...held.values()].includes(id)
 const guide=down('guide','KeyG'),pulse=down('pulse','Space'),brake=down('brake','ShiftLeft')
 for(const [id,on] of Object.entries({guide,pulse,brake}))$(id).classList.toggle('on',on)
 return {guide,pulse,brake,x:stick?stick.dx/46:+keys.has('ArrowRight')-keys.has('ArrowLeft'),
 y:stick?stick.dy/46:+keys.has('ArrowDown')-keys.has('ArrowUp')}
}
function circle(x,y,r,c,width=.05){
 ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()
}
function place(mesh,p,r,a=p.a){
 model(mesh,w*.5+p.x*scale,h*.58+(p.y-cam)*scale,a,r*scale,w,h,.23)
}
function render(){
 const {pilot:p,time:t}=g
 cam=!playing?p.y+h*.19/scale:g.escort?p.y+Math.max(-4,Math.min(4,(g.tug.y-p.y)/2)):p.y
 const bg=ctx.createRadialGradient(w*.17,h*.21,0,w*.37,h*.39,h*.85)
 bg.addColorStop(0,'#1b4755');bg.addColorStop(.52,'#0b1c2b');bg.addColorStop(1,'#030912')
 ctx.fillStyle=bg;ctx.fillRect(0,0,w,h)
 for(const [x,y,a] of stars){ctx.fillStyle='rgba(202,239,255,'+a+')';ctx.fillRect(x*w,((y*h-cam*a*4)%h+h)%h,1+a,1+a)}
 ctx.save();ctx.translate(w*.5,h*.58-cam*scale);ctx.scale(scale,scale)
 // Service galleries outside the pressurised corridor.
 for(const side of [-1,1])for(let i=-10;i<=3;i++){
  const y=i*4
  ctx.save();ctx.translate(side*10,y);ctx.scale(side,1)
  ctx.fillStyle='#0c1521';ctx.fillRect(0,0,18,3.98)
  for(let j=0;j<6;j++){
   const x=j*2.83
   ctx.fillStyle=(j+i)%3?'#1a2e3d':'#223747';ctx.fillRect(x+.12,.14,2.64,3.66)
   ctx.fillStyle='#101e2b';ctx.fillRect(x+.34,.37,2.18,2.95)
   for(let k=0;k<6;k++){
    ctx.fillStyle=k===3?'#425665':'#283c4a';ctx.fillRect(x+.54,.53+.44*k,1.76,.27)
   }
   ctx.fillStyle=Math.abs(i+j)%3<progress?'#80dac4':'#9b7342';ctx.fillRect(x+.6,3.51,.7,.084)
  }
  ctx.restore()
 }
 for(const side of [-1,1])for(let i=-19;i<=6;i++){
  const x=side*9.85,y=i*2
  ctx.fillStyle='#132738';ctx.fillRect(x-1,y,2,1.96)
  ctx.fillStyle='#385365';ctx.fillRect(x-.82,y+.13,1.64,.18)
  ctx.fillStyle=progress>Math.abs(i)%3?'#8cfbd7':'#41505d'
  for(let j=0;j<4;j++)ctx.fillRect(x-.68+j*.36,y+.65,.21,.36)
 }
 for(const q of g.gates){
  for(const s of [-1,1]){
   const x=q.x+s*q.gap
   const beam=ctx.createLinearGradient(0,q.y-.5,0,q.y+.7)
   beam.addColorStop(0,'#89a5ac');beam.addColorStop(.24,'#415564');beam.addColorStop(1,'#0c1826')
   ctx.fillStyle=beam;ctx.fillRect(x,q.y-.5,s*9,1.2)
   for(let j=0;j<8;j++){
    ctx.fillStyle='#142332';ctx.fillRect(x+s*j,q.y-.27,s*.88,.56)
    ctx.fillStyle=j%2?'#b37737':'#ffc772';ctx.fillRect(x+s*j,q.y-.35,s*.28,.69)
   }
   circle(x,q.y,.22,'#ffb44d',.13)
  }
  const gas=ctx.createRadialGradient(q.x,q.y+2,0,q.x,q.y+2,q.gap)
  gas.addColorStop(0,'#79cee841');gas.addColorStop(1,'#70c8ff00')
  ctx.fillStyle=gas;ctx.fillRect(q.x-q.gap,q.y-1,q.gap*2,6)
  for(let i=0;i<62;i++){
   const f=(t*.67+i*.618)%1
   ctx.fillStyle='rgba(164,235,255,'+(.35*(1-f))+')'
   ctx.beginPath();ctx.arc(q.x+Math.sign(q.x)*(q.gap-2*q.gap*f),q.y+2.25+Math.sin(i*53+t)*f,.048+f*.23,0,Math.PI*2);ctx.fill()
  }
 }
 for(const b of g.debris){
  if(progress===3){ctx.fillStyle='#ffc87966';ctx.fillRect(b.x,b.y,b.vx*2,.05)}
  place(rocks[Math.floor(-b.y)%3],b,b.r,t*.5+b.y);circle(b.x,b.y,b.r+.12,'#ff866e99')
 }
 const dock=g.dock
 for(const r of [1.65,2.1,2.35])circle(0,dock.y,r,'#82fae7',r===2.1?.2:.05)
 if(!g.attached)circle(0,2,1+.12*Math.sin(t*4),'#ffce79',.08)
 place(pod,g.cargo,.47,g.tug.a)
 if(g.pulse)circle(p.x,p.y,(.55-g.pulse)*9,'#94ecff',.11)
 if(g.hit)circle(p.x,p.y,1.8,'#ff714a')
 for(const a of g.escort?[g.tug,p]:[p]){
  ctx.save();ctx.translate(a.x,a.y);ctx.rotate(a.a)
  for(const side of [-1,1]){
   const y=side*(a===p&&g.escort?.48:.59)
   const length=.32+Math.min(1.4,Math.hypot(a.vx,a.vy)*.34)
   const jet=ctx.createLinearGradient(-1.6,0,-1.6-length,0)
   jet.addColorStop(0,'#b1fdff');jet.addColorStop(1,'#29aaff00')
   ctx.fillStyle=jet;ctx.fillRect(-1.6-length,y-.1,length,.2)
  }
  ctx.restore()
 }
 articulate(tug,.14,grip,g.tug.turn);place(tug,g.tug,1)
 if(g.escort)place(wing,p,.87)
 ctx.restore()
 if(stick){
  const k=w/innerWidth
  circle(stick.x*k,stick.y*k,46*k,'#abf7ff66',2)
  circle((stick.x+stick.dx)*k,(stick.y+stick.dy)*k,13*k,'#abf7ff',3)
 }
 draw([.72,.87,1],2)
 $('status').textContent='◆'.repeat(g.hp)+'   '+Math.hypot(p.vx,p.vy).toFixed(1)+' u/s'
 if(playing){
  $('pulse').textContent=g.cool?g.cool.toFixed(1)+' s':'Pulse'
  $('tip').textContent=paused?'Vol suspendu':g.escort?'Protège Élingue · Pulse contre les débris':!g.attached?'Rejoins le cercle doré à moins de 1,45 u/s':'Module arrimé · Quai au nord à '+Math.round(Math.hypot(p.x,p.y-dock.y))+' u · Freine sous 1,45 u/s'
 }
}
function frame(now){
 if(document.hidden||((paused||!playing)&&now-previous<40)){requestAnimationFrame(frame);return}
 const dt=Math.min(.09,(now-previous)/1000);previous=now
 if(playing&&!paused){
  const command=input(),n=Math.ceil(dt*60)
  for(let i=0;i<n;i++)g.step(dt/n,command)
  grip=Math.min(1,grip+(g.attached?dt*3:0))
  if(g.done){
   const district=districts[stage]
   progress=Math.max(progress,stage+1);stage=(stage+1)%3
   try{progress=Math.max(progress,Math.min(3,Number(localStorage.getItem(key))||0));localStorage.setItem(key,progress)}catch{}
   menu(district+' en ligne')
  }else if(!g.hp)menu('Convoi perdu')
 }
 render();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
