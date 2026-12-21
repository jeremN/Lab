'use strict'
// The pointer only updates a lightweight ribbon. Commit a single edit on release.
const plantBrush=['scrub','duneGrass','grass','kelp','bluff']
function freehand(){
 if(plantBrush.includes(tool))return true
 return $('#freehand').checked&&(['river','ditch','wall'].includes(tool)||
  tool==='stairs'&&$('#pathStyle').value!=='stairs')
}
function strokeHint(){
 if(plantBrush.includes(tool))$('#hint').textContent='Touche ou glisse pour répartir le décor'
 else if(freehand())$('#hint').textContent='Tracé libre · Glisse pour dessiner'
}
function joinStroke(points,p){
 const line=simplifyStroke(points.concat([p]),.085*size+.035)
 const [a,b]=joinEnds(line[0],p,line[1],line.at(-2))
 const close=points.length>3&&hypot(a.x-p.x,a.z-p.z)<.32
 for(const [i,q] of [[0,a],[line.length-1,close?a:b]]){
  line[i]={x:q.x,z:q.z,y:height(q.x,q.z)}
 }
 return line
}
function tracePreview(){
 const geometry=new T.BufferGeometry(),v=new T.BufferAttribute(new Float32Array(512*18),3)
 geometry.setAttribute('position',v)
 const mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({transparent:true,opacity:.75,side:T.DoubleSide,depthWrite:false,depthTest:false}))
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=12
 scene.add(mesh)
 return {hide(){mesh.visible=false},show(points,p){
  const last=points.at(-1)
  if(hypot(p.x-last.x,p.z-last.z)>.1){
   if(points.length>=510){
    const keep=points.filter((_,i)=>!(i%2))
    points.splice(0,points.length,...keep)
   }
   points.push(p)
  }
  let n=0
  const wet=tool==='river'||tool==='ditch'
  if(tool==='wall'){
   points=joinStroke(points,p)
   p=points.at(-1)
  }
  mesh.material.color.setHex(wet?0x69edff:0xffe994)
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[i+1]||p,dx=b.x-a.x,dz=b.z-a.z
   const r=.075*size/Math.max(.0001,hypot(dx,dz))
   const x=r*dz,z=-r*dx
   v.setXYZ(n++,a.x+x,a.y+.04,a.z+z);v.setXYZ(n++,a.x-x,a.y+.04,a.z-z)
   v.setXYZ(n++,b.x+x,b.y+.04,b.z+z);v.setXYZ(n++,a.x-x,a.y+.04,a.z-z)
   v.setXYZ(n++,b.x+x,b.y+.04,b.z+z);v.setXYZ(n++,b.x-x,b.y+.04,b.z-z)
  }
  v.needsUpdate=true;geometry.setDrawRange(0,n);mesh.visible=true
 }}
}
// Retain corners and discard samples that only subdivide straight segments.
function simplifyStroke(points,tolerance){
 const end=points.length-1,marks=new Set([0,end]),stack=[[0,end]]
 while(stack.length){
  const [a,b]=stack.pop(),p=points[a],u=points[b].x-p.x,v=points[b].z-p.z
  let best=tolerance,index=-1
  for(let i=a+1;i<b;i++){
   const x=points[i].x-p.x,z=points[i].z-p.z
   const t=clamp((x*u+z*v)/(u*u+v*v||1),0,1)
   const d=hypot(x-u*t,z-v*t)
   if(d>best){best=d;index=i}
  }
  if(index<0)continue
  marks.add(index);stack.push([a,index],[index,b])
 }
 return points.filter((_,i)=>marks.has(i))
}
function commitStroke(points,p){
 if(plantBrush.includes(tool)){
  const spacing=size*(tool==='bluff'?1.16:tool==='scrub'?.76:.44)
  const parts=[]
  let next=0
  for(const [i,a] of points.entries()){
   const b=points[i+1]||p,dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz)
   for(;next<=len;next+=spacing){
    const t=next/(len||1),x=a.x+t*dx,z=a.z+t*dz
    if(objects.length+parts.length>=1500){$('#hint').textContent='Trop de pièces';return false}
    if(tool==='grass'&&height(x,z,sea.depth)>.012)continue
    parts.push({kind:tool,size,angle:angle+parts.length*2.4,x,z})
   }
   next-=len
  }
  objects.push(...parts)
  return parts.length>0
 }
 const wet=tool==='river'||tool==='ditch'
 const line=wet?simplifyStroke(points.concat([p]),.085*size+.035):joinStroke(points,p)
 const parts=[]
 for(let i=1;i<line.length;i++){
  const o=segment(tool==='stairs'?$('#pathStyle').value:tool,line[i-1],line[i])
  if(o.len*size>.001)parts.push(o)
 }
 const length=parts.reduce((sum,o)=>sum+o.len*size,0)
 if(length<.24){$('#hint').textContent='Trace un trait plus long';return false}
 if(wet){
  if(tool==='river'&&objects.length>=1500)return false
  channel(line,length)
  if(tool==='ditch'&&$('#mirror').checked)channel(line.map(({x,z})=>({x:-x,z})),length)
  updateGround()
 }else{
  for(const o of parts)o.len+=tool==='wall'?.09:.035
  stylePieces(parts)
  if(objects.length+parts.length>1500){$('#hint').textContent='Tracé trop complexe';return false}
  if(parts.some(o=>endPoints(o).some(q=>Math.abs(q.x)>8||Math.abs(q.z)>8-sea.margin*step))){
   $('#hint').textContent='Reste dans la carte';return false
  }
  objects.push(...parts)
  if(tool==='wall'&&$('#chain').checked){anchor=line.at(-1);$('#stopChain').hidden=false}
 }
 strokeHint()
 return true
}
// Set the gradient by arc length. Overlapping strokes use the lowest target
// calculated from the original terrain, with one spring for the entire river.
function channel(line,length){
 const flowing=tool==='river',first=line[0],last=line.at(-1)
 const start=flowing?height(first.x,first.z)-.13:-Number($('#cut').value)/100
 const end=flowing?Math.min(start-.2,height(last.x,last.z)-.24,-.18):start
 const width=(flowing?.48:.5)*size,target=heights.slice()
 let offset=0
 for(let j=1;j<line.length;j++){
  const a=line[j-1],b=line[j],dx=b.x-a.x,dz=b.z-a.z,len=hypot(dx,dz)
  if(!len)continue
  const low=(x,y)=>Math.floor((Math.min(x,y)+8-width)/step)
  const high=(x,y)=>Math.ceil((Math.max(x,y)+8+width)/step)
  const left=Math.max(0,low(a.x,b.x)),right=Math.min(N-1,high(a.x,b.x))
  const bottom=Math.min(N-1-sea.margin,high(a.z,b.z))
  for(let z=Math.max(sea.margin,low(a.z,b.z));z<=bottom;z++)for(let x=left;x<=right;x++){
   const i=z*N+x,u=verts.getX(i)-a.x,v=verts.getZ(i)-a.z
   const t=clamp((u*dx+v*dz)/(len*len),0,1),d=hypot(u-dx*t,v-dz*t)/width
   if(d>=1)continue
   const bed=Math.max(-1.7,start+(end-start)*(offset+t*len)/length)
   target[i]=Math.min(target[i],heights[i]+(bed-heights[i])*Math.min(1,(1-d)*(flowing?2.7:4)))
  }
  offset+=len
 }
 for(let i=0;i<target.length;i++)if(target[i]<heights[i])sea.sculpt(i,target[i])
 if(flowing)objects.push({kind:'spring',size,angle:0,x:first.x,z:first.z,rate:Number($('#rate').value)})
}

