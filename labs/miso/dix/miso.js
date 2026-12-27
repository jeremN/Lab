import {touches,grip} from './pelote.mjs?v=107'
import {model} from './model.js?v=107'
import {kitten,call,choose,tick,depth,clamp,smooth,delta} from './motion.mjs?v=107'

const $=id=>document.getElementById(id)
const cat=model($('cat')),s=kitten()
const ball={vx:0,vy:0,held:false,spin:0,throws:0}
let W,H,scale,orange=false,held=false,mouse=false,last=0,stamp=0,now=0
function coat(){
 cat.coat(orange)
 $('coat').textContent=orange?'Noir':'Roux'
}
try{orange=localStorage.getItem('miso.coat')==='orange'}catch{}
coat()
$('coat').onclick=()=>{
 orange=!orange;coat()
 try{localStorage.setItem('miso.coat',orange?'orange':'black')}catch{}
}
function drop(){
 ball.chasing=false;ball.ready=0
 ball.miss=false;s.batSide=0;ball.vx=ball.vy=0
 if(['catch','hunt','carry'].includes(s.mode))choose(s,'follow')
}
function resize(){
 drop()
 W=innerWidth;H=innerHeight;scale=Math.min(.91,W/570,H/490)
 const width=424*scale
 $('cat').style.width=$('cat').style.height=width+'px'
 cat.resize(width);ball.x=W*.78;ball.y=H*.68
 s.x=s.y=0;choose(s,'sit')
}
resize();addEventListener('resize',resize)
function menu(open){
 for(const tool of document.querySelectorAll('[data-do]'))tool.setAttribute('aria-pressed',tool.dataset.do===s.mode)
 $('tools').hidden=!open;$('menu').setAttribute('aria-expanded',open)
 $('menu').innerHTML=open?'Fermer <b>−</b>':'Jouer <b>＋</b>'
 $('tip').style.opacity=0
}
$('menu').onclick=()=>menu($('tools').hidden)
function aim(x,y){
 const a=clamp(x,scale*69,W-scale*69),b=clamp(y,70+scale*121,H-85)
 return call(s,(a-W/2)/scale,(H*.52-b)/(scale*depth))
}
const floor=$('floor')
floor.onpointerdown=e=>{
 if(e.target!==floor)return
 drop();s.pointX=e.clientX;s.pointY=e.clientY;ball.vx=ball.vy=0
 menu(false);mouse=e.pointerType==='mouse';held=true
 floor.setPointerCapture(e.pointerId)
 if(!aim(e.clientX,e.clientY)&&!s.flight)choose(s,'sit')
}
floor.onpointermove=e=>{
 if(!held&&!(mouse&&e.pointerType==='mouse'&&e.target===floor))return
 if(Math.hypot(e.clientX-s.pointX,e.clientY-s.pointY)<19)return
 s.pointX=e.clientX;s.pointY=e.clientY
 aim(e.clientX,e.clientY)
}
floor.onlostpointercapture=()=>held=false
function hunt(){
 ball.chasing=true;mouse=false;stamp=ball.ready=now+.57
 ball.throws++
 ball.miss=ball.throws%3===0
 ball.next=ball.throws%2?'bat':'carry'
 choose(s,'hunt')
}
function launch(){
 drop();hunt()
 ball.vx=(ball.x<W/2?1:-1)*370;ball.vy=-140
}
$('ball').onpointerdown=e=>{
 drop();mouse=false;menu(false);ball.held=true;ball.moved=false
 $('ball').setPointerCapture(e.pointerId)
}
$('ball').onpointermove=e=>{
 if(!ball.held)return
 ball.moved=true
 ball.vx=clamp((e.clientX-ball.x)*15,-650,650);ball.vy=clamp((e.clientY-ball.y)*15,-650,650)
 ball.x=e.clientX;ball.y=e.clientY
}
$('ball').onlostpointercapture=()=>{
 ball.held=false
 if(!ball.moved)launch()
 else hunt()
}
$('ball').onclick=e=>{if(!e.detail)launch()}
for(const b of document.querySelectorAll('[data-do]'))b.onclick=()=>{
 mouse=false;menu(false)
 const mode=b.dataset.do
 if(mode==='play')launch()
 else{
  drop();ball.vx=ball.vy=0
  choose(s,mode)
 }
}
function update(dt){
 const edge=ball.chasing?Math.max(26,scale*69):26
 const top=ball.chasing?Math.max(105,70+scale*121):105
 if(!ball.held){
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt
  ball.spin+=ball.vx*dt/23
  ball.vx*=Math.exp(-dt*2);ball.vy*=Math.exp(-dt*2)
  if(ball.x<edge||ball.x>W-edge)ball.vx*=-.87
  if(ball.y<top||ball.y>H-93)ball.vy*=-.87
 }
 ball.x=clamp(ball.x,edge,W-edge);ball.y=clamp(ball.y,top,H-93)
 if(s.mode==='hunt')s.huntAngle=Math.atan2((H*.52-ball.y)/depth-s.y*scale,ball.x-W/2-s.x*scale)
 if(ball.chasing&&!ball.held&&now>stamp&&!s.flight){
  stamp=now+.16
  const dx=ball.x+ball.vx*.12,dy=ball.y+ball.vy*.12
  const side=dx<W/2?1:-1
  if(aim(dx+(ball.miss?side*98*scale:0),dy)){
   const j=s.flight
   j.arc=Math.min(36,j.range*.21)*(j.dy>0?-side:side)
   if(ball.miss){
    stamp=ball.ready=now+j.duration+.42
    ball.miss=false
   }
  }else{
   ball.miss=false
   // A stationary ball beside the hind feet needs a turn, not a jump.
   const angle=Math.atan2((H*.52-ball.y)/depth-s.y*scale,ball.x-W/2-s.x*scale)
   choose(s,'follow');s.yaw+=clamp(Math.atan2(Math.sin(angle-s.yaw),Math.cos(angle-s.yaw)),-.7,.7)
  }
 }
 tick(s,dt,W/(2*scale)-125)
 if(ball.chasing&&!ball.held&&now>=ball.ready&&s.height<6){
  const bx=(ball.x-W/2)/scale,by=(H*.52-ball.y)/(scale*depth)
  if(touches(s,bx,by,20/scale)){
   ball.chasing=false;ball.vx=ball.vy=0
   ball.fromX=ball.x;ball.fromY=ball.y
   choose(s,'catch')
   s.batSide=ball.next==='bat'?(s.x>0?1:-1):0
  }
 }
 if(s.mode==='catch'){
  ball.spin+=delta((s.x>0?1.31:.33)-ball.spin)*(1-Math.exp(-dt*6))
  const [dx,dy]=grip(s,scale),k=smooth(s.age/.36)
  ball.x=ball.fromX+(W/2+s.x*scale+dx-ball.fromX)*k
  ball.y=ball.fromY+(H*.52-s.y*depth*scale+dy-ball.fromY)*k
  if(s.batSide&&s.age>=1.48){
   ball.vx=-s.batSide*324*scale
   ball.vy=ball.y>H*.65?-95:72
   s.batSide=0;ball.next='carry';ball.chasing=true
   stamp=ball.ready=now+.47
   choose(s,'follow')
  }else if(ball.next==='carry'&&s.age>=1.3){
   ball.fromX=ball.x;ball.fromY=ball.y
   choose(s,'carry')
   s.face=s.x>0?-1:1
   s.carrySlope=ball.y>H-155?.32:-.56
  }
 }else if(s.mode==='carry'&&s.age>=1.85){
  ball.fromX=ball.x;ball.fromY=ball.y;ball.next='rest'
  choose(s,'catch')
 }

}
function frame(ms){
 const dt=clamp((ms-last)/1000,0,.07)
 last=ms;now+=dt
 const steps=Math.ceil(dt*100)
 for(let i=0;i<steps;i++)update(dt/steps)
 const x=W/2+s.x*scale,y=H*.52-s.y*depth*scale
 $('cat').style.transform='translate3d('+(x-212*scale)+'px,'+(y-290*scale)+'px,0)'
 const shadow=$('shadow')
 shadow.style.transform='translate('+(x-65)+'px,'+(y-18)+'px) scale('+scale*(1+s.height/100)+')'
 shadow.style.opacity=1-.65*s.height/50
 cat.draw(s)
 const carrying=s.mode==='carry'
 if(carrying){
  const k=smooth(s.age/.34)
  ball.x=ball.fromX+(x+cat.mouth.x*212*scale-ball.fromX)*k
  ball.y=ball.fromY+(y-(78+cat.mouth.y*212)*scale-ball.fromY)*k
 }
 $('ball').style.zIndex=carrying?'1':''
 $('ball').style.transform='translate('+(ball.x-25)+'px,'+(ball.y-25)+'px) rotate('+ball.spin+'rad) scale('+(carrying?1-.19*smooth(s.age/.34)*smooth((1.85-s.age)/.24):1)+')'
 if(s.trail){
  const k=smooth((s.clock-s.trail.time)/.36)
  $('trail').style.transform='translate('+(W/2+s.trail.x*scale-19)+'px,'+(H*.52-s.trail.y*scale*depth-8)+'px) scale('+(k+.6)+')'
  $('trail').style.opacity=1-k
 }
 const state=carrying?'carry':s.mode==='hunt'?'hunt':s.mode==='catch'?'caught':ball.chasing?'chase':'free'
 if($('ball').dataset.state!==state){
  $('ball').dataset.state=state
  $('ball').setAttribute('aria-label',state==='caught'?'Pelote attrapée · Relancer':'Lancer la pelote')
 }
 if(now>6)$('tip').style.opacity=0
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
