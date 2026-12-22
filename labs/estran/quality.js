'use strict'
// Pick a starting budget from local hints, then measure actual frame intervals.
// The simulation grid and its 60 Hz clock are identical on every profile.
function graphicsProfile(){
 const profiles=[
  {name:'Fluide',ratio:1,edge:1000,shadow:512,drops:320},
  {name:'Équilibré',ratio:1.45,edge:1400,shadow:1024,drops:800},
  {name:'Détaillé',ratio:2,edge:2000,shadow:1536,drops:1500},
  {name:'Ultra',ratio:2.4,edge:2560,shadow:2048,drops:1500}
 ]
 const mobile=matchMedia('(pointer:coarse)').matches
 const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4
 const powerful=!mobile&&!modest&&navigator.hardwareConcurrency>=8
 const initial=modest?0:mobile?1:2
 const select=$('#quality'),status=$('#qualityInfo')
 try{select.value=localStorage.getItem(storagePrefix+'quality')||'auto'}catch{}
 if(!select.value)select.value='auto'
 const eco=$('#eco')
 try{eco.checked=localStorage.getItem(storagePrefix+'eco')==='1'}catch{}
 eco.onchange=()=>{
  try{localStorage.setItem(storagePrefix+'eco',eco.checked?'1':'0')}catch{}
  chooseProfile()
 }
 let scale=1,level=-1,count=0,time=0,slow=0,fast=0
 function resize(){
  const p=profiles[level]
  renderer.setPixelRatio(Math.min(select.value==='4'?3:p.ratio,devicePixelRatio*(level===3?1.35:1),p.edge/Math.max(innerWidth,innerHeight))*scale)
  renderer.setSize(innerWidth,innerHeight,false)
 }
 function apply(next,factor=1){
  scale=factor
  slow=fast=count=time=0
  level=next
  const p=profiles[level]
  if(sun.shadow.mapSize.x!==p.shadow){
   sun.shadow.map?.dispose()
   sun.shadow.map=null
   sun.shadow.mapSize.set(p.shadow,p.shadow)
   renderer.shadowMap.needsUpdate=true
  }
  water.material.uniforms.simple.value=level===0
  water.material.uniforms.tier.value=level
  deposits.enable(level>0)
  // Focus the Ultra lens on the waves rather than the submerged terrain.
  water.material.depthWrite=level===3
  resize()
  status.textContent=select.value==='auto'?'Profil actif · '+p.name+(scale<1?' · '+Math.round(scale*100)+' %':''):
   ['Priorité à la fluidité et à l’autonomie','Compromis entre netteté et fluidité','Résolution et ombres plus fines','Sable en relief, eau détaillée et courants à 120 Hz'][level]
 }
 function chooseProfile(){apply(Math.min(3,select.value==='auto'?(eco.checked?0:window.nextProfile?.level()??initial):Number(select.value)),select.value==='4'?1.12:1)}
 select.onchange=()=>{
  chooseProfile()
  try{localStorage.setItem(storagePrefix+'quality',select.value)}catch{}
 }
 chooseProfile()
 function sample(ms){
  if(select.value!=='auto'||document.hidden||ms<=0||ms>1000)return
  time+=ms;count++
  if(time<1200)return
  const mean=time/count
  const budget=window.engine20?.step()
  slow=mean>(budget?budget*1.45:eco.checked?40:34)?slow+1:0
  fast=mean<(budget?budget*1.11:19)?fast+1:0
  count=time=0
  // Back off quickly under sustained load. Require a longer stable period
  // before spending more pixels, to avoid oscillation near a threshold.
  if(slow>=2||mean>65){
   if(level>0)apply(level-1)
   else if(scale>.7)apply(0,Math.max(.7,Math.round(scale*10-(mean>65?2:1))/10))
  }else if(fast>=8&&!eco.checked){
   if(scale<1)apply(0,Math.min(1,(Math.round(scale*10)+1)/10))
   else if(level<(powerful?3:2))apply(level+1)
  }
 }
 return {choose:chooseProfile,resize,sample,get eco(){return eco.checked},get drops(){return profiles[level].drops},get level(){return level}}
}
