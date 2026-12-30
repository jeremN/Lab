const tableaux=[
 ['Le chemin du phare','Tirez la mer vers le bas'],
 ['La porte aux glycines','Écartez les grappes de fleurs'],
 ['Le moulin des nuages','Tracez une trouée dans les nuages'],
 ['Les petits du bassin','Balayez les feuilles mortes'],
 ['Le train des neiges','Poussez la neige vers le bas'],
 ['À couvert','Ouvrez un sillon dans la lavande'],
 ['Le torii englouti','Tirez la mer vers le bas'],
 ['La pommeraie','Secouez les branches'],
 ['Les lanternes','Balayez les flammes'],
 ['Le vieux moulin','Soulevez la vanne'],
 ['La serre','Essuyez la buée'],
 ['Le ciel d’hiver','Écartez les nuages'],
 ['Sous la canopée','Écartez les laminaires'],
 ['Les profondeurs','Écartez les algues'],
 ['Le vieux chêne','Soulevez l’écorce'],
 ['Les marais','Dissipez la brume'],
 ['Les salines','Libérez l’eau'],
 ['La mousson','Chassez la pluie'],
 ['La nuit boréale','Déplacez les voiles']
]
const id=Math.max(0,tableaux.findIndex((_,i)=>Number(new URLSearchParams(location.search).get('v'))===i+1))
const [titre,consigne]=tableaux[id]
const $=s=>document.querySelector(s),cv=$('canvas'),son=$('button')
document.body.classList.toggle('immersion',id>=12)
document.title=titre+' · Vélins'
$('h1').textContent=titre
$('i').textContent=consigne
$('small').textContent=String(id+1).padStart(2,'0')+'   /   '+tableaux.length
$('#prev').href='?v='+((id+tableaux.length-1)%tableaux.length+1)
$('#next').href='?v='+((id+1)%tableaux.length+1)
cv.setAttribute('aria-label',titre+'. '+consigne+' ou maintenez Espace.')
// Une page découverte devient un passage vers une autre expérience du Lab.
const [nom,url]=[
 ['Estran','estran-next/'],['Clairière','clairiere-next/'],
 ['Faubourgs','faubourgs/vallee.html'],['Estampe','estampe/#bassin'],
 ['Alcôve','alcove/visite.html'],['Clairière','clairiere-next/'],
 ['Estampe','estampe/'],['Clairière','clairiere-next/'],['Veille','veille/'],
 ['Résurgence','resurgence/'],['Faubourgs','faubourgs/vallee.html'],['Tellure','tellure/'],['Estran','estran-next/'],
 ['Estran','estran-next/'],['Clairière','clairiere-next/'],['Faubourgs','faubourgs/vallee.html'],
 ['Résurgence','resurgence/'],['Estampe','estampe/'],['Tellure','tellure/']
][id]
const passage=$('#passage')
passage.href='../'+url
passage.textContent='Explorer '+nom+' ↗'
let balance=0,élan=0
let découvert=false,roue=0,rotation=0,pression=0,doigt=[0,0]
let saison=0
try{saison=Number(localStorage.velinsSaison)||0}catch{}
let ultra=false
try{ultra=localStorage.velinsQualite==='ultra'}catch{}
const scene={
 relief:.19,lift:-.07,build:()=>paysage(id),glsl,loop:18,radius:14,
 cam:id>=12?{eye:[0,0,24],at:[0,0,0],fov:49}:{eye:[1,7,8,9,10,11].includes(id)?[3,11,26]:[1,21,21],at:[0,[.4,2.7,1.95,.7,1.3,1,2.15,2.1,2.4,1.7,3.2,2.1][id],0],fov:id===2?48:43},
 sun:[-.72,.84,.48],
 light:{sun:[1.07,1.03,.93],shade:[.61,.66,.85],add:[.025,.04,.08]},
 audio:{layers:[
  {noise:'pink',type:'lowpass',f:[630,860,430,720,360,1140][id%6],pan:-.43,g:s=>.055+.065*s.open},
  {noise:'white',type:'bandpass',f:[950,3100,500,1300,810,2600][id>=12?3:id%6],g:s=>.014+.14*s.stir,pan:.35},
  {noise:"brown",type:"lowpass",f:398,g:s=>.023+s.open*.035,pan:.59}
 ],calls:id>=12?[]:[[3,'wren',s=>.34*s.open,.4],[12,'dove',()=>.22,-.3]]}
}
let ondes,painter,audio,pointer,origin,target=0,value=0,speed=0,point=[0,0],previous,held=false
const local=[2,3,10,11].includes(id)
const sim={state:()=>({textures:{courantTex:courant.texture},
 uniforms:{saison,ondulation:ondes.texture,projection:painter.vp,ouverture:local?panorama:value,geste:point,pression,doigt,roue,balance,aurore:courant.activity,nuit:+(id===8||id===11)}})}
