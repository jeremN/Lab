// Les photos sont indépendantes de la sauvegarde des besoins du chat.
function database(){
 return new Promise((ok,fail)=>{
  const req=indexedDB.open('lab.miso.album',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('photos')
  req.onsuccess=()=>ok(req.result)
  req.onerror=()=>fail(req.error)
 })
}
async function photos(blob){
 const db=await database()
 try{
  return await new Promise((ok,fail)=>{
   const tx=db.transaction('photos',blob?'readwrite':'readonly')
   const store=tx.objectStore('photos')
   if(blob)store.put(blob,Date.now())
   const keys=store.getAllKeys()
   keys.onsuccess=()=>{
    if(blob)for(const id of keys.result.slice(0,-8))store.delete(id)
   }
   const list=store.getAll()
   tx.oncomplete=()=>ok(list.result.slice(-8).reverse())
   tx.onabort=()=>fail(tx.error)
  })
 }finally{db.close()}
}
export async function shoot(canvas){
 const shot=document.createElement('canvas')
 const scale=Math.min(1,1500/Math.max(canvas.width,canvas.height))
 shot.width=canvas.width*scale;shot.height=canvas.height*scale
 const c=shot.getContext('2d')
 c.fillStyle='#ebeae9';c.fillRect(0,0,shot.width,shot.height)
 c.drawImage(canvas,0,0,shot.width,shot.height)
 const blob=await new Promise(ok=>shot.toBlob(ok,'image/jpeg',.92))
 if(!blob)throw Error('photo')
 await photos(blob)
}
let links=[]
export async function gallery(grid){
 try{
  const pictures=await photos()
  links.forEach(url=>URL.revokeObjectURL(url))
  links=[]
  grid.replaceChildren(...pictures.map((photo,i)=>{
   const a=document.createElement('a'),img=document.createElement('img')
   a.href=img.src=URL.createObjectURL(photo);links.push(a.href)
   img.alt='Télécharger la photo '+(i+1);a.download='Miso-'+(i+1)+'.jpg'
   a.append(img)
   return a
  }))
 }catch{grid.textContent='Photos indisponibles dans ce navigateur.'}
}
