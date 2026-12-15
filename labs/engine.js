'use strict'
window.engine20=(()=>{
 const beach=storagePrefix.startsWith('estran'),mobile=matchMedia('(pointer:coarse)').matches
 const prefs=storagePrefix+'engine-2',host=$('.studio'),settings=document.createElement('details')
 const art={
  engine:'M6 22Q1 13 9 7Q18 0 25 10Q30 17 25 23L6 22ZM11 18L21 10M8 13L10 14M15 9V11M23 16H21',
  lens:'M3 10L10 9L12 5H20L22 9L29 10L28 25L4 26ZM22 17A6 6 0 1 1 10 17A6 6 0 1 1 22 17',
  pages:'M7 6L23 4L26 26L9 28ZM6 10L10 9M6 16L11 15M7 22L11 21M14 11L20 10M14 16L21 15M15 21L19 20',
  tools:'M4 23L20 6Q24 1 28 7L27 11L11 27L3 29ZM7 20L13 25M18 8L24 14M13 14L7 6L4 9L9 16M19 19L25 25L28 22L22 16',
  undo:'M14 6L4 15L14 24L13 18Q24 16 28 26Q28 10 13 11Z',
  rotate:'M9 11Q16 3 23 10L19 13L29 15L28 4L25 7M22 21Q14 29 8 21L12 18L3 17L4 27L7 24'
 }
 const ink=k=>'<svg aria-hidden="true" viewBox="0 0 32 32"><path d="'+art[k]+'" fill="'+(beach?'#82d6cc':'#f3bf73')+'" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"/></svg>'
 settings.className='studio';settings.id='engineSettings'
 settings.innerHTML=`<summary>Affichage et installation</summary>
 <label>Au lancement <select id="bootMode"><option value="auto">Automatique</option><option value="gl">Éditeur WebGL</option><option value="gpu">Atelier WebGPU</option></select></label>
 <label>Objectif <select id="frameGoal"><option value="30">30 i/s</option><option value="60">60 i/s</option><option value="120">120 i/s</option></select></label>
 <p>Automatique privilégie WebGPU sur carte compatible. Les outils avancés restent accessibles dans l’éditeur WebGL.</p>
 <button id="installGame" hidden>Installer sur cet appareil</button>
 <output id="offlineInfo" role="status">Préparation du mode hors ligne…</output>`
 host.after(settings)
 for(const summary of document.querySelectorAll('.studio summary')){
  const key=summary.parentNode===settings?'engine':summary.parentNode===host?'pages':'lens'
  summary.insertAdjacentHTML('afterbegin',ink(key))
 }
 const mode=$('#bootMode'),goal=$('#frameGoal'),status=$('#offlineInfo'),install=$('#installGame')
 let stored={}
 try{stored=JSON.parse(localStorage.getItem(prefs))||{}}catch{}
 mode.value=['gl','gpu'].includes(stored.mode)?stored.mode:'auto'
 goal.value=String([30,60,120].includes(stored.rate)?stored.rate:mobile?30:60)
 mode.onchange=goal.onchange=()=>{
  try{localStorage.setItem(prefs,JSON.stringify({mode:mode.value,rate:+goal.value}))}catch{}
 }
 const step=()=>1000/((beach&&graphics.eco)||navigator.connection?.saveData?30:+goal.value)
 const back=$('#nativeView form button')
 back.innerHTML=ink('tools')+'<span>Tous les outils</span>'
 back.title='Éditeur complet WebGL'
 $('#gpuUndo').innerHTML=ink('undo')
 $('#gpuRedo').innerHTML=ink('undo')
 $('#gpuUndo').setAttribute('aria-label','Annuler')
 $('#gpuRotate').insertAdjacentHTML('afterbegin',ink('rotate'))
 const view=$('#nativeView')
 let interacted=false
 for(const event of ['pointerdown','keydown','wheel'])addEventListener(event,()=>{interacted=true},{once:true,passive:true})
 async function start(){
  if($('#openGPU').disabled||mode.value==='gl'||location.hash||navigator.connection?.saveData)return
  try{
   const adapter=await navigator.gpu?.requestAdapter()
   if(!adapter)return
   if(mode.value==='auto'&&(adapter.info?.isFallbackAdapter||/swiftshader|software|llvmpipe/i.test(adapter.info?.architecture||'')||beach&&graphics.eco))return
   if(beach&&mode.value==='auto'&&board?.diorama)return
   if(!beach)await district.ready
   if(interacted||document.querySelector('dialog[open]'))return
   $('#openGPU').click()
   const timer=setInterval(()=>{
    if(!view.open||$('#gpuState').textContent.startsWith('WebGPU')){clearInterval(timer);return}
    if(/interrompu|indisponible/.test($('#gpuState').textContent)){clearInterval(timer);view.close()}
   },350)
  }catch{}
 }
 addEventListener('beforeinstallprompt',e=>{
  e.preventDefault();install.hidden=false
  install.onclick=async()=>{await e.prompt();install.hidden=true}
 })
 if('serviceWorker' in navigator&&isSecureContext){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
   status.textContent='Disponible hors ligne · Installation depuis le menu du navigateur.'
  }).catch(()=>status.textContent='Hors ligne indisponible. Réessaie avec une connexion.')
 }else status.textContent='Le mode hors ligne nécessite HTTPS ou localhost.'
 start()
 return {step}
})()
