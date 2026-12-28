import {consistent,watch as household} from './veillees.mjs'
import {breakLine,floe,returnDiver} from './banquise.js?v=15'
import {castaways} from './secours.js'
import {forecastStorm,prepareStorm,validStorm,stormTick} from './tempests.js'
import {evolveCity,checkUrban,community} from './quarters.js'
import {lineStress} from './stabilite.js'
import {organize,validSociety,societyTick,powerBonus} from './society.js'
import {cells,prepare,validWorld,archipelagoTick,edgeBit,climate} from './archipelago.js'
import {init,check,infrastructure,oceanTick} from './horizon.js'
export const zones=[
 ['Cimetière des cargos','Métal dans les épaves',1,1],
 ['Parc des éoliennes','Bois et pièces de maintenance',0,-1],
 ['Îles noyées','Poissons et survivants',2,1],
 ['Banquise','Le froid augmente les maladies',2,0],
 ['Œil du grain','Vagues scélérates et amarres fragiles',0,-1],
 ['Tours englouties','Plans de recherche dans les ruines',1,0]
]
export const plans={
 power:['Éolienne',3,2,'Produit jusqu’à 6 unités de courant selon la houle.'],
 water:['Dessalement',3,1,'Produit 6 eaux pour 2 unités de courant.'],
 farm:['Serre',3,2,'Transforme 1 eau et 2 unités de courant en 3 vivres.'],
 fuel:['Raffinerie',4,2,'Transforme 1 bois et 2 unités de courant en 4 carburants.'],
 tower:['Résidence',5,3,'Vingt-quatre places sur trois étages.'],
 breakwater:['Digue',2,1,'Protège les pontons proches pendant la tempête.'],
 harbour:['Port militaire',4,3,'Permet la construction et le départ des escorteurs.'],
 salvage:['Station de plongée',3,2,'Permet de construire un bathyscaphe pour explorer les épaves.'],
 foundry:['Fonderie',3,2,'Avec une éolienne, convertit 2 bois en 1 métal par relève.'],
 boiler:['Chaufferie',3,2,'Diffuse la chaleur le long des canalisations. Consomme 1 carburant par relève froide.'],
 battery:['Batterie côtière',4,3,'Ajoute un tir par relève en bataille. Surélevée, double ses dégâts.'],
 beacon:['Phare',0,0,'Le cœur de la cité. Produit un point de savoir par relève.'],
 dock:['Quai',3,2,'Une navette de collecte autonome supplémentaire.'],
 home:['Maisons',3,1,'Douze places pour les naufragés.'],
 store:['Entrepôt',2,1,'Capacité de charge augmentée de 14.'],
 crane:['Grue',4,3,'Les navettes rapportent une unité de plus.'],
 kitchen:['Cantine',4,1,'Économise une ration par relève.'],
 clinic:['Dispensaire',3,3,'Soigne deux malades par relève avec un soignant.'],
 lab:['Laboratoire',4,3,'Double le savoir produit et emploie les chercheurs.'],
 engine:['Propulseur',5,4,'Permet de changer de couloir, de ralentir ou d’accélérer.']
}
export const techs={
 rope:['Câbles tressés',4,'Résistance des amarres +2.'],
 sonar:['Sonar',5,'Une prise de plus par navette.'],
 turbine:['Turbines',6,'Débloque le propulseur et les remorqueurs.'],
 shield:['Double coque',8,'Chaque ponton porte quatre tonnes de plus.'],
 radio:['Radio',6,'Repère deux survivants de plus par sauvetage.']
}
export const tasks=['Bois','Métal','Vivres','Sauvetage','Exploration','À quai']
export const jobs=['Marins','Charpentiers','Soignants','Chercheurs']
export const policies=['Entraide','Rationnement','Cadence élevée']
export const kg=[1,2,1]
export const offsets=[[1,0],[0,1],[-1,0],[0,-1]]
const cap=(x,a,b)=>Math.max(a,Math.min(x,b))
const pontoon=(id,x,z,type,stock=[0,0,0])=>({id,x,z,type,stock,damage:0,reinforced:false,task:2})
const bridge=(a,b)=>({a,b,broken:false,stress:0})
export function create(mode='survival'){
 const sandbox=mode==='sandbox'
 return upgrade({version:1,mode,turn:0,seq:4,people:36,sick:0,morale:78,knowledge:0,jobs:[2,1,1,0],policy:0,
  miles:0,lane:1,steer:0,speed:1,tech:sandbox?Object.keys(techs):[],rescued:0,
  logs:['Bienvenue à bord. Les marins pêchent à chaque relève.'],event:null,end:'',
  docks:[pontoon(1,0,0,'beacon',[3,1,3]),pontoon(2,-1,0,'dock',[4,2,1]),pontoon(3,1,0,'home',[2,1,5])],
  links:[bridge(1,2),bridge(1,3)]},Math.floor(Math.random()*2147483647))
}
export const pier=(g,id)=>g.docks.find(p=>p.id===id)
export const at=(g,x,z)=>g.docks.find(p=>p.x===x&&p.z===z)
export const zone=g=>sector(g).region
export const progress=g=>(g.miles%12)/12
export const free=g=>g.mode==='sandbox'
export const load=p=>p.stock.reduce((s,n,i)=>s+n*kg[i],0)
export const capacity=(g,p)=>15+3*(p.level||0)+(p.type==='store'?14:0)+(p.reinforced?6:0)+(g.tech.includes('shield')?4:0)-p.damage
export function connected(g){
 const seen=new Set([1])
 for(const id of seen)for(const e of g.links)if(!e.broken&&(e.a===id||e.b===id))seen.add(e.a===id?e.b:e.a)
 return g.docks.filter(p=>seen.has(p.id))
}
export const total=(g,k)=>connected(g).reduce((sum,p)=>sum+p.stock[k],0)
export const has=(g,type)=>connected(g).some(p=>p.type===type)
export const homes=g=>berths(g).length
export const sailors=g=>Math.max(0,Math.floor((g.people-g.sick)/6))
export const fleet=g=>connected(g).filter(p=>p.type==='dock'&&p.task!==5).slice(0,g.jobs[0])
export const need=g=>Math.max(1,Math.ceil(g.people/18)-Number(has(g,'kitchen'))-Number(g.policy===1))
export function weather(g){
 const front=climate(g)
 const tidal=Math.sin((g.turn+g.sea.id)*Math.PI/6)
 const approaching=g.storm&&forecastStorm(g)
 if(approaching?.delay===0){
  front.wind=approaching.angle
  front.rain=approaching.height?.96:.14
 }
 const hurricane=(sector(g).cyclone||front.front===2&&g.sea.id>=72&&g.sea.id<108)&&g.miles%12>=4&&g.miles%12<9
 const surge=hurricane||g.turn%11===9||zone(g)===4&&g.turn%3===1
 const swell=hurricane?6:Math.min(6,[1,2,1,3,2,4,1,2,3,5,2][g.turn%11]+Number(zone(g)===4))
 return {...front,tidal,hurricane,surge,swell,fog:front.front===3||zone(g)===3||g.turn%7===4,night:g.turn%6>=4}
}
export function stress(g,e){
 return lineStress(g,e,weather(g))
}
export const strength=(g,e)=>8+(e.welded?5:0)+Number(g.tech.includes('rope'))*2+(pier(g,e.a).reinforced?1:0)+(pier(g,e.b).reinforced?1:0)
export const span=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function anchors(g,x,z){
 if(![x,z].every(n=>Number.isFinite(n)&&Math.abs(n)<=6)||g.docks.length>=81)return []
 const pos={x,z},list=connected(g).filter(p=>!p.flood)
 if(g.docks.some(p=>span(pos,p)<.9999))return []
 const near=list.filter(p=>span(pos,p)<=2.45).sort((a,b)=>span(a,pos)-span(b,pos))
 // Long bridges go to the nearest clear berth. Short side connections close loops.
 return near.filter((p,i)=>{
  if(i&&span(p,pos)>1.18)return false
  const dx=p.x-x,dz=p.z-z
  return !g.docks.some(q=>{
   if(q===p)return false
   const t=cap(((q.x-x)*dx+(q.z-z)*dz)/(dx*dx+dz*dz),0,1)
   return Math.hypot(q.x-x-t*dx,q.z-z-t*dz)<.5
  })
 })
}
function join(g,p,neighbours){
 for(const q of neighbours)g.links.push(bridge(p.id,q.id))
}
export function sites(g){
 if(g.docks.length>=81)return []
 const cells=new Map()
 for(const p of connected(g))for(const [dx,dz] of offsets){
  const x=p.x+dx,z=p.z+dz
  if(Math.abs(x)<=(g.openWater?6:3)&&Math.abs(z)<=(g.openWater?6:3)&&!g.docks.some(q=>span(q,{x,z})<.9999)&&!p.flood)cells.set(x+','+z,{x,z})
 }
 return [...cells.values()]
}
export function pay(g,wood,metal){
 if(free(g))return true
 if(total(g,0)<wood||total(g,1)<metal)return false
 take(g,0,wood);take(g,1,metal);return true
}
export function distribute(g){
 if(g.end||g.meal===g.turn||g.morale>=100||total(g,2)<2||!landing(g))return false
 take(g,2,2)
 g.meal=g.turn
 g.morale=Math.min(100,g.morale+6)
 return true
}
// Require an unobstructed approach, including a margin for the tug's beam.
export function landing(g){
 const boats=fleet(g),list=connected(g).filter(p=>p.type==='dock'&&!p.fire&&!p.flood&&!p.away&&p.damage<8)
 list.sort((a,b)=>Number(boats.includes(b))-Number(boats.includes(a)))
 for(const p of list)for(const [dx,dz] of [[0,1],[-1,0],[1,0],[0,-1]]){
  if(g.docks.some(q=>q!==p&&!q.away&&(q.x-p.x)*dx+(q.z-p.z)*dz>.45&&Math.abs((q.x-p.x)*dz-(q.z-p.z)*dx)<.91))continue
  return {p,dx,dz,sailing:boats.includes(p),protest:g.morale<40,meal:g.meal===g.turn}
 }
 return null
}
export function take(g,k,n){
 const list=connected(g).sort((a,b)=>b.stock[k]-a.stock[k])
 for(const p of list){const qty=Math.min(p.stock[k],n);p.stock[k]-=qty;n-=qty}
 return n
}
export function deliver(g,k,n){
 const list=connected(g)
 let stored=0
 for(let j=0;j<n;j++){
  const p=list.sort((a,b)=>capacity(g,b)-load(b)-(capacity(g,a)-load(a)))[0]
  if(capacity(g,p)-load(p)<kg[k])break
  p.stock[k]++;stored++
 }
 return stored
}
export function build(g,type,x,z,shape=0,open=g.openWater){
 const neighbours=anchors(g,x,z)
 if(g.end||!Object.hasOwn(plans,type)||type==='beacon'||![0,1,2].includes(shape)||!neighbours.length||(!open&&!sites(g).some(p=>p.x===x&&p.z===z)))return false
 if(type==='engine'&&!g.tech.includes('turbine'))return false
 const [,wood,metal]=plans[type]
 if(!pay(g,wood,metal))return false
 const p=pontoon(g.seq++,x,z,type)
 p.shape=shape
 join(g,p,neighbours)
 g.docks.push(p)
 return p
}
export function demolish(g,p){
 if(g.links.some(e=>e.welded&&!e.broken&&(e.a===p?.id||e.b===p?.id)))return false
 if(g.sea.mission||!p||p.away||p.id===1||!g.docks.includes(p))return false
 const docks=g.docks.filter(d=>d!==p),links=g.links.filter(e=>e.a!==p.id&&e.b!==p.id)
 const keep=connected({...g,docks,links:links.map(e=>({...e,broken:false}))})
 if(keep.length!==docks.length||!free(g)&&!keep.some(d=>d.type==='dock'))return false
 g.docks=docks;g.links=links
 if(!free(g))for(let k=0;k<3;k++)deliver(g,k,p.stock[k]+(k===2?0:Math.floor(plans[p.type][k+1]/2)))
 if(!has(g,'engine')){g.steer=0;g.speed=1}
 return true
}
export function transfer(g,p,q,k){
 if(p===q||!p.stock[k]||!connected(g).includes(p)||!connected(g).includes(q)||load(q)+kg[k]>capacity(g,q))return false
 p.stock[k]--;q.stock[k]++;return true
}
export function study(g,key){
 if(!Object.hasOwn(techs,key)||g.tech.includes(key)||g.knowledge<techs[key][1])return false
 g.tech.push(key);g.knowledge-=techs[key][1];return true
}
export function reinforce(g,p){
 if(p.reinforced||!pay(g,2,1))return false
 p.reinforced=true;return true
}
export function repair(g,p){
 if(p.away||p.flood)return false
 const broken=g.links.filter(e=>!pier(g,e.a).away&&!pier(g,e.b).away&&!pier(g,e.a).flood&&!pier(g,e.b).flood&&e.broken&&(e.a===p.id||e.b===p.id))
 if(!broken.length&&!p.damage)return false
 if(!pay(g,1,0)&&g.jobs[1]<1)return false
 p.damage=0
 for(const e of broken){e.broken=false;e.stress=0}
 return true
}
export const obstacle=g=>(Math.floor(g.miles/12)*5+1)%3
export function course(g){
 const engine=canSteer(g)
 const step=g.world?.anchored||g.world?.skirmish?0:engine?cap(g.speed,1,3):2
 const region=zone(g),tide=weather(g).tidal
 const current=Math.abs(tide)>.95?Math.sign(tide):zones[region][3]
 const lane=!step?g.lane:cap(g.lane+(engine&&g.steer?g.steer:(g.miles%12===0||Math.abs(tide)>.95?current:0)),0,2)
 const hit=step&&g.miles%12<8&&impact(g,lane,step)?.id||0
 return {step,lane,hit}
}
function record(g,text){g.logs=[text,...g.logs].slice(0,8)}
export function rescue(g,n){
 const saved=Math.min(n,Math.max(0,homes(g)-g.people))
 g.people+=saved;census(g);init(g);g.rescued+=saved;g.morale=Math.min(100,g.morale+saved)
 return saved
}
export const events=[
 ['Une chaloupe en détresse','Des familles demandent refuge.','Accueillir jusqu’à 6 personnes','Partager 2 vivres · moral +6'],
 ['Le pont des ouvriers','Les charpentiers réclament une pause.','Repos · moral +8','Heures supplémentaires · +4 bois, moral −5'],
 ['Une station abandonnée','Le laboratoire est encore alimenté.','Copier les plans · +4 savoir','Démonter · +3 métal']
]
export function decide(g,choice){
 if(g.event===null||![0,1].includes(choice))return false
 const id=g.event
 let result=events[id][choice+2]
 if(id===0){
  if(choice===0)result=rescue(g,6)+' personnes accueillies.'
  else{if(total(g,2)<2&&!free(g))return false;take(g,2,2);g.morale+=6}
 }else if(id===1){
  if(choice===0)g.morale+=8
  else{g.morale-=5;deliver(g,0,4)}
 }else if(choice===0)g.knowledge+=4
 else deliver(g,1,3)
 g.morale=cap(g.morale,0,100);g.event=null;record(g,result);return true
}
export function advance(g){
 if(g.end||g.event!==null)return false
 const region=zone(g),w=weather(g),path=course(g),notes=[]
 for(const p of fleet(g)){
  const k=p.task
  if(k<3){
   const n=[3,2,4][k]+Number(has(g,'crane'))+Number(g.tech.includes('sonar'))+Number(g.policy===2)+Number(zones[region][2]===k)
   const got=deliver(g,k,n)
   notes.push('+'+got+' '+tasks[k].toLowerCase()+(got<n?' (cale pleine)':''))
  }else if(k===3)notes.push(rescue(g,2+Number(g.tech.includes('radio'))*2+Number(region===2)*2)+' rescapés')
  else {const n=region===5?5:2;g.knowledge+=n;notes.push('+'+n+' savoir')}
 }
 g.knowledge+=1+(has(g,'lab')?1+g.jobs[3]:0)
 if(path.hit){
  const p=pier(g,path.hit)
  p.damage=Math.min(10,p.damage+(region===3?7:4))
  if(breakLine(g,p,w,path.step))notes.push('Impact · liaison arrachée')
  notes.push('Collision · '+plans[p.type][0]+' endommagé')
 }
 for(const e of g.links){
  e.stress=stress(g,e)
  if(!e.broken&&e.stress>strength(g,e)){
   e.broken=true;notes.push('Rupture · '+plans[pier(g,e.b).type][0])
  }
 }
 voyageTick(g,w,notes)
 returnDiver(g,w,notes,deliver)
 castaways(g,notes)
 infrastructure(g,w,notes)
 stormTick(g,notes)
 const engaged=!!g.world.skirmish
 oceanTick(g,notes)
 archipelagoTick(g,w,notes,engaged)
 if(!free(g)){
  const missing=take(g,2,need(g))
  quarters(g,missing,notes)
  const crowded=Math.max(0,g.people-homes(g))
  const cases=Number(region===3)+Number(w.surge)+Number(g.policy===2)+missing+Number(crowded>0)
  g.sick=cap(g.sick+cases-(has(g,'clinic')?g.jobs[2]*2:0),0,g.people)
  g.morale=cap(g.morale+(g.policy===0?2:-1)-missing*9-Math.ceil(g.sick/6)-Math.ceil(crowded/3),0,100)
  if(missing)notes.push('Pénurie de vivres')
  if(g.sick===g.people||g.morale===0)g.end=g.morale===0?'L’équipage abandonne la cité.':'Tous les habitants sont malades.'
  while(g.jobs.reduce((a,b)=>a+b)>sailors(g))g.jobs[g.jobs.findLastIndex(n=>n>0)]--
 }
 for(const p of connected(g))p.damage=Math.max(0,p.damage-g.jobs[1])
 if(!g.end)community(g,notes)
 societyTick(g,notes);household(g,notes)
 const arrive=g.miles%12+path.step>=12
 g.miles+=path.step;g.lane=path.lane;g.steer=0;g.turn++
 if(arrive)enter(g,destination(g),notes)
 evolveCity(g)
 if(!g.end&&g.mode==='campaign')chapter(g,notes)
 if(region!==zone(g))notes.unshift(zones[zone(g)][0])
 if(g.turn%5===3&&!g.end&&!free(g))g.event=Math.floor(g.turn/5)%events.length
 record(g,notes.join(' · ')||'Quart terminé')
 return true
}
export function valid(g){
 if(!consistent(g?.veilles))return false
 const int=n=>Number.isSafeInteger(n)&&n>=0
 if(!g||typeof g.end!=='string'||g.end.includes('<')||![1,2,3].includes(g.speed)||![-1,0,1].includes(g.steer)||g.version!==1||!['sandbox','survival','campaign'].includes(g.mode)||!Array.isArray(g.docks)||!g.docks.length||g.docks.length>81)return false
 if(![g.turn,g.seq,g.people,g.sick,g.morale,g.knowledge,g.miles,g.lane,g.rescued].every(int)||g.lane>2||g.sick>g.people||!g.people)return false
 if(g.recon&&Object.entries({air:6,at:8,seen:511,steel:6,archives:6}).some(([k,max])=>g.recon[k]!=null&&(!int(g.recon[k])||g.recon[k]>max)))return false
 if(g.recon&&(!int(g.recon.site)||![1,2,3].includes(g.recon.left)))return false
 if(g.ruinsAt!=null&&!int(g.ruinsAt))return false
 if(g.meal!==undefined&&(!int(g.meal)||g.meal>g.turn))return false
 if(!Array.isArray(g.jobs)||g.jobs.length!==4||!g.jobs.every(int)||!Array.isArray(g.logs)||!g.logs.every(v=>typeof v==='string'))return false
 if(!Array.isArray(g.tech)||!g.tech.every(k=>Object.hasOwn(techs,k))||![0,1,2].includes(g.policy)||![null,0,1,2].includes(g.event))return false
 if(!g.docks.every(p=>p&&int(p.id)&&p.id<g.seq&&Object.hasOwn(plans,p.type)&&[p.x,p.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=6)&&Array.isArray(p.stock)&&p.stock.length===3&&p.stock.every(n=>int(n)&&n<=50)&&int(p.damage)&&p.damage<=10&&int(p.task)&&p.task<6))return false
 if(pier(g,1)?.type!=='beacon'||new Set(g.docks.map(p=>p.id)).size!==g.docks.length||new Set(g.docks.map(p=>p.x+','+p.z)).size!==g.docks.length)return false
 if(g.people>3000||g.sea!==undefined&&!validVoyage(g,int))return false
 if(g.openWater!==undefined&&typeof g.openWater!=='boolean')return false
 if(!validStorm(g,int)||!checkUrban(g,int,plans)||!validSociety(g,int)||!validWorld(g,int))return false
 if(g.ocean!==undefined&&!check(g.ocean,int))return false
 if(g.docks.some(p=>![0,1,2].includes(p.shape??0)||![0,1,2].includes(p.level??0)||!int(p.flood??0)||(p.flood||0)>4))return false
 if(!Array.isArray(g.links)||g.links.length>486)return false
 return g.links.every(e=>{
  const a=e&&pier(g,e.a),b=e&&pier(g,e.b)
  return a&&b&&(e.welded===undefined||typeof e.welded==='boolean'&&(!e.welded||edgeBit(a,b)))&&span(a,b)>=.9999&&span(a,b)<=2.45&&(e.broken||a.flood!==4&&b.flood!==4)&&typeof e.broken==='boolean'&&Number.isFinite(e.stress)
 })
}

