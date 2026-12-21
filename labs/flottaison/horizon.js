import {cells,prepareAttack,receive} from './archipelago.js'
import {free,pay,plans,connected,total,has,deliver,sector,capacity,load,coord} from './drift.js'

export const factions=['Guilde du sel','Gardiens du Nord','Flotte des brisants']
export const hulls=['Remorqueur','Escorteur','Bathyscaphe']
export const missions=['Commerce','Patrouille','Plongée']
export const endings=[
 ['La république des quais','Les familles accueillies ouvrent les ports à tous. Les trois flottes y partagent leurs vivres.'],
 ['La citadelle mobile','La dernière flottille pirate baisse pavillon. Les convois naviguent sous ta protection.'],
 ['La cité des profondeurs','Les archives des épaves révèlent les routes des anciens. Les premières habitations sous-marines sont inaugurées.']
]
export const laws=[
 ['Droit d’asile','Atteins 60 habitants et signe deux pactes. Les nouveaux arrivants renforcent le moral.'],
 ['Garde maritime','Sécurise trois secteurs. Tes patrouilles gratuites escortent les marchands.'],
 ['Archives ouvertes','Explore trois épaves différentes. Chaque plongée rapporte 3 savoirs supplémentaires.']
]
export function init(g){
 g.ocean??={law:null,ending:null,rep:[0,0,0],treaty:[false,false,false],ports:Array.from({length:cells},(_,id)=>{
  const seed=sector(g,id).seed
  return {owner:seed%3,threat:1+seed%3,wreck:1+seed%2,visits:0,safe:false}
 }),ships:[],next:1,trade:0,depths:0,raid:0,refugees:0}
 if(g.ocean.ports.length===36)for(let id=36;id<cells;id++){
  const seed=sector(g,id).seed
  g.ocean.ports.push({owner:seed%3,threat:1+seed%3,wreck:1+seed%2,visits:0,safe:false})
 }
 for(const r of g.sea.crew){
  r.family??=Math.floor((r.id-1)/4)+1
  r.wound??=0
 }
}
export function check(o,int){
 const three=n=>int(n)&&n<3
 return o&&[o.law,o.ending].every(n=>n===null||three(n))&&[o.next,o.trade,o.depths,o.raid,o.refugees].every(int)&&
 [o.rep,o.treaty].every(a=>Array.isArray(a)&&a.length===3)&&o.rep.every(int)&&o.treaty.every(x=>typeof x==='boolean')&&
 Array.isArray(o.ports)&&[36,cells].includes(o.ports.length)&&o.ports.every(p=>p&&three(p.owner)&&[p.threat,p.wreck,p.visits].every(int)&&typeof p.safe==='boolean')&&
 Array.isArray(o.ships)&&o.ships.length<=8&&o.ships.every(v=>v&&three(v.kind)&&int(v.id)&&int(v.left)&&v.left<=16&&(v.duration===undefined||int(v.duration)&&v.duration>=v.left&&v.duration<=16)&&int(v.dest)&&v.dest<o.ports.length&&typeof v.repeat==='boolean')
}
export const yard=(g,i)=>has(g,['dock','harbour','salvage'][i])
export function order(g,kind){
 const o=g.ocean
 if(o.ships.length>=8||!yard(g,kind)||!pay(g,2,kind+1))return false
 o.ships.push({kind,id:o.next++,left:0,dest:g.sea.id,repeat:false})
 return true
}
export function dispatch(g,v,id){
 const o=g.ocean
 if(!o.ships.includes(v)||v.left||!yard(g,v.kind)||!g.sea.seen.includes(id))return false
 const p=o.ports[id],cost=o.treaty[p.owner]||v.kind===1&&o.law===1?0:1
 if(v.kind===2&&(p.wreck<=o.ships.filter(q=>q.kind===2&&q.left&&q.dest===id).length||id!==g.sea.id)||v.kind===0&&id===g.sea.id)return false
 if(!free(g)&&g.sea.fuel<cost+(g.sea.target===null?0:2))return false
 const a=coord(g.sea.id),b=coord(id)
 if(!free(g))g.sea.fuel-=cost
 v.dest=id;v.left=2+Math.floor((Math.abs(a.charCodeAt(0)-b.charCodeAt(0))+Math.abs(Number(a.slice(1))-Number(b.slice(1))))/2)
 v.duration=v.left
 return true
}
export function pact(g,i){
 const o=g.ocean
 if(!factions[i]||o.treaty[i]||!free(g)&&o.rep[i]<2)return false
 o.treaty[i]=true
 return true
}
export function vote(g,k){
 const o=g.ocean
 if(g.mode!=='campaign'||g.sea.chapter!==5||o.law!==null||!laws[k])return false
 o.law=k;return true
}
export function salvage(g,p){
 if(!p||p.away||!p.flood||!pay(g,p.flood===4?3:1,p.flood===4?2:0))return false
 p.damage=0;p.wash=0;p.flood=0;p.fire=0
 return true
}
// The old keel stays in its berth with the same moorings. Recovering a hull
// costs less than raising it and then building a new district elsewhere.
export function refit(g,p,type){
 if(!p||p.flood!==4||p.id===1||!['store','home','salvage','breakwater'].includes(type))return false
 if(p.type==='dock'&&!free(g)&&!g.docks.some(q=>q!==p&&q.type==='dock'))return false
 const [,wood,metal]=plans[type]
 if(!pay(g,wood,metal))return false
 Object.assign(p,{type,damage:0,flood:0,level:0,reinforced:false,task:2})
 return true
}
export function expand(g,p){
 if(!connected(g).includes(p)||p.flood||(p.level||0)>=2||!pay(g,3,2))return false
 p.level=(p.level||0)+1;return true
}
export function scuttle(g,p){
 if(!p||p.id===1||p.flood===4||p.away)return false
 sink(g,p);return true
}
function sink(g,p){
 p.damage=10;p.wash=0;p.flood=4;p.fire=0;p.stock=[0,0,0]
 for(const e of g.links)if(e.a===p.id||e.b===p.id)e.broken=true
 return true
}
export function infrastructure(g,w,notes){
 const list=connected(g),barriers=list.filter(p=>p.type==='breakwater')
 const shelter=p=>barriers.some(b=>Math.hypot(p.x-b.x,p.z-b.z)<=1.53)
 for(const p of g.docks){
  if(p.away||p.id===1||p.flood===4)continue
  if(shelter(p)&&w.surge)p.damage=Math.max(0,p.damage-2)
  if(p.damage>=8||p.flood||w.hurricane&&load(p)>capacity(g,p)&&!shelter(p)){
   p.flood=(p.flood||0)+1
   if(p.flood===4){sink(g,p);notes.push('Naufrage nº '+p.id)}
   else notes.push('Voie d’eau nº '+p.id)
  }
 }
 const active=connected(g)
 const factory=active.find(p=>p.type==='foundry'&&!p.fire&&!p.flood)
 if(factory&&has(g,'power')&&total(g,0)>=2&&active.some(p=>capacity(g,p)-load(p)>=2)){
  pay(g,2,0);deliver(g,1,1);notes.push('Fonderie +1 métal')
 }
 const workers=g.sea.crew,care=active.some(p=>p.type==='clinic')
 const accident=g.docks.find(p=>p.fire||p.flood>0&&p.flood<4)
 if(accident&&!free(g)&&!g.society?.shelters.includes(accident.id)){
  const r=workers[(g.turn+accident.id)%workers.length]
  if(!r.wound){r.wound=4;g.sick=Math.min(g.people,g.sick+1)}
 }
 for(const r of workers)if(r.wound){
  r.wound=Math.max(0,r.wound-(care?2:1))
  if(!r.wound)g.sick=Math.max(0,g.sick-1)
 }
}

