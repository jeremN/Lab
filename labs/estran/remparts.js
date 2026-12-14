'use strict'
// Clip decorative details only. Foundations still reach the centre of
// the joint, including on slopes and when the neighbouring piece is erased.
function joints(items){
 const walls=items.filter(o=>o.kind==='wall'),towers=items.filter(o=>o.kind==='tower')
 const trim=new Map()
 trim.links=stairLinks(items)
 trim.arrivals=new Map()
 trim.corners=new Map()
 for(const [o,link] of trim.links){
  link.index=items.indexOf(o);link.support=items.indexOf(link.q)
  const list=trim.arrivals.get(link.q)||[]
  list.push([link.at,o.size/link.q.size])
  trim.arrivals.set(link.q,list)
 }
 for(const [index,w] of walls.entries()){
  const c=cos(w.angle),s=sin(w.angle),half=(w.len||1.8)/2
  const cuts=[]
  for(const t of towers){
   const dx=t.x-w.x,dz=t.z-w.z,r=t.size*.68
   const across=dx*s+dz*c,along=dx*c-dz*s
   if(Math.abs(across)>=r)continue
   const span=Math.sqrt(r*r-across*across)
   if(Math.abs(along)<half*w.size+span)cuts.push([(along-span)/w.size,(along+span)/w.size])
  }
  // Remove duplicate parapets over a common run and crossing walls.
  for(let j=0;j<index;j++){
   const q=walls[j],dx=q.x-w.x,dz=q.z-w.z
   const along=(dx*c-dz*s)/w.size,offset=(dx*s+dz*c)/w.size
   const scale=q.size/w.size,r=(q.len||1.8)*scale/2
   if(Math.abs(along)>half+r+.6||Math.abs(offset)>r+.6)continue
   const k=sin(q.angle-w.angle),u=cos(q.angle-w.angle)
   if(Math.abs(k)<.025){
    if(Math.abs(offset)<.085&&Math.abs(along)<half+r-.01)cuts.push([along-r,along+r])
   }else if(Math.abs(k)>.4&&Math.abs(offset/k)<r-.12){
    const x=along+offset*u/k,span=.26*scale*(q.thick||1)/Math.abs(k)
    if(Math.abs(x)<half-.12)cuts.push([x-span,x+span])
   }
  }
  // At a T the continuous parapet takes priority. At a corner the
  // earlier segment keeps the corner stone.
  for(const sign of [-1,1]){
   const x=w.x+sign*c*half*w.size,z=w.z-sign*s*half*w.size
   for(let j=0;j<walls.length;j++){
    const other=walls[j]
    if(other===w)continue
    const dx=x-other.x,dz=z-other.z
    if(Math.abs(dx)+Math.abs(dz)>(other.len||1.8)*other.size+.4)continue
    const cross=Math.abs(sin(other.angle-w.angle))
    if(cross<.4)continue
    const u=cos(other.angle),v=sin(other.angle)
    if(Math.abs(dx*v+dz*u)>.12)continue
    const inside=(other.len||1.8)*other.size/2-Math.abs(dx*u-dz*v)
    if(inside<-.05||inside<.11&&j>index)continue
    if(inside<.11&&!cuts.some(([a,b])=>sign*half>=a&&sign*half<=b)){
     const corners=trim.corners.get(w)||new Set()
     corners.add(sign*half);trim.corners.set(w,corners)
    }
    const span=.26*other.size*(other.thick||1)/(cross*w.size)
    cuts.push(sign<0?[-half,-half+span]:[half-span,half])
   }
  }
  if(cuts.length)trim.set(w,cuts)
 }
 return trim
}
function archTop(){
 const shape=new T.Shape()
 shape.moveTo(-1,0)
 for(let i=1;i<=24;i++)shape.lineTo(-cos(i*PI/24),sin(i*PI/24))
 shape.lineTo(1,1.58);shape.lineTo(-1,1.58);shape.closePath()
 return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false})
}
function masonry(g,o,m,ghost){
 const half=(o.len||1.8)/2,holes=ghost?[]:sea.passages?.get(o)||[]
 const cuts=ghost?[]:parapets.get(o)||[]
 const arrivals=ghost?[]:parapets.arrivals.get(o)||[]
 for(const x of ghost?[]:parapets.corners.get(o)||[]){
  cylinder(g,m(gold),x,.37,0,.28,1.18)
  cylinder(g,m(cream),x,.95,0,.316,.174)
  if(o.teeth!==0)cylinder(g,m(cream),x,1.13,0,.186,.215)
 }
 const bases=g.userData.bases=[]
 function pier(left,right){
  const len=right-left,mid=(left+right)/2
  bases.push(box(g,m(gold),mid,.37,0,len,1.18,.47))
  const start=g.children.length
  rampart(g,o,m,len)
  for(let i=start;i<g.children.length;i++)g.children[i].position.x+=mid
 }
 let left=-half
 for(const [a,b] of holes){
  pier(left,a)
  const mid=(a+b)/2,r=(b-a)/2
  part(g,geo('vault',archTop),m(gold),mid,.42,-.235,r,.34,.47)
  for(let i=0;i<11;i++){
   const angle=(i+.5)*PI/11
   const x=mid+(r+.046)*cos(angle),y=.42+.39*sin(angle)
   const width=hypot((r+.046)*sin(angle),.39*cos(angle))*.274
   box(g,m(i===5?cream:brick),x,y,0,width,i===5?.155:.103,.525).rotation.z=Math.atan2(-.39*cos(angle),(r+.046)*sin(angle))
  }
  for(const x of [a-.062,b+.062]){
   box(g,m(brick),x,.18,0,.115,.49,.52)
   box(g,m(cream),x,.41,0,.165,.082,.56)
  }
  left=b
 }
 pier(left,half)
 function crown(a,b){
  const len=b-a
  if(len<.01)return
  box(g,m(cream),(a+b)/2,.95,0,len,.16,.53)
  const count=Math.ceil((o.teeth??1)*len/.43)
  for(let i=0;i<count;i++){
   const x=a+len*(i+.5)/count
   if(!arrivals.some(([u,r])=>Math.abs(x-u)<r*.48+.11))
    box(g,m(cream),x,1.13,0,len/count*.57,.21,.45)
  }
 }
 left=-half
 for(const [a,b] of cuts.sort((p,q)=>p[0]-q[0])){
  crown(left,Math.min(a,half))
  left=Math.max(left,b)
 }
 crown(left,half)
}

