import {circulate,globalSeason} from './planet.js?v=300'
import {runoff} from './recovery.js'
import "./harvest.js"
import {settle,waters,societies} from './nations.js'
export const large=new URLSearchParams(globalThis.location?.search||new URL(import.meta.url).search).has('continent')
export const W=large?64:32,H=large?42:21,N=W*H
export const names=['Brins','Sauteurs','Fauves'],methods=['Irrigation','Compost','Semis dense','Paillage']
export const climates=['Vallée tempérée','Delta humide','Hauts plateaux']
const {min,max,abs,round,floor,sin,cos}=Math
const clip=x=>max(0,min(1,x))
const roll=w=>(w.seed=(Math.imul(w.seed,1664525)+1013904223)>>>0)/4294967296
const neighbours=Array.from({length:N},(_,i)=>[i%W?i-1:-1,i%W<W-1?i+1:-1,i-W,i+W].filter(n=>n>=0&&n<N))
function log(w,text){
 w.events.unshift({turn:w.turn,text})
 if(w.events.length>160)w.events.pop()
}
export function create(seed=247,climate=0,practice=[]){
 const w={version:2,seed,origin:seed,climate,turn:0,people:12,food:32,wood:12,soil:.66,study:0,
  practice:[...new Set(practice.filter(i=>Number.isInteger(i)&&methods[i]))],
  trials:methods.map(()=>({n:0,mask:0,wins:0,sum:0})),river:[],lines:[],cells:[],events:[],history:[],
  weather:'Temps doux',rain:.6,flow:1,moves:0,grain:0}
 for(let k=0;k<3;k++)w.lines.push({k,parent:-1,born:0,water:.52,roam:.48})
 const phase=roll(w)*6.28
 for(let y=0;y<H;y++){
  const x=round(15+3*sin(y*.32+phase)+1.8*cos(y*.55))
  w.river.push(x)
 }
 // Every cross section drains towards its lowest channel.
 for(let i=0;i<N;i++){
  const x=i%W,y=floor(i/W),prev=w.river[max(0,y-1)]
  const d=max(0,min(w.river[y],prev)-x,x-max(w.river[y],prev))
  const h=(H-y)*.051+max(0,d-1)*(.18+.105*sin(x*.32+y*.39+phase)+.079*cos(y*.71))*(climate===2?1.58:climate===1?.59:1)
  const river=d===0||climate===1&&d===1
  const wet=clip(.72-h*.09+[0,.17,-.14][climate]+roll(w)*.12)
  const tree=!river&&d>=2&&roll(w)<.24+sin(y*.57+x*.31)*.17
  w.cells.push({h:round(h*4)/4,wet:river?1:wet,flow:river?1:0,river,d,tree,fire:0,flood:false,land:'',id:river?[-1,-1,-1]:[0,roll(w)<.31?1:-1,roll(w)<.053?2:-1]})
 }
 const center=min(...w.river.slice(8,12))-4
 w.home=10*W+center
 for(let y=-1;y<2;y++)for(let x=-1;x<2;x++){
  const a=w.cells[w.home+y*W+x]
  if(!a.river)Object.assign(a,{land:y===-1?'field':x===0&&y===0?'school':'house',tree:false,id:[-1,-1,-1]})
 }
 if(large)settle(w,W,H)
 log(w,'Fondation du village · 12 habitants')
 census(w)
 return w
}
export function intervene(w,i,tool){
 const a=w.cells[i]
 if(!a||a.river||['site','school','house','field'].includes(a.land))return 'Parcelle occupée'
 if(tool==='plant'&&!a.tree&&!a.land&&w.wood>=1&&!a.fire){
  a.tree=true;w.wood--
 }else if(tool==='cut'&&a.tree){
  a.tree=false;w.wood+=3
 }else if(tool==='canal'&&!a.land&&!a.tree&&w.wood>=2&&neighbours[i].some(j=>w.cells[j].river||w.cells[j].land==='canal')){
  a.land='canal';w.wood-=2
 }else if(tool==='close'&&a.land==='canal')a.land=''
 else return 'Action impossible · Vérifie le bois et le terrain'
 log(w,({plant:'Plantation',cut:'Coupe',canal:'Canal creusé',close:'Canal comblé'})[tool]+' · '+(i%W+1)+', '+(floor(i/W)+1))
 return ''
}
export function proven(t){
 return t.n>=3&&t.mask.toString(2).split('1').length>=4&&t.sum>=1.5*t.n&&t.wins>=.6*t.n
}
export function adopt(w){
 if(!proven(w.trials[w.study])||w.practice.includes(w.study))return
 w.practice.push(w.study);log(w,'Adoption · '+methods[w.study])
}
function weather(w,q){
 const prev=w.weather
 const dry=sin(w.turn*.083+w.origin)*.19
 const climate=[0,.16,-.15][w.climate]
 w.rain=clip((w.recovery?circulate(w):0)+[.67,.31,.52,.79][q]+climate+dry+roll(w)*.38-.19)
 w.weather=w.rain<.21?'Sécheresse':w.rain>.92?'Crue':q===3?'Gel':q===1?'Chaleur':'Temps doux'
 if(prev!==w.weather&&(w.rain<.21||w.rain>.92))log(w,w.weather+' · '+round(w.rain*100)+' mm')
 // Flood-fill canals from the river again after any diversion or closure.
 const cells=w.cells,canals=new Set(),queue=[],drain=Array(H).fill(0)
 for(let i=0;i<N;i++)if(cells[i].river)queue.push(i)
 for(let n=0;n<queue.length;n++){
  const i=queue[n]
  for(const j of neighbours[i])if(cells[j].land==='canal'&&!canals.has(j)){
   canals.add(j);queue.push(j);drain[floor(i/W)]+=.044
  }
 }
 if(w.people&&w.practice.includes(0))drain[10]+=w.people*.008
 let flow=.26+w.rain*.73
 for(let y=0;y<H;y++){
  flow=max(.025,flow+w.rain*.012-drain[y])
  for(let i=y*W;i<(y+1)*W;i++){
   const a=cells[i]
   a.flow=a.river?flow:canals.has(i)?min(flow,.35):0
   a.flood=!a.river&&a.d<=(w.climate===1?3:2)&&flow>1.08
   const near=canals.has(i)||neighbours[i].some(j=>canals.has(j))
   const supply=near?flow*.6:flow*.51/(1+a.d*.46)
   // A travelling front redistributes rainfall across the recovery map.
   if(w.recovery)a.rain=clip(w.rain-w.warming*.045+.25*sin(i%W*.17+y*.09-w.turn*.46+w.origin+w.wind*2))
   a.wet=a.river||a.flood?1:clip(.48*a.wet+.52*((a.rain??w.rain)*.71+.13+supply+(a.tree?.095:0)-a.h*.065))
  }
 }
 w.flow=flow
 const sparks=[]
 for(let i=0;i<N;i++){
  const a=cells[i]
  if(a.fire>0)a.fire--
  if(!a.tree)continue
  if(a.wet<.39&&((w.rain<.2&&roll(w)<.018)||neighbours[i].some(j=>cells[j].fire)&&roll(w)<.43))sparks.push(i)
 }
 for(const i of sparks)Object.assign(cells[i],{tree:false,fire:3})
 if(sparks.length)log(w,'Incendie · '+sparks.length+' arbres perdus')
}
function ecology(w){
 const {lines,cells}=w
 w.moves=0
 const losses={}
 w.motion=Object.fromEntries((w.herds||[]).map(([i,j])=>[3*j+1,i]))
 function remove(a,k,reason){
  losses[a.id[k]]=reason
  a.id[k]=-1
 }
 for(let i=0;i<N;i++){
  const a=cells[i]
  if(a.fire||a.flood||a.flow||a.land){
   for(let k=0;k<3;k++)if(a.id[k]>=0){remove(a,k,a.fire?'Incendie':a.flood?'Crue':'Perte de terrain')}
  }else if(!a.tree&&a.wet>.44&&a.id[0]>=0&&roll(w)<.0024)a.tree=true
 }
 for(let k=2;k>=0;k--){
  const start=floor(roll(w)*N),dir=roll(w)<.5?-1:1
  for(let n=0;n<N;n++){
   const i=(start+n*dir+N)%N,a=cells[i],id=a.id[k]
   if(id<0)continue
   const t=lines[id],stress=abs(t.water-a.wet),fed=!k||a.id[k-1]>=0
   const mortality=roll(w),base=[.016,.043,.019][k]
   if(mortality<base){remove(a,k,'Fin de vie');continue}
   if(mortality<base+stress*stress*.25){remove(a,k,'Humidité défavorable');continue}
   if(!fed&&mortality<base+stress*stress*.25+(k===2?.063:.17)){remove(a,k,'Manque de nourriture');continue}
   if(k&&fed&&roll(w)<.48)remove(a,k-1,'Prédation')
   const options=neighbours[i],b=cells[options[floor(roll(w)*options.length)]]
   if(b.land||b.fire||b.river||b.flood||b.id[k]>=0)continue
   if(fed&&roll(w)<[.84,.53,.49][k]*(1-.69*stress)){
    b.id[k]=id
    if(roll(w)<.0008&&lines.length<600){
     b.id[k]=lines.push({k,parent:id,born:w.turn,water:clip(t.water+roll(w)*.52-.26),roam:clip(t.roam+roll(w)*.5-.25)})-1
    }
   }else if(k&&roll(w)<t.roam&&(!fed&&b.id[k-1]>=0||abs(b.wet-t.water)<stress)){
    const dest=options.find(j=>cells[j]===b)
    w.motion[3*dest+k]=i;delete w.motion[3*i+k]
    b.id[k]=id;a.id[k]=-1;w.moves++
   }
  }
 }
 w.losses=losses
}
function village(w,q){
 const t=w.trials[w.study]
 const moisture=w.rain*.68+w.cells[w.home].wet*.32
 const crop=ids=>yieldOf(moisture,w.soil,q,ids,roll(w)*2-1)
 const control=crop([]),trial=crop([w.study])
 t.control=control;t.trial=trial;t.n++;t.mask|=1<<q;t.wins+=Number(trial>control);t.sum+=trial-control
 w.grain=w.people?crop(w.practice):0
 w.soil=max(.4,min(.92,w.soil+(q===3?.18:-.06)+(w.practice.includes(1)?.03:0)))
 if(!w.people)return
 w.food=max(0,min(120,w.food+w.grain-Math.ceil(w.people*.84)))
 if(!w.food){
  w.people--
  if(!w.people)log(w,'Village abandonné après des récoltes insuffisantes')
  else if(w.people%3===0)log(w,'Disette · '+w.people+' habitants')
 }else if(w.food>44&&q===0&&w.people<40){
  if(w.towns){if(w.people<w.towns[0].homes*3){w.people++;w.food-=6}return}
  const built=w.cells.filter(a=>a.land==='house').length
  if(w.people>=built*3){
   if(w.wood<4)return
   const i=w.cells.findIndex((a,i)=>!a.land&&!a.river&&!a.flood&&!a.tree&&!a.fire&&abs(i%W-w.home%W)<5&&abs(floor(i/W)-10)<4)
   if(i<0)return
   Object.assign(w.cells[i],{land:'house',id:[-1,-1,-1]});w.wood-=4
   log(w,'Nouvelle maison · 4 bois')
  }
  w.people++;w.food-=6
 }
}
function census(w){
 const count=[0,0,0],live=new Set()
 let trees=0
 for(const a of w.cells){
  if(a.tree)trees++
  a.id.forEach((id,k)=>{if(id>=0){count[k]++;live.add(id)}})
 }
 w.lines.forEach((t,i)=>{
  if(!live.has(i)&&!t.end){
   t.end=w.turn
   t.cause=w.losses?.[i]||'Habitat remplacé'
   log(w,names[t.k]+' № '+(i+1)+' · '+t.cause)
  }
 })
 w.count=count;w.trees=trees
 if(w.recovery&&(w.turn%20===0||w.turn===1)){
  // A palette index per cell keeps 250 years of atlas data under 140 KiB.
  const raster=w.cells.map(a=>a.fire?'7':a.ocean?'0':a.flood||a.river?'1':a.ruin?'6':
   a.land==='field'?'4':a.land?'5':a.tree?'3':'2').join('')
  w.atlas??=[]
  w.atlas.push({turn:w.turn,raster,pop:w.towns.map(t=>t.people)})
  if(w.atlas.length>51)w.atlas.shift()
 }
 w.history.push({turn:w.turn,count,people:w.people,food:w.food,trees,flow:w.flow,rain:w.rain,grain:w.grain,weather:w.weather,moves:w.moves})
 if(w.history.length>1001)w.history.shift()
}
export function advance(w){
 const q=w.turn++%4
 if(w.recovery)runoff(w,W)
 weather(w,q)
 if(w.towns)waters(w,W,H)
 ecology(w);village(w,q)
 if(w.towns)societies(w,W)
 if(w.recovery)globalSeason(w)
 census(w)
}
