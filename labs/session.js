'use strict'
// Keep the original keys and JSON formats. Never overwrite another tab's progress
// or a damaged file with the default world produced during startup.
window.LabSession=(()=>{
 const seen=new Map(),blocked=new Set(),damaged=new Set()
 const previous=k=>'lab-previous:'+k
 let toast,timeout
 function warn(text){
  if(!toast){
   toast=document.createElement('div')
   toast.setAttribute('role','status')
   toast.style.cssText='position:fixed;left:50%;transform:translateX(-50%);top:22%;max-width:90vw;width:max-content;background:#172b36;color:white;padding:12px 16px;border-radius:12px;z-index:2147483647;font:14px/1.4 system-ui;pointer-events:none'
   document.body.append(toast)
  }
  toast.hidden=false;toast.textContent=text
  clearTimeout(timeout);timeout=setTimeout(()=>toast.hidden=true,6500)
 }
 function parse(raw,valid){
  if(raw===null)return
  try{
   const data=JSON.parse(raw)
   if(data&&typeof data==='object'&&valid(data))return data
  }catch{}
 }
 function read(key,valid=()=>true){
  try{
   const raw=localStorage.getItem(key)
   seen.set(key,raw)
   if(raw===null)return
   const data=parse(raw,valid)
   if(data)return data
   const copy=localStorage.getItem(previous(key)),backup=parse(copy,valid)
   if(backup){
    warn('Sauvegarde illisible · reprise du dernier point valide.')
    damaged.add(key)
    return backup
   }
   const quarantine='lab-damaged:'+key
   if(localStorage.getItem(quarantine)===null){
    localStorage.setItem(quarantine,raw)
    damaged.add(key)
    warn('Sauvegarde illisible mise de côté · nouvelle session.')
    return
   }
   blocked.add(key)
   warn('Sauvegarde illisible conservée · cette session reste en mémoire.')
  }catch{blocked.add(key);warn('Stockage local indisponible · partie en mémoire.')}
 }
 function write(key,raw){
  if(blocked.has(key))return false
  try{
   const current=localStorage.getItem(key)
   if(current===raw){seen.set(key,raw);return true}
   if(seen.has(key)&&seen.get(key)!==current){
    warn('Sauvegarde modifiée ailleurs · recharge pour retrouver la dernière partie.')
    return false
   }
   try{localStorage.setItem(key,raw)}
   catch(error){
    // Only reclaim this slot's backup when the primary is known to be valid.
    if(error.name!=='QuotaExceededError'||!current||!seen.has(key)||damaged.has(key))throw error
    localStorage.removeItem(previous(key))
    localStorage.setItem(key,raw)
   }
   seen.set(key,raw)
   if(!damaged.delete(key)&&current&&current.length<900000){
    try{localStorage.setItem(previous(key),current)}catch{}
   }
   return true
  }catch{
   warn('Sauvegarde impossible · vérifie l’espace libre et les autorisations du navigateur.')
   return false
  }
 }
 return {read,write,warn}
})()
