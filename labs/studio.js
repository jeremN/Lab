'use strict'
// The five most recent checkpoints are separate from the named gallery.
// Store the last known save BEFORE replacing it. No network request.
window.studioNext=(()=>{
 const beach=storagePrefix.startsWith('estran'),menu=$(beach?'#help':'#book')
 const panel=document.createElement('details')
 panel.className='studio'
 panel.innerHTML=`<summary>Historique et comparaison</summary>
 <p>Sauvegardes automatiques sur cet appareil</p><div class="slots"></div>
 <button id="immerse">Masquer les outils</button>
 <button id="markImage">Garder cette vue</button>
 <button id="seeChanges" disabled>Comparer avec la vue actuelle</button>
 <button id="keepPhoto">Album du Lab</button>
 <button id="stressTest">Tester une scène dense</button>
 <output role="status"></output>`
 menu.querySelector('h2').after(panel)
 const notice=panel.querySelector('output'),slots=panel.querySelector('.slots')
 const compare=document.createElement('dialog')
 compare.id='comparison'
 compare.innerHTML=`<img alt="Après"><img alt="Avant"><div><span>Avant</span>
 <input aria-label="Séparation avant et après" type="range" min="0" max="100" value="50"><span>Après</span>
 <button aria-label="Fermer">×</button></div>`
 document.body.append(compare)
 const slider=compare.querySelector('input'),[after,prior]=compare.querySelectorAll('img')
 slider.oninput=()=>prior.style.clipPath='inset(0 '+(100-slider.value)+'% 0 0)'
 slider.oninput()
 compare.querySelector('button').onclick=()=>compare.close()
 function capture(){
  if(beach)renderBeach()
  else painter()
  return canvas.toDataURL('image/webp',.94)
 }
 $('#keepPhoto').onclick=e=>{
  if(beach)renderBeach()
  else painter()
  labAlbum(e.currentTarget,canvas,beach?'Estran':document.querySelector('#council')?'Faubourgs':'Clairière')
 }
 $('#markImage').onclick=()=>{
  prior.src=capture();$('#seeChanges').disabled=false
  notice.textContent='Vue gardée pour cette session. Modifie la scène, puis reviens ici.'
 }
 $('#seeChanges').onclick=()=>{after.src=capture();compare.showModal()}
 compare.onclose=()=>after.removeAttribute('src')
 let db,last=0
 function open(){
  return db??=new Promise((resolve,reject)=>{
   const q=indexedDB.open(storagePrefix+'history',1)
   q.onupgradeneeded=()=>q.result.createObjectStore('states',{autoIncrement:true})
   q.onsuccess=()=>resolve(q.result)
   q.onerror=reject
  })
 }
 async function archive(raw,force=false){
  try{
   const previous=localStorage.getItem(key),now=Date.now()
   if(!previous||previous===raw||(!force&&now-last<15000))return
   last=now
   const store=(await open()).transaction('states','readwrite').objectStore('states')
   store.add({raw:previous,date:now})
   const request=store.getAllKeys()
   request.onsuccess=()=>{for(const id of request.result.slice(0,-5))store.delete(id)}
   store.transaction.onabort=()=>notice.textContent='Historique indisponible sur cet appareil.'
  }catch{notice.textContent='Historique indisponible sur cet appareil.'}
 }
 async function history(){
  try{
   const request=(await open()).transaction('states').objectStore('states').getAll()
   request.onsuccess=()=>{
    slots.replaceChildren()
    if(!request.result.length)slots.textContent='Aucun point de restauration pour le moment.'
    for(const entry of request.result.reverse()){
     const button=document.createElement('button')
     button.textContent='Restaurer · '+new Date(entry.date).toLocaleString('fr-FR')
     button.onclick=()=>{
      try{
       const data=JSON.parse(entry.raw)
       if(beach){
        const valid=readBeach({...data,format:'estran-1'})
        const before=snapshot()
        archive(entry.raw,true);restore(valid);remember(before)
       }else{
        const valid=readVillage({format:'clairiere-2',village:data})
        const before=copy()
        archive(entry.raw,true);state=valid;load();center();record(before)
       }
       menu.close();save()
      }catch{notice.textContent='Cette sauvegarde est illisible.'}
     }
     slots.append(button)
    }
   }
  }catch{slots.textContent='Historique indisponible.'}
 }
 panel.ontoggle=()=>{if(panel.open)history()}
 $('#stressTest').onclick=async e=>{
  const button=e.currentTarget
  button.disabled=true;notice.textContent='Mesure de 12 000 instances…'
  const test=new T.Scene(),eye=new T.OrthographicCamera(-62,62,54,-54,.1,360)
  const geo=new T.IcosahedronGeometry(1,1),mat=new T.MeshNormalMaterial(),mesh=new T.InstancedMesh(geo,mat,12000)
  const target=new T.WebGLRenderTarget(640,480),back=renderer.getRenderTarget()
  const transform=new T.Matrix4(),pixel=new Uint8Array(4)
  for(let i=0;i<12000;i++)mesh.setMatrixAt(i,transform.makeTranslation(i%120-60,Math.floor(i/120)-50,Math.sin(i)*3))
  eye.position.z=120;test.add(mesh)
  const samples=[]
  try{
   for(let i=0;i<6;i++){
    await new Promise(resolve=>setTimeout(resolve,16))
    const start=performance.now()
    mesh.rotation.y=.035*i;renderer.setRenderTarget(target);renderer.render(test,eye)
    renderer.readRenderTargetPixels(target,320,240,1,1,pixel);renderer.setRenderTarget(back)
    if(i)samples.push(performance.now()-start)
    if(samples[0]>500)break
   }
   samples.sort((a,b)=>a-b)
   notice.textContent='WebGL · 960 000 triangles à 640 × 480 · médiane '+samples[samples.length>>1].toFixed(1)+' ms'
  }finally{renderer.setRenderTarget(back);mesh.dispose();geo.dispose();mat.dispose();target.dispose();button.disabled=false}
 }
 const resume=document.createElement('button')
 resume.id='studioBack';resume.textContent='Retour aux outils'
 document.body.append(resume)
 let lastTool
 $('#immerse').onclick=()=>{
  lastTool=tool;choose(beach?'orbit':'Vue')
  menu.close();document.body.classList.add('immersiveStudio')
 }
 resume.onclick=()=>{document.body.classList.remove('immersiveStudio');choose(lastTool)}
 addEventListener('keydown',e=>{
  if(e.key==='Escape'&&document.body.classList.contains('immersiveStudio'))resume.click()
 })
 let lastInput=performance.now()
 const activity=()=>{lastInput=performance.now()}
 for(const event of ['pointermove','pointerdown','pointerup','wheel','keydown','visibilitychange'])
  addEventListener(event,activity,{capture:true,passive:true})
 const compact=navigator.connection?.saveData
 const touchDevice=matchMedia('(pointer:coarse)').matches
 const idle=()=>!!(compact||touchDevice||(beach?graphics.eco:low))&&performance.now()-lastInput>(touchDevice?4500:7000)
 return {archive,history,idle}
})()
