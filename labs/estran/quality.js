'use strict'
// Pick a starting budget from local hints, then measure actual frame intervals.
// The simulation grid and its 60 Hz time step are identical on every profile.
function graphicsProfile(){
 const profiles=[
  {name:'Fluide',ratio:1,edge:1000,shadow:512,drops:320},
  {name:'Équilibré',ratio:1.45,edge:1400,shadow:1024,drops:800},
  {name:'Détaillé',ratio:2,edge:2000,shadow:1536,drops:1500}
 ]
 const mobile=matchMedia('(pointer:coarse)').matches
 const modest=navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4
 const initial=modest?0:mobile?1:2
 const select=$('#quality'),status=$('#qualityInfo')
 try{select.value=localStorage.getItem('estran-quality')||'auto'}catch{}
 if(!select.value)select.value='auto'
 let reduced=false,level=-1,count=0,time=0,slow=0,fast=0
 function resize(){
  const p=profiles[level]
  renderer.setPixelRatio(Math.min(p.ratio,devicePixelRatio,p.edge/Math.max(innerWidth,innerHeight))*(reduced?.8:1))
  renderer.setSize(innerWidth,innerHeight,false)
 }
 function apply(next,scaleDown=false){
  reduced=scaleDown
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
  resize()
  status.textContent=select.value==='auto'?'Profil actif · '+p.name+(reduced?' · 80 %':''):
   ['Priorité à la fluidité et à l’autonomie','Compromis entre netteté et fluidité','Résolution et ombres plus fines'][level]
 }
 function chooseProfile(){apply(select.value==='auto'?initial:Number(select.value))}
 select.onchange=()=>{
  chooseProfile()
  try{localStorage.setItem('estran-quality',select.value)}catch{}
 }
 chooseProfile()
 function sample(ms){
  if(select.value!=='auto'||document.hidden||ms<=0||ms>1000)return
  time+=ms;count++
  if(time<1800)return
  const mean=time/count
  slow=mean>34?slow+1:0
  fast=mean<19?fast+1:0
  count=time=0
  if(slow>=2&&level>0)apply(level-1)
  else if(slow>=2&&!reduced)apply(0,true)
  else if(fast>=6&&reduced)apply(0)
  else if(fast>=6&&level<2)apply(level+1)
 }
 return {resize,sample,get drops(){return profiles[level].drops},get level(){return level}}
}
