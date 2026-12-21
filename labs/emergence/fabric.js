import {targetLots} from './urbanism.js'
// Plan streets in a tangent plane. A smooth warp shared by roads and parcels
// gives each settlement a repeatable street pattern as its population grows.
export function cityRandom(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
export function plan(c,random=cityRandom){
 const rand=random(c.k+107),{sin,cos,PI}=Math
 const urban=c.urban
 const axis=c.port?.angle??urban?.axis??rand()*PI
 const along=(urban?.gx||0)*cos(axis)+(urban?.gy||0)*sin(axis)
 const across=(urban?.gy||0)*cos(axis)-(urban?.gx||0)*sin(axis)
 const heading=(urban?.route??axis)-axis
 const warp=Math.min(1,Math.hypot(along,across)*3)
 const bend=(rand()-.5)*.49,phase=rand()*6.28,skew=(rand()-.5)*.44
 const spread=.78+rand()*.32
 function point(x,y){
  const curve=.00245*warp*(sin(86*(x*along+y*across)+phase)-sin(phase))
  // The secondary winding runs along the contour. It vanishes at the
  // civic square, keeping both stations and the centre anchored.
  const winding=.00184*(sin(54*(x*cos(heading)+y*sin(heading))+phase)-sin(phase))
  return [x+curve*across-winding*sin(heading)+.0028*(sin(y*96+phase)-sin(phase))+y*skew,
   (y-curve*along+winding*cos(heading)+.0031*(cos(114*x+phase)-cos(phase))+bend*x)*spread]
 }
 const blocks=[],roads=[],seen=new Set()
 function street(x,y,dx,dy){
  const key=[Math.round(x*1e4),Math.round(y*1e4),dx>0].join()
  if(seen.has(key))return
  seen.add(key)
  const n=Math.abs(dx?y:x)<.005?5:3
  for(let j=0;j<n;j++){
   const [u,v]=point(x+dx*j/n,y+dy*j/n),[a,b]=point(x+dx*(j+1)/n,y+dy*(j+1)/n)
   roads.push({part:j,x:(u+a)/2,y:(v+b)/2,length:Math.hypot(u-a,v-b),angle:Math.atan2(b-v,a-u),avenue:Math.abs(dx?y:x)<.005})
  }
 }
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  const x=i*.0104,y=j*.0088,[u,v]=point(x,y)
  const coast=c.port&&u>c.port.dist*PI/48-.005
  if(coast||(!i&&!j))continue
  const slope=Math.abs(u*along+v*across)
  const detour=Math.abs(v*cos(heading)-u*sin(heading))
  const bias=.78+.57*rand()
  blocks.push({x,y,i,j,score:Math.hypot(x,y*1.14)*bias+.6*detour+2.6*slope,key:(i+5)*11+j+5})
 }
 blocks.sort((a,b)=>a.score-b.score)
 // Extend from the common square along affordable contours and outward
 // routes. Growth never reorders existing parcels or creates isolated pads.
 const count=(c.projects?.length||0)+(urban?urban.size+Number(urban.job?.kind==='build'):targetLots(c))
 const left=blocks.splice(0),reached=new Uint8Array(121)
 const expose=key=>{
  if(key%11)reached[key-1]=1
  if(key%11<10)reached[key+1]=1
  if(key>=11)reached[key-11]=1
  if(key<110)reached[key+11]=1
 }
 expose(60)
 while(blocks.length<count){
  const next=left.findIndex(b=>reached[b.key])
  if(next<0)break
  const b=left.splice(next,1)[0]
  expose(b.key)
  blocks.push(b)
 }
 // Reserve sites before allocating the remaining public buildings.
 const free=new Set(blocks)
 for(const i of c.projects||[]){
  const lot=blocks.find(b=>b.key===c.sites?.[i]&&free.has(b))
  if(lot){lot.publicWork=i;free.delete(lot)}
 }
 const edge=[...free]
 for(const i of [...(c.projects||[])].reverse()){
  if(edge.length&&!blocks.some(b=>b.publicWork===i))edge.pop().publicWork=i
 }
 const core=Math.max(3,Math.ceil(c.pop*.31))
 const living=34+Math.min(24,(c.grain||0)*8/Math.max(1,c.pop))+Math.min(22,(c.firm?.fund||0)/35)
 for(const [index,b] of blocks.entries()){
  const {x,y}=b
  for(const s of [-1,1]){
   street(x-.0052,y+s*.0044,.0104,0)
   street(x+s*.0052,y-.0044,0,.0088)
  }
  b.outskirts=index>=core
  b.heritage=index<3
  b.commerce=urban?.retail.includes(index)??false
  b.age=urban?.ages?.[index]||0
  b.phase=urban?.job?.index===index?urban.job.kind:null
  b.stage=b.phase?(urban.job.step+1)/4:0
  b.wealth=Math.round(Math.min(100,Math.max(0,living-Math.min(24,b.age/3)+19*sin(b.key*15+c.k)+
   (b.heritage?9:b.outskirts?-12:0)+(urban?.renewed.includes(index)?17:0)-(c.depot?.damage||0)*4)))
 }
 // Reserve a strip on the inland edge, clear of the warped city grid.
 const runway=Math.min(...blocks.map(p=>point(p.x,p.y)[0]))-.012
 return {axis,blocks,roads,point,spread,runway}
}
