export const projects=['Jardins en spirale','Tour des vents']
export const kits=['spireFarm','airCrown']
const benefits=['+8 sacs par saison, selon la place disponible.','Pollution −12 ici et −6 sur la case sous le vent.']
export function validMega(m){
 return m==null||typeof m==='object'&&[0,1].includes(m.kind)&&[1,2,3].includes(m.stage)&&typeof m.paused==='boolean'&&!(m.stage===3&&m.paused)
}
export function found(g,c,kind){
 if(![0,1].includes(kind)||!c?.pop||c.mega||c.k===g.space?.elevator||!(c.depot?.steel>=3))return false
 c.depot.steel-=3
 c.mega={kind,stage:1,paused:false}
 return true
}
// Advance all sites before sampling air, independently of city ordering.
export function worksSeason(g,cities){
 for(const c of cities){
  const m=c.mega
  if(!m||m.paused||c.region?.fire)continue
  if(m.stage<3){
   if(c.depot.steel<3)continue
   c.depot.steel-=3
   m.stage++
  }
  if(m.stage!==3||!m.kind||!g.currents)continue
  const k=c.k,x=k%96,d=Math.abs(Math.floor(k/96)-24)
  const next=k-x+(x+(d>9&&d<20?1:95))%96
  const a=g.currents.haze
  a[k]=Math.max(0,a[k]-12)
  a[next]=Math.max(0,a[next]-6)
 }
}
export function garden(c){
 return c.mega?.kind===0&&c.mega.stage===3&&!c.region?.fire?8:0
}
export function sitePanel($,g,c,commit,visit){
 $('megaSite').hidden=!c?.pop
 if(!c?.pop)return
 const m=c.mega,stock=c.depot?.steel||0,b=$('megaBuild'),pick=$('megaChoice')
 if(m)pick.selectedIndex=m.kind
 pick.disabled=!!m
 const occupied=g.space?.elevator===c.k
 const kind=pick.selectedIndex
 $('megaBenefit').textContent=benefits[kind]
 $('megaStatus').textContent=c.name+' · '+stock+' aciers · '+(occupied?'Ascenseur orbital':!m?'Place libre':c.region?.fire?'Incendie':m.stage===3?'En service':m.paused?'En pause':stock<3?'Acier insuffisant':'Chantier actif')
 $('megaStage').value=m?.stage||0
 $('megaHint').textContent=m?.stage===3?'':!m?'3 aciers maintenant, puis 3 par saison pendant 2 saisons.':'Étape '+m.stage+'/3 · 3 aciers par étape restante.'
 b.hidden=m?.stage===3||occupied
 b.disabled=!m&&stock<3
 b.textContent=!m?'Poser les fondations':m.paused?'Reprendre':'Suspendre'
 b.onclick=()=>{
  if(m&&m.stage<3)m.paused=!m.paused
  else if(!found(g,c,kind))return
  commit()
 }
 pick.onchange=()=>sitePanel($,g,c,commit,visit)
 $('megaVisit').hidden=!m||!visit
 $('megaVisit').onclick=()=>visit(c,projects[kind])
}
