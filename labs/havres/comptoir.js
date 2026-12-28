'use strict'
// Les escales et les paiements dépendent du passage réel du marchand.
function comptoir(log,ships,s){
 const routes=ships.filter(o=>o.name==='Indiennes')
 for(const d of log.docks){
  d.heading=Number.isInteger(d.heading)?d.heading%8:0
  d.loss=Number.isInteger(d.loss)?min(3,max(0,d.loss)):0
 }
 const list=log.freight=routes.map((ship,i)=>{
  const prior=s.freight?.[i]
  const link={paid:prior?.paid===true,profit:Number.isSafeInteger(prior?.profit)?max(0,prior.profit):0}
  if(link.paid&&prior.x>=0&&prior.x<W&&prior.y>=0&&prior.y<H&&Number.isInteger(prior.leg)&&ship.path[prior.leg]&&[1,-1].includes(prior.dir)&&ship.path[prior.leg-prior.dir]){
   Object.assign(ship,{x:prior.x,y:prior.y,leg:prior.leg,dir:prior.dir})
  }
  ship.link=link
  return link
 })
 const ends=o=>[o.path[0],o.path[o.path.length-1]].map(v=>trip.ports.indexOf(v))
 function sync(o){
  if(o.link?.paid)Object.assign(o.link,{x:o.x,y:o.y,dir:o.dir,leg:o.leg})
 }
 function arrive(o,port){
  if(!o.link?.paid)return
  const origin=ends(o).find(i=>i!==port)
  if(embargo(origin)||embargo(port)||!log.goods[origin]||log.goods[port]>=16)return
  const pay=4+Number(log.goods[port]<8)*2
  log.goods[origin]--;log.goods[port]++;o.link.profit+=pay;coin+=pay
  report(trip.names[port]+' · fret +'+pay+' écus')
 }
 function panel(){
  $('shipping').hidden=!ocean
  if(!ocean)return
  const box=$('lines');box.replaceChildren()
  function row(label,cost,fn){
   const b=document.createElement('button');b.textContent=label;b.disabled=cost>coin||!fn
   b.onclick=()=>{if(cost>coin)return;coin-=cost;fn();save();balance();panel()}
   box.append(b)
  }
  routes.forEach(o=>{
   const ids=ends(o),name=ids.map(i=>trip.names[i]).join(' ↔ ')
   const info=ids.some(embargo)?'Blocus':ids.map(i=>trip.names[i]+' '+log.goods[i]+'/16').join(' · ')
   if(o.link.paid)row(name+' · '+info+' · +'+o.link.profit,0)
   else row(name+' · 8 écus',8,()=>{o.link.paid=true;sync(o)})
  })
  log.docks.forEach((d,i)=>{
   if(d.loss)row(['Ponton','Entrepôt','Phare','Batterie'][d.kind]+' nº '+(i+1)+' · réparer pour '+d.loss+' écus',d.loss,()=>{d.loss=0})
  })
 }
 return {arrive,sync,panel}
}
function damagePier(log,x,y,r){
 const d=log.docks.filter(d=>d.loss<3&&hypot(d.x-x,d.y-y)<r)
  .sort((a,b)=>hypot(a.x-x,a.y-y)-hypot(b.x-x,b.y-y))[0]
 if(!d)return
 d.loss++
 report('Ouvrage nº '+(log.docks.indexOf(d)+1)+(d.loss===3?' hors service':' endommagé'))
}
