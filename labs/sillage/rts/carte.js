import {veil} from './voile.mjs'
import {engagement} from './ligne.mjs'
import {bridge} from './passerelle.js'
import {tank,status as faults,colony} from './confins.mjs'
import {approach} from './patrouille.mjs'
import {mist,ion} from '../brumes.mjs'
import {journey} from './traversee.js?v=220'
import {detected} from './galaxie.mjs?v=230'
import {director,systems} from './capitaines.mjs?v=220'
import {hangar} from './hangar.js?v=300'
import {download} from '../../shared/copie22.mjs'
import {damage35,fix35,exportState,connect,simulate,system,network,campaign,restore,commandPanel} from './front.js?v=350'
import {colors,first,zones} from './campagne.mjs?v=100'
import {flags} from './relais.js?v=100'
import {allies,capacity,plans,build,task,shipLimit} from './logistique.mjs?v=220'
import {space} from './espace.js?v=300'
import {printOracle} from './hegemonie/pacte.mjs'
import {trial,init,bodies,order,dispatch,step,distance,mass} from './orbites.mjs?v=300'
import {cosmos,halo} from '../cosmos.js'
import {ship} from '../render.js'
import {prepareCapital} from '../capital.js'
const $=s=>document.getElementById(s),c=$('map').getContext('2d')
const {sin,cos,min,max,hypot,PI,exp,round}=Math
const teal='#88f8df',red='#ff997d',gold='#ffd07e',ink='#b6daef'
const demo=new URLSearchParams(location.search).get('heg')
const testFleet=!campaign&&['0','1','2','3'].includes(demo)
const lineMode=!campaign&&!testFleet&&new URLSearchParams(location.search).has('ligne')
document.body.classList.toggle('line30',lineMode)
if(lineMode){
 $('formation').value='wall'
 $('line30').replaceWith(Object.assign(document.createElement('output'),{id:'line30',title:'Alliés / adversaires'}))
}
const fresh=()=>lineMode?engagement(init()):testFleet?trial():init(campaign,system)
let game=restore()||fresh(),id=0,speed=0,mode='go',all=false,chain=false,follow=false,zoom=1,goal=1,cx=0,cy=0,w,h,base,path=[],serial=0,pending=false,lastForecast=-1,last=0,acc=0
const emptyPath=[]
let watching=null,shotMode=0
let live=false,cutAt=0
network(game)
document.querySelector('header strong').textContent=systems[system].toUpperCase()+' / RTS 30.0'
let site=0,chase=null,spatial=null,scale3D=1
let group=new Set([0]),multiple=false,tilted=false,view=0
function setView(enabled){
 spatial?.invalidate()
 tilted=enabled&&!!spatial
 document.body.classList.toggle('space',tilted)
 $('tilt').textContent=tilted?'2D':'3D'
 $('tilt').title=tilted?'Carte tactique':'Vue spatiale'
 $('guide').textContent=tilted?'Glisse pour tourner · Pince pour zoomer · Touche pour donner un ordre':tips[mode]
}
$('tilt').onclick=()=>{setView(!tilted);reset()}
$('multi').onclick=()=>{multiple=!multiple;active($('multi'),multiple)}
const worker=new Worker('./prevision.js?v=230',{type:'module'})
worker.onmessage=e=>{pending=false;if(e.data.serial===serial)path=e.data.path}
function invalidate(){serial++;lastForecast=-1;path=[]}
function button(parent,text,fn){
 const b=document.createElement('button');b.textContent=text;b.onclick=fn;$(parent).append(b);return b
}
function active(el,v){el.classList.toggle('active',v)}
const buttons=[0,1,5,20,100].map(n=>button('time',n?'×'+n:'Ⅱ',()=>setSpeed(n)))
function setSpeed(n){
 if(game.front?.result)n=0
 if(n&&$('guide').textContent.includes('Choisis une vitesse'))$('guide').textContent=tips[mode]
 speed=n;buttons.forEach((b,i)=>active(b,[0,1,5,20,100][i]===n))}
