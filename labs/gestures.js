'use strict'
// Keep a point on the horizontal working plane under the gesture's centre.
function mapGestures(canvas,project,move,orbit,draws,commit,cancel,begin){
 const active=new Map(),ns='http://www.w3.org/2000/svg'
 const overlay=document.createElementNS(ns,'svg'),line=document.createElementNS(ns,'polyline')
 overlay.id='strokePreview';overlay.setAttribute('aria-hidden','true')
 overlay.append(line);canvas.after(overlay)
 let guide=null,start=null,path=[],multi=false
 function clear(){guide?.clear();guide=null;start=null;path=[];line.removeAttribute('points')}
 function pair(){
  const [a,b]=active.values(),dx=b.clientX-a.clientX,dy=b.clientY-a.clientY
  return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,r:Math.max(14,Math.hypot(dx,dy)),angle:Math.atan2(dy,dx)}
 }
 function transform(a,b){
  const before=project(a.x,a.y)
  orbit(b.angle-a.angle,0,a.r/b.r)
  const after=project(b.x,b.y)
  move(before.x-after.x,before.z-after.z)
 }
 function append(e){
  const p=path.at(-1)
  if(p&&Math.hypot(p.clientX-e.clientX,p.clientY-e.clientY)<4)return
  if(path.length>=512)path=path.filter((_,i)=>i%2===0)
  path.push(e)
  line.setAttribute('points',path.map(q=>q.clientX+','+q.clientY).join(' '))
 }
 canvas.onpointerdown=e=>{
  if(active.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  active.set(e.pointerId,e)
  if(active.size>1){multi=true;clear();cancel();return}
  start=e
  if(!e.shiftKey&&e.button===0){
   if(draws())append(e)
   else guide=begin?.(overlay,e)
  }
 }
 canvas.onpointermove=e=>{
  const prev=active.get(e.pointerId)
  if(!prev)return
  const old=active.size===2?pair():null
  active.set(e.pointerId,e)
  if(old){transform(old,pair());return}
  if(multi){
   // Continue panning with the remaining finger. Never place an object on release.
   const a=project(prev.clientX,prev.clientY),b=project(e.clientX,e.clientY)
   move(a.x-b.x,a.z-b.z)
   return
  }
  if(!start)return
  if(guide){guide.update(e);return}
  if(path.length){append(e);return}
  if(start.shiftKey||start.button!==0){
   const a=project(prev.clientX,prev.clientY),b=project(e.clientX,e.clientY)
   move(a.x-b.x,a.z-b.z)
  }else orbit((prev.clientX-e.clientX)*.009,(e.clientY-prev.clientY)*.008,1)
 }
 function release(e){
  if(!active.delete(e.pointerId))return
  clear()
  if(!active.size)multi=false
 }
 function interrupt(){
  if(!active.size)return
  active.clear();multi=false;clear();cancel()
 }
 addEventListener('blur',interrupt)
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(active.has(e.pointerId))interrupt()}
 canvas.onpointerup=e=>{
  const valid=start&&start.pointerId===e.pointerId&&!multi&&!start.shiftKey&&start.button===0
  if(valid&&path.length)append(e)
  const samples=valid&&path.length>1?path:null
  const tap=valid&&Math.hypot(e.clientX-start.clientX,e.clientY-start.clientY)<=7
  const placement=valid&&guide
  release(e)
  if(placement)placement.finish(e)
  else if(samples||tap)commit(e,samples)
 }
 canvas.onwheel=e=>{
  e.preventDefault()
  if(active.size)return
  const p={x:e.clientX,y:e.clientY,r:1,angle:0}
  transform(p,{...p,r:Math.exp(-e.deltaY*.0012)})
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 return ()=>{
  removeEventListener('blur',interrupt)
  overlay.remove()
  canvas.onpointerdown=canvas.onpointerup=canvas.onpointermove=canvas.onpointercancel=null
  canvas.onlostpointercapture=canvas.onwheel=canvas.oncontextmenu=null
 }
}
