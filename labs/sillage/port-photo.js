// The viewport remains the live dock. A transparent dialog catches gestures
// so moving the camera cannot select a weapon or start a mission.
export function photoRig(T,canvas,request){
 const $=id=>document.getElementById(id)
 const dialog=$('portCamera'),area=$('portGestures'),touches=new Map()
 const aim=new T.Vector3(),offset=new T.Vector3(),orbit=new T.Spherical(),axis=new T.Vector3()
 let start=true,base=1,pending=false,prior
 function reset(){start=true;touches.clear();request()}
 let tour=false
 function open(guide=false){
  tour=guide===true
  document.body.classList.toggle('tour30',tour)
  $('tourBar').hidden=!tour
  prior=document.activeElement
  $('buildStage').value=100
  $('buildLabel').hidden=tour||$('quays').selectedIndex<2
  document.body.classList.add('portPhoto')
  dialog.showModal();reset()
 }
 for(const id of ['portLens','bayLens'])$(id).onclick=open
 dialog.onclose=()=>{tour=false;document.body.classList.remove('tour30');document.body.classList.remove('portPhoto');reset();prior?.focus()}
 $('buildStage').oninput=request
 $('resetLens').onclick=reset
 $('capturePort').onclick=()=>{pending=true;request()}
 function pan(dx,dy){
  aim.addScaledVector(axis.set(Math.cos(orbit.theta),0,-Math.sin(orbit.theta)),-dx*orbit.radius/innerHeight*.6)
  aim.y+=dy*orbit.radius/innerHeight*.6
 }
 function zoom(mult){orbit.radius=Math.min(base*4,Math.max(base*.025,orbit.radius*mult));request()}
 area.onpointerdown=e=>{area.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)}
 area.onlostpointercapture=e=>touches.delete(e.pointerId)
 area.oncontextmenu=e=>e.preventDefault()
 area.onpointermove=e=>{
  const last=touches.get(e.pointerId)
  if(!last||start)return
  const dx=e.clientX-last.clientX,dy=e.clientY-last.clientY
  const other=[...touches.values()].find(x=>x.pointerId!==e.pointerId)
  if(other){
   const dist=x=>Math.max(14,Math.hypot(x.clientX-other.clientX,x.clientY-other.clientY))
   pan(dx/2,dy/2);zoom(dist(last)/dist(e))
  }else if(e.shiftKey||e.buttons===2||$('slideLens').checked)pan(dx,dy)
  else{
   orbit.theta-=dx*4/innerWidth
   orbit.phi+=dy*3/innerHeight;orbit.makeSafe()
   orbit.phi=Math.min(Math.PI-.02,Math.max(.02,orbit.phi))
  }
  touches.set(e.pointerId,e);request()
 }
 area.onwheel=e=>{e.preventDefault();zoom(Math.exp(.001*e.deltaY))}
 $('nearLens').onclick=()=>zoom(.75)
 $('farLens').onclick=()=>zoom(1.33)
 return {
  guide:()=>open(true),get guided(){return tour&&dialog.open},get open(){return dialog.open},
  get progress(){return dialog.open?Number($('buildStage').value)/100:1},
  frame(camera,focus){
   if(!dialog.open)return
   if(start){
    base=camera.position.distanceTo(focus)
    camera.getWorldDirection(aim).multiplyScalar(base).add(camera.position)
    orbit.setFromVector3(offset.subVectors(camera.position,aim));start=false
   }
   camera.position.copy(aim).add(offset.setFromSpherical(orbit));camera.lookAt(aim)
  },
  after(){
   if(!pending)return
   pending=false
   canvas.toBlob(blob=>{
    if(!blob)return
    const a=document.createElement('a');a.href=URL.createObjectURL(blob)
    a.download='Sillage-'+$('site').value+'-'+Date.now()+'.png';a.click()
    setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   })
  }
 }
}
