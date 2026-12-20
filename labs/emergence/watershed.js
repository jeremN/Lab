import {index,delta} from './freight.js'
const {min,max,round,floor}=Math
const graph=new WeakMap()
// Strictly downhill edges give a single pass in altitude order, even at the date line.
export function invalidate(h){graph.delete(h)}
export function drainage(h){
 if(graph.has(h))return graph.get(h)
 const order=[],down=new Int16Array(h.length).fill(-1)
 for(let i=0;i<h.length;i++){
  if(h[i]<=0)continue
  order.push(i)
  let low=h[i]
  for(const [dx,dy] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const j=index(i%96+dx,floor(i/96)+dy)
   if(h[j]<low){low=h[j];down[i]=j}
  }
 }
 order.sort((a,b)=>h[b]-h[a])
 const network={order,down}
 graph.set(h,network)
 return network
}
export function basins(g,h){
 if(!g.waterways||g.waterways.snow?.length!==h.length){
  const blank=()=>Array(h.length).fill(0)
  g.waterways={snow:blank(),lake:blank(),flow:blank(),cover:Array(h.length).fill(54),storms:[]}
 }
 return g.waterways
}
export function runoff(w,h,temp){
 const g=w.globe,b=basins(g,h),{order,down}=drainage(h)
 const {snow,lake,flow,cover}=b
 flow.fill(0)
 b.storms=[]
 // Two independent travelling pressure systems, with a quiet interval.
 for(let j=0;j<2;j++){
  const age=(w.turn+j*4)%11
  if(age>7)continue
  const x=(w.origin+31*j+3*w.turn)%96,y=round(23+9*Math.sin(w.turn*.22+4*j))
  const cyclone=h[index(x,y)]<0&&temp(index(x,y))>18
  b.storms.push({x,y,cyclone})
  for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){
   const k=index(x+dx,y+dy),rain=max(0,1-Math.hypot(dx,dy)/4)*(cyclone?65:41)
   g.rain[k]=min(100,round(g.rain[k]+rain))
  }
 }
 const towns=new Map(g.cities.filter(c=>c.pop).map(c=>[c.k,c]))
 for(const i of order){
  const t=temp(i),rain=g.rain[i],c=towns.get(i)
  const melt=min(snow[i],max(0,round(t*3)))
  snow[i]=min(600,snow[i]-melt+(t<0?rain:0))
  const wet=(t<0?0:rain)+melt
  const incoming=flow[i]+max(0,wet-24)
  const dam=!!c&&(g.directives?.[i]==='water'||c.pop>=32&&c.skill>=1)&&down[i]>=0
  const cap=down[i]<0?220:dam?110:0
  const pool=max(0,lake[i]-max(1,round(t*.15)))+incoming
  const retained=min(cap,pool)
  const release=dam?min(retained,wet<24?16:4):0
  lake[i]=retained-release
  flow[i]=pool-retained+release
  if(down[i]>=0&&h[down[i]]>0)flow[down[i]]+=flow[i]
  const flood=flow[i]>145||lake[i]>=215
  cover[i]=max(0,min(100,cover[i]+(flood?-6:t<-6?0:wet<17?-4:wet>32?2:0)))
  if(c){
   if(dam)c.spillway=Math.atan2(floor(down[i]/96)-floor(i/96),delta(down[i]%96,i%96))
   c.dam=dam;c.flood=flood;c.runoff=flow[i]
   c.supply=wet+min(28,round(flow[i]*.25))+min(10,floor(lake[i]/8))
   c.storm=b.storms.some(s=>Math.hypot(delta(i%96,s.x),floor(i/96)-s.y)<3)
  }
 }
}