// A passing obstacle sweeps the leading edge of the city, in the chosen
// channel. Test the segment in local pontoon units, not the end point alone.
export function impact(g,lane,step){
 const main=g.docks.filter(p=>!p.away)
 const lead=main.reduce((front,p)=>p.z>front.z? p:front)
 const w=weather(g),offset=(obstacle(g)-lane)*9
 const dx=offset+floe(g,w),drift=floe(g,w,g.miles+step)-floe(g,w)

 const from=lead.z+8-g.miles%12,to=from-step
 let first=null
 for(const p of main){
  const t=cap(((p.x-lead.x-dx)*drift+(from-p.z)*step)/(drift*drift+step*step||1),0,1)
  const gap=Math.hypot(p.x-lead.x-dx-t*drift,p.z-from+t*step)
  if(gap<.61&&(!first||p.z>first.z))first=p
 }
 return first
}

// The route snakes through six bands. Each band contains every biome once.
// Cell IDs follow the current, not the x axis of the chart.
export const cell=(x,y)=>6*y+(y%2?5-x:x)
export const coord=i=>'ABCDEF'[i%12<6?i%6:5-i%6]+(1+Math.floor(i/6))
export function sector(g,id=g.sea?.id??Math.floor(g.miles/12)%36){
 const band=Math.floor(id/6),seed=(Math.imul((g.sea?.seed||0)+band,2654435761)>>>0)
 const region=(id+(band?seed%6:0))%6
 const contact=['trade','rescue','city','pirate','ally','trade'][(id+(band?seed%5:0))%6]
 return {region,seed:(seed^Math.imul(19371,id))>>>0,contact,cyclone:region===4||band>0&&(seed+id)%11===0}
}
export const destination=g=>g.sea.target??(g.sea.id+1)%cells
export const canSteer=g=>has(g,'engine')&&(free(g)||g.sea.fuel>(g.sea.target===null?0:2))
export function plot(g,id){
 const s=g.sea
 if(!Number.isInteger(id)||id<0||id>=cells||id===s.id||g.world.skirmish)return false
 if(free(g)){g.miles=id*12;enter(g,id,[]);return true}
 const from=coord(s.id),to=coord(id)
 if(id===(s.id+1)%cells){s.target=null;return true}
 if(!has(g,'engine')||s.fuel<2||Math.abs(from.charCodeAt(0)-to.charCodeAt(0))+Math.abs(+from.slice(1)-Number(to.slice(1)))!==1)return false
 s.target=id
 return true
}
function enter(g,id,notes){
 const s=g.sea
 if(s.target!==null&&!free(g)){
  if(has(g,'engine')&&s.fuel>=2)s.fuel-=2
  else{id=(s.id+1)%cells;notes.push('Moteur hors réseau · dérive')}
 }
 g.ocean.raid=0
 s.target=null;s.id=id
 if(!s.seen.includes(id))s.seen.push(id)
 s.contact=sector(g).contact
 notes.push('Signal · '+signals[s.contact])
}
export const signals={trade:'Marché flottant',rescue:'Canot en détresse',city:'Cité de la Vigie',pirate:'Flibustiers',ally:'Union des marées'}
export function upgrade(g,seed){
 if(!g.sea){
  const legacy=seed===undefined
  seed??=1729
  let id=Math.floor(g.miles/12)%36
  // Preserve the biome of late 1.0 saves even on a shuffled chart.
  if(legacy){
   const band=6*Math.floor(id/6),region=id%6
   id=band
   while(sector({sea:{seed}},id).region!==region)id++
  }
  g.sea={id,seed,target:null,seen:[id],contact:null,water:40,fuel:12,trust:0,mergers:0,
   chapter:0,trips:0,crew:[],mission:null}
  g.sea.contact=sector(g).contact
 }
 census(g)
 init(g)
 prepare(g)
 organize(g)
 prepareStorm(g)
 if(!g.urban)evolveCity(g)
 return g
}
function census(g){
 const crew=g.sea.crew
 while(crew.length<g.people)crew.push({id:crew.length+1,thirst:0,hunger:0,fatigue:0})
}
export function berths(g){
 const rooms=[]
 for(const p of connected(g)){
  if(g.society?.shelters.includes(p.id))continue
  const n=(p.type==='beacon'||p.type==='tower'?24:p.type==='home'?12:0)+(['home','tower'].includes(p.type)?6*(p.level||0):0)
  for(let i=0;i<n;i++)rooms.push(p)
 }
 return rooms
}
export function resident(g,r){
 let job=0,index=r.id-1
 while(job<4&&index>=6*g.jobs[job])index-=6*g.jobs[job++]
 const sleeping=(g.turn+Math.floor((r.id-1)/6)%3)%6>=4
 return {job,sleeping,ill:!!r.wound||r.id<=g.sick}
}
function quarters(g,missing,notes){
 const s=g.sea,rooms=berths(g)
 census(g)
 const thirst=Math.max(0,Math.ceil(g.people/18)-s.water)
 s.water=Math.max(0,s.water-Math.ceil(g.people/18))
 let exhausted=0
 for(const r of s.crew){
  const {job,sleeping}=resident(g,r)
  const rank=(r.id-1+g.turn*7)%g.people
  r.thirst=cap(r.thirst+(rank<thirst*18?2:-2),0,10)
  r.hunger=cap(r.hunger+(rank<missing*18?2:-1),0,10)
  r.fatigue=cap(r.fatigue+(sleeping?(rooms[r.id-1]?-5:-1):job===4?-1:g.policy===2?2:1),0,10)
  if(r.thirst>=6||r.hunger>=8||r.fatigue>=9)exhausted++
 }
 if(thirst)notes.push('Eau épuisée · dessalement requis')
 if(exhausted)g.sick=Math.min(g.people,g.sick+Math.ceil(exhausted/18))
}
export function network(g){
 const s=g.sea,list=connected(g).filter(p=>!p.fire&&!p.flood&&p.damage<8)
 const count=k=>list.filter(p=>p.type===k).length
 const generation=2+powerBonus(g)+list.reduce((v,p)=>v+(p.type==='power'?p.level||0:0),0)+count('power')*Math.min(6,2+weather(g).swell)
 let energy=generation,water=s.water,fuel=s.fuel,wood=total(g,0),food=0
 const demand=2*(count('water')+count('fuel')+count('farm'))
 for(const kind of ['water','farm','fuel'])for(const p of list){
  if(p.type!==kind||energy<2)continue
  if(kind==='water'&&water<60)water=Math.min(60,water+6+(p.level||0))
  else if(kind==='farm'&&water){water--;food+=3+(p.level||0)}
  else if(kind==='fuel'&&fuel<40&&(wood||free(g))){if(!free(g))wood--;fuel=Math.min(40,fuel+4)}
  else continue
  energy-=2
 }
 const fabrication=!!(g.society?.industry&&g.society.parts<40&&energy>=2&&count('foundry')&&(free(g)||total(g,1)>=1))
 if(fabrication)energy-=2
 return {generation,energy,demand:demand+(g.society?.industry?2:0),water,fuel,food,wood,fabrication}
}
function without(g,p){
 return {...g,docks:g.docks.filter(q=>q!==p),links:g.links.filter(e=>e.a!==p.id&&e.b!==p.id)}
}
export function canRemove(g,p){
 if(g.links.some(e=>e.welded&&!e.broken&&(e.a===p.id||e.b===p.id)))return false
 const rest=without(g,p)
 return connected(rest).length===connected(g).length-1&&
  connected({...rest,links:rest.links.map(e=>({...e,broken:false}))}).length===rest.docks.length
}
export function moveSites(g,p){
 if(g.sea.mission||!p||p.id===1||p.away||p.flood||!connected(g).includes(p))return []
 if(!canRemove(g,p))return []
 return sites(without(g,p)).filter(q=>q.x!==p.x||q.z!==p.z)
}
export function relocate(g,p,x,z){
 if(g.sea.mission||!p||p.id===1||p.away||p.flood||!canRemove(g,p))return false
 if(!g.openWater&&!moveSites(g,p).some(q=>q.x===x&&q.z===z))return false
 const neighbours=anchors(without(g,p),x,z)
 if(!neighbours.length)return false
 g.links=g.links.filter(e=>e.a!==p.id&&e.b!==p.id)
 p.x=x;p.z=z
 join(g,p,neighbours)
 return true
}
export function island(g,p){
 const group=new Set([p.id])
 for(const id of group)for(const e of g.links)if(!e.broken&&(e.a===id||e.b===id))group.add(e.a===id?e.b:e.a)
 return group.has(1)?[p]:g.docks.filter(q=>group.has(q.id))
}
export const voyages=['Fouiller une épave','Cultiver en eau calme','Évacuer des naufragés']
export function launch(g,p,kind){
 const s=g.sea
 if(s.mission||!p||p.id===1||!voyages[kind]||!free(g)&&s.fuel<2+(s.target===null?0:2))return false
 const group=island(g,p)
 // A mission reserves its berths and moorings. Prevent a district left behind
 // from losing the only path home while the tug is out.
 if(connected(g).includes(p)&&!canRemove(g,p))return false
 if(group.some(p=>p.flood))return false
 if(kind===1&&!group.some(q=>q.type==='farm'))return false
 const ids=group.map(q=>q.id)
 for(const e of g.links)if(ids.includes(e.a)!==ids.includes(e.b)){e.broken=true}
 const dx=p.x>=0?1:-1
 const far=Math.max(...g.docks.map(q=>q.x*dx))-Math.min(...group.map(q=>q.x*dx))+1.65
 for(const q of group)Object.assign(q,{away:true,offsetX:4.65*far*dx,offsetZ:0})
 if(!free(g))s.fuel-=2
 s.mission={kind,left:3,ids}
 return true
}
export function recall(g){
 const s=g.sea,m=s.mission
 if(!m)return false
 for(const e of g.links)if(m.ids.includes(e.a)!==m.ids.includes(e.b)){
  if(!pier(g,e.a).flood&&!pier(g,e.b).flood)e.broken=false
 }
 for(const id of m.ids){
  const p=pier(g,id)
  delete p.away;delete p.offsetX;delete p.offsetZ
  for(const [dx,dz] of offsets){
   const q=at(g,p.x+dx,p.z+dz)
   if(!q||q.flood||m.ids.includes(q.id))continue
   const e=g.links.find(e=>e.a===id&&e.b===q.id||e.a===q.id&&e.b===id)
   if(e)e.broken=false
   else g.links.push(bridge(id,q.id))
  }
 }
 if(!m.left){
  s.trips++
  const n=m.ids.length
  if(m.kind===0){deliver(g,1,3+n);deliver(g,0,2)}
  if(m.kind===1)deliver(g,2,6+n*2)
  if(m.kind===2)rescue(g,4+n)
 }
 s.mission=null
 return true
}
export function extinguish(g,p){
 if(!p.fire||!free(g)&&g.sea.water<3)return false
 if(!free(g))g.sea.water-=3
 p.fire=0;return true
}
export function negotiate(g,choice){
 const s=g.sea,k=s.contact
 if(!k||![0,1].includes(choice))return false
 let text=''
 if(k==='trade'){
  if(!pay(g,choice?0:2,choice?1:0))return false
  if(choice)s.fuel=Math.min(40,s.fuel+6)
  else s.water=Math.min(60,s.water+12)
  s.trust++;text=choice?'Livraison de carburant':'Réserves d’eau complétées'
 }else if(k==='rescue'){
  if(!choice){const n=rescue(g,8);if(!n)return false;text=n+' rescapés à bord'}
  else{if(!free(g)&&total(g,2)<2)return false;take(g,2,2);text='Familles ravitaillées'}
  s.trust+=2
 }else if(k==='pirate'){
  if(!choice){if(!pay(g,0,2))return false;text='Passage négocié'}
  else{const q=connected(g).at(-1);q.fire=1;text='Raid repoussé · incendie sur '+plans[q.type][0];s.trust++}
 }else if(!choice){
  if(!free(g)&&total(g,2)<2)return false
  take(g,2,2);s.trust+=2;text='Pacte de secours signé'
 }else{
  const loc=sites(g)[0]
  if(!loc||!free(g)&&s.trust<2)return false
  // The visiting settlement brings its own modules and building materials.
  const attach=(type,cell)=>{
   const copy={...g,mode:'sandbox'}
   const p=build(copy,type,cell.x,cell.z)
   g.seq=copy.seq
   return p
  }
  const p=attach('tower',loc)
  if(!p)return false
  const other=sites(g).find(q=>Math.abs(p.x-q.x)+Math.abs(p.z-q.z)===1)
  if(other)attach(k==='ally'?'farm':'dock',other)
  rescue(g,12);s.mergers++;text='Fusion des cités · 12 nouveaux habitants'
 }
 const o=g.ocean,port=o.ports[s.id]
 o.rep[port.owner]++
 if(k==='pirate'){o.raid=0;port.safe=true;port.threat=0}
 s.contact=null;census(g);record(g,text);return true
}
function voyageTick(g,w,notes){
 const s=g.sea,n=network(g)
 if(!g.world.anchored&&!g.world.skirmish&&canSteer(g)&&(g.speed!==2||g.steer)&&!free(g)&&s.fuel>(s.target===null?0:2))n.fuel--
 take(g,0,total(g,0)-n.wood);s.fuel=n.fuel;s.water=n.water
 if(n.fabrication&&pay(g,0,1)){g.society.parts++;notes.push('Atelier +1 pièce')}
 if(n.food)notes.push('Serres +'+deliver(g,2,n.food))
 if(s.mission&&!--s.mission.left){recall(g);notes.push('Expédition de retour')}
 if(w.hurricane){
  const p=connected(g).at(-1)
  p.damage=Math.min(10,p.damage+3);notes.push('Ouragan · coques frappées')
 }
 const refinery=connected(g).find(p=>p.type==='fuel')
 if(refinery&&w.surge&&g.turn%3===0)refinery.fire=1
 for(const p of g.docks.filter(q=>q.fire)){
  p.damage=Math.min(10,p.damage+2)
  if(++p.fire===4){
   const e=g.links.find(e=>!e.broken&&(e.a===p.id||e.b===p.id))
   if(e){const q=pier(g,e.a===p.id?e.b:e.a);q.fire||=1}
  }
  if(p.fire>=6)p.fire=0
 }
}
export const story=[
 ['Le dernier phare','Une voix traverse les parasites. « Ici la Vigie. Tenez jusqu’à la prochaine pluie. » Construis une usine de dessalement.',g=>has(g,'water')],
 ['Le jardin salé','Les réserves de graines ont survécu. Alimente une serre avec une éolienne.',g=>has(g,'farm')&&has(g,'power')],
 ['Au-delà du récif','Une antenne répond au large. Envoie un ponton en expédition et attends son retour.',g=>g.sea.trips>0],
 ['Les feux du détroit','Deux fanaux dans la brume. Gagne 2 points de confiance auprès des autres flottilles.',g=>g.sea.trust>=2],
 ['Une seule cité','Les ponts sont abaissés. Assemble ta cité à la Vigie ou à l’Union des marées.',g=>g.sea.mergers>0],
 ['La relève','Les voix de deux cités partagent la même fréquence. Ouvre le conseil maritime et décide de leur avenir.',()=>false]
]
function chapter(g,notes){
 if(story[g.sea.chapter][2](g)){
  g.knowledge+=3;g.morale=Math.min(100,g.morale+8)
  notes.unshift(story[++g.sea.chapter][0]+' · +3 savoir')
 }
}
function validVoyage(g,int){
 const s=g.sea,cell=n=>int(n)&&n<cells
 if(!s||!cell(s.id)||!(s.target===null||cell(s.target))||!Array.isArray(s.seen)||s.seen.length>cells||!s.seen.every(cell))return false
 if(![s.seed,s.water,s.fuel,s.trust,s.mergers,s.chapter,s.trips].every(int)||s.chapter>=story.length||s.contact!==null&&!Object.hasOwn(signals,s.contact))return false
 if(!Array.isArray(s.crew)||s.crew.length!==g.people||!s.crew.every((r,i)=>r&&r.id===i+1&&int(r.generation??1)&&int(r.family??0)&&int(r.wound??0)&&[r.thirst,r.hunger,r.fatigue].every(n=>int(n)&&n<=10)))return false
 const m=s.mission
 if(m!==null&&(!m||!Array.isArray(m.ids)||!m.ids.length||m.ids.length>80||new Set(m.ids).size!==m.ids.length||!m.ids.every(id=>id!==1&&pier(g,id)?.away)||![1,2,3].includes(m.left)||![0,1,2].includes(m.kind)))return false
 if(!m&&g.docks.some(p=>p.away))return false
 return g.docks.every(p=>(!p.away||m?.ids.includes(p.id)&&[p.offsetX,p.offsetZ].every(Number.isFinite))&&[p.fire??0,p.paint??0,p.orientation??0].every(n=>int(n)&&n<=5))
}
