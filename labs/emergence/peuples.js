import {service} from './ports.js'
import {assemble} from './relais.js?v=240'
import {award,learned,yieldOf} from './charter.js'
import {era} from './millennia.js'
import {territoriesSeason} from './regions.js'
import {climateMoves} from './currents.js'
import {govern,council,knows} from './commonwealth.js'
import {capacity,extract,build} from './industry.js'
import {affinity,infrastructure,politics,chronicle,nation} from './systems.js?v=240'
import {observatory,harvest,study,transmit,census} from './science.js?v=240'
// The Val is simulated in detail by nations.js. Other regions keep seasonal
// totals. Route length is a great-circle angle in radians.
const {sin,cos,PI,max,min,floor,round}=Math
const lon=k=>k%96*PI/48,lat=k=>((floor(k/96)+.5)/48-.5)*PI
function distance(a,b){
 return Math.acos(max(-1,min(1,sin(lat(a))*sin(lat(b))+cos(lat(a))*cos(lat(b))*cos(lon(a)-lon(b)))))
}
const names=['Nacre','Silex','Orée','Roc','Aube','Noroît','Amarante','Brume','Lichen','Ocre','Iris','Sève']
function settlement(k,id,pop){
 return {k,name:names[id%12]+' '+(1+floor(id/12)),pop,grain:pop*3,skill:id%3,soil:80,water:45,harvest:0}
}
export function populate(g,h){
 if(Array.isArray(g.cities)&&g.cities.length&&g.cities.every(c=>c&&h[c.k]>0&&[c.pop,c.grain,c.skill,c.water,c.soil].every(Number.isFinite)))return
 g.cities=[]
 for(let y=4;y<44;y+=5)for(let x=0;x<96;x+=8){
  let k=-1,best=Infinity
  for(let i=0;i<40;i++){
   const j=(y+floor(i/8))*96+x+i%8
   const score=Math.abs(h[j]-.19)+Math.abs(lat(j))*.16
   if(h[j]>0&&score<best&&j!==g.site){best=score;k=j}
  }
  if(k>=0)g.cities.push(settlement(k,g.cities.length,14+k%29))
 }
 g.displacements=[];g.routes=[];g.migrants=0;g.traded=0;g.exchange=false
}
const neighbours=new WeakMap()
function network(cities){
 let cache=neighbours.get(cities)
 if(cache?.length===cities.length)return cache
 cache=cities.map(a=>cities.filter(b=>b!==a&&distance(a.k,b.k)<.78)
  .sort((b,c)=>distance(a.k,b.k)-distance(a.k,c.k)).slice(0,4))
 neighbours.set(cities,cache)
 return cache
}
export function develop(w,h,temperature){
 const g=w.globe,cities=g.cities,links=network(cities)
 observatory(g)
 award(w)
 council(g)
 extract(g,links)
 infrastructure(w,links)
 g.displacements=[];g.routes=[];g.balance=0
 for(const c of cities){
  if(!c.pop)continue
  const rain=c.supply??g.rain[c.k],heat=temperature(w,c.k)
  c.water=round(min(100,max(0,c.water*.64+rain*.88-max(0,heat-16)*.62)))
  // Orbital forecasts allow a city to retain water ahead of dry weather.
  c.store=min(14,max(0,(c.store||0)*.7+max(0,rain-28)*.4+(c.scanned?6:0)))
  if(c.scanned)c.water=min(100,c.water+5)
  const state=g.societies[nation(c)]
  if(c.projects?.includes(0)&&learned(g,3))c.water=min(100,c.water+6)
  c.harvest=round(harvest(c,heat)*(c.highWater?.25:1)*(knows(g,c,0)?1.12:1)*(state.regime===1?1.03:1))
  c.harvest+=yieldOf(g,c,0)
  const dry=heat>28&&c.water<24
  const outage=heat>32&&!c.depot?.oil&&!yieldOf(g,c,1)
  c.shortage=[dry?'Sécheresse · récolte réduite':'',outage?'Panne thermique · production ralentie':''].filter(Boolean).join(' / ')
  if(dry||outage)c.harvest=floor(c.harvest*(dry?.72:1)*(outage?.8:1))
  study(w,c,heat)
  c.soil=min(100,max(25,c.soil+(rain>22?3:1)-floor(c.harvest/21)))
  c.grain=min(500,c.grain+c.harvest)
 }
 // First redistribute local surpluses. Only a real shipment can carry skills.
 for(const [i,c] of cities.entries()){
  if(!c.pop||c.grain>=2*c.pop)continue
  const donor=links[i].filter(q=>q.pop&&q.grain>q.pop*3&&affinity(g,c,q)>-12).sort((a,b)=>affinity(g,c,b)-affinity(g,c,a))[0]
  if(!donor)continue
  const n=min(capacity(g,c,donor),2*c.pop-c.grain,donor.grain-donor.pop*3)
  c.grain+=n;donor.grain-=n;g.traded+=n
  g.routes.push([donor.k,c.k,n])
  transmit(w,donor,c)
  if(c.skill<donor.skill&&w.turn%4===0)c.skill++
 }
 const val=w.towns[0]
 if(g.exchange&&val.people){
  const partner=cities.filter(c=>c.pop&&distance(c.k,g.site)<.85).sort((a,b)=>distance(a.k,g.site)-distance(b.k,g.site))[0]
  const freight=val.grid.remaining||0
  if(partner&&freight){
   const n=partner.grain>partner.pop*2&&val.food<val.people*2?
    min(freight,partner.grain-2*partner.pop,val.people*2-val.food):
    partner.grain<partner.pop*2&&val.food>val.people*3?
     -min(freight,val.food-3*val.people,2*partner.pop-partner.grain):0
   if(n){
    partner.grain-=n;val.food+=n;w.food=val.food;val.grid.remaining-=Math.abs(n)
    g.balance=n;g.traded+=Math.abs(n)
    g.routes.push(n>0?[partner.k,g.site,n]:[g.site,partner.k,-n])
   }
  }
 }
 build(w,h)
 assemble(w)
 territoriesSeason(w,g)
 for(const c of cities)if(c.depot)c.construction=w.turn-(c.depot.started??-10)
 for(const [i,c] of cities.entries()){
  if(!c.pop)continue
  const shortage=max(0,c.pop-c.grain)
  c.grain=max(0,c.grain-c.pop)
  if(shortage){
   const refuge=links[i].find(q=>q.pop&&q.grain>q.pop*2&&q.pop<70)
   const displaced=refuge?min(3,shortage,c.pop-1):0
   if(displaced){g.displacements.push([c.k,refuge.k,displaced]);refuge.pop+=displaced;c.pop-=displaced;g.migrants+=displaced}
   if(shortage>displaced)c.pop=max(0,c.pop-Math.ceil((shortage-displaced)/6))
  }else if(c.grain>2*c.pop&&w.turn%4===0&&c.pop<min(88,c.depot.housing)){
   c.pop++
   if(c.skill<5&&w.turn%16===0&&c.grain>c.pop*3){c.skill++;c.grain-=8}
  }
 }
 climateMoves(g,links,w.turn)
 politics(w,links)
 govern(w,links)
 colonize(w,h)
 era(w,h,links)
 census(g)
 service(g,w.turn)
 chronicle(w)
}
function colonize(w,h){
 const g=w.globe,cities=g.cities
 // Seed a new district from one prosperous city per year.
 if(w.turn%4)return
 const origin=cities.find(c=>c.pop>=40&&c.grain>c.pop*3)
 if(!origin)return
 const ruins=cities.find(c=>!c.pop&&!c.highWater&&distance(origin.k,c.k)<(w.turn%40===0?Math.PI:.38)&&g.rain[c.k]>18)
 if(ruins){
  origin.pop-=8;origin.grain-=24;g.migrants+=8;g.displacements.push([origin.k,ruins.k,8])
  Object.assign(ruins,{pop:8,grain:24,water:45,nation:nation(origin),stress:0,restored:w.turn})
  return
 }
 if(cities.length>=120)return
 for(const d of [4,-4,384,-384,292,-292]){
  const k=origin.k+d
  if(!(h[k]>0&&h[k]<.65)||distance(origin.k,k)>.38||cities.some(c=>distance(c.k,k)<.15)||k===g.site)continue
  origin.pop-=8;origin.grain-=24;g.migrants+=8
  g.displacements.push([origin.k,k,8])
  cities.push({...settlement(k,cities.length,8),nation:nation(origin)});break
 }
}
