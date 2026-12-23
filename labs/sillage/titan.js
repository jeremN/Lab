import {buildHull,finishes,sections} from './dockyard.js'

// Three.js world basis is X/up/Z. Blender builds the shipyard on XY.
export async function titan(T,small){
 const yard=new T.Group(),ring=new T.Group(),paint=finishes('titan')
 yard.add(ring);ring.rotation.x=-Math.PI/2
 ring.position.set(9,-12,-29)
 const radians=Math.PI/12
 const clamps=[],beacons=[]
 for(const {tag,m,geo} of await sections('titan')){
  if(tag==='clamp'){
   for(const side of [-1,1])for(let i=0;i<4;i++){
    const hinge=new T.Group(),arm=new T.Mesh(geo,paint[m])
    hinge.add(arm);yard.add(hinge)
    hinge.position.set(4.8+i*2.15,-7.92,-2+side*2.52)
    arm.rotation.x=-Math.PI/2;arm.rotation.z=side*Math.PI/2
    arm.scale.setScalar(2.42)
    clamps.push({hinge,side})
   }
   continue
  }
  const stride=tag==='tower'?4:tag==='pier'?3:1
  const mesh=new T.InstancedMesh(geo,paint[m],24/stride)
  if(small&&m!==3&&m!==6){
   mesh.material=new T.MeshLambertMaterial({color:paint[m].color,side:T.DoubleSide})
  }
  const matrix=new T.Matrix4()
  for(let i=0;i<mesh.count;i++)mesh.setMatrixAt(i,matrix.makeRotationZ((i*stride-6+(tag==="tower"?2:0))*radians))
  ring.add(mesh)
 }
 // The transfer cradle sits above the northern radial pier.
 const steel=paint[5],box=new T.BoxGeometry()
 function beam(x,y,z,w,h,d,mat){
  const o=new T.Mesh(box,mat);o.position.set(x,y,z);o.scale.set(w,h,d);yard.add(o);return o
 }
 for(const side of [-1,1]){
  beam(8,-8,-2+side*2.49,11,.46,.58,steel)
  for(let i=0;i<4;i++){
   const x=4.8+i*2.15
   beam(x,-9.6,-2+side*2.49,.62,3.2,.53,paint[0])
   if(side===1)beam(x,-10,-2,.54,.6,5.37,steel)
   beacons.push(beam(x,-7.74,-2+side*2.75,.72,.19,.15,paint[6]))
  }
 }
 // Trussed transverse transfer bridge between the radial pier and both rails.
 const braces=[]
 for(const side of [-1,1]){
  const z=-2+side*2.52
  beam(8,-10.65,z,10.6,.32,.49,steel)
  beam(8,-8.22,z+.28*side,10.6,.047,.09,paint[6])
  for(let i=0;i<3;i++){
   const x=5.875+i*2.15
   for(const sign of [-1,1]){
    const brace=beam(x,-9.41,z,.103,3.04,.14,steel)
    brace.rotation.z=sign*.745
   }
   for(let j=0;j<7;j++){
    const o=new T.Object3D()
    o.position.set(x-.78+j*.26,-8.02,z+.29*side)
    o.scale.set(.12,.27,.11);o.updateMatrix()
    braces.push(o.matrix)
   }
  }
 }
 const rail=new T.InstancedMesh(box,paint[2],braces.length)
 braces.forEach((m,i)=>rail.setMatrixAt(i,m));yard.add(rail)
 const ships=[]
 const fleet=[['isthme',624,8,-6.12,-2],['ecarlate',448,24,1,-17],['salve',216,2,-4,-12],['vesper',392,39,-4,-26]]
 const bodies=await Promise.all(fleet.map(([id])=>buildHull(id)))
 for(const [i,[,length,x,y,z]] of fleet.entries()){
  const body=bodies[i],node=new T.Group()
  node.add(body);node.scale.setScalar(length/60/body.userData.length)
  node.rotation.set(-Math.PI/2,-Math.PI/2,0,'YXZ')
  yard.add(node);ships.push({node,x,y,z})
 }
 // Parent each plume to the uncentred carrier mesh in its own drawing units.
 const jets=[]
 const lightMat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock:{value:0}},
  vertexShader:`varying vec2 v;varying float edge;
   void main(){
    v=uv;vec4 p=modelViewMatrix*vec4(position,1.);
    edge=abs(dot(normalize(normalMatrix*normal),normalize(p.xyz)));
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`varying vec2 v;varying float edge;uniform float clock;
   void main(){
    float cells=.67+.33*cos(44.*v.y-4.*clock+.28*sin(v.x*31.4));
    float glow=pow(1.-v.y,1.35)*(.35+edge)*cells;
    gl_FragColor=vec4(mix(vec3(.94,1.,1.),vec3(.09,.48,1.),smoothstep(0.,.4,v.y)),glow);
   }`
 })
 const carrier=bodies[0], unit=13/840
 const cone=new T.ConeGeometry(23*unit,1,16,1,true)
 for(const x of [-88,88])for(const z of [-30,30]){
  const plume=new T.Mesh(cone,lightMat)
  plume.rotation.z=Math.PI
  plume.position.set(x*unit,-420*unit,z*unit)
  jets.push(plume);carrier.add(plume)
 }
 const hot=new T.PointLight(0xff7629,62,18,2)
 hot.position.set(7,-6,0);yard.add(hot)
 const jet=new T.PointLight(0x71dfff,0,10,2);yard.add(jet)
 const smooth=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)}
 return {yard,carrier:ships[0].node,animate(p,t){
  yard.position.set(17-p.x,0,21-p.y)
  const release=smooth((t-1.6)/2),lift=smooth((t-3.6)/4),burn=smooth((t-7)/2)
  for(const {hinge,side} of clamps)hinge.rotation.x=side*release*1.83
  beacons.forEach((o,i)=>o.material=t>(i%4)*.43?paint[3]:paint[6])
  for(const [i,{node,x,y,z}] of ships.entries()){
   const travel=i===0?37*smooth((t-7)/21):i===1?-.22*t:i===2?12*Math.sin(.126*t):0
   node.position.set(x+travel,y+(i===0?lift*3.4:0),z)
   if(i===1)node.rotation.y=Math.PI/2
   if(i===2)node.rotation.y=-Math.PI/2+.24*Math.sin(.126*t)
  }
  lightMat.uniforms.clock.value=t
  for(const plume of jets){
   const l=burn*(2.85+.22*Math.sin(t*37))/ships[0].node.scale.x
   plume.visible=l>.001
   plume.scale.y=l
   plume.position.y=-420*unit-l/2
  }
  jet.position.copy(ships[0].node.position);jet.position.x-=5.7;jet.intensity=burn*44
  hot.intensity=42+36*release
 }}
}
