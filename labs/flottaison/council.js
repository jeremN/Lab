import {relief,cities,styles,site,ruins,storyArc,decision,choose,diplomacy,explore} from './society.js'
import {free,jobs,network,coord,total} from './drift.js'
import {stability} from './stabilite.js'

export function council(g,tab,{head,row,card,act,open,finish,lens,fallback}){
 const s=g.society,here=g.sea.id
 const go=(label,id)=>act(label,()=>open(id),false,id===tab?'active':'')
 let html=head('Les dernières cités')+'<div class="grid">'+go('Port','port')+go('Familles','families')+go('Diplomatie','diplomacy')+'</div>'
 if(tab==='families'){
  html+='<h3>Code des secours</h3><div class="grid">'+['Manuel','Évacuation immédiate','Remorquage prioritaire'].map((label,i)=>act(label,()=>{s.response=i;finish(tab)},false,(s.response||0)===i?'active':'')).join('')+'</div><p>Le remorqueur dépense deux carburants par intervention, une par relève. En mode manuel, les foyers isolés sont évacués à la troisième relève.</p>'
  const priority=s.families.slice().sort((a,b)=>a.home-b.home||b.needs-a.needs)
  html+='<p>'+priority.length+' familles · métier du premier adulte et besoin le plus urgent du foyer sur 10.</p>'
  html+='<p>Visite de secours · 1 eau par relève pour un foyer. Soif −3 et fatigue −2 par personne. Eau disponible · '+g.sea.water+'</p>'
  const eligible=new Set(g.sea.crew.filter(r=>r.thirst>=3||r.fatigue>=3).map(r=>r.family))
  for(const f of priority)html+=row(f.name+' · nº '+f.id,(jobs[f.job]||'Réserve')+' · '+f.size+' pers. · '+(f.home?'ponton '+f.home:'sans abri'),f.needs+' / 10'+(eligible.has(f.id)?act('Secourir',()=>{if(relief(g,f.id))finish(tab)},!g.sea.water||s.visit===g.turn):''))
 }else if(tab==='diplomacy'){
  html+='<p>Chaque cité dérive et gère ses stocks. Une action par cité toutes les trois relèves. Un pacte débloque des livraisons régulières. Une rivale à court de ressources peut attaquer à la rencontre.</p>'
  for(const [i,c] of s.cities.entries()){
   const ready=g.turn>=c.due
   html+='<h3>'+cities[i]+' · '+coord(c.id)+' · '+(c.ally?'Alliée':c.relation?'Neutre':'Rivale')+'</h3><p>'+c.people+' habitants · '+c.stock+' en réserve · Affinité '+c.relation+'/10</p>'
   if(!ready){html+='<p>Radio disponible dans '+(c.due-g.turn)+' relève(s)</p>';continue}
   const send=k=>()=>{if(diplomacy(g,i,k))finish(tab);else finish(null,'Cales pleines · libère de la place')}
   html+='<div class="grid">'+act('Aider · 2 bois',send('help'),!free(g)&&total(g,0)<2)+act(['Vivres','Métal','Bois','Vivres'][i]+' · −1 aff.',send('trade'),!c.relation||!c.stock)+act('Pacte · 5 aff.',send('ally'),c.ally||c.relation<5)+'</div>'
  }
 }else{
  if(g.mode==='campaign'){
   const k=s.choices.length
   for(const [i,v] of s.choices.entries())html+=row(storyArc[i][0],storyArc[i][v+2],'✓')
   if(decision(g)){
    const [title,desc,...choices]=storyArc[k]
    html+='<h3>'+title+'</h3><p>'+desc+'</p>'
    choices.forEach((v,i)=>{html+=act(v,()=>{if(choose(g,i))finish('port')},!k&&!i&&g.sea.fuel<(g.sea.target===null?2:4),'card')})
   }else if(k<3)html+='<p>Prochaine transmission à la relève '+[3,8,13][k]+'.</p>'
   else html+='<p>'+(!s.choices[2]?'La fédération attend un pacte pour alimenter le réseau commun.':'La centrale autonome est en service.')+'</p>'
  }
  const b=stability(g),n=network(g)
  html+='<h3>Stabilité · '+Math.round(b.mass)+' t</h3><p>Gîte '+(b.roll*57.296).toFixed(1)+'° · assiette '+(b.pitch*57.296).toFixed(1)+'° · franc-bord minimal '+Math.round(b.freeboard*100)+' cm</p>'
  html+='<div class="grid">'+styles.map((v,i)=>act(v,()=>{s.style=i;finish(tab)},false,s.style===i?'active':'')).join('')+'</div>'
  html+=card('Atelier · '+s.parts+' pièces · '+(s.industry?n.fabrication?'actif':'en attente':'arrêté'),'Transformer 1 métal et 2 courant en une pièce par relève à la fonderie. Réparation sur la fiche du ponton.',()=>{s.industry=!s.industry;finish(tab)})
  const visited=s.sites.includes(here)
  html+='<h3>'+ruins[site(g)]+' · '+coord(here)+'</h3><p>'+s.sites.length+' sites explorés · En plongée, descends à 2 m dans le cercle turquoise. Bathyscaphe à quai requis hors bac à sable.</p>'
  if(!fallback)html+=act('Plongée',()=>lens('dive'))
  html+=act(visited?'Site exploré':'Explorer · '+['+5 savoir','+3 pièces','+6 carburants'][site(g)],()=>{explore(g);finish('port')},visited||!free(g)&&!g.ocean.ships.some(v=>v.kind===2&&!v.left))
 }
 return html
}
