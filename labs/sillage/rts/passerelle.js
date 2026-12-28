export function bridge(start,stop){
 const $=id=>document.getElementById(id)
 const pad=$('helm'),keys=new Set(),pointers=new Map()
 const aliases={KeyA:'left',KeyQ:'left',ArrowLeft:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'up',ArrowDown:'down',KeyW:'drive',KeyZ:'drive',Space:'fire'}
 let id=null,fired=false,boost=false
 const clear=()=>{fired=boost=false;keys.clear();pointers.clear()}
 function exit(){
  if(id==null)return
  id=null;clear();pad.hidden=true;document.body.classList.remove('flying');stop()
 }
 $('take').onclick=()=>{
  id=start()
  if(id==null)return
  pad.hidden=false;document.body.classList.add('flying')
 }
 $('release').onclick=exit
 for(const b of pad.querySelectorAll('[data-key]')){
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);pointers.set(e.pointerId,b.dataset.key);latch(b.dataset.key)}
  b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>pointers.delete(e.pointerId)
 }
 addEventListener('keydown',e=>{
  if(id==null)return
  if(e.code==='Escape')exit()
  if(aliases[e.code]){e.preventDefault();keys.add(e.code);latch(aliases[e.code])}
 })
 addEventListener('keyup',e=>keys.delete(e.code))
 addEventListener('blur',clear)
 function latch(k){if(k==='fire')fired=true;if(k==='drive')boost=true}
 function read(tick=false){
  if(id==null)return null
  const down=new Set([...pointers.values(),...[...keys].map(k=>aliases[k])])
  if(tick){
   const cmd={id,yaw:0,pitch:0,drive:+(boost||down.has('drive')),fire:fired||down.has('fire')}
   fired=boost=false
   return cmd
  }
  return {id,yaw:down.has('right')-down.has('left'),pitch:down.has('up')-down.has('down'),drive:+down.has('drive'),fire:down.has('fire')}
 }
 return {read,exit}
}
