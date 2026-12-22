import {tape,framing} from './recorder.js'
const $=id=>document.getElementById(id)
export function projector(load){
 const dialog=$('rush'),out=$('rushCanvas'),ctx=out.getContext('2d'),seek=$('seek'),play=$('roll')
 const view=$('mount'),speed=$('rate'),zoom=$('focal'),status=$('rushStatus')
 let running=false,index=0,yaw=.4,prev,drawFrame,request,drag
 function pause(){running=false;play.textContent='Lire';cancelAnimationFrame(request)}
 function draw(){
  if(!dialog.open||!drawFrame)return
  const f=tape.at(index)
  const camera=framing(f,view.value,innerWidth/innerHeight,yaw)
  const layer=drawFrame(f,camera,+zoom.value/100)
  if(layer.width!==out.width||layer.height!==out.height){out.width=layer.width;out.height=layer.height}
  const sky=$('sky'),k=Math.max(out.width/sky.width,out.height/sky.height)
  ctx.fillStyle='#040814';ctx.fillRect(0,0,out.width,out.height)
  ctx.drawImage(sky,(out.width-k*sky.width)/2,(out.height-k*sky.height)/2,sky.width*k,sky.height*k)
  ctx.drawImage(layer,0,0)
  seek.value=Math.round(index)
  status.textContent=camera.label+' · '+(f.time-tape.at(tape.length-1).time).toFixed(2)+' s'
 }
 function tick(now){
  if(!running||!dialog.open)return
  const last=Math.round(index)
  index=Math.min(tape.length-1,index+Math.min(150,now-prev)*.024*Number(speed.value));prev=now
  if(last!==Math.round(index))draw()
  if(index>=tape.length-1)pause()
  else request=requestAnimationFrame(tick)
 }
 play.onclick=()=>{
  if(running)return pause()
  if(index>=tape.length-1)index=0
  running=true;prev=performance.now();play.textContent='Pause';request=requestAnimationFrame(tick)
 }
 seek.oninput=()=>{pause();index=+seek.value;draw()}
 view.onchange=zoom.oninput=draw
 out.onpointerdown=e=>{drag=e.clientX;out.setPointerCapture(e.pointerId)}
 out.onpointermove=e=>{
  if(drag==null)return
  view.value='orbit';yaw+=(e.clientX-drag)*5/innerWidth;drag=e.clientX;draw()
 }
 out.onlostpointercapture=()=>drag=null
 $('rushReturn').onclick=()=>dialog.close()
 $('rushAlbum').onclick=e=>labAlbum(e.currentTarget,out,'Sillage')
 $('rushSave').onclick=()=>{
  const link=document.createElement('a')
  link.download='Sillage-'+Date.now()+'.png';link.href=out.toDataURL();link.click()
 }
 addEventListener('resize',draw)
 dialog.onclose=()=>{pause();drawFrame=null;out.width=out.height=1}
 return async()=>{
  dialog.showModal()
  status.textContent='Ouverture de la caméra…'
  seek.max=index=tape.length-1
  play.disabled=seek.disabled=tape.length<2
  $('rushSave').disabled=$('rushAlbum').disabled=true
  try{
   const render=await load()
   if(!dialog.open)return
   drawFrame=render;draw()
   $('rushSave').disabled=$('rushAlbum').disabled=false
  }catch(e){pause();drawFrame=null;status.textContent='Vue 3D indisponible';console.warn(e)}
 }
}