// Resolve the upper landing from the saved stair axis, without changing
// its pivot. The original steps return when the support is removed.
function stairLinks(items){
 const links=new Map(),supports=items.filter(o=>o.kind==='wall'||o.kind==='tower')
 for(const o of items){
  if(o.kind!=='stairs'&&o.kind!=='flight')continue
  const {foot,radius,heading}=stairAxis(o),cx=cos(heading),cz=-sin(heading)
  let best=.38
  for(const q of supports){
   const dx=q.x-foot.x,dz=q.z-foot.z
   let length,at
   if(q.kind==='wall'){
    const c=cos(q.angle),s=sin(q.angle),normal=cx*s+cz*c
    if(Math.abs(normal)<.65)continue
    length=(dx*s+dz*c)/normal
    at=((length*cx-dx)*c-(length*cz-dz)*s)/q.size
    if(Math.abs(at)>(q.len||1.8)/2-.12)continue
    length-=.235*q.size*(q.thick||1)/Math.abs(normal)
   }else{
    if(q.roof==='spire')continue
    const across=dx*cz-dz*cx,r=.63*q.size
    if(Math.abs(across)>.8*r)continue
    length=dx*cx+dz*cz-Math.sqrt(r*r-across*across)
    at=Math.atan2(cx*length-dx,cz*length-dz)-q.angle
   }
   const gap=length-radius*2
   if(length<.7*o.size||gap<-.75*q.size||gap>best)continue
   best=gap
   links.set(o,{q,at,length:length+.09,foot})
  }
 }
 return links
}
function fitLandings(){
 for(const [o,link] of parapets.links){
  const g=structures.children[link.index],support=structures.children[link.support]
  // While rotating, let the loose stair follow its pivot until release.
  if(objects[link.index]!==o){
   const fixed=o.kind==='stairs'
   g.children.forEach((step,i)=>{
    if(fixed){
     step.position.set(0,i*.085-.02,.72-i*.24)
     step.scale.set(1,.3+i*.17,.25)
    }else{
     step.position.x=o.len*((i+.5)/g.children.length-.5)
     step.scale.x=step.userData.run
    }
   })
   if(!fixed)fitRoute(g,objects[link.index])
   continue
  }
  const y=support.position.y+support.scale.y*(link.q.kind==='tower'?1.815:1.03)
  const start=height(link.foot.x,link.foot.z)
  const fixed=o.kind==='stairs',count=g.children.length
  const span=link.length/o.size,run=span/count
  for(let i=0;i<count;i++){
   const step=g.children[i],progress=(i+1)/count
   const top=(start+(y-start)*progress-g.position.y)/g.scale.y
   const bottom=(start-g.position.y)/g.scale.y-.13
   if(fixed){
    step.position.z=.72-(i+.5)*run
    step.scale.z=run+.01
   }else{
    step.position.x=-o.len/2+(i+.5)*run
    step.scale.x=run+.01
   }
   step.scale.y=Math.max(.12,top-bottom)
   step.position.y=top-step.scale.y*.5
  }
 }
}
