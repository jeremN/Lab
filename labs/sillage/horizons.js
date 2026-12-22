// Exploration progression. The clock comes from the fixed simulation step.
import {passages} from './passage.js'
import {catalog} from './architecture.js'
export const sites={
 orbit:['Ascenseur de Lys','La cabine a laissé un enregistrement de Vesta.'],
 wreck:['Épave · an 74','Dernière transmission du transporteur Orée. Sa balise indique Janus.'],
 well:['Anomalie de Janus','Un passage vers le Refuge se dessine dans les données.'],
 belt:['Mine de cuivre','Le minerai voyageait jusqu’aux habitats de Sève.'],
 giant:['Cylindre de Sève','Les serres abritent encore les descendants des premiers colons.'],
 ice:['Transporteur Orée','Deux kilomètres de soutes. Leur registre mentionne une route oubliée.'],
 yard:['Montage Atlas','Des ouvriers ont gravé des coordonnées sur une membrure.']
}
const goods=['Eau','Silicium','Fibres']
const clamp=(n,max,init=0)=>Number.isFinite(n)?Math.min(max,Math.max(0,n)):init
export function manifest(data={}){
 const x={...(data||{})}
 for(const field of ['owned','logs'])if(!Array.isArray(x[field]))x[field]=[]
 return {
  cash:Math.floor(clamp(x.cash,1e7,150)),stock:goods.map((_,i)=>Math.floor(clamp(x.stock?.[i],6))),
  fuel:clamp(x.fuel,100,100),real:x.real===true,manual:x.manual===true,cooling:x.cooling===true,
  owned:Object.keys(catalog).filter(k=>x.owned?.includes?.(k)),logs:Object.keys(sites).filter(k=>x.logs?.includes?.(k)),
  development:Object.fromEntries(passages.map(id=>[id,Math.floor(clamp(x.development?.[id],6))])),
  returnSector:passages.includes(x.returnSector)?x.returnSector:'yard',towing:x.towing===true,refuge:x.refuge===true&&Object.keys(sites).filter(k=>x.logs.includes(k)).length>=3
 }
}
export function cargoMass(plan){
 const h=plan.horizons
 return h.stock.reduce((a,b)=>a+b,0)+(plan.cargo||0)+(plan.delivery?1:0)+(plan.atlasStage===1?1:0)+(h.towing?4:0)+(plan.orders?.active?.stage===2&&plan.orders.active.type==='salvage'?2:0)
}
export function quote(plan,i){
 const n=passages.indexOf(plan.sector)
 return 14+((n*13+i*11+plan.seed)%29)+Math.round(6*Math.sin(plan.elapsed*.012+n+i))
}
export function trade(plan,i,buy){
 const h=plan.horizons,price=quote(plan,i)
 if(buy){
  if(h.cash<price||h.stock.reduce((a,b)=>a+b,0)>=6)return false
  h.cash-=price;h.stock[i]++
 }else{
  if(!h.stock[i])return false
  h.stock[i]--;h.cash+=price-2
  h.development[plan.sector]=Math.min(6,h.development[plan.sector]+1)
 }
 return true
}
export function siteFor(plan){
 if(!sites[plan.sector]||plan.horizons?.refuge)return null
 const [x,y]=plan.sector==='well'?[6,4]:plan.sector==='yard'?[0,5]:[-4,3]
 return {x,y,vx:0,vy:0,site:true}
}
export function advanceSociety(plan,r,p,dt){
 const h=plan.horizons
 if(h.real){
  const before=h.fuel
  h.fuel=Math.max(0,h.fuel-dt*p.thrust*(.87+cargoMass(plan)*.08))
  if(before>8&&h.fuel<=8)return 'Réserve basse · rallie le quai pour refaire le plein'
 }
 if(r.done){
  h.fuel=100
  if(h.towing){
   h.towing=false;h.cash+=120;return 'Remorquage terminé · +120 crédits'
  }
 }
 if(r.surveyed){
  r.surveyed=false
  if(!h.logs.includes(r.sector)){
   h.logs.push(r.sector);h.cash+=65
   if(r.sector==='wreck')h.towing=true
   return r.sector==='wreck'?'Épave arrimée · remorque-la au quai':h.logs.length===3?'Passage du Refuge déchiffré · ouvre la carte':'Journal récupéré · +65 crédits'
  }
 }
 if(r.sector==='well'&&r.site){
  const dx=r.site.x-p.x,dy=r.site.y-p.y,k=dt*3/(1+dx*dx+dy*dy)**1.5
  p.vx+=k*dx;p.vy+=k*dy
 }
 // Berths have a shared cycle. Each ship waits behind the previous arrival.
 const t=plan.elapsed
 for(const [i,s] of r.liners.entries()){
  const phase=(t/54+i/3)%1
  const side=i%2?-1:1
  const u=phase<.20?phase*3.6:phase<.26?.72:Math.min(1,.72+(phase-.26)*3.5),v=Math.max(0,(phase-.58)/.42)
  const ease=a=>a*a*(3-2*a)
  const x=r.port.x-3.1,y=r.port.y-3.4
  s.x=x+(-18-x)*(1-ease(u))+(19-x)*ease(v)
  s.y=y+side*5*(1-ease(u))+(-y+side)*ease(v)
  s.moored=u===1&&!v
  s.waiting=phase>=.20&&phase<.26
  if(s.waiting&&!s.called){
   s.called=true
   if(!r.until||r.until<=r.age)return 'Contrôle · '+s.name+' en attente au quai secondaire'
  }else if(!s.waiting)s.called=false
 }
}
export function operations($,plan,r,save,changeHull,jump){
 const h=plan.horizons,root=$('operations')
 function refresh(){
  root.replaceChildren()
  function add(tag,text){
   const el=document.createElement(tag);el.textContent=text;root.append(el);return el
  }
  function button(text,action,disabled=false){
   const el=add('button',text);el.disabled=disabled
   el.onclick=()=>{action();save();refresh()}
  }
  add('p',h.cash+' crédits · '+h.stock.reduce((a,b)=>a+b,0)+'/6 lots · '+Math.ceil(h.fuel)+' % carburant')
  if(r.site&&!h.logs.includes(plan.sector)){
   button(r.scan?'Annuler le relevé':'Guide vers '+sites[plan.sector][0],()=>{
    r.scan=!r.scan;r.docked=false;r.hold=0;plan.course=null
    $('galaxy').close()
   })
  }
  for(const [key,text] of [['real','Masse et carburant'],['manual','Rotation libre'],['cooling','Radiateurs forcés']]){
   const b=add('button',text+' · '+(h[key]?'oui':'non'))
   b.setAttribute('aria-pressed',String(h[key]))
   b.onclick=()=>{h[key]=!h[key];save();refresh()}
  }
  add('p',r.docked?'Comptoir · développement '+h.development[plan.sector]+'/6':'Marché local · rejoins le quai avec Guide pour échanger')
  goods.forEach((g,i)=>{
   const price=quote(plan,i)
   add('div',g+' × '+h.stock[i])
   button('Acheter '+price,()=>trade(plan,i,true),!r.docked||h.cash<price||h.stock.reduce((a,b)=>a+b,0)>=6)
   button('Vendre '+(price-2),()=>trade(plan,i,false),!r.docked||!h.stock[i])
  })
  if(r.docked){
   const select=add('select','')
   select.setAttribute('aria-label','Coque au comptoir')
   for(const [id,[name,length]] of Object.entries(catalog)){
    if(id===plan.kind)continue
    select.add(new Option(name+' · '+(h.owned.includes(id)?'garage':(80+length)+' crédits'),id))
   }
   const buy=add('button','Embarquer')
   select.onchange=()=>{buy.disabled=!h.owned.includes(select.value)&&h.cash<80+catalog[select.value][1]}
   select.onchange()
   buy.onclick=()=>{
    if(!h.owned.includes(select.value)){h.cash-=80+catalog[select.value][1];h.owned.push(select.value)}
    changeHull(select.value)
   }
  }
  add('p','Journaux · '+h.logs.length+'/7 · trois relevés ouvrent le Refuge')
  for(const id of h.logs)add('div',sites[id].join(' · '))
  if(h.logs.length>=3)button(h.refuge?'Quitter le Refuge':'Passage secret · Refuge',jump)
 }
 refresh()
 return refresh
}
