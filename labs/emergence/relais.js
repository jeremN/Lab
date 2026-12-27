import {affinity,chronicleEvent} from './commonwealth.js'
import {link} from './industry.js'

export const budget=8
export function suppliers(g,site){
 return g.cities.filter(c=>c.pop&&c!==site&&link(g,c.k,site.k)&&affinity(g,c,site)>=-12)
  .sort((a,b)=>link(g,b.k,site.k).level-link(g,a.k,site.k).level||a.k-b.k)
}
export function commissionRelay(g,c){
 const sites=g.orbit.relays??=[]
 if(!c?.pop||!g.cities.includes(c)||sites.length>=3||sites.some(r=>r.base===c.k||!r.online))return false
 sites.push({base:c.k,steel:0,oil:0,online:false,mode:'solar',deliveries:[]})
 return true
}
export function relayNetwork(g){
 const active=new Map()
 for(const r of g.orbit?.relays||[]){
  if(!r.online)continue
  const site=g.cities.find(c=>c.k===r.base)
  if(!site?.pop)continue
  const grid=suppliers(g,site).filter(c=>link(g,c.k,r.base).grid)
  for(const c of [site,...grid]){
   const bonus=active.get(c.k)||{solar:0,scan:false}
   if(r.mode==='scan')bonus.scan=true
   else bonus.solar=Math.max(bonus.solar,c===site?5:2)
   active.set(c.k,bonus)
  }
 }
 for(const d of g.orbit?.districts||[]){
  if(!d.supply)continue
  const bonus=active.get(d.base)||{solar:0,scan:false}
  if(d.mode==="water")bonus.scan=true
  else bonus.solar=Math.max(5,bonus.solar)
  active.set(d.base,bonus)
 }
 return active
}
export function assemble(w){
 const g=w.globe,r=g.orbit.relays?.find(q=>!q.online)
 if(!r||r.turn===w.turn)return
 const c=g.cities.find(q=>q.k===r.base)
 r.turn=w.turn;r.deliveries=[]
 if(!c?.pop){r.wait='Cité inhabitée';return}
 if(!c.power||c.power.balance<0){r.wait='Déficit électrique';return}
 // One local lot and up to three imported units. Keep a repair reserve.
 let quota=3
 for(const source of [c,...suppliers(g,c)]){
  const local=source===c
  const capacity=local?1:Math.max(1,link(g,source.k,c.k).level)
  const n=Math.min(budget-r.steel,capacity,local?1:quota,(source.depot?.steel||0)-(local?0:2))
  if(n<=0)continue
  source.depot.steel-=n;r.steel+=n
  r.deliveries.push([source.k,n])
  if(!local){quota-=n;g.freight.push([source.k,c.k,n,'steel'])}
 }
 if(r.steel<budget){r.wait=r.deliveries.length?'Assemblage':'En attente d’acier';return}
 const fuel=Math.min(2-r.oil,c.depot.oil)
 c.depot.oil-=fuel;r.oil+=fuel
 if(r.oil<2){r.wait='Ravitaillement';return}
 r.online=true;r.wait=''
 chronicleEvent(w,c.name+' · relais solaire déployé')
}

export function relayPanel(g,chosen,refresh,visit){
 const $=id=>document.getElementById(id)
 const sites=g.orbit.relays||[],current=sites.find(r=>!r.online)
 const site=g.cities.find(c=>c.k===chosen)||g.cities.find(c=>c.k===(current||sites.at(-1))?.base)||g.cities.reduce((a,b)=>a.pop>=b.pop?a:b)
 const relay=sites.find(r=>r.base===site.k)
 const supply=suppliers(g,site)
 const count=supply.filter(c=>link(g,c.k,site.k).grid).length
 const state=relay?.online?'En orbite':relay?.wait||'Projet'
 $('rName').textContent=site.name+' · '+state
 $('rNetwork').textContent=supply.length+' liaisons · '+count+' électriques'
 $('rStock').textContent='Acier '+(relay?.steel||0)+'/8 · Pétrole '+(relay?.oil||0)+'/2'
 $('rProgress').value=(relay?.steel||0)+(relay?.oil||0)
 const button=$('rAction')
 button.disabled=!relay&&(!site.pop||!!current||sites.length>=3)
 const scan=relay?.mode==='scan'
 button.textContent=relay?.online?(scan?'Passer au solaire':'Observer l’eau'):relay?'Abandonner le chantier':!site.pop?'Cité inhabitée':current?'Chantier en cours':sites.length>=3?'Trois relais déployés':'Construire le relais'
 button.onclick=()=>{
  if(relay?.online)relay.mode=scan?'solar':'scan'
  else if(relay){
   if(!confirm("Abandonner ce chantier et perdre les matériaux livrés ?"))return
   sites.splice(sites.indexOf(relay),1)
  }
  else if(!commissionRelay(g,site))return
  refresh(site.k)
 }
 const deliveries=relay?.deliveries.map(([k,n])=>g.cities.find(c=>c.k===k)?.name+' +'+n).join(' · ')
 $('rHelp').textContent=relay?.online?(scan?'Eau +5 pour la cité et ses voisines raccordées.':'Énergie +5 ici, +2 par voisine raccordée. Bonus non cumulables.')+' Effet à la saison suivante.':
 relay?[deliveries||'Les pistes, routes et rails livrent l’acier disponible.', 'Abandon sans remboursement.'].join(' '):
 'La cité assemble le relais avec ses partenaires commerciaux. Il faut un solde électrique positif ou nul.'
 $('rSites').replaceChildren(...sites.map(r=>{
  const b=document.createElement('button')
  b.textContent='↗ '+g.cities.find(c=>c.k===r.base)?.name+(r.online?' · '+(r.mode==='solar'?'Solaire':'Eau'):' · '+(r.steel+r.oil)+'/10')
  b.onclick=()=>visit(r.base)
  return b
 }))
}
