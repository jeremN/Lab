import {names,buildings,fresh,population,cap,ending,risks,budget,construct,advance} from './vigil.mjs'
import {view} from './view.mjs'
const $=id=>document.getElementById(id),key='veille-long-1',canvas=document.querySelector('canvas')
let s=fresh(Date.now()>>>0),focus=0,place=null
try{
 const v=JSON.parse(localStorage.getItem(key))
 if(v?.wards?.length===6&&v.wards.every(w=>Array.isArray(w.sites)&&w.n>=0&&w.n<=cap(w)&&w.sites.every(q=>Object.hasOwn(buildings,q.id)))&&v.day>0&&v.oil>=0&&population(v)<=36)s=v
}catch{}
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
  b.className=[live[i]?'lit':'',i===focus?'focus':'',threat.includes(i)?'danger':''].join(' ')
 })
 $('forecast').textContent=end||(storm?'Éclipse · ':'◆ ')+(threat.length===6?'Toute la cité':threat.map(i=>names[i]).join(' · '))
 $('name').textContent=names[focus]
 $('stats').textContent=w.n+'/'+cap(w)+' · fatigue '+w.fatigue+'/3 · corruption '+w.rot
 $('notice').textContent=place?'Place '+buildings[place][0]+' entre les deux anneaux extérieurs.':end?population(s)+' survivants. '+s.news:s.wood+wood<0?'Il manque du bois pour la veillée. Change de décret ou affecte des bûcherons.':!live[focus]&&w.on?'Quartier isolé. Rallume un voisin relié au phare.':s.oil+oil<0?'Huile insuffisante. Affecte des habitants à la production ou éteins un quartier.':s.news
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
$('switch').onclick=()=>{s.wards[focus].on=!s.wards[focus].on;render()}
$('job').onchange=e=>{s.wards[focus].job=e.target.selectedIndex;render()}
$('build').onclick=()=>{if(place){place=null;render()}else $('tools').showModal()}
$('menu').onclick=()=>$('council').showModal()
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
