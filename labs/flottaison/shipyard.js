import {assets,palette} from './assets.js'

// One vertex-coloured mesh per rigid assembly. Lamp glass stays luminous at night
// without spawning a point light for each porthole.
export function buildings(T){
 const colors=palette.map(code=>new T.Color(code))
 const material=new T.MeshStandardMaterial({vertexColors:true,roughness:.65,metalness:.08})
 material.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float lightMask; varying float lit;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   lit=lightMask;
  `)
  shader.fragmentShader='varying float lit;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=lit*diffuseColor.rgb;
  `)
 }
 const result={}
 for(const [id,parts] of Object.entries(assets)){
  const group=result[id]=new T.Group()
  group.name=id
  const elements={}
  for(const [key,[parent,pivot,points,faces]] of Object.entries(parts)){
   const position=new Float32Array(faces.length/4*9),color=new Float32Array(position.length)
   const mask=new Float32Array(position.length/3)
   let cursor=0
   for(let i=0;i<faces.length;i+=4){
    const slot=faces[i+3]
    for(let j=0;j<3;j++){
     const v=faces[i+j]*3
     for(let k=0;k<3;k++)position[cursor+k]=points[v+k]/1000
     colors[slot].toArray(color,cursor)
     mask[cursor/3]=slot>=12&&slot<=14?1:0
     cursor+=3
    }
   }
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.BufferAttribute(position,3))
   shape.setAttribute('color',new T.BufferAttribute(color,3))
   shape.setAttribute('lightMask',new T.BufferAttribute(mask,1))
   shape.computeVertexNormals()
   const mesh=elements[key]=new T.Mesh(shape,material)
   mesh.position.fromArray(pivot).multiplyScalar(.001)
   mesh.name=key
   mesh.castShadow=mesh.receiveShadow=true
   if(key==='root')group.add(mesh)
   else elements[parent].add(mesh)
  }
 }
 return result
}

// The clone owns all transforms; the shared mesh buffers are immutable.
// Only child pivots change, leaving the pontoon's pitch and roll untouched.
export function animateBuilding(object,time){
 const root=object.children[0]
 if(!root?.children.length)return
 const part=root.children[0]
 switch(part.name){
  case 'boom':{
   part.rotation.y=Math.sin(time*.51)*.63-.23
   const drop=.67+.41*Math.cos(time*1.02)
   part.children[0].scale.y=drop
   part.children[1].position.y=-drop
   break
  }
  case 'turbine':part.rotation.z=time*3;break
  case 'propeller':part.rotation.x=time*8;break
  case 'radar':part.rotation.y=time*.61;break
 }
}