setSpeed(0)
const fleet=new Map()
function squad(){
 const living=allies(game)
 const key=living.map(q=>q.id+q.name).join(',')
 if($('fleet').dataset.ids!==key){
  $('fleet').dataset.ids=key
  $('fleet').replaceChildren();fleet.clear()
  if(game.line){
   for(let j=0;j<12;j++){
    const wing=living.filter(q=>Math.floor(q.id/9)===j)
    if(!wing.length)continue
    const b=button('fleet',String.fromCharCode(65+j)+' · '+wing.length,()=>{
     id=wing[0].id;group=new Set(wing.map(q=>q.id));spatial?.center();site=0;chase=null;follow=true;goal=28;invalidate()
    })
    fleet.set(wing[0].id,b)
   }
  }else for(const q of living)fleet.set(q.id,button('fleet',q.name,()=>select(q.id,true)))
  for(const i of group)if(!game.ships[i]?.hp)group.delete(i)
  if(!game.ships[id]?.hp&&living.length){
   id=group.values().next().value??living[0].id;group.add(id);invalidate()
  }
 }
 all=living.length>1&&group.size===living.length
}
squad()
const tonnes=n=>(n/1000).toLocaleString('fr-FR',{maximumFractionDigits:1})+' kt'
let lastNews=''
function updateYard(){
 const y=game.yard,q=game.ships[id],buildOrder=y.build
 if(y.news!==lastNews){
  lastNews=y.news
  if(!game.line&&game.time>0)$('guide').textContent=y.news
 }
 $('industry').textContent=buildOrder?'Quai · '+Math.ceil(buildOrder.remaining)+' s':'Quai 07 · '+tonnes(y.metal)
 $('industry').classList.toggle('busy',!!buildOrder)
 if(!$('dock').open)return
 $('imperial').hidden=!game.empire
 $('outfit').hidden=q.temple!=null
 $('forge23').hidden=q.temple!==3
 $('forge23').disabled=!!q.print||y.metal<18000||allies(game).length>=shipLimit||!!game.front?.result
 $('forge23').textContent=q.print?'Oracle · '+q.print+' s · '+(q.silent?'silence':'assemblage'):'Assembler un Oracle · 18 kt · 150 s'
 $('forge23').onclick=()=>{if(printOracle(game,q,shipLimit)){briefing.save();updateYard()}}
 $('resupply').title='Réserve mobile'
 $('failures').textContent=faults(q)||'Circuits opérationnels'
 const colonies=[]
 for(const j of [0,1]){
  const name=j?'Opale':'Silex',b=$('moon'+j),out=game.front?.moons?.[j]
  b.textContent=name+(out?.factory?' · Usine':out?' · Raffiner 5,5 kt':' · Fonder 8 kt')
  b.disabled=!game.front||!!out?.factory||!!out?.siege||game.yard.metal<(out?5500:8000)
  b.onclick=()=>{if(colony(game,j)){briefing.save();updateYard()}}
  if(out)colonies.push(name+' · '+(out.siege?'Siège '+out.siege+'/240':round(out.ore+out.goods)+' t · départ dans '+(240-out.clock)+' s'))
 }
 $('lunar').textContent=colonies.join(' · ')||'Colonisation disponible en campagne'
 const wreck=game.wrecks?.slice().sort((a,b)=>distance(q,a)-distance(q,b))[0]
 $('salvage').textContent=wreck?'Récupérer '+wreck.name+' · '+round(wreck.metal)+' t':'Aucune épave'
 $('salvage').disabled=!wreck||q.ore>=capacity(q)
 $('salvage').onclick=()=>{q.order={...wreck,mode:'salvage',prize:wreck.id};q.queue=[];q.silent=false;q.doctrine='';$('dock').close();invalidate();briefing.save()}
 $('manifest').textContent=q.name+'  /  '+tonnes(q.ore)+' sur '+tonnes(capacity(q))
 const prize=approach(game,q)
 $('board').disabled=!prize||q.silent||q.wounds>2
 $('board').textContent=prize?'Aborder '+prize.name:'Aucune prise à portée'
 $('teamStatus').textContent='Équipage · '+(q.xp||0)+' XP · '+(q.wounds||0)+' blessés'
 $('ping').textContent=q.radar?'Radar actif':'Radar passif'
 $('emcon').textContent=q.silent?'Rompre le silence':'Silence'
 $('reserves').textContent='Métal disponible · '+tonnes(y.metal)
 $('news').textContent=y.news
 $('supply').disabled=!task(game,q,'supply')
 $('repair').disabled=!q.hp
 $('resupply').textContent=game.ships[2].hp?'Réserve '+game.ships[2].name+' · '+tonnes(game.ships[2].cargo):'Ravitailleur détruit'
 for(const i of [4,5]){
  $('mine'+i).textContent='Fer 0'+(i-3)+' · '+tonnes(y.stock[i-4])
  $('mine'+i).disabled=!task(game,q,'mine',i)
 }
 for(const kind of Object.keys(plans)){
  $(kind).disabled=!!buildOrder||y.metal<plans[kind].cost||allies(game).length>=shipLimit
 }
 $('construction').textContent=buildOrder?plans[buildOrder.kind].label+' · '+Math.ceil(buildOrder.remaining)+' s':allies(game).length+' / '+shipLimit+' bâtiments'
 $('progress').value=buildOrder?1-buildOrder.remaining/plans[buildOrder.kind].duration:0
}
$('industry').onclick=()=>{if(game.front?.result)return;$('optic').value=100*Math.log(max(1,goal))/Math.log(min(w,h)*.54/game.ships[id].length/base);$('dock').showModal();updateYard()}
$('optic').onchange=()=>{
 const t=Number($('optic').value)/100
 if(spatial&&!tilted)setView(true)
 spatial?.center();site=0;chase=null;follow=t>0;cx=cy=0
 goal=Math.pow(min(w,h)*.54/game.ships[id].length/base,t)
 $('dock').close()
}
for(const action of ['emcon','ping','board','swing1','swing2'])$(action).onclick=()=>{
 const q=game.ships[id]
 if(!q.hp||game.front?.result)return
 if(action==='emcon'){q.silent=!q.silent;q.radar=false}
 else if(action==='ping'){q.radar=!q.radar;q.silent=false}
 else{
  const b=approach(game,q)
  if(action==='board'&&!b)return
  q.silent=false;q.queue=[];q.doctrine='';q.boarding=action==='board'?b.id:null
  q.order=action==='board'?{mode:'boarding',target:b.id,dx:14}:{mode:'swing',body:+action.at(-1)}
  $('dock').close();follow=true;site=0;spatial?.center();goal=2
 }
 invalidate();spatial?.invalidate();updateYard();briefing.save()
}
$('closeDock').onclick=()=>$('dock').close()
for(const btn of document.querySelectorAll('[data-site]'))btn.onclick=()=>{
 $('dock').close();reset();site=Number(btn.dataset.site)
 if(spatial)setView(true)
 goal=min(w,h)/(base*(site===3?6:38))
 $('guide').textContent=bodies(game.time,game.front)[site].name+' · ⊙ pour revenir au système'
}
function command(mode,site){
 const q=game.ships[id],o=task(game,q,mode,site)
 if(!o)return
 order(q,o,chain)
 invalidate();$('dock').close()
 $('guide').textContent=q.name+' · '+labels[mode]+(chain?' en file':'')+(speed?'':' · Lance le temps')
}
$('mine4').onclick=()=>command('mine',4)
$('mine5').onclick=()=>command('mine',5)
$('repair').onclick=()=>command('dock')
$('supply').onclick=()=>command('supply')
for(const kind of Object.keys(plans))$(kind).onclick=()=>{
 if(build(game,kind)){
  invalidate();updateYard()
  $('dock').close();$('guide').textContent=game.yard.news+(speed?'':' · Lance le temps')
 }
}
function select(i,center=false){
 if(spatial)spatial.seat=null
 site=0;chase=null
 if(!game.ships[i].hp)return
 if(multiple){
  if(group.has(i)&&group.size>1)group.delete(i)
  else group.add(i)
 }else group=new Set([i])
 id=group.has(i)?i:[...group][0];fleet.forEach((b,j)=>active(b,group.has(j)));all=group.size===allies(game).length;invalidate();if(goal>500)goal=min(w,h)*.54/game.ships[id].length/base
 if(center||zoom>3){spatial?.center();follow=true}
}
const labels={salvage:'Épave',swing:'Survol',boarding:'Abordage',trade:'Convoi',sector:'Relais',mine:'Extraction',dock:'Retour au quai',supply:'Ravitaillement',go:'Rejoindre',intercept:'Intercepter',orbit:'Orbiter',escort:'Escorter',drift:'Dériver',avoid:'Éviter'}
const tips={go:'Maintiens une destination puis glisse pour fixer la vitesse finale.',intercept:'Touche un contact adverse pour le poursuivre.',orbit:'Touche un astre. Glisse pour régler le rayon orbital.',escort:'Touche un allié ou le quai pour suivre sa course.',avoid:'Touche un astre à contourner.',drift:'Moteurs coupés. La gravité reste active.'}
const modes={}
function choose(key){
 mode=key
 for(const [k,b] of Object.entries(modes))active(b,k===key)
 $('guide').textContent=tips[key]
}
function issue(o){
 if(game.front?.result)return
 if(o.mode==='orbit')o.tilt=Number($('slope').value)*PI/180
 dispatch(game,[...group],o,$('formation').value,chain)
 invalidate()
 $('guide').textContent=labels[o.mode]+' · '+(chain?'En file':'Ordre reçu')+(speed?'':' · Choisis une vitesse pour démarrer')
}
for(const [k,label] of Object.entries(labels))if(tips[k])modes[k]=button('orders',label,()=>{choose(k);if(k==='drift')issue({mode:k})})
button('orders','Trajectoire',()=>{spatial?.center();site=0;chase=null;follow=true;goal=5})
button('orders','Coque',()=>{if(spatial&&!tilted)setView(true);spatial?.center();site=0;chase=null;follow=true;goal=min(w,h)*.54/game.ships[id].length/base})
choose('go')
$('all').onclick=()=>{all=!all;group=new Set(all?allies(game).map(q=>q.id):[id])}
$('chain').onclick=()=>{chain=!chain}
$('cargo').onclick=()=>{if(id===2){game.ships[id].cargo=0;invalidate()}}
function restart(){pilot.exit();leaveView();game=fresh();network(game);id=0;squad();acc=0;setSpeed(0);chain=all=multiple=false;setView(true);group=new Set([0]);active($('tilt'),false);active($('multi'),false);reset();choose('go');invalidate();if(lineMode)deploy()}
const briefing=commandPanel({state:()=>game,send:issue,pause:()=>setSpeed(0),restart,selectFleet:()=>{
 group=new Set(allies(game).map(q=>q.id));all=true
}})
$('restart').onclick=briefing.reset
function reset(){if(spatial)spatial.seat=null;spatial?.home();site=0;chase=null;cx=cy=0;zoom=goal=1;follow=false}
function leaveView(){
 watching=null;live=false;document.body.classList.remove("cinema")
 document.body.classList.remove('observing');$('observer').hidden=true
 reset()
}
function observe(direction){
 const list=allies(game)
 if(!spatial||!list.length)return leaveView()
 const start=list.findIndex(q=>q.id===(watching??id))
 watching=list[(max(0,start)+direction+list.length)%list.length].id
 const q=game.ships[watching]
 document.body.classList.add('observing');$('observer').hidden=false
 setView(true);site=0;chase=null;follow=true
 spatial.compose(shotMode,q.a)
 goal=min(w,h)*(shotMode===2?.23:.61)/q.length/base
 $('watched').textContent=q.name
 $('shot').textContent=['Sillage','Large','Profil'][shotMode]
}
$('watch').onclick=()=>{shotMode=0;observe(0)}
$('previous').onclick=()=>observe(-1)
$('nextShip').onclick=()=>observe(1)
$('shot').onclick=()=>{shotMode=(shotMode+1)%3;observe(0)}
$('resume').onclick=leaveView
$('cinema').onclick=()=>{
 live=!live;document.body.classList.toggle('cinema',live)
 if(live){cutAt=0;if(!speed)setSpeed(5)}
}
$('returnHUD').onclick=()=>{live=false;document.body.classList.remove('cinema')}
addEventListener('keydown',e=>{if(e.key==='Escape'&&watching!=null)leaveView()})
$('wide').onclick=reset
$('focus').onclick=()=>{spatial?.center();site=0;chase=null;follow=!follow}
$('missile').onclick=()=>{
 if(chase!=null){reset();return}
 const m=game.shots.find(m=>!m.rail&&group.has(m.source))||game.shots.find(m=>!m.rail)
 if(!m){$('guide').textContent='Aucun missile en vol · Porte les batteries à moins de 1 300 km.';return}
 spatial?.center();site=0;chase=m.id;follow=false;setSpeed(1);goal=24;$('guide').textContent='Suivi du missile · Glisse pour tourner · ➤ pour revenir'
}
function magnify(k){
 if(tilted&&!site&&!follow&&chase==null&&goal*k>4){spatial.center();follow=true}
 const limit=tilted&&follow?min(w,h)*1.25/game.ships[id].length/base:65000
 goal=max(.42,min(limit,goal*k))
 if(tilted&&follow&&goal<1.6&&!spatial?.piloting){follow=false;spatial.center()}
}
$('plus').onclick=()=>magnify(2)
$('minus').onclick=()=>magnify(.5)
// Extrapolate between the 1 s physics ticks for low-speed tracking shots.
function visual(q){
 if(!speed||speed>5)return q
 return {x:q.x+q.vx*acc,y:q.y+q.vy*acc,z:q.z+q.vz*acc}
}
const height=q=>q.y*cos(view)-(q.z||0)*sin(view)
const chart=q=>({x:w/2+(q.x-cx)*base*zoom,y:h*.51+(height(q)-cy)*base*zoom})
const point=(x,y)=>({x:cx+(x-w/2)/base/zoom,y:(cy+(y-h*.51)/base/zoom)/cos(view),z:0})
let drag=null,pinch=0
const fingers=new Map()
function spacing(){return distance(...fingers.values())}
const map=$('map')
map.oncontextmenu=e=>e.preventDefault()
map.onwheel=e=>{e.preventDefault();magnify(exp(-e.deltaY*.002))}
map.onpointerdown=e=>{
 map.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 if(fingers.size>1){drag=null;pinch=spacing();return}
 drag={x:e.clientX,y:e.clientY,t:e.timeStamp,cx,cy,translate:e.button===2||e.shiftKey}
}
map.onpointermove=e=>{
 if(!fingers.has(e.pointerId))return
 const p={x:e.clientX,y:e.clientY},prev=fingers.get(e.pointerId)
 fingers.set(e.pointerId,p)
 if(fingers.size>1){
  const d=spacing()
  if(pinch&&d>0)magnify(d/pinch)
  if(tilted)spatial.pan((p.x-prev.x)/2,(p.y-prev.y)/2)
  pinch=d;return
 }
 if(!drag)return
 const d=distance(drag,p)
 if(d>7&&!drag.aim&&!drag.pan){
  drag.aim=watching==null&&!drag.translate&&e.timeStamp-drag.t>370&&(!tilted||d<38)
  drag.pan=!drag.aim
 }
 if(drag.pan&&tilted){
  const move=drag.translate?spatial.pan:spatial.rotation
  move(p.x-(drag.last||drag).x,p.y-(drag.last||drag).y);drag.last=p
 }else if(drag.pan){site=0;chase=null;follow=false;cx=drag.cx-(p.x-drag.x)/base/zoom;cy=drag.cy-(p.y-drag.y)/base/zoom}
 if(drag.aim){drag.to=p;$('guide').textContent=mode==='orbit'?round(d/(tilted?scale3D:base*zoom))+' km':min(12,d/14).toFixed(1)+' km/s'}
}
map.onpointercancel=e=>{fingers.delete(e.pointerId);drag=null}
map.onpointerup=e=>{
 if(drag&&distance(drag,{x:e.clientX,y:e.clientY})>7)map.onpointermove(e)
 fingers.delete(e.pointerId)
 const p=drag;drag=null
 if(watching!=null||!p||p.pan||p.translate)return
 const at=tilted?spatial.point(p.x,p.y):point(p.x,p.y),d=p.to?distance(p.to,p):0
 const screen=tilted?spatial.project:chart
 const nearest=arr=>arr.filter(a=>!screen(a).out).sort((a,b)=>distance(screen(a),p)-distance(screen(b),p))[0]
 const q=nearest(game.ships.filter(q=>q.hp>0&&detected(game,q)&&(!tilted||spatial.visible(q))))
 if(game.front&&!p.aim&&mode==='go'){
  const world=bodies(game.time,true)
  for(const [i] of zones.entries()){
   const b=world[first+i],mark=screen(b)
   if(!mark.out&&(!tilted||spatial.visible(b))&&hypot(mark.x-p.x,mark.y+(b.y<0?-28:28)-p.y)<15){
    issue({mode:'sector',target:-(first+i)});return
   }
  }
 }
 const b=nearest(bodies(game.time,game.front).filter(body=>mode==='go'||body.mu||mode==='escort'&&body.name==='Quai 07'))
 if(!b&&mode!=='go'&&mode!=='intercept')return
 if(mode==='orbit'||mode==='avoid'){
  const world=bodies(game.time,game.front),body=world.findIndex(k=>k.name===b.name)
  if(!b.mu)return
  issue({mode,body,radius:max(b.r+max(200,b.r*.5),d/(tilted?scale3D:base*zoom))})
 }else if(mode==='escort'){
  if(distance(screen(b),p)<26&&b.name==='Quai 07')issue({mode,target:-3,dx:-50,dy:80})
  else if(q&&!q.team&&q.id!==id)issue({mode,target:q.id,dx:-120,dy:65})
 }else if(q&&!p.aim&&distance(screen(q),p)<25){
  if(q.team)issue({mode:'intercept',target:q.id})
  else select(q.id)
 }else if(mode==='go'){
  if(!at){$('guide').textContent='Incline la caméra vers le plan orbital.';return}
  if(bodies(game.time,game.front).some(body=>body.mu&&distance(at,body)<body.r)){$('guide').textContent='Destination dans un astre · Choisis une orbite';return}
  const end=d&&tilted?spatial.point(p.to.x,p.to.y):null
  const dx=end?end.x-at.x:d?p.to.x-p.x:0,dy=end?end.y-at.y:d?p.to.y-p.y:0
  const k=min(12,d/14)/(hypot(dx,dy)||1)
  issue({mode,...at,vx:dx*k,vy:dy*k})
 }
}
function resize(){
 w=innerWidth;h=innerHeight;base=min(w/10500,h/(campaign&&w>h?13200:10900))
 const ratio=min(devicePixelRatio,lineMode?1.25:2)
 map.width=w*ratio;map.height=h*ratio;c.scale(ratio,ratio)
 $('sky').width=w;$('sky').height=h;cosmos($('sky'),false)
}
addEventListener('resize',resize);resize()
const T=window.THREE,scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,10000)
let renderer
try{renderer=new T.WebGLRenderer({canvas:$('models'),alpha:true,antialias:true});renderer.setPixelRatio(min(devicePixelRatio,lineMode?1.15:1.6))}catch{}
camera.position.z=4000
const sun=new T.DirectionalLight(0xffeed9,3)
sun.position.set(-4,6,3);scene.add(sun,new T.HemisphereLight(0xbdeeff,0x714338,1.4))
const meshes=new Map()
if(campaign&&renderer)connect(journey(meshes,model,setSpeed))
hangar(()=>[game,game.ships[id]],meshes,model,()=>setSpeed(0),()=>{
 $('fleet').dataset.ids='';squad();invalidate();spatial?.invalidate();briefing.save()
})
async function model(kind){
 if(meshes.has(kind)||!renderer)return
 meshes.set(kind,null)
 await prepareCapital(kind,'high')
 const {points,faces}=ship([81,218,234],false,true,kind)
 const g=new T.BufferGeometry(),buf=new T.InterleavedBuffer(points,10),colors=[],color=new T.Color()
 for(let i=0;i<points.length;i+=10){
  color.setRGB(Math.abs(points[i+6]),points[i+7],points[i+8],T.SRGBColorSpace).multiplyScalar(points[i+9]?4:1)
  colors.push(color.r,color.g,color.b)
 }
 g.setAttribute('position',new T.InterleavedBufferAttribute(buf,3,0))
 g.setAttribute('normal',new T.InterleavedBufferAttribute(buf,3,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(new T.BufferAttribute(faces,1))
 g.computeBoundingBox();const length=g.boundingBox.max.x-g.boundingBox.min.x
 g.center()
 const m=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.5,side:T.DoubleSide}))
 m.userData.length=length;scene.add(m);meshes.set(kind,m)
}
$('copy22').onclick=()=>download('Nacre',exportState(game))
$('pilotSeat').onclick=()=>{
 $('dock').close();setView(true);site=0;chase=null;follow=true
 spatial?.center();goal=min(w,h)*.54/game.ships[id].length/base
 if(spatial){spatial.seat=id;$('guide').textContent='Caméra de bord · touche la vue pour sortir'}
}
map.addEventListener('pointerdown',e=>{
 if(spatial?.seat!=null){spatial.seat=null;spatial.invalidate();e.stopImmediatePropagation();$('guide').textContent='Caméra libre'}
},true)
function deploy(){
 follow=true;goal=w<h?4:5;setSpeed(5)
 $('guide').textContent='216 coques · Sélectionne une aile A–L ou touche un vaisseau.'
}
const pilot=bridge(()=>{
 const q=game.ships[id]
 if(!spatial||!q.hp||q.boarding!=null||game.front?.result)return null
 q.silent=false
 setView(true);site=0;chase=null;follow=true
 spatial.center();spatial.seat=null;spatial.piloting=true
 goal=min(w,h)*.54/q.length/base
 setSpeed(1);invalidate()
 return id
},()=>{
 spatial.piloting=false;spatial.invalidate();goal=game.line?7:4;invalidate()
})
if(renderer){
 spatial=space(renderer,bodies(0),meshes,model)
 setView(true)
 const study=Number(new URLSearchParams(location.search).get('sel'))
 if(lineMode)deploy()
 else if(testFleet){
  select(game.ships.find(q=>q.temple===Number(demo)).id,true);goal=min(w,h)*.54/game.ships[id].length/base
 }else if(!campaign&&[1,2,3].includes(study)){
  select(study-1,true);goal=min(w,h)*.54/game.ships[id].length/base
 }
}else $('tilt').hidden=true
function globe(i){
 const g=document.createElement('canvas');g.width=g.height=600
 const ctx=g.getContext('2d'),im=ctx.createImageData(600,600)
 for(let y=0;y<600;y++)for(let x=0;x<600;x++){
  const u=(x-300)/300,v=(y-300)/300,z=Math.sqrt(1-u*u-v*v)
  if(!z)continue
  const k=(y*600+x)*4,light=max(0,z*.29-.57*u-.72*v)
  const f=sin(u*7+v*13)+.6*cos(z*29-u*11)+.2*sin(46*v-17*u)
  const n=sin(36*v+2*f)+.4*sin(65*v+3*f)+.2*sin(211*v+f*7)
  const rgb=i?[147+32*f,126+37*f,102+37*f]:[45+15*n,124+27*n,165+24*n]
  for(let j=0;j<3;j++)im.data[k+j]=10+j*5+rgb[j]*(.05+light)+[95,170,200][j]*(1-z)**4*light
  im.data[k+3]=255
 }
 ctx.putImageData(im,0,0);return g
}
const planets=[globe(0),globe(1)]
function orbitRing(p,r,tilt,color){
 c.beginPath();c.ellipse(p.x,p.y,r,absRadius(r*cos(view+tilt)),0,0,2*PI)
 c.strokeStyle=color;c.stroke()
}
const absRadius=v=>max(.01,Math.abs(v))
function ring(p,r,color,fill=false){
 c.beginPath();c.arc(p.x,p.y,r,0,2*PI)
 if(fill){c.fillStyle=color;c.fill()}else{c.strokeStyle=color;c.stroke()}
}
function line(a,b,color){
 c.strokeStyle=color;c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()
}
function text(p,str,color=ink){c.fillStyle=color;c.fillText(str,p.x,p.y)}
let lastUI=0
function frame(now){
 const dt=min(.12,(now-last)/1000);last=now
 const stick=pilot.read()
 if(stick){
  const ship=game.ships[stick.id]
  ship.a+=stick.yaw*ship.turn*dt
  ship.pitch=max(-1.5,min(1.5,ship.pitch+stick.pitch*ship.turn*dt))
 }
 acc+=dt*speed
 while(acc>=1){
  const stage=game.front?.stage
  if(campaign&&game.yard.build){
   const {siege,loss}=damage35(game)
   game.yard.build.remaining+=Math.min(.88,(siege?.42:0)+Math.floor(loss)*.15)
  }
  step(game,1,true,pilot.read(true));if(campaign)simulate(game);acc--
  if(game.front?.result||stage===0&&game.front.stage===1){acc=0;setSpeed(0);break}
 }
 if(spatial?.piloting&&(!game.ships[id].hp||!speed))pilot.exit()
 squad()
 const q=game.ships[id]
 if(!game.line&&!spatial?.piloting&&!pending&&(lastForecast<0||game.time-lastForecast>=24)&&q.hp>0){
  pending=true;lastForecast=game.time;worker.postMessage({game,id,serial})
 }
 zoom+=(goal-zoom)*(1-exp(-dt*9))
 view=0
 if(chase!=null){
  const shot=game.shots.find(m=>m.id===chase)
  if(shot){cx=visual(shot).x;cy=height(visual(shot))}
  else{site=0;chase=null;follow=true;goal=6}
 }
 if(site&&!tilted){const b=bodies(game.time,game.front)[site];cx=b.x;cy=b.y}
 if(follow){cx=visual(q).x;cy=height(visual(q))}
 let scale=zoom*base
 if(renderer&&(camera.right!==w/2||camera.top!==h/2)){
  renderer.setSize(w,h,false);Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()
 }
 if(tilted){
  $('models').hidden=false
  if(live&&now>=cutAt){
   watching=director(game,watching)??watching
   shotMode=cutAt?(shotMode+1)%3:1
   observe(0);cutAt=now+6500
  }
  if(watching!=null&&!game.ships[watching]?.hp)observe(0)
  if(watching!=null&&shotMode===1)spatial.track(game.ships[watching].a,dt)
  scale=scale3D=spatial.draw({w,h,dt,base,game,sub:acc,world:bodies(game.time,game.front),id:watching??id,follow,chase,site,goal,path:watching==null?path:emptyPath,visual,group,c,still:!speed&&!drag})
  if(drag?.to)line(drag,drag.to,gold)
 }else{
 const screen=chart
 c.clearRect(0,0,w,h);c.fillStyle='#06132499';c.fillRect(0,0,w,h)
 mist(c,game,screen,()=>scale,w,h,{tactical:true,low:w<600,flashes:game.events,pilots:game.ships.filter(b=>detected(game,b))})
 c.font='11px monospace'
 const zero=screen({x:0,y:0})
 for(const [i,b] of bodies(game.time,game.front).entries()){
  if(i>=first)continue
  const p=screen(b),r=b.r*scale
  if(i<4&&b.R&&b.R*scale<2e5)orbitRing(zero,b.R*scale,b.tilt,'#c9edff45')
  if(i>=4){if(scale<.09)continue;ring(p,max(4,b.r*scale),game.yard.stock[i-4]?gold:ink,true)}
  else if(!b.mu){c.fillStyle=gold;c.fillRect(p.x-4,p.y-4,8,8)}
  else if(r<1e5&&p.x+r>0&&p.x-r<w&&p.y+r>0&&p.y-r<h){
   halo(c,p.x,p.y,r*1.52,'#67d6ff',.45)
   c.drawImage(planets[i?1:0],p.x-r,p.y-r,2*r,2*r)
   ring(p,r,'#aedcff82')
   ring(p,r*1.26,'#d7eaff21')
  }
  text({x:p.x+9,y:p.y-9},b.name.toUpperCase(),gold)
 }
 if(q.order.mode==='go'){
  const p=screen(q.order);ring(p,7,gold);line({x:p.x-12,y:p.y},{x:p.x+12,y:p.y},gold)
 }
 if(q.order.mode==='orbit')orbitRing(screen(bodies(game.time,game.front)[q.order.body]),q.order.radius*scale,q.order.tilt||0,gold)
 let brake=false
 c.lineWidth=1.8;c.setLineDash([5,4])
 for(let i=1;i<path.length;i++){
  const p=screen(path[i]),slow=path[i].phase==='Freinage'
  line(screen(path[i-1]),p,slow?gold:teal)
  if(slow&&!brake){brake=true;text(p,'  FREIN +'+path[i].t+' s',gold)}
 }
 c.lineWidth=1;c.setLineDash([])
 for(const m of meshes.values())if(m)m.visible=false
 for(const b of game.ships){
  const p=screen(visual(b)),size=b.length*scale,clr=colors[b.team]
  if(b.departed||!detected(game,b))continue
  if(!b.hp){text(p,'×',red);continue}
  if(tilted&&Math.abs(b.z)>20){
   const foot=screen({...b,z:0});line(p,foot,'#8bd2fd77');ring(foot,3,ink)
  }
  if(p.x< -size-50||p.y< -size-50||p.x>w+size+50||p.y>h+size+50)continue
  if(b.id===id&&size>15)model(b.hull||b.kind)
  const heading=Math.atan2(sin(b.a)*cos(b.pitch)*cos(view)-sin(b.pitch)*sin(view),cos(b.a)*cos(b.pitch))
  const m=b.id===id&&size>15&&meshes.get(b.hull||b.kind)
  if(m){
   m.visible=true;m.position.set(p.x-w/2,h/2-p.y,0);m.rotation.set(.45+.12*sin(now*.00048),0,-heading,'ZXY')
   m.scale.setScalar(size/m.userData.length)
  }
  c.save();c.translate(p.x,p.y);c.rotate(heading)
  const L=max(10,size/2)
  if(b.leak>0){
   for(let j=0;j<7;j++){
    const u=((game.time+j*2)%14)/14
    halo(c,L*(.18+.07*sin(j)),L*(.18+u*.44),max(3,L*u*.18),'#d0e9fa',.7*(1-u))
   }
  }
  if(b.reactor<100)halo(c,-L*.84,0,max(9,L*.39),'#ff6536',.65+.24*sin(game.time))
  if(b.thrust>.01){
   const tail=L*(1+1.6*b.thrust*(.3+.7*b.reactor/100))
   const jet=c.createLinearGradient(-L,0,-tail,0)
   jet.addColorStop(0,'#e5ffff');jet.addColorStop(.33,'#58bdff');jet.addColorStop(1,'#43aaff00')
   c.fillStyle=jet;c.beginPath();c.moveTo(-L*.92,-L*.11);c.lineTo(-tail,0);c.lineTo(-L*.92,L*.11);c.fill()
  }
  if(!m){
   c.fillStyle=clr;c.beginPath();c.moveTo(L,0);c.lineTo(-L*.72,L*.58);c.lineTo(-L*.35,0);c.lineTo(-L*.72,-L*.58);c.fill()
  }
  c.restore()
  if(group.has(b.id))ring(p,L+5,clr)
  if(w>650||zoom>1.8||b.id===id)text({x:p.x+12,y:p.y+L+11},b.name,clr)
 }
 for(const m of game.shots){
  const p=screen(visual(m)),v=hypot(m.vx,m.vy,m.vz)||1
  const trail={x:p.x-m.vx/v*(m.rail?24:11),y:p.y-(m.vy*cos(view)-m.vz*sin(view))/v*(m.rail?24:11)}
  const color=m.rail?'#fff5b4':m.team?red:teal
  line(p,trail,color);ring(p,m.rail?1.6:2.7,color,true)
  if(chase===m.id){
   ring(p,13,color);text({x:p.x+20,y:p.y-20},'Δv '+m.fuel.toFixed(1)+' km/s',color)
   line(p,screen(visual(game.ships[m.target])),'#ffc36b55')
  }
 }
 for(const e of game.wrecks||[])text(screen(e),'◇ '+e.name,gold)
 for(const d of game.debris){
  const p=screen(visual(d))
  if(p.x<0||p.y<0||p.x>w||p.y>h)continue
  if(d.vent)halo(c,p.x,p.y,13,'#cde9ff',.26)
  else{
   const size=min(14,1.4+scale*.06)
   c.save();c.translate(p.x,p.y);c.rotate(d.life*.35+d.vx)
   c.fillStyle=d.life>88?'#f8aa68':'#9bacbe'
   c.beginPath();c.moveTo(-size,0);c.lineTo(size,-size*.7);c.lineTo(.5*size,size*.6);c.fill();c.restore()
  }
 }
 for(const e of game.events){
  const p=screen(e),age=(game.time-e.time)/14
  if(e.end){
   if(age<.4)line(p,screen(e.end),'#96fff3')
   text(screen(e.end),' PDC',teal);continue
  }
  text({x:p.x,y:p.y-20-age*35},e.type,gold)
  halo(c,p.x,p.y,25+age*40,'#ffb34e',1-age)
  for(let i=0;i<12;i++)ring({x:p.x+sin(7*i)*age*54,y:p.y+cos(7*i)*age*54},1.6,gold,true)
 }
 if(drag?.to)line(drag,drag.to,gold)
 if(renderer&&(zoom>100||!$('models').hidden)){
  $('models').hidden=zoom<=100
  if(camera.right!==w/2||camera.top!==h/2){
   renderer.setSize(w,h,false);Object.assign(camera,{left:-w/2,right:w/2,top:h/2,bottom:-h/2});camera.updateProjectionMatrix()
  }
  renderer.render(scene,camera)
 }
 }
 if(game.front&&!tilted)flags(c,game,bodies(game.time,game.front),chart)
 if(now-lastUI>100){
  lastUI=now;updateYard();briefing.frame()
  $('take').disabled=!q.hp||!spatial
  if(spatial?.piloting)$('flightInfo').textContent=q.name+' · '+round(100*q.hp/q.maxHp)+' % · '+hypot(q.vx,q.vy,q.vz).toFixed(2)+' km/s · '+q.ammo+' M'
  if(game.line){
   const blue=allies(game).length,red=game.ships.filter(b=>b.hp&&b.team).length
   $('industry').hidden=true
   $('line30').textContent=blue+' / '+red
   if(!blue||!red){pilot.exit();setSpeed(0);$('guide').textContent=blue?'Victoire · ↺ Rejouer':'Flotte perdue · ↺ Rejouer'}
  }
  if(watching!=null&&$('report').open)leaveView()
  document.body.classList.toggle('inspection',site>0)
  $('formation').hidden=group.size<2
  $('slope').hidden=mode!=='orbit'
  active($('missile'),chase!=null)
  $('missile').classList.toggle('live',game.shots.some(m=>!m.rail))
  active($('all'),all);active($('chain'),chain);active($('focus'),follow)
  $('cargo').hidden=id!==2||!q.cargo
  fleet.forEach((b,i)=>active(b,group.has(i)))
  const levels=[q.hp/q.maxHp,q.fuel/(tank(q)),q.heat]
  Array.from($('health').children).forEach((el,i)=>el.style.setProperty('--fill',min(100,round(levels[i]*100))+'%'))
  $('stats').textContent=[q.phase+(q.phase===(labels[q.order.mode]||q.phase)?'':' · '+(labels[q.order.mode]||q.phase))+(q.queue.length?' +'+q.queue.length:''),hypot(q.vx,q.vy,q.vz).toFixed(2)+' km/s   '+round(q.thrust*100)+' % gaz',
   'Coque '+round(q.hp/q.maxHp*100)+'%  Ergols '+round(q.fuel/tank(q)*100)+'%',
   'Z '+round(q.z)+' km · Réact. '+q.reactor+'%',
   (q.damage||'Intact')+' · '+(q.kind==='tanker'?'Transport':q.ammo+' missiles'),
   q.radar?'Radar actif':q.silent?'Émissions réduites':'',
   ion(q)>.05?'Ions · capteurs −'+round(48*ion(q))+' %':'',
   q.ore?'Minerai '+tonnes(q.ore):'',
   'Voile '+round(q.charge??0)+' / '+veil(q).capacity,
   q.dome!=null?'Égide '+round(q.dome):'',
   'Temp. '+round(q.heat*100)+'%  '+round(mass(q)/1000)+' kt',
   'T+'+game.time+' s · '+(scale>100?round(100000/scale)+' m':round(100/scale)+' km')+' / 100 px',
   q.eta!=null?(q.phase==='Extraction'?'Chargement · ':'Arrivée ≈ ')+round(q.eta)+' s':''].filter(Boolean).join('\n')
 }
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

$('port35').onclick=async()=>{
 const {visit}=await import('../visit35.js')
 const kinds=Object.keys(plans)
 let launched=null
 visit({
  rts:true,names:kinds.map(k=>plans[k].label),labels:kinds.map(k=>plans[k].cost+' t'),
  start:Math.max(0,kinds.indexOf(game.yard.build?.kind)),
  snapshot(i){
   const y=game.yard,b=y.build
   if(b)launched={kind:kinds.indexOf(b.kind),serial:y.serial}
   const ready=launched&&y.serial>launched.serial
   return {kind:b||ready?3+launched.kind:i+3,metal:Math.floor(y.metal),speed,
    empty:!b&&!ready,ready,closed:!!game.front?.result,
    f:b?Math.max(0,1-b.remaining/plans[b.kind].duration):ready?1:0,
    seconds:b?Math.ceil(b.remaining):0,...(campaign?damage35(game):{})}
  },
  build(i){
   if(game.front?.result||!build(game,kinds[i]))return false
   invalidate();briefing.save();updateYard();return true
  },
  fix(){if(campaign&&fix35(game)){briefing.save();return true}},
  speed:setSpeed,
  transfer:campaign?()=>{$('mission').click();$('atlas').click()}:null,
  close(){updateYard();briefing.save()}
 })
}
