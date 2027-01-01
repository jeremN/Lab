// Fabric water under the expanding quilt. One batch for the moving glints.
export function lagoon(scene,cloth){
 const T=THREE
 const water=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshLambertMaterial({color:0x61b8c5,map:cloth,transparent:true}))
 water.geometry.rotateX(-Math.PI/2)
 const uv=water.geometry.attributes.uv
 for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*38,uv.getY(i)*38)
 water.position.y=-.68
 water.receiveShadow=true
 scene.add(water)
 const sparkles=new T.InstancedMesh(new T.SphereGeometry(1,7,4),new T.MeshBasicMaterial({color:0xd9fff3,transparent:true,opacity:.73}),188)
 const obj=new T.Object3D()
 scene.add(sparkles)
 sparkles.frustumCulled=false
 let prev=-1
 return (t,night)=>{
   if(t-prev<.085&&t>=prev)return
   prev=t
   sparkles.material.opacity=night?.35:.72
   for(let i=0;i<188;i++){
     const a=i*2.39996,r=6.4+(i%33)*.274
     const w=Math.sin(i*5+t*1.35)
     obj.position.set(r*Math.cos(a)+.21*w,-.648,r*Math.sin(a))
     obj.scale.set(.16+.104*w,.021,.047)
     obj.updateMatrix();sparkles.setMatrixAt(i,obj.matrix)
   }
   sparkles.instanceMatrix.needsUpdate=true
 }
}
