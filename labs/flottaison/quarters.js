import {berths,total,transfer,anchors,connected,span,weather,network,sites} from './drift.js'
import {heating} from './archipelago.js'
import {exposure,forecastStorm} from './tempests.js'
import {buoyancy} from './stabilite.js'
export const stages=['Installation','Campement','Village','Ville','Métropole']
export const patterns=['Aligné','Arc','Grappe','Couronne','Rivage']
export const overlays=['Quartiers','Chaleur','Courant','Eau','Accès','Pollution','Protection','Stabilité']
export function proposals(g){
 const mode=g.urban?.pattern||0
 if(!mode)return sites(g)
 if(g.docks.length>=81)return []
 const result=[],list=connected(g),used=[]
 function add(x,z){
  const pos={x:Math.round(x*100)/100,z:Math.round(z*100)/100}
  if(used.some(p=>span(p,pos)<.88)||!anchors(g,pos.x,pos.z).length)return
  result.push(pos);used.push(pos)
 }
 if(mode===4){
  const options=[]
  for(const p of list)for(let k=0;k<12;k++){
   const angle=k*Math.PI/6+.19*(p.id%4)
   const x=p.x+1.07*Math.cos(angle),z=p.z+1.07*Math.sin(angle)
   const near=list.filter(q=>span(q,{x,z})<1.19).length
   if(near<=3)options.push({x,z,score:Math.abs(near-2)*3+Math.hypot(x,z)})
  }
  for(const {x,z} of options.sort((a,b)=>a.score-b.score)){
   add(x,z)
   if(result.length>=12)break
  }
  return result
 }
 if(mode===2){
  for(const p of list.slice().reverse())for(let i=0;i<6;i++){
   const a=i*Math.PI/3+.13*(p.id%3)
   add(p.x+1.04*Math.cos(a),p.z+1.04*Math.sin(a))
   if(result.length>=14)return result
  }
 }else{
  const c=mode===1?list.at(-1):list[0]
  for(let n=1;n<=8;n++){
   const count=6*n
   for(let j=0;j<count;j++){
    const a=2*Math.PI*j/count+(mode===1?Math.atan2(c.z,c.x)-Math.PI/2:.03*(n%2))
    if(mode===1&&j>count/2)break
    add(c.x+1.04*n*Math.cos(a),c.z+1.04*n*Math.sin(a))
    if(result.length>=18)return result
   }
   if(result.length>=3)break
  }
 }
 return result.length?result:sites(g)
}
export const quarter=p=>p.type==='beacon'?'Cœur historique':['home','tower','clinic','kitchen'].includes(p.type)?'Résidentiel':['farm','water'].includes(p.type)?'Cultures':['harbour','dock','salvage','breakwater','battery'].includes(p.type)?'Port':'Industrie'
export function evolveCity(g,record=true){
 const u=g.urban??={pattern:0,blocks:{},history:[]}
 const active=connected(g),prev=u.blocks
 u.blocks={}
 for(const p of g.docks){
  const born=prev[p.id]?.born??g.turn,age=g.turn-born
  const nearby=active.filter(q=>q!==p&&span(p,q)<1.56)
  const density=nearby.length
  const services=nearby.some(q=>['kitchen','water','clinic'].includes(q.type))
  const growth=Math.floor(age/6)+Math.floor(density/2)+Number(services)+Math.floor(g.people/60)+(p.level||0)
  const limit=age<2?0:age<5?1:age<10?2:age<18?3:4
  const stage=p.id===1?Math.max(1,Math.min(4,Math.floor(age/6)+1)):Math.max(prev[p.id]?.stage||0,Math.min(limit,Math.floor(growth/2)+1))
  const market=stage>=2&&density>=2&&active.includes(p)&&!p.flood&&!p.fire&&quarter(p)==='Résidentiel'
  u.blocks[p.id]={stage,born,market,work:age<2&&p.id>3||p.damage>3&&p.flood!==4}
 }
 if(!record)return
 const frame={turn:g.turn,people:g.people,d:g.docks.map(p=>[p.id,p.x,p.z,p.type,p.shape||0,p.orientation||0,u.blocks[p.id].stage,p.defense||0,p.flood||0]),l:g.links.filter(e=>!e.broken).map(e=>[e.a,e.b,!!e.welded])}
 if(u.history.at(-1)?.turn===g.turn)u.history.pop()
 u.history.push(frame)
 if(u.history.length>64)u.history.splice(1,1)
}
export function checkUrban(g,int,plans){
 const u=g.urban
 if(u===undefined)return true
 const range=(x,n)=>int(x)&&x<=n
 return !!u&&range(u.pattern,4)&&u.blocks&&Object.values(u.blocks).every(b=>b&&range(b.stage,4)&&range(b.born,g.turn))&&
 Array.isArray(u.history)&&u.history.length<=64&&u.history.every(f=>{
  if(!f||!range(f.turn,g.turn)||!int(f.people)||!Array.isArray(f.d)||!f.d.length||f.d.length>81||!Array.isArray(f.l)||f.l.length>486)return false
  const ids=new Set()
  for(const a of f.d){
   if(!Array.isArray(a)||!int(a[0])||ids.has(a[0])||![a[1],a[2]].every(x=>Number.isFinite(x)&&Math.abs(x)<=6)||!Object.hasOwn(plans,a[3])||!range(a[4],2)||!range(a[5],5)||!range(a[6],4)||!range(a[7],6)||!range(a[8],4))return false
   ids.add(a[0])
  }
  return ids.has(1)&&f.l.every(l=>Array.isArray(l)&&ids.has(l[0])&&ids.has(l[1])&&l[0]!==l[1]&&typeof l[2]==='boolean')
 })
}
export function survey(g,k,angle=0){
 const active=connected(g),w=weather(g),heat=heating(g,w).heat,net=network(g)
 const risk=exposure(g,forecastStorm(g)?.angle??((g.mode==='sandbox'?angle:0)-g.storm.bearing)*Math.PI/4)
 const dist=new Map([[1,0]])
 for(const id of dist.keys())for(const e of g.links)if(!e.broken&&(e.a===id||e.b===id)){
  const next=e.a===id?e.b:e.a
  if(!dist.has(next))dist.set(next,dist.get(id)+1)
 }
 return g.docks.map(p=>{
  const on=active.includes(p),t=w.temperature+(heat.get(p.id)||0),h=buoyancy(g,p)
  const dirt=Math.min(100,g.world.poison+g.docks.reduce((n,q)=>n+(['fuel','foundry','boiler'].includes(q.type)?Math.max(0,40-18*span(p,q)):0),0))
  const shield=1-(risk.find(r=>r.id===p.id)?.factor??1)
  const value=[g.urban.blocks[p.id].stage/4,(t+4)/20,on?net.generation/Math.max(1,net.demand):0,on?g.sea.water/Math.ceil(g.people/9):0,1-(dist.get(p.id)??8)/8,1-dirt/100,shield,h.freeboard/.65][k]
  const text=[quarter(p),t+' °C',on?net.generation+' / '+net.demand:'Isolé',on?g.sea.water+' eaux':'Isolé',on?dist.get(p.id)+' liaison(s)':'Isolé',Math.round(dirt)+' %',Math.round(shield*100)+' %',Math.round(h.freeboard*100)+' cm'][k]
  return {p,value:Math.max(0,Math.min(1,value)),text}
 })
}

