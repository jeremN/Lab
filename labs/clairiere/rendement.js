'use strict'
// Keep immutable instance ranges per house. A rebuild still repacks the
// shared draw buffers, but unaffected houses don't regenerate tiles or joins.
const houseCache=new WeakMap(),reuse={built:0,reused:0}
let probes=null
function drawHouse(item,id,parts){
 const signature=JSON.stringify([item,low,ultra,typeof district!=='undefined'&&!!district.geometry,state.season,state.biome,parts.map(o=>[
  o.x,o.z,o.a,o.w,o.k,o.slope,o.floor,o.h,o.d,o.arch,o.passage,o.seam,o.seams,o.landings,entrance(o,1),entrance(o,-1),
  o.near.map(q=>[q.order<o.order,q.x,q.z,q.w,q.d,q.a,q.h,q.floor,q.kind,q.slope,q.eave,q.form,q.bow,q.sag,q.twist,q.lean,q.overhang,q.k,q.age,q.sides]),
  smoke.filter(p=>hypot(p.x-o.x,p.z-o.z)<hypot(o.w,o.d||o.w)+1)
 ])])
 const cached=houseCache.get(item)
 const doors=typeof venelles==="undefined"?null:venelles.doors,entry=doors?.length
 if(cached?.signature===signature&&cached.ground.every(([x,z,y])=>height(x,z)===y)){
  for(const {key,matrices,colors,count} of cached.ranges){
   const {mesh,ids}=reserve(key,key==='windows'?'box':key,count)
   const start=mesh.count
   mesh.instanceMatrix.array.set(matrices,start*16)
   mesh.instanceColor.array.set(colors,start*3)
   if(ids.length<start+count)ids.length=start+count
   ids.fill(id,start,start+count)
   mesh.count+=count
  }
  smoke.push(...cached.stacks)
  if(doors)for(const [x,z,,side,offset] of cached.doors)doors.push([x,z,id,side,offset])
  reuse.reused++
  return
 }
 const start={},stack=smoke.length
 for(const key in groups)start[key]=groups[key].mesh.count
 const ground=probes=[]
 try{
  for(const o of parts)drawVolume(o,id)
 }finally{probes=null}
 const ranges=[]
 for(const key in groups){
  const m=groups[key].mesh,first=start[key]||0,count=m.count-first
  if(count)ranges.push({key,count,matrices:m.instanceMatrix.array.slice(first*16,m.count*16),
   colors:m.instanceColor.array.slice(first*3,m.count*3)})
 }
 houseCache.set(item,{signature,ground,ranges,doors:doors?.slice(entry),stacks:smoke.slice(stack)})
 reuse.built++
}

// Non-pickable plants are packed separately. Keep the full set to hand
// for camera moves and to restore the persistent border before a rebuild.
let plantView='',plantSets=[]
function resetPlants(){
 reuse.built=reuse.reused=0
 for(const {mesh,matrices,colors} of plantSets){
  mesh.instanceMatrix.array.set(matrices)
  mesh.instanceColor.array.set(colors)
  mesh.count=matrices.length/16
 }
 plantSets=[];plantView=''
}
function cropPlants(){
 const stamp=[cx,cz,yaw,pitch,zoom,camera.top,camera.right,walking,low,canvas.height,walking&&[Math.round(walkX*2),Math.round(walkZ*2),Math.round(heading*10),Math.round(tilt*10),visitor.fov,visitor.aspect]].join('/')
 if(stamp===plantView)return
 plantView=stamp
 const far=!walking&&(low||canvas.height/(camera.top*2)<38)
 if(shapes.shortGrass&&groups.tuft)groups.tuft.mesh.geometry=far?shapes.shortGrass:shapes.tuft
 for(const [key,shape] of [['block','box'],['crown','leaves'],['soft','round'],['post','farPost'],['rock','farRock']]){
  if(groups[key])groups[key].mesh.geometry=shapes[far?shape:key]
 }
 if(!plantSets.length)for(const key of ['tuft','blossom','leaves','crown']){
  const mesh=groups[key]?.mesh
  if(mesh)plantSets.push({mesh,matrices:mesh.instanceMatrix.array.slice(0,mesh.count*16),colors:mesh.instanceColor.array.slice(0,mesh.count*3)})
 }
 const view=(walking?visitor:camera).matrixWorldInverse.elements
 const tangent=walking?Math.tan(visitor.fov*PI/360):0
 for(const {mesh,matrices:m,colors:c} of plantSets){
  let j=0
  for(let i=0;i<m.length;i+=16){
   const x=m[i+12],y=m[i+13],z=m[i+14]
   const r=2+2*max(abs(m[i]),abs(m[i+5]),abs(m[i+10]))
   if(walking){
    const depth=-(view[2]*x+view[6]*y+view[10]*z+view[14])
    const edge=(depth+r)*tangent,margin=r+.12*max(0,depth)
    if(depth < -r||abs(view[0]*x+view[4]*y+view[8]*z+view[12])>edge*visitor.aspect+margin||
       abs(view[1]*x+view[5]*y+view[9]*z+view[13])>edge+margin)continue
   }else{
    if(abs(view[0]*x+view[4]*y+view[8]*z+view[12])>camera.right+r||
       abs(view[1]*x+view[5]*y+view[9]*z+view[13])>camera.top+r)continue
   }
   for(let k=0;k<16;k++)mesh.instanceMatrix.array[j*16+k]=m[i+k]
   for(let k=0;k<3;k++)mesh.instanceColor.array[j*3+k]=c[i/16*3+k]
   j++
  }
  mesh.count=j;mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
 }
}

let budget=1,period=0,framesMeasured=0,fastPeriods=0
function tune(ms){
 if($('#quality').value!=='auto'||ms<=0||ms>250||document.hidden||filming)return
 period+=ms;framesMeasured++
 if(period<1600)return
 const average=period/framesMeasured
 period=framesMeasured=0
 const target=globalThis.engine20?.step()??(low?55:33)
 fastPeriods=average<target+(low?15:6)?fastPeriods+1:0
 const next=average>target*1.48?max(.65,budget-.12):fastPeriods>=4?min(1,budget+.08):budget
 if(next!==budget){budget=next;fastPeriods=0;resize()}
}
