// One draw call for broken decking, torn steel and the spray on contact.
export function flotsam(T,scene,small,step){
 const count=small?5:9
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.72}),81*count)
 mesh.frustumCulled=false
 mesh.count=0
 scene.add(mesh)
 const part=new T.Object3D(),color=new T.Color()
 return (wave,f,surface,foam)=>{
  let n=0
  if(f.w&&wave?.debris)for(const q of wave.debris){
   const age=(f.z-step*(q.x*f.x+q.z*f.y))/f.speed-.12*Math.min(q.round,4)
   const duration=.36+.42*q.travel,after=age-duration
   if(age<0||after>.62)continue
   const progress=Math.min(1,age/duration)
   const dist=step*(q.travel*progress+Math.min(.33,q.travel)*(1-progress))
   const x=q.x*step+dist*f.x,z=q.z*step+dist*f.y
   const y=surface(x,z)+.16,fade=1-Math.max(0,after)/.62
   const hit=q.target&&after>=0
   foam(x,z,hit?2:1,fade)
   for(let i=0;i<(hit?count:3);i++){
    const a=2.4*i+q.id,r=i<3?.26:after*2.7
    part.position.set(x+r*Math.sin(a),y+(i<3?.51*Math.sin(progress*Math.PI):after*(5+i*.3-10*after)),z+r*Math.cos(a))
    part.rotation.set(a+age*3,a-age,age*4)
    if(i<3)part.scale.set(.68-i*.12,.12,.23)
    else part.scale.set(.09,.19,.09)
    part.scale.multiplyScalar(fade)
    part.updateMatrix()
    mesh.setMatrixAt(n,part.matrix)
    mesh.setColorAt(n++,color.setHex(i===0?0xda843b:i===1?0x76402c:i===2?0x73949a:0xe5ffff))
   }
  }
  mesh.count=n
  if(n){mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true}
 }
}