function size(){
 const n=Math.min(ultra?1440:1080,Math.round(cv.clientWidth*Math.min(devicePixelRatio,2)))
 painter.resize(n,n)
}
function move(e,start=false){
 if(pointer!==e.pointerId)return
 const bounds=cv.getBoundingClientRect()
 const x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height
 ondes.touch(x,y,start)
 courant.push(x,y,start)
 const p=id>=12?[0,0,0]:painter.pick(x,y,{o:[0,0,0],n:[0,1,0]})
 doigt=[p[0],p[2]]
 point=[(x-.5)*12,(y-.5)*12]
 audio?.layers[1].p.pan.setTargetAtTime(clamp(2*x-1,-1,1),audio.ctx.currentTime,.065)
 const a=x-origin[0],b=y-origin[1]
 const drag=local||id>=13?hypot(a,b):id===9?Math.max(0,-b):[0,4,6].includes(id)?Math.max(0,b):Math.abs(a)
 target=clamp(.17+drag*3.65)
}
cv.onpointerdown=e=>{
 if(pointer!=null||!painter)return
 if(contemple)togglePlay()
 pointer=e.pointerId
 cv.setPointerCapture(pointer)
 const rect=cv.getBoundingClientRect()
 origin=[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]
 move(e,true)
}
cv.onpointermove=e=>{
 const samples=e.getCoalescedEvents?.()
 if(samples?.length){
   // Limiter les segments par image sur les écrans à haute fréquence.
   const stride=Math.ceil(samples.length/5)
   for(let j=stride-1;j<samples.length-1;j+=stride)move(samples[j])
 }
 move(e)
}
function release(){pointer=null;target=0;held=false}
cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=e=>{if(pointer===e.pointerId)release()}
addEventListener('blur',release)
addEventListener('keydown',e=>{
 if(e.target.closest('button,select,dialog')||$('dialog')?.open)return
 if(e.code==='Space'){e.preventDefault();held=true}
 if(e.key==='ArrowRight')$('#next').click()
 if(e.key==='ArrowLeft')$('#prev').click()
})
addEventListener('keyup',e=>{if(e.code==='Space')held=false})
function mute(){
 audio?.ctx.close();audio=null
 son.textContent='Son · non';son.setAttribute('aria-pressed','false')
}
son.onclick=()=>{
 if(audio)return mute()
 audio=new PW.Sound(scene);audio.wake()
 son.textContent='Son · oui';son.setAttribute('aria-pressed','true')
}
document.onvisibilitychange=()=>{if(document.hidden){mute();release()}}
addEventListener('pagehide',mute)
let contemple=false,cycle=0,panorama=0
function togglePlay(){
 contemple=!contemple;cycle=0
 $('#play').setAttribute('aria-pressed',String(contemple))
 $('#play').textContent=contemple?'Pause':'Contempler'
}
$('#play').onclick=togglePlay
function quality(){
 $('#quality').textContent=ultra?'Ultra':'Auto'
 $('#quality').setAttribute('aria-pressed',String(ultra))
}
quality()
$('#quality').onclick=()=>{
 ultra=!ultra;quality()
 try{localStorage.velinsQualite=ultra?'ultra':'auto'}catch{}
 if(painter){
   painter.ss=ultra?2:1;painter.density=ultra?1:.8
   size()
 }
}
let timer
function réveil(){
 document.body.classList.remove('repos')
 clearTimeout(timer)
 timer=setTimeout(()=>document.body.classList.add('repos'),5600)
}
for(const event of ['pointermove','pointerdown','keydown','focusin'])addEventListener(event,réveil)
réveil()
let time=0,slow=0
const arrivee=performance.now(),reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
function frame(now){
 const elapsed=(now-(previous??now))*.001
 previous=now
 const dt=Math.min(.09,elapsed)
 time=(time+dt)%18
 cycle=(cycle+dt)%15
 const auto=smooth(1,5,cycle)*(1-smooth(8,12,cycle))
 const steps=Math.ceil(dt*100),goal=held?1:contemple?auto:target,k=goal>value?10:3.3
 pression+=((pointer!=null?1:0)-pression)*(1-Math.exp(-7*dt))
 rotation+=(value*2.7-rotation)*(1-Math.exp(-1.6*dt))
 roue=(roue+rotation*dt)%(PI*2)
 for(let j=0;j<steps;j++){
   élan+=(82*(value-balance)-10*élan)*dt/steps
   balance+=élan*dt/steps
   speed+=(k*k*(goal-value)-2*k*speed)*dt/steps
   value=clamp(value+speed*dt/steps)
 }
 panorama+=((held||contemple?value:0)-panorama)*(1-Math.exp(-dt*5))
 ondes.step(dt)
 courant.step(dt,pointer!=null)
 if(!découvert&&(local?courant.activity>.045||held||contemple&&value>.78:value>.78)){
   découvert=true
   if(pointer!=null)navigator.vibrate?.(9)
 }
 const lien=découvert&&goal===0&&!contemple
 if(passage.hidden===lien){
   passage.hidden=!lien
   $('i').hidden=lien
 }
 audio?.step({open:value,stir:clamp(Math.abs(speed)*.5)},time)
 painter.frame({t:time,sim,paint:reduced?1:.39+.61*smooth(0,840,now-arrivee)})
 if(!ultra&&elapsed>0){
   slow=clamp(slow+(elapsed>.04?1:-.5),0,30)
   if(slow>18)painter.density=Math.max(.53,painter.density-.007)
   if(slow===0&&elapsed<.022)painter.density=Math.min(1,painter.density+.0015)
 }
 requestAnimationFrame(frame)
}
try{
 const mobile=matchMedia('(pointer:coarse)').matches
 painter=new PW.Painter(cv,scene,{ss:ultra?2:1,density:mobile&&!ultra?.8:1,shadow:mobile&&!ultra?1024:2048})
 ondes=new Ondes(painter);size();courant.prepare(painter);addEventListener('resize',size)
 frame(performance.now())
 $('#info').textContent=''
}catch(error){$('#info').textContent='Ce tableau nécessite WebGL 2.';console.error(error)}
