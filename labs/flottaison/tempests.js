import {runoff} from './secours.js'
import {propagate} from '../shared/swell.js'
import {free,pay,connected,pier,deliver} from './drift.js'
import {buoyancy} from './stabilite.js'
import {scuttle} from './horizon.js'
export const directions=['Est','Sud-est','Sud','Sud-ouest','Ouest','Nord-ouest','Nord','Nord-est']
export const storms=[
 ['La Houle noire',[7,10],3],
 ['Les Trois Sœurs',[10,15,12],5],
 ['L’Œil du Léviathan',[13,9,0,0,14,16],7],
 ['Le Mur',[26],1]
]
export const upgrades=[
 ['Aucun',0,0,'Démonter sans récupérer les matériaux'],
 ['Digue articulée',2,1,'Absorbe la houle de face et amortit les chocs latéraux'],
 ['Mur anti-submersion',3,3,'Protège les pontons dans son sillage'],
 ['Porte étanche',2,2,'Fermer avant l’impact pour barrer la passe'],
 ['Ballast actif',1,2,'Limite les chocs et la gîte sur place'],
 ['Pompe',2,1,'Retire un niveau d’eau par relève si raccordée'],
 ['Bouée de veille',1,1,'Double le délai de prévision de la cité']
]
const mod=n=>((n%8)+8)%8
export function prepareStorm(g){
 g.storm??={next:Math.max(14,g.turn+10),index:0,step:0,bearing:0,serial:0,closed:false,cinema:false,damage:false,wave:null,scrap:0}
}
export function validStorm(g,int){
 const s=g.storm
 if(s===undefined)return true
 const range=(v,n)=>int(v)&&v<=n
 const w=s?.wave
 return !!s&&[s.next,s.index,s.serial].every(int)&&range(s.step,5)&&range(s.bearing,7)&&range(s.scrap,99)&&
  [s.closed,s.cinema,s.damage].every(x=>typeof x==='boolean')&&g.docks.every(p=>range(p.defense??0,6)&&range(p.wash??0,12)&&range(p.scars??0,99))&&
  (w===null||w&&Number.isFinite(w.angle)&&Math.abs(w.angle)<=7&&range(w.height,28)&&range(w.speed,20)&&int(w.turn)&&range(w.kind,3)&&
   Array.isArray(w.hits)&&w.hits.length<=81&&w.hits.every(q=>q&&int(q.id)&&Number.isFinite(q.energy)&&q.energy>=0&&q.energy<=1.4))
}
export function equip(g,p,k){
 if(!g.docks.includes(p)||p.away||p.flood||!Number.isInteger(k)||!upgrades[k]||(p.defense||0)===k)return false
 if(!pay(g,upgrades[k][1],upgrades[k][2]))return false
 p.defense=k;return true
}
export function forecastStorm(g){
 const s=g.storm
 if(free(g))return null
 const delay=s.next-g.turn
 if(delay>(connected(g).some(p=>p.defense===6&&!p.flood)?12:6))return null
 const kind=s.index<4?s.index:(g.sea.seed+7*s.index)%4
 const rogue=s.index>=4&&(g.sea.seed+s.index)%5===0
 const [name,train,dir]=rogue?['Vague scélérate',[17+g.sea.seed%10],mod(g.sea.seed+s.index)]:storms[kind]
 const bearing=mod(dir+(kind===2?s.step:0))
 return {kind,name,bearing,height:train[s.step]??0,peak:Math.max(...train),delay,length:train.length,
  angle:mod(bearing-s.bearing)*Math.PI/4}
}
// Project a wave onto parallel rays. Average seven samples over the receiving
// hull so that a gap, oblique wall or broken gate lets part of the crest through.
export function exposure(g,angle){
 const dx=Math.cos(angle),dz=Math.sin(angle)
 const rows=g.docks.filter(p=>!p.away&&p.flood!==4).map(p=>{
  const a=(p.orientation||0)*Math.PI/2
  const head=Math.max(0,-dx*Math.sin(a)-dz*Math.cos(a))
  const shield=[0,.58,.86,g.storm.closed?.81:0,0,0,0][p.defense||0]
  const stop=Math.max(p.type==='breakwater'?.45:0,shield*(.18+.82*head))*(1-p.damage*.07)*(p.flood?.5:1)
  return {p,t:p.x*dx+p.z*dz,l:p.z*dx-p.x*dz,stop}
 }).sort((a,b)=>a.t-b.t)
 return rows.map(({p,t,l,stop},i)=>{
  let sum=0
  for(let n=-3;n<=3;n++){
   let f=1
   for(let j=0;j<i;j++){
    const q=rows[j],d=t-q.t
    if(!q.stop||d<.25)continue
    const overlap=Math.max(0,Math.min(1,(.62+.035*d-Math.abs(q.l-l-n*.14))/.19))
    f*=1-propagate(q.stop,d,.08,1-overlap)
   }
   sum+=f
  }
  return {id:p.id,factor:sum/7*(1-stop*.65)*(p.defense===4?.57:1)}
 })
}
export function riskReport(g,height,bearing){
 const angle=mod(bearing-g.storm.bearing)*Math.PI/4
 const shocks=new Map(),risk=[]
 for(const {id,factor} of exposure(g,angle)){
  const p=pier(g,id),energy=Math.min(1.4,factor*height/20)
  const force=energy*10+Math.max(0,.35-buoyancy(g,p).freeboard)*2-(p.reinforced?2:0)
  const loss=Math.max(0,Math.floor(force-(id===1?4:2)))
  shocks.set(id,force)
  risk.push({id,energy,force,loss,sinks:id!==1&&loss>0&&p.damage+loss>=10})
 }
 const failures=g.links.filter(e=>{
  const a=shocks.get(e.a)||0,b=shocks.get(e.b)||0
  return !e.broken&&Math.max(a,b)+.6*Math.abs(a-b)>(e.welded?14:10)
 })
 return {risk,failures}
}
export function strike(g,height,bearing,kind=3,damage=false){
 if(!Number.isInteger(height)||height<1||height>28||!Number.isInteger(bearing)||bearing<0||bearing>7||!Number.isInteger(kind)||kind<0||kind>3)return false
 const s=g.storm,angle=mod(bearing-s.bearing)*Math.PI/4
 const {risk,failures}=riskReport(g,height,bearing)
 const hits=risk.map(({id,energy})=>({id,energy}))
 s.wave={height,angle,speed:Math.min(20,6+Math.round(height*.52)),turn:++s.serial,kind,hits}
 if(!damage)return 'Vague de '+height+' m · essai sans dégâts'
 let struck=0,lost=0,broken=0
 for(const {id,force,loss} of risk){
  const p=pier(g,id)
  if(!loss)continue
  struck++
  p.scars=Math.min(99,(p.scars||0)+1)
  p.wash=Math.min(12,(p.wash||0)+Math.max(0,Math.floor(force*.7)-1))
  p.damage=Math.min(10,p.damage+loss)
  if(id===1){g.morale=Math.max(1,g.morale-loss);continue}
  if(force>6)p.flood=Math.min(3,(p.flood||0)+1)
  if(p.damage===10&&scuttle(g,p)){lost++;s.scrap=Math.min(99,s.scrap+2)}
 }
 for(const e of failures){
  if(!e.broken){e.broken=true;broken++;s.scrap=Math.min(99,s.scrap+1)}
 }
 return height+' m · '+struck+' touchés · '+lost+' épaves · '+broken+' ruptures'
}
export function stormTick(g,notes){
 const s=g.storm
 s.wave=null
 runoff(g,notes)
 const front=forecastStorm(g)
 if(!front||front.delay>0)return
 notes.unshift(front.name+' · '+(front.height?strike(g,front.height,front.bearing,front.kind,true):'Accalmie dans l’œil'))
 if(++s.step>=front.length){
  s.index++;s.step=0;s.next=g.turn+1+16+(g.sea.seed%8)
 }else s.next=g.turn+1
}
export function salvageDebris(g){
 const n=deliver(g,1,Math.min(4,g.storm.scrap))
 g.storm.scrap-=n
 return n
}
