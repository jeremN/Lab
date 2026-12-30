import {dispatch as reliefTeam} from './secours.mjs'
import {download} from '../shared/copie22.mjs'
import {book,story as watchStory,echo,stations20} from './veillees.mjs'
import {rescue} from './drift.js?v=20'
import {cities as capitals} from './society.js'
import {chartWreck} from './archipel15.js'
import {dispatchDiver} from './banquise.js'
import {convoy} from './convoy.js'
import {stations as fixedSites,equipped,colony,surveyReef} from './sounder.js'
import {forecastStorm} from './tempests.js'
import {evolveCity,proposals,patterns,stages,quarter} from './quarters.js'
import {watch,chart} from './watch.js'
const stations=[...fixedSites,...stations20]
const nearby=d=>stations.findIndex(q=>Math.hypot(d.x-q.x,d.z-q.z)<=q.range)
const radar={layer:0,angle:0}
let playback
function timeline(){
 const frames=g.urban.history,range=$('#year')
 const show=()=>{
  const f=frames[+range.value]
  $('#moment').textContent='Relève '+(f.turn+1)+' · '+f.people+' habitants · '+f.d.length+' pontons'
  $('#trace').innerHTML=chart(g,0,f)
 }
 range.oninput=()=>{clearInterval(playback);show()}
 radar.play=()=>{
  clearInterval(playback);range.value=0;show()
  playback=setInterval(()=>{
   if(!dialog.open||!range.isConnected||+range.value>=frames.length-1)return clearInterval(playback)
   range.value=+range.value+1;show()
  },420)
 }
}
import {council} from './council.js'
import {site,explore,ruins,decision,evacuate,censusFamilies} from './society.js'
import {buoyancy} from './stabilite.js'
import {management} from './harbormaster.js'
import {basins,cells,weld,edgeBit,sample} from './archipelago.js'
import {admiralty} from './admiralty.js'
import {refit,salvage,expand,scuttle,endings} from './horizon.js'
import {saveStore} from '../shared/storage.js'
import {taskWorker} from '../shared/task.js'
import {forecast} from './outlook.js'
import {tow} from './secours.js'
import {landing,distribute,create,valid,pier,plans,techs,total,load,capacity,connected,sites,build,demolish,transfer,reinforce,repair,study,weather,zone,zones,course,obstacle,progress,has,free,homes,sailors,jobs,tasks,fleet,policies,need,stress,strength,events,decide,advance} from './drift.js?v=20'
import {berths,canRemove,sector,coord,cell,destination,plot,canSteer,resident,network,moveSites,relocate,island,voyages,launch,recall,negotiate,signals,story,upgrade,extinguish} from './drift.js?v=20'
import {city,paints} from './city.js?v=21'
const $=q=>document.querySelector(q),dialog=$('dialog'),body=$('#body'),canvas=$('canvas')
const icons={
 build:'M4 20l9-10m-5-4 4-4 9 9-4 4zM3 19l2 2',
 fleet:'M3 13l9-4 9 4-3 6H6zM7 11V6h10v5M12 6V2M3 22q3-2 6 0 3-2 6 0 3-2 6 0',
 people:'M2 21V10l5-4 5 4v11M12 21H2M13 8V3h8v18h-9M6 20v-6h2v6m8-13h2m-2 4h2m-2 4h2',
 course:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0zM17 7l-3 7-7 3 3-7z',
 science:'M8 3h8m-6 0v7L4 20q0 1 2 1h12q2 0 2-1l-6-10V3M8 14h8',
 wood:'M2 15L15 2l6 6L8 21zM2 15l6 6m-2-9 4 4M12 9l2-2',
 steel:'M2 16l4-8h12l4 8-4 3H6zM6 8l5 4h9m-9 0-5 7',
 fish:'M3 6l5 4q8-7 14 2-6 9-14 2l-5 4zM17 11v1',
 crew:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0zM4 21q0-7 8-7t8 7',
 heart:'M12 21L3 12C-1 4 8 1 12 7c4-6 13-3 9 5z'
}
const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+icons[k]+'"/></svg>'
const key=mode=>'flottaison-1-'+mode
const session=window.LabSession
let g,selected=1,placing='',timer=null,view,notice='',fallback=false
const actions=[],archive=saveStore('flottaison')
let orientation=0,shape=0,worker
function lens(mode,id=0,night=false){
 stop();placing='';dialog.close()
 view.lens?.(mode,id,night)
 document.body.classList.toggle('quai',mode==='quai'||mode==='gallery')
 document.body.classList.toggle('diving',mode==='dive')
 if(mode==='city')save()
 document.body.classList.toggle('cinema',mode!=='city')
 $('#caption').textContent=mode==='market'?(landing(g)?.protest?'Manifestation':g.meal===g.turn?'Repas partagé':'Marché du quai'):mode==='gallery'?'Coursives':mode==='quai'?'Promenade':mode==='tempest'?'Impact · '+g.storm.wave.height+' m':mode==='section'?'Coupe · '+name(pier(g,selected)):mode==='dive'?coord(g.sea.id)+' · '+g.ocean.ports[g.sea.id].wreck+' gisement(s)':mode==='walk'?'Quart de bord · nº '+id:'Diorama'
 render()
}
async function archiveAction(restore){
 const slot=g.mode,el=$('#archiveResult')
 try{
  if(!restore){
   const bytes=await archive.put(slot,g)
   el.textContent='Instantané conservé · '+Math.ceil(bytes/1024)+' Ko'
   return
  }
  const state=await archive.get(slot)
  if(!el.isConnected||slot!==g.mode)return
  if(!state||!valid(state)||state.mode!==slot){el.textContent='Aucun instantané valide pour ce mode.';return}
  el.innerHTML=card('Restaurer la relève '+(state.turn+1),'Remplace la partie courante de ce mode',()=>{
   if(!session.write(key(slot),JSON.stringify(state)))return
   dialog.close();resume(slot)
  })
 }catch{el.textContent='Stockage compressé indisponible. La sauvegarde standard reste indépendante.'}
}
async function outlook(){
 const el=$('#outlook')
 try{
  worker??=location.protocol==='file:'||!document.querySelector('script[src="../session.js"]')?
   {run:data=>forecast(structuredClone(data))}:taskWorker(new URL('lookout.js',location.href),forecast)
  const steps=await worker.run(g)
  if(!el.isConnected)return
  el.innerHTML=steps.map(v=>row('Relève '+v.turn+' · '+v.region,
   [v.wave?'Vague '+v.wave+' m':'',v.collision?'Collision nº '+v.collision:'',v.hurricane?'Ouragan':'',v.isolated?v.isolated+' isolé(s)':'',v.decision?'Décision requise':'',v.loss?'Fin de partie':''].filter(Boolean).join(' · '),
   v.food+' vivres<br>'+v.water+' eaux')).join('')
 }catch{el.textContent='Prévisions indisponibles.'}
}

