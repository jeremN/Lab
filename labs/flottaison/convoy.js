import {coord,cell,plot,free,homes} from './drift.js'
import {basins} from './archipelago.js'
import {cities} from './society.js'
import {basin,hazard,passage,rendezvous,encounter} from './migration.js'

function chart(g,path){
 const ids=path.ids
 const center=Math.floor((Math.floor(ids[0]/6)+Math.floor(ids.at(-1)/6))/2)
 const start=Math.max(0,Math.min(16,center-3))
 const x=id=>31+44*(coord(id).charCodeAt(0)-65)
 const y=id=>19+27*(Math.floor(id/6)-start)
 const pos=id=>x(id)+','+y(id)
 let svg='<svg class="passage" role="img" aria-label="Itinéraire et températures" viewBox="0 0 282 224">'
 for(let k=0;k<8;k++){
  const r=start+k
  if(k&&r%6===0)svg+='<path d="M4 '+(k*27+5)+'h274" stroke="#fff1cb" stroke-width="1" stroke-dasharray="3 4"/>'
  for(let col=0;col<6;col++){
   const id=cell(col,r),w=hazard(g,id)
   const color=w.cyclone?'#8a4241':w.temperature<4?'#296090':w.temperature>32?'#905435':'#16545b'
   svg+='<g transform="translate('+pos(id)+')"><rect x="-21" y="-12" width="42" height="24" rx="5" fill="'+color+'"/>'+
    '<text text-anchor="middle" y="4" fill="#dbf2ed" font-size="10">'+(w.cyclone?'☈ ': '')+w.temperature+'°</text></g>'
  }
 }
 svg+='<polyline points="'+ids.map(pos).join(' ')+'" stroke="#ffd387" stroke-linejoin="round" stroke-width="3" fill="none"/>'
 for(const id of ids){
  const first=id===ids[0],last=id===ids.at(-1)
  svg+='<g transform="translate('+pos(id)+')"><rect x="-16" y="-9" width="32" height="18" rx="6" fill="'+(first?'#ffcd72':last?'#91ebd7':'#142d37')+'"/><text text-anchor="middle" y="4" font-size="11" font-weight="700" fill="'+(first||last?'#132932':'#ffce7e')+'">'+coord(id)+'</text></g>'
 }
 return svg+'</svg>'
}

export function convoy(g,i,{act,head,open,save,render}){
 const c=g.society.cities[i],route=passage(g,i),end=route.ids.at(-1)
 const meet=encounter(g,i),here=c.id===g.sea.id
 const risk=hazard(g,c.id)
 function refresh(){
  save();render();open('migration',i)
 }
 function action(k){
  if(rendezvous(g,i,k))refresh()
 }
 let html=head('Routes des cités')+'<div class="convoys">'+cities.map((name,j)=>act(name,()=>open('migration',j),false,i===j?'active':'')).join('')+'</div>'
 html+='<div class="landfall"><strong>'+coord(c.id)+' → '+coord(end)+'</strong><span>'+basins[basin(end)]+'</span></div>'
 html+='<p>'+c.people+' habitants · '+c.stock+' en réserve · Affinité '+c.relation+'/10</p>'
 if(!here){
  if(free(g))html+=act('Rejoindre '+cities[i]+' à '+coord(c.id),()=>{if(plot(g,c.id))refresh()},!!g.world.skirmish,'card')
  else html+=act('Tracer un cap depuis '+coord(g.sea.id),()=>open('chart',basin(g.sea.id)),false,'card')
 }else if(!meet)html+='<p>Rencontre suspendue pendant le combat.</p>'
 else{
  html+='<div class="meeting"><strong>'+ (meet.distress?'Appel de détresse':'À couple avec '+cities[i])+'</strong> · '+Math.max(0,homes(g)-g.people)+' places libres'
  html+=act('1 métal contre 3 '+(meet.goods===2?'vivres':'bois'),()=>action('trade'),!meet.trade)
  if(meet.distress)html+=act(meet.rescue?'Secourir '+meet.rescue+' personnes':'Secours indisponibles',()=>action('rescue'),!meet.rescue)
  html+=act(c.joined?'Quartier intégré':'Fusion · 12 habitants et une tour',()=>action('merge'),!meet.merge)
  if(!c.joined&&!meet.merge)html+='<small>Fusion dès 3 d’affinité ou avec un pacte. Il faut une place pour la tour et 24 habitants dans la cité voisine.</small>'
  if(!meet.trade)html+='<small>'+(g.turn<c.due?'Radio en attente · '+(c.due-g.turn)+' relève(s)':'Vérifie le métal, les réserves et la place en cale.')+'</small>'
  html+='</div>'
 }
 html+=chart(g,route)+'<p>'+basins[basin(c.id)]+' · '+risk.temperature+' °C'+(risk.cyclone?' · Cyclone':'')+'<br>Vers '+coord(route.ids[1])+' dans '+(route.depart-g.turn+1)+(route.depart===g.turn?' relève. ':' relèves. ')+'La ligne pointillée sépare les bassins.</p>'
 return html+act('Diplomatie',()=>open('diplomacy'))+act('Carte des courants',()=>open('chart',basin(c.id)))
}
