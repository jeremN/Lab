'use strict'
;(()=>{
 const intro=document.getElementById('arrival')
 const landscapes=document.getElementById('landscapes')
 const village=document.body.classList.contains('village')
 landscapes.onclick=()=>document.getElementById(village?'atlas':'beaches').click()
 const fail=()=>{
  intro.remove()
  const error=document.getElementById('error')
  error.hidden=false
  error.textContent='Chargement interrompu. Vérifie la connexion et la prise en charge de WebGL, puis recharge la page.'
 }
 const report=e=>{if(e.target instanceof HTMLScriptElement)fail()}
 window.addEventListener('error',report,true)
 window.firstScene=()=>{
  if(!intro.isConnected){window.firstScene=null;return}
  window.removeEventListener('error',report,true)
  window.firstScene=null;performance.mark('scene-ready')
  intro.classList.add('done')
  setTimeout(()=>intro.remove(),350)
 }
 document.addEventListener('DOMContentLoaded',()=>{
  if(!document.getElementById('tools').children.length)fail()
  else setTimeout(()=>intro.remove(),12000)
 })
})()