// A generation is a cycle of 48 watches. A household can welcome one
// apprentice if the city can house and feed them. New residents enter reserve.
export function community(g,notes){
 const markets=connected(g).filter(p=>g.urban.blocks[p.id]?.market&&!p.fire&&!p.flood)
 if(!markets.length)return
 const rooms=berths(g)
 if((g.turn+1)%4===0){
  let sold=0
  for(const market of markets){
   const farm=connected(g).find(q=>q.stock[2]>1&&q!==market&&span(q,market)<2.5)
   if(farm&&market.stock[2]<3&&transfer(g,farm,market,2))sold++
  }
  if(sold){g.morale=Math.min(100,g.morale+sold);notes.push('Marché · '+sold+' livraison(s)')}
 }
 if((g.turn+1)%48||g.morale<50||g.sick>g.people/4)return
 const families=g.society.families.filter(f=>f.home&&f.needs<5)
 const n=Math.min(families.length,rooms.length-g.people,markets.length*2,3000-g.people,Math.floor(total(g,2)/3))
 if(n<=0)return
 for(let i=0;i<n;i++){
  const parent=families[(Math.floor(g.turn/48)+i)%families.length]
  g.sea.crew.push({id:++g.people,family:parent.id,generation:1+Math.floor((g.turn+1)/48),wound:0,thirst:0,hunger:0,fatigue:0})
 }
 notes.push('Nouvelle génération · '+n+' apprenti(s)')
}