function stop(){clearInterval(timer);timer=null;$('#play').textContent='▶︎';$('#play').setAttribute('aria-label','Lecture automatique')}
function save(){evolveCity(g);session.write(key(g.mode),JSON.stringify(g))}
function resume(mode,fresh=false){
 stop();g=fresh?create(mode):session.read(key(mode),d=>valid(d)&&d.mode===mode)||create(mode)
 upgrade(g);selected=1;orientation=0;shape=0;placing='';notice=''
 if(fresh)save()
 if(location.protocol!=='file:')history.replaceState(null,'',mode==='sandbox'?'#libre':mode==='campaign'?'#campagne':'#survie')
 render()
 if(g.event!==null||g.end)open('episode')
}
function act(label,fn,disabled=false,style=''){
 const index=actions.push(fn)-1
 return '<button class="'+style+'" data-do="'+index+'" '+(disabled?'disabled':'')+'>'+label+'</button>'
}
function row(title,info,right){return '<div class="row"><span>'+title+(info?'<br><em>'+info+'</em>':'')+'</span>'+right+'</div>'}
function card(label,sub,fn,disabled=false){return act(label+'<br><em>'+sub+'</em>',fn,disabled,'card')}
const head=s=>'<h2>'+s+'</h2>',name=p=>plans[p.type][0]+' nº '+p.id
const ok=(w,m)=>free(g)||total(g,0)>=w&&total(g,1)>=m
const cost=(w,m)=>free(g)?'Gratuit':w+' bois · '+m+' métal'
const slots=()=>g.jobs.reduce((s,n)=>s+n,0)
const lanes=['Ouest','Centre','Est']
function finish(tab,msg=''){
 notice=msg;save();render()
 if(tab)open(tab)
 else dialog.close()
}
function place(x,z){
 if(placing==='move'){
  if(relocate(g,pier(g,selected),x,z)){placing='';finish(null,'Ponton déplacé')}
  return
 }
 const p=build(g,placing,x,z,shape)
 if(!p)return
 p.orientation=orientation
 selected=p.id;placing='';finish(null,name(p)+' en service')
}
function pick(id,loc){
 if(loc&&placing){
  place(loc.x,loc.z)
  if(placing)$('#feedback').textContent='Emplacement inaccessible. Rapproche-toi d’un ponton relié et laisse la passerelle libre.'
  return
 }
 if(id&&pier(g,id)){
  if(placing)return
  selected=id;notice='';render();open('pier')
 }
}
function render(){
 evolveCity(g,false)
 censusFamilies(g)
 const p=pier(g,selected),w=weather(g),path=course(g)
 const stats=[total(g,0),total(g,1),total(g,2),g.people,g.morale]
 $('#stock').innerHTML=['wood','steel','fish','crew','heart'].map((k,i)=>{
  const label=[...tasks.slice(0,3),'Habitants','Moral'][i]
  return '<button data-stat="'+i+'" title="'+label+'" aria-label="'+label+' '+stats[i]+'">'+icon(k)+stats[i]+(i===4?'%':'')+'</button>'
 }).join('')
 $('#date').textContent=(free(g)?'Libre':g.mode==='campaign'?'Campagne':'Survie')+' · Relève '+(g.turn+1)+' · '+g.miles+' milles'
 $('#place').textContent=zones[zone(g)][0]
 $('#conditions').textContent=w.temperature+' °C · '+(w.night?'Nuit':'Jour')+' · '+(w.hurricane?'Ouragan':w.surge?'Vague scélérate':w.fog?'Brume':'Houle '+w.swell)+' · '+lanes[g.lane]
 const offline=g.docks.filter(p=>!p.away).length-connected(g).length
 const sea=g.sea
 $('#logbook').textContent=(g.mode==='campaign'?story[sea.chapter][0]:'Journal de bord')+' ›'
 $('#radio').hidden=!sea.contact
 $('#radio').textContent=signals[sea.contact]||''
 $('#radio').classList.toggle('danger',sea.contact==='pirate')
 $('#water').textContent='Eau '+sea.water+'  ·  Carburant '+sea.fuel
 const risky=g.links.some(e=>!e.broken&&stress(g,e)>strength(g,e))
 const alert=forecastStorm(g)
 const warning=path.hit&&w.ice>.24?'Iceberg en approche · changer de voie ou ralentir':alert?alert.name+' · '+alert.height+' m · '+(alert.delay?'dans '+alert.delay+' relève(s)':'imminent')+' · Haute mer':g.world.skirmish?'Bataille · choisir une cible':g.world.poison>=40?'Eau contaminée · Santé':g.ocean.raid?'Abordage imminent · Haute mer':g.docks.some(q=>q.flood)?'Voie d’eau · Ouvrir le registre':g.docks.some(q=>q.fire)?'Incendie · Ouvrir le registre':!free(g)&&sea.water<7?'Eau basse · Vérifier les réseaux':offline?offline+' ponton(s) isolé(s) · Réparer':path.hit?'Obstacle en approche · Vérifier le cap':risky?'Rupture probable · Vérifier les amarres':!free(g)&&total(g,2)<need(g)?'Réserves basses · Envoyer la flotte':''
 $('#context').innerHTML=placing?'× &nbsp; Annuler · '+(placing==='move'?'Déplacer':plans[placing][0]):name(p)+' <span>'+load(p)+' / '+capacity(g,p)+' t</span> ›'
 $('#feedback').textContent=placing?(g.openWater?'Glisse pour prévisualiser. Relâche sur le vert.':'Touche un emplacement vert pour placer le ponton.'):notice||warning||(g.mode==='campaign'&&!g.turn&&!has(g,'water')?'Premier objectif · Bâtir → Dessalement':g.logs[0])
 $('#feedback').classList.toggle('warning',!!warning&&!notice&&!placing)
 $('#next').disabled=$('#play').disabled=!!placing||!!g.end||g.event!==null
 $('#rotate').hidden=!placing||placing==='move'
 $('#marine').textContent=g.world.skirmish?'⚔ Défense':'Haute mer'
 view.refresh(g,selected,placing,shape,orientation)
}
function tick(){
 const ending=g.ocean.ending,wasFighting=!!g.world.skirmish
 if(!advance(g))return
 if(g.storm.wave||forecastStorm(g)?.delay===0)stop()
 if(!wasFighting&&g.world.skirmish)stop()
 notice='';save();render()
 if(g.event!==null||g.end)open('episode')
 else if(g.storm.wave&&g.storm.cinema&&!fallback)lens('tempest')
 else if(decision(g)&&[2,7,12].includes(g.turn))open('port')
 else if(ending!==g.ocean.ending)open('senate')
}
function open(tab,vessel){
 clearInterval(playback)
 stop()
 if(g.event!==null||g.end)tab='episode'
 actions.length=0
 const p=pier(g,selected),online=connected(g),w=weather(g),s=g.sea
 let html=''
 $('#close').hidden=tab==='episode'&&!g.end
 if(tab==='veilles')html=book(g,{act,finish,open,lens,fallback,rescue,cities:capitals})
 else if(['storm','walls','past','maps'].includes(tab)){
  html=watch(g,tab,p,{head,row,act,open,finish,ok,view,lens,fallback,select:id=>{selected=id;render();open('pier')}},radar)
  if(tab==='storm'){
   const aid=reliefTeam(g)
   if(aid.sites)html+=card('Équipe de secours · '+aid.sites+' intervention(s)','Priorité aux logements isolés · '+aid.cost+' bois · hors voies d’eau',()=>{
    const done=reliefTeam(g,true)
    finish('storm',done.sites+' intervention(s) terminée(s)')
   })
   const strained=g.links.filter(e=>!e.broken&&stress(g,e)>strength(g,e))
   const safe=connected({...g,links:g.links.filter(e=>!strained.includes(e))})
   const isolated=g.docks.filter(p=>!safe.includes(p)&&!p.away&&p.flood!==4)
   const evacuable=isolated.filter(p=>['home','tower'].includes(p.type)&&!g.society.shelters.includes(p.id))
   html+='<h3>Si les amarres cèdent</h3><p>'+strained.length+' surcharges · '+isolated.length+' plateformes isolées selon la houle actuelle. Les liaisons de secours sont prises en compte.</p>'
   if(evacuable.length)html+=card('Évacuer les logements exposés · '+evacuable.length,'Ferme les habitations jusqu’à leur réouverture manuelle',()=>{
     for(const p of evacuable)evacuate(g,p)
     finish('storm')
   })
   for(const p of isolated)html+=card(plans[p.type][0]+' nº '+p.id,online.includes(p)?'Menacé · renforcer les amarres':'À la dérive · voir le remorquage',()=>{selected=p.id;render();open('pier')})
  }
 }else if(tab==='menu'){
  const alternate=free(g)?'survival':'sandbox'
  html=head('Flottaison')+'<p>Fais vivre ta cité au fil des courants. Chaque relève avance la dérive, les équipages et les besoins des habitants.</p>'
  html+=card('Comment jouer','Commandes et premières décisions',()=>open('guide'))
  html+=card('Sécurité des amarres','Prévoir les ruptures et évacuer les quartiers',()=>open('storm'))
  html+=card(free(g)?'Survie infinie':'Bac à sable','Sauvegarde distincte · '+(free(g)?'Gérer l’équipage et les pénuries':'Construction gratuite, technologies acquises'),()=>{dialog.close();resume(alternate)})
  html+=g.mode==='campaign'?card('Survie infinie','Reprendre ta partie classique',()=>{dialog.close();resume('survival')}):card('Campagne · Le dernier phare','Cinq chapitres et trois fins · sauvegarde distincte',()=>{dialog.close();resume('campaign')})
  if(!fallback)html+='<div id="quality"></div>'+act('Coursives',()=>lens('gallery'),!view.hasGallery())+act('Promenade',()=>lens('quai'))+act('Diorama',()=>lens('deck'))+act('Nuit',()=>lens('deck',0,true))+act('Plongée',()=>lens('dive'))
  html+='<h3>Instantané local</h3><p>Une copie compressée indépendante par mode.</p>'+act('Exporter en JSON',()=>download('Flottaison',g))+act('Créer une copie',()=>archiveAction(false))+act('Retrouver',()=>archiveAction(true))+'<div id="archiveResult"></div>'
  html+=card('Sauvegarder et continuer','Reprise automatique sur ce navigateur',()=>{if(session.write(key(g.mode),JSON.stringify(g))){notice='Partie sauvegardée';render()}dialog.close()})
  html+=card('Recommencer','Remplacer uniquement cette partie',()=>open('restart'))
  html+='<a href="grain.html">Le premier grain · initiation ↗</a><a href="../../">‹ Retour au Lab</a>'
 }else if(['port','families','diplomacy'].includes(tab)){
  html=council(g,tab,{head,row,card,act,open,finish,lens,fallback})
 }else if(['climate','colonies','found','defence'].includes(tab)){
  html=management(g,tab,{head,act,card,row,open,ok,finish,tick})
 }else if(tab==='migration'){
  html=convoy(g,vessel??0,{act,head,open,save,render})
 }else if(['horizon','senate','orders'].includes(tab)){
  html=admiralty(g,{act,card,row,head,finish,open,ok,lens,fallback},tab,vessel)
  if(tab==='horizon'){
   if(g.recon)html=html.replace('</h2>','</h2>'+chartWreck(g,act,finish))
   const label=g.recon?'Retour dans '+g.recon.left+' relèves':g.ruinsAt===g.sea.id?'Archives récupérées':'Explorer la cité abandonnée'
   html=html.replace('</h2>','</h2>'+card(label,'2 carburants · métal et savoir · 3 relèves hors ouragan',()=>{
    if(dispatchDiver(g))finish('horizon','Expédition en route')
   },!!g.recon||g.ruinsAt===g.sea.id||g.sea.fuel<2))
  }
  if(tab==='horizon')html=html.replace('</h2>','</h2>'+act('Les îles de verre · campagne',()=>open('veilles'),false,'card')+'<div class="grid seaTabs">'+act('Archipel',()=>open('colonies'))+act('Santé',()=>open('climate'))+act('Défense',()=>open('defence'))+act('Port',()=>open('port'))+act('Familles',()=>open('families'))+act('Diplomatie',()=>open('diplomacy'))+act('Vagues',()=>open('storm'))+act('Cartes',()=>open('maps'))+act('Histoire',()=>open('past'))+'</div>'+act('Routes des cités',()=>open('migration'),false,'card'))
 }else if(tab==='forecast'){
  html=head('Prévisions')+'<p>Jusqu’à douze relèves à cap constant, sans intervention. La projection s’arrête à la prochaine décision.</p><div id="outlook">Calcul en cours…</div>'
 }else if(tab==='guide'){
  html='<p>Le phare alimente une première usine de dessalement. Bâtis-la avant de manquer d’eau. Les autres installations ont besoin d’éoliennes.</p><p>Le bouton Cap ouvre la carte des 144 secteurs. Touche un signal pour négocier. Dans la fiche d’un ponton, Expédition envoie le ponton seul ou tout son quartier si tu as détaché les amarres vers le phare.</p>'
  html+=head('Prendre le quart')+'<p>Touche un ponton pour connaître sa charge. Glisse pour tourner, pince pour zoomer sur la sélection. ◎ rétablit le cadrage.</p><p>Choisis une collecte dans Flotte puis passe une relève. Chaque quai actif emploie une équipe de marins. Le bouton ▶ lance une relève toutes les huit secondes.</p><p>Commence par bâtir un quai de récupération et choisis le bois ou le métal. Le phare produit du savoir. Étudie les turbines et construis un propulseur pour diriger la cité.</p><p>Une tonne par bois ou vivre, deux par métal. Un écart de charge fatigue les amarres. Les pontons isolés perdent leur accès au stock commun. Garde des charpentiers pour les réparer sans bois.</p><p>En survie, garde le moral au-dessus de zéro et des habitants en bonne santé. Dans le bac à sable, les besoins vitaux sont suspendus.</p>'
 }else if(tab==='build'){
  html=head('Étendre la cité')+'<p>Choisis un bâtiment puis un cercle vert. Les passerelles rejoignent les pontons voisins.</p>'
  html+='<div class="grid">'+['Rond','Rectangle','Hexagone'].map((v,i)=>act(v,()=>{shape=i;open('build')},false,shape===i?'active':'')).join('')+'</div>'
  html+='<h3>Implantation</h3><div class="grid layout7">'+patterns.map((v,i)=>act(v,()=>{g.urban.pattern=i;if(i)g.openWater=true;finish('build')},false,g.urban.pattern===i?'active':'')).join('')+'</div>'
  html+=act(g.openWater?'✓ Pose libre · 81 pontons':'Activer la pose libre',()=>{g.openWater=!g.openWater;g.urban.pattern=0;finish('build')},false,g.openWater?'active':'')
  if(g.openWater)html+='<p>Glisse sur l’eau jusqu’à deux longueurs et demie d’un voisin. Utilise ↻ pour tourner le bâtiment. Les longues passerelles sont plus fragiles.</p>'
  for(const [type,[label,wood,metal,info]] of Object.entries(plans)){
   if(type==='beacon')continue
   const locked=type==='engine'&&!g.tech.includes('turbine')
   html+=card(label+'<b>'+(locked?'Turbines requises':cost(wood,metal))+'</b>',info,()=>{
    placing=type;dialog.close();render()
   },locked||!ok(wood,metal)||g.docks.length>=81||!g.openWater&&!sites(g).length)
  }
 }else if(tab==='pier'){
  html=head(name(p))+'<p>'+plans[p.type][3]+'</p>'
  html+=row(quarter(p),stages[g.urban.blocks[p.id].stage],act('Protection',()=>open('walls')))
  const keel=watchStory(g).keel
  html+=card(keel.includes(p.id)?'Quille installée':'Ajouter une quille','2 savoirs · amortit le roulis et réduit la charge des vagues',()=>{
   g.knowledge-=2;keel.push(p.id);finish('pier')
  },keel.includes(p.id)||g.knowledge<2||!!p.flood)
  if(p.flood)html+=card(p.flood===4?'Renflouer l’épave':'Pomper · '+p.flood+' / 4',p.flood===4?cost(3,2)+' puis rétablir les amarres':cost(1,0),()=>{salvage(g,p);finish('pier')},p.flood===4?!ok(3,2):!ok(1,0))
  if(p.flood===4)html+=act('Reconstruire sur l’épave',()=>open('refit'))
  if(p.fire)html+=card('Éteindre le feu','3 eaux · risque de propagation',()=>{extinguish(g,p);finish('pier')},!free(g)&&s.water<3)
  if(p.away){
   html+=card('Expédition en cours','Retour dans '+s.mission.left+' relève(s)',()=>open('trips'))
  }else{
   html+='<div class="grid">'+act('Atelier',()=>open('style'))+act('Déplacer',()=>{placing='move';dialog.close();render()},!moveSites(g,p).length)+act('Expédition',()=>open('trips'),p.id===1||!!p.flood)+'</div>'
   if(p.id!==1&&!moveSites(g,p).length)html+='<p>Pour le déplacer, conserve les autres liaisons au phare et une case libre.</p>'
  }
  const welded=g.links.some(e=>e.welded&&!e.broken&&(e.a===p.id||e.b===p.id))
  const broken=g.links.filter(e=>e.a===p.id||e.b===p.id)
  if(p.scars||p.wash)html+=row('Mémoire des tempêtes', (p.scars||0)+' impacts · eau sur le pont '+(p.wash||0)+'/12',p.wash&&p.flood!==4?act('Écoper · 1 pièce',()=>{g.society.parts--;p.wash=0;finish('pier')},!g.society.parts):'')
  const trim=buoyancy(g,p)
  html+=row(trim.mass.toFixed(1)+' t · marge '+trim.reserve.toFixed(1)+' t','Franc-bord '+Math.round(trim.freeboard*100)+' cm · tirant d’eau '+Math.round(trim.draft*100)+' cm',fallback?'':act('Coupe',()=>lens('section')))
  if(['home','tower'].includes(p.type)){
   const away=g.society.shelters.includes(p.id)
   html+=row('Évacuation','Fermer les logements pour éviter les blessures',act(away?'Réintégrer':'Évacuer',()=>{evacuate(g,p);finish('pier')},away&&!!(p.fire||p.flood||!online.includes(p))))
  }
  if(g.society.parts&&p.damage&&p.flood!==4)html+=card('Réfection · 1 pièce','Retire 6 dégâts et colmate une voie d’eau',()=>{g.society.parts--;p.damage=Math.max(0,p.damage-6);p.flood=0;finish('pier')})
  if(!online.includes(p)&&!p.away&&p.flood!==4)html+=card('Remorquage · 2 carburants',
   'À la dérive depuis '+(p.adrift||0)+' relève(s). Après trois relèves, les logements sont évacués et la coque se dégrade.',
   ()=>{if(tow(g,p))finish('pier');else alert('Reconstruis les pontons coulés sur le trajet.')},s.fuel<2)
  html+=row('Charge',online.includes(p)?'Relié au phare':'Isolé',load(p)+' / '+capacity(g,p)+' t')
  html+=row('Réserves',p.stock.join(' · ')+' (bois, métal, vivres)',act('Transférer',()=>open('transfer'),!online.includes(p)))
  html+=row('Renforcer · +6 t',cost(2,1),act(p.reinforced?'Renforcé':'Renforcer',()=>{reinforce(g,p);finish('pier')},p.reinforced||!ok(2,1)))
  html+=row('Réparer',p.damage+' dégâts · 1 bois ou charpentier',act('Réparer',()=>{repair(g,p);finish('pier')},!!p.flood||(!p.damage&&!broken.some(e=>e.broken))||(!g.jobs[1]&&!ok(1,0))))
  if(p.type==='dock')html+=card('Affecter la navette',tasks[p.task],()=>open('fleet'))
  html+='<h3>Amarres · tension prévue / limite</h3><p>Une soudure coûte un métal et transforme une passerelle droite courte en rue. Dessoude avant de déplacer le ponton.</p>'
  for(const e of broken){
   const q=pier(g,e.a===p.id?e.b:e.a)
   if(edgeBit(p,q)&&!e.broken)html+=row(name(q),e.welded?'Rue commune':'Passerelle',act(e.welded?'Dessouder':'Souder',()=>{weld(g,e);finish('pier')},p.away||q.away||!e.welded&&(!ok(0,1)||!online.includes(p)||!!p.flood||!!q.flood)))
   html+=row(name(q),e.broken?'Rompue':stress(g,e)+' / '+strength(g,e),
    act('Voir',()=>{selected=q.id;render();open('pier')})+
    act(e.broken?'Relier':'Détacher',()=>{if(e.broken)repair(g,p);else e.broken=true;finish('pier')},p.away||q.away||e.welded&&!e.broken||e.broken&&(!!p.flood||!!q.flood)||e.broken&&!ok(1,0)&&!g.jobs[1]))
  }
  if(!p.away&&p.id!==1&&p.flood!==4)html+=act('Saborder',()=>open('sacrifice'))
  if(!s.mission&&!welded&&p.id!==1)html+=act('Démonter ce ponton',()=>open('remove'),false,'card')
 }else if(tab==='refit'){
  html=head('Réemployer la coque')+'<p>La nouvelle installation conserve les points d’amarrage. Relie-la après la reconstruction.</p>'
  for(const type of ['store','home','salvage','breakwater']){
   const [label,wood,metal]=plans[type]
   html+=card(label,cost(wood,metal),()=>{if(refit(g,p,type))finish('pier')},!ok(wood,metal)||p.type==='dock'&&!free(g)&&g.docks.filter(q=>q.type==='dock').length===1)
  }
 }else if(tab==='sacrifice'){
  html=head('Saborder '+name(p)+' ?')+'<p>Son stock sera perdu et les amarres seront coupées. Tu pourras renflouer la coque plus tard.</p>'+act('Saborder et isoler',()=>{scuttle(g,p);finish(null,'Ponton sabordé')})
 }else if(tab==='style'){
  html=head('Atelier · '+name(p))+'<p>Orientation · '+90*(p.orientation||0)+'°</p>'
  html+=card('Surélever · niveau '+(p.level||0)+' / 2',cost(3,2)+' · +3 t, bonus bâtiment · passerelle haute entre deux étages',()=>{expand(g,p);finish('style')},!online.includes(p)||!!p.flood||p.level===2||!ok(3,2))
  for(const d of [-1,1])html+=act(d<0?'↶ Quart gauche':'Quart droit',()=>{p.orientation=((p.orientation||0)+d+4)%4;finish('style')})
  html+='<h3>Livrée</h3><div class="grid">'+paints.map((hex,i)=>act('<i style="background:#'+hex.toString(16)+'"></i>'+['Rouille','Lagon','Ambre','Marine','Ivoire','Prune'][i],()=>{p.paint=i;finish('style')},false,p.paint===i?'active':'')).join('')+'</div>'
  html+=act('Couleur d’origine',()=>{delete p.paint;finish('style')})+act('Terminé',()=>finish(null))
 }else if(tab==='trips'){
  html=head('Expéditions')
  if(s.mission){
   const m=s.mission
   html+='<p>'+voyages[m.kind]+' · '+m.ids.length+' ponton(s) · retour dans '+m.left+' relève(s)</p>'
   html+=card('Rappeler maintenant','Retour sans récolte',()=>{recall(g);finish(null,'Retour au port')})
  }else if(online.includes(p)&&p.id!==1&&!canRemove(g,p)){
   html+='<p>Ce ponton soutient un quartier. Détache les amarres vers le phare pour emmener le quartier entier ou crée une autre liaison.</p>'+act('Retour aux amarres',()=>open('pier'))
  }else if(p.id===1)html+='<p>Choisis un ponton dans le registre pour partir.</p>'+act('Registre',()=>open('stock'))
  else{
   const group=island(g,p),fuel=2+(s.target===null?0:2)
   html+='<p>'+group.map(name).join(' · ')+'</p><p>Trois relèves · 2 carburants. Les réserves et les services de ce groupe seront isolés. Pour envoyer plusieurs pontons ensemble, détache d’abord leurs amarres vers le phare.</p>'
   if(!free(g)&&s.fuel<fuel)html+='<p>Carburant insuffisant pour le trajet et le cap prévu.</p>'
   voyages.forEach((v,i)=>{html+=card(v,['Métal et bois selon la place en cale','Réserve de vivres · serre requise','Familles à accueillir · logements libres requis'][i],()=>{
    if(launch(g,p,i))finish(null,'Expédition lancée')
   },(!free(g)&&s.fuel<fuel)||i===1&&!group.some(q=>q.type==='farm')||i===2&&homes(g)<=g.people)})
  }
 }else if(tab==='remove'){
  html=head('Démonter '+name(p)+' ?')+'<p>Les réserves et la moitié des matériaux seront récupérées dans la limite de la place disponible. Le surplus sera perdu.</p>'
  html+=act('Confirmer',()=>{
   if(!demolish(g,p)){open('pier');body.insertAdjacentHTML('afterbegin','<p class="warning">Conserve le dernier quai et une liaison pour chaque ponton.</p>');return}
   selected=1;finish(null,'Ponton démonté')
  },false,'primary')
 }else if(tab==='transfer'){
  html=head('Depuis '+name(p))+'<p>Déplace une unité vers le ponton choisi.</p>'
  for(const q of online)if(q!==p)html+=row(name(q),load(q)+' / '+capacity(g,q)+' t',tasks.slice(0,3).map((label,k)=>act(icon(['wood','steel','fish'][k])+' '+p.stock[k],()=>{transfer(g,p,q,k);finish('transfer')},!p.stock[k]||load(q)+[1,2,1][k]>capacity(g,q))).join(''))
  html+=act('Retour',()=>open('pier'))
 }else if(tab==='fleet'){
  html=head('Flotte de récupération')+'<p>'+fleet(g).length+' navette(s) en mer · '+g.jobs[0]+' équipes de marins. Les quais sont servis par ordre de construction. Le surplus qui ne tient pas en cale reste en mer.</p>'
  html+=card('Haute mer','Construire une flotte, commercer, explorer, négocier',()=>open('horizon'))
  html+=card('Expéditions',s.mission?voyages[s.mission.kind]+' · '+s.mission.left+' relève(s)':'Détacher un quartier ou un seul ponton',()=>open('trips'))
  for(const q of g.docks.filter(p=>p.type==='dock')){
   html+='<h3>'+name(q)+' · '+(!online.includes(q)?'Isolé':fleet(g).includes(q)?'En service':'En attente')+'</h3><div class="grid">'+tasks.map((v,k)=>act(v,()=>{q.task=k;finish('fleet')},false,q.task===k?'active':'')).join('')+'</div>'
  }
  html+='<p>Le sauvetage exige des places libres. Explorer rapporte du savoir. À quai libère une équipe.</p>'+act('Gérer les métiers',()=>open('people'))
 }else if(tab==='people'){
  html=head('Conseil de bord')+'<p>'+g.people+' habitants · '+g.sick+' malades · '+homes(g)+' places · Moral '+g.morale+' %</p>'
  const site=landing(g)
  if(site){
   html+=card(site.protest?'Manifestation':site.meal?'Repas partagé':'Marché du quai','Quai nº '+site.p.id+' · '+(site.sailing?'Navette en service':'Treuil au repos')+' · Voir de près',()=>lens('market'),fallback)
   if(!fallback)html+=act('Marché de nuit',()=>lens('market',0,true))
   html+=act('Partager 2 vivres · moral +6',()=>{if(distribute(g))finish('people')},!!g.end||site.meal||g.morale>=100||total(g,2)<2)
   html+='<p>Un repas par relève. Sous 40 % de moral, les équipes manifestent sur le quai.</p>'
  }else html+='<p>Pour ouvrir le marché, relie un quai en bon état avec un accès libre à la mer.</p>'
  html+=act('Port',()=>open('port'))+act('Familles',()=>open('families'))+act('Santé',()=>open('climate'))+act('Habitants',()=>open('crew'))+act('Réseaux',()=>open('utilities'))
  html+='<h3>Équipes disponibles · '+(sailors(g)-slots())+'</h3>'
  const roles=['Une par navette','Réparent les coques','Avec dispensaire','Avec laboratoire']
  jobs.forEach((v,i)=>{html+=row(v,roles[i],act('−',()=>{g.jobs[i]--;finish('people')},!g.jobs[i])+g.jobs[i]+act('+',()=>{g.jobs[i]++;finish('people')},slots()>=sailors(g)))})
  html+='<h3>Politique · '+(free(g)?0:need(g))+' vivres par relève</h3>'
  policies.forEach((v,i)=>{html+=act(v+' · '+['Moral +2','Économie de 1 vivre, moral −1','Collecte +1, maladie +1, moral −1'][i],()=>{g.policy=i;finish('people')},false,'card '+(g.policy===i?'active':''))})
 }else if(tab==='crew'){
  html=head('Quart des habitants')+'<p>Faim · Soif · Fatigue, de 0 à 10. Les équipes se reposent à tour de rôle. Les pénuries prolongées rendent les habitants malades.</p>'
  const rooms=berths(g)
  for(const r of s.crew){
   const {job,sleeping,ill}=resident(g,r)
   html+=row('Nº '+r.id+' · '+(jobs[job]||'Réserve'),'Famille '+r.family+' · génération '+(r.generation||1)+' · '+(r.wound?'Blessé':ill?'Malade':sleeping?'Au repos':'En activité')+' · '+(rooms[r.id-1]?name(rooms[r.id-1]):'Sans couchette'),[r.hunger,r.thirst,r.fatigue].join(' · ')+(!fallback&&!sleeping&&!ill&&view.canFollow(r.id)?act('Suivre',()=>lens('walk',r.id)):''))
  }
 }else if(tab==='utilities'){
  const n=network(g)
  html=head('Réseaux de bord')+'<p>Prévision pour la prochaine relève. Le phare fournit 2 unités électriques. Le dessalement passe en premier, puis les serres et la raffinerie.</p>'
  html+=row('Courant',n.demand+' demandées · '+n.energy+' disponibles après service',n.generation+' produites')
  html+=row('Eau douce','Après production · avant consommation de '+(free(g)?0:Math.ceil(g.people/18)),s.water+' → '+n.water)
  html+=row('Carburant','Avant propulsion · '+(total(g,0)-n.wood)+' bois consommé(s)',s.fuel+' → '+n.fuel)
  html+=row('Serres','Dans la limite des cales','+'+n.food+' vivres')
  html+='<p>Une installation isolée, en feu ou ayant au moins 8 dégâts cesse de produire.</p>'+act('Bâtir',()=>open('build'))
 }else if(tab==='journal'){
  html=head(g.mode==='campaign'?'Le dernier phare':'Journal de bord')
  if(g.mode==='campaign')story.forEach(([title,desc],i)=>{
   if(i<=s.chapter)html+='<h3>'+(i<s.chapter?'✓ ':i+1+' · ')+title+'</h3>'+(i===s.chapter?'<p>'+desc+'</p>':'')
  })
  html+='<p>'+s.seen.length+' secteurs explorés · '+s.trips+' expéditions · '+s.mergers+' fusion(s) · confiance '+s.trust+'</p>'
  if(g.ocean.ending!==null)html+='<h3>'+endings[g.ocean.ending][0]+'</h3>'
  html+=card('Conseil maritime','Pactes et constitution',()=>open('senate'))
  html+=act('Carte',()=>open('chart'))+act('Registre',()=>open('stock'))+act('Guide',()=>open('guide'))
 }else if(tab==='signal'){
  const offers={
   trade:[['Acheter 12 eaux','2 bois',!ok(2,0)],['Acheter 6 carburants','1 métal',!ok(0,1)]],
   rescue:[['Recueillir les familles','Jusqu’à 8 places · confiance +2',homes(g)<=g.people],['Ravitailler','2 vivres · confiance +2',!free(g)&&total(g,2)<2]],
   pirate:[['Payer le passage','2 métal',!ok(0,2)],['Repousser le raid','Incendie sur un ponton · confiance +1',false]]
  }
  const alliance=[['Pacte de secours','2 vivres · confiance +2',!free(g)&&total(g,2)<2],['Assembler les cités','Confiance 2 et place libre · accueil de 12 habitants',!sites(g).length||!free(g)&&s.trust<2]]
  html=head(signals[s.contact])+'<p>Signal de '+coord(s.id)+' · confiance '+s.trust+'. Le contact reste disponible jusqu’au prochain secteur.</p>'
  ;(offers[s.contact]||alliance).forEach(([title,desc,locked],i)=>{html+=card(title,desc,()=>{if(negotiate(g,i))finish(null,g.logs[0])},locked)})
 }else if(tab==='chart'){
  const sheet=vessel??Math.floor(s.id/36)
  html=head('Carte des courants')+'<p>'+coord(s.id)+' → '+coord(destination(g))+' · '+s.seen.length+'/144 explorés. '+(free(g)?'Touche une case pour la rejoindre.':'Courant gratuit en or. Avec un propulseur, choisis une case voisine pour 2 carburants.')+'</p><div class="basins">'+basins.map((label,j)=>act(label,()=>open('chart',j),false,sheet===j?'active':'')).join('')+'</div><div class="chart">'
  for(let y=6*sheet;y<6*sheet+6;y++)for(let x=0;x<6;x++){
   const id=cell(x,y),tile=sector(g,id),here=id===s.id,adjacent=Math.abs(y-Math.floor(s.id/6))+Math.abs(x-(coord(s.id).charCodeAt(0)-65))===1
   const symbol=here?'▲':g.society.cities.some(c=>c.id===id)?'◆':g.world.colonies.some(q=>q.id===id)?'⚑':tile.cyclone?'☈':['⚓','✣','≈','❄','☈','⌂'][tile.region]
   html+=act(symbol+'<small>'+coord(id)+'</small>',()=>{plot(g,id);finish(free(g)?null:'chart',zones[tile.region][0])},here||!!g.world.skirmish||!free(g)&&id!==(s.id+1)%cells&&(!adjacent||!has(g,'engine')||s.fuel<2),here?'here':destination(g)===id?'active':s.seen.includes(id)?'visited':'')
  }
  html+='</div><p>◆ Cité · ⚑ Colonie · ⚓ Cargos · ✣ Éoliennes · ≈ Îles · ❄ Glace · ☈ Ouragan · ⌂ Tours</p>'
  const next=sector(g,destination(g))
  html+=card('Cap sur '+zones[next.region][0],signals[next.contact]+' · manœuvrer dans le chenal',()=>open('course'))
 }else if(tab==='course'){
  const path=course(g),enabled=canSteer(g)
  html=head(zones[zone(g)][0])+'<p>'+zones[zone(g)][1]+' · '+(12-g.miles%12)+' milles avant '+zones[sector(g,destination(g)).region][0]+'.</p>'
  html+=act('Carte des courants',()=>open('chart'))+(s.contact?act(signals[s.contact],()=>open('signal')):'')
  html+=act(g.world.anchored?'Lever l’ancre':'Jeter l’ancre',()=>{g.world.anchored=!g.world.anchored;finish('course')},!!g.world.skirmish)
  const visitor=g.society.cities.findIndex(c=>c.id===s.id)
  html+=act('Routes des cités'+(visitor>=0?' · Rencontre':''),()=>open('migration',Math.max(0,visitor)))+act('Archipel',()=>open('colonies'))
  html+='<div class="route">'
  for(let i=5;i>=0;i--)for(let j=0;j<3;j++){
   const here=i===Math.floor(progress(g)*6)&&g.lane===j
   html+='<span class="'+(here?'current':'')+'">'+(here?'▲':i===4&&j===obstacle(g)?'◆':'·')+'</span>'
  }
  html+='</div><p>▲ Cité · ◆ Obstacle · Cap prévu '+lanes[path.lane]+' à '+path.step+' milles par relève.</p>'
  if(path.hit)html+='<strong>Collision prévue à la prochaine relève.</strong>'
  html+='<h3>Remorquage · prochaine relève</h3><div class="grid">'+['← Ouest','Dériver','Est →'].map((n,i)=>act(n,()=>{g.steer=i-1;finish('course')},!enabled,g.steer===i-1?'active':'')).join('')+'</div>'
  html+='<h3>Propulsion</h3><div class="grid">'+['Freiner','Courant','Pousser'].map((n,i)=>act(n,()=>{g.speed=i+1;finish('course')},!enabled,g.speed===i+1?'active':'')).join('')+'</div>'
  if(!enabled)html+='<p>Pour manœuvrer, étudie les turbines et construis un propulseur. Garde 1 carburant disponible en plus du cap prévu.</p>'
  if(free(g))html+='<h3>Rejoindre une région</h3>'+zones.map(([title],i)=>act(title,()=>{plot(g,i);finish(null,title)},!!g.world.skirmish,'card')).join('')
 }else if(tab==='science'){
  html=head('Études · '+g.knowledge)+'<p>Le phare produit un point de savoir par relève. Un laboratoire, des chercheurs et les expéditions accélèrent les découvertes.</p>'
  for(const [key,[title,c,sub]] of Object.entries(techs)){
   const known=g.tech.includes(key)
   html+=card(title+'<b>'+(known?'✓ Acquis':c+' savoir')+'</b>',sub,()=>{study(g,key);finish('science')},known||g.knowledge<c)
  }
 }else if(tab==='stock'){
  html=head('Registre de bord')+'<p>Bois '+total(g,0)+' · Métal '+total(g,1)+' · Vivres '+total(g,2)+' · '+g.rescued+' rescapés</p>'
  for(const q of g.docks)html+=row(name(q)+(q.flood?' · Inondé':'')+(q.fire?' · Feu !':''),online.includes(q)?load(q)+' / '+capacity(g,q)+' t':'Isolé',act('Gérer',()=>{selected=q.id;render();open('pier')}))
  html+='<h3>Journal</h3>'
 }else if(tab==='restart'||g.end){
  html=head(g.end||'Recommencer ?')+'<p>'+g.miles+' milles parcourus · '+g.rescued+' rescapés. La partie de ce mode sera remplacée.</p>'+act('Nouvelle cité',()=>{dialog.close();resume(g.mode,true)},false,'primary')
  if(g.end)html+=act('Bac à sable',()=>{dialog.close();resume('sandbox')})
 }else{
  const ev=events[g.event]
  html=head(ev[0])+'<p>'+ev[1]+'</p>'
  for(let j=0;j<2;j++)html+=act(ev[j+2],()=>{decide(g,j);finish(null,g.logs[0])},g.event===0&&j===1&&total(g,2)<2,'card')
 }
 body.innerHTML=html
 if($('#quality'))view.controls?.($('#quality'))
 if(tab==='forecast')outlook()
 if(tab==='past')timeline()
 if(tab==='stock')for(const text of g.logs){const line=document.createElement('p');line.textContent=text;body.append(line)}
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
}
body.onclick=e=>{const el=e.target.closest('button[data-do]');if(el)actions[Number(el.dataset.do)]()}
$('#close').onclick=()=>dialog.close()
dialog.oncancel=e=>{if(g.event!==null)e.preventDefault()}
$('#menu').onclick=()=>open('menu')
$('#stock').onclick=e=>open(Number(e.target.closest('button')?.dataset.stat)>=3?'people':'stock')
$('#context').onclick=()=>{if(placing){placing='';render()}else open('pier')}
$('#return').onclick=()=>lens('city')
$('#marine').onclick=()=>open(g.world.skirmish?'defence':'horizon')
$('#rotate').onclick=()=>{orientation=(orientation+1)%4;render();$('#feedback').textContent='Orientation '+orientation*90+'° · glisse pour placer'}
const sonar=[...document.querySelectorAll('#sonar button')]
sonar.forEach((button,i)=>button.onclick=()=>view.steer(stations[i]))
function diveInfo(d,target){
 const p=g.ocean.ports[g.sea.id],ready=equipped(g)
 const available=p.wreck>g.ocean.ships.filter(v=>v.kind===2&&v.left&&v.dest===g.sea.id).length
 const n=nearby(d),q=stations[n],reef=colony(g)
 const visited=g.society.sites.includes(g.sea.id)
 const done=n>=3?g.veilles?.echoes.includes(g.sea.id*2+n-3):[visited,!available,!!reef][n]
 const deep=q&&-d.y>=q.depth
 const action=$('#extract'),mine=$('#mine')
 sonar.forEach((el,i)=>{
  const active=q===stations[i]
  if(el.classList.contains('active')!==active)el.classList.toggle('active',active)
 })
 const label=['Explorer','Extraire','Étudier','Décoder','Décoder'][n]||'Extraire'
 if(action.textContent!==label)action.textContent=label
 action.disabled=!ready||!deep||!!done||!!g.end
 mine.hidden=n!==2||!!reef
 mine.disabled=action.disabled||g.society.parts>36
 $('#sink').disabled=d.y<=-2.6
 $('#rise').disabled=d.y>=-.6
 const route=target&&stations.find(r=>r.x===target.x&&r.z===target.z)
 const msg=route?'Vers '+route.label+' · '+Math.hypot(d.x-route.x,d.z-route.z).toFixed(1)+' m':
  !q?'Choisis un écho ou touche le fond':
  n>=3?done?'Signal décodé':!ready?'Bathyscaphe requis':deep?'Signal · +3 savoirs':'Descends à '+q.depth+' m':
  done?['Ruines explorées','Épave vide ou réservée',reef==='study'?'Colonie préservée':'Filon exploité'][n]:
  !ready?'Bathyscaphe requis':!deep?'Descends à '+q.depth.toFixed(1)+' m':
  n===0?ruins[site(g)]:n===1?'Caisse · métal et savoir':mine.disabled?'Stock plein · étude +6 savoir':'Étude +6 savoir ou mine +4 pièces'
 const title=msg+' · '+(-d.y).toFixed(1)+' m'
 if($('#depth').textContent!==title)$('#depth').textContent=title
}
function reefAction(choice){
 if(!surveyReef(g,choice))return
 save()
 $('#caption').textContent=choice==='study'?'Colonie préservée · +6 savoir':'Cristaux · +4 pièces'
 diveInfo(g.world.dive);view.redraw()
}
$('#mine').onclick=()=>reefAction('mine')
for(const [id,delta] of [['sink',-.4],['rise',.4]])$('#'+id).onclick=()=>{
 const d=g.world.dive
 d.y=Math.min(-.6,Math.max(-2.6,d.y+delta));diveInfo(d);view.redraw()
}
$('#extract').onclick=()=>{
 const d=g.world.dive
 if(nearby(d)>=3){
  if(equipped(g)&&echo(g,nearby(d))){save();diveInfo(d);view.redraw()}
  return
 }
 if(nearby(d)===2)return reefAction('study')
 if(nearby(d)===0){
  if(d.y<=-1.9&&explore(g)){
   save();$('#caption').textContent=ruins[site(g)]+' · site exploré';diveInfo(d);view.redraw()
  }
  return
 }
 if(sample(g)){save();$('#caption').textContent='Récupération réussie · '+g.knowledge+' savoirs';view.redraw()}}
