import {free,coord,zones,sector,plans} from './drift.js'
import {factions,hulls,missions,endings,laws,order,dispatch,pact,vote,yard} from './horizon.js'

export function admiralty(g,{act,card,row,head,finish,open,ok,lens,fallback},tab,vessel){
 const o=g.ocean,s=g.sea,port=o.ports[s.id]
 const state=id=>{
  const p=o.ports[id]
  return factions[p.owner]+' · '+(p.safe?'Sécurisé':'Danger '+p.threat+'/3')+' · '+p.wreck+' gisement(s)'
 }
 const refresh=(action)=>{if(action)finish(tab)}
 let html=''
 if(tab==='horizon'){
  html=head('Haute mer')+'<p>'+coord(s.id)+' · '+state(s.id)+'</p>'
  if(o.raid)html+='<p class="warning">Abordage dans '+o.raid+' relève(s). Garde un escorteur au port ou négocie avec les pirates.</p>'
  html+='<div class="grid">'+act('Conseil',()=>open('senate'))+act('Plongée',()=>lens('dive'),fallback)+act('Prévisions',()=>open('forecast'))+'</div>'
  html+='<h3>Armement · '+o.ships.length+' / 8</h3>'
  hulls.forEach((name,i)=>{
   const ready=yard(g,i)
   html+=row(name,missions[i]+' · '+(!ready?plans[['dock','harbour','salvage'][i]][0]+' requis':free(g)?'Gratuit':'2 bois · '+(i+1)+' métal'),act('Lancer',()=>refresh(order(g,i)),!ready||o.ships.length>=8||!ok(2,i+1)))
  })
  html+='<h3>Ordres de mission</h3>'
  if(!o.ships.length)html+='<p>Lance un remorqueur. Après avoir visité un deuxième secteur, ouvre une route vers le premier. Un escorteur en attente protège la cité.</p>'
  for(const v of o.ships){
   const desc=v.left?coord(v.dest)+' · '+v.left+' relève(s)'+(v.repeat?' · rotation':''):'Au port'
   html+=row(hulls[v.kind]+' nº '+v.id,desc,act(v.left?'Ordres':missions[v.kind],()=>open('orders',v.id)))
  }
  html+='<p>'+o.trade+' unités livrées · '+o.depths+' épaves explorées · '+o.ports.filter(q=>q.safe).length+' secteurs sécurisés.</p>'
 }else if(tab==='orders'){
  const v=o.ships.find(q=>q.id===vessel)
  html=head(hulls[v.kind]+' nº '+v.id)+'<p>'+['Commerce avec un autre secteur visité. Le danger réduit les livraisons. Une rotation repart tant que le carburant et le quai restent disponibles.','Chaque patrouille réduit le danger de deux points. À zéro, le secteur passe sous la bannière de ta faction la plus proche.','Chaque plongée locale rapporte du savoir et jusqu’à trois unités de métal. Le gisement reste épuisé après ton départ.'][v.kind]+'</p>'
  if(v.kind===0)html+=act(v.repeat?'Arrêter la rotation':'Répéter le trajet',()=>{v.repeat=!v.repeat;finish('horizon')})
  if(v.left)html+='<p>Mission vers '+coord(v.dest)+' · retour dans '+v.left+' relève(s).</p>'
  else{
   const ids=s.seen.filter(id=>v.kind===0?id!==s.id:v.kind===2?id===s.id:true)
   if(!ids.length)html+='<p>Rejoins un autre secteur pour ouvrir une route.</p>'
   if(!yard(g,v.kind))html+='<p>Raccorde le bâtiment de départ au phare.</p>'
   for(const id of ids){
    const p=o.ports[id],cost=free(g)||o.treaty[p.owner]||o.law===1&&v.kind===1?0:1
    html+=card(coord(id)+' · '+zones[sector(g,id).region][0],state(id)+' · '+cost+' carburant',()=>{
     if(dispatch(g,v,id))finish('horizon')
    },!yard(g,v.kind)||v.kind===2&&p.wreck<=o.ships.filter(q=>q.kind===2&&q.left&&q.dest===id).length||!free(g)&&s.fuel<cost+(s.target===null?0:2))
   }
   html+=act('Retirer du service',()=>{o.ships=o.ships.filter(q=>q!==v);finish('horizon')})
  }
  html+=act('Retour',()=>open('horizon'))
 }else if(tab==='senate'){
  html=head('Conseil maritime')+'<p>Chaque mission ou signal traité rapporte un point à la faction locale. À deux points, signe un pacte pour naviguer gratuitement sur ses eaux.</p>'
  factions.forEach((name,i)=>{
   html+=row(name,o.rep[i]+' points · '+o.ports.filter(p=>p.owner===i).length+' secteurs',act(o.treaty[i]?'Alliés':'Pacte',()=>refresh(pact(g,i)),o.treaty[i]||!free(g)&&o.rep[i]<2))
  })
  html+='<h3>Destin de la cité</h3>'
  if(g.mode!=='campaign'||s.chapter!==5)html+='<p>Disponible après la première fusion dans la campagne du Dernier phare.</p>'
  else if(o.ending!==null)html+='<h3>'+endings[o.ending][0]+'</h3><p>'+endings[o.ending][1]+' La navigation reste libre.</p>'
  else if(o.law===null){
   html+='<p>Choisis une constitution définitive pour cette campagne.</p>'
   laws.forEach(([title,desc],k)=>{html+=card(title,desc,()=>refresh(vote(g,k)))})
  }else html+='<h3>'+laws[o.law][0]+'</h3><p>'+laws[o.law][1]+'</p><p>'+[g.people+' habitants · '+o.treaty.filter(Boolean).length+' pactes',o.ports.filter(p=>p.safe).length+' secteurs sécurisés',o.depths+' épaves explorées'][o.law]+'</p>'
  html+=act('Haute mer',()=>open('horizon'))
 }
 return html
}
