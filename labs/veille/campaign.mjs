import {names,buildings,fresh,population,cap,ending,risks,budget,construct,advance,outlook,focusLight} from './vigil.mjs'
import {view} from './view.mjs'
const $=id=>document.getElementById(id),key='veille-long-1',canvas=document.querySelector('canvas')
let s=fresh(Date.now()>>>0),focus=0,place=null
try{
 const v=JSON.parse(localStorage.getItem(key))
 if(v?.wards?.length===6&&v.wards.every(w=>Array.isArray(w.sites)&&w.n>=0&&w.n<=cap(w)&&w.sites.every(q=>Object.hasOwn(buildings,q.id)))&&v.day>0&&v.oil>=0&&population(v)<=36)s=v
}catch{}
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
function render(){
 const w=s.wards[focus],{live,oil,wood,storm}=budget(s),end=ending(s),threat=risks(s)
 $('date').textContent='Nuit '+Math.min(s.day,s.infinite?Infinity:30)+(s.infinite?'':'/30')
 $('stock').textContent=s.oil+' huile · '+s.wood+' bois'
 $('souls').textContent=population(s)+' âmes'
 $('fear').textContent=s.fear+' % peur'
 $('map').classList.toggle('placing',!!place)
 buttons.forEach((b,i)=>{
  b.textContent=names[i]+' '+s.wards[i].n
  b.className=[live[i]?'lit':'',i===focus?'focus':'',threat.includes(i)?'danger':'',s.beam===i?'protected':''].join(' ')
 })
 $('forecast').disabled=!!place||!!end
 const warning=threat.length===6?'Toute la cité':threat.length>3?threat.length+' quartiers':threat.map(i=>names[i]).join(' · ')
 $('forecast').textContent=end||'Prévoir › '+(storm?'Éclipse · ':'◆ ')+warning
 $('name').textContent=names[focus]
 $('stats').textContent=w.n+'/'+cap(w)+' · fatigue '+w.fatigue+'/3 · corruption '+w.rot
 $('notice').textContent=place?'Place '+buildings[place][0]+' sur un cercle turquoise ou une zone libre entre les anneaux.':end?population(s)+' survivants. '+s.news:s.wood+wood<0?'Il manque du bois pour la veillée. Change de décret ou affecte des bûcherons.':!live[focus]&&w.on?'Quartier isolé. Rallume un voisin relié au phare.':s.oil+oil<0?'Huile insuffisante. Affecte des habitants à la production ou éteins un quartier.':s.news
 $('job').selectedIndex=w.job;$('law').selectedIndex=s.law
 $('switch').textContent=w.on?'Éteindre':'Allumer'
 $('build').textContent=place?'Annuler':'Bâtir'
 $('night').textContent=end?'Nouvelle cité':'Passer la nuit · '+(oil>=0?'+':'')+oil+' huile · '+(wood>=0?'+':'')+wood+' bois'
 $('night').disabled=!!place||(!end&&(s.oil+oil<0||s.wood+wood<0))
 $('switch').disabled=$('job').disabled=!!end||!!place
 $('build').disabled=$('law').disabled=!!end
 $('tech').disabled=!!end||!!s.tech||s.wood<6
 $('scout').disabled=!!end||!!s.scouts||s.oil<3
 $('scout').textContent=s.scouts?'Retour dans '+s.scouts+' nuits':'Explorer les ruines · 3 huiles'
 for(const [b,c] of recipes)b.disabled=s.wood<c
 try{localStorage.setItem(key,JSON.stringify(s))}catch{$('notice').textContent+=' Sauvegarde indisponible.'}
 city.update(s,buttons,place)
}
canvas.onclick=e=>{
 const {x,z}=city.point(e),i=(Math.round(Math.atan2(x,-z)*3/Math.PI)+6)%6
 if(place){
  if(!construct(s,i,place,x,z)){$('notice').textContent='Choisis une place libre entre les anneaux, quatre bâtiments par quartier.';return}
  s.news=buildings[place][0]+' construit · '+names[i];place=null
 }
 focus=i;render()
}
$('forecast').onclick=()=>{
 const next=outlook(s),{live,oil,wood}=budget(s)
 const threats=risks(s)
 $('balance').textContent=next?population(next)+' âmes · '+next.oil+' huile · '+next.wood+' bois · peur '+next.fear+' %':
  'Il manque '+[s.oil+oil<0&&-(s.oil+oil)+' huile',s.wood+wood<0&&-(s.wood+wood)+' bois'].filter(Boolean).join(' et ')+'.'
 $('outcome').textContent=next?[next.news,ending(next)].filter(Boolean).join(' '):'Modifie les métiers ou le décret avant la nuit.'
 const target=s.beam??(threats.includes(focus)?focus:threats[0])
 const light=$('wardLight')
 light.textContent=s.beam!=null?'Libérer le faisceau · '+names[target]:'Protéger · '+names[target]+' (2 huiles)'
 $('lightHint').textContent=s.beam!=null?'Le faisceau protège ce quartier jusqu’à l’aube. Libère-le pour changer de cible.':'Une nuit de protection. Pour viser un autre quartier, touche son nom marqué ◆ puis rouvre Prévoir.'
 light.onclick=()=>{if(focusLight(s,target)){$('outlook').close();focus=target;render()}}
 $('districts').replaceChildren()
 s.wards.forEach((w,i)=>{
  const b=document.createElement('button'),label=document.createElement('small'),v=next?.wards[i]
  const exposed=threats.includes(i)
  b.textContent=names[i]
  if(s.beam===i)b.className='protected'
  else if(!live[i]||v?.n<w.n)b.className='risk'
  label.textContent=(s.beam===i?'☀ ':exposed?'◆ ':'')+(live[i]?'Éclairé':'Éteint')+' · '+w.n+(v?' → '+v.n:'')+'/'+cap(w)
  b.append(label)
  b.onclick=()=>{focus=i;$('outlook').close();render()}
  $('districts').append(b)
 })
 $('outlook').showModal()
}
$('switch').onclick=()=>{s.wards[focus].on=!s.wards[focus].on;render()}
$('job').onchange=e=>{s.wards[focus].job=e.target.selectedIndex;render()}
$('build').onclick=()=>{if(place){place=null;render()}else $('tools').showModal()}
$('menu').onclick=()=>{
 const panel=$('council')
 panel.querySelector('#quality')?.closest('label').remove()
 city.settings(panel,()=>city.update(s,buttons,place))
 panel.showModal()
}
$('resume').onclick=()=>$('council').close()
$('law').onchange=e=>{s.law=e.target.selectedIndex;render()}
$('tech').onclick=()=>{s.wood-=6;s.tech=1;s.news='Les lentilles amplifient la lumière du phare.';render()}
$('scout').onclick=()=>{s.oil-=3;s.scouts=3;render()}
function restart(infinite){
 if(!ending(s)&&!confirm('Remplacer la partie en cours ?'))return
 s=fresh(Date.now()>>>0,infinite);place=null;focus=0;$('council').close();render()
}
$('night').onclick=()=>{if(ending(s))return restart(s.infinite);advance(s);render()}
$('restart').onclick=()=>restart(false)
$('endless').onclick=()=>restart(true)
render()
}
