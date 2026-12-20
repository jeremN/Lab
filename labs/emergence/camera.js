import {inspectModels} from './showroom.js'
// Camera presets leave the simulation clock, season and selection untouched.
export function orbitStep(angle,seconds){
 return (angle+Math.min(.1,Math.max(0,seconds))*.105)%(Math.PI*2)
}
export function cameraMode(dialog,s,canvas,spatial,invalidate,stop){
 const find=id=>dialog.querySelector('#'+id)
 const open=find('cinematic'),bar=find('filmBar'),spin=find('spin'),light=find('lighting')
 let saved=null
 open.hidden=!spatial
 function rotate(active){
  s.rotating=active
  spin.setAttribute('aria-pressed',String(active))
  spin.textContent=active?'Pause':'Tourner'
 }
 function exit(){
  if(!saved)return
  Object.assign(s,saved)
  saved=null
  rotate(false)
  s.lighting=''
  bar.hidden=true
  dialog.classList.remove('filming')
  if(dialog.open)open.focus({preventScroll:true})
  invalidate()
 }
 open.onclick=()=>{
  stop()
  const {lon,lat,zoom,pitch,bearing}=s
  saved={lon,lat,zoom,pitch,bearing}
  dialog.classList.add('filming')
  bar.hidden=false
  light.value=s.lighting='auto'
  rotate(false)
  light.focus()
  invalidate()
 }
 const models=find('models')
 if(models)models.onclick=()=>{rotate(false);inspectModels()}
 spin.onclick=()=>rotate(!s.rotating)
 light.onchange=()=>{s.lighting=light.value;invalidate()}
 find('leaveFilm').onclick=exit
 find('filmAngle').onclick=()=>{s.pitch=s.pitch===.76?1.06:s.pitch===1.06?0:.76;invalidate()}
 dialog.oncancel=e=>{if(saved){e.preventDefault();exit()}}
 canvas.addEventListener('pointerdown',()=>rotate(false),{signal:dialog.controlsAbort.signal})
 return exit
}
