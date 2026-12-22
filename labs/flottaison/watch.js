import {free,plans,weather} from './drift.js'
import {riskReport,directions,storms,upgrades,equip,forecastStorm,strike,salvageDebris} from './tempests.js'
import {overlays,survey,stages,quarter} from './quarters.js'
const ramp=v=>'hsl('+Math.round(9+v*153)+' 61% 57%)'
const quarters=['Cœur historique','Résidentiel','Industrie','Cultures','Port']
export function chart(g,layer,frame,angle=0){
 const data=frame?frame.d.map(([id,x,z,type,,,stage,,,])=>({p:{x,z,type,id},value:stage/4,text:stages[stage]})):survey(g,layer,angle)
 const links=frame?frame.l:g.links.filter(e=>!e.broken).map(e=>[e.a,e.b,e.welded])
 const size=Math.max(2,...data.map(({p})=>Math.max(Math.abs(p.x),Math.abs(p.z))+.72))
 const xy=id=>data.find(q=>q.p.id===id).p
 let html='<svg class="soundings" viewBox="'+[-size,-size,size*2,size*2].join(' ')+'" aria-label="Plan de la cité">'
 for(const [a,b,weld] of links)html+='<line x1="'+xy(a).x+'" y1="'+xy(a).z+'" x2="'+xy(b).x+'" y2="'+xy(b).z+'" stroke="#8ba9ae" stroke-width="'+(weld?.38:.095)+'"/>'
 for(const {p,value} of data){
  const c=layer||frame?ramp(value):['#ffd674','#59cebd','#ef8762','#a9d77c','#74b1f5'][quarters.indexOf(quarter(p))]
  html+='<g transform="translate('+p.x+' '+p.z+')"><rect x="-.41" y="-.41" width=".82" height=".82" rx=".18" fill="'+c+'"/><text y=".115" fill="#102631" text-anchor="middle" style="font: bold .32px sans-serif">'+p.id+'</text></g>'
 }
 return html+'</svg>'
}
function tensions(g,{lines,debris,cascades,risk},angle){
 if(!lines.length)return ''
 const docks=new Map(g.docks.map(p=>[p.id,p]))
 const dx=Math.cos(angle),dz=Math.sin(angle)
 let paths='',nodes=''
 const hits=debris.filter(q=>q.target)
 const hottest=lines.reduce((a,b)=>a.load/a.limit>b.load/b.limit?a:b)
 for(const {e,round} of lines){
  const a=docks.get(e.a),b=docks.get(e.b)
  paths+='<path d="M'+a.x+' '+a.z+'L'+b.x+' '+b.z+'" stroke="'+(round===null?'#65d6c3':round?'#ffbf57':'#ff7164')+'" stroke-width=".102"/>'
 }
 for(const q of risk){
  const {x,z}=docks.get(q.id)
  nodes+='<circle cx="'+x+'" cy="'+z+'" r=".24" fill="'+(q.sinks?'#ff8065':q.loss?'#ffd383':'#bdeddf')+'"/><text x="'+x+'" y="'+(z+.074)+'" text-anchor="middle" fill="#062732" font-size=".24">'+q.id+'</text>'
 }
 for(const q of debris){
  const d=q.target?q.travel:Math.min(.94,q.travel)
  paths+='<g transform="translate('+q.x+' '+q.z+') rotate('+(angle*180/Math.PI)+')" fill="#fff"><path d="M0 -.27H'+d+'" stroke="#fff" stroke-dasharray=".09 .05" stroke-width=".035"/><path d="M'+d+' -.27l-.16 -.08v.16Z"/></g>'
 }
 const points=risk.map(q=>docks.get(q.id))
 for(const q of debris){
  const d=q.target?q.travel:Math.min(.94,q.travel)
  points.push({x:q.x+d*dx,z:q.z+d*dz})
 }
 const xs=points.map(p=>p.x),zs=points.map(p=>p.z)
 const x=Math.min(...xs)-.46,z=Math.min(...zs)-.46
 const bounds=[x,z,Math.max(...xs)+.46-x,Math.max(...zs)+.46-z]
 const label=(n,word)=>n+' '+word+(n===1?'':'s')
 return '<div class="strain"><strong>'+label(hits.length,'impact')+' · '+label(cascades,'rupture')+' en cascade</strong>'+
 '<svg role="img" aria-label="Trajectoires des débris et tensions" viewBox="'+bounds.join(' ')+'">'+paths+nodes+'</svg>'+
 '<small><b>Stable</b> · <b>Rupture</b> · <b>Cascade</b><br>→ Débris · Amarre '+hottest.e.a+'–'+hottest.e.b+' à '+Math.round(100*hottest.load/hottest.limit)+' % de sa limite</small></div>'
}
export function watch(g,tab,p,{head,row,act,open,finish,ok,view,lens,fallback,select},state){
 const s=g.storm,f=forecastStorm(g),u=g.urban
 const group=items=>'<div class="grid">'+items.join('')+'</div>'
 const buttons=(labels,current,choose)=>group(labels.map((label,i)=>act(label,()=>choose(i),false,current===i?'active':'')))
 let html=group(['Vagues','Cartes','Histoire'].map((name,i)=>act(name,()=>open(['storm','maps','past'][i]))))
 if(tab==='past'){
  const last=u.history.at(-1)
  html+=head('Mémoire du port')+'<div id="trace">'+chart(g,0,last)+'</div><p id="moment">Relève '+(last.turn+1)+' · '+last.people+' habitants</p><input aria-label="Relève" type="range" id="year" min="0" max="'+(u.history.length-1)+'" value="'+(u.history.length-1)+'">'+act('Rejouer',()=>state.play(),u.history.length<2)
  return html+'<p>Du rouge au vert, les cinq stades de construction. Le registre conserve la fondation et les 63 dernières relèves.</p>'
 }
 if(tab==='maps'){
  html+=head('Influence · '+overlays[state.layer])+buttons(overlays,state.layer,i=>{state.layer=i;open(tab)})+chart(g,state.layer,null,state.angle)
  const key=['Les couleurs identifient les activités.','Chaufferies et pertes de chaleur.','Production et demande du réseau.','Eau potable disponible sur le réseau.','Distance au phare en passerelles.','Contamination et proximité industrielle.','Part de houle dissipée au prochain impact ou selon le cap d’essai.','Hauteur restante au-dessus de l’eau.']
  html+='<p>'+key[state.layer]+(state.layer?' Vert favorable, rouge critique.':'')+'</p>'
  for(const {p:q,text} of survey(g,state.layer,state.angle))html+=row(plans[q.type][0]+' nº '+q.id,text,act('Voir',()=>select(q.id)))
  return html
 }
 if(tab==='walls'){
  html+=head('Protection · nº '+p.id)+'<p>Face au '+directions[(2-2*(p.orientation||0)+8)%8].toLowerCase()+'. Oriente le mur vers la provenance de la vague.</p>'
  html+=act('Tourner de 90°',()=>{p.orientation=((p.orientation||0)+1)%4;finish(tab)})
  upgrades.forEach(([title,w,m,desc],i)=>{
   html+=row(title,desc,act(i===(p.defense||0)?'Installé':free(g)||!i?'Choisir':w+' bois · '+m+' métal',()=>{equip(g,p,i);finish(tab)},i===(p.defense||0)||!ok(w,m)||!!p.flood||p.away))
  })
  return html
 }
 html+=head('La colère des océans')
 if(f)html+='<div class="stormAlert"><strong>'+f.name+' · '+(f.delay?'dans '+f.delay+' relève(s)':'prochaine relève')+'</strong><br>'+(f.height?f.height+' m vers '+directions[f.bearing]:'Accalmie')+' · pic '+f.peak+' m</div>'
 else if(!free(g))html+='<p>Aucun front détecté. Une bouée étend la veille à douze relèves.</p>'
 const tide=weather(g).tidal
 const local=f?f.angle:(((free(g)?state.angle:0)-s.bearing+8)%8)*Math.PI/4
 const face=(Math.round(local*4/Math.PI)+4)%8
 html+='<p>Courant de marée '+(Math.abs(tide)>.95?'fort':Math.abs(tide)>.4?'modéré':'faible')+' · Oriente les murs vers le '+directions[face].toLowerCase()+' sur le plan.'+'</p>'
 if(f?.height||free(g)){
  const height=f?.height||state.testHeight||16
  if(!f)html+='<h3>Prévision sans dégâts</h3>'+group([8,16,20,28].map(h=>act('Simuler '+h+' m',()=>{state.testHeight=h;open(tab)},false,h===height?'active':'')))
  const report=riskReport(g,height,f?.bearing??state.angle)
  const exposed=report.risk.filter(q=>q.loss).sort((a,b)=>Number(b.sinks)-Number(a.sinks)||b.loss-a.loss)
  html+='<p>À '+height+' m · '+exposed.length+' pontons exposés · '+report.failures.length+' liaisons menacées</p>'
  html+=tensions(g,report,local)
  for(const q of exposed.slice(0,3))html+=row('Ponton nº '+q.id,q.sinks?'Risque de naufrage':q.id===1?'Moral −'+q.loss:'Dégâts +'+q.loss,act('Voir',()=>select(q.id)))
 }
 html+=row('Portes étanches','Toutes les passes équipées',act(s.closed?'Ouvrir':'Fermer',()=>{s.closed=!s.closed;finish(tab)}))
 html+=row('Orientation · '+directions[s.bearing],'Tourne la cité par rapport à la houle. Une unité de carburant.',act('Pivoter 45°',()=>{if(!free(g))g.sea.fuel--;s.bearing=(s.bearing+1)%8;finish(tab)},!free(g)&&g.sea.fuel<1+(g.sea.target===null?0:2)))
 html+=act('Équiper le ponton nº '+p.id,()=>open('walls'))
 if(!fallback)html+=act('Cinéma · '+(s.cinema?'oui':'non'),()=>{s.cinema=!s.cinema;finish(tab)})
 if(s.scrap)html+=act('Récupérer les débris · '+s.scrap,()=>{const n=salvageDebris(g);finish(null,n?'Métal +'+n:'Cales pleines')})
 if(free(g)){
  html+='<h3>Bassin d’essai · vague vers '+directions[state.angle]+'</h3>'+buttons(directions,state.angle,i=>{state.angle=i;open(tab)})
  html+=act(s.damage?'Dégâts activés · désactiver':'Sans dégâts · activer la destruction',()=>{s.damage=!s.damage;finish(tab)},false,s.damage?'active':'')
  html+=group([4,8,12,16,20,28].map(h=>act(h+' m',()=>{
   const msg=strike(g,h,state.angle,3,s.damage)
   finish(null,msg)
   if(s.cinema&&!fallback)lens('tempest')
  })))
 }else html+='<h3>Campagne des tempêtes</h3>'+storms.map(([n,train],i)=>row(n,train.join(' · ')+' m',s.index>i?'✓':s.index===i?'À venir':'—')).join('')
 return html
}
