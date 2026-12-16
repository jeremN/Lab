'use strict'
// One album per Lab installation. Store only explicitly requested captures.
window.labAlbum=(()=>{
 const dbName='lab-photos-'+new URL('../',document.currentScript.src).pathname
 let connection
 function database(){
  return connection??=new Promise((resolve,reject)=>{
   const q=indexedDB.open(dbName,1)
   q.onupgradeneeded=()=>q.result.createObjectStore('pictures',{autoIncrement:true})
   q.onerror=()=>reject(q.error)
   q.onsuccess=()=>resolve(q.result)
  })
 }
 async function mutate(fn){
  const db=await database()
  return new Promise((resolve,reject)=>{
   const tx=db.transaction('pictures','readwrite')
   tx.oncomplete=resolve;tx.onabort=reject
   fn(tx.objectStore('pictures'))
  })
 }
 async function keep(button,canvas,game){
  if(button.disabled)return
  const label=button.textContent
  button.disabled=true
  try{
   const blob=await new Promise(ok=>canvas.toBlob(ok,'image/webp',.94))
   if(!blob)throw Error()
   await mutate(store=>store.add({blob,game,date:Date.now()}))
   button.textContent='Photo ajoutée ✓'
  }catch{button.textContent='Stockage indisponible'}
  setTimeout(()=>{button.textContent=label;button.disabled=false},2200)
 }
 const album=document.querySelector('#localPhotos')
 if(album){
  const grid=album.querySelector('section'),urls=new Set()
  album.onclose=()=>{for(const path of urls)URL.revokeObjectURL(path);urls.clear();grid.replaceChildren()}
  document.querySelector('#openPhotos').onclick=async()=>{
   album.showModal()
   grid.textContent='Utilise « Album du Lab » dans un jeu pour ajouter ta première photo.'
   try{
    const db=await database()
    if(!album.open)return
    const read=db.transaction('pictures').objectStore('pictures').openCursor(null,'prev')
    read.onsuccess=()=>{
     const item=read.result
     if(!item||!album.open)return
     if(!grid.childElementCount)grid.replaceChildren()
     const {key,value:{blob,game,date}}=item
     const card=document.createElement('article'),img=new Image(),link=document.createElement('a'),del=document.createElement('button')
     img.alt=game;img.loading='lazy';img.src=URL.createObjectURL(blob);urls.add(img.src)
     link.href=img.src;link.download=game+'-'+date+(blob.type==='image/webp'?'.webp':'.png')
     link.append(img,game+' · '+new Date(date).toLocaleDateString('fr-FR')+' ↓')
     del.textContent='Retirer'
     del.onclick=async()=>{
      if(!confirm('Retirer cette photo de l’album local ?'))return
      await mutate(store=>store.delete(key))
      URL.revokeObjectURL(img.src);urls.delete(img.src);card.remove()
      if(!grid.children.length)grid.textContent='L’album est vide.'
     }
     card.append(link,del);grid.append(card);item.continue()
    }
   }catch{grid.textContent='Stockage indisponible sur cet appareil.'}
  }
 }
 return keep
})()
