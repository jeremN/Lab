// Y is forward, Z is dorsal. A single reusable mount stays outside the hull mesh.
export function battery(T,scene){
 const mount=new T.Group(),az=new T.Group(),el=new T.Group(),slide=new T.Group()
 scene.add(mount);mount.add(az);az.add(el);el.add(slide)
 const steel=new T.MeshStandardMaterial({color:0x535c67,metalness:.78,roughness:.36})
 const brass=new T.MeshStandardMaterial({color:0xb4804c,metalness:.68,roughness:.47})
 const dark=new T.MeshStandardMaterial({color:0x23252b,metalness:.66,roughness:.62})
 const flash=new T.MeshBasicMaterial({color:0xffe6a8})
 function mesh(group,geometry,m,x,y,z){
  const part=new T.Mesh(geometry,m)
  group.add(part);part.position.set(x,y,z);return part
 }
 function ring(g,z,r,h,m){
  mesh(g,new T.CylinderGeometry(r*.93,r,h,16),m,0,0,z).rotation.x=Math.PI/2
 }
 ring(mount,.02,.43,.2,dark);ring(mount,.14,.365,.065,brass);ring(az,.22,.35,.13,steel)
 el.position.z=.42
 const flames=[]
 for(const side of [-1,1]){
  mesh(az,new T.BoxGeometry(.13,.5,.32),steel,side*.26,0,.37)
  mesh(az,new T.CylinderGeometry(.11,.11,.08,12),brass,side*.32,0,.42).rotation.z=Math.PI/2
  mesh(slide,new T.BoxGeometry(.17,.61,.22),dark,side*.104,.14,0)
  mesh(slide,new T.CylinderGeometry(.058,.084,1.04,10),steel,side*.104,.86,0)
  mesh(slide,new T.CylinderGeometry(.08,.08,.19,10),dark,side*.104,1.31,0)
  flames.push(mesh(slide,new T.ConeGeometry(.12,.65,8),flash,side*.104,1.72,0))
 }
 const tracer=new T.CylinderGeometry(.033,.065,2.4,6)
 const axis=new T.Vector3(0,1,0)
 let kick=0
 function fit(ship){
  // Cast from above to find the upper deck of the current variant.
  ship.updateMatrixWorld(true)
  const ray=new T.Raycaster(new T.Vector3(0,-.7,12),new T.Vector3(0,0,-1))
  const hit=ray.intersectObjects(ship.children,false).find(h=>h.object.name!=='gun')
  mount.position.set(0,-.7,hit?.point.z??.8)
  ship.add(mount);mount.name='battery';mount.scale.setScalar(ship.userData.type?.66:1)
  az.rotation.z=el.rotation.x=kick=0
 }
 function update(ship,dir,dt){
  mount.visible=!ship.userData.broken.gun
  kick=Math.max(0,kick-dt)
  slide.position.y=-kick*.85
  for(const f of flames)f.visible=kick>.12
  const local=dir.clone().applyQuaternion(ship.quaternion.clone().invert())
  const delta=-Math.atan2(local.x,local.y)-az.rotation.z
  const clamp=T.MathUtils.clamp
  az.rotation.z+=clamp(Math.atan2(Math.sin(delta),Math.cos(delta)),-dt*1.9,dt*1.9)
  el.rotation.x+=clamp(clamp(Math.asin(clamp(local.z,-1,1)),-.24,1.3)-el.rotation.x,-dt*1.35,dt*1.35)
  return axis.clone().applyQuaternion(el.getWorldQuaternion(new T.Quaternion())).dot(dir)>.9995
 }
 function fire(ship,lead,shots){
  const u=ship.userData
  if(u.cool>0||u.blackout>0)return
  u.cool=u.type?.55:.82;kick=.19
  const convergence=lead.direction.clone().multiplyScalar(ship.position.distanceTo(lead.point)).add(ship.position)
  for(const f of flames){
   f.visible=true
   const shot=new T.Mesh(tracer,flash)
   f.getWorldPosition(shot.position)
   const d=convergence.clone().sub(shot.position).normalize()
   shot.quaternion.setFromUnitVectors(axis,d)
   shot.userData={source:ship,v:d.multiplyScalar(u.type?58:85).add(u.velocity),life:3}
   scene.add(shot);shots.push(shot)
  }
 }
 return {fit,update,fire}
}
