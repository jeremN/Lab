import {consignment} from './supply.js'
import {link} from './industry.js'

// A route selector follows a consignment through its transfer. The shipment
// still travels along the active road in the 2D and 3D views.
export function manifest($,w,focus,save,refresh){
 const pick=$('haulPick'),stops=$('haulStops'),policy=$('relayPolicy')
 return function draw(c){
  const g=w.globe,towns=new Map(g.cities.map(q=>[q.k,q]))
  const stock=c?.storehouse
  policy.hidden=!stock||!c.pop
  if(!policy.hidden){
   $('relaySwitch').textContent=stock.closed?'Ouvrir le relais':'Fermer le relais'
   $('relaySwitch').onclick=()=>{stock.closed=!stock.closed;save();refresh()}
   $('relayTotals').textContent=c.name+' · '+(stock.handled||0)+' pièces relayées · +'+(stock.fees||0)+' crédits'
  }
  const loads=(g.haul||[]).map(l=>({...consignment(l),l}))
  const score=r=>Number(r.via!=null)+2*Number(c&&[r.seller,r.via,r.buyer].includes(c.k))
  loads.sort((a,b)=>score(b)-score(a))
  const previous=pick.value
  pick.replaceChildren(...loads.map(({seller,buyer,via,l})=>new Option(
   towns.get(seller).name+' → '+towns.get(buyer).name+(via!=null?' · relais':''),[seller,via,buyer].join('/'))))
  if([...pick.options].some(o=>o.value===previous))pick.value=previous
  $('haulTrip').hidden=!loads.length
  $('haulTitle').textContent=loads.length?'Pièces en transit · '+loads.length:'Aucun convoi de pièces'
  pick.onchange=()=>{
   const r=loads[pick.selectedIndex]
   if(!r)return
   const {seller,via,buyer,eta,l}=r
   const ids=via==null?[seller,buyer]:[seller,via,buyer]
   stops.replaceChildren(...ids.map((k,i)=>{
    const button=document.createElement('button')
    button.textContent=towns.get(k).name
    button.title=['Expéditeur','Relais','Destinataire'][k===buyer?2:i]
    button.setAttribute('aria-label',button.title+' · '+button.textContent)
    if(i)button.classList.toggle('activeLeg',k===l.to)
    button.onclick=()=>focus(k,16)
    return button
   }))
   const mode=link(g,l.from,l.to)?.level===3?'Train':'Camion'
   const leg=via==null?'Direct':l.origin==null?'Relais 1/2':'Relais 2/2'
   $('haulEta').textContent=mode+' · '+l.n+' p. · '+leg+' · arrivée G'+(w.turn+eta)
   $('haulBar').max=l.duration;$('haulBar').value=l.elapsed
  }
  pick.onchange()
 }
}
