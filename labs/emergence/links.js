import {delta} from './freight.js'
import {plan} from './fabric.js'

const {PI,cos,sin,hypot,floor,max,min}=Math
const unit=PI/48
export const locationOf=k=>({lon:k%96*unit,lat:(floor(k/96)+.5)*unit-PI/2})
const clamp=x=>max(0,min(1,x))

// The same endpoint as the local asphalt mesh, projected from the city's
// tangent plane. Choose an outward-facing junction, not a city-centre chord.
export function exits(c,random){
 const {axis,roads}=plan(c,random),{lon,lat}=locationOf(c.k)
 const points=[]
 for(const {x,y,length,angle} of roads)for(const d of [-.5,.5]){
  const u=x+d*length*cos(angle),v=y+d*length*sin(angle)
  const east=u*cos(axis)-v*sin(axis),south=u*sin(axis)+v*cos(axis)
  points.push({lon:lon+east/cos(lat),lat:lat+south,east,south})
 }
 return points
}
export function linePath(l,towns,random,cache=new Map()){
 const start=locationOf(l.a),end=locationOf(l.b)
 end.lon=start.lon+unit*delta(l.b%96,l.a%96)
 const dx=(end.lon-start.lon)*cos((start.lat+end.lat)/2),dy=end.lat-start.lat
 const length=hypot(dx,dy)
 if(length<.0001)return []
 function gate(k,origin,sign){
  const c=towns.get(k)
  if(!c?.pop)return origin
  if(!cache.has(k))cache.set(k,exits(c,random))
  let best=-Infinity,selected=origin
  for(const p of cache.get(k)){
   const along=sign*(p.east*dx+p.south*dy)/length
   const deviation=Math.abs(p.south*dx-p.east*dy)/length
   if(along>length*.41)continue
   const score=along-deviation*.72
   if(score>best){
    best=score
    selected={lon:origin.lon+p.east/cos(origin.lat),lat:p.lat}
   }
  }
  return selected
 }
 const a=gate(l.a,start,1),b=gate(l.b,end,-1)
 const east=(b.lon-a.lon)*cos((a.lat+b.lat)/2),south=b.lat-a.lat,dist=hypot(east,south)
 if(dist<.0001)return []
 // A mild, deterministic bend keeps the railway clear of the straight
 // line between city centres. Sample finely over the coastal approaches.
 const steps=min(640,max(6,Math.ceil(dist/.004)))
 const bow=min(.018,dist*.073)*((l.a+l.b)%2?1:-1)
 return Array.from({length:steps+1},(_,i)=>{
  const t=i/steps,u=sin(t*PI)*bow/dist
  const lat=a.lat+t*(b.lat-a.lat)+u*east
  return {lon:a.lon+t*(b.lon-a.lon)-u*south/cos(lat),lat}
 })
}

// A line may have no freight this season. Passenger service still runs,
// with longer station stops than on a busy corridor.
export function shuttle(length,id,time,active){
 const spacing=.00227
 const cars=min(active?6:4,max(1,floor(length*.57/spacing)))
 const half=(cars-1)*spacing*.5
 const run=max(0,length-2*half-.0032)
 const dwell=active?1.6:2.8
 const duration=max(3,run/(active?.016:.011))
 const leg=duration+dwell
 const clock=(time+(id%47)*.67)%(2*leg)
 const progress=clamp(((clock%leg)-dwell)/duration)
 const direction=clock<leg?1:-1
 const u=progress-Math.sin(progress*2*PI)/(2*PI)*.57
 return {cars,spacing,direction,distance:half+.0016+run*(direction===1?u:1-u)}
}

export function portTraffic(g,k){
 const summary={inbound:0,outbound:0}
 for(const rows of [g.routes||[],g.freight||[],g.logistics?.ships||[]])for(const [a,b,n] of rows){
  if(a===k)summary.outbound+=n
  if(b===k)summary.inbound+=n
 }
 return summary
}
export function prosperity(c){
 if(!c?.pop)return 0
 const d=c.depot||{}
 const supply=clamp((c.grain??0)/(c.pop*2.5))
 const housing=clamp(((d.housing||24)/c.pop-.55)/.7)
 const utility=clamp(1+min(0,c.power?.balance??0)/max(1,c.power?.demand||1))
 const industry=clamp(((d.output||0)*6+(d.steel||0))/24)
 const damage=clamp((d.damage||0)/max(1,d.blocks||0))
 return Math.round(100*clamp(.34*supply+.22*housing+.24*utility+.20*industry-.49*damage-(c.flood?.14:0)))
}
export const tier=score=>score>=73?'Florissante':score>=48?'Stable':'Fragile'
