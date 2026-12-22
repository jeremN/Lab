import {affinity} from './commonwealth.js'
import {delta} from './freight.js'

const {min,max,floor,ceil,hypot}=Math
const makeStore=()=>({parts:0,produced:0,used:0,sent:0,received:0,misses:0,workshop:false,hubs:0,arrivals:0,departures:0,crises:0})
export function validSupply(g){
 if(g.cities.some(({storehouse:s})=>s&&(
  s.closed!==undefined&&typeof s.closed!=='boolean'||
  [s.handled,s.fees].some(n=>n!==undefined&&(!Number.isSafeInteger(n)||n<0)))))return false
 if(g.haul==null)return true
 const keys=new Set(g.cities.map(c=>c.k))
 const clean=n=>Number.isSafeInteger(n)&&n>=0
 return Array.isArray(g.haul)&&g.haul.length<=120&&g.haul.every(load=>load&&keys.has(load.from)&&keys.has(load.to)&&
  load.from!==load.to&&clean(load.n)&&load.n>=1&&load.n<=6&&clean(load.duration)&&load.duration>0&&load.duration<=6&&
  clean(load.elapsed)&&load.elapsed<load.duration&&
  (load.destination===undefined?load.nextDuration===undefined&&
    (load.origin===undefined||keys.has(load.origin)&&load.origin!==load.from&&load.origin!==load.to):
    load.origin===undefined&&keys.has(load.destination)&&load.destination!==load.to&&load.destination!==load.from&&
    clean(load.nextDuration)&&load.nextDuration>=1&&load.nextDuration<=6))&&g.cities.every(c=>!c.storehouse||Object.entries(makeStore()).every(([k,v])=>
   typeof v==='boolean'?typeof c.storehouse[k]==='boolean':clean(c.storehouse[k])))
}
function process(c,w){
 const s=c.storehouse,d=c.depot,u=c.urban
 s.made=0;s.consumed=0
 if(!c.pop||!d||!u)return
 // Turning surplus steel into spares is the only source of new inventory.
 if(d.steel>=14&&c.power?.balance>=0&&s.parts<=9&&c.pop>=22){
  s.workshop=true;d.steel--;s.parts+=3;s.produced+=3;s.made=3
 }
 if(!u.job?.step&&(w.turn+c.k)%4===0){
  if(s.parts){
   s.parts--;s.used++;s.consumed=1;s.misses=0
   if(c.firm)c.firm.fund=min(20000,c.firm.fund+12)
   if(d.damage&&c.region){d.damage--;c.region.works=3}
  }else{
   s.misses++
   if(s.misses===3){s.crises++;s.since=w.turn}
  }
 }
 // Persistent workshop conversion produces local repair capacity without
 // introducing free stock. A steel unit is required even in a crisis.
 if(s.misses>=3&&d.steel>=4&&c.firm?.fund>=80&&!s.workshop){
  c.firm.fund-=80;d.steel--;s.workshop=true
  s.parts+=3;s.made=3;s.produced+=3
 }
 if(s.misses>=3&&s.workshop&&s.parts===0&&d.steel>=4){
  d.steel--;s.parts+=3;s.produced+=3;s.made=3
 }
 s.crisis=s.misses>=3&&!s.parts
 if(s.crisis&&c.firm)c.firm.fund=max(0,c.firm.fund-4)
}
const capacity=l=>l.level===3?6:l.level+1
function travel(a,b,l){
 const distance=hypot(delta(a.k%96,b.k%96),floor(a.k/96)-floor(b.k/96))
 const delay=max(a.urban?.delay||0,b.urban?.delay||0)
 return min(6,max(1,ceil(distance/[2,3,5,9][l.level]))+floor(delay/2))
}
function dispatch(a,b,l,g,via,last){
 const x=a.storehouse,y=b.storehouse
 const n=min(capacity(l),last?capacity(last):6,x.parts-3,6-y.parts)
 if(n<=0)return
 const load={from:a.k,to:(via||b).k,n,duration:travel(a,via||b,l),elapsed:0}
 if(via){
  load.destination=b.k
  load.nextDuration=travel(via,b,last)
 }
 x.parts-=n;x.sent+=n
 g.haul.push(load)
}
// Keep from/to on the active leg for the map, rail camera and traffic.
// Reserve the final destination and intermediary until handover is complete.
function relay(g,network,planned){
 const busy=new Set(g.haul.filter(l=>l.destination!=null||l.origin!=null).map(l=>l.origin!=null?l.from:l.to))
 const demand=g.cities.filter(c=>c.pop&&c.storehouse.parts<=2&&!planned.has(c.k))
 demand.sort((a,b)=>b.storehouse.misses-a.storehouse.misses||a.k-b.k)
 for(const buyer of demand){
  let best
  for(const [via,last] of network.get(buyer)||[]){
   if(busy.has(via.k)||via.storehouse.closed||via.storehouse.crisis)continue
   for(const [seller,first] of network.get(via)){
    if(seller===buyer||seller.storehouse.parts<=3||affinity(g,seller,buyer)<=-12)continue
    const time=travel(seller,via,first)+travel(via,buyer,last)
    const n=min(capacity(first),capacity(last),seller.storehouse.parts-3,6-buyer.storehouse.parts)
    if(!best||time<best.time||time===best.time&&n>best.n)best={seller,via,first,last,time,n}
   }
  }
  if(best){
   dispatch(best.seller,buyer,best.first,g,best.via,best.last)
   busy.add(best.via.k)
  }
 }
}
function deliver(load,map){
 if(++load.elapsed<load.duration)return true
 if(load.destination!=null){
  load.origin=load.from;load.from=load.to;load.to=load.destination
  load.duration=load.nextDuration;load.elapsed=0
  delete load.destination;delete load.nextDuration
  return true
 }
 const buyer=map.get(load.to),seller=map.get(load.origin??load.from)
 const via=load.origin!=null?map.get(load.from):null
 const s=buyer.storehouse
 s.parts+=load.n;s.received+=load.n
 if(via)via.storehouse.handled=(via.storehouse.handled||0)+load.n
 if(buyer.firm&&seller.firm){
  const amount=min(buyer.firm.fund,load.n*6)
  const fee=via?.firm?min(floor(amount/6),max(0,20000-via.firm.fund)):0
  const payment=min(amount-fee,max(0,20000-seller.firm.fund))
  buyer.firm.fund-=payment+fee;seller.firm.fund+=payment
  if(fee){
   via.firm.fund+=fee
   via.storehouse.fees=(via.storehouse.fees||0)+fee
  }
 }
 return false
}
export function consignment(l){
 const via=l.destination!=null?l.to:l.origin!=null?l.from:null
 return {seller:l.origin??l.from,buyer:l.destination??l.to,via,eta:l.duration-l.elapsed+(l.nextDuration||0)}
}
function relocate(w,c,dest){
 const s=c.storehouse
 if(!s.crisis||c.pop<8||w.turn%8||!dest||dest.storehouse.crisis)return
 if(dest.pop>=min(84,dest.depot.housing)||dest.grain<2*dest.pop+4)return
 c.pop--;dest.pop++
 s.departures++;dest.storehouse.arrivals++
 w.globe.displacements.push([c.k,dest.k,1]);w.globe.migrants++
}
export function supplySeason(w){
 const g=w.globe,map=new Map()
 g.haul??=[]
 for(const c of g.cities){
  map.set(c.k,c)
  c.storehouse??=makeStore()
 }
 // Delivered stock belongs to the destination even if a settlement falls
 // vacant. Its successor can recover the warehouse upon recolonisation.
 g.haul=g.haul.filter(load=>deliver(load,map))
 for(const c of g.cities)process(c,w)
 const planned=new Set(g.haul.map(l=>l.destination??l.to)),moved=new Set()
 const network=new Map(g.cities.map(c=>[c,[]]))
 for(const l of Object.values(g.roads)){
  if(!l.level||l.kind==='mer')continue
  const a=map.get(l.a),b=map.get(l.b)
  if(!a?.pop||!b?.pop||affinity(g,a,b)<=-12)continue
  network.get(a).push([b,l]);network.get(b).push([a,l])
  const [donor,buyer]=a.storehouse.parts>b.storehouse.parts?[a,b]:[b,a]
  if(!planned.has(buyer.k)&&buyer.storehouse.parts<=2&&donor.storehouse.parts>3){
   dispatch(donor,buyer,l,g);planned.add(buyer.k)
  }
  if(!moved.has(buyer.k)&&!moved.has(donor.k)&&buyer.storehouse.crisis&&donor.storehouse.parts){
   const before=buyer.pop
   relocate(w,buyer,donor)
   if(buyer.pop!==before){moved.add(buyer.k);moved.add(donor.k)}
  }
  // Workshops buy a terminal on a heavily used corridor. Its subsequent
  // shipments travel faster and load more units.
  if(l.level===2&&l.flow>=42&&donor.storehouse.parts>=8&&donor.firm?.fund>=160){
   donor.storehouse.parts-=4;donor.storehouse.used+=4
   donor.firm.fund-=160;donor.storehouse.hubs++;l.level=3
  }
 }
 relay(g,network,planned)
}
