import {relayNetwork} from './relais.js?v=240'
import {yieldOf} from './charter.js'
import {chronicleEvent as log} from './commonwealth.js'
import {link} from './industry.js'
import {nation,pact,affinity,peoples,knows} from './commonwealth.js'
export {nation,pact,affinity,peoples}
const {max,min,ceil,floor,round}=Math
export const colors=['#76cafa','#ffd17a','#b997ff','#50dfd6','#afe786','#ff947d']
export const labs=['Hydrologie','Agronomie','Énergie']
export function policy(g,c){
 return g.directives?.[c.k]||'auto'
}
export function infrastructure(w,links){
 const g=w.globe
 g.relations??={}
 let emissions=0
 const relays=relayNetwork(g)
 for(const c of g.cities){
  c.nation=nation(c)
  c.policy=policy(g,c)
  if(!c.pop){c.power=null;continue}
  c.lab=c.dam||c.water<30?0:c.skill>1?2:1
  const demand=ceil(c.pop/4)+floor(c.depot.blocks/4)+(c.trial?2:0)
  const hydro=c.dam?min(12,2+floor(c.runoff/6)):0
  const solar=(relays.get(c.k)?.solar||0)+yieldOf(g,c,1)+(knows(g,c,2)?3:0)+max(1,round((100-g.rain[c.k])/15))+(c.policy==='clean'?5:0)+(c.known?.includes(5)?3:0)
  const fuel=c.policy==='clean'?0:min(9,ceil(c.pop/6),c.depot.oil*5)
  c.depot.oil-=ceil(fuel/5)
  const total=hydro+solar+fuel
  c.power={demand,hydro,solar,fuel,total,balance:total-demand,imported:0}
  emissions+=fuel
 }
 for(const [i,c] of g.cities.entries()){
  if(!c.pop)continue
  const p=c.power
  for(const other of links[i]){
   if(!other.pop||affinity(g,c,other)<-12)continue
   const n=min(link(g,c.k,other.k)?.grid?8:2,max(0,-p.balance),max(0,other.power.balance))
   p.balance+=n;p.imported+=n;other.power.balance-=n
  }
 }
 const stored=(g.carbon||0)+emissions*.35
 g.absorbed=min(round(stored),round((g.carbon||0)*.019+(g.currents?.sinks||0)*.012))
 g.carbon=min(4500,max(0,round(stored)-g.absorbed))
 g.emissions=emissions
}
export function politics(w,links){
 const g=w.globe
 for(const [i,c] of g.cities.entries()){
  if(!c.pop)continue
  const rival=links[i]?.find(d=>d.pop&&nation(d)!==nation(c))
  if(!rival)continue
  const id=pact(c.nation,rival.nation)
  const pressure=c.grain<c.pop||c.flood
  g.relations[id]=max(-30,min(30,(g.relations[id]||0)+(pressure?-2:1)))
  if(w.turn%8===0&&pressure&&rival.pop>2*c.pop&&g.relations[id]<0){
   c.nation=rival.nation
   log(w,c.name+' rejoint '+peoples[c.nation])
  }
 }
 const o=g.orbit
 o.fleet??=[]
 o.launched=null
 if(w.turn%8===0&&o.fleet.length<8){
  const site=g.cities.filter(c=>c.pop>=24&&c.power?.balance>=0&&c.grain>c.pop*2+10&&c.known?.length)
   .sort((a,b)=>b.grain-a.grain)[0]
  if(site){
   const id=o.fleet.length+1,station=id%4===0
   site.grain-=10
   o.launched=site.k
   o.fleet.push({id,station,phase:site.k%96,base:site.k})
   log(w,site.name+' · lancement '+(station?'de la station':'du satellite')+' '+id)
  }
 }
}
export function chronicle(w){
 const g=w.globe,cities=g.cities.filter(c=>c.pop)
 const sum=f=>cities.reduce((n,c)=>n+f(c),0)
 const record={turn:w.turn,pop:sum(c=>c.pop),cities:cities.length,energy:sum(c=>c.power?.total||0),
  demand:sum(c=>c.power?.demand||0),grain:sum(c=>c.harvest),cargo:g.routes.reduce((n,r)=>n+r[2],0),
  flood:sum(c=>+!!c.flood),carbon:g.carbon,science:sum(c=>c.known?.length||0),space:g.orbit.fleet.length,
  roads:Object.values(g.roads||{}).filter(l=>l.level).length,
  steel:sum(c=>c.depot?.steel||0),desert:g.life?.desert||0,
  bases:g.space?.bases.length||0,discoveries:g.societies?.reduce((n,s)=>n+s.tech.length,0)||0,
  nations:peoples.map((_,i)=>sum(c=>nation(c)===i?c.pop:0))}
 g.archive??=[]
 g.archive.push(record)
 if(g.archive.length>96)g.archive.shift()
}
