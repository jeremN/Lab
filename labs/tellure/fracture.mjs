// Partition triangles, keeping half-edges on the boundary of each solid.
export function partition(geo,seed,n=22){
 const cells=Array.from({length:n},(_,i)=>{
  const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963+seed
  return {x:r*Math.cos(a),y,z:r*Math.sin(a),faces:[],edges:new Map()}
 })
 const stride=geo.vertices.length
 for(let i=0;i<geo.faces.length;i+=3){
  const a=geo.faces[i],b=geo.faces[i+1],c=geo.faces[i+2]
  const u=geo.vertices[a],v=geo.vertices[b],w=geo.vertices[c]
  const x=u.x+v.x+w.x,y=u.y+v.y+w.y,z=u.z+v.z+w.z
  const dx=x+.08*Math.sin(6*y+z),dz=z+.08*Math.sin(7*x+y)
  let best=-Infinity,part
  for(const p of cells){
   const d=p.x*dx+p.y*y+p.z*dz
   if(d>best){part=p;best=d}
  }
  part.faces.push(a,b,c)
  for(const [j,k] of [[a,b],[b,c],[c,a]])if(!part.edges.delete(k*stride+j))part.edges.set(j*stride+k,[j,k])
 }
 return cells
}
export function fracture(T,geo,game,land){
 const system=new T.Group(),parts=partition(geo,game.seed),V=T.Vector3
 const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
 const heart=new T.Mesh(new T.IcosahedronGeometry(.426,3),new T.MeshBasicMaterial({color:0xff9d36}))
 system.add(heart)
 const radiance=new T.PointLight(0xff5d13,2.4,3)
 system.add(radiance)
 const tones=land.geometry.attributes.color
 const color=new T.Color()
 for(const [i,p] of parts.entries()){
  const pos=[],rgb=[],centre=new V(p.x,p.y,p.z).multiplyScalar(.73)
  function vertex(id,k){
   const c=game.cells[id],r=1+Math.max(game.sea,c.h)
   const level=[r,r-.055,.63,.427][k]
   pos.push(c.x*level-centre.x,c.y*level-centre.y,c.z*level-centre.z)
   if(!k)color.fromBufferAttribute(tones,id)
   else color.setHex([0,0x563534,0xc14321,0xffbb39][k])
   rgb.push(color.r,color.g,color.b)
  }
  for(let j=0;j<p.faces.length;j+=3){
   const [a,b,c]=p.faces.slice(j,j+3)
   vertex(a,0);vertex(b,0);vertex(c,0)
   vertex(c,3);vertex(b,3);vertex(a,3)
  }
  for(const [a,b] of p.edges.values())for(let j=0;j<3;j++){
   vertex(b,j);vertex(a,j);vertex(a,j+1)
   vertex(b,j);vertex(a,j+1);vertex(b,j+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
  const m=p.mesh=new T.Mesh(g,rock)
  system.add(m);m.position.copy(centre)
  p.mass=p.faces.length/geo.faces.length*.36
  p.v=centre.clone().multiplyScalar(.44+.25*Math.sin(i*54)**2)
  p.v.addScaledVector(new V(-p.z,0,p.x),.32)
  p.spin=new V(Math.sin(i),p.y,Math.cos(i)).normalize()
 }
 const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),rock.clone(),560)
 dust.material.vertexColors=false
 const dustPos=new T.Object3D()
 const particles=Array.from({length:dust.count},(_,i)=>{
  dust.setColorAt(i,color.setHex([0xfac477,0x825c48,0xca8b62,0x754942][i%4]))
  const a=i*2.39996,r=.96+.19*Math.cos(i)
  return {x:r*Math.sin(a),y:.29*Math.cos(i*13),z:r*Math.cos(a),vx:-.38*Math.cos(a)+.11*Math.sin(a),vz:.38*Math.sin(a)+.11*Math.cos(a)}
 })
 dust.frustumCulled=false;system.add(dust)
 const v=new V()
 function tick(dt){
  for(const p of parts){
   const x=p.mesh.position
   p.v.addScaledVector(x,-.145*dt/(.09+x.lengthSq())**1.5)
   for(const q of parts)if(q!==p){
    v.subVectors(q.mesh.position,x)
    const r=v.length()
    p.v.addScaledVector(v,dt*(q.mass*.15/(r*r+.09)**1.5-12*Math.max(0,.39-r)))
   }
   x.addScaledVector(p.v,dt)
   if(x.length()<.73){x.setLength(.73);p.v.addScaledVector(x,-1.45*p.v.dot(x)/.73**2)}
   p.mesh.rotateOnAxis(p.spin,dt*.24)
  }
  particles.forEach((q,i)=>{
   const a=-.145*dt/(q.x*q.x+q.z*q.z+.01)**1.5
   q.vx+=q.x*a;q.vz+=q.z*a;q.x+=dt*q.vx;q.z+=dt*q.vz;q.y*=Math.exp(-dt*.61)
   dustPos.position.set(q.x,q.y+.013*Math.sin(i*39),q.z)
   dustPos.scale.setScalar(.006+.013*Math.sin(i*17)**2)
   dustPos.updateMatrix();dust.setMatrixAt(i,dustPos.matrix)
  })
  dust.instanceMatrix.needsUpdate=true
  return Math.max(...parts.map(p=>p.mesh.position.length()))
 }
 return {system,tick,dispose(){
  system.removeFromParent()
  for(const child of system.children)child.geometry?.dispose()
  dust.dispose();dust.material.dispose();rock.dispose();heart.material.dispose()
 }}
}
