// Blender's flat normals, in metres relative to the centre of a 100 m lot.
export async function industrialPart(T,id){
 const response=await fetch(new URL('./usines/'+id+'.bin',import.meta.url))
 if(!response.ok)throw Error(id)
 const buf=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(!buf.byteLength||buf.byteLength%36)throw Error('Maillage incomplet')
 const data=new DataView(buf),xyz=[],normals=[],colors=[],uv=[]
 const panes=[]
 const color=new T.Color()
 for(let p=0;p<buf.byteLength;p+=12){
  const [x,y,z]=[0,2,4].map(i=>data.getInt16(p+i,true)/20000)
  xyz.push(x,y,z)
  normals.push(...[6,7,8].map(i=>data.getInt8(p+i)/127))
  const rgb=data.getUint32(p+8)&0xffffff
  panes.push(rgb===0xffd792?1:rgb===0x90ecff?.65:0)
  color.setHex(rgb)
  colors.push(...color.multiplyScalar(.72+.28*Math.min(1,Math.max(0,y*6))).toArray())
  uv.push((x+z*.67)*3,(y+z*.31)*3)
 }
 const geo=new T.BufferGeometry()
 for(const [name,values] of Object.entries({position:xyz,normal:normals,color:colors,uv}))
  geo.setAttribute(name,new T.Float32BufferAttribute(values,name==='uv'?2:3))
 // Fine brushed metal grain and rain streaks in local coordinates.
 const bytes=new Uint8Array(128*128*4)
 for(let i=0;i<128*128;i++){
  const scratch=Math.sin(i%128*71.73)>.973?32:0
  const shade=245-12*Math.sin(i*3.67)-scratch
  bytes.set([shade,shade,shade,255],4*i)
 }
 const map=new T.DataTexture(bytes,128,128)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,metalness:.31,roughness:.48})
 if(id.includes('-')){
  geo.setAttribute('pane',new T.Float32BufferAttribute(panes,1))
  mat.metalness=.13
  mat.userData.night={value:0}
  mat.onBeforeCompile=shader=>{
   shader.uniforms.night=mat.userData.night
   shader.vertexShader='attribute float pane; varying float litPane;\n'+shader.vertexShader.replace(
    '#include <begin_vertex>','#include <begin_vertex>\n litPane=pane;')
   shader.fragmentShader='uniform float night; varying float litPane;\n'+shader.fragmentShader.replace(
    '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=litPane*(.15+1.35*night)*diffuseColor.rgb;')
  }
 }
 mat.addEventListener('dispose',()=>map.dispose())
 return {geo,mat}
}
