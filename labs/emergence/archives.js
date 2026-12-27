import {validDistricts} from './ports.js'
import {validMega} from './megas.js'
import {validCharter} from './charter.js'
import {validLegations} from './diplomacy.js'
import {validSupply} from './supply.js'
import {validUrban} from './urbanism.js'
import {saveStore} from '../shared/storage.js'
import {products} from './millennia.js'
function validEpoch(g,turn){
 const e=g.epoch
 if(e==null)return true
 const natural=n=>Number.isInteger(n)&&n>=0
 const climate=v=>v&&Number.isFinite(v.cool)&&Number.isFinite(v.sea)&&natural(v.refugees)&&
  products.every(key=>Number.isFinite(v.prices?.[key])&&v.prices[key]>0)
 const rows=(a,width,count)=>Array.isArray(a)&&a.length<=count&&a.every(r=>Array.isArray(r)&&r.length===width&&r.every(Number.isFinite))
 return climate(e)&&e.blocs&&typeof e.blocs==='object'&&Object.values(e.blocs).every(v=>[-1,0,1].includes(v))&&
  e.moon&&typeof e.moon==='object'&&Object.values(e.moon).every(m=>m&&[m.food,m.sent,m.crew].every(natural))&&
  Array.isArray(e.news)&&e.news.length<=180&&e.news.every(r=>Array.isArray(r)&&natural(r[0])&&typeof r[1]==='string')&&
  Array.isArray(e.history)&&e.history.length<=101&&e.history.every((f,i)=>climate(f)&&natural(f.turn)&&f.turn<=turn&&
   (!i||f.turn>e.history[i-1].turn)&&rows(f.states,10,6)&&f.states.length===6&&rows(f.towns,14,120)&&
   f.towns.every(r=>natural(r[3])&&r[3]<=12&&natural(r[6])&&r[6]<6))&&
  g.cities.every(c=>!c.firm||natural(c.firm.fund)&&natural(c.firm.jobs))
}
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
 if(r.samples!=null&&(!Array.isArray(r.samples)||r.samples.length>8||!r.samples.every(n=>Number.isInteger(n)&&n>=0&&n<=100)))return false
 return [['filter',2],['spoiled',1],['sea',3],['policy',4],['machines',4],['silo',24],['fire',3],['works',3]]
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
   !validDistricts(g,state.turn)||!validLegations(g)||!validCharter(g)||!validEpoch(g,state.turn)||!validSupply(g)||!validLogistics(g.logistics)||!g.cities.every(c=>c&&validUrban(c.urban)&&validRegion(c)&&validMega(c.mega)&&(!c.mega||c.k!==g.space?.elevator)&&Number.isInteger(c.k)&&c.k>=0&&c.k<4608&&Number.isFinite(c.pop)&&c.pop>=0&&c.pop<=500&&typeof c.name==='string')||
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
 const copies=saveStore('emergence')
 $('saveEpoch').onclick=async()=>{
  if(!confirm('Enregistrer une copie de la partie sur cet appareil et remplacer la copie précédente ?'))return
  lock(true)
  let aborted=false
  cancel=()=>aborted=true
  try{
   const w=getWorld()
   const size=await copies.put('chronologie',w)
   if(!aborted)status.textContent='Copie locale · G'+w.turn+' · '+Math.ceil(size/1024)+' Ko'
  }catch{if(!aborted)status.textContent='Copie indisponible. Tu peux toujours exporter un fichier.'}
  finally{if(!aborted)lock(false)}
 }
 $('loadEpoch').onclick=async()=>{
  lock(true)
  let aborted=false
  cancel=()=>aborted=true
  try{
   const saved=await copies.get('chronologie')
   if(aborted)return
   if(!saved){status.textContent='Aucune copie locale.';return}
   const w=await readArchive(new Blob([JSON.stringify(saved)]),valid)
   if(aborted)return
   advance(structuredClone(w))
   if(confirm('Revenir à la copie de la saison '+w.turn+' et remplacer la partie en cours ?'))finish(w)
  }catch{if(!aborted)status.textContent='Copie indisponible ou incompatible. Partie conservée.'}
  finally{if(!aborted)lock(false)}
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
