import {morning} from './matieres.js'
// Géométries partagées entre Épreuves et les intérieurs d’Alcôve.
const T=THREE
export async function miniature(name,finish=false){
 const response=await fetch(new URL(name+'.json',import.meta.url))
 if(!response.ok)throw Error('Maquette indisponible')
 const root=new T.Group(),model=new T.Group()
 root.add(model);model.rotation.x=-Math.PI/2
 const light=finish&&name==='chambre'?await morning():null
 const paints=new Map(),parts=new Map()
 for(const [color,pos,indices,transforms,id] of await response.json()){
  if(!parts.has(id)){
   const part=new T.Group()
   parts.set(id,part);model.add(part)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const cloth=pos.length===17*40*3
  const key=color+(cloth?'-tissu':'')
  if(!paints.has(key)){
   const mat=new T.MeshStandardMaterial({color:'#'+color,roughness:.72,side:T.DoubleSide})
   light?.apply(mat,color,cloth)
   paints.set(key,mat)
  }
  const mesh=new T.InstancedMesh(geo,paints.get(key),transforms.length)
  transforms.forEach((v,i)=>mesh.setMatrixAt(i,new T.Matrix4().fromArray(v)))
  mesh.castShadow=mesh.receiveShadow=true
  parts.get(id).add(mesh)
 }
 const shade=(style,night,palette={})=>{
  if(light){
   light.state.evening.value=night
   light.state.painted.value=style===0
  }
  for(const [key,mat] of paints){
   const c=key.slice(0,6)
   const red=['de3922','f97649','e44829','cf7140'].includes(c)
   mat.color.set(palette[c]??('#'+c))
   if(style===1)mat.color.set(red?0xff3415:mat.color.g<.19?0x484441:0xfff8ea)
   if(style===1&&finish&&name==='atelier'){
    mat.color.set(red?0xff2918:['fff2d6','fffadf','ffedbf','b2aaa1'].includes(c)?0xfffdf5:
     ['212129','383739'].includes(c)?0x453e38:0x887f73)
   }
   mat.emissive.setHex(c==='ffce69'||c==='ffebac'||c==='528b84'?night?0xff8222:0x58340e:0)
  }
 }
 const spread=f=>{
  for(const [i,g] of parts){
   if(Math.abs(i)===1)g.position.x=i*f*1.14
   if(Math.abs(i)===2)g.position.y=i*f*.42
   if(i===3)g.position.z=f*.88
  }
 }
 const bulb=new T.PointLight(0xff9f40,0,5)
 bulb.position.set(...(name==='atelier'?[0,3.54,-1.34]:[-2.15,1.52,-1.38]))
 root.add(bulb)
 const glow=new T.PointLight(0xffaf55,0,3.8)
 glow.position.set(1.7,.73,1.94)
 if(light)root.add(glow)
 root.userData={spread,isolate:on=>{if(parts.has(9))parts.get(9).visible=!on},shade:(s,n,p)=>{shade(s,n,p);bulb.intensity=n?6:1.15;glow.intensity=n?3.5:.46}}
 return root
}
