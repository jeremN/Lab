'use strict'
const storagePrefix=typeof nextLab!=='undefined'?'estran-next-':'estran-'
// Weather and time are independent of the beach history and the tide.
function createAmbiance(){
 const settingsKey=storagePrefix+'atmos-v1'
 let prefs={}
 try{prefs=JSON.parse(localStorage.getItem(settingsKey))||{}}catch{}
 let minutes=Number.isFinite(prefs.minutes)?clamp(prefs.minutes,0,1439):720
 const cycle=$('#cycle'),weather=$('#weather'),hour=$('#hour'),sound=$('#sound'),volume=$('#volume')
 cycle.checked=prefs.cycle??true
 $('#wildlife').checked=prefs.wildlife??true
 weather.value=prefs.weather||'auto'
 if(!weather.value)weather.value='auto'
 volume.value=prefs.volume??45
 function rememberSettings(){
  if(lab)return
  try{localStorage.setItem(settingsKey,JSON.stringify({minutes,wildlife:$('#wildlife').checked,cycle:cycle.checked,weather:weather.value,volume:volume.value}))}catch{}
 }
 window.addEventListener('pagehide',rememberSettings)
 $('#sky').onclick=()=>$('#atmos').showModal()
 $('#atmos').onclose=rememberSettings
 hour.oninput=()=>{cycle.checked=false;minutes=Number(hour.value);step(0)}
 const names=['Clair','Couvert','Pluie','Tempête']
 const modes=['clear','cloud','rain','storm']
 const sequence=[0,1,2,1,0,1]
 let displayedMinute=-1,age=0,cloud=0,rain=0,shadowAngle=-1
 const drops=new Float32Array(1500*6)
 const lines=new T.BufferGeometry()
 for(let i=0;i<drops.length;i+=6){
  drops[i]=Math.random()*18-9
  drops[i+1]=Math.random()*9
  drops[i+2]=Math.random()*18-9
 }
 lines.setAttribute('position',new T.BufferAttribute(drops,3).setUsage(T.DynamicDrawUsage))
 const shower=new T.LineSegments(lines,new T.LineBasicMaterial({color:0xd9f6ff,transparent:true,depthWrite:false}))
 shower.frustumCulled=false
 scene.add(shower)
 function rainfall(dt){
  shower.visible=rain>.01
  if(!shower.visible)return
  shower.material.opacity=.45*rain
  lines.setDrawRange(0,graphics.drops*2)
  for(let i=0;i<graphics.drops*6;i+=6){
   drops[i]+=dt*2
   drops[i+1]-=dt*10
   if(drops[i+1]<0){
    drops[i+1]+=9
    drops[i]=Math.random()*18-10
   }
   drops[i+3]=drops[i]-.034
   drops[i+4]=drops[i+1]+.17
   drops[i+5]=drops[i+2]
  }
  lines.attributes.position.needsUpdate=true
 }
 const color=hex=>new T.Color(hex)
 const dayColor=color(0xffedcd),sunset=color(0xff8840),moon=color(0x86baff)
 const clearSky=color(0xfff8ea),pink=color(0xffb7a2),blue=color(0x7094fa),grey=color(0xb7d2ec)
 const windows=mat(0x91512b)
 windows.emissive.set(0xffa137)
 let audio=null
 const toggle=$('#audioToggle')
 function displaySound(enabled){
  sound.checked=enabled
  toggle.setAttribute('aria-pressed',String(enabled))
  toggle.title=enabled?'Couper le son':'Activer le son'
  toggle.setAttribute('aria-label',toggle.title)
 }
 function silence(){
  const previous=audio
  audio=null
  displaySound(false)
  previous?.stop()
 }
 displaySound(false)
 toggle.onclick=()=>sound.click()
 sound.onchange=async()=>{
  if(!sound.checked||document.hidden){silence();return}
  let current
  try{
   $('#audioError').hidden=true
   current=audio=shoreAudio()
   displaySound(true)
   await current.resume()
   if(audio===current)current.update(volume.value/100,cloud,rain)
  }catch{
   if(current&&audio!==current)return
   silence();$('#audioError').hidden=false
  }
 }
 // Stop before background throttling. A restored tab requires a new gesture.
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 document.addEventListener('freeze',silence)
 window.addEventListener('pagehide',silence,{capture:true})
 window.addEventListener('pageshow',()=>displaySound(!!audio))
 function step(dt){
  if(cycle.checked)minutes=(minutes+6*dt)%1440
  if(weather.value==='auto')age+=dt
  const mode=weather.value==='auto'?sequence[Math.floor(age/32)%sequence.length]:modes.indexOf(weather.value)
  const blend=1-Math.exp(-dt*(weather.value==='auto'?.55:2.5))
  cloud+=((mode>0?1:0)-cloud)*blend
  rain+=((mode>=2?1:0)-rain)*blend
  sea.storm+=((mode===3?1:0)-sea.storm)*blend
  rainfall(dt)
  if(audio&&sound.checked)audio.update(volume.value/100,cloud,rain)
  const min=Math.floor(minutes)
  if(hour.valueAsNumber!==min)hour.value=min
  if(displayedMinute!==min){
   displayedMinute=min
   const time=String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0')
   $('#clock').textContent=$('#hourText').textContent=time
  }
  if($('#forecast').textContent!==names[mode])$('#forecast').textContent=names[mode]
  const angle=(minutes-720)*TAU/1440,elevation=cos(angle)
  weatherSketch(mode,elevation)
  const wind=state.wind=.58*sea.storm+.5+.3*sin(elapsed*.8)+.2*cloud
  state.drying=(.28+Math.max(0,elevation)*(1-.68*cloud)+.35*wind)*(1-.9*rain)
  const night=1-T.MathUtils.smoothstep(elevation,-.4,.02)
  const dusk=(1-T.MathUtils.smoothstep(Math.abs(elevation),0,.52))*(1-cloud)
  const u=water.material.uniforms
  paintSky(angle,elevation)
  u.cloud.value=cloud;u.night.value=night;u.dusk.value=dusk
  skyLight.color.copy(clearSky).lerp(pink,dusk).lerp(grey,cloud).lerp(blue,night)
  skyLight.intensity=(1.82+.07*dusk-1.24*night)*(1-.18*rain)
  sun.color.copy(dayColor).lerp(sunset,dusk).lerp(moon,night)
  sun.intensity=(2.38-1.57*night)*(1-.84*cloud)
  windows.emissiveIntensity=night*1.6
  scene.fog.color.copy(skyLight.color).multiplyScalar(.85-.72*night)
  scene.fog.density=(.009+.012*rain)*Math.min(1,camera.aspect)
  if(board)scene.background.set(board.background)
  else scene.background.copy(scene.fog.color)
  // Reuse the shadow map between small changes in sun direction.
  if(Math.abs(shadowAngle-angle)>(graphics.level===0?.055:.015)){
   shadowAngle=angle
   sun.position.copy(u.solar.value).multiplyScalar(10)
   sun.position.y=3+7*Math.abs(elevation)
   renderer.shadowMap.needsUpdate=true
  }
 }
 const state={photo:false,step,
  capture:()=>({minutes,age,cloud,rain,weather:weather.value,cycle:cycle.checked,wildlife:$('#wildlife').checked}),
  restoreClimate(v){
   minutes=v.minutes;age=v.age;cloud=v.cloud;rain=v.rain
   weather.value=v.weather;cycle.checked=v.cycle;$('#wildlife').checked=v.wildlife
   step(0)
  },
  get rain(){return rain*(1+sea.storm)}}
 let previousTool
 $('#photo').onclick=()=>{
  if(action)return
  previousTool=tool
  choose('orbit')
  photoDirty=true
  state.photo=true
  document.body.classList.add('photo');showCurrents()
  $('#shoot').hidden=false
  $('#capture').focus()
 }
 $('#back').onclick=()=>{
  if(action)return
  state.photo=false
  document.body.classList.remove('photo');showCurrents()
  $('#shoot').hidden=true
  choose(previousTool)
  $('#photo').focus()
 }
 $('#capture').onclick=()=>{
  renderBeach()
  canvas.toBlob(blob=>{
   if(!blob)return
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob)
   link.download='Estran-'+Date.now()+'.png'
   link.click()
   setTimeout(()=>URL.revokeObjectURL(link.href),30000)
  })
 }
 return state
}

