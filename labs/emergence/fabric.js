// Plan streets in a tangent plane. A smooth warp shared by roads and parcels
// gives each settlement a repeatable street pattern as its population grows.
export function plan(c,random){
 const rand=random(c.k+107),{sin,cos,PI}=Math
 const axis=c.port?.angle??rand()*PI
 const bend=(rand()-.5)*.49,phase=rand()*6.28,skew=(rand()-.5)*.44
 const spread=.78+rand()*.32
 function point(x,y){
  return [x+.0028*(sin(y*96+phase)-sin(phase))+y*skew,
   (y+.0031*(cos(114*x+phase)-cos(phase))+bend*x)*spread]
 }
 const blocks=[],roads=[],seen=new Set()
 function street(x,y,dx,dy){
  const key=[Math.round(x*1e4),Math.round(y*1e4),dx>0].join()
  if(seen.has(key))return
  seen.add(key)
  const n=3
  for(let j=0;j<n;j++){
   const [u,v]=point(x+dx*j/n,y+dy*j/n),[a,b]=point(x+dx*(j+1)/n,y+dy*(j+1)/n)
   roads.push({x:(u+a)/2,y:(v+b)/2,length:Math.hypot(u-a,v-b),angle:Math.atan2(b-v,a-u),avenue:Math.abs(dx?y:x)<.005})
  }
 }
 for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
  const x=i*.0104,y=j*.0088,[u,v]=point(x,y)
  const coast=c.port&&u>c.port.dist*PI/48-.005
  if(coast||(!i&&!j))continue
  const bias=1+.39*rand()
  blocks.push({x,y,i,j,score:Math.hypot(x,y*1.14)*bias+.28*Math.abs(y-x*skew),key:(i+5)*11+j+5})
 }
 blocks.sort((a,b)=>a.score-b.score)
 const core=Math.max(3,Math.ceil(c.pop*.31)),outskirts=Math.max(0,(c.depot?.blocks||0)-(c.depot?.damage||0))
 blocks.length=Math.min(50,blocks.length,core+outskirts*2)
 for(const b of blocks){
  const {x,y}=b
  for(const s of [-1,1]){
   street(x-.0052,y+s*.0044,.0104,0)
   street(x+s*.0052,y-.0044,0,.0088)
  }
  b.outskirts=blocks.indexOf(b)>=core
 }
 // Reserve a strip on the inland edge, clear of the warped city grid.
 const runway=Math.min(...blocks.map(p=>point(p.x,p.y)[0]))-.012
 return {axis,blocks,roads,point,spread,runway}
}
