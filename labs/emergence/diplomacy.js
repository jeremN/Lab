import {nation,pact,peoples} from './commonwealth.js'
import {index,delta} from './freight.js'
const {min,max,floor,round}=Math
export const policies=['Autonomie','Comptoir','Ambassade','Embargo']
export const agendas=['Consolider','Exporter','Rayonner','Apaiser']
export const goods=['Instruments','Étoffes','Céramiques','Cartes','Verrerie','Papier']
export const modes=['Route','Rail','Mer','Air']
const clamp=v=>min(30,max(-30,v))
const six=()=>[0,0,0,0,0,0]
export function legations(g){
 return g.legations??={orders:{},lines:[],states:peoples.map(()=>({
  capital:-1,treasury:36,stock:0,imports:six(),exports:0,agenda:0,mandates:0
 }))}
}
// Tectonic relief changes elevations but preserves land and sea. Cache only
// completed navigable itineraries, never pathfinding state in the save.
const cache=new WeakMap()
export function seaLane(h,a,b){
 if(!cache.has(h))cache.set(h,new Map())
 const paths=cache.get(h),key=a*4608+b
 if(paths.has(key))return paths.get(key)
 const seen=new Int16Array(4608).fill(-1),queue=new Int16Array(4608)
 let read=0,end=1
 queue[0]=a;seen[a]=a
 while(read<end&&seen[b]<0){
  const k=queue[read++],y=floor(k/96),x=k%96
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   const to=index(x+i,y+j)
   if(seen[to]>=0||to!==b&&h[to]>0)continue
   if(to===b&&k===a)continue
   seen[to]=k;queue[end++]=to
  }
 }
 const path=[]
 if(seen[b]>=0){
  for(let v=b;v!==a;v=seen[v])path.push(v)
  path.push(a);path.reverse()
 }
 paths.set(key,path)
 return path
}
export function dominant(c){
 if(!c.influence)return nation(c)
 const home=nation(c)
 return c.influence.reduce((best,n,i)=>n>c.influence[best]?i:best,home)
}
function offices(w,groups){
 const g=w.globe,d=legations(g)
 for(const [id,s] of d.states.entries()){
  const towns=groups[id]
  if(!towns.length){s.capital=-1;continue}
  const current=towns.find(c=>c.k===s.capital)
  const capital=towns.reduce((a,b)=>a.pop>=b.pop?a:b)
  if(!current||current.pop*1.6<capital.pop)s.capital=capital.k
  const polity=g.societies[id]
  const jobs=towns.reduce((n,c)=>n+(c.firm?.jobs||0),0)
  if(w.turn%4===1||!s.mandates){
   s.mandates++
   s.agenda=polity.priority==='peace'?3:polity.priority==='science'?2:
    polity.stability<45||s.treasury<9?0:s.stock>=8||s.treasury<25?1:2
  }
  s.treasury=min(180,s.treasury+1+floor(jobs/18))
  s.stock=min(48,s.stock+1+floor(jobs/22))
 }
}
function routes(g,h,groups){
 const pairs=new Map()
 const add=(a,b,mode)=>{
  if(!a?.pop||!b?.pop||nation(a)===nation(b))return
  const id=pact(nation(a),nation(b))
  if(!pairs.has(id))pairs.set(id,[])
  const list=pairs.get(id)
  list.push({a,b,mode})
 }
 const map=new Map(g.cities.map(c=>[c.k,c]))
 for(const l of Object.values(g.roads||{}))if(l.level&&l.kind!=='mer')add(map.get(l.a),map.get(l.b),l.level===3?1:0)
 const ports=groups.map(list=>list.filter(c=>c.port&&!c.storm))
 const air=groups.map(list=>list.find(c=>c.region?.air))
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
  add(air[i],air[j],3)
  // Prefer the nearest open pair of ports with a continuous water path.
  let distance=Infinity,dock
  for(const a of ports[i])for(const b of ports[j]){
   const len=delta(a.k%96,b.k%96)**2+(floor(a.k/96)-floor(b.k/96))**2
   if(len<distance&&seaLane(h,a.k,b.k).length){distance=len;dock=[a,b]}
  }
  if(dock)add(...dock,2)
 }
 return pairs
}
export function foreignSeason(w,h){
 const g=w.globe,d=legations(g),groups=peoples.map(()=>[])
 const bySite=new Map()
 for(const c of g.cities){
  bySite.set(c.k,c)
  if(!c.pop)continue
  const id=nation(c)
  groups[id].push(c)
  c.influence??=six()
  for(let j=0;j<6;j++)c.influence[j]=j===id?min(75,35+floor(g.societies[id].stability*.35)):max(0,floor(c.influence[j]*.93))
 }
 offices(w,groups)
 const touch=(a,b,n)=>{
  if(!a||!b?.pop||nation(a)===nation(b))return
  const id=nation(a)
  b.influence[id]=min(100,b.influence[id]+n)
 }
 for(const [a,b,n] of g.displacements)touch(bySite.get(a),bySite.get(b),min(24,n*4))
 for(const [a,b] of g.routes)touch(bySite.get(a),bySite.get(b),3)
 d.lines=[]
 const links=routes(g,h,groups)
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){
  const id=pact(i,j),s=d.states[i],t=d.states[j],list=links.get(id)||[]
  if(s.capital<0||t.capital<0)continue
  const order=d.orders[id]||0
  let trust=g.relations[id]||0
  if(order===3){g.relations[id]=min(-12,trust);g.treaties[id]='Embargo';continue}
  if(order===2&&s.treasury>1&&t.treasury>1){
   s.treasury--;t.treasury--;trust=clamp(trust+4)
   touch(bySite.get(s.capital),bySite.get(t.capital),17)
   touch(bySite.get(t.capital),bySite.get(s.capital),17)
  }else if(w.turn%4===0&&(s.agenda===3||t.agenda===3))trust=clamp(trust+1)
  g.relations[id]=trust
  const peaceful=g.societies[i].priority==='peace'||g.societies[j].priority==='peace'
  g.treaties[id]=trust<=-23&&!peaceful?'Conflit':trust<=-12?'Embargo':trust>=12?'Traité':'Neutralité'
  if(!list.length||trust<=-12)continue
  const route=list[(w.turn+id)%list.length]
  let {a,b,mode}=route
  if(nation(a)!==i)[a,b]=[b,a]
  if((w.turn+id)%2)[a,b]=[b,a]
  const source=nation(a),dest=nation(b)
  const seller=d.states[source],buyer=d.states[dest]
  const price=mode===3?3:2
  const n=min([2,4,5,1][mode]+(order===1?2:0)+(seller.agenda===1?1:0),seller.stock,floor(buyer.treasury/price))
  if(!n)continue
  seller.stock-=n;seller.exports+=n;buyer.imports[source]+=n
  seller.treasury+=price*n;buyer.treasury-=price*n
  d.lines.push({a:a.k,b:b.k,source,dest,n,mode})
  touch(a,b,n*(seller.agenda===2?4:2))
  if(order===1||w.turn%8===0)g.relations[id]=clamp(trust+1)
  if(g.relations[id]>=12)g.treaties[id]='Traité'
  if(w.turn%4===0&&buyer.agenda===2){
   const tech=g.societies[source].tech.find(k=>!g.societies[dest].tech.includes(k))
   if(tech!==undefined)g.societies[dest].progress[tech]=min(79,g.societies[dest].progress[tech]+1)
  }
 }
}
export function validLegations(g){
 const d=g.legations
 if(d==null)return true
 const natural=n=>Number.isSafeInteger(n)&&n>=0
 const vector=a=>Array.isArray(a)&&a.length===6&&a.every(natural)
 const site=n=>natural(n)&&n<4608
 return d.orders&&typeof d.orders==='object'&&Object.values(d.orders).every(v=>natural(v)&&v<4)&&
  Array.isArray(d.states)&&d.states.length===6&&d.states.every(s=>s&&(s.capital===-1||site(s.capital))&&
   [s.stock,s.treasury,s.exports,s.mandates,s.agenda].every(natural)&&s.agenda<4&&vector(s.imports))&&
  Array.isArray(d.lines)&&d.lines.length<=15&&d.lines.every(l=>l&&site(l.a)&&site(l.b)&&l.a!==l.b&&
   [l.source,l.dest,l.mode,l.n].every(natural)&&l.mode<4&&l.n<=8&&l.source<6&&l.dest<6)&&
  g.cities.every(c=>c&&(!c.influence||vector(c.influence)))
}
