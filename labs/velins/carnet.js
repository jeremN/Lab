const menu=$('dialog')
$('#book').onclick=()=>menu.showModal()
$('#close').onclick=()=>menu.close()
tableaux.forEach(([name],i)=>{
 const a=document.createElement('a')
 a.textContent=(i+1)+' · '+name
 a.href='?v='+(i+1)
 if(i===id)a.setAttribute('aria-current','page')
 $('#pages').append(a)
})
$('#season').value=String(saison)
$('#season').onchange=e=>{
 saison=Number(e.target.value)
 try{localStorage.velinsSaison=saison}catch{}
}
$('#wide').onclick=async()=>{
 menu.close()
 if(!contemple)togglePlay()
 if(document.fullscreenElement)await document.exitFullscreen()
 else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen()
 else document.body.classList.toggle('plein')
}
const record=$('#record')
record.disabled=!window.MediaRecorder||!cv.captureStream
if(record.disabled)record.textContent='Vidéo non compatible'
let recorder
record.onclick=()=>{
 const chunks=[],stream=cv.captureStream(30)
 try{
  recorder=new MediaRecorder(stream)
 }catch{
  stream.getTracks().forEach(t=>t.stop())
  record.textContent='Vidéo non compatible';return
 }
 const video=recorder,playing=contemple
 record.disabled=true
 video.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
 video.onstop=()=>{
  stream.getTracks().forEach(t=>t.stop())
  if(chunks.length){
   const a=document.createElement('a')
   a.href=URL.createObjectURL(new Blob(chunks,{type:video.mimeType}))
   a.download=titre+(video.mimeType.includes('mp4')?'.mp4':'.webm')
   a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
  }
  if(!playing&&contemple)togglePlay()
  record.disabled=false;$('#book').textContent='Carnet'
 }
 if(!playing)togglePlay()
 cycle=0;menu.close();video.start()
 $('#book').textContent='● 15 s'
 setTimeout(()=>{if(video.state==='recording')video.stop()},15000)
}
addEventListener('pagehide',()=>{if(recorder?.state==='recording')recorder.stop()})