// Filtered noise layers for surf, wind and rainfall. Created on user input only.
function shoreAudio(){
 const context=new AudioContext()
 const buffer=context.createBuffer(1,context.sampleRate*6,context.sampleRate)
 const samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const sources=[]
 const master=context.createGain()
 master.gain.value=0
 master.connect(context.destination)
 const surfPan=context.createStereoPanner?.(),streamPan=context.createStereoPanner?.()
 surfPan?.connect(master);streamPan?.connect(master)
 function layer(hz,offset,pan){
  const source=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain()
  source.buffer=buffer;source.loop=true
  filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.75
  gain.gain.value=0
  source.connect(filter).connect(gain).connect(pan||master)
  sources.push(source)
  source.start(0,offset)
  return gain.gain
 }
 const surf=layer(340,0,surfPan),stream=layer(1780,3,streamPan),wind=layer(125,2),rainfall=layer(4300,4)
 let nextMix=0
 return {resume:()=>context.resume(),stop(){
  master.disconnect()
  for(const source of sources){source.stop();source.disconnect()}
  context.close().catch(()=>{})
 },update(volume,cloud,rain){
  const t=context.currentTime
  master.gain.setTargetAtTime(volume,t,.05)
  if(t<nextMix)return
  nextMix=t+.09
  const mix=shoreMix()
  surfPan?.pan.setTargetAtTime(mix.surfPan,t,.12)
  streamPan?.pan.setTargetAtTime(mix.streamPan,t,.12)
  stream.setTargetAtTime(mix.streamGain*(.9+.1*sin(t*4.8)),t,.12)
  surf.setTargetAtTime(mix.surfGain*(.32+.16*sin(.88*t)+.06*sin(1.43*t)),t,.13)
  wind.setTargetAtTime(.14+cloud*(.38+.12*sin(.57*t)),t,.15)
  rainfall.setTargetAtTime(.19*rain,t,.1)
 }}
}
