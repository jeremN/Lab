import {drainage} from './watershed.js'
import {delta} from './freight.js'

const {PI,sin,cos,min,max,floor}=Math
const unit=PI/48
// Work in cell coordinates and keep unwrapped longitudes for rasterisation.
// No simulation RNG is consumed by either the river course or the relief.
export function channels(h,cities=[]){
 const {order,down}=drainage(h)
 const area=new Uint16Array(h.length),up=new Int16Array(h.length).fill(-1),streams=[]
 const dams=new Set(cities.filter(c=>c.pop&&c.dam).map(c=>c.k))
 for(const k of order){
  area[k]++
  const j=down[k]
  if(j>=0){
   if(up[j]<0||area[k]>area[up[j]])up[j]=k
   area[j]+=area[k]
  }
 }
 // Headwaters become visible above the tree line or after a confluence.
 // Follow every selected tributary all the way to its outlet or inland lake.
 const active=new Set()
 for(const k of order){
  const j=down[k],dam=dams.has(k)
  if(j<0||(!dam&&!active.has(k)&&area[k]<5&&(h[k]<.5||area[k]<2)))continue
  active.add(j)
  const x=k%96,y=floor(k/96)+.5
  const dx=delta(j%96,x),dy=floor(j/96)-floor(y)
  const width=min(2.36,.42+.31*Math.sqrt(area[k]))
  const coast=h[j]<=0
  const end=coast?h[k]/(h[k]-h[j]):1
  const outlet=coast?min(1,end+.08):1
  const run=dx?cos((y-24)*unit):1
  const gate=.037/(unit*run)
  const course=[]
  for(let n=0;n<=12;n++){
   const t=n*max(outlet,dam?min(1,gate+.1):0)/12
   const bend=dam?0:sin(t*PI)*(.121*sin(k*53+t*4)+.036*sin(k+t*12))
   course.push([x+t*dx-dy*bend,y+t*dy+dx*bend])
  }
  const source=[]
  if(!active.has(k)&&up[k]>=0){
   // Fade the river towards the largest feeder in the higher cell.
   const ax=delta(up[k]%96,x),ay=floor(up[k]/96)-floor(y)
   for(let n=0;n<=9;n++){
    const t=n/12,bend=.086*sin(t*7)*cos(k)
    source.push([x+t*ax-bend*ay,y+t*ay+bend*ax])
   }
  }
  const arms=[]
  if(coast&&area[k]>=6&&end>.18){
   // Fan out from a shared point on the lower course, just above the sea.
   const start=floor(7*end/outlet)
   for(const side of [-1,1]){
    const fork=course.slice(start).map(([a,b],n)=>{
     const t=n/(12-start),s=side*t*t*.36
     return [a-dy*s+dx*t*.15,b+dx*s+dy*t*.15]
    })
    arms.push(fork)
   }
  }
  const pool=dam&&gate<1?[[x+dx*gate*.64,y+dy*gate*.64],[x+dx*gate,y+dy*gate]]:null
  streams.push({k,j,course,source,arms,pool,width})
 }
 return streams
}

// A small field evaluated by both the sphere vertices and the buildings,
// so trees and houses sit at the same elevation after tectonic events.
const W=576,H=W/2
export function carve(streams){
 const field=new Float32Array(W*H)
 for(const {course,width} of streams)for(const [x,y] of course){
  const u=x*6,v=y*6,r=1.3+width*.52
  for(let j=max(0,floor(v)-2);j<=min(H-1,floor(v)+3);j++)
   for(let i=floor(u)-2;i<=floor(u)+3;i++){
    const strength=1-((u-i)**2+(v-j)**2)/(r*r)
    const p=(i+W)%W+j*W
    if(field[p]<strength)field[p]=strength
   }
 }
 return (u,v)=>{
  const x=u*W,y=max(0,min(H-1,v*H)),a=x-floor(x),b=y-floor(y)
  const i=(floor(x)%W+W)%W,j=floor(y)*W,next=min(j+W,W*(H-1)),right=(i+1)%W
  return ((1-a)*field[i+j]+a*field[right+j])*(1-b)+((1-a)*field[i+next]+a*field[right+next])*b
 }
}
export function elevation(u,v,h,valley){
 if(h<=0)return 1
 const a=u*2*PI
 const fold=sin(a*28+sin(v*103))*cos(141*v+sin(a*19))
 const ridge=1-Math.abs(fold)
 const tooth=sin(a*84+sin(v*184))*cos(v*247)
 const shelf=max(0,cos(a*13+3*sin(v*46))*.69+sin(v*117+a*24)*.46)
 const cliff=.0046*shelf*min(1,h/.065)**2
 const high=max(0,h-.32)*(.05*ridge*ridge+.011*tooth)
 const relief=(.026*h+high+cliff)*(1-valley*(.15+.23*min(1,h*2)))
 return 1+min(.059,relief)*min(1,v*32,(1-v)*32)
}
