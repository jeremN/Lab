'use strict'
// Clip decorative details only. Foundations still reach the centre of
// the joint, including on slopes and when the neighbouring piece is erased.
function joints(items){
 const walls=items.filter(o=>o.kind==='wall'),towers=items.filter(o=>o.kind==='tower')
 const trim=new Map()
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
  for(let i=0;i<count;i++)box(g,m(cream),a+len*(i+.5)/count,1.13,0,len/count*.57,.21,.45)
 }
 left=-half
 for(const [a,b] of cuts.sort((p,q)=>p[0]-q[0])){
  crown(left,Math.min(a,half))
  left=Math.max(left,b)
 }
 crown(left,half)
}
