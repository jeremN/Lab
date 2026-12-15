'use strict'
// Distances to shore are positive on land. Negative channels meet the sea.
function beachLayouts(){
 const r=(x,z)=>Math.hypot(x,z)
 return [
  ['Île de sable',null],
  ['Lagon turquoise',(x,z)=>Math.min(5-r(x,z),r(x-.4,z)-2.4,Math.max(-z,.75*x-.48,-.75*x-.48))],
  ['Dune barrière',(x,z)=>Math.max(1.05-Math.abs(z-1.9-.5*sin(x)),1.9-r(x*.42,z+2))],
  ['Delta des palmes',(x,z)=>Math.min(5-r(x,z),Math.abs(x-.42*sin(z))-.26,Math.abs(x)-.46*z+.25,Math.abs(Math.abs(x)-1.12*z)-.22)],
  ['Îles jumelles',(x,z)=>Math.max(2.65-r(x+2.7,z+.8),2.36-r(x-2.6,z-.8))],
  ['Atoll fermé',(x,z)=>Math.min(5.2-r(x,z),r(x+.55,z)-1.94)],
  ['Baie du croissant',(x,z)=>Math.min(5-r(x,z),r(x-2.65,z+1)-3.65)],
  ['Passe sinueuse',(x,z)=>Math.min(5.1-r(x,z),Math.abs(x-1.28*sin(z*1.14))-.52)],
  ['Archipel corail',(x,z)=>Math.max(2.3-r(x+2.4,z+1.5),1.7-r(x-2,z+2.2),2-r(x-.5,z-2.35),1-r(x-3.8,z-.7))],
  ['Étoile des sables',(x,z)=>3.7+1.35*cos(5*Math.atan2(z,x))-r(x,z)]
 ]
}
function terrain(index,shape){
 if(!shape)return original
 return Float32Array.from(original,(_,i)=>{
  const x=verts.getX(i),z=verts.getZ(i)
  const d=Math.min(shape(x,z),5.65-hypot(x,z))+.08*sin(4*x+z)*cos(3*z)
  return clamp(d*.56,-1.7,.58+.06*sin(2*x+index)*cos(z))
 })
}
function beachDecor(h,index){
 const items=[]
 if(!index)return items
 for(let k=0;k<120&&items.length<7;k++){
  const a=index+k*2.4,r=2.1+(k%9)*.35,x=r*cos(a),z=r*sin(a)
  if(height(x,z,h)<.31||items.some(o=>hypot(x-o.x,z-o.z)<1.07))continue
  const kind=['palm','palm','parasol','stones','wood','star','palm'][items.length]
  items.push({kind,x,z,size:.72+.18*cos(a),angle:a})
 }
 return items
}
function mapThumbnail(h){
 const map=document.createElement('canvas')
 map.width=N;map.height=102
 const ctx=map.getContext('2d')
 for(let z=0;z<102;z++)for(let x=0;x<N;x++){
  const y=h[(z+29)*N+x]
  ctx.fillStyle=y>.33?'#f7ce8c':y>0?'#ffe5ac':y>-.09?'#d5fff2':y>-.45?'#44c4bd':'#087f98'
  ctx.fillRect(x,z,1,1)
 }
 return map.toDataURL()
}
function cleanPiece({roof="plain",face="plain",kind,size,x,z,angle,flag=0,len=0,lift=0,damage=0,sides=32,teeth=1,thick=1,rise=1,open=false,rate=.035,sill=.12,off=false}){
  const valid=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
  if(!['plain','spire','keep'].includes(roof)||!['plain','slits','braced'].includes(face))throw Error()
  if(!valid(rate,0,.1)||!valid(sill,-.35,1.2))throw Error()
  if(![4,5,6,8,12,32].includes(sides)||![0,1,1.5].includes(teeth)||!valid(thick,.65,1.8)||!valid(rise,.5,2)||kind==="curve")throw Error()
  if(!valid(damage,0,1)||!built.includes(kind)||!valid(size,.4,1.6)||!valid(x,-8,8)||!valid(z,-8,8)||!valid(angle,-1e6,1e6)||
     !valid(len,0,44)||!valid(lift,0,4)||![0,red,0x0b969a].includes(flag))throw Error()
  return {roof,face,kind,size,x,z,angle,flag,len,lift,damage,sides,teeth,thick,rise,open:open===true,rate,sill,off:off===true}
}
function readBeach(data){
 const valid=(v,a,b)=>Number.isFinite(v)&&v>=a&&v<=b
 const grid=(v,a,b)=>Array.isArray(v)&&v.length===N*N&&v.every(x=>valid(x,a,b))
 const {h,items,water:w}=data,board=boardSettings(data.board)
 if(data.format!=='estran-1'||!grid(h,-12,3)||!grid(w.depth,0,20)||!grid(w.moisture,0,1)||
    !valid(w.phase,-TAU,TAU)||!['auto','low','high','hold'].includes(w.mode)||typeof w.erosion!=='boolean'||
    !Array.isArray(items)||items.length>1500)throw Error()
 if(!['all','north','south','east','west'].includes(w.direction??'all')||![.88,.94,.975].includes(w.drag??.94))throw Error()
 if((w.mud!=null&&!grid(w.mud,0,1))||(w.compaction!=null&&!grid(w.compaction,0,1))||![0,.07,.16].includes(w.waves??0)||
    !valid(w.waveTime??0,0,24)||!valid(w.bucket??0,0,10))throw Error()
 const clean=items.map(cleanPiece)
 const vaults=data.vaults??[]
 if(!Array.isArray(vaults)||vaults.length>N*N||!vaults.every(q=>Array.isArray(q)&&q.length===2&&Number.isInteger(q[0])&&q[0]>N&&q[0]<N*N-N&&q[0]%N>0&&q[0]%N<N-1&&Number.isInteger(q[1])&&q[1]>0&&q[1]<=4294967295))throw Error()
 let grains=0
 for(const [,mask] of vaults)for(let b=mask;b;b&=b-1)if(++grains>50000)throw Error()
 return {board,vaults,look:validLook(data.look),coast:Object.hasOwn(coasts,data.coast)?data.coast:"lagoon",h,items:clean,water:{mud:w.mud,direction:w.direction,drag:w.drag,compaction:w.compaction,waves:w.waves,waveTime:w.waveTime,bucket:w.bucket,fragile:w.fragile===true,depth:w.depth,moisture:w.moisture,mode:w.mode,phase:w.phase,erosion:w.erosion,loose:w.loose===true}}
}
function createLibrary(){
 const modal=$('#library'),cards=$('#cards'),notice=$('#notice'),name=$('#beachName')
 const title=()=>name.value.trim()||'Ma plage'
 const layouts=beachLayouts()
 let revision=0
 function database(op){
  return new Promise((resolve,reject)=>{
   const open=indexedDB.open(storagePrefix+'gallery',1)
   open.onupgradeneeded=()=>open.result.createObjectStore('beaches',{autoIncrement:true})
   open.onerror=reject
   open.onsuccess=()=>{
    const db=open.result,tx=db.transaction('beaches','readwrite')
    const request=op(tx.objectStore('beaches'))
    tx.oncomplete=()=>resolve(request.result)
    tx.onabort=reject
    db.close()
   }
  })
 }
 function load(state,label){
  const before=snapshot()
  hidePreview();restore(state);remember(before)
  $('#home').click()
  name.value=label
  modal.close()
 }
 function card(label,src,open){
  const wrap=document.createElement('article'),button=document.createElement('button'),img=new Image()
  button.className='card';img.src=src;img.alt=''
  button.append(img,label)
  button.onclick=open
  wrap.append(button);cards.append(wrap)
  return wrap
 }
 const renderEditor=customEditor(load)
 $('#custom').onclick=()=>{
  revision++
  $('#files').hidden=true
  $('#editor').hidden=false
  $('#custom').setAttribute('aria-pressed','true')
  for(const id of ['gallery','explore'])$('#'+id).setAttribute('aria-pressed','false')
  notice.textContent='La mer peut entrer par les bords creusés sous son niveau.'
  cards.replaceChildren();renderEditor()
 }
 async function show(explore,message=''){
  $('#editor').hidden=true
  $('#custom').setAttribute('aria-pressed','false')
  const id=++revision
  cards.replaceChildren()
  $('#files').hidden=explore
  $('#gallery').setAttribute('aria-pressed',String(!explore))
  $('#explore').setAttribute('aria-pressed',String(explore))
  notice.textContent=message
  if(explore){
   notice.textContent='Pars du sable nu ou ouvre un paysage à modifier. Annuler restaure ta plage.'
   for(const [kind,label] of [['bare','Plage libre'],['compact','Plage compacte · 16 × 8'],['garden','Jardin des lanternes'],['delta','Rivière des pins'],['inlet','Baie ouverte']]){
    const state=shoreBoard(kind)
    card(label,mapThumbnail(state.h),()=>{
     load(state,label)
     const blank=kind==='bare'||kind==='compact'
     if(blank)$('#freehand').checked=true
     choose(blank?'ditch':'rake')
    })
   }
   layouts.forEach(([label,shape],i)=>{
    const h=terrain(i,shape)
    card(label,mapThumbnail(h),()=>load({h,coast:["lagoon","lagoon","boreal","lagoon","bloom","basalt","boreal","bloom","lagoon","basalt"][i],items:beachDecor(h,i)},label))
   })
   return
  }
  try{
   const list=await database(store=>store.getAll())
   if(revision!==id)return
   if(!list.length&&!message)notice.textContent='Aucune création enregistrée. Explore les plages pour commencer.'
   for(const item of list.reverse()){
    const wrap=card(item.label,item.image,()=>load(item.state,item.label))
    const remove=document.createElement('button')
    remove.textContent='×';remove.className='remove'
    remove.setAttribute('aria-label','Supprimer '+item.label)
    remove.onclick=async()=>{
     if(!confirm('Supprimer « '+item.label+' » de la galerie ?'))return
     try{await database(store=>store.delete(item.id));show(false)}
     catch{notice.textContent='Suppression impossible.'}
    }
    wrap.append(remove)
   }
  }catch{notice.textContent='Galerie locale indisponible. Tu peux exporter ta plage.'}
 }
 $('#beaches').onclick=()=>{hidePreview();modal.showModal();show(true)}
 $('#openLibrary').onclick=()=>{
  $('#help').close();modal.showModal();show(false)
 }
 $('#explore').onclick=()=>show(true)
 $('#gallery').onclick=()=>show(false)
 $('#keep').onclick=async()=>{
  const mini=document.createElement('canvas')
  mini.width=320;mini.height=200
  renderBeach()
  const scale=Math.max(320/canvas.width,200/canvas.height)
  mini.getContext('2d').drawImage(canvas,(320-canvas.width*scale)/2,(200-canvas.height*scale)/2,canvas.width*scale,canvas.height*scale)
  const item={id:Date.now(),label:title(),image:mini.toDataURL('image/webp'),state:snapshot()}
  try{
   await database(store=>store.add(item,item.id))
   show(false,'Création sauvegardée sur cet appareil.')
  }catch{notice.textContent='Sauvegarde impossible. Exporte ta plage pour la conserver.'}
 }
 function file(){
  const state=snapshot()
  state.h=packed(state.h)
  for(const field of ['depth','moisture','compaction','mud'])state.water[field]=packed(state.water[field])
  const content=JSON.stringify({format:'estran-1',name:title(),...state})
  return new File([content],title().replace(/[^a-zA-Z0-9À-ÿ_-]/g,'-')+'.estran.json',{type:'application/json'})
 }
 $('#exportBeach').onclick=()=>{
  const link=document.createElement('a'),data=file()
  link.download=data.name;link.href=URL.createObjectURL(data);link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }
 $('#sendBeach').hidden=!navigator.canShare?.({files:[new File(['{}'],'plage.json',{type:'application/json'})]})
 $('#sendBeach').onclick=async()=>{
  try{await navigator.share({files:[file()],title:title()})}
  catch(e){if(e.name!=='AbortError')notice.textContent='Partage indisponible. Utilise Exporter.'}
 }
 $('#loadBeach').onclick=()=>$('#upload').click()
 $('#upload').onchange=async e=>{
  const file=e.target.files[0]
  e.target.value=''
  if(!file)return
  try{
   if(file.size>3000000)throw Error()
   const id=revision
   const data=JSON.parse(await file.text())
   if(revision!==id)return
   const state=readBeach(data)
   if(modal.open)load(state,typeof data.name==='string'?data.name.slice(0,48):'Ma plage')
  }catch{notice.textContent='Fichier Estran invalide ou trop volumineux.'}
 }
}
