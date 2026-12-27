// RGB values are the material IDs exported by the two Blender scenes.
// [roughness, metallic, sky reflection] in linear space.
export function finish(rgb,housing){
 switch(rgb){
  case 0xffd792: case 0x90ecff: return [.16,.04,.86]
  case 0x386580: case 0x74dbe7: case 0x223958: return [.18,.08,1]
  case 0x149baf: return [.29,.15,.54]
  case 0x717f88: case 0xa4bdc6: case 0x50687b: return [.38,.64,.19]
  case 0x233545: case 0x20354a: case 0x394759: return [.47,.43,.09]
  case 0xb86444: case 0x864434: return [.88,0,0]
  case 0x4b8064: case 0x89b85f: return [.96,0,0]
  case 0xf3efe0: case 0xe5f2ee: case 0xfff5da: return [.39,.09,.08]
  default:return housing?[.57,.05,.04]:[.46,.24,.08]
 }
}

function surfaceMap(T){
 // Tileable brushed grain with fine joints and intermittent runoff.
 const bytes=new Uint8Array(128*128*4)
 let seed=317
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let x=0;x<128;x++){
  const streak=random()**9
  for(let y=0;y<128;y++){
   const grain=random(),joint=Number(x%64===0||y%32===0)
   const runoff=streak*(.5+.5*Math.cos(y*Math.PI/64+x))
   const shade=247+7*grain-24*runoff-27*joint
   bytes.set([shade-2,shade-1,shade,255],4*(128*y+x))
  }
 }
 const map=new T.DataTexture(bytes,128,128)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}

// Preserve Three's direct lighting and shadow pass. The sky term is an
// analytic approximation, not a second render or a screen-space lookup.
export function coatShader(shader,night){
 const hooks=['roughnessmap_fragment','metalnessmap_fragment','emissivemap_fragment']
 if(!hooks.every(k=>shader.fragmentShader.includes('#include <'+k+'>'))||
    !shader.vertexShader.includes('#include <begin_vertex>'))return
 shader.uniforms.labNight=night
 shader.vertexShader='attribute vec4 labFinish; varying vec4 vLabFinish;\n'+shader.vertexShader.replace(
  '#include <begin_vertex>','#include <begin_vertex>\n vLabFinish=labFinish;')
 shader.fragmentShader='uniform float labNight; varying vec4 vLabFinish;\n'+shader.fragmentShader
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=vLabFinish.x;')
  .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n metalnessFactor=vLabFinish.y;')
  .replace('#include <emissivemap_fragment>',[
   '#include <emissivemap_fragment>',
   'float labDusk=clamp(labNight,0.,1.);',
   'float labEdge=1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.);',
   'float labGlint=labEdge*labEdge*(.25+.75*labEdge);',
   'vec3 labSky=mix(vec3(.32,.54,.73),vec3(.014,.028,.064),labDusk);',
   'labSky+=vec3(.43,.17,.046)*4.*labDusk*(1.-labDusk);',
   'totalEmissiveRadiance+=labSky*(.046+.53*labGlint)*vLabFinish.z;',
   'totalEmissiveRadiance+=vLabFinish.w*(.08+1.23*labDusk)*diffuseColor.rgb;'
  ].join('\n'))
}

// Blender's flat normals, in metres relative to the centre of a 100 m lot.
export async function industrialPart(T,id){
 const response=await fetch(new URL('./usines/'+id+'.bin',import.meta.url))
 if(!response.ok)throw Error(id)
 const buf=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 if(!buf.byteLength||buf.byteLength%36)throw Error('Maillage incomplet')
 const data=new DataView(buf),xyz=[],normals=[],colors=[],uv=[]
 const surfaces=[],housing=id.includes('-')
 const color=new T.Color()
 for(let p=0;p<buf.byteLength;p+=12){
  const [x,y,z]=[0,2,4].map(i=>data.getInt16(p+i,true)/20000)
  xyz.push(x,y,z)
  normals.push(...[6,7,8].map(i=>data.getInt8(p+i)/127))
  const rgb=data.getUint32(p+8)&0xffffff
  surfaces.push(...finish(rgb,housing),rgb===0xffd792?1:rgb===0x90ecff ? .65:0)
  color.setHex(rgb)
  colors.push(...color.multiplyScalar(.72+.28*Math.min(1,Math.max(0,y*6))).toArray())
  // Project along the major face normal to keep joints upright.
  const nx=Math.abs(data.getInt8(p+6)),ny=Math.abs(data.getInt8(p+7)),nz=Math.abs(data.getInt8(p+8))
  uv.push((nx>nz&&nx>ny?z:x)*4, (ny>=nx&&ny>=nz?z:y)*4)
 }
 const geo=new T.BufferGeometry()
 for(const [name,values] of Object.entries({position:xyz,normal:normals,color:colors,uv}))
  geo.setAttribute(name,new T.Float32BufferAttribute(values,name==='uv'?2:3))
 geo.setAttribute('labFinish',new T.Float32BufferAttribute(surfaces,4))
 const map=surfaceMap(T)
 const mat=new T.MeshStandardMaterial({map,vertexColors:true,metalness:housing ? .13:.31,roughness:.48})
 mat.userData.night={value:0}
 mat.onBeforeCompile=shader=>coatShader(shader,mat.userData.night)
 mat.addEventListener('dispose',()=>map.dispose())
 return {geo,mat}
}
