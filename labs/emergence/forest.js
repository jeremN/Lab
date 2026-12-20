// Merge a trunk and crown into each near-view prototype. Separate colour
// weights keep the lower branches dark while snow settles on upward faces.
export function crown(T,pine){
 const vertices=[],colors=[]
 function append(shape,x,y,z,w,h,d,warm,green,blue){
  const pos=shape.attributes.position
  for(let i=0;i<(shape.index?.count||pos.count);i++){
   const j=shape.index?shape.index.getX(i):i
   const shade=.91+.16*pos.getY(j)
   vertices.push(x+pos.getX(j)*w,y+pos.getY(j)*h,z+pos.getZ(j)*d)
   colors.push(warm*shade,green*shade,blue*shade)
  }
  shape.dispose()
 }
 append(new T.CylinderGeometry(.094,.16,1,5,1,true),0,-.52,0,1,.97,1,1.14,.36,.19)
 if(pine){
  for(let j=0;j<4;j++){
   const w=.99-.155*j
   append(new T.ConeGeometry(1,1,8).rotateY(j*.53),.025*j,-.13+.278*j,0,w,.78,w,.72+j*.15,.74+j*.17,.76+j*.16)
  }
 }else{
  for(let i=0;i<5;i++){
   const a=i*2.39,r=i===4?0:.46
   const size=i===4?.72:.51+.09*Math.sin(i*7)
   append(new T.IcosahedronGeometry(1),Math.cos(a)*r,i===4?.57:.081*i,Math.sin(a)*r,size,size*.94,size,.86+i*.095,.75+i*.106,.77+i*.095)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 return geo
}
// Populate nearby groves from a stable seed, reserving clearings for cities.
export function forest(T,scene,vec,radius,random,groves,g,small,software,valley=()=>0,temp=()=>15){
 const {PI,sin,cos,floor,max,min}=Math,tau=2*PI
 const cap=software?9400:small?17500:43000
 const material=new T.MeshLambertMaterial({flatShading:true})
 const breeze={value:0}
 const canopy=new T.MeshLambertMaterial({flatShading:true,vertexColors:true})
 canopy.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze
  shader.vertexShader='uniform float breeze; attribute float frost;\n'+shader.vertexShader
   .replace('#include <color_vertex>',`#include <color_vertex>
    float cap=frost*smoothstep(-.4,.51,normal.y+position.y*.59);
    vColor.xyz=mix(vColor.xyz,vec3(.69,.82,.87),cap);`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
    float phase=dot(instanceMatrix[3].xyz,vec3(152.,87.,111.));
    transformed.x+=.048*sin(phase+breeze*1.83)*smoothstep(-.38,1.,position.y);`)
 }
 const nearCap=software?1400:small?2900:7200
 function batch(shape,close=false){
  const mesh=new T.InstancedMesh(shape,close?canopy:material,close?nearCap:cap)
  if(close)shape.setAttribute('frost',new T.InstancedBufferAttribute(new Float32Array(nearCap),1))
  mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=true;scene.add(mesh)
  return mesh
 }
 const broad=batch(new T.DodecahedronGeometry(1)),fir=batch(new T.ConeGeometry(1,2,6))
 const oak=batch(crown(T,false),true),spruce=batch(crown(T,true),true)
 const meshes=[broad,fir,oak,spruce]
 const obj=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0)
 const ash=new T.Color(0x392c27),smog=new T.Color(0x887444),sprout=new T.Color(0x75b553)
 const foliage=[0x235444,0x337042,0x597336,0xd78e33,0x9a492d,0x81973e]
 for(const p of groves)p.n=vec(p.u*tau,(p.v-.5)*PI)
 let previous,level=-1,townCount=-1,detail=-1
 function draw(center,zoom,visible,time=0,quality=2){
  breeze.value=time
  for(const m of meshes)m.visible=visible&&zoom>.85
  if(!broad.visible)return false
  const lod=zoom>9?3:zoom>4?2:zoom>2?1:0
  if(level===lod&&detail===quality&&townCount===g.cities.length&&previous.distanceToSquared(center)<[.35,.17,.055,.012][lod])return false
  previous=center.clone();level=lod;detail=quality;townCount=g.cities.length
  const cities=g.cities.filter(c=>c.pop).map(c=>({
   n:vec(c.k%96*PI/48,((floor(c.k/96)+.5)/48-.5)*PI),
   fire:(c.region?.fire||0)/3,restored:min(1,(c.reclaimed||0)/5)
  }))
  for(const m of meshes)m.count=0
  let trees=0
  const selected=groves.filter(p=>center.dot(p.n)>[-.25,.25,.69,.915][lod])
  const density=min([42,73,170,380][lod],cap/max(1,selected.length))
  for(const p of selected){
   const {u,v,size,tint}=p
   const rand=random(floor(u*1e8)),neighbors=cities.filter(c=>c.n.dot(p.n)>.99)
   let burn=0,growth=0
   for(const c of neighbors){
    const influence=max(0,1-(1-c.n.dot(p.n))/.005)
    burn=max(burn,c.fire*influence)
    growth=max(growth,c.restored*influence)
   }
   const variety=tint<.67?floor(tint*4.4):tint<.85?3:tint<.96?4:5
   const k=floor(v*48)*96+Math.round(u*96)%96
   const cover=g.waterways?.cover?.[k]??54
   const frost=min(1,(g.waterways?.snow?.[k]||0)/92)*max(0,min(1,(7-temp(k))/8))
   const haze=(g.currents?.haze?.[k]||0)/100
   const total=Math.ceil(density*size/10*min(1.13,cover/65)*(1-.54*burn)*(1+.36*growth))
   for(let j=0;j<total&&trees<cap;j++){
    const a=tau*rand(),r=Math.sqrt(rand())*size*.0036
    const x=u+cos(a)*r/tau,y=v+sin(a)*r/PI
    const sz=(.00065+rand()*.00105)*[2.15,1.58,1.15,1][lod],shade=.64+rand()*.78
    if(valley(x,y)>.87)continue
    const z=radius(x,y)
    if(z<1.0006||Math.abs(y-.5)>.32)continue
    const n=vec(x*tau,(y-.5)*PI)
    if(neighbors.some(c=>c.n.dot(n)>.99888))continue
    const pine=variety===0||Math.abs(y-.5)>.24
    const closest=pine?spruce:oak
    const focus=lod===3&&center.dot(n)>(quality===0?.989:.969)&&closest.count<nearCap
    const m=focus?closest:pine?fir:broad
    if(focus)m.geometry.attributes.frost.setX(m.count,frost)
    obj.position.copy(n).multiplyScalar(z+sz*(pine?1.46:focus?1.04:.75))
    obj.quaternion.setFromUnitVectors(up,n)
    if(focus)obj.rotateY(j*2.39)
    obj.scale.set(sz,sz*(pine?1.96:1.26),sz);obj.updateMatrix()
    trees++
    color.setHex(foliage[pine?0:variety])
     .lerp(sprout,growth*.65).lerp(smog,max(haze,1-cover/42)*.74).lerp(ash,burn)
     .multiplyScalar(shade)
    m.setColorAt(m.count,color);m.setMatrixAt(m.count++,obj.matrix)
   }
  }
  for(const m of meshes){
   if(m.geometry.attributes.frost)m.geometry.attributes.frost.needsUpdate=true
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
  return true
 }
 return {draw,refresh(){level=-1}}
}
