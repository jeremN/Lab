import {habits,purr} from './humeur.js'
import {touches,grip} from './pelote.mjs?v=130'
import {model} from './model.js?v=130'
import {kitten,call,choose,tick,depth,clamp,smooth,delta} from './motion.mjs?v=130'

const $=id=>document.getElementById(id)
const cat=model($('cat')),s=kitten()
const ball={vx:0,vy:0,held:false,spin:0,throws:0}
let W,H,scale,orange=false,held=false,mouse=false,last=0,stamp=0,now=0
let profile,petting=false,duo=false,friend,sound=false,quiet=0,returnTo=null,search=0
const guest=kitten(),voice=purr()
let partnerTurn=false,peek=0,peekUntil=0
let gazeUntil=0,gazeX=0,gazeY=0
addEventListener('pointermove',e=>{
 gazeUntil=now+1.4;gazeX=e.clientX;gazeY=e.clientY
},{passive:true})
function observe(q){
 q.watch=now<gazeUntil?Math.atan2((H*.52-gazeY)/(depth*scale)-q.y,(gazeX-W/2)/scale-q.x):null
}
function hide(){
 const rect=$('menu').getBoundingClientRect()
 peek=1
 if(!call(s,(rect.left+rect.width/2-W/2)/scale,(H*.52-rect.bottom-26*scale)/(scale*depth)))choose(s,'lie')
}
function playPeek(){
 if(peek===1&&!s.flight){
  choose(s,'lie');peek=2;peekUntil=now+1.25
 }else if(peek===2&&now>=peekUntil){
  peek=3;s.huntAngle=Math.PI/2;choose(s,'hunt');peekUntil=now+.52
 }else if(peek===3){
  s.huntAngle=Math.PI/2
  if(now>=peekUntil){peek=0;aim(now<gazeUntil?gazeX:W*.52,now<gazeUntil?gazeY:H*.47)}
 }
}
function nudge(dt){
 if(s.flight||guest.flight||s.height>2||guest.height>2||s.roll||guest.roll)return
 const dx=guest.x-s.x,dy=guest.y-s.y,d=Math.hypot(dx,dy)
 if(d>=98)return
 const push=(98-d)*(1-Math.exp(-dt*8))
 const x=d?dx/d:1,y=d?dy/d:0
 const k=held||s.mode==='carry'?0:.35
 s.x-=push*k*x;s.y-=push*k*y
 guest.x+=push*(1-k)*x;guest.y+=push*(1-k)*y
 guest.x=clamp(guest.x,100-W/(2*scale),W/(2*scale)-100)
 guest.y=clamp(guest.y,(110-H*.48)/(scale*depth),(H*.52-140)/(scale*depth))
 if(!ball.chasing&&s.mode==='sit'&&guest.mode==='sit'){
  s.watch=Math.atan2(dy,dx);guest.watch=Math.atan2(-dy,-dx)
 }
}
function coat(){
 profile=habits(orange);s.trust=profile.trust
 friend?.coat(!orange)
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
 peek=0
 petting=false;quiet=now;returnTo=null;search=0
 ball.chasing=false;ball.ready=0
 ball.miss=false;s.batSide=0;ball.vx=ball.vy=0
 if(['catch','hunt','carry'].includes(s.mode))choose(s,'follow')
}
function resize(){
 drop()
 W=innerWidth;H=innerHeight;scale=Math.min(.91,W/570,H/490)
 const width=424*scale
 $('cat').style.width=$('cat').style.height=width+'px'
 if(friend)sizeGuest()
 cat.resize(width);ball.x=W*.78;ball.y=H*.68
 s.x=s.y=0;choose(s,'sit')
}
resize();addEventListener('resize',resize)
function sizeGuest(){
 const width=424*scale
 $('friend').style.width=$('friend').style.height=width+'px'
 friend.resize(Math.min(265,width))
 guest.x=-W*.22/scale;guest.y=H*.145/(scale*depth)
 choose(guest,'sit')
}
$('duo').onclick=()=>{
 duo=!duo
 if(duo){
  friend??=model($('friend'));friend.coat(!orange);sizeGuest()
 }
 $('friend').hidden=!duo
 if(!duo)$('cat').style.zIndex=''
 $('duo').setAttribute('aria-pressed',duo)
 menu(false)
}
$('sound').onclick=()=>{
 sound=!sound
 $('sound').setAttribute('aria-pressed',sound)
 if(!sound)voice.stop()
}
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
function stroke(e,actor=s){
 const s=actor
 const dx=(e.clientX-W/2)/scale-s.x,dy=(e.clientY-H*.52)/scale+s.y*depth
 const headX=s.pose[4]*Math.cos(s.yaw),headY=-s.pose[5]*.91-s.pose[4]*depth*Math.sin(s.yaw)
 const head=Math.hypot(dx-headX,dy-headY)<44
 if(!head&&Math.hypot(dx,dy+47)>57)return false
 s.pet=1;s.lean=clamp((dx-(head?headX:0))/24,-1,1);s.spot=head?1:-1
 if(sound)voice.stroke()
 return true
}
floor.onpointerdown=e=>{
 if(e.target!==floor)return
 drop();s.pointX=e.clientX;s.pointY=e.clientY;ball.vx=ball.vy=0
 menu(false);mouse=e.pointerType==='mouse';held=true
 floor.setPointerCapture(e.pointerId)
 if(duo&&!guest.flight&&stroke(e,guest)){
  mouse=false;petting=guest
  choose(guest,'sit');return
 }
 if(!s.flight&&stroke(e)){
  mouse=false;petting=s;profile.learn('pet');s.trust=profile.trust
  if(s.mode==='sleep'||s.mode==='nap')choose(s,'stretch');else if(s.mode!=='sit')choose(s,'sit')
  return
 }
 if(s.mode==='sleep'||s.mode==='nap'){choose(s,'stretch');return}
 if(!aim(e.clientX,e.clientY)&&!s.flight)choose(s,'sit')
}
floor.onpointermove=e=>{
 if(petting){stroke(e,petting);quiet=now;return}
 if(!held&&!(mouse&&e.pointerType==='mouse'&&e.target===floor))return
 if(Math.hypot(e.clientX-s.pointX,e.clientY-s.pointY)<19)return
 s.pointX=e.clientX;s.pointY=e.clientY
 aim(e.clientX,e.clientY)
}
floor.onlostpointercapture=()=>{held=petting=false;quiet=now}
function hunt(){
 partnerTurn=duo&&ball.throws%2===0
 if(duo)choose(guest,'follow')
 ball.chasing=true;mouse=false;stamp=ball.ready=now+.57
 if(partnerTurn){
  // Let the guest land before the first cat starts its approach.
  stamp=ball.ready=now+1.05
 }
 ball.throws++
 ball.miss=ball.throws%3===0
 ball.dribbles=ball.throws%5===0?2:1
 ball.next=ball.throws%2?'bat':'carry'
 choose(s,'hunt')
}
function launch(fetch=false){
 drop();profile.learn('play')
 if(fetch)returnTo={x:clamp(ball.x,112*scale,W-112*scale),y:clamp(ball.y,155,H-100)}
 hunt()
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
 if(mode==='play'||mode==='fetch')launch(mode==='fetch')
 else{
  drop();ball.vx=ball.vy=0
  if(mode==='peek'){hide();return}
  choose(s,mode==='sleep'?'nap':mode)
 }
}
function update(dt){
 observe(s)
 if(peek)playPeek()
 if(s.mode==='sleep'&&s.age>18&&!held){choose(s,'stretch');quiet=now}
 if(duo){observe(guest);nudge(dt)}
 if(duo){
  if(guest.mode==='catch'&&guest.age>.38){
   choose(guest,'follow')
   call(guest,guest.x>0?W*.22/scale:-W*.22/scale,H*.15/(scale*depth))
  }
  if(guest.mode==='follow'&&!guest.flight&&guest.age>.5)choose(guest,'sit')
  if(guest.mode==='sit'&&guest.age>6)choose(guest,s.mode==='sleep'?'sleep':'wash')
  if(guest.mode==='sleep'&&s.mode!=='sleep')choose(guest,'sit')
  guest.face=ball.x>W/2+guest.x*scale?1:-1
  tick(guest,dt,W/(2*scale)-125)
  if(guest.mode==='sit')guest.head+=clamp((ball.x-W/2-guest.x*scale)/W,-.4,.4)*dt*6
 }
 if(!held&&!ball.held&&!ball.chasing&&!petting&&$('tools').hidden){
  if(s.mode==='sleep'&&duo&&guest.mode==='sleep'&&guest.age>12)choose(guest,'stretch')
  if(s.mode==='sit'&&now-quiet>profile.wait&&s.age>4){
   quiet=now
   if(search++%2===0)choose(s,'wash')
   else{ball.vx=ball.x>W/2?-92:92;hunt()}
  }
  if(s.mode==='catch'&&ball.next==='rest'&&s.age>profile.wait){
   drop();choose(s,'stretch')
  }
 }
 if(s.mode==='hunt'&&duo&&s.age<dt*1.1&&!guest.flight){
  const tx=clamp((ball.x+ball.vx*.26-W/2)/scale,-W*.34/scale,W*.34/scale)
  const ty=partnerTurn?(H*.52-ball.y-ball.vy*.26)/(scale*depth):H*.13/(scale*depth)
  call(guest,tx,ty)
 }

 const edge=ball.chasing?Math.max(26,scale*69):26
 const top=ball.chasing?Math.max(105,70+scale*121):105
 if(!ball.held){
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt
  ball.spin+=Math.sign(ball.vx||1)*Math.hypot(ball.vx,ball.vy)*dt/23
  if(ball.chasing&&duo&&partnerTurn&&s.mode==='hunt'&&guest.height<5){
   const bx=(ball.x-W/2)/scale,by=(H*.52-ball.y)/(scale*depth)
   if(guest.mode!=='catch'&&touches(guest,bx,by,20/scale)){
    const dx=s.x-guest.x,dy=(guest.y-s.y)*depth
    const speed=360/Math.max(1,Math.hypot(dx,dy))
    ball.vy=dy*speed;ball.vx=dx*speed
    partnerTurn=false;choose(guest,'catch');guest.batSide=dx<0?1:-1
   }
  }
  ball.vx*=Math.exp(-dt*2);ball.vy*=Math.exp(-dt*2)
  if(ball.x<edge||ball.x>W-edge)ball.vx*=-.87
  if(ball.y<top||ball.y>H-93)ball.vy*=-.87
 }
 ball.x=clamp(ball.x,edge,W-edge);ball.y=clamp(ball.y,top,H-93)
 if(peek!==3&&s.mode==='hunt')s.huntAngle=Math.atan2((H*.52-ball.y)/depth-s.y*scale,ball.x-W/2-s.x*scale)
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
   choose(s,'hunt');s.huntAngle=angle
  }
 }
 if(s.mode==='carry'&&s.destination&&s.trip===12){
  const dx=s.destination.x-s.x,dy=s.destination.y-s.y
  s.face=dx<0?-1:1;s.carrySlope=dy/Math.max(1,Math.abs(dx))
  if(Math.hypot(dx,dy)<17)s.trip=s.age+.43
 }
 tick(s,dt,W/(2*scale)-(s.mode==='carry'&&s.destination?55:125))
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
   s.batSide=0;ball.next=--ball.dribbles>0?'bat':'carry';ball.chasing=true
   stamp=ball.ready=now+.47
   choose(s,'follow')
  }else if(ball.next==='carry'&&s.age>=1.3){
   ball.fromX=ball.x;ball.fromY=ball.y
   choose(s,'carry')
   s.face=s.x>0?-1:1
   s.carrySlope=ball.y>H-155?.32:-.56
   if(returnTo){
    const dx=(returnTo.x-W/2)/scale-s.x,dy=(H*.52-returnTo.y)/(scale*depth)-s.y
    s.face=dx<0?-1:1;s.carrySlope=dy/Math.max(1,Math.abs(dx))
    // Walk to the drop point with room for the front paws.
    const facing=dx<0?-1:1
    s.destination={x:s.x+dx-27*facing,y:s.y+dy+77}
    s.trip=12
   }else{s.destination=null;s.trip=1.85}
  }
 }else if(s.mode==='carry'&&s.age>=s.trip){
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
 if(duo){
  const node=$('friend')
  node.style.transform='translate3d('+(W/2+(guest.x-212)*scale)+'px,'+(H*.52-(guest.y*depth+290)*scale)+'px,0)'
  $('cat').style.zIndex=guest.y<s.y?'0':'1'
  node.style.zIndex=guest.y<s.y?'1':'0'
  friend.draw(guest)
 }
 cat.draw(s)
 const carrying=s.mode==='carry'
 if(carrying){
  const k=smooth(s.age/.34)
  ball.x=ball.fromX+(x+cat.mouth.x*212*scale-ball.fromX)*k
  ball.y=ball.fromY+(y-(78+cat.mouth.y*212)*scale-ball.fromY)*k
 }
 $('ball').style.zIndex=carrying?'2':''
 $('ball').style.transform='translate('+(ball.x-25)+'px,'+(ball.y-25)+'px) rotate('+ball.spin+'rad) scale('+(carrying?1-.19*smooth(s.age/.34)*smooth((s.trip-s.age)/.24):1)+')'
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
