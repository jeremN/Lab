import {create,valid,pier,plans,techs,total,load,capacity,connected,sites,build,demolish,transfer,reinforce,repair,study,weather,zone,zones,course,obstacle,progress,has,free,homes,sailors,jobs,tasks,fleet,policies,need,stress,strength,events,decide,advance} from './drift.js'
import {city} from './city.js'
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
const actions=[]
function stop(){clearInterval(timer);timer=null;$('#play').textContent='▶︎';$('#play').setAttribute('aria-label','Lecture automatique')}
function save(){session.write(key(g.mode),JSON.stringify(g))}
function resume(mode,fresh=false){
 stop();g=fresh?create(mode):session.read(key(mode),d=>valid(d)&&d.mode===mode)||create(mode)
 selected=1;placing='';notice=''
 if(fresh)save()
 if(location.protocol!=='file:')history.replaceState(null,'',mode==='sandbox'?'#libre':'#survie')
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
 const p=build(g,placing,x,z)
 if(!p)return
 selected=p.id;placing='';finish(null,name(p)+' en service')
}
function pick(id,loc){
 if(loc&&placing)return place(loc.x,loc.z)
 if(id&&pier(g,id)){
  if(placing)return
  selected=id;notice='';render();open('pier')
 }
}
function render(){
 const p=pier(g,selected),w=weather(g),path=course(g)
 const stats=[total(g,0),total(g,1),total(g,2),g.people,g.morale]
 $('#stock').innerHTML=['wood','steel','fish','crew','heart'].map((k,i)=>{
  const label=[...tasks.slice(0,3),'Habitants','Moral'][i]
  return '<button data-stat="'+i+'" title="'+label+'" aria-label="'+label+' '+stats[i]+'">'+icon(k)+stats[i]+(i===4?'%':'')+'</button>'
 }).join('')
 $('#date').textContent=(free(g)?'Libre':'Survie')+' · Relève '+(g.turn+1)+' · '+g.miles+' milles'
 $('#place').textContent=zones[zone(g)][0]
 $('#conditions').textContent=(w.night?'Nuit':'Jour')+' · '+(w.surge?'Vague scélérate':w.fog?'Brume':'Houle '+w.swell)+' · '+lanes[g.lane]
 const offline=g.docks.length-connected(g).length
 const risky=g.links.some(e=>!e.broken&&stress(g,e)>strength(g,e))
 const warning=offline?offline+' ponton(s) isolé(s) · Réparer':path.hit?'Obstacle en approche · Vérifier le cap':risky?'Rupture probable · Vérifier les amarres':!free(g)&&total(g,2)<need(g)?'Réserves basses · Envoyer la flotte':''
 $('#context').innerHTML=placing?'× &nbsp; Annuler · '+plans[placing][0]:name(p)+' <span>'+load(p)+' / '+capacity(g,p)+' t</span> ›'
 $('#feedback').textContent=placing?'Touche un emplacement vert pour construire.':notice||warning||g.logs[0]
 $('#feedback').classList.toggle('warning',!!warning&&!notice&&!placing)
 $('#next').disabled=$('#play').disabled=!!placing||!!g.end||g.event!==null
 view.refresh(g,selected,placing)
}
function tick(){
 if(!advance(g))return
 notice='';save();render()
 if(g.event!==null||g.end)open('episode')
}
function open(tab){
 stop()
 if(g.event!==null||g.end)tab='episode'
 actions.length=0
 const p=pier(g,selected),online=connected(g),w=weather(g)
 let html=''
 $('#close').hidden=tab==='episode'&&!g.end
 if(tab==='menu'){
  const alternate=free(g)?'survival':'sandbox'
  html=head('Flottaison')+'<p>Fais vivre ta cité au fil des courants. Chaque relève avance la dérive, les équipages et les besoins des habitants.</p>'
  html+=card('Comment jouer','Commandes et premières décisions',()=>open('guide'))
  html+=card(free(g)?'Survie infinie':'Bac à sable','Sauvegarde distincte · '+(free(g)?'Gérer l’équipage et les pénuries':'Construction gratuite, technologies acquises'),()=>{dialog.close();resume(alternate)})
  html+=card('Sauvegarder et continuer','Reprise automatique sur ce navigateur',()=>{if(session.write(key(g.mode),JSON.stringify(g))){notice='Partie sauvegardée';render()}dialog.close()})
  html+=card('Recommencer','Remplacer uniquement cette partie',()=>open('restart'))
  html+='<a href="grain.html">Le premier grain · initiation ↗</a><a href="../../">‹ Retour au Lab</a>'
 }else if(tab==='guide'){
  html=head('Prendre le quart')+'<p>Touche un ponton pour connaître sa charge. Glisse pour tourner, pince pour zoomer sur la sélection. ◎ rétablit le cadrage.</p><p>Choisis une collecte dans Flotte puis passe une relève. Chaque quai actif emploie une équipe de marins. Le bouton ▶ lance une relève toutes les huit secondes.</p><p>Commence par bâtir un quai de récupération et choisis le bois ou le métal. Le phare produit du savoir. Étudie les turbines et construis un propulseur pour diriger la cité.</p><p>Une tonne par bois ou vivre, deux par métal. Un écart de charge fatigue les amarres. Les pontons isolés perdent leur accès au stock commun. Garde des charpentiers pour les réparer sans bois.</p><p>En survie, garde le moral au-dessus de zéro et des habitants en bonne santé. Dans le bac à sable, les besoins vitaux sont suspendus.</p>'
 }else if(tab==='build'){
  html=head('Étendre la cité')+'<p>Choisis un bâtiment puis un cercle vert. Les passerelles rejoignent les pontons voisins.</p>'
  for(const [type,[label,wood,metal,info]] of Object.entries(plans)){
   if(type==='beacon')continue
   const locked=type==='engine'&&!g.tech.includes('turbine')
   html+=card(label+'<b>'+(locked?'Turbines requises':cost(wood,metal))+'</b>',info,()=>{
    placing=type;dialog.close();render()
   },locked||!ok(wood,metal)||!sites(g).length)
  }
 }else if(tab==='pier'){
  html=head(name(p))+'<p>'+plans[p.type][3]+'</p>'
  const broken=g.links.filter(e=>e.a===p.id||e.b===p.id)
  html+=row('Charge',online.includes(p)?'Relié au phare':'Isolé',load(p)+' / '+capacity(g,p)+' t')
  html+=row('Réserves',p.stock.join(' · ')+' (bois, métal, vivres)',act('Transférer',()=>open('transfer'),!online.includes(p)))
  html+=row('Renforcer · +6 t',cost(2,1),act(p.reinforced?'Renforcé':'Renforcer',()=>{reinforce(g,p);finish('pier')},p.reinforced||!ok(2,1)))
  html+=row('Réparer',p.damage+' dégâts · 1 bois ou charpentier',act('Réparer',()=>{repair(g,p);finish('pier')},(!p.damage&&!broken.some(e=>e.broken))||(!g.jobs[1]&&!ok(1,0))))
  if(p.type==='dock')html+=card('Affecter la navette',tasks[p.task],()=>open('fleet'))
  html+='<h3>Amarres · tension prévue / limite</h3>'
  for(const e of broken){
   const q=pier(g,e.a===p.id?e.b:e.a)
   html+=row(name(q),e.broken?'Rompue':stress(g,e)+' / '+strength(g,e),
    act('Voir',()=>{selected=q.id;render();open('pier')})+
    act(e.broken?'Relier':'Détacher',()=>{if(e.broken)repair(g,p);else e.broken=true;finish('pier')},e.broken&&!ok(1,0)&&!g.jobs[1]))
  }
  if(p.id!==1)html+=act('Démonter ce ponton',()=>open('remove'),false,'card')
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
  for(const q of g.docks.filter(p=>p.type==='dock')){
   html+='<h3>'+name(q)+' · '+(!online.includes(q)?'Isolé':fleet(g).includes(q)?'En service':'En attente')+'</h3><div class="grid">'+tasks.map((v,k)=>act(v,()=>{q.task=k;finish('fleet')},false,q.task===k?'active':'')).join('')+'</div>'
  }
  html+='<p>Le sauvetage exige des places libres. Explorer rapporte du savoir. À quai libère une équipe.</p>'+act('Gérer les métiers',()=>open('people'))
 }else if(tab==='people'){
  html=head('Conseil de bord')+'<p>'+g.people+' habitants · '+g.sick+' malades · '+homes(g)+' places · Moral '+g.morale+' %</p>'
  html+='<h3>Équipes disponibles · '+(sailors(g)-slots())+'</h3>'
  const roles=['Une par navette','Réparent les coques','Avec dispensaire','Avec laboratoire']
  jobs.forEach((v,i)=>{html+=row(v,roles[i],act('−',()=>{g.jobs[i]--;finish('people')},!g.jobs[i])+g.jobs[i]+act('+',()=>{g.jobs[i]++;finish('people')},slots()>=sailors(g)))})
  html+='<h3>Politique · '+(free(g)?0:need(g))+' vivres par relève</h3>'
  policies.forEach((v,i)=>{html+=act(v+' · '+['Moral +2','Économie de 1 vivre, moral −1','Collecte +1, maladie +1, moral −1'][i],()=>{g.policy=i;finish('people')},false,'card '+(g.policy===i?'active':''))})
 }else if(tab==='course'){
  const path=course(g),enabled=has(g,'engine')
  html=head(zones[zone(g)][0])+'<p>'+zones[zone(g)][1]+' · '+(12-g.miles%12)+' milles avant '+zones[(zone(g)+1)%6][0]+'.</p><div class="route">'
  for(let i=5;i>=0;i--)for(let j=0;j<3;j++){
   const here=i===Math.floor(progress(g)*6)&&g.lane===j
   html+='<span class="'+(here?'current':'')+'">'+(here?'▲':i===4&&j===obstacle(g)?'◆':'·')+'</span>'
  }
  html+='</div><p>▲ Cité · ◆ Obstacle · Cap prévu '+lanes[path.lane]+' à '+path.step+' milles par relève.</p>'
  if(path.hit)html+='<strong>Collision prévue à la prochaine relève.</strong>'
  html+='<h3>Remorquage · prochaine relève</h3><div class="grid">'+['← Ouest','Dériver','Est →'].map((n,i)=>act(n,()=>{g.steer=i-1;finish('course')},!enabled,g.steer===i-1?'active':'')).join('')+'</div>'
  html+='<h3>Propulsion</h3><div class="grid">'+['Freiner','Courant','Pousser'].map((n,i)=>act(n,()=>{g.speed=i+1;finish('course')},!enabled,g.speed===i+1?'active':'')).join('')+'</div>'
  if(!enabled)html+='<p>Étudie les turbines, puis construis un propulseur pour manœuvrer.</p>'
  if(free(g))html+='<h3>Rejoindre une région</h3>'+zones.map(([title],i)=>act(title,()=>{g.miles=12*i;finish(null,title)},false,'card')).join('')
 }else if(tab==='science'){
  html=head('Études · '+g.knowledge)+'<p>Le phare produit un point de savoir par relève. Un laboratoire, des chercheurs et les expéditions accélèrent les découvertes.</p>'
  for(const [key,[title,c,sub]] of Object.entries(techs)){
   const known=g.tech.includes(key)
   html+=card(title+'<b>'+(known?'✓ Acquis':c+' savoir')+'</b>',sub,()=>{study(g,key);finish('science')},known||g.knowledge<c)
  }
 }else if(tab==='stock'){
  html=head('Registre de bord')+'<p>Bois '+total(g,0)+' · Métal '+total(g,1)+' · Vivres '+total(g,2)+' · '+g.rescued+' rescapés</p>'
  for(const q of g.docks)html+=row(name(q),online.includes(q)?load(q)+' / '+capacity(g,q)+' t':'Isolé',act('Gérer',()=>{selected=q.id;render();open('pier')}))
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
$('#feedback').onclick=()=>{if(!placing)open(course(g).hit?'course':'stock')}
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
 let targets=[]
 function refresh(g,id,construction){
  const w=flat.clientWidth,h=flat.clientHeight
  flat.width=w*2;flat.height=h*2;ctx.scale(2,2)
  ctx.fillStyle='#175362';ctx.fillRect(0,0,w,h)
  const r=Math.min(w,h*.72)/8
  const xy=p=>[w/2+r*p.x,h*.48+r*p.z]
  targets=[]
  for(const e of g.links){
   ctx.strokeStyle=e.broken?'#db7868':'#d7a556';ctx.lineWidth=4
   ctx.beginPath();ctx.moveTo(...xy(pier(g,e.a)));ctx.lineTo(...xy(pier(g,e.b)));ctx.stroke()
  }
  for(const p of [...g.docks,...(construction?sites(g):[])]){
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
 }
 new ResizeObserver(()=>refresh(g,selected,placing)).observe(flat)
 return {refresh,draw(){}}
}
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
try{
 view=city(canvas,pick,still)
 $('#plus').onclick=()=>view.magnify(1.34)
 $('#minus').onclick=()=>view.magnify(.75)
 canvas.addEventListener('webglcontextlost',()=>{view=planView();render()},{once:true})
}catch(err){console.warn(err);view=planView()}
resume(location.hash==='#libre'?'sandbox':'survival')
function loop(t){
 if(!document.hidden&&!dialog.open)view.draw(t,g)
 if(!fallback)requestAnimationFrame(loop)
}
requestAnimationFrame(loop)
