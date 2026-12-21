import {foreignSeason} from './diplomacy.js'
import {supplySeason} from './supply.js'
import {urbanSeason} from './urbanism.js'
// One season per tick. The five-year census is stored on the world, so worker
// acceleration, normal play and restored games all share the same history.
import {nation,pact,peoples,regimes} from './commonwealth.js'
import {depot} from './industry.js'
const {min,max,round,floor}=Math
export const parties=['Agrariens','Industriels','Solidaires']
export const products=['grain','ore','oil','steel']
const initialPrices=()=>({grain:10,ore:16,oil:21,steel:32})
const fresh=()=>({prices:initialPrices(),cool:0,sea:0,blocs:{},moon:{},history:[],news:[],refugees:0})
function event(w,text){
 const log=w.globe.epoch.news
 log.push([w.turn,text])
 if(log.length>180)log.shift()
}
// Keep records numeric and compact. City IDs remain the same through abandonment.
export function snapshot(w){
 const g=w.globe,e=g.epoch||fresh()
 return {turn:w.turn,cool:e.cool,sea:e.sea,prices:{...e.prices},refugees:e.refugees,
  states:peoples.map((_,id)=>{
   const s=g.societies?.[id],m=e.moon[id]
   let allies=0,rivals=0
   for(let j=0;j<6;j++){
    const relation=e.blocs[pact(id,j)]
    if(relation===1)allies|=1<<j
    if(relation===-1)rivals|=1<<j
   }
   return [s?.regime??id%4,s?.party??id%3,s?.stability??72,s?.terms||0,s?.revolts||0,allies,rivals,m?.crew||0,m?.sent||0,m?.food||0]
  }),
  towns:g.cities.map(c=>[c.k,c.pop,c.grain,c.depot?.blocks||0,c.depot?.damage||0,c.soil,nation(c),
   c.depot?.vein??140+c.k%147,c.depot?.well??80+c.k%121,c.firm?.fund||0,c.arrivals||0,c.highWater?1:0,c.restored||0,c.firm?.jobs||0])}
}
export function climate(w,h){
 const g=w.globe
 if(!g.epoch){
  g.epoch=fresh()
  const start=snapshot(w)
  start.turn=max(0,w.turn-1)
  g.epoch.history.push(start)
 }
 const e=g.epoch
 // Accelerated orbital cycle, lagged ice sheet retreat and thermal expansion.
 const forcing=(g.carbon||0)/1000+(w.warming||0)
 const target=max(0,7*Math.sin(w.turn*Math.PI/1200)-forcing)
 e.cool=round((e.cool+(target-e.cool)*.025)*1000)/1000
 const sea=max(0,min(24,forcing*6-e.cool*2))
 e.sea=round((e.sea+(sea-e.sea)*.016)*1000)/1000
 for(const c of g.cities){
  const flood=e.sea>h[c.k]*3200+(c.region?.policy===4?4:0)
  if(flood&&!c.highWater)event(w,c.name+' · submersion du littoral')
  c.highWater=flood
 }
}
function market(g){
 const totals={grain:0,ore:0,oil:0,steel:0},base=initialPrices()
 let pop=0
 for(const c of g.cities)if(c.pop){
  pop+=c.pop
  totals.grain+=c.grain
  for(const key of ['ore','oil','steel'])totals[key]+=c.depot[key]
 }
 const prices=g.epoch.prices
 for(const key of products){
  const need=pop*({grain:2,ore:.3,oil:.2,steel:.4})[key]
  const target=base[key]*max(.5,min(4,need/max(1,totals[key])))
  prices[key]=round((.8*prices[key]+.2*target)*10)/10
 }
}
function businesses(w){
 const g=w.globe,e=g.epoch
 for(const c of g.cities){
  const d=depot(c)
  if(!c.pop){
   if(c.ruin==null){
    c.ruin=w.turn
    event(w,c.name+' · abandon')
   }
   if(c.firm)c.firm.jobs=0
   c.soil=min(100,c.soil+1)
   if(w.turn%20===0)d.damage=min(d.blocks,d.damage+1)
   continue
  }
  if(c.ruin!=null){
   delete c.ruin
   event(w,c.name+' · retour des habitants')
  }
  const f=c.firm??={fund:100,jobs:0},party=g.societies[nation(c)].party
  f.jobs=min(floor(c.pop/2),2+(d.output||0)*2+floor(d.blocks/2))
  f.fund=max(0,min(20000,round(f.fund+(d.output||0)*e.prices.steel*.4-f.jobs*2)))
  // Intensive agriculture depletes the soil, rotations and public works rebuild it.
  if(c.harvest>60&&w.turn%3===0)c.soil=max(25,c.soil-2)
  if(c.soil<70&&f.fund>=40&&w.turn%4===0){
   f.fund-=40;c.soil+=party===0?8:4
  }
  if(w.turn%4||f.fund<(party===1?150:220))continue
  if(!d.vein&&!f.deep&&c.k%4){
   f.deep=1;d.vein=60+c.k%130;f.fund-=party===1?150:220
   event(w,c.name+' · filon profond ouvert')
  }else if(d.damage&&d.steel){
   f.fund-=100;d.steel--;d.damage--
  }
 }
 const map=new Map(g.cities.map(c=>[c.k,c]))
 for(const [a,b,n,key='grain'] of [...g.routes,...g.freight]){
  const x=map.get(a)?.firm,y=map.get(b)?.firm
  if(!x||!y)continue
  const cost=min(y.fund,round(n*e.prices[key]))
  x.fund=min(20000,x.fund+cost);y.fund-=cost
 }
}
function diplomacy(w,groups){
 const g=w.globe,e=g.epoch
 for(const [i,s] of g.societies.entries()){
  const cities=groups[i]
  if(!cities.length)continue
  s.party??=i%3
  if((s.previousRevolts||0)<s.revolts){
   s.party=(s.party+1)%3
   event(w,s.name+' · révolution, '+regimes[s.regime])
  }
  s.previousRevolts=s.revolts
  if(w.turn%16===0){
   const hungry=cities.filter(c=>c.grain<c.pop).length
   const weak=cities.filter(c=>c.power?.balance<0).length
   const result=hungry||e.prices.grain>17?0:weak?1:2
   s.terms=(s.terms||0)+1
   if(result!==s.party||s.stability<50){
    s.party=result===s.party?(result+1)%3:result
    event(w,s.name+' · élections, '+parties[s.party])
   }
  }
  for(let j=i+1;j<6;j++){
   const k=pact(i,j),v=g.relations[k]||0
   const bloc=groups[j].length?(v>=20?1:v<=-18?-1:0):0
   if(bloc!==(e.blocs[k]||0))event(w,s.name+' et '+peoples[j]+[' · rivalité',' · neutralité',' · alliance'][bloc+1])
   e.blocs[k]=bloc
  }
 }
}
function asylum(w,groups){
 const g=w.globe,e=g.epoch
 for(const c of g.cities){
  if(!c.pop)continue
  const id=nation(c),civil=g.societies[id].stability<30
  if(!c.highWater&&!(civil&&c.grain<c.pop)&&!(c.shock===w.turn&&c.depot.damage))continue
  const ok=q=>q!==c&&q.pop&&q.pop<70&&!q.highWater&&q.grain>2*q.pop
  const host=groups[id].find(ok)||g.cities.find(q=>e.blocs[pact(id,nation(q))]===1&&ok(q))
  if(!host)continue
  const n=min(c.pop,70-host.pop,g.societies[nation(host)].party===2?5:3)
  host.pop+=n;c.pop-=n;host.arrivals=(host.arrivals||0)+n
  g.displacements.push([c.k,host.k,n]);g.migrants+=n;e.refugees+=n
 }
}
function lunar(w,groups){
 const g=w.globe,e=g.epoch
 if(w.turn%4)return
 for(const id of g.space.bases){
  const m=e.moon[id]??={crew:1,sent:0,food:0}
  const hub=groups[id].filter(c=>c.pop&&c.grain>c.pop+8).sort((a,b)=>b.grain-a.grain)[0]
  if(!hub){m.crew=max(0,m.crew-1);continue}
  m.crew=min(2+(g.space.workshops?.[id]||0),m.crew+1)
  const food=m.crew*(g.space.elevator==null?2:1)
  hub.grain-=food;m.food+=food
  const buyer=groups[id].filter(c=>c.pop).sort((a,b)=>a.depot.ore-b.depot.ore)[0]
  const ore=min(max(0,42-buyer.depot.ore),m.crew*(e.prices.ore>20?3:2))
  buyer.depot.ore+=ore;m.sent+=ore
 }
}
export function era(w,h,links){
 const g=w.globe,e=g.epoch
 const groups=g.societies.map(()=>[])
 for(const c of g.cities)if(c.pop){depot(c);groups[nation(c)].push(c)}
 market(g)
 diplomacy(w,groups)
 asylum(w,groups)
 lunar(w,groups)
 businesses(w)
 if(h&&links){
  supplySeason(w)
  urbanSeason(w,h,links)
  foreignSeason(w,h)
 }
 if(w.turn%20===0){
  e.history.push(snapshot(w))
  while(e.history.length>101)e.history.shift()
 }
}
