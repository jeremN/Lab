import {prepareFinish,machineFinish} from './patina.js'
import {alloy} from './alloy.js'
export function finishes(id){
 const ceramic=id==='salve'||id==='salve-b'||id==='salve-c'
 const chisel=id==='ecarlate-ii-b',dock=id==='ecarlate-b',lance=id==='ecarlate-c'
 id=id.split('-')[0]
 if(id==='salve'||id==='ecarlate'){
  const colors=ceramic?[0x19191c,0x842e24,0xa47643,0xffbb60,0xc0ad98,0x474344]:[0x202126,id==='salve'?0xab3822:0x862321,0x96643b,0xffd998,id==='ecarlate'?0xaea391:0xcac7bf,0x5a595b]
  if(chisel)colors[3]=0xe69643
  if(dock)colors[2]=0xffb21c
  if(lance)colors[2]=0xdc8248
  return colors.map((c,i)=>{
   const mat=machineFinish(alloy(c,i),i,ceramic,dock)
   if(lance&&i===2){mat.metalness=.57;mat.roughness=.38;mat.defines={...mat.defines,HEAT_FIN:1}}
   return mat
  })
 }
 const colors=id==='palan'?[0x192331,0xe68b22,0xae5734,0xb5fff7,0xeee0bc,0x526074]:id==='vesper'?[0x101324,0x27304f,0xcb7450,0x70fff3,0xaca7c8,0x514b74]:
 [0x121921,({isthme:0x17606b,salve:0x9b3226,ecarlate:0x8f2d26,titan:0x924022})[id],
  0xb78653,0xffdc9f,id==='ecarlate'?0xc3b9ab:id==='titan'?0x687586:0xbab4a8,id==='ecarlate'?0x39404a:0x576379,0xff621a]
 if(id==='palan'||id==='isthme'||id==='vesper')return colors.map((c,i)=>machineFinish(alloy(c,i),i))
 return colors.map((c,i)=>i===6?new THREE.MeshBasicMaterial({color:c}):alloy(c,i))
}
export async function sections(id){
 const [response]=await Promise.all([fetch(new URL(id+'.json',import.meta.url)),
  id!=='titan'&&prepareFinish()])
 if(!response.ok)throw Error(response.status)
 return (await response.json()).map(([tag,m,v,f,ao,wear])=>{
  const g=new THREE.BufferGeometry()
  g.setAttribute('position',new THREE.Float32BufferAttribute(v,3))
  if(ao)g.setAttribute('clearance',new THREE.BufferAttribute(Uint8Array.from(atob(ao),c=>c.charCodeAt(0)),1,true))
  if(wear)g.setAttribute('bevelWear',new THREE.BufferAttribute(Uint8Array.from(atob(wear),c=>c.charCodeAt(0)),1,true))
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
