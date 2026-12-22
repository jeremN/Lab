import {crew,palette,paintStart} from './assets.js'
import {geometryFromCatalog} from './shipyard.js'

// All commuters share a Blender deckhand rig. Each part is batched, including
// the tools. No independent scene objects or material instances per person.
export function createCitizens(T,scene){
 const capacity=300,history=new Map(),parts=[],shapes={}
 const colors=palette.map(code=>new T.Color(code))
 const coats=[0x31a9ae,0xffab3d,0xfff8ea,0x6da2fa,0xb96558].map(code=>new T.Color(code))
 const households=new Map(),residents=[]
 const heraldry=[0xf05a36,0xf5bd48,0x68ceae,0x8dbfe3,0xe89bd6,0xf4f3d9].map(c=>new T.Color(c))
 const skins=[0xe9b38e,0xb5794e,0x88573e,0xe5b881,0xcb8d5b].map(c=>new T.Color(c))
 function families(list=[]){
  households.clear();residents.length=0
  for(const family of list){
   const index=Number(family.id)||households.size
   const crest=heraldry[Math.abs(index)%heraldry.length]
   households.set(family.id,crest)
   for(let j=0;j<family.size&&residents.length<capacity;j++)residents.push(crest)
  }
 }
 const highlight=new T.Color(0xff511c)
 const cloth=new T.MeshStandardMaterial({vertexColors:true,roughness:.71})
 cloth.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float role; attribute vec3 crest; attribute vec3 complexion;\n'+shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   #ifdef USE_INSTANCING_COLOR
    if(role<${paintStart}.0)vColor.rgb=color;
    if(role==6.)vColor.rgb=crest;
    if(role==17.)vColor.rgb=complexion;
   #endif
  `)
 }
 for(const [name,[,,vertices,faces]] of Object.entries(crew))shapes[name]=geometryFromCatalog(T,vertices,faces,colors)
 const badges=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3)
 const skin=new T.InstancedBufferAttribute(new Float32Array(capacity*3),3)
 for(const shape of [shapes.root,shapes.simple]){
  shape.setAttribute('crest',badges)
  shape.setAttribute('complexion',skin)
 }
 function batch(name,count){
  const mesh=new T.InstancedMesh(shapes[name],cloth,count)
  mesh.name='crew.'+name
  mesh.count=0
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  scene.add(mesh)
  parts.push(mesh)
  return mesh
 }
 const body=batch('root',capacity),arms=batch('arm',capacity*2),legs=batch('leg',capacity*2)
 const hammer=batch('hammer',capacity),kit=batch('case',capacity),scope=batch('scope',capacity)
 const upper=new T.Matrix4(),rig=new T.Matrix4(),joint=new T.Matrix4(),tool=new T.Matrix4()
 const hand=new T.Vector3(),sides=[-1,1]
 let serial=0,detail=2
 function begin(){
  ++serial
  for(const mesh of parts)mesh.count=0
 }
 function add(r,x,y,z,t,watched=false){
  if(body.count>=capacity)return
  let pose=history.get(r.id)
  if(!pose){
   pose={x,z,t,yaw:0,stride:r.id*.7,speed:0}
   history.set(r.id,pose)
  }
  const dx=x-pose.x,dz=z-pose.z,span=Math.hypot(dx,dz),dt=t-pose.t
  if(dt>0){
   const moving=!r.working&&span>.045*dt&&span<2
   const response=Math.min(1,dt*11)
   if(moving){
    const turn=Math.atan2(-dz,dx)-pose.yaw
    pose.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*response
    pose.stride+=Math.min(.13,span)*17
   }
   pose.speed+=((moving?1:0)-pose.speed)*response
  }
  pose.x=x;pose.z=z;pose.t=t;pose.serial=serial
  const working=r.working??pose.speed<.17
  const rhythm=Math.sin(t*5+r.id)
  const swing=Math.sin(pose.stride)*pose.speed
  const coat=watched?highlight:coats[r.job]||coats[4]
  const rise=.007*Math.abs(swing)+.002*rhythm
  rig.makeRotationY(r.facing??pose.yaw).setPosition(x,y+rise,z)
  const lean=working&&r.job===1?-.169+.142*rhythm:-.069*pose.speed
  upper.makeRotationZ(lean).setPosition(.153*Math.sin(lean),.153*(1-Math.cos(lean)),0).premultiply(rig)
  body.setMatrixAt(body.count,upper)
  const badge=households.get(r.family)||residents[r.id-1]||heraldry[Math.abs(r.id)%heraldry.length]
  badge.toArray(badges.array,body.count*3)
  skins[Math.abs(r.id*3)%skins.length].toArray(skin.array,body.count*3)
  body.setColorAt(body.count++,coat)
  for(const side of sides){
   const angle=side*.51*swing
   joint.makeRotationZ(angle).setPosition(0,.153,side*.034).premultiply(rig)
   legs.setMatrixAt(legs.count++,joint)
   let reach=-angle*.84
   if(working){
    if(r.job===1&&side===1)reach=1.28+rhythm*.76
    else if(r.job===3)reach=1.84+.047*rhythm
    else if(r.job!==2||side<0)reach=.83+side*.31*rhythm
   }
   joint.makeRotationZ(reach).setPosition(0,.267,side*.082).premultiply(upper)
   arms.setMatrixAt(arms.count,joint)
   arms.setColorAt(arms.count++,coat)
   if(side<0||(!watched&&detail===0))continue
   hand.set(.054,-.132,0).applyMatrix4(joint)
   if(r.job===1){
    tool.makeRotationZ(-.48).setPosition(.054,-.132,0).premultiply(joint)
    hammer.setMatrixAt(hammer.count++,tool)
   }else if(r.job===2){
    tool.copy(rig).setPosition(hand)
    kit.setMatrixAt(kit.count++,tool)
   }else if(r.job===3&&working){
    tool.makeTranslation(.141,.369,0).premultiply(upper)
    scope.setMatrixAt(scope.count++,tool)
   }
  }
 }
 function end(){
  badges.needsUpdate=skin.needsUpdate=true
  for(const [id,pose] of history)if(pose.serial!==serial)history.delete(id)
  for(const mesh of parts){
   mesh.visible=mesh.count>0
   if(!mesh.visible)continue
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
 function setLevel(level){
  detail=level
  body.geometry=detail<2?shapes.simple:shapes.root
 }
 function dispose(){
  for(const mesh of parts){scene.remove(mesh);mesh.dispose()}
  for(const shape of Object.values(shapes))shape.dispose()
  cloth.dispose()
  history.clear()
 }
 return {begin,add,end,setLevel,families,dispose}
}
