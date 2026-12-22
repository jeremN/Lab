import {alloy} from './alloy.js'
export function finishes(id){
 id=id.split('-')[0]
 const colors=id==='vesper'?[0x101324,0x27304f,0xcb7450,0x70fff3,0xaca7c8,0x514b74]:
 [0x121921,({isthme:0x17606b,salve:0x9b3226,ecarlate:0x8f2d26,titan:0x924022})[id],
  0xb78653,0xffdc9f,id==='ecarlate'?0xc3b9ab:id==='titan'?0x687586:0xbab4a8,id==='ecarlate'?0x39404a:0x576379,0xff621a]
 return colors.map((c,i)=>i===6?new THREE.MeshBasicMaterial({color:c}):alloy(c,i))
}
export async function sections(id){
 const response=await fetch(new URL(id+'.json',import.meta.url))
 if(!response.ok)throw Error(response.status)
 return (await response.json()).map(([tag,m,v,f])=>{
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3))
  g.setIndex(f);g.computeVertexNormals()
  return {tag,m,geo:g}
 })
}
export async function buildHull(id){
 const T=THREE,palette=finishes(id),root=new T.Group()
 for(const {tag,m,geo} of await sections(id)){
  const mesh=new T.Mesh(geo,palette[m]);mesh.castShadow=mesh.receiveShadow=true;mesh.name=tag;root.add(mesh)
 }
 const bounds=new T.Box3().setFromObject(root)
 root.position.copy(bounds.getCenter(new T.Vector3())).negate()
 root.userData.length=bounds.max.y-bounds.min.y
 // Bound the actual corners, including swept extremities, for every orbit angle.
 let radius=0
 const v=new T.Vector3()
 for(const mesh of root.children){
  const pos=mesh.geometry.attributes.position
  for(let i=0;i<pos.count;i++)radius=Math.max(radius,v.fromBufferAttribute(pos,i).add(root.position).lengthSq())
 }
 root.userData.radius=Math.sqrt(radius)
 return root
}