$('#logbook').onclick=()=>open('journal')
$('#water').onclick=()=>open('utilities')
$('#radio').onclick=()=>open('signal')
$('#feedback').onclick=()=>{if(!placing)open(forecastStorm(g)?'storm':g.world.skirmish?'defence':g.world.poison>=40?'climate':g.ocean.raid?'horizon':g.docks.some(p=>p.fire||p.flood)?'stock':course(g).hit?'course':'stock')}
$('#next').onclick=tick
$('#play').onclick=()=>{
 if(timer)return stop()
 timer=setInterval(tick,8000);$('#play').textContent='Ⅱ';$('#play').setAttribute('aria-label','Pause')
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()})
for(const el of document.querySelectorAll('[data-tab]')){
 el.innerHTML=icon(el.dataset.tab)+el.textContent
 el.onclick=()=>{placing='';render();open(el.dataset.tab)}
}
function planView(){
 fallback=true;$('#camera').hidden=true
 const flat=canvas.cloneNode()
 canvas.replaceWith(flat)
 const ctx=flat.getContext('2d')
 let targets=[],project
 function refresh(g,id,construction){
  const w=flat.clientWidth,h=flat.clientHeight
  flat.width=w*2;flat.height=h*2;ctx.scale(2,2)
  ctx.fillStyle='#175362';ctx.fillRect(0,0,w,h)
  const r=Math.min(w,h*.72)/(g.openWater||g.docks.some(p=>Math.max(Math.abs(p.x),Math.abs(p.z))>3)?14:8)
  project=(x,y)=>({x:(x-w/2)/r,z:(y-h*.48)/r})
  const xy=p=>[w/2+r*p.x,h*.48+r*p.z]
  targets=[]
  for(const e of g.links){
   ctx.strokeStyle=e.broken?'#db7868':'#d7a556';ctx.lineWidth=4
   ctx.beginPath();ctx.moveTo(...xy(pier(g,e.a)));ctx.lineTo(...xy(pier(g,e.b)));ctx.stroke()
  }
  for(const p of [...g.docks,...(construction==='move'?moveSites(g,pier(g,id)):construction?proposals(g):[])]){
   const [x,y]=xy(p)
   ctx.fillStyle=p.id===id?'#ffd18d':p.id?'#e7e7db':'#86dec8'
   ctx.beginPath();ctx.arc(x,y,r*.44,0,Math.PI*2);ctx.fill()
   ctx.fillStyle='#193a4b';ctx.font='bold 11px system-ui';ctx.textAlign='center'
   ctx.fillText(p.id?plans[p.type][0]:'+',x,y+3,r*.82)
   targets.push({x,y,r,p})
  }
 }
 flat.onclick=e=>{
  const hit=targets.find(a=>Math.hypot(a.x-e.offsetX,a.y-e.offsetY)<a.r*.47)
  if(hit)pick(hit.p.id,hit.p.id?null:hit.p)
  else if(g.openWater&&placing)pick(null,project(e.offsetX,e.offsetY))
 }
 new ResizeObserver(()=>refresh(g,selected,placing)).observe(flat)
 return {refresh,draw(){}}
}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
try{
 view=city(canvas,pick,still,diveInfo)
 $('#plus').onclick=()=>view.magnify(1.34)
 $('#minus').onclick=()=>view.magnify(.75)
 canvas.addEventListener('webglcontextlost',()=>{view.dispose();view=planView();render()},{once:true})
}catch(err){console.warn(err);view=planView()}
let initial='campaign'
try{if(!localStorage.getItem(key('campaign'))&&localStorage.getItem(key('survival')))initial='survival'}catch{}
resume(({'#libre':'sandbox','#survie':'survival','#campagne':'campaign'})[location.hash]||initial)
function loop(t){
 if(!document.hidden&&(!dialog.open||view.pending?.()))view.draw(t,g)
 if(!fallback)requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
