export const costs=[3,6]
export function retrofit(c){
 const level=c?.region?.filter??0,cost=costs[level]
 if(!c?.pop||!cost||!(c.depot?.steel>=cost))return false
 c.depot.steel-=cost
 ;(c.region??={}).filter=level+1
 return true
}
export function emissions(c){
 const raw=3*(c.power?.fuel||0)+2*(c.depot?.output||0)
 return Math.round(raw/2**(c.region?.filter||0))
}
export function harvestLoss(r,index,bonus){
 const history=r.samples??=[]
 history.push(Math.max(0,Math.min(100,Math.round(index))))
 if(history.length>8)history.shift()
 r.spoiled=history.length>=3&&history.slice(-3).every(n=>n>=30)?Math.min(1,bonus):0
 return r.spoiled
}
export function airReport($,g,c,install,locate,layer){
 $('airPanel').hidden=!c?.pop
 if(!c?.pop)return
 const r=c.region||{},level=r.filter||0,stock=c.depot?.steel||0
 const index=g.currents?.haze[c.k]??0
 const samples=r.samples||[]
 const peak=g.cities.reduce((a,b)=>b.pop&&g.currents?.haze[b.k]>g.currents?.haze[a.k]?b:a,c)
 const color=n=>n>=30?'#ff936f':n>12?'#ffd27d':'#62dec8'
 $('airCity').textContent='Air · '+c.name
 const title=$('airIndex')
 title.style.color=color(index)
 title.textContent=index+' / 100'
 const bars=$('airTrend')
 bars.replaceChildren(...samples.map(n=>{
  const bar=document.createElement('span')
  bar.style.setProperty('--air',color(n))
  bar.style.setProperty('--size',n+'%')
  bar.textContent=n
  return bar
 }))
 bars.hidden=!samples.length
 $('airHint').textContent=(r.spoiled?'Récolte −1 sac. ':'')+'À partir de 30 sur 3 saisons, −1 sac par récolte mécanisée.'
 $('airStock').textContent='Filtres '+level+'/2 · '+stock+' aciers en stock'
 const b=$('airInstall')
 b.disabled=!costs[level]||stock<costs[level]
 b.textContent=level===2?'Filtration maximale':'Installer · '+costs[level]+' aciers'
 b.onclick=install
 $('airEffect').textContent='Centrales et aciéries · '+['brutes','−50 %','−75 %'][level]+(level<2?' → '+['−50 %','−75 %'][level]+' au prochain tour.':'')
 $('airMap').textContent=layer===11?'Retour aux peuples':'Carte des fumées'
 $('airMap').onclick=()=>locate(c.k,layer===11?3:11)
 $('airPeak').textContent='Pic · '+peak.name+' · '+(g.currents?.haze[peak.k]||0)
 $('airPeak').onclick=()=>locate(peak.k,11)
}
