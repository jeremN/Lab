import {delta,index} from './freight.js'
import {invalidate} from './watershed.js'
const {min,max,round,floor,sin,cos}=Math
const bounded=v=>round(max(0,min(100,v)))
export function wild(g,h,temp){
 const b=g.waterways
 const e=g.life??={herds:Array(h.length).fill(0),wolves:Array(h.length).fill(0),diversity:Array(h.length).fill(0)}
 const cities=new Map(g.cities.filter(c=>c.pop).map(c=>[c.k,c]))
 let barren=0,count=0
 for(let i=0;i<h.length;i++){
  if(h[i]<=0)continue
  const city=cities.get(i),t=temp(i),cover=b.cover
  const pressure=city?1+floor((city.depot?.blocks||0)/4):0
  const protectedLand=g.directives?.[i]==='reserve'
  cover[i]=bounded(cover[i]+(protectedLand?5:-pressure))
  if(city&&g.directives?.[i]==='restore'&&city.depot?.steel>=1&&city.grain>=city.pop+2&&cover[i]<94){
   city.depot.steel--;city.grain-=2;city.reclaimed=(city.reclaimed||0)+1
   for(const j of [i,index(i%96-1,floor(i/96)),index(i%96+1,floor(i/96)),i-96,i+96]){
    if(h[j]>0)cover[j]=bounded(cover[j]+(j===i?12:5))
   }
   city.soil=min(100,city.soil+7)
  }
  const capacity=bounded(.74*cover[i]+min(24,g.rain[i])-.75*max(0,Math.abs(t-16)-8)-.14*(g.currents?.haze[i]||0))
  const grazers=e.herds[i],hunters=e.wolves[i]
  e.herds[i]=bounded(grazers+.19*(capacity-grazers)-hunters*.13)
  e.wolves[i]=bounded(hunters+.17*(grazers*.39-hunters))
  if(grazers>60&&cover[i]>0)cover[i]--
  e.diversity[i]=bounded(.53*cover[i]+.37*e.herds[i]+.6*e.wolves[i]-pressure)
  const desert=cover[i]<14&&t>15&&g.rain[i]<23
  if(desert)barren++
  if(city){
   city.desert=desert
   city.soil=min(100,max(25,city.soil+(desert?-4:e.diversity[i]>65?2:0)))
  }
  count++
 }
 e.desert=round(100*barren/max(1,count))
}
function faults(w,h){
 const result=[]
 // Stress concentrates on the boundaries of six moving plate domains.
 for(let y=5;y<43;y++)for(let x=0;x<96;x++){
  const phase=x*Math.PI/16+.74*sin(y*.26+w.origin)
  if(Math.abs(sin(phase))<.095)result.push(index(x,y))
 }
 return result.map(k=>({k,stress:(w.origin+17*k)%80}))
}
export function tectonics(w,h){
 const g=w.globe
 const geo=g.tectonics??={faults:faults(w,h),levels:{},revision:0,events:[]}
 geo.events=geo.events.filter(e=>w.turn-e.turn<3)
 for(const point of geo.faults)point.stress+=1+(point.k%7)*.15
 if(w.turn%9||!geo.faults.length)return
 const kind=['tsunami','séisme','éruption'][floor(w.turn/9)%3]
 const candidates=geo.faults.filter(p=>kind==='tsunami'?h[p.k]<0:h[p.k]>.04)
 if(!candidates.length)return
 const epicenter=candidates.reduce((a,b)=>a.stress>b.stress?a:b)
 const k=epicenter.k,x=k%96,y=floor(k/96)
 epicenter.stress=0
 const intensity=3+(k+w.turn)%4
 for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++){
  const p=index(x+i,y+j),s=max(0,1-Math.hypot(i,j)/2.4)
  if(!s)continue
  const rise=kind==='éruption' ? .24:kind==='tsunami'?-.06:i<0?-.055:.055
  const z=h[p]+rise*s
  // Keep the coastline stable so existing ports and the Val remain reachable.
  h[p]=h[p]>0?min(1.38,max(.002,z)):max(-1.38,min(-.002,z))
  geo.levels[p]=h[p]
  if(g.waterways&&kind==='éruption')g.waterways.cover[p]=bounded(g.waterways.cover[p]-70*s)
 }
 geo.revision++
 invalidate(h)
 let affected=0
 for(const c of g.cities){
  if(!c.pop||kind==='tsunami'&&!c.port)continue
  const d=Math.hypot(delta(c.k%96,x)*cos((y/48-.5)*Math.PI),floor(c.k/96)-y)
  if(d>intensity*(kind==='tsunami'?2:1))continue
  affected++
  const loss=c.known?.includes(4)?1:2
  c.grain=max(0,c.grain-loss*intensity)
  c.soil=max(25,c.soil-6)
  if(c.depot)c.depot.damage=min(c.depot.blocks,c.depot.damage+loss)
  c.shock=w.turn
 }
 geo.events.push({kind,k,turn:w.turn,intensity,affected})
 g.orbit.news.unshift('G'+w.turn+' · '+kind+' · '+affected+' cités touchées')
 g.orbit.news.length=min(8,g.orbit.news.length)
}
