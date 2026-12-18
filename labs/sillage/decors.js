import {decodeCapital} from './capital.js'

// Radius in screen pixels below which the procedural stand-in is cheaper.
export const scenery={
 anneau:['Atlas','Station orbitale · 1,2 km',64],
 relais:['Relais','Station solaire',29],
 convoi:['Convoi','Cargo civil · 400 m',19],
 epave:['Épave','Cargo éventré',16],
 fer:['Fer','Astéroïde métallique',34],
 carbone:['Carbone','Astéroïde double',34],
 silice:['Silice','Astéroïde rocheux',34],
 tuyere:['Tuyère','Débris de propulsion',5],
 panneau:['Panneau','Débris photovoltaïque',5],
 breche:['Brèche','Membrure arrachée',5]
}
export const stones=['fer','carbone','silice'],scrap=['tuyere','panneau','breche']
const alloys=[0x18202d,0x697683,0xd1cbbd,0x325477,0xc55826,0xbb8957,0x0e171c,0xa0a8b1,0xffcf82,0x91eaff]
const ores={fer:0xb39c89,carbone:0x736e72,silice:0xa7adb9}
const loaded=new Map(),pending=new Map(),failed=new Set()
export function decodeDecor(key,buffer){
 const parts=decodeCapital(buffer,0),vertices=[],indices=[],uv=[],mineral=ores[key]
 const index=new Map()
 for(const {faces} of parts)for(const {tri,material} of faces){
  const rgb=mineral||alloys[material]
  if(!rgb)throw Error('Matériau inconnu')
  const gain=(mineral ? .64+.059*material : key==='epave'?.7:1)/255
  for(const p of tri){
   // Share corners within each material while preserving sharp normals.
   let colors=index.get(p)
   if(!colors){colors=[];index.set(p,colors)}
   if(colors[material]===undefined){
    colors[material]=vertices.length/10
    uv.push(...p.uv)
    vertices.push(...p,...p.normal.map(v=>v/127),
     (mineral?-1:1)*(rgb>>16)*gain,((rgb>>8)&255)*gain,(rgb&255)*gain,
     !mineral&&material>=8&&key!=='tuyere'?1:0)
   }
   indices.push(colors[material])
  }
 }
 if(!indices.length)throw Error('Décor vide')
 return {points:new Float32Array(vertices),faces:new Uint32Array(indices),uv:new Float32Array(uv),decor:key,
  layer:key==='anneau'?.797:undefined,mineral:!!mineral}
}
export function loadDecor(key){
 if(!Object.hasOwn(scenery,key))throw Error('Décor inconnu')
 if(loaded.has(key))return Promise.resolve(loaded.get(key))
 if(!pending.has(key)){
  const request=fetch(new URL(key+'.bin',import.meta.url)).then(async response=>{
   if(!response.ok)throw Error(key+' '+response.status)
   const data=decodeDecor(key,await response.arrayBuffer())
   loaded.set(key,data)
   return data
  }).catch(error=>{failed.add(key);console.warn(error);return null}).finally(()=>pending.delete(key))
  pending.set(key,request)
 }
 return pending.get(key)
}
export function decor(key,pixels,quality){
 if(quality<.75||pixels<scenery[key][2]*(quality<.85?1.6:1))return null
 if(!loaded.has(key)&&!pending.has(key)&&!failed.has(key))loadDecor(key)
 return loaded.get(key)??null
}

// Standard vertex colours for the Three.js inspection and shipyard scenes.
export function decorGeometry(T,data){
 const geo=new T.BufferGeometry(),p=data.points,n=p.length/10
 const position=new Float32Array(n*3),normal=new Float32Array(n*3),color=new Float32Array(n*3)
 const c=new T.Color()
 for(let i=0;i<n;i++){
  const k=10*i
  for(let j=0;j<3;j++){position[3*i+j]=p[k+j];normal[3*i+j]=p[k+3+j]}
  c.setRGB(Math.abs(p[k+6]),p[k+7],p[k+8],T.SRGBColorSpace)
  c.multiplyScalar(p[k+9]?4:1).toArray(color,3*i)
 }
 for(const [key,a] of Object.entries({position,normal,color}))geo.setAttribute(key,new T.BufferAttribute(a,3))
 geo.setAttribute("uv",new T.BufferAttribute(data.uv,2))
 geo.setIndex(new T.BufferAttribute(data.faces,1))
 return geo
}

