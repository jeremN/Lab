// Floor plan in station coordinates. Leave clearance around the door frames,
// the machinery on the back wall and the consoles on the sides.
export function accessible(x,z){
 const u=Math.abs(x),v=Math.abs(z),d=Math.abs(v-5)
 return u<1.53&&v<9 || u<2.65&&d<1.05 ||
  u>=2.6&&u<7.36&&d<2.6&&(u<6.9||d<1.18)
}
export function walk(pos,yaw,side,forward,dt){
 const scale=3.65*Math.min(.05,dt)/Math.max(1,Math.hypot(side,forward))
 const x=pos.x+(side*Math.cos(yaw)-forward*Math.sin(yaw))*scale
 const z=pos.z-(side*Math.sin(yaw)+forward*Math.cos(yaw))*scale
 if(accessible(x,pos.z))pos.x=x
 if(accessible(pos.x,z))pos.z=z
 return Math.abs(pos.x)<2.6?-1:(pos.x>0?1:0)+(pos.z>0?2:0)
}
export function pedestrian(canvas,camera,orientation,render,notify){
 const pad=canvas.parentElement.querySelector('#walkPad'),keys=new Set()
 const dot=pad.firstElementChild
 let frame=0,last=0,active=false,stick=null,room
 function tick(now){
  frame=0
  if(!active)return
  const dt=last?(now-last)/1000:0
  last=now
  const side=(stick?.x||0)+Number(keys.has('KeyD'))-Number(keys.has('KeyA'))
  const forward=(stick?.y||0)+Number(keys.has('KeyW'))-Number(keys.has('KeyS'))+Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown'))
  const yaw=orientation((Number(keys.has('ArrowLeft'))-Number(keys.has('ArrowRight')))*dt*2)
  const next=walk(camera.position,yaw,side,forward,dt)
  if(next!==room){room=next;notify(room)}
  render()
  if(keys.size||stick)frame=requestAnimationFrame(tick)
  else last=0
 }
 function wake(){if(active&&!frame)frame=requestAnimationFrame(tick)}
 function release(){
  stick=null;dot.style.transform=''
 }
 function stop(){
  keys.clear();release();last=0;cancelAnimationFrame(frame);frame=0
 }
 function key(e){
  if(!active||!['KeyA','KeyW','KeyD','KeyS','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))return
  e.preventDefault()
  if(e.type==='keydown')keys.add(e.code)
  else keys.delete(e.code)
  wake()
 }
 function pointer(e){
  if(stick?.id!==e.pointerId)return
  const b=pad.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=b.top+b.height/2-e.clientY
  const length=Math.max(29,Math.hypot(x,y))
  stick.x=x/length;stick.y=y/length
  dot.style.transform='translate('+stick.x*29+'px,'+(-stick.y*29)+'px)'
  wake()
 }
 pad.onpointerdown=e=>{
  if(stick)return
  pad.setPointerCapture(e.pointerId);stick={id:e.pointerId,x:0,y:0};pointer(e)
 }
 pad.onpointermove=pointer
 pad.onlostpointercapture=pad.onpointercancel=e=>{if(stick?.id===e.pointerId)release()}
 addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',stop)
 document.addEventListener('visibilitychange',stop)
 return {
  set(on){stop();active=on;pad.hidden=!on;room=undefined;wake()},
  dispose(){
   stop();removeEventListener('keydown',key);removeEventListener('keyup',key)
   removeEventListener('blur',stop);document.removeEventListener('visibilitychange',stop)
  }
 }
}
