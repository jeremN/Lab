const $=id=>document.getElementById(id)
const limit=8*1024*1024
export async function archive(w){
 const raw=new Blob([JSON.stringify(w)],{type:'application/json'})
 if(!globalThis.CompressionStream)return raw
 return new Response(raw.stream().pipeThrough(new CompressionStream('gzip')),{headers:{'Content-Type':'application/gzip'}}).blob()
}
function validRegion(c){
 const r=c.region
 if(r==null)return true
 if(typeof r!=='object'||Array.isArray(r))return false
 return [['sea',3],['policy',4],['machines',4],['silo',24],['fire',3],['works',3]]
  .every(([key,max])=>r[key]==null||Number.isInteger(r[key])&&r[key]>=0&&r[key]<=max)
}
function validLogistics(log){
 if(log==null)return true
 return [log.flights,log.ships].every(list=>Array.isArray(list)&&list.length<=2880&&
  list.every(row=>Array.isArray(row)&&row.length===3&&row.every(Number.isInteger)&&
   row[0]>=0&&row[0]<4608&&row[1]>=0&&row[1]<4608&&row[2]>0&&row[2]<=6))
}
export async function readArchive(file,valid){
 if(!file||file.size>limit)throw Error('Fichier absent ou trop volumineux.')
 const header=new Uint8Array(await file.slice(0,2).arrayBuffer())
 let stream=file.stream()
 if(header[0]===31&&header[1]===139)stream=stream.pipeThrough(new DecompressionStream('gzip'))
 const reader=stream.getReader(),blocks=[]
 let length=0
 while(true){
  const {done,value}=await reader.read()
  if(done)break
  length+=value.byteLength
  if(length>limit){await reader.cancel();throw Error('Archive trop volumineuse.')}
  blocks.push(value)
 }
 const state=JSON.parse(await new Blob(blocks).text())
 const g=state?.globe
 if(!valid(state)||!Number.isInteger(state.origin)||state.turn<0||
   ![state.people,state.food,state.wood,state.seed].every(Number.isFinite)||
   !g||(g.currents&&![g.currents.haze,g.currents.heat,g.currents.offset].every(a=>Array.isArray(a)&&a.length===4608&&a.every(Number.isFinite)))||
   !Array.isArray(g.cities)||!g.cities.length||g.cities.length>120||
   !Number.isInteger(g.site)||g.site<0||g.site>=4608||
   (g.societies&&(!Array.isArray(g.societies)||g.societies.length!==6))||
   (g.orbit&&(!Array.isArray(g.orbit.history)||!g.orbit.history.every(Number.isFinite)))||
   !validLogistics(g.logistics)||!g.cities.every(c=>c&&validRegion(c)&&Number.isInteger(c.k)&&c.k>=0&&c.k<4608&&Number.isFinite(c.pop)&&c.pop>=0&&c.pop<=500&&typeof c.name==='string')||
   ![g.vapor,g.rain].every(a=>Array.isArray(a)&&a.length===4608&&a.every(Number.isFinite)))throw Error('Partie incompatible.')
 return state
}
function download(blob,turn){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(blob)
 a.download='Emergence-G'+turn+'.json'+(blob.type==='application/gzip'?'.gz':'')
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function controls(getWorld,valid,replace,advance){
 const modal=$('archiveDialog'),status=$('archiveStatus')
 let cancel
 function lock(busy){
  for(const button of modal.querySelectorAll('[data-action]'))button.disabled=busy
 }
 function finish(world){
  try{
   if(!replace(world))throw Error('Écriture impossible. La partie d’origine reste ouverte.')
   modal.close()
  }catch(error){status.textContent=error.message}
  finally{lock(false)}
 }
 modal.onclose=()=>{cancel?.();cancel=null;lock(false)}
 $('openArchive').onclick=()=>{
  status.textContent='G'+getWorld().turn+' · La simulation est en pause.'
  modal.showModal()
 }
 $('downloadWorld').onclick=async()=>{
  const w=getWorld()
  try{download(await archive(w),w.turn);status.textContent='Export préparé · G'+w.turn}
  catch{status.textContent='Export indisponible sur cet appareil.'}
 }
 $('chooseWorld').onclick=()=>$('fileWorld').click()
 $('fileWorld').onchange=async e=>{
  const file=e.target.files[0];e.target.value=''
  if(!file)return
  lock(true)
  let aborted=false
  cancel=()=>aborted=true
  try{
   const w=await readArchive(file,valid)
   // Exercise one turn on a copy before committing an imported world.
   advance(structuredClone(w))
   if(!aborted&&confirm('Remplacer la partie locale par celle de la saison '+w.turn+' ?'))finish(w)
  }catch{if(!aborted)status.textContent='Fichier illisible ou incompatible. Partie conservée.'}
  finally{if(!aborted)lock(false)}
 }
 for(const button of modal.querySelectorAll('[data-count]'))button.onclick=()=>{
  const count=Number(button.dataset.count)
  let worker,aborted=false
  lock(true);status.textContent='Calcul · 0 / '+count
  cancel=()=>{aborted=true;worker?.terminate()}
  function fallback(){
   worker?.terminate()
   const copy=structuredClone(getWorld())
   let i=0
   function chunk(){
    if(aborted)return
    try{
     advance(copy);status.textContent='Calcul local · '+(++i)+' / '+count
     if(i<count)setTimeout(chunk,0)
     else finish(copy)
    }catch{status.textContent='Calcul interrompu. Partie conservée.';lock(false)}
   }
   chunk()
  }
  try{
   worker=new Worker(new URL('./accelerate.js?continent',import.meta.url),{type:'module'})
   worker.onerror=e=>{e.preventDefault();if(!aborted)fallback()}
   worker.onmessage=({data})=>{
    if(aborted)return
    if(data.world){worker.terminate();finish(data.world)}
    else status.textContent='Calcul en arrière-plan · '+data.done+' / '+count
   }
   worker.postMessage({world:getWorld(),count})
  }catch{fallback()}
 }
}