export const plated=['anneau','relais','convoi','epave']
// Object-space strata stay fixed to the rock as it tumbles. Fade subpixel
// ridges before differentiating the height field to avoid sparkling at range.
export function mineralFinish(T){
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:.09,roughness:.94})
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 ore;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nore=position;')
  shader.fragmentShader=`
   varying vec3 ore;
   float chip(vec3 p){
    p=fract(p*vec3(.1031,.1030,.0973));
    p+=dot(p,p.yzx+33.33);
    return fract((p.x+p.y)*p.z);
   }
   float vein(vec3 p){
    vec3 a=floor(p),f=fract(p);
    f=f*f*(3.-2.*f);
    vec3 x=vec3(1.,0.,0.),y=x.zxy,z=x.yzx;
    return mix(mix(mix(chip(a),chip(a+x),f.x),mix(chip(a+y),chip(a+x+y),f.x),f.y),
               mix(mix(chip(a+z),chip(a+x+z),f.x),mix(chip(a+y+z),chip(a+1.),f.x),f.y),f.z);
   }
  `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float pixel=length(fwidth(ore));
    float big=vein(ore*5.);
    float edge=vein(ore*16.+big*2.7);
    float ridge=vein(ore*45.+edge*2.);
    float dust=vein(ore*138.);
    float sharp=1.-smoothstep(.006,.026,pixel);
    float cleft=smoothstep(.008,.066,abs(edge+.15*ridge-.61));
    float fleck=(chip(floor(ore*315.))-.5)*(1.-smoothstep(.002,.012,pixel));
    float field=.26*edge+.41*ridge+.23*dust+.1*cleft;
    diffuseColor.rgb*=mix(.96, (.47+.4*big+.66*field+fleck*.55)*(.69+.32*cleft),sharp);
   `).replace('#include <normal_fragment_maps>',`
    vec3 a1=dFdx(-vViewPosition),a2=dFdy(-vViewPosition);
    vec3 b1=cross(a2,normal),b2=cross(normal,a1);
    float det=dot(a1,b1);
    vec3 slope=(dFdx(field)*b1+dFdy(field)*b2)*sign(det);
    normal=normalize(normal-.017*sharp*slope/max(abs(det),1.e-9));
   `)
 }
 return material
}

// R = metal wear, G = paint, B = stencil. The relief atlas encodes
// tangent-space normals in RG and roughness in B.
export function paintedFinish(T,key,size,refresh=()=>{}){
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.52,metalness:.4})
 const loader=new T.TextureLoader()
 let released=false,ready=0,broken=false
 function texture(stem){
  const tex=loader.load(new URL(stem+'-'+size+'.webp',import.meta.url).href,()=>{
   if(!released&&!broken&&++ready===2){
    mat.map=ink;mat.normalMap=relief;mat.needsUpdate=true
    refresh()
   }
  },undefined,()=>{
   broken=true
  })
  tex.flipY=false;tex.anisotropy=4
  return tex
 }
 const ink=texture(key),relief=texture(key+'-relief')
 mat.addEventListener('dispose',()=>{released=true;ink.dispose();relief.dispose()})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
   #ifdef USE_MAP
    vec3 plate=texture2D(map,vMapUv).rgb;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.098,.024),plate.g*.8);
    diffuseColor.rgb*= (.52+plate.r)* (1.-.84*plate.b);
   #endif
  `).replace('#include <normal_fragment_maps>',`
   #ifdef USE_NORMALMAP
    vec3 relief=texture2D(normalMap,vNormalMapUv).rgb;
    roughnessFactor=.22+relief.b*.58;
    normal=normalize(tbn*vec3((relief.xy-.5)*1.5,1.));
   #endif
  `)
 }
 return mat
}