export function oceanTick(g,notes){
 const o=g.ocean,s=g.sea,here=o.ports[s.id]
 for(const v of o.ships){
  if(!v.left||--v.left)continue
  const p=o.ports[v.dest]
  if(v.kind===2&&p.wreck){
   if(!p.visits)o.depths++
   p.visits++;p.wreck--
   const n=deliver(g,1,3)
   g.knowledge+=o.law===2?7:4
   notes.push('Épave '+coord(v.dest)+' · +'+n+' métal')
  }else if(v.kind===1){
   p.threat=Math.max(0,p.threat-2)
   if(!p.threat){p.safe=true;p.owner=o.rep.indexOf(Math.max(...o.rep))}
   notes.push('Patrouille '+coord(v.dest)+(p.safe?' · secteur sécurisé':''))
  }else if(v.kind===0){
   const convoy=o.ships.some(q=>q.kind===1&&(q.left?q.dest===v.dest:true))
   const safe=convoy||p.safe||o.treaty[p.owner]
   const colony=g.world.colonies.find(c=>c.id===v.dest)
   const capacity=safe?6:Math.max(1,4-p.threat)
   const n=colony?receive(g,colony,capacity):deliver(g,p.owner,capacity)
   o.trade+=n;notes.push('Convoi '+coord(v.dest)+' · +'+n+' en cale')
  }
  o.rep[p.owner]++
  if(v.repeat&&!dispatch(g,v,v.dest))v.repeat=false
 }
 if(o.raid&&!--o.raid){
  const guard=o.ships.find(v=>v.kind===1&&(!v.left||v.dest===s.id))
  if(guard||here.safe||o.treaty[here.owner]){
   notes.push('Abordage repoussé');here.safe=true;here.threat=0
  }else{
   prepareAttack(g)
   notes.push('Les vedettes attaquent · ouvrir Haute mer')
  }
 }
 if(s.contact==='pirate'&&!o.raid&&g.miles%12>=2&&g.miles%12<=4&&!here.safe){o.raid=2;notes.push('Abordage dans deux relèves')}
 if(o.law===0&&g.people>o.refugees)g.morale=Math.min(100,g.morale+3)
 o.refugees=g.people
 if(!g.end&&o.ending===null&&[g.people>=60&&o.treaty.filter(Boolean).length>=2,o.ports.filter(p=>p.safe).length>=3,o.depths>=3][o.law]){
  o.ending=o.law;notes.unshift(endings[o.law][0])
 }
}
