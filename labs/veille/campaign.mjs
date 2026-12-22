import {journal} from './journal.mjs'
import {night,nights} from './nights.mjs'
import {trace,street} from './optics.mjs'
import {sunrise,solidarity,ranks,shadows,names,buildings,fresh,population,cap,ending,risks,budget,construct,advance,outlook,focusLight,restoreTower,wave,upgrade,upgrades,direct,stages,fires} from './vigil.mjs'
import {view} from './view.mjs'
const $=id=>document.getElementById(id),key='veille-long-1',canvas=document.querySelector('canvas')
let s=fresh(Date.now()>>>0),focus=0,place=null
const saved=LabSession.read(key,v=>v.wards?.length===6&&v.wards.every(w=>Array.isArray(w.sites)&&w.n>=0&&w.n<=cap(w)&&w.sites.every(q=>Object.hasOwn(buildings,q.id)))&&v.day>0&&v.oil>=0&&population(v)<=36&&
 (!v.votes||typeof v.votes==='object'&&Object.values(v.votes).every(n=>n===0||n===1))&&
 (v.route==null||[0,1,2,3].includes(v.route)))
if(saved)s=saved
const drill=location.hash==='#ombres'
const tour=location.hash==='#quartiers'
const gallery=location.hash==="#soleil"
let inspecting=gallery?"tower":tour
const demo=gallery||tour||location.hash==='#optique'||drill
if(demo){
 s=fresh(71);s.day=10;s.tower=2;s.oil=25;s.wood=16
 for(const [i,id] of [[0,'spot'],[1,'mirror'],[3,'spot'],[4,'mirror']]){
  const {x,z}=street(i,13)
  construct(s,i,id,x,z)
 }
 s.news='Exercice sans sauvegarde · ouvre Réseau pour dévier les rayons.'
}
if(drill){
 s.day=21;s.tower=2;s.oil=40;s.scouts=0
 s.wards.forEach(w=>{w.sites=[];w.job=1})
 s.news='Exercice sans sauvegarde · passe cinq nuits pour découvrir les menaces.'
}
if(tour){
 s=fresh(71);s.tower=3;s.day=12;s.oil=25;s.wood=16;s.heat=2
 s.wards.forEach((w,i)=>{w.bond=[3,2,1,0,2,3][i]})
 construct(s,0,'mill',-2,-9)
 construct(s,0,'home',2,-9)
 s.news='Exercice sans sauvegarde · utilise les flèches pour comparer les quartiers.'
}
if(gallery){
 s=fresh(71);s.day=25;s.oil=32;s.wood=38
 s.tower=5;s.sun=2;s.heat=1
 s.news='Visite sans sauvegarde · compare les cinq tours avec les flèches.'
}
restoreTower(s)
if(!Number.isInteger(s.beam)||!risks(s).includes(s.beam))delete s.beam
if(!canvas.getContext('webgl2',{alpha:true,antialias:true}))location.replace('index.html')
else start()
function start(){
const city=view(canvas)
const buttons=names.map((name,i)=>{
 const b=document.createElement('button')
 b.onclick=()=>{focus=i;render()}
 $('map').append(b);return b
})
const recipes=Object.entries(buildings).map(([id,[label,cost,desc]])=>{
 const b=document.createElement('button')
 b.innerHTML=label+' · '+cost+' bois<small>'+desc+'</small>'
 b.onclick=()=>{place=id;$('tools').close();render()}
 $('plans').append(b);return [b,cost]
})
names.forEach(name=>$('aim').add(new Option(name)))
function strength(fronts){
 const powers=fronts.filter(f=>f.danger).map(f=>f.power)
 const low=Math.min(...powers),high=Math.max(...powers)
 return low===high?String(low):low+'–'+high
}
function controls(fronts){
 const {heat,oil}=budget(s),req=upgrades[s.tower],locked=!!s.lock
 const mode=s.tower===2?s.split:s.sweep
 const focusable=s.tower>1&&!(s.tower>=4&&mode)
 $('furnace').disabled=!!place
 $('level').textContent=stages[s.tower]+' '+['','I','II','III','IV','V'][s.tower]
 $('furnace').style.setProperty('--heat',['#ff431e','#ff922f','#ffca58','#fff6cf'][heat])
 $('stage').textContent=$('level').textContent
 $('ability').textContent=['','La vapeur chauffe les six rues. Les lampes éclairent les rues reliées. Prépare du bois pour la chaufferie.',
  'Les chaudières ajoutent 2 de portée dans deux rues opposées ou 4 dans une seule.',
  locked?'Couronne immobilisée pour cette nuit. Les réflecteurs se réarment.':'Vise une rue pour deux nuits. Elle gagne 5 de portée et ses voisines 2.',
  'Le balayage ajoute 3 partout. Le faisceau fixe ajoute 8 dans une rue et 3 chez ses voisines.',
  'La cathédrale garde les réglages du phare. Fournaise ou Incandescence donne une charge par nuit hors éclipse. Deux charges protègent toutes les rues et ajoutent un degré de chaleur pendant une nuit.'][s.tower]
 $('solar').hidden=s.tower!==5
 $('solar').textContent=s.dawn?'Annuler l’aurore':('Aurore · '+(s.sun||0)+'/2 charges')
 $('solar').disabled=s.sun!==2||!!ending(s)
 $('solar').setAttribute('aria-pressed',String(!!s.dawn))
 $('heat').selectedIndex=s.heat
 $('routing').hidden=s.tower!==2&&s.tower<4
 $('spread').replaceChildren(new Option(s.tower===2?'Deux rues opposées':'Balayage circulaire'),new Option('Concentrer sur une rue'))
 $('spread').selectedIndex=mode?0:1
 $('steering').hidden=!focusable
 $('aim').selectedIndex=s.aim
 $('aim').disabled=locked||!!ending(s)
 $('heat').disabled=$('spread').disabled=!!ending(s)
 const vulnerable=fronts.flatMap((f,i)=>f.hit?[names[i]]:[])
 const underfed=heat!==s.heat?' · limité par la réserve':''
 $('report').textContent=fires[heat]+underfed+' · '+(oil>=0?'+':'')+oil+' huile au total. Vague de force '+strength(fronts)+'. '+
  (vulnerable.length?'Brèches prévues à '+vulnerable.join(', ')+'.':'Toutes les attaques sont couvertes.')+
  (focusable?' Portée vers '+names[s.aim]+' · '+fronts[s.aim].reach+'.':'')
 $('upgrade').disabled=!req||!!ending(s)||s.day<req[0]||s.wood<req[1]
 $('upgrade').textContent=req?stages[s.tower+1]+' · '+req[1]+' bois · dès la nuit '+req[0]:'Cathédrale achevée'
}
$('solar').onclick=()=>{if(sunrise(s))render()}
$('observe').onclick=()=>{inspecting='tower';$('works').close();render()}
$('furnace').onclick=()=>$('works').showModal()
$('heat').onchange=e=>{s.heat=e.target.selectedIndex;render()}
$('aim').onchange=e=>{if(direct(s,e.target.selectedIndex))render()}
$('spread').onchange=e=>{s[s.tower===2?'split':'sweep']=!e.target.selectedIndex;render()}
$('upgrade').onclick=()=>{if(upgrade(s))render()}
function panel(fronts,live){
 const w=s.wards[focus],f=fronts[focus],{paths}=trace(s,live)
 $('lines').replaceChildren()
 fronts.forEach((v,i)=>{
  const b=document.createElement('button')
  b.className=i===focus?'selected':''
  b.innerHTML=names[i]+(v.danger?' ◆':'')+'<small class="'+(v.cold?'cold':'')+'">'+(v.cold?'Froid':'Chaleur')+' '+v.warmth+' · '+(live[i]?'relié':'éteint')+'</small><small class="'+(v.hit?'hit':'')+'">Portée '+v.reach+'/'+v.power+' · '+(v.guard||'exposé')+'</small>'
  b.onclick=()=>{focus=i;render()}
  $('lines').append(b)
 })
 $('bond').textContent=ranks[solidarity(w)]+' · Cohésion '+solidarity(w)+'/3. Gagne un palier par nuit avec au moins 3 habitants, une rue reliée, sans froid ni brèche. Sinon, perds un palier. Une guilde réduit la peur de 1, sauf durant le Silence.'
 const n=w.sites.filter(q=>q.id==='spot').length
 $('turn').hidden=!n
 const select=$('direction')
 select.replaceChildren(new Option('Arrêt',0),...[-1,1].map(d=>new Option('Vers '+names[(focus+d+6)%6],d)))
 select.value=w.direction??1
 select.disabled=!!ending(s)
 const labels=['Fatigue '+w.fatigue+'/3 · Corruption '+w.rot,names[focus]+' · '+(f.shade?'ombre du bâtiment '+buildings[f.shade][0]:'axe dégagé')]
 if(n)labels.push((live[focus]&&w.direction!==0?n:0)+' huile consommée')
 if(f.light)labels.push('Lumière reçue +'+f.light)
 for(const p of paths.filter(p=>p.from===focus))labels.push((p.reflected?'Reflet':'Rayon')+' vers '+names[p.to]+(p.block?' bloqué par '+buildings[p.block][0]:''))
 $('signal').textContent=labels.join(' · ')
}
$('visit').onclick=()=>{inspecting=true;$('optics').close();render()}
$('wide').onclick=()=>{inspecting=false;render()}
function browse(dir){
 if(inspecting==='tower'){
  if(!gallery)return
  s.tower=(s.tower-1+dir+5)%5+1;s.lock=0;s.dawn=false
 }else focus=(focus+dir+6)%6
 render()
}
$('prev').onclick=()=>browse(-1)
$('after').onclick=()=>browse(1)
const detail=()=>inspecting==='tower'?-1:inspecting?focus:null
$('network').onclick=()=>$('optics').showModal()
$('direction').onchange=e=>{s.wards[focus].direction=Number(e.target.value);render()}
function render(){
 const fronts=wave(s)
 controls(fronts)
 const w=s.wards[focus],{live,oil,wood,storm}=budget(s),end=ending(s),threat=risks(s)
 panel(fronts,live)
 $('network').disabled=!!place
 $('date').textContent='Nuit '+Math.min(s.day,s.infinite?Infinity:30)+(s.infinite?'':'/30')
 $('stock').textContent=s.oil+' huile · '+s.wood+' bois'
 $('souls').textContent=population(s)+' âmes'
 $('fear').textContent=s.fear+' % peur'
 $('map').classList.toggle('placing',!!place)
 buttons.forEach((b,i)=>{
  b.textContent=names[i]+' '+s.wards[i].n
  b.className=[live[i]?'lit':'',i===focus?'focus':'',fronts[i].hit?'danger breach':threat.includes(i)?'danger':'',s.beam===i?'protected':''].join(' ')
 })
 $('forecast').disabled=!!place||!!end
 const warning=threat.length===6?'Toute la cité':threat.length>3?threat.length+' quartiers':threat.map(i=>names[i]).join(' · ')
 const breaches=fronts.filter(f=>f.hit).length
 $('forecast').textContent=end||'Prévoir › '+nights[night(s)][0]+' '+strength(fronts)+' · '+(breaches?breaches+' brèche'+(breaches>1?'s':''):warning)
 $('name').textContent=names[focus]
 $('inspect').hidden=!inspecting||!!place
 for(const id of ['prev','after']){
  $(id).hidden=inspecting==='tower'&&!gallery
  $(id).setAttribute('aria-label',(inspecting==='tower'?'Modèle':'Quartier')+(id==='prev'?' précédent':' suivant'))
 }
 $('stats').textContent=(inspecting?ranks[solidarity(w)]+' · ':'')+w.n+'/'+cap(w)+' · '+(fronts[focus].cold?'Froid':'Chaud')+' · '+fronts[focus].reach+'/'+fronts[focus].power
 $('notice').textContent=place?'Place '+buildings[place][0]+' sur un cercle turquoise ou une zone libre entre les anneaux.':end?population(s)+' survivants. '+s.news:s.wood+wood<0?'Il manque du bois pour la veillée. Change de décret ou affecte des bûcherons.':!live[focus]&&w.on?'Quartier isolé. Rallume un voisin relié au phare.':s.oil+oil<0?'Huile insuffisante. Affecte des habitants à la production ou éteins un quartier.':s.news
 $('job').selectedIndex=w.job;$('law').selectedIndex=s.law
 $('switch').textContent=w.on?'Éteindre':'Allumer'
 $('build').textContent=place?'Annuler':'Bâtir'
 $('night').textContent=end?'Nouvelle cité':'Passer la nuit · '+(oil>=0?'+':'')+oil+' huile · '+(wood>=0?'+':'')+wood+' bois'
 $('night').disabled=!!place||(!end&&(s.oil+oil<0||s.wood+wood<0))
 $('switch').disabled=$('job').disabled=!!end||!!place
 $('build').disabled=$('law').disabled=!!end
 $('tech').disabled=!!end||!!s.tech||s.wood<6
 $('scout').disabled=!!end
 $('journal').disabled=!!place
 journal(s,render)
 $('scout').textContent=s.scouts?'Étapes restantes · '+s.scouts:'Choisir une expédition'
 for(const [b,c] of recipes)b.disabled=s.wood<c
 if(!demo&&!LabSession.write(key,JSON.stringify(s))){$('notice').textContent+=' Sauvegarde indisponible.'}
 city.update(s,buttons,place,detail())
}
canvas.onclick=e=>{
 if(inspecting&&!place)return
 const {x,z}=city.point(e),i=(Math.round(Math.atan2(x,-z)*3/Math.PI)+6)%6
 if(!place&&Math.hypot(x,z)<3.2){$('works').showModal();return}
 if(place){
  const affected=shadows(s,i,place,x,z)
  if(affected.length&&!confirm('Ce chantier gêne la lumière vers '+affected.join(', ')+'. Construire ici malgré tout ?'))return
  if(!construct(s,i,place,x,z)){$('notice').textContent='Choisis une place libre entre les anneaux, quatre bâtiments par quartier.';return}
  s.news=buildings[place][0]+' construit · '+names[i];place=null
 }
 focus=i;render()
}
$('refuge').replaceChildren(...['Au plus proche',...names].map((n,i)=>new Option(n,i-1)))
$('refuge').onchange=()=>{
 if($('refuge').selectedIndex)s.refuge=$('refuge').selectedIndex-1
 else delete s.refuge
 render()
 $('forecast').onclick()
}
$('forecast').onclick=()=>{
 $('refuge').value=s.refuge??-1
 const next=outlook(s),{live,oil,wood}=budget(s)
 const threats=risks(s),fronts=wave(s)
 const [title,tip]=nights[night(s)]
 $('omen').textContent=title+' · '+tip
 $('tomorrow').textContent=!s.infinite&&s.day>=30?'Dernière nuit':'Nuit suivante · '+nights[night({...s,day:s.day+1})][0]
 $('balance').textContent=next?population(next)+' âmes · '+next.oil+' huile · '+next.wood+' bois · peur '+next.fear+' %':
  'Il manque '+[s.oil+oil<0&&-(s.oil+oil)+' huile',s.wood+wood<0&&-(s.wood+wood)+' bois'].filter(Boolean).join(' et ')+'.'
 $('outcome').textContent=next?[next.news,ending(next)].filter(Boolean).join(' '):'Modifie les métiers ou le décret avant la nuit.'
 const target=s.beam??(threats.includes(focus)?focus:threats.find(i=>fronts[i].hit)??threats[0])
 const light=$('wardLight')
 light.textContent=s.beam!=null?'Retirer les secours · '+names[target]:'Protéger · '+names[target]+' (2 huiles)'
 $('lightHint').textContent=s.beam!=null?'Le feu de secours protège ce quartier jusqu’à l’aube. Libère-le pour changer de cible.':'Une nuit de protection. Pour viser un autre quartier, touche son nom marqué ◆ puis rouvre Prévoir.'
 light.onclick=()=>{if(focusLight(s,target)){$('outlook').close();focus=target;render()}}
 $('districts').replaceChildren()
 s.wards.forEach((w,i)=>{
  const b=document.createElement('button'),label=document.createElement('small'),v=next?.wards[i]
  const exposed=threats.includes(i)
  b.textContent=names[i]
  if(s.beam===i)b.className='protected'
  else if(fronts[i].hit||!live[i]||v?.n<w.n)b.className='risk'
  label.textContent=(fronts[i].cold?'❄ ':'')+(s.beam===i?'☀ ':exposed?'◆ ':'')+(exposed?(fronts[i].guard||'brèche')+' '+fronts[i].reach+'/'+fronts[i].power:live[i]?'Éclairé':'Éteint')+' · '+w.n+(v?' → '+v.n:'')+'/'+cap(w)
  if(v&&v.rot!==w.rot)label.textContent+=' · corruption '+w.rot+' → '+v.rot
  if(fronts[i].watched)label.textContent+=' · travail +2'
  if(fronts[i].mist)label.textContent+=' · brume'
  b.append(label)
  b.onclick=()=>{focus=i;$('outlook').close();render()}
  $('districts').append(b)
 })
 $('routes').textContent=next?.convoys.length?next.convoys.map(c=>names[c.from]+' → '+names[c.to]+' × '+c.count).join(' · '):'Aucun convoi prévu'
 if(!$('outlook').open){$('outlook').showModal();$('outlook').scrollTop=0}
}
$('switch').onclick=()=>{s.wards[focus].on=!s.wards[focus].on;render()}
$('job').onchange=e=>{s.wards[focus].job=e.target.selectedIndex;render()}
$('build').onclick=()=>{if(place){place=null;render()}else $('tools').showModal()}
$('menu').onclick=()=>{
 const panel=$('council')
 panel.querySelector('#quality')?.closest('label').remove()
 city.settings(panel,()=>city.update(s,buttons,place,detail()))
 panel.showModal()
}
$('resume').onclick=()=>$('council').close()
$('law').onchange=e=>{s.law=e.target.selectedIndex;render()}
$('tech').onclick=()=>{s.wood-=6;s.tech=1;s.news='Les lentilles amplifient la lumière du phare.';render()}

function restart(infinite){
 if(demo){location.replace('campaign.html');location.reload();return}
 if(!ending(s)&&!confirm('Remplacer la partie en cours ?'))return
 inspecting=false;s=fresh(Date.now()>>>0,infinite);place=null;focus=0;$('council').close();render()
}
$('night').onclick=()=>{if(ending(s))return restart(s.infinite);const fronts=wave(s);if(advance(s)){render();city.surge(fronts);if(ending(s))$('journal').click()}}
$('restart').onclick=()=>restart(false)
$('endless').onclick=()=>restart(true)
render()
if(location.hash==='#journal'&&!demo)$('journal').click()
}
