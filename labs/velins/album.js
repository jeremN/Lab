const tableaux=[
 ['Le chemin du phare','Tirez la mer vers le bas'],
 ['La porte aux glycines','Écartez les grappes de fleurs'],
 ['Le moulin des nuages','Repoussez la brume sur le côté'],
 ['Les petits du bassin','Balayez les feuilles mortes'],
 ['Le train des neiges','Poussez la neige vers le bas'],
 ['À couvert','Ouvrez un sillon dans la lavande']
]
const id=Math.max(0,tableaux.findIndex((_,i)=>location.search==='?v='+(i+1)))
const [titre,consigne]=tableaux[id]
const $=s=>document.querySelector(s),cv=$('canvas'),son=$('button')
document.title=titre+' · Vélins'
$('h1').textContent=titre
$('i').textContent=consigne
$('small').textContent='0'+(id+1)+'   /   06'
$('#prev').href='?v='+((id+5)%6+1)
$('#next').href='?v='+((id+1)%6+1)
cv.setAttribute('aria-label',titre+'. '+consigne+' ou maintenez Espace.')
// Une page découverte devient un passage vers une autre expérience du Lab.
const [nom,url]=[
 ['Estran','estran-next/'],['Clairière','clairiere-next/'],
 ['Faubourgs','faubourgs/vallee.html'],['Estampe','estampe/#bassin'],
 ['Alcôve','alcove/visite.html'],['Clairière','clairiere-next/']
][id]
const passage=$('#passage')
passage.href='../'+url
passage.textContent='Explorer '+nom+' ↗'
let découvert=false
const scene={
 build:()=>paysage(id),glsl,loop:18,radius:14,
 cam:{eye:id===1?[3,11,26]:[1,21,21],at:[0,[.4,2.7,1.45,.7,1.3,1][id],0],fov:id===2?48:43},
 sun:[-.72,.84,.48],
 light:{sun:[1.07,1.03,.93],shade:[.61,.66,.85],add:[.025,.04,.08]},
 audio:{layers:[
  {noise:'pink',type:'lowpass',f:630,g:s=>.055+.065*s.open},
  {noise:'white',type:'bandpass',f:[950,3100,500,1300,810,2600][id],g:s=>.014+.14*s.stir}
 ],calls:[[3,'wren',s=>.34*s.open,.4],[12,'dove',()=>.22,-.3]]}
}
let painter,audio,pointer,origin,target=0,value=0,speed=0,point=[0,0],previous,held=false
const sim={state:()=>({uniforms:{ouverture:value,geste:point}})}
function size(){
 const n=Math.min(1080,Math.round(cv.clientWidth*Math.min(devicePixelRatio,2)))
 painter.resize(n,n)
}
function move(e){
 if(pointer!==e.pointerId)return
 const bounds=cv.getBoundingClientRect()
 const x=(e.clientX-bounds.left)/bounds.width,y=(e.clientY-bounds.top)/bounds.height
 point=[(x-.5)*12,(y-.5)*12]
 const a=x-origin[0],b=y-origin[1]
 const drag=id===0||id===4?Math.max(0,b):id===3?hypot(a,b):Math.abs(a)
 target=clamp(.17+drag*3.65)
}
cv.onpointerdown=e=>{
 if(pointer!=null)return
 pointer=e.pointerId
 cv.setPointerCapture(pointer)
 const rect=cv.getBoundingClientRect()
 origin=[(e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height]
 move(e)
}
cv.onpointermove=move
function release(){pointer=null;target=0;held=false}
cv.onpointerup=cv.onlostpointercapture=cv.onpointercancel=e=>{if(pointer===e.pointerId)release()}
addEventListener('blur',release)
addEventListener('keydown',e=>{
 if(e.code==='Space'&&e.target!==son){e.preventDefault();held=true}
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
let time=0,slow=0
function frame(now){
 const elapsed=(now-(previous??now))*.001
 previous=now
 const dt=Math.min(.09,elapsed)
 time=(time+dt)%18
 const steps=Math.ceil(dt*100),goal=held?1:target,k=goal>value?10:3.3
 for(let j=0;j<steps;j++){
   speed+=(k*k*(goal-value)-2*k*speed)*dt/steps
   value=clamp(value+speed*dt/steps)
 }
 if(value>.78)découvert=true
 const lien=découvert&&goal===0
 if(passage.hidden===lien){
   passage.hidden=!lien
   $('i').hidden=lien
 }
 audio?.step({open:value,stir:clamp(Math.abs(speed)*.5)},time)
 painter.frame({t:time,sim})
 if(elapsed>.04&&++slow===20){painter.density=Math.max(.46,painter.density*.78);slow=0}
 requestAnimationFrame(frame)
}
try{
 const mobile=matchMedia('(pointer:coarse)').matches
 painter=new PW.Painter(cv,scene,{ss:1,density:mobile?.8:1,shadow:mobile?1024:2048})
 size();addEventListener('resize',size)
 frame(performance.now())
 $('#info').textContent=''
}catch(error){$('#info').textContent='Ce tableau nécessite WebGL 2.';console.error(error)}
