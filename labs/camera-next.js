'use strict'
window.cameraNext=(()=>{
 const beach=storagePrefix.startsWith('estran'),name=beach?'Estran':'Clairière'
 const host=$('.studio'),panel=document.createElement('details')
 panel.className='studio'
 panel.innerHTML=`<summary>Photo et accéléré</summary>
 <label>Décalage de mise au point <input id="focusShift" type="range" min="-6" max="6" step=".1" value="0"></label>
 <label>Flou <input id="filmBlur" type="range" min="0" max="1.5" step=".1" value=".8"></label>
 <button id="still4k">Exporter en 4K · PNG</button>
 <button id="filmStart">Démarrer un accéléré</button>
 <button id="filmSave" disabled>Exporter la vidéo</button>
 <output role="status">Une image par modification, jusqu’à 120 vues. Appuie à deux doigts pour afficher les raccourcis.</output>`
 host.after(panel)
 const notice=panel.querySelector('output')
 let filming=false,pending,exporting=false
 const frames=[]
 const draw=()=>beach?renderBeach():painter()
 function download(blob,ext){
  if(!blob){notice.textContent='Export indisponible sur cet appareil.';return}
  const link=document.createElement('a')
  link.download=name+'-'+Date.now()+'.'+ext;link.href=URL.createObjectURL(blob)
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 function photo(){
  const ratio=renderer.getPixelRatio(),old=renderer.getSize(new T.Vector2())
  const portrait=innerHeight>innerWidth,w=portrait?2160:3840,h=portrait?3840:2160
  const eye=beach?camera:walking?visitor:camera,previous=eye.clone()
  try{
   exporting=true
   if(eye.isPerspectiveCamera)eye.aspect=w/h
   else{eye.right=eye.top*w/h;eye.left=-eye.right}
   eye.updateProjectionMatrix()
   renderer.setPixelRatio(1);renderer.setSize(w,h,false)
   if(renderer.getContext().drawingBufferWidth!==w||renderer.getContext().drawingBufferHeight!==h)throw Error()
   draw()
   canvas.toBlob(b=>{download(b,'png');if(b)notice.textContent=w+' × '+h+' pixels · PNG'})
  }catch{notice.textContent='Définition 4K indisponible sur cet appareil.'}
  finally{
   exporting=false
   eye.copy(previous,false);renderer.setSize(old.x,old.y,false);renderer.setPixelRatio(ratio)
   draw()
  }
 }
 $('#still4k').onclick=photo
 function snap(){
  if(!filming||frames.length>=120)return
  const c=document.createElement('canvas'),source=gpuView.active?$('#gpuCanvas'):canvas
  if(!gpuView.active)draw()
  c.width=frames[0]?.width||Math.min(960,canvas.width)
  c.height=frames[0]?.height||Math.min(960,Math.round(c.width*canvas.height/canvas.width))
  if(!frames.length){
   c.width=Math.max(2,2*Math.round(c.height*canvas.width/canvas.height/2))
   c.height=Math.max(2,2*Math.round(c.height/2))
  }
  c.getContext('2d').drawImage(source,0,0,c.width,c.height)
  frames.push({width:c.width,height:c.height,src:c.toDataURL('image/webp',.84)})
  $('#filmSave').disabled=frames.length<2
  notice.textContent=frames.length+' / 120 vues enregistrées'
  if(frames.length===120)stop()
 }
 function stop(){filming=false;$('#filmStart').textContent='Nouvel accéléré'}
 $('#filmStart').onclick=()=>{
  if(filming){stop();return}
  clearTimeout(pending);frames.length=0;filming=true;$('#filmStart').textContent='Arrêter la prise de vues';snap()
  panel.closest('dialog').close()
 }
 function changed(){
  if(!filming)return
  clearTimeout(pending);pending=setTimeout(snap,125)
 }
 $('#filmSave').onclick=async()=>{
  stop()
  const c=document.createElement('canvas'),ctx=c.getContext('2d')
  c.width=frames[0].width;c.height=frames[0].height
  let stream
  $('#filmStart').disabled=$('#filmSave').disabled=true
  try{
   stream=c.captureStream(12)
   const recorder=new MediaRecorder(stream),chunks=[]
   recorder.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   recorder.onstop=()=>{download(new Blob(chunks,{type:recorder.mimeType}),recorder.mimeType.includes('mp4')?'mp4':'webm')}
   recorder.start()
   for(const [i,frame] of frames.entries()){
    const img=new Image();img.src=frame.src;await img.decode()
    ctx.drawImage(img,0,0);notice.textContent='Encodage · '+(i+1)+' / '+frames.length
    await new Promise(resolve=>setTimeout(resolve,135))
   }
   recorder.stop()
  }catch{notice.textContent='Export vidéo indisponible.'}
  finally{
   stream?.getTracks().forEach(t=>t.stop())
   $('#filmStart').disabled=$('#filmSave').disabled=false
  }
 }
 if(!window.MediaRecorder||!canvas.captureStream){$('#filmStart').disabled=true;notice.textContent='Enregistrement vidéo non pris en charge.'}
 const bar=document.createElement('div')
 bar.id='quickNext';bar.hidden=true;document.body.append(bar)
 for(const k of (beach?['orbit','add','dig','tamp','wall']:['Vue','Bâtir','Tracer','Jardin','Ajuster'])){
  const b=document.createElement('button');b.textContent=beach?tools[k]:k
  b.onclick=()=>{choose(k);bar.hidden=true};bar.append(b)
 }
 const taps=new Map()
 let pair
 canvas.addEventListener('pointerdown',e=>{
  bar.hidden=true
  if(e.pointerType!=='touch')return
  taps.set(e.pointerId,e)
  pair=taps.size===2?{t:performance.now(),x:e.clientX,y:e.clientY}:null
 })
 canvas.addEventListener('pointermove',e=>{
  const a=taps.get(e.pointerId)
  if(a&&Math.hypot(a.clientX-e.clientX,a.clientY-e.clientY)>9)pair=null
 })
 for(const key of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(key,e=>{
  if(!taps.delete(e.pointerId))return
  if(key!=='pointerup')pair=null
  if(!taps.size&&pair&&performance.now()-pair.t<320){
   bar.hidden=false
   bar.style.left=clamp(pair.x-bar.offsetWidth/2,5,innerWidth-bar.offsetWidth-5)+'px'
   bar.style.top=clamp(pair.y-76,8,innerHeight-bar.offsetHeight-8)+'px'
  }
 })
 return {changed,get exporting(){return exporting},get focus(){return Number($('#focusShift').value)},get blur(){return Number($('#filmBlur').value)}}
})()
