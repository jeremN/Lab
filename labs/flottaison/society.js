import {migrate,hazard} from './migration.js'
import {berths,connected,deliver,free,pay,resident,sector} from './drift.js'
import {cells} from './archipelago.js'

export const cities=['Nacre','Les Forges','Sillage Nord','Île-Verte']
export const styles=['Industriel','Récupération','Futuriste']
export const ruins=['Station abyssale','Quartier englouti','Plateforme pétrolière']
export const site=g=>sector(g).seed%3
const surnames=['Salvat','Chen','Okada','Diop','Sato','Le Gall','Costa','Novak','Nour','Solberg','Park','Roux']
const clamp=(v,n)=>Math.max(0,Math.min(v,n))
export const storyArc=[
 ['Le dernier remorqueur','Une flottille en détresse partage notre route. Les pilotes veulent garder assez de carburant pour le prochain grain.','Envoyer les pilotes · −2 carburants, +2 confiance','Garder le cap · +2 savoir, −4 moral'],
 ['Les archives de Nacre','Les ingénieurs ont retrouvé un plan de pompes à eau. Nacre veut le partager entre toutes les cités.','Partager les plans · +2 relations partout','Garder le brevet · +6 savoir, −1 relation partout'],
 ['Le prix de la lumière','Les Forges proposent une centrale commune. Notre conseil craint de dépendre de leur réseau.','Fédérer les cités · +2 courant si allié','Rester autonome · +1 courant permanent']
]
export function organize(g){
 g.society??={style:0,industry:false,parts:0,sites:[],choices:[],shelters:[],cities:cities.map((_,i)=>({
  id:(g.sea.seed%17+19*i+1)%cells,people:30+i*8,stock:6,relation:2,due:0,ally:false
 }))}
 censusFamilies(g)
}
export function censusFamilies(g){
 const rooms=berths(g),s=g.society,groups=new Map()
 s.shelters=s.shelters.filter(id=>g.docks.some(p=>p.id===id))
 let index=0
 for(const r of g.sea.crew){
  const id=r.family
  if(!groups.has(id))groups.set(id,{id,name:surnames[(id-1)%surnames.length],home:rooms[index]?.id||0,job:resident(g,r).job,needs:0,size:0})
  const f=groups.get(id)
  f.size++;f.needs=Math.max(f.needs,r.thirst,r.hunger,r.fatigue);index++
 }
 s.families=[...groups.values()]
}
// A relief visit consumes drinking water and gives a single household rest.
export function relief(g,id){
 const group=g.sea.crew.filter(r=>r.family===id)
 if(!group.length||g.sea.water<1||g.society.visit===g.turn||
    !group.some(r=>r.thirst>=3||r.fatigue>=3))return false
 g.sea.water--;g.society.visit=g.turn
 for(const r of group){
  r.thirst=Math.max(0,r.thirst-3)
  r.fatigue=Math.max(0,r.fatigue-2)
 }
 censusFamilies(g)
 return true
}
export function validSociety(g,int){
 const s=g.society
 if(s===undefined)return true
 const within=(v,n)=>int(v)&&v<=n
 const ids=(a,max)=>Array.isArray(a)&&a.length<=max&&a.every(v=>within(v,max-1))&&new Set(a).size===a.length
 return !!s&&within(s.response??0,2)&&(s.visit===undefined||int(s.visit))&&within(s.style,2)&&typeof s.industry==='boolean'&&within(s.parts,40)&&ids(s.sites,cells)&&
  Array.isArray(s.shelters)&&s.shelters.length<=81&&s.shelters.every(v=>int(v)&&v>1)&&
  Array.isArray(s.choices)&&s.choices.length<=3&&s.choices.every(v=>within(v,1))&&
  Array.isArray(s.cities)&&s.cities.length===4&&s.cities.every(c=>c&&within(c.id,cells-1)&&within(c.stock,30)&&
   (c.heading===undefined||[-1,1].includes(c.heading))&&(c.joined===undefined||typeof c.joined==='boolean')&&
   (c.helped===undefined||within(c.helped,g.turn))&&within(c.people,240)&&within(c.relation,10)&&int(c.due)&&typeof c.ally==='boolean')
}
export const decision=g=>g.mode==='campaign'&&g.society.choices.length<3&&g.turn>=[2,7,12][g.society.choices.length]
export function choose(g,k){
 if(!decision(g)||![0,1].includes(k))return false
 const s=g.society
 switch(s.choices.length){
  case 0:
   if(!k){
    if(g.sea.fuel<(g.sea.target===null?2:4))return false
    g.sea.fuel-=2;g.sea.trust+=2
   }else{g.knowledge+=2;g.morale=Math.max(1,g.morale-4)}
   break
  case 1:
   for(const c of s.cities)c.relation=clamp(c.relation+(k?-1:2),10)
   if(k)g.knowledge+=6
   break
 }
 s.choices.push(k)
 return true
}
export function powerBonus(g){
 const s=g.society
 return s?.choices[2]===1?1:s?.choices[2]===0&&s.cities.some(c=>c.ally)?2:0
}
export function diplomacy(g,i,action){
 const c=g.society.cities[i]
 if(!c||g.turn<c.due)return false
 if(action==='help'){
  if(!pay(g,2,0))return false
  c.relation=clamp(c.relation+2,10);c.people=clamp(c.people+3,240)
 }else if(action==='trade'){
  if(!c.stock||!c.relation)return false
  const n=deliver(g,[2,1,0,2][i],Math.min(c.stock,c.ally?4:2))
  if(!n)return false
  c.stock-=n;c.relation--;g.ocean.trade+=n
 }else if(action==='ally'){
  if(c.ally||c.relation<5)return false
  c.ally=true;g.sea.trust++
 }else return false
 c.due=g.turn+3
 return true
}
export function explore(g){
 const s=g.society,id=g.sea.id
 if(s.sites.includes(id)||!free(g)&&!g.ocean.ships.some(v=>v.kind===2&&!v.left))return false
 const k=site(g)
 if(!k)g.knowledge+=5
 if(k===1)s.parts=clamp(s.parts+3,40)
 if(k===2)g.sea.fuel=clamp(g.sea.fuel+6,40)
 s.sites.push(id)
 return true
}
export function evacuate(g,p){
 const s=g.society
 if(!g.docks.includes(p)||!['home','tower'].includes(p.type))return false
 if(s.shelters.includes(p.id)){
  if(p.fire||p.flood||!connected(g).includes(p))return false
  s.shelters=s.shelters.filter(id=>id!==p.id)
 }else s.shelters.push(p.id)
 censusFamilies(g)
 return true
}
export function societyTick(g,notes){
 const s=g.society
 for(const [i,c] of s.cities.entries()){
  migrate(g,i,notes)
  const storm=hazard(g,c.id).severity>=2
  c.stock=clamp(c.stock+(storm?-3:2)-Math.floor(c.people/90),30)
  if(g.turn%4===0)c.people=Math.max(12,clamp(c.people+(c.stock?1:-2),240))
  if(!c.stock&&!c.ally)c.relation=Math.max(0,c.relation-1)
  if(c.ally&&c.stock>=4&&(g.turn+i)%6===5){
   const n=deliver(g,[2,1,0,2][i],2)
   c.stock-=n
   if(n)notes.push(cities[i]+' · livraison +'+n)
  }
  if(!c.ally&&!c.relation&&c.id===g.sea.id&&!g.world.skirmish&&!g.ocean.raid)g.ocean.raid=2
 }
 censusFamilies(g)
}
