async function loadKit(T,file='kit.bin'){
 const response=await fetch(file)
 if(!response.ok)return
 const bytes=await response.arrayBuffer(),view=new DataView(bytes)
 const size=view.getUint32(0,true)
 const [parts,models]=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,size)))
 const shapes=new Map()
 for(const [offset,n,count,material,rgb] of parts){
  const pos=4+size+offset
  shapes.set(offset,{vertices:new Float32Array(bytes.slice(pos,pos+12*n)),
   indices:new Uint16Array(bytes.slice(pos+12*n,pos+12*n+2*count)),material,rgb})
 }
 const geometry={}
 for(const [name,group] of Object.entries(models)){
  const verts=[],colors=[],indices=[],finish=[]
  const v=new T.Vector3(),m=new T.Matrix4()
  for(const [id,...elements] of group){
   const {vertices,indices:faces,material,rgb}=shapes.get(id)
   const start=verts.length/3
   m.set(...elements)
   for(let i=0;i<vertices.length;i+=3){
    v.fromArray(vertices,i).applyMatrix4(m)
    verts.push(v.x,v.y,v.z)
    colors.push(...rgb)
    finish.push(material==='Verdigris'?1:material==='Furnace'||material==='Arc'?2:0)
   }
   for(const f of faces)indices.push(f+start)
  }
  const geo=geometry[name]=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('pigment',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('finish',new T.Float32BufferAttribute(finish,1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
 }
 return geometry
}
