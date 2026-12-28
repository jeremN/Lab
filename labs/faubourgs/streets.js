'use strict'
// Reserve a house and its short approach on the dry side of a street.
// Sample by distance along the entire polyline, even on densely drawn curves.
function roadside(items,homes,tracks,ground,reachable){
 if(!homes.length||items.length>=1699)return
 const {hypot,min,max,abs}=Math
 const lines=[],streets=[],plots=[],courts=[]
 let length=0
 for(const o of items){
  if(!o.points){
   const radius=o.kind==='Maison'?hypot(o.w,o.d)/2:
    ['Arbre','Banc','Puits','Fleurs'].includes(o.kind)?.55*o.w:max(.8,o.w*1.35)
   plots.push([o.x,o.z,radius])
   continue
  }
  if(['Contour fermé','Cour libre'].includes(o.kind))courts.push(o.points)
  const isRoad=['Chemin','Pavés'].includes(o.kind)
  const segments=[]
  let total=0
  for(let i=1;i<o.points.length;i++){
   const [x,z]=o.points[i-1],[u,v]=o.points[i],d=hypot(u-x,v-z)
   if(!d)continue
   const edge={x,z,dx:(u-x)/d,dz:(v-z)/d,d,start:total,w:(o.w||.5)/2}
   lines.push(edge);segments.push(edge);total+=d
  }
  length+=total
  if(isRoad&&total>=3){
   const id=[...o.points[0],...o.points.at(-1)].map(n=>Math.round(n*100)/100).join(',')
   streets.push({segments,total,wear:tracks?.[id]||0})
  }
 }
 if(length>1996)return
 const inside=(x,z,path)=>{
  let hit=false
  for(let i=0,j=path.length-1;i<path.length;j=i++){
   const [a,b]=path[i],[u,v]=path[j]
   if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
 }
 let best,score=Infinity
 for(const {segments,total,wear} of streets){
  const sample=t=>{
   const e=segments.find(v=>v.start+v.d>=t)||segments.at(-1)
   return [e.x+e.dx*(t-e.start),e.z+e.dz*(t-e.start)]
  }
  let i=0
  for(let at=1.5;at<=total-1.5;at+=1.75){
   while(i<segments.length-1&&segments[i].start+segments[i].d<at)i++
   const e=segments[i],u=e.x+(at-e.start)*e.dx,v=e.z+(at-e.start)*e.dz
   if(e.w>1.3||ground(u,v)<.06)continue
   // Align the whole frontage with the street, even on short curved strokes.
   const [ax,az]=sample(at-1.42),[bx,bz]=sample(at+1.42),span=hypot(bx-ax,bz-az)
   if(span<2.32)continue
   const eFront={dx:(bx-ax)/span,dz:(bz-az)/span}
   for(const side of [-1,1]){
    const nx=-side*eFront.dz,nz=side*eFront.dx,gap=2.15+e.w
    const x=u+gap*nx,z=v+gap*nz
    if(abs(x)>15.8||abs(z)>15.8)continue
    let near=Infinity
    for(const h of homes)near=min(near,hypot(x-h.x,z-h.z))
    const cost=near-.35*wear
    if(near>11||cost>=score)continue
    if(plots.some(([a,b,r])=>hypot(a-x,b-z)<1.9+r))continue
    if(courts.some(p=>inside(x,z,p)))continue
    if(lines.some(l=>{
     const dx=x-l.x,dz=z-l.z,t=max(0,min(l.d,dx*l.dx+dz*l.dz))
     return hypot(dx-t*l.dx,dz-t*l.dz)<1.94+l.w
    }))continue
    const h=ground(x,z)
    let safe=true
    for(const a of [-1.52,0,1.52])for(const b of [-1.25,0,1.25]){
     const y=ground(x+a*eFront.dx+b*nx,z+a*eFront.dz+b*nz)
     if(y<.08||abs(h-y)>.4)safe=false
    }
    for(let d=.25;d<gap;d+=.25)if(ground(u+d*nx,v+d*nz)<.06)safe=false
    if(!safe)continue
    const plot={kind:'Habitat',x,z,w:1,a:Math.atan2(-nx,-nz),frontage:true}
    if(!homes.some(home=>reachable(home,plot)))continue
    score=cost
    best=[plot,{kind:'Chemin',w:.55,points:[[u,v],[x-nx*1.08,z-nz*1.08]]}]
   }
  }
 }
 return best
}
