import {model} from './model.js?v=102'
import {kitten,call,choose,tick,depth,clamp,smooth} from './motion.mjs?v=102'

const $=id=>document.getElementById(id)
const cat=model($('cat')),s=kitten()
const ball={vx:0,vy:0,held:false,spin:0}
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
function resize(){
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
 s.pointX=e.clientX;s.pointY=e.clientY;ball.vx=ball.vy=0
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
function launch(){
 ball.vx=(ball.x<W/2?1:-1)*370;ball.vy=-140
}
$('ball').onpointerdown=e=>{
 mouse=false;menu(false);ball.held=true;ball.moved=false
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
}
$('ball').onclick=e=>{if(!e.detail)launch()}
for(const b of document.querySelectorAll('[data-do]'))b.onclick=()=>{
 mouse=false;menu(false)
 const mode=b.dataset.do
 if(mode==='play')launch()
 else{
  ball.vx=ball.vy=0
  choose(s,mode)
 }
}
function update(dt){
 if(!ball.held){
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt
  ball.spin+=ball.vx*dt/23
  ball.vx*=Math.exp(-dt*2);ball.vy*=Math.exp(-dt*2)
  if(ball.x<26||ball.x>W-26)ball.vx*=-.87
  if(ball.y<105||ball.y>H-93)ball.vy*=-.87
 }
 ball.x=clamp(ball.x,26,W-26);ball.y=clamp(ball.y,105,H-93)
 if((ball.held||Math.hypot(ball.vx,ball.vy)>9)&&now>stamp){
  stamp=now+.21;aim(ball.x,ball.y)
 }
 tick(s,dt,W/(2*scale)-125)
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
 $('ball').style.transform='translate('+(ball.x-25)+'px,'+(ball.y-25)+'px) rotate('+ball.spin+'rad)'
 if(s.trail){
  const k=smooth((s.clock-s.trail.time)/.36)
  $('trail').style.transform='translate('+(W/2+s.trail.x*scale-19)+'px,'+(H*.52-s.trail.y*scale*depth-8)+'px) scale('+(k+.6)+')'
  $('trail').style.opacity=1-k
 }
 if(now>6)$('tip').style.opacity=0
 cat.draw(s)
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
