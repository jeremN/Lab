export function biosphere(root,air){
 const T=THREE,drop=new T.Object3D(),up=new T.Vector3(0,1,0),n=new T.Vector3()
 const rain=new T.InstancedMesh(new T.CylinderGeometry(.00036,.00028,.012,3),new T.MeshBasicMaterial({color:0xb6edff,transparent:true,opacity:.66}),700)
 const herd=new T.InstancedMesh(new T.IcosahedronGeometry(.0036,0),new T.MeshStandardMaterial({color:0xd68138}),576)
 for(const m of [rain,herd]){m.frustumCulled=false;root.add(m)}
 const cloud=air.clouds.geometry.clone()
 air.clouds.geometry=cloud
 const a=cloud.attributes.position,vapor=new T.BufferAttribute(new Float32Array(a.count),1)
 cloud.setAttribute('vapor',vapor)
 const sites=[]
 return {
 update(g){
  sites.length=0;herd.count=0
  for(const c of g.cells)if(c.rain>.013&&c.h<g.sea+.07)sites.push(c)
  for(const [id,count] of g.herds||[]){
   const c=g.cells[id]
   if(c.h<=g.sea)continue
   n.copy(c)
   for(let i=0;i<count;i++){
    drop.position.copy(n);drop.position.x+=.014*Math.cos(i*2.4);drop.position.z+=.015*Math.sin(i*2.4)
    drop.position.setLength(1+c.h+.004)
    drop.quaternion.setFromUnitVectors(up,n);drop.scale.set(1,.94,1.56)
    drop.updateMatrix();herd.setMatrixAt(herd.count++,drop.matrix)
   }
  }
  herd.instanceMatrix.needsUpdate=true
  // Bin atmospheric water on the same spherical grid as the cloud shell.
  const sums=new Float32Array(a.count),counts=new Uint8Array(a.count)
  for(const c of g.cells){
   const u=Math.round(80*(Math.atan2(c.z,-c.x)/(Math.PI*2)+1)%80),j=Math.round(Math.acos(c.y)*54/Math.PI)*81+u
   sums[j]+=(c.air??.28)+c.rain*3;counts[j]++
  }
  for(let i=0;i<a.count;i++){const j=i%81===80?i-80:i;vapor.setX(i,counts[j]?sums[j]/counts[j]:.28)}
  vapor.needsUpdate=true
 },
 frame(g,t,cut,show,normal){
  herd.visible=!cut;rain.visible=!cut&&show&&!!sites.length
  if(!rain.visible)return
  rain.count=0
  for(let i=0;i<Math.min(700,sites.length*4);i++){
   const c=sites[(i*113)%sites.length]
   if(normal.dot(c)<.15)continue
   n.copy(c);drop.position.copy(n)
   drop.position.x+=.017*Math.sin(i);drop.position.z+=.018*Math.cos(i)
   drop.position.setLength(1+Math.max(g.sea,c.h)+.006+.052*(1-(t*1.35+i*.618)%1))
   drop.quaternion.setFromUnitVectors(up,n);drop.scale.setScalar(1)
   drop.updateMatrix();rain.setMatrixAt(rain.count++,drop.matrix)
  }
  rain.instanceMatrix.needsUpdate=true
 }}
}
