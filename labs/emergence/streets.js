import {plan} from './fabric.js'
import {locationOf} from './links.js'
const {cos,sin,PI,hypot,min,max}=Math

// Build a closed route from adjoining developed blocks. Fillets stay inside
// the paved intersections and the same warp as the streets bends each lane.
export function circuit({blocks,point},side=1){
 const row=blocks.filter(p=>p.j===side).sort((a,b)=>a.i-b.i)
 if(!row.length)return null
 let strip=[],best=[]
 for(const parcel of row){
  if(strip.length&&parcel.i!==strip.at(-1).i+1)strip=[]
  strip.push(parcel)
  if(strip.length>best.length)best=strip
 }
 const left=best[0].x-.0052,right=best.at(-1).x+.0052
 const top=side*.0088-.0044,bottom=top+.0088
 const points=[]
 let length=0
 function node(x,y){
  const [u,v]=point(x,y),p=points.at(-1)
  if(p)length+=hypot(p.x-u,p.y-v)
  points.push({x:u,y:v,d:length})
 }
 const corners=[[left,top],[right,top],[right,bottom],[left,bottom]]
 const r=.00113
 function trim([x,y],[a,b]){
  const t=r/hypot(a-x,b-y)
  return [x+t*(a-x),y+t*(b-y)]
 }
 for(let i=0;i<4;i++){
  const corner=corners[i],next=corners[(i+1)%4]
  const [x,y]=corner,[a,b]=trim(corner,corners[(i+3)%4])
  const [u,v]=trim(corner,next),[p,q]=trim(next,corner)
  for(let j=0;j<8;j++){
   const t=j/8,s=1-t
   node(s*s*a+2*s*t*x+t*t*u,s*s*b+2*s*t*y+t*t*v)
  }
  const steps=Math.ceil(hypot(p-u,q-v)/.0012)
  for(let j=0;j<steps;j++)node(u+(p-u)*j/steps,v+(q-v)*j/steps)
 }
 node(...trim(corners[0],corners[3]))
 function sample(distance){
  const d=((distance%length)+length)%length
  let lo=0,hi=points.length-1
  while(hi-lo>1){
   const mid=(lo+hi)>>1
   if(points[mid].d>d)hi=mid
   else lo=mid
  }
  const a=points[lo],b=points[hi],t=(d-a.d)/(b.d-a.d)
  return {x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t}
 }
 return {length,points,sample}
}

export function streetTour(c,random,time){
 const layout=plan(c,random)
 const route=circuit(layout,1)||circuit(layout,-1)||circuit(layout,0)
 if(!route)return null
 const {lon,lat}=locationOf(c.k)
 const u=cos(layout.axis),v=sin(layout.axis)
 function position(d){
  const {x,y}=route.sample(d)
  return {lon:lon+(x*u-y*v)/cos(lat),lat:lat+x*v+y*u}
 }
 return t=>{
  const d=.0035+(t-time)*.00265
  return {...position(d),ahead:position(d+.0028)}
 }
}

// Minimise grade changes at the scale of a cutting. A ridge can bury the
// carriageway, while a ravine carries the deck on piers. Keep both gates.
export function grade(heights){
 const n=heights.length
 return heights.map((h,i)=>{
  const reach=min(i,n-1-i,10)
  let deck=h
  if(reach>=4){
   const span=(heights[i-reach]+heights[i+reach])*.5
   deck=h+max(-.006,min(.004,span-h))*min(1,(reach-3)/3)
  }
  return {deck,tunnel:h-deck>.00118,viaduct:deck-h>.00097}
 })
}

// Two stops per lap. Compress the same arc-length parameter for every
// participant so following traffic queues behind a stopped bus.
export function trafficDistance(time,length,offset,direction,congestion=0,transit=false){
 const speed=.0042*(1-congestion*.007)
 const turns=(time*speed*direction/length+offset)*2
 const lap=Math.floor(turns),phase=turns-lap
 const dwell=transit?.075:0
 const t=Math.max(0,(phase-dwell)/(1-dwell))
 const braking=transit?1:.18+.007*congestion
 return (lap+t-braking*sin(2*PI*t)/(2*PI))*length*.5
}
