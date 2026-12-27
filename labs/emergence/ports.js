// One launch site and its attached station per chartered district.
export const districtAt=(g,k)=>g.orbit.districts?.find(d=>d.base===k)
export function clearance(g,c){
 if(!c?.pop||!g.cities.includes(c))return 'Cité inhabitée'
 const d=districtAt(g,c.k)
 if(!d&&g.orbit.districts?.length>=3)return 'Trois districts déjà équipés'
 if(d?.supply>4)return 'Réserves suffisantes'
 if(c.grain<c.pop+(d?5:12))return 'Préserver les vivres des habitants'
 if(c.power?.balance<0)return 'Déficit électrique'
 if(d&&!(c.depot?.oil>=1))return 'Pétrole requis'
 return ''
}
export function dispatch(g,c,turn){
 if(clearance(g,c))return false
 let d=districtAt(g,c.k)
 if(!d){
  d={base:c.k,mode:'energy',supply:0,flights:0}
  ;(g.orbit.districts??=[]).push(d)
  c.grain-=12
 }else{
  c.grain-=5;c.depot.oil--
 }
 d.supply+=8;d.flights++;d.turn=turn
 return true
}
export function service(g,turn){
 for(const d of g.orbit.districts||[]){
  if(d.turn>=turn)continue
  d.supply=Math.max(0,d.supply-1);d.turn=turn
 }
}
export function portPanel(g,k,turn,save,fly){
 const $=id=>document.getElementById(id)
 const c=g.cities.find(c=>c.k===k)||g.cities.reduce((a,b)=>a.pop>=b.pop?a:b)
 const d=districtAt(g,c.k),reason=clearance(g,c)
 $('districtName').textContent=c.name+' · '+(d?(d.supply?'En service':'En veille'):'Site disponible')
 $('reserve').textContent=c.grain+' sacs · '+(c.depot?.oil||0)+' pétrole · '+(c.power?c.power.balance+' élec.':'Raccordement initial')
 $('portLaunch').textContent=d?'Ravitailler · 5 sacs + 1 pétrole':'Lancer la station · 12 sacs'
 $('portLaunch').disabled=!!reason
 $('portLaunch').onclick=()=>{if(dispatch(g,c,turn)){save();fly(c.k,true)}}
 $('fuel').hidden=$('task').hidden=$('replay').hidden=!d
 $('fuel').value=d?.supply||0
 $('missionLog').textContent=(d?d.flights+' vol(s) · '+d.supply+' saisons de réserve. '+(d.mode==='energy'?'Énergie +5':'Eau +5')+' à la prochaine saison alimentée. ':'Premier vol avec lanceur fourni. Réserve de 8 saisons. ')+(reason||'')
 if(d)$('missionLog').textContent+=' · '+(d.flights>=3?'Ascenseur orbital':d.flights===2?'Chantier orbital · Ascenseur au prochain vol':'Chantier orbital au prochain vol')
 $('task').textContent=d?.mode==='energy'?'Affecter à l’eau':'Affecter à l’énergie'
 $('task').onclick=()=>{d.mode=d.mode==='energy'?'water':'energy';save();portPanel(g,k,turn,save,fly)}
 $('replay').onclick=()=>fly(c.k,true)
 $('ports').replaceChildren(...(g.orbit.districts||[]).map(r=>{
  const b=document.createElement('button')
  b.textContent='↗ '+g.cities.find(q=>q.k===r.base)?.name+' · '+r.supply
  b.onclick=()=>fly(r.base,false)
  return b
 }))
}

export function validDistricts(g,turn){
 const sites=g.orbit?.districts
 if(sites==null)return true
 return Array.isArray(sites)&&sites.length<=3&&new Set(sites.map(d=>d?.base)).size===sites.length&&
  sites.every(d=>d&&Number.isInteger(d.base)&&g.cities.some(c=>c?.k===d.base)&&
   ['water','energy'].includes(d.mode)&&Number.isInteger(d.supply)&&d.supply>=0&&d.supply<=12&&
   Number.isInteger(d.turn)&&d.turn>=0&&d.turn<=turn&&Number.isSafeInteger(d.flights)&&d.flights>0)
}
