import {roundScale} from './ordnance.js'
import {weapons} from './arsenal.js'
import {prepareCapital} from './capital.js'
import {battle,maps,readMap,distance,sectors,obstruction} from './tactics.js'
import {cosmos,halo,jets,line} from './cosmos.js'
import {theatre} from './ark.js'
import {graphicsProfile} from './graphics.js'
const $=id=>document.getElementById(id),canvas=$('hud'),c=canvas.getContext('2d')
const {sin,cos,hypot,min,max,PI,round,exp}=Math
const small=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
let quality='auto'
try{quality=localStorage.getItem('sillage-graphics')||quality}catch{}
const reduced=small&&quality!=='film'
if(!reduced&&['high','film'].includes(quality)){
 // Keep the tactical briefing responsive when the optional mesh is slow.
 await Promise.race([prepareCapital('dread',quality),new Promise(resolve=>setTimeout(resolve,1500))])
}
const profile=graphicsProfile(quality,small)
let renderer,after=0,accumulator=0
try{renderer=theatre($('models'),reduced||quality==='eco',quality)}catch(e){console.warn(e)}
let focusZ=0,tilt=.48
let tracked=null,free=false,scale=1,panX=50,panY=30
let mode=location.hash==='#arsenal'?'arsenal':location.hash==='#orbite'?'orbite':location.hash==='#exode'?'exode':'rempart',g,v,state,clock=0,draft,custom=null,stick,last=0,audio,sound=false
const controls={},keys=new Set()
let waypoint=null,impulse=null
function beep(type){
 if(!audio||!sound||audio.state!=='running')return
 const deep=type==='break'||type==='pulse',duration=deep?.85:.11,t=audio.currentTime
 const osc=audio.createOscillator(),gain=audio.createGain()
 osc.type=deep?'triangle':'sawtooth'
 osc.frequency.setValueAtTime(deep?130:type==='beam'?740:240,t)
 osc.frequency.exponentialRampToValueAtTime(deep?24:48,t+duration)
 gain.gain.setValueAtTime(deep?.25:.035,t);gain.gain.exponentialRampToValueAtTime(.0001,t+duration)
 osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(t+duration)
}
$('sound').onclick=()=>{
 sound=!sound
 if(sound){audio??=new AudioContext();audio.resume()}else audio?.suspend()
 $('sound').textContent=sound?'Son on':'Son off'
}
function clear(){
 stick=null;waypoint=null;impulse=null;keys.clear()
 for(const key in controls)delete controls[key]
}
function layout(){
 const d=quality==='film'?min(max(1.35,devicePixelRatio),3.5,Math.sqrt(3200000/innerWidth/innerHeight)):
  min(devicePixelRatio*1.35*profile.value,Math.sqrt((small?1400000:2600000)/innerWidth/innerHeight)*profile.value)
 const w=round(innerWidth*d),h=round(innerHeight*d)
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const portrait=h>w*1.05,preview=state==='brief'&&g.ark
 // Fit the tactical map between both touch control groups.
 const fleetView=portrait&&g.wing&&state==='play'&&innerWidth<=700
 const upper=fleetView?$('fleet').getBoundingClientRect().bottom+4:0
 const lower=fleetView?$('commands').getBoundingClientRect().top-4:innerHeight
 const usable=fleetView?max(innerHeight*.4,lower-upper)*d:h-190*d
 const k=scale*(preview?(portrait?h/59:min(w/37,h/31)):portrait?min(w/61,usable/100):min(w/100,(h-min(h*.28,145*d))/60))
 const cinema=!!(g.demo&&renderer&&$('cameraMode').value==='cinema')
 const cx=preview?g.ark.x:panX,cy=preview?g.ark.y:panY,mx=w*.5,my=cinema?h/2:fleetView?(upper+lower)*.5*d:preview?h*(portrait?.345:.445):h*.5-(h>500*d?14*d:0)
 function flat({x,y}){
  return portrait?[mx-(y-cy)*k,my+(x-cx)*k]:[mx+(x-cx)*k,my+(y-cy)*k]
 }
 // Same camera basis as the WebGL perspective pass. Keep flares,
 // beams and the background illumination registered with the 3D scene.
 const focal=max(w,h)*1.06,range=focal/k,C=cos(tilt),S=sin(tilt)
 function project(o){
  const [x,y]=flat(o)
  if(!cinema)return [x,y-(o.z||0)*k*.42,1]
  const up=(my-y)/k,lift=(o.z||0)-focusZ
  const depth=range+up*S-lift*C
  const ratio=range/max(.1,depth)
  return [mx+(x-mx)*ratio,my-(C*up+S*lift)*k*ratio,depth>.1?ratio:0]
 }
 function world(e){
  const u=(e.clientX*w/innerWidth-mx)/k,b=(e.clientY*h/innerHeight-my)/k
  return portrait?{x:cx+b,y:cy-u}:{x:cx+u,y:cy+b}
 }
 v={w,h,d,k,portrait,project,flat,world,preview,cinema,tilt,focusZ,focal,range}
 $('sky').style.transform=cinema?'translate('+((50-panX)*.12)+'%, '+((panY-30)*.15)+'%) scale(1.18)':''

 const backdrop=g.ark?'quasar':'dust'
 if($('sky').width!==w||$('sky').height!==h||$('sky').dataset.mode!==backdrop){
  $('sky').width=w;$('sky').height=h;$('sky').dataset.mode=backdrop;cosmos($('sky'),!!g.ark)
 }
}
function change(next){
 state=next;clear()
 $('range').hidden=!g.demo
 $('pause').textContent='Pause'
 if(g.demo){
  $('commands').hidden=$('tools').hidden=$('brief').hidden=$('fleet').hidden=true
  $('status').hidden=$('pause').hidden=false
  $('name').textContent='ARSENAL'
  $('pause').textContent=next==='pause'?'Reprendre':'Pause'
  layout()
  return
 }
 const playing=state==='play',editing=state==='edit'
 $('commands').hidden=!playing;$('tools').hidden=!editing;$('brief').hidden=editing||playing
 $('status').hidden=!playing;$('pause').hidden=!playing
 $('name').textContent=editing?'ÉDITEUR':playing?(g.ark?'L’EXODE':'LE DERNIER REMPART'):'TACTIQUE · 15.7'
 $('tag').textContent=next==='pause'?'EN PAUSE':next==='end'?'RAPPORT · '+round(g.time)+' S':g.ark?'02   /   ESCORTE · ARCHE NÉRÉIDE':'01   /   DUEL ASYMÉTRIQUE · 1 CONTRE 2'
 $('title').textContent=next==='end'?g.result:g.ark?'L’Exode':'Le dernier rempart'
 $('desc').textContent=(g.ark?'Protège l’arche jusqu’au saut. À moins de 19 unités, les boucliers prioritaires la couvrent et les réparations restaurent ses modules. Présente la proue au rayonnement.':'Deux frégates encerclent ton vaisseau endommagé. Garde ta proue blindée face aux tirs et utilise les rochers comme abris.')+' Touche le vide pour déplacer ton vaisseau, une cible pour la verrouiller. Glisse pour accélérer ou maintiens Poussée pour avancer vers la proue. Priorité Armes remplace les torpilles par une lance bloquée par les rochers.'
 $('start').textContent=next==='pause'?'Reprendre':next==='end'?'Rejouer':'Engager'
 $('switch').textContent=g.ark?'Le rempart':'L’Exode'
 $('commandLabel').hidden=next!=='brief'&&next!=='end'
 $('crew').hidden=next!=='pause'
 if(next==='pause'){
  $('duty').selectedIndex=g.duty
  $('duty').disabled=!g.crew
  $('desc').textContent='Il reste '+g.crew+' équipe(s). Réserve une équipe aux tourelles et torpilles ou à la défense et au refroidissement. Libère-la en choisissant Réparations.'
 }
 $('restart').hidden=next!=='pause'
 $('edit').textContent='Éditeur'
 $('fleet').hidden=!(playing&&g.wing)
 $('help').hidden=!!g.wing
 $('orbit12').textContent=g.wing?'Rempart':'Orbite'
 if(g.wing){
  $('name').textContent='GUERRE ORBITALE'
  if(next==='brief'){
   $('tag').textContent='03   /   DÉFENSE DE STATION'
   $('title').textContent='Les veilleurs de Nacre'
   $('desc').textContent='Défends la station contre trois vagues. Opérations analyse les ennemis ou livre trois salves. Priorité Armes active la lance. Halo recharge les boucliers dans son cercle turquoise. Concentre le feu sur la ruche avant sa régénération. Touche les alliés pour les sélectionner, puis une destination, une épave ou une cible. Approche une frégate à moins de 35 % de coque pour la capturer. Glisse pour piloter. En caméra libre, touche une coque pour la suivre.'
  }
 }
 $('start').disabled=false
 layout()
}
function setup(next='brief'){
 focusZ=0;tilt=.48;tracked=null;free=false;scale=1;panX=50;panY=30
 $('free12').textContent='Caméra libre'
 const data=mode==='rempart'&&custom||maps[mode]
 const kind=$('command').value
 if(kind!=='dread'&&mode!=='arsenal')prepareCapital(kind,quality)
 g=battle(mode,data,kind)
 if(g.demo){
  next='play'
  $('weapon').value='auto'
  $('rate').value='1'
  $('cameraMode').value=matchMedia('(prefers-reduced-motion: reduce)').matches?'wide':'cinema'
  $('manualView').hidden=true
  shot=null;hold=0
 }
 if(g.wing&&!reduced)for(const kind of ['halo','hangarship','hive'])prepareCapital(kind,quality)
 $('power').selectedIndex=0;clock=after=accumulator=0
 change(next)
}
try{custom=readMap(LabSession.read('sillage-map11',readMap))}catch{}
const requested=new URLSearchParams(location.search).get('coque')
try{
 const choice=requested||localStorage.getItem('sillage-command')
 if(['vesper','palan'].includes(choice))$('command').value=choice
}catch{}
$('command').onchange=()=>{
 try{localStorage.setItem('sillage-command',$('command').value)}catch{}
 setup()
}
$('start').onclick=()=>{
 if(state==='end')setup('play')
 else change('play')
}
$('pause').onclick=()=>change(state==='pause'?'play':'pause')
addEventListener('hashchange',()=>{
 if(location.hash==='#arsenal'||g.demo){
  mode=['arsenal','exode','orbite'].includes(location.hash.slice(1))?location.hash.slice(1):'rempart'
  setup()
 }
})
$('switch').onclick=()=>{mode=g.ark?'rempart':'exode';history.replaceState(null,'','#'+mode);setup()}
$('orbit12').onclick=()=>{mode=g.wing?'rempart':'orbite';history.replaceState(null,'','#'+mode);setup()}
$('multi').onclick=()=>g.wing.all()
$('form').onclick=()=>g.wing.form()
$('launch12').onclick=()=>g.wing.launch()
$('support15').onchange=e=>{
 const order=e.target.value
 if(order==='scan')g.wing.scan()
 if(order==='supply')g.wing.supply()
 e.target.selectedIndex=0
}
$('build12').onchange=e=>{if(e.target.value)g.wing.build(e.target.value);e.target.selectedIndex=0}
$('free12').onclick=()=>{
 free=!free
 if(!free){tracked=null;scale=1;panX=50;panY=30;layout()}
 $('free12').textContent=free?'Pilotage':'Caméra libre'
}
function zoom12(f){if(!free)$('free12').click();scale=max(1,min(5,scale*f));layout()}
$('plus12').onclick=()=>zoom12(1.4)
$('minus12').onclick=()=>zoom12(1/1.4)
$('power').onchange=e=>g.power=e.target.selectedIndex
$('duty').onchange=e=>g.duty=e.target.selectedIndex
$('repair').onclick=()=>g.patch()
$('help').onclick=()=>controls.reserve=true
$('fire').onclick=()=>controls.salvo=true
$('auto').onclick=()=>g.p.manual=false
for(const [id,key] of [['left','left'],['right','right'],['stop','brake'],['thrust','forward']]){
 const el=$(id)
 el.onpointerdown=e=>{
  el.setPointerCapture(e.pointerId);controls[key]=true
  if(key==='forward'||key==='brake'){waypoint=null;impulse=null}
  if(key==='forward')impulse={forward:true,left:.25}
 }
 el.onlostpointercapture=()=>controls[key]=false
}
function editMap(map){
 draft=structuredClone(map);g=battle('rempart',draft);$('hint').textContent='Touche le terrain pour placer ou déplacer · 18 rochers max.'
}
$('restart').onclick=()=>setup('play')
$('edit').onclick=()=>{
 editMap(custom||maps.rempart);change('edit')
}
$('reset').onclick=()=>editMap(maps.rempart)
$('cancel').onclick=()=>setup()
$('save').onclick=()=>{
 try{LabSession.write('sillage-map11',JSON.stringify(draft))}
 catch{$('hint').textContent='Stockage local indisponible';return}
 custom=draft;mode='rempart';history.replaceState(null,'','#rempart');setup()
}
function place(at){
 const m=structuredClone(draft),k=$('brush').selectedIndex,x=round(at.x),y=round(at.y)
 if(k===0)m.rocks.push([x,y,3])
 else if(k===1)m.rocks=m.rocks.filter(([u,b,r])=>hypot(u-x,b-y)>r+2)
 else m.ships[k-2]=[x,y]
 if(readMap(m))editMap(m)
 else $('hint').textContent='Emplacement hors zone, occupé ou limite atteinte.'
}
canvas.onpointerdown=e=>{
 if(state==='edit')return place(v.world(e))
 if((state!=='play'&&!(g.demo&&free))||stick||g.demo&&!free)return
 canvas.setPointerCapture(e.pointerId)
 stick={held:0,cx:panX,cy:panY,id:e.pointerId,x:e.clientX,y:e.clientY,u:0,b:0}
}
canvas.onpointermove=e=>{
 if(stick?.id!==e.pointerId)return
 stick.u=e.clientX-stick.x;stick.b=e.clientY-stick.y
 if(free&&(g.wing||g.demo)){
  if(hypot(stick.u,stick.b)>6)tracked=null
  panX=min(100,max(0,stick.cx-(v.portrait?stick.b:stick.u)*v.d/v.k))
  panY=min(60,max(0,stick.cy-(v.portrait?-stick.u:stick.b)*v.d/v.k))
  layout()
 }
}
canvas.onpointerup=e=>{
 if(stick?.id!==e.pointerId)return
 stick.u=e.clientX-stick.x;stick.b=e.clientY-stick.y
 if(hypot(stick.u,stick.b)<7){
  const a=v.world(e)
  if(g.wing||g.demo){
   if(free){
    tracked=g.ships.find(q=>q.hp&&distance(q,a)<q.r+2)
    if(tracked)scale=max(2.4,scale)
    stick=null;return
   }
   const ally=g.ships.find(q=>q.hp&&q.id<0&&q!==g.wing.base&&!q.fighter&&distance(q,a)<q.r+1.5)
   if(ally){g.wing.group(ally);stick=null;return}
   g.wing.command(a)
  }
  g.focus=[...g.ships.filter(o=>o.id>0),...g.rocks].find(q=>q.hp&&distance(q,a)<max(q.r+2,18*v.d/v.k))
  if(!g.wing&&!g.focus){
   waypoint={x:min(96,max(4,a.x)),y:min(56,max(4,a.y))}
   impulse=null
  }
 }else if(!free){
  // A short swipe can start and end between two rendered frames.
  waypoint=null
  impulse={u:stick.u,b:stick.b,left:max(0,.25-stick.held)}
 }
 stick=null
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(stick?.id===e.pointerId)stick=null}
addEventListener('keydown',e=>{
 if(g.demo&&e.code==='Space'&&e.target===document.body&&!e.repeat)return $('pause').click()
 if(e.code==='Escape'&&!e.repeat&&['play','pause'].includes(state))return change(state==='pause'?'play':'pause')
 if(g.demo||state!=='play'||e.target.tagName==='SELECT')return
 if(e.code==='Space'){e.preventDefault();controls.salvo=true}
 if(e.code==='KeyR'&&!e.repeat)g.patch()
 keys.add(e.code)
})
addEventListener('keyup',e=>keys.delete(e.code))
addEventListener('blur',()=>{if(state==='play')change('pause')})
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){audio?.suspend();if(state==='play')change('pause')}
 else if(sound)audio?.resume()
})
addEventListener('pagehide',()=>audio?.suspend())
addEventListener('resize',layout)
function advance(dt){
 const dragging=!free&&stick&&hypot(stick.u,stick.b)>=7
 let u=50*(keys.has('ArrowRight')-keys.has('ArrowLeft')),b=50*(keys.has('ArrowDown')-keys.has('ArrowUp'))
 if(dragging||u||b||controls.brake){waypoint=null;impulse=null}
 if(dragging){u+=stick.u;b+=stick.b}
 else if(impulse?.left>0&&!impulse.forward){u=impulse.u;b=impulse.b}
 const n=max(48,hypot(u,b))
 controls.x=(v.portrait?b:u)/n;controls.y=(v.portrait?-u:b)/n
 const p=g.p
 if(controls.forward||impulse?.forward&&impulse.left>0){
  controls.x=cos(p.a);controls.y=sin(p.a)
 }else if(waypoint){
  const dx=waypoint.x-p.x,dy=waypoint.y-p.y,d=hypot(dx,dy)
  const speed=min(12,Math.sqrt(12*d),2*d)
  const ax=dx*speed/max(.01,d)-p.vx,ay=dy*speed/max(.01,d)-p.vy
  const gain=max(2,hypot(ax,ay))
  controls.x=ax/gain;controls.y=ay/gain
  if(d<.3&&hypot(p.vx,p.vy)<.35){waypoint=null;p.vx=p.vy=0;controls.x=controls.y=0}
 }
 controls.swarm=$('payload').selectedIndex===1
 controls.turn=Number(!!controls.right)-Number(!!controls.left)
 accumulator+=dt
 if(accumulator<1/60)return
 while(accumulator>=1/60){
  controls.prime=g.power===1&&controls.salvo
  if(controls.prime)controls.salvo=false
  g.step(1/60,controls);accumulator-=1/60
  if(dragging)stick.held+=1/60
  if(impulse)impulse.left-=1/60
 }
 controls.reserve=controls.salvo=false
 for(const e of g.events)if(!e.played){
  e.played=true
  if(['flash','pulse','break','beam'].includes(e.type))beep(e.type)
 }
 if(g.result)change('end')
}
const arc=(x,y,r,a,b,color,width)=>{
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function effects(e){
 const t=g.time-e.start+after,r=e.size
 c.save();c.translate(e.x,e.y);c.rotate(e.angle);c.globalCompositeOperation='lighter'
 if(e.type==='ember'){
  halo(c,0,0,r*(1+4*t),'#ff681e',max(0,.82-2*t))
  halo(c,0,0,r*.78,'#fff2bf',max(0,1-3*t))
 }else if(e.type==='vent'){
  for(let i=0;i<16;i++){
   const f=t+i*.019
   halo(c,r+f*6,sin(i*47)*f*.83,f+1,'#a8cded',max(0,(1-f*.5)*.11))
  }
 }else if(e.type==='pulse'||e.type==='break'){
  const blue=e.type==='pulse',color=blue?'#3385ff':'#ff922f',size=r*(.3+2.6*(1-exp(-t*3)))
  if(t<.68)halo(c,0,0,r*(2+t*7),color,1-t/.68)
  c.globalAlpha=max(0,1-t/2)
  // The shock front breaks up into expanding, independently fading lobes.
  if(t<2){
   c.globalAlpha=max(0,1-t/2)*.73
   const count=small?32:60
   for(let i=0;i<count;i++){
    const a=2*PI*i/count+.06*sin(i*31+t*3),f=size*(.87+.13*sin(i*31+2*t))
    const x=cos(a)*f,y=sin(a)*f
    halo(c,x,y,size*(.21+.068*cos(i*7)),blue?'#2864ff':'#fa5c19',.87)
    halo(c,x,y,size*.115,blue?'#84ccff':'#ffce60',.6)
    if(i%2===0)line(c,x*.73,y*.73,x,y,blue?'#7fcaff99':'#ffd78b99',.13)
   }
  }
  if(!blue){
   c.globalCompositeOperation='source-over';c.globalAlpha=max(0,min(1,7-t))
   for(let i=0;i<32;i++){
    const a=4*i+t,f=r*(.41+t*(.63+.49*sin(62*i)))
    c.save();c.translate(f*cos(i*2.4),f*sin(i*2.4));c.rotate(a)
    c.fillStyle='#271f27';c.fillRect(-.46,-.24,.92,.48)
    line(c,-.46,-.24,.46,-.24,i%4?'#ac9495':'#ff7b32',.09);c.restore()
   }
  }
 }else if(t<.39){
  c.globalAlpha=1-t/.39
  if(e.type==='lance'){
   line(c,0,0,r,0,'#be4dff66',1.45)
   line(c,0,0,r,0,'#efefff',.28)
   halo(c,r,0,4,'#de8cff')
  }else if(e.type==='beam')line(c,0,0,r,0,'#83ecff',.17)
  else if(e.type==='shield')arc(0,0,r*1.16,-.6,.6,'#73bcff',.24)
  else if(e.type==='repair')arc(0,0,r+t*12,0,PI*2,'#83ffc5',.29)
  else{
   halo(c,0,0,3,'#ffb545');halo(c,0,0,1,'#ffffff')
   if(e.type==='spark')for(let i=0;i<10;i++)line(c,0,0,t*cos(i*9)*11,t*sin(i*9)*11,'#ffd891',.087)
  }
 }
 c.restore()
}
function rings(q){
 if(g.wing&&q.id<0&&q.hp===q.max&&q.shield>=q.capacity&&q!==tracked&&!q.selected)return
 const friendly=q.id<=0,color=friendly?'#6ee9ff':'#ff6655',r=q.r*2.35
 c.save();c.translate(q.x,q.y);c.scale(1,.79)
 c.shadowBlur=4;c.shadowColor=color
 arc(0,0,r,0,PI*2,color+'66',.09)
 arc(0,0,r,-PI*.5,PI*(2*q.hp/q.max-.5),color,.14)
 if(q===g.lock?.target)arc(0,0,r+1.4,-PI*.5,PI*(2*(g.time-g.lock.start)/1.25-.5),'#ffdf84',.32)
 if(q===g.p&&g.fuel<99)arc(0,0,r+1.15,PI,PI+PI*g.fuel/100,g.fuel<20?'#ff7851':'#83f0aa',.2)
 if(q.emitters)q.emitters.forEach((until,i)=>{
  if(g.time<until)arc(0,0,r+.82,q.a+i*PI/2-.68,q.a+i*PI/2+.68,'#ff9348',.22)
 })
 if(q.capacity)arc(0,0,r+.55,-PI*.5,PI*(2*q.shield/q.capacity-.5),'#d9edff',.09)
 for(let i=0;i<4;i++){
  const a=q.a+i*PI/2
  arc(0,0,r-.61,a-.69,a+.69,q.armor[i]>0?color+'99':'#ff9730',.18)
 }
 if(q===g.focus)for(let i=0;i<4;i++)arc(0,0,r+.94,i*1.57,i*1.57+.65,'#fff4c2',.22)
 c.restore()
}
function rangeStatus(){
  const label=weapons[g.demo.weapon]
  const detail=state==='pause'?'Pause':g.lock?'Charge '+round((g.time-g.lock.start)*80)+' %':tracked?.hp?'Coque '+Math.ceil(tracked.hp)+' · Écran '+round(tracked.shield):''
  const text=label+(detail?'  /  '+detail:'')
  if($('status').textContent!==text)$('status').textContent=text
}

function cinemaEffects(){
 const {project,k}=v
 for(const m of g.shots)if(!m.missile){
  const [x,y,f]=project(m),[u,b,r]=project({x:m.x-5.7*cos(m.a),y:m.y-5.7*sin(m.a)})
  if(!f||!r)continue
  line(c,u,b,x,y,'#ffd57d99',k*f*.105)
  halo(c,x,y,k*f*.52,'#ffe393')
 }
 for(const e of g.events){
  if(e.type==='shield')continue
  const [x,y,f]=project(e)
  if(!f||f>5)continue
  const [u,b,r]=project({x:e.x+cos(e.angle)*e.size,y:e.y+sin(e.angle)*e.size})
  if(!r)continue
  c.save();c.translate(x,y);c.scale(f*k,f*k)
  const ray=e.type==='beam'||e.type==='lance'
  effects({...e,x:0,y:0,angle:Math.atan2(b-y,u-x),size:ray?hypot(u-x,b-y)/(f*k):e.size*(e.type==='pulse'?.54:1)})
  c.restore()
 }
 rangeStatus()
}
function draw(){
 const {w,h,k,d,project,portrait}=v
 c.clearRect(0,0,w,h)
 if(v.cinema)return cinemaEffects()
 if(g.ark)jets(c,w,h,clock,g.flux)
 const [x,y]=project({x:0,y:0})
 c.save();c.translate(x,y);if(portrait)c.rotate(PI/2);c.scale(k,k)
 if(waypoint){
  arc(waypoint.x,waypoint.y,1.3,0,PI*2,'#83ffad',.16)
  line(c,g.p.x,g.p.y,waypoint.x,waypoint.y,'#83ffad88',.09)
 }
 if(state==='edit'){c.strokeStyle='#98edff';c.lineWidth=.2;c.strokeRect(0,0,100,60)}
 for(const q of g.rocks)if(q.hp&&!v.preview){
  c.save();c.translate(q.x,q.y);c.rotate(2.42)
  const l=q.r*7,shade=c.createLinearGradient(0,0,l,0)
  shade.addColorStop(0,'#1109196b');shade.addColorStop(1,'#10092100')
  c.fillStyle=shade
  for(let i=0;i<8;i++){
   c.globalAlpha=.22
   const spread=q.r*(.49+i*.066)
   c.fillRect(q.r*.68,-spread,l,spread*2)
  }
  c.restore()
  if(!renderer){c.fillStyle='#513744';c.beginPath();c.arc(q.x,q.y,q.r,0,PI*2);c.fill()}
  if(g.focus===q)arc(q.x,q.y,q.r+.7,0,PI*2,'#ffdc76',.19)
 }
 for(const q of g.ships)if(q.hp&&(!v.preview||q.ark)){
  c.save();c.translate(q.x,q.y);c.rotate(q.a)
  const l=q.ark?14:q.r*1.5
  if(!renderer){c.fillStyle=q.id>0?'#c45342':'#77b1bc';c.fillRect(-l,-q.r*.65,2*l,q.r*1.3)}
  c.globalCompositeOperation='lighter'
  if(!(renderer&&g.demo)&&(!q.ark||q.parts[0])){
   for(const s of [-1,1]){
    const y=s*q.r*(q.ark?.22:.36),color=q.id>0?'#ff8b42':'#58baff'
    halo(c,-l,y,q.r*.66,color,.77+.22*sin(clock*34))
    const speed=hypot(q.vx,q.vy)
    c.save();c.translate(-l,y);c.scale(1+speed*.17,.26)
    halo(c,-.3,0,1.68,color);halo(c,-.05,0,.72,'#e7faff');c.restore()
   }
  }
  if(q.hp<q.max*.47){
   halo(c,-q.r*.4,0,q.r*.67,'#ff6921',.69+.29*cos(clock*19))
   for(let j=0;j<15;j++){
    const f=(clock*.64+j*.073)%1
    halo(c,-q.r*(.4+f*2.2),sin(j*3.75)*f,1.3*f,'#bddeff',.4*(1-f))
   }
  }
  c.restore()
  if(!q.ark&&state!=='brief'&&(!g.demo||q===tracked||q===g.lock?.target))rings(q)
  if(!g.demo&&q.hp<q.max*.3&&state==='play'){
   c.save();c.translate(q.x,q.y);if(portrait)c.rotate(-PI/2)
   c.font='bold '+max(1.05,10*d/k)+'px monospace';c.textAlign='center'
   c.fillStyle='#ffbb77';c.fillText('COQUE CRITIQUE',0,-q.r*2.48);c.restore()
  }
  if(!g.demo&&q===g.p&&state==='play'&&(q.manual||g.time<3)){
   const a=q.a,r=q.r*3.3
   arc(q.x,q.y,r,a-2.78,a+2.78,'#9feaff52',.1)
   for(const s of [-1,1])line(c,q.x+r*.62*cos(a+s*2.78),q.y+r*.62*sin(a+s*2.78),q.x+r*cos(a+s*2.78),q.y+r*sin(a+s*2.78),'#ffa64c9c',.16)
  }
 }
 if(g.wing){
  for(const q of g.ships){
   if(q===g.wing.halo&&q.hp){
    c.save();c.translate(q.x,q.y);if(portrait)c.rotate(-PI/2)
    c.font='bold '+max(1.05,10*d/k)+'px monospace';c.textAlign='center'
    c.fillStyle='#87ffec';c.fillText('HALO',0,-q.r*1.32);c.restore()
    arc(q.x,q.y,q.radius,0,PI*2,q.selected?'#76fce7bf':'#76fce756',.18)
   }
   if(q.selected&&q.hp){
    arc(q.x,q.y,q.r*2.7,0,PI*2,'#83ffad',.18)
    if(q.dest&&q.order!=='escort')line(c,q.x,q.y,q.dest.x,q.dest.y,'#8df1c399',.09)
   }
   if(!q.hp&&q.id>0&&!q.stripped){
    arc(q.x,q.y,2,0,PI*2,'#ffb74c',.19)
    for(let i=0;i<7;i++)line(c,q.x+sin(i),q.y+cos(i),q.x+1.6*sin(i),q.y+1.7*cos(i),'#ac876b',.48)
   }
  }
 }
 if(g.ark&&state==='play'){
  if(g.flux>.36){
   c.save();c.globalCompositeOperation='lighter'
   c.globalAlpha=g.flux*.36
   for(let i=0;i<108;i++){
    const u=(i*17.3)%105-2,z=(i*49.7+clock*35)%68-4
    line(c,u,z,u+(u-52)*.026,z+(z+40)*.026,'#ffc980',.088)
   }
   c.restore()
  }
  arc(g.ark.x,g.ark.y,19,0,PI*2,g.power===2?'#7cdfffa0':'#c6ebff33',.13)
  for(let j=0;j<3;j++){
   const x=g.ark.x-10+10*j
   line(c,x-3,g.ark.y-6,x+3,g.ark.y-6,'#191a26',.49)
   line(c,x-3,g.ark.y-6,x-3+g.ark.parts[j]*.15,g.ark.y-6,g.ark.parts[j]<16?'#ff714a':'#a3eeff',.35)
  }
 }
 if(g.wing){
  const f=g.wing,s=f.shipment
  if(s){
   line(c,s.x,s.y,g.p.x,g.p.y,'#8effbc77',.12)
   halo(c,s.x,s.y,2,'#83ffa8')
   arc(s.x,s.y,1.15,0,2*PI*s.hp/3,'#f7ffd1',.18)
  }
  if(f.scanUntil>g.time){
   arc(f.halo.x,f.halo.y,(g.time+9-f.scanUntil)*13,0,2*PI,'#8effc488',.14)
   for(const q of g.ships)if(q.hp&&q.id>0){
    c.save();c.translate(q.x,q.y);if(portrait)c.rotate(-PI/2)
    c.font='bold 1.55px monospace';c.textAlign='center';c.fillStyle='#ffdec1'
    c.fillText('PV '+Math.ceil(q.hp)+' · ÉCR '+round(q.shield),0,q.r+3);c.restore()
   }
   if(f.waves)for(const y of [12,47])arc(6,y,3,0,2*PI,'#ffb05e',.25)
  }
 }
 for(const m of g.shots){
  if(m.missile){
   if(renderer)continue
   const color=m.swarm?'#ff8b26':'#59caff',r=roundScale(m)
   c.beginPath()
   const lift=z=>portrait?[-z*.42,0]:[0,-z*.42]
   for(const o of m.trail){
    const [dx,dy]=lift(o.z)
    c.lineTo(o.x+dx,o.y+dy)
   }
   const [dx,dy]=lift(m.z)
   c.save();c.translate(dx,dy)
   c.lineTo(m.x,m.y);c.strokeStyle=color+'63';c.lineWidth=.2;c.stroke()
   c.save();c.translate(m.x,m.y);c.rotate(m.a);c.scale(r,r)
   halo(c,-1,0,1.6,color,.9)
   line(c,-1,0,-1.7,0,'#fff6db',.16)
   line(c,-.8,-.4,-.54,0,'#566078',.2)
   line(c,-.8,.4,-.54,0,'#566078',.2)
   line(c,-1,0,1,0,'#131726',.4)
   line(c,-.65,-.04,.6,-.04,'#e3e7ed',.24)
   line(c,.3,0,.49,0,color,.34)
   c.restore();c.restore()
   continue
  }
  const u=m.x-5.7*cos(m.a),b=m.y-5.7*sin(m.a),color='#ffe393'
  const grad=c.createLinearGradient(u,b,m.x,m.y)
  grad.addColorStop(0,color+'00');grad.addColorStop(1,color)
  line(c,u,b,m.x,m.y,grad,.12)
  halo(c,m.x,m.y,.52,color)
 }
 for(const e of g.events){
  if(g.demo&&renderer&&e.type==='shield')continue
  if(!e.z){effects(e);continue}
  const x=e.x-(portrait?e.z*.42:0),y=e.y-(portrait?0:e.z*.42)
  const u=e.x+cos(e.angle)*e.size-x,b=e.y+sin(e.angle)*e.size-y
  effects({...e,x,y,angle:Math.atan2(b,u),size:e.type==='beam'?hypot(u,b):e.size})
 }
 c.restore()
 if(g.demo)return rangeStatus()
 if(state!=='play')return
 if(stick){
  const x=stick.x*d,y=stick.y*d
  arc(x,y,36*d,0,2*PI,'#d7f4ff77',d);line(c,x,y,x+stick.u*d,y+stick.b*d,'#acf3ff',2*d)
 }
 const p=g.p,ark=g.ark,critical=p.armor.findIndex(a=>a<=0)
 const alert=g.heat>.8?'Surchauffe':critical>=0?'Brèche · '+sectors[critical]:g.target&&obstruction(p,g.target,g.rocks)?'Tir masqué':!p.guns.some(o=>o.free)?'Hors secteur':''
 const extra=ark?'Chaleur '+round(g.heat*100)+' % · '+(g.flux>.6?'Capteurs brouillés':'Flux '+round(g.flux*100)+' %'):'Blindage '+p.armor.map(round).join(' / ')
 $('status').textContent='Coque '+Math.ceil(p.hp)+' · Écran '+round(p.shield)+' · '+extra+(alert?' · '+alert:'')+(ark?'\nSaut '+round((ark.x-21)/.58)+' % · '+['Réact.','Hab.','Rad.'].map((m,i)=>m+' '+Math.ceil(ark.parts[i])).join(' · '):'')
 if(g.wing){
  const f=g.wing
  $('status').textContent='Station '+Math.ceil(f.base.hp)+' · Coque '+Math.ceil(p.hp)+' · '+f.scrap+' alliages · Vague '+(3-f.waves)+'/3\n'+(f.queue?'Construction · '+Math.ceil(f.queue.end-g.time)+' s':f.notice)
  if(tracked?.hp)$('status').textContent='Inspection · '+(tracked===f.halo?'Halo':tracked.id>0?'Hostile':'Allié')+' · Coque '+Math.ceil(tracked.hp)+' / '+tracked.max+' · Bouclier '+Math.ceil(tracked.shield||0)
  const ops=$('support15').options
  ops[1].disabled=!f.halo.hp||f.scanReady>g.time
  ops[1].textContent=!f.halo.hp?'Halo perdu':f.scanReady>g.time?'Écho · '+Math.ceil(f.scanReady-g.time)+' s':'Écho Halo'
  ops[2].disabled=!!f.shipment||f.ammo>=3
  if(f.scanUntil>g.time&&f.waves)$('status').textContent+=' · Renforts '+Math.ceil(f.next-g.time)+' s'
  $('multi').textContent='Groupe · '+f.chosen().length
  $('form').textContent=['Chevron','Ligne','Cercle'][f.formation]
  $('launch12').disabled=!f.carrier.hp||f.recall||(!f.carrier.stock&&!g.ships.some(q=>q.fighter&&q.hp))
  $('launch12').textContent=f.recall?'En retour':f.carrier.stock?'Lancer ×'+f.carrier.stock:'Rappeler'
 }
 $('help').disabled=!g.reserve||g.time<12
 $('help').textContent=!g.reserve?'En ligne':g.time<12?'Renfort '+Math.ceil(12-g.time)+' s':'Renfort'
 const available=g.crew-Number(!!g.duty)
 $('repair').disabled=!!g.repair||!available
 $('repair').textContent=g.repair?Math.ceil(g.repair)+' s':(ark&&distance(p,ark)<19&&ark.parts.some(x=>x<40)?'Arche':'Réparer')+' ×'+available
 const lance=g.power===1
 $('fire').disabled=!!g.lock||!!g.charge||(!lance&&g.wing?.ammo===0)
 $('fire').textContent=g.lock?Math.floor((g.time-g.lock.start)*80)+' %':g.charge?Math.ceil(g.charge)+' s':lance?'Lance':controls.swarm?'Nuée'+(g.wing?' ×'+g.wing.ammo:''):g.wing?'Salves ×'+g.wing.ammo:'Torpilles'
 $('auto').setAttribute('aria-pressed',String(!p.manual))
}
function frame(now){
 const elapsed=(now-last)/1000
 requestAnimationFrame(frame)
 if(document.hidden||elapsed<1/(state==='play'&&quality!=='eco'?62:31))return
 last=now
 const dt=min(.12,elapsed)*(g.demo?Number($('rate').value):1)
 if(state==='play'){
  if(profile.sample(elapsed))layout()
  advance(dt)
 }
 if(state==='end')after=min(8,after+dt)
 if(state==='play'||state==='brief')clock+=dt
 if(g.demo&&state==='play'&&!free)directCamera(dt)
 if(free&&tracked?.hp){panX=tracked.x;panY=tracked.y;layout()}
 renderer?.(g,v,clock);draw()
}
let shot=null,hold=0
for(const [key,name] of Object.entries(weapons))$('weapon').add(new Option(name,key))
$('weapon').onchange=e=>{g.demo.choose(e.target.value);shot=null;hold=0}
$('cameraMode').onchange=e=>{
 free=e.target.value==='free'
 $('manualView').hidden=!free
 tracked=shot=null;hold=0;focusZ=0;tilt=.48
 if(e.target.value==='wide'){panX=50;panY=30;scale=1}
 layout()
}
for(const [id,factor] of [['in',1.35],['out',1/1.35]]){
 $(id).onclick=()=>{scale=max(.85,min(5,scale*factor));layout()}
}
function directCamera(dt){
 if($('cameraMode').value!=='cinema')return
 // Keep the frame on the impact before pulling back for the next salvo.
 if(shot&&shot.life<=0){hold=g.time+.82;shot=null}
 if(shot&&(shot.x<0||shot.x>100||shot.y<0||shot.y>60))shot=null
 if(g.time<hold)return
 if(!shot){
  const flight=g.shots.filter(m=>m.missile&&m.x>0&&m.x<100&&m.y>0&&m.y<60)
  // Follow a central round so the entire fan is visible at launch.
  shot=flight[0]?.swarm?flight[2]||flight[0]:flight[1]||flight[0]
 }
 let x=50,y=30,z=1.05
 if(shot){
  x=shot.x+shot.vx*.12;y=shot.y+shot.vy*.12
  if(shot.swarm&&shot.life>4.9){
   const follow=max(0,(5.8-shot.life)/.9)**2
   x=g.p.x+(x-g.p.x)*follow;y=g.p.y+(y-g.p.y)*follow
  }
  const age=(shot.swarm?5.8:5)-shot.life
  const close=min(1,max(0,(age-(shot.swarm?.76:.48))*1.6))
  z=shot.swarm?1.52+close*2.38:2.2+close*3.1
 }else if(g.p.hp&&g.target?.hp){
  x=(g.p.x+g.target.x)/2;y=(g.p.y+g.target.y)/2
  z=min(1.7,72/max(1,distance(g.p,g.target)))
 }
 const blend=1-exp(-dt*(shot?9:2.5))
 focusZ+=((shot?shot.z+shot.vz*.09:0)-focusZ)*blend
 tilt+=((shot ? .94 : .48)-tilt)*(1-exp(-dt*2.8))
 panX+=(x-panX)*blend;panY+=(y-panY)*blend;scale+=(z-scale)*blend
 layout()
}
setup();requestAnimationFrame(frame)