// Distance to the closest segment gives continuous parallel furrows even
// through turns. Recompute from the gesture baseline to avoid deepening joins.
function rakeSand(a,b){
 const width=.86*size,dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz
 const stroke=action
 const pitch=Number($('#rakePitch')?.value)||.36
 const depth=(Number($('#rakeDepth')?.value)||5)*.0094
 if(!stroke.nearest){
  stroke.nearest=new Float32Array(N*N).fill(Infinity)
  stroke.circle=[]
 }else if(stroke.circle.length){
  for(const i of stroke.circle){
   heights[i]=stroke.before.h[i]
   sea.ridges[i]=stroke.before.water.ridges[i]
  }
  stroke.circle.length=0
 }
 const radius=l?width:width*1.85
 const low=(x,y)=>Math.floor((Math.min(x,y)+8-radius)/step)
 const high=(x,y)=>Math.ceil((Math.max(x,y)+8+radius)/step)
 for(let z=Math.max(sea.margin,low(a.z,b.z));z<=Math.min(N-1-sea.margin,high(a.z,b.z));z++){
  for(let x=Math.max(0,low(a.x,b.x));x<=Math.min(N-1,high(a.x,b.x));x++){
   const i=z*N+x,u=verts.getX(i)-a.x,v=verts.getZ(i)-a.z
   const t=l?clamp((u*dx+v*dz)/l,0,1):0
   const d=hypot(u-dx*t,v-dz*t)
   if(d>=radius||d>=stroke.nearest[i]||sea.depth[i]>.002||sea.blocked[i])continue
   if(l)stroke.nearest[i]=d
   else stroke.circle.push(i)
   // Damp grains hold crisp ridges. Packed sand resists the teeth.
   const wet=sea.moisture?.[i]||0,packed=sea.compaction?.[i]||0
   const response=(1+1.4*wet*(1-wet))*(1-.65*packed)
   const offset=depth*response*cos(d*TAU/pitch)*clamp((radius-d)/.22,0,1)
   const base=stroke.before.h[i]-stroke.before.water.ridges[i]
   heights[i]=clamp(base+offset,-12,3)
   sea.ridges[i]=heights[i]-base
  }
 }
 sea.spill=null
}
