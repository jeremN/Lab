'use strict'
function simulation(){
 let worker=null,ready=false,busy=false,dirty=true,revision=0,buffer,watchdog
 const info=$('#solverInfo')
 const compute=$('#compute')
 if(compute){
  if(new URLSearchParams(location.search).get('gpu')==='0')compute.value='cpu'
  compute.onchange=invalidate
 }
 function fallback(){
  clearTimeout(watchdog)
  worker?.terminate()
  worker=null;ready=busy=false
  sea.spill=null
  info.textContent='Physique locale'
 }
 function invalidate(){
  revision++
  dirty=true
 }
 function finish(steps,changed){
  ticks+=steps
  if(ticks%6<steps)window.archSand?.check(.1)
  const impact=sea.pulse&&sea.waveBase&&sea.pulse.size>=3
  if(impact||ticks%30===0)settleBuildings(impact?steps/60:0,ticks%30===0)
  if(!sea.pulse)sea.waveBase=null
  if(ticks%600<steps&&!action)queueSave()
  controls()
  lab?.checkpoint()
  if(changed){updateGround(steps/60);follow()}
  else updateWater(steps/60)
 }
 function receive({data}){
  if(!worker)return
  clearTimeout(watchdog)
  busy=false
  buffer=data.buffer
  if(data.backend&&info.textContent!==data.backend)info.textContent=data.backend
  // A delayed reply must never undo a brush stroke, a load, or a pause.
  if(data.revision!==revision||paused||document.hidden||ambiance.photo||$('#library').open||action?.changed){
   dirty=true
   return
  }
  const cells=heights.length
  Shore.fields.forEach((name,i)=>sea[name].set(new Float32Array(buffer,i*cells*4,cells)))
  sea.pulse=data.pulse;sea.phase=data.phase;sea.waveTime=data.waveTime
  data.flows.forEach((flow,i)=>sea.pipes[i].flow=flow)
  finish(data.steps,data.changed)
 }
 function advance(dt){
  accumulator=Math.min(.3,accumulator+dt)
  const precise=graphics.level===3
  const batch=precise?3:6
  if(busy||accumulator<batch/60-1e-9)return
  // Stop at building inspection boundaries so collapsed structures are
  // reflected in the next substep, including at accelerated speeds.
  const steps=Math.min(30-ticks%30,12,batch*Math.floor((accumulator*60+1e-7)/batch))
  accumulator=Math.max(0,accumulator-steps/60)
  const {rain,drying}=ambiance
  if(ready){
   const seed=dirty?sea.seed():null
   buffer??=new ArrayBuffer(heights.length*4*Shore.fields.length)
   try{
    worker.postMessage({wind:sea.wind||0,resolution:window.nextProfile?.grid(),cpu:compute?.value==='cpu',seed,steps,precise,offset:ticks,rain,drying,storm:sea.storm,revision,buffer},[buffer])
    buffer=null;busy=true;dirty=false
    watchdog=setTimeout(fallback,5000)
    return
   }catch{fallback()}
  }
  finish(steps,sea.advance(steps,rain,drying,precise,ticks))
 }
 if(location.protocol!=='file:'&&typeof Worker!=='undefined'){
  try{
   worker=new Worker('physics-worker.js')
   worker.onmessage=receive
   worker.onerror=e=>{e.preventDefault();fallback()}
   worker.onmessageerror=fallback
   info.textContent='Physique en parallèle'
   ready=true
  }catch{fallback()}
 }else fallback()
 return {advance,invalidate,get busy(){return busy},get parallel(){return ready}}
}
