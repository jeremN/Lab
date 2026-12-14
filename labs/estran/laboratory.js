'use strict'
// Loaded only on request. The game keeps its own save while a run is open.
function startLaboratory(){
 if(lab||action||ambiance.photo)return
 if(shoreView)beachMode(false)
 physics.invalidate()
 save()
 const prior={tool,paused,elapsed,ticks,accumulator,yaw,pitch,distance,centerX,centerZ,
  speed:$('#speed').value,arrows:$('#currents').checked,movement:$('#movement').value}
 const root=document.createElement('section')
 root.id='laboratory'
 root.innerHTML=`
 <div class="labHead">
  <div class="labName"><svg viewBox="0 0 32 32"><path d="M2 12q7-9 14 0t14 0M2 18q7-9 14 0t14 0M2 24q7-9 14 0t14 0"/></svg>
  <div>Estran <small>Laboratoire · 3.0</small></div></div>
  <button id="leaveLab" title="Retrouver ma plage sans appliquer l’expérience">← Atelier</button>
 </div>
 <div class="labSettings"><button id="labTide">Marée</button><button id="labSky">Ambiance</button>
 <button id="labHome" aria-label="Recentrer">${svg('home')}</button></div>
 <div class="labDeck">
  <div class="layers"><button data-map="plain">Plage</button><button data-map="flux">Courants</button><button data-map="wet">Humidité</button><button data-map="delta">Érosion</button></div>
  <div class="labPanel">
   <div class="labLine"><span id="labNote" role="status"></span><strong id="labTime"></strong></div>
   <input type="range" min="0" max="0" value="0" id="historyTime" aria-label="Historique de la simulation">
   <div class="labLine labButtons">
    <button id="labPlay">Pause</button>
    <select id="labSpeed" aria-label="Vitesse"><option value=".5">×0,5</option><option value="1">×1</option><option value="2">×2</option><option value="4">×4</option></select>
    <button id="replay">Accéléré</button><button id="video">Vidéo</button>
    <button id="applyLab" title="Appliquer cet instant à ma plage">Garder</button>
   </div>
  </div>
 </div>`
 document.body.append(root)
 document.body.classList.add('inLab')
 const entries=[],range=$('#historyTime'),note=$('#labNote'),play=$('#labPlay'),video=$('#video')
 const heat=new T.MeshBasicMaterial({vertexColors:true})
 let layer='plain',timer=null,recorder=null,recording=false,review=false,closed=false
 const available=!!(canvas.captureStream&&window.MediaRecorder)
 const legends={plain:'Copie de la plage · 1 point / 2 s',flux:'Flèches · sens et force du courant',wet:'Sable sec → bleu humide',delta:'Corail · perte / turquoise · dépôt'}
 function state(){
  return {...snapshot(),waveBase:sea.waveBase,pulse:sea.pulse&&{...sea.pulse},east:sea.east.slice(),south:sea.south.slice(),foam:froth.array.slice(),
   time:ticks-prior.ticks,ticks,elapsed,live:sea.live,climate:ambiance.capture(),storm:sea.storm}
 }
 const originalState=state()
 function refresh(){
  range.max=entries.length-1
  if(!review)range.value=range.max
  const seconds=review?entries[+range.value].time/60:(ticks-prior.ticks)/60
  $('#labTime').textContent=Math.floor(seconds/60)+':'+String(Math.floor(seconds%60)).padStart(2,'0')
  play.disabled=recording
  play.textContent=paused?'Reprendre':'Pause'
  range.disabled=recording||entries.length<2
  $('#replay').disabled=recording||entries.length<2
  video.disabled=!available||entries.length<2||recording
  for(const id of ['applyLab','labTide','labSky','labSpeed'])$('#'+id).disabled=recording
 }
 function checkpoint(){
  if(review||closed)return
  if(!entries.length||ticks-entries.at(-1).ticks>=120){
   if(entries.length>=32)entries.shift()
   entries.push(state())
  }
  refresh()
 }
 function paint(){
  if(layer!=='delta'&&layer!=='wet')return
  const base=originalState.h
  for(let i=0;i<heights.length;i++){
   if(layer==='wet'){
    const v=sea.moisture[i]
    colors.setXYZ(i,.93-.91*v,.68-.44*v,.35+.32*v)
   }else{
    const diff=heights[i]-base[i],k=Math.min(1,Math.abs(diff)*80)
    if(diff<0)colors.setXYZ(i,.055+.93*k,.11+.045*k,.13-.062*k)
    else colors.setXYZ(i,.055,.11+.8*k,.13+.52*k)
   }
  }
  colors.needsUpdate=true
 }
 function map(name){
  layer=name
  for(const b of root.querySelectorAll('[data-map]'))b.setAttribute('aria-pressed',String(b.dataset.map===name))
  note.textContent=legends[name]
  water.visible=name==='plain'||name==='flux'
  ground.material=water.visible?sand:heat
  $('#currents').checked=name==='flux'
  updateWater();requestDraw()
 }
 function install(entry){
  sea.live=$('#liveOcean').checked=entry.live
  $('#oceanOptions').hidden=!sea.live
  $('#level').max=sea.live?.46:.28;$('#level').min=-$('#level').max
  ticks=entry.ticks;elapsed=entry.elapsed;accumulator=0
  sea.storm=entry.storm
  ambiance.restoreClimate(entry.climate)
  restore(entry)
  sea.waveBase=entry.waveBase
  sea.pulse=entry.pulse&&{...entry.pulse}
  sea.east.set(entry.east);sea.south.set(entry.south)
  froth.array.set(entry.foam);froth.needsUpdate=true
  updateWater();requestDraw()
 }
 function freeze(value){
  if(paused!==value)$('#freeze').click()
  refresh()
 }
 function seek(i){
  if(closed)return
  review=true;range.value=i;freeze(true);install(entries[i]);refresh()
 }
 function stopReplay(){
  clearInterval(timer);timer=null
  if(recorder&&recorder.state!=='inactive')recorder.stop()
  recording=false
  if(!closed){$('#replay').textContent='Accéléré';refresh()}
 }
 function toggle(){
  if(recording)return
  stopReplay()
  if(review){
   entries.splice(+range.value+1)
   review=false
  }
  freeze(!paused)
 }
 function replay(){
  if(timer){stopReplay();return}
  let i=0
  seek(i)
  $('#replay').textContent='Arrêter'
  timer=setInterval(()=>{
   if(++i>=entries.length){stopReplay();return}
   seek(i)
  },220)
 }
 function exportVideo(){
  stopReplay()
  const mimeType=['video/webm;codecs=vp8','video/webm','video/mp4'].find(m=>MediaRecorder.isTypeSupported(m))
  let stream
  try{
   stream=canvas.captureStream(12)
   const writer=new MediaRecorder(stream,mimeType?{mimeType}:{})
   const chunks=[]
   recorder=writer
   writer.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)}
   writer.onstop=()=>{
    stream.getTracks().forEach(t=>t.stop())
    if(closed)return
    if(!chunks.length){note.textContent='Vidéo indisponible';return}
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob(chunks,{type:writer.mimeType}))
    link.download='Estran-'+Date.now()+(writer.mimeType.includes('mp4')?'.mp4':'.webm')
    link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
    note.textContent=legends[layer]
   }
   writer.onerror=()=>{stopReplay();note.textContent='Échec de l’enregistrement'}
   writer.start()
   recording=true;note.textContent='Export vidéo en cours…'
   replay()
  }catch{
   stream?.getTracks().forEach(t=>t.stop())
   stopReplay();note.textContent='Vidéo indisponible sur ce navigateur'
  }
 }
 function leave(keep=false){
  if(closed||action)return
  closed=true;stopReplay()
  const result=keep?state():originalState
  lab=null;physics.invalidate()
  document.body.classList.remove('inLab')
  root.remove()
  heat.dispose();ground.material=sand;water.visible=true
  $('#currents').checked=prior.arrows
  $('#speed').value=prior.speed;$('#movement').value=prior.movement
  install(result)
  if(keep)remember(originalState)
  else accumulator=prior.accumulator
  if(paused!==prior.paused)$('#freeze').click()
  yaw=prior.yaw;pitch=prior.pitch;distance=prior.distance
  centerX=prior.centerX;centerZ=prior.centerZ
  choose(prior.tool);cameraView()
  save()
  if(location.hash==='#laboratoire')history.replaceState(null,'',location.pathname+location.search)
 }
 lab={paint,checkpoint,toggle,leave,get recording(){return recording}}
 $('#movement').value='rotate'
 choose('orbit')
 if(camera.aspect>1)distance=Math.min(board?44:30,distance*1.17)
 cameraView()
 $('#labSpeed').value=prior.speed
 $('#labSpeed').onchange=e=>$('#speed').value=e.target.value
 $('#leaveLab').onclick=()=>leave()
 $('#applyLab').onclick=()=>leave(true)
 $('#labHome').onclick=()=>$('#home').click()
 $('#labTide').onclick=()=>{stopReplay();$('#sea').click()}
 $('#labSky').onclick=()=>{stopReplay();$('#sky').click()}
 play.onclick=toggle
 range.oninput=()=>{const index=+range.value;stopReplay();seek(index)}
 $('#replay').onclick=replay
 video.onclick=exportVideo
 if(!available)video.title='Enregistrement vidéo indisponible dans ce navigateur'
 for(const b of root.querySelectorAll('[data-map]'))b.onclick=()=>map(b.dataset.map)
 map('plain');checkpoint()
}
