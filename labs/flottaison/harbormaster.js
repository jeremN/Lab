import {basins,trades,supplies,directions,fronts,heating,cleanse,found,develop,receive,prepareAttack,guns,reload} from './archipelago.js'
import {coord,weather,free,has,sector,zones,connected,plot} from './drift.js'
import {dispatch} from './horizon.js'

export function management(g,tab,{head,act,card,row,open,ok,finish,tick}){
 const s=g.sea,w=g.world,id=s.id,c=w.colonies.find(q=>q.id===id)
 const update=()=>finish(tab)
 let html=''
 if(tab==='climate'){
  const sky=weather(g),{n,cold,heat}=heating(g,sky)
  html=head('Température et santé')+'<p>'+basins[Math.floor(id/36)]+' · '+fronts[sky.front]+' · '+sky.temperature+' °C · glace '+Math.round(sky.ice*100)+' %</p>'
  html+=row('Chauffage',n+' carburant(s) par relève · réserve '+s.fuel,act(w.heat?'Couper':'Allumer',()=>{w.heat=!w.heat;update()}))
  html+=row('Eau contaminée · '+w.poison+' %','Dessalement · 4 eaux pour retirer 45 points',act('Filtrer',()=>{cleanse(g);update()},!has(g,'water')||s.water<4||!w.poison))
  html+='<p>Le chauffage se déclenche sous 8 °C. Une rue soudée perd 2 °C, une passerelle 7 °C. Sous 4 °C dans les logements ou à partir de 40 % de contamination, les maladies progressent.</p>'
  html+='<h3>'+cold+' logement(s) froid(s)</h3>'
  for(const p of connected(g).filter(p=>['home','tower','beacon'].includes(p.type))){
   const temp=sky.temperature+(heat.get(p.id)||0)
   html+=row('Ponton nº '+p.id,temp<4?'Risque de maladie':'À l’abri',temp+' °C')
  }
  html+=act('Bâtir',()=>open('build'))+act('Prévisions',()=>open('forecast'))
 }else if(tab==='colonies'){
  html=head('Archipel · '+w.colonies.length+'/12')+'<p>'+coord(id)+' · '+zones[sector(g).region][0]+' · '+basins[Math.floor(id/36)]+'</p>'
  if(!c&&w.colonies.length<12)html+=card('Établir une colonie',free(g)?'Choisir la production locale':'Un quai, 24 habitants, 5 bois et 4 métal. Six habitants en bonne santé partent.',()=>open('found'),!free(g)&&(!has(g,'dock')||g.people<24||g.people-g.sick<6||!ok(5,4)))
  html+=act('Carte',()=>open('chart'))+act('Haute mer',()=>open('horizon'))
  for(const q of w.colonies){
   const tug=g.ocean.ships.find(v=>!v.kind&&!v.left)
   const linked=g.ocean.ships.some(v=>!v.kind&&v.left&&v.dest===q.id)
   const here=q===c
   html+='<h3>'+coord(q.id)+' · '+trades[q.trade]+' '+q.level+'</h3>'
   html+=row(q.stock+'/30 '+supplies[q.trade],q.people+' colons · coque '+q.integrity+'/10',
    here?act('Charger',()=>{receive(g,q,30);update()},!q.stock):
    act(linked?'En route':'Convoi',()=>{if(dispatch(g,tug,q.id)){tug.repeat=true;update()}else finish(null,'Vérifie le quai et le carburant.')},linked||!tug))
   if(free(g)&&!here)html+=act('Rejoindre',()=>{if(plot(g,q.id))finish(null,trades[q.trade])},!!w.skirmish)
   const repair=q.integrity<10
   html+=act(repair?'Réparer · 1 bois, 1 métal':'Agrandir · 3 bois, 2 métal',()=>{develop(g,q);update()},repair?!ok(1,1):q.level>=3||!ok(3,2))
  }
  html+='<p>Le stock reste sur place jusqu’au chargement. Pour une rotation, garde un remorqueur libre, un quai et du carburant. Une patrouille limite les dégâts.</p>'
 }else if(tab==='found'){
  html=head('Fonder à '+coord(id))
  trades.forEach((v,i)=>{html+=card(v,'Production de '+supplies[i],()=>{if(found(g,i))finish('colonies')})})
 }else{
  const b=w.skirmish
  html=head('Défense du port')+'<p>'+w.battles+' victoire(s) · '+guns(g).length+' batterie(s) · '+w.shells+' obus en réserve</p>'
  if(b){
   html+='<h3>Priorité de tir · salve '+(b.round+1)+'/6</h3>'
   for(const v of b.raiders)html+=row(directions[v.side],v.hp+' points de coque · '+(v.range<=1?'Au contact':'Distance '+v.range),
    act('Viser',()=>{b.aim=v.side;update()},false,b.aim===v.side?'active':''))
   html+='<p>Chaque relève déclenche une salve puis les vedettes avancent. Défends les bords exposés avec des digues. La retraite coûte six points de moral.</p>'
   html+='<div class="grid">'+['Salve','Blindage','Retraite'].map((v,i)=>act(v,()=>{w.mode=i;update()},false,w.mode===i?'active':'')).join('')+'</div>'
   html+='<p>'+['Viser la vedette prioritaire.','Limiter les dégâts à deux par impact.','Abandonner la position à la prochaine relève.'][w.mode]+'</p>'
   html+=act('Passer une relève',()=>{document.querySelector('dialog').close();tick()},false,'primary')
  }else if(free(g)||s.contact==='pirate'){
   html+=card('Engager les vedettes','La cité reste sur place pendant le combat.',()=>{prepareAttack(g);finish(null,'Bataille engagée · sélectionne une cible dans Défense')})
  }else html+='<p>Dans les eaux pirates, un escorteur au port peut prévenir un abordage. Les batteries tirent un obus supplémentaire chacune.</p>'
  html+=act('5 obus · 1 métal',()=>{reload(g);update()},!ok(0,1)||w.shells>=60)
  html+=act('Bâtir',()=>open('build'))
 }
 return html
}
