import {pedestrian} from './marche.js'
// One batched mesh for the station shell and one for the luminous strips.
export async function interior(canvas,room,notify){
 if(!window.THREE)await new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.onload=resolve;script.onerror=reject;script.src='../clairiere/three.min.js'
  document.head.append(script)
 })
 const T=window.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(73,1,.04,90)
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setSize(740,480,false)
 scene.background=new T.Color(0x040918)
 scene.fog=new T.FogExp2(0x0b1626,.036)
 scene.add(new T.HemisphereLight(0xdcf6ff,0x8292ae,1.22))
 const lamp=new T.PointLight(0xffdfac,2.4,8)
 scene.add(lamp)
 const cubes=[[],[]],body=new T.Object3D(),geometry=new T.BoxGeometry()
 function block(x,y,z,w,h,d,c,lit=0,tilt=0){
  body.position.set(x,y,z);body.rotation.z=tilt;body.scale.set(w,h,d);body.updateMatrix()
  cubes[lit].push([body.matrix.clone(),new T.Color(c)])
 }
 const metal=0x516071,ink=0x172335,white=0xb9c6cb,gold=0xd38c43
 // A central spine joins four bays, each with a different service assembly.
 for(let z=-9;z<=9;z++){
  block(0,-.08,z,4,.16,.985,metal)
  block(0,3.55,z,4,.12,.98,ink)
  for(const s of [-1,1]){
   block(s*1.52,.012,z,.048,.02,.98,0xffba57,1)
   if(Math.abs(Math.abs(z)-5)>1)block(2*s,1.7,z,.14,3.5,1,ink)
   if(z%2===0&&Math.abs(z)!==4&&Math.abs(z)!==6){
    block(s*1.86,1.45,z,.23,2.9,.26,metal)
    block(s*1.53,3.15,z,.22,1.13,.26,white,0,s*.81)
   }
  }
  block(0,3.45,z,.57,.04,.84,0xb5eaff,1)
 }
 for(const s of [-1,1])block(0,1.75,9.5*s,4,3.5,.1,metal)
 const rooms=[[-4,-5],[4,-5],[-4,5],[4,5]]
 for(const [i,[x,z]] of rooms.entries()){
  const s=Math.sign(x),color=[0x54d8ff,0xffae55,0x68f7be,0xd3caff][i]
  for(let k=0;k<8;k++){
   const u=s*(k+2.5)
   block(u,-.09,z,.99,.18,7,metal)
   block(u,3.55,z,.99,.14,7,ink)
   for(const j of [-1,1]){
    block(u,1.7,z+j*3.5,1,3.6,.18,metal)
    block(u,1.9,z+j*3.38,.88,2.5,.12,ink)
    block(u,3.38,z+j*1.2,.89,.06,.12,color,1)
    block(u,.01,z+j*1.2,.95,.02,.04,color,1)
    if(k%2===0)block(u,1,z+j*3.15,.72,1.9,.38,white)
   }
  }
  for(const j of [-1,1]){
   block(2*s,1.8,z+j*2.5,.18,3.6,2,metal)
   block(2.12*s,1.5,z+j*1.47,.17,3,.1,color,1)
   block(8*s,.46,z+j*2.4,2,.9,1.4,ink)
   block(8*s,.97,z+j*2.4,1.92,.1,1.34,white)
   for(let k=0;k<6;k++)block(8*s,1.05,z+j*(1.9+.2*k),1,.05,.09,k%2?gold:color,1)
  }
  block(10*s,1.7,z,.14,3.6,7,metal)
  block(9.8*s,1.7,z,.28,2.9,5,ink)
  for(let k=0;k<14;k++){
   const v=z+(k-6.5)*.29
   if(i===0){
    block(9*s,1.72,v,1.4,2.65,.13,white)
    block(8.27*s,1.72,v,.08,2.38,.08,color,1)
   }else if(i===1){
    const y=1.5+.89*Math.cos(k*.67)
    block(9*s,y,v,1.2,.42,.26,gold)
    block(8.35*s,y,v,.08,.28,.16,color,1)
   }else if(i===2){
    for(let n=0;n<3;n++)block(9*s,1+n*.7,v,.9,.51,.28,(k+n)%3?metal:color,(k+n)%3?0:1)
   }else{
    block(9.35*s,1.7,v,.35,2.8,.28,k<7?metal:white)
    block(9.13*s,1.7,v,.1,.16,.25,k%2?ink:gold)
   }
  }
  // Service conduits, inset control banks and access steps.
  for(const j of [-1,1]){
   for(let n=0;n<3;n++){
    const u=s*(5.6+n*.3)
    block(u,1.22,2.95*j+z,.16,2.45,.16,n===1?gold:metal)
    for(const y of [.24,1.18,2.25])block(u,y,2.95*j+z,.2,.08,.2,ink)
   }
   for(let k=0;k<4;k++){
    block(9.15*s,2.4,z+j*(2.15+.22*k),.47,1.55,.18,white)
    block(8.9*s,2.8,z+j*(2.15+.22*k),.05,.11,.08,color,1)
   }
   block(7.6*s,1.55,z+j*2,.1,.79,1.2,ink)
   for(let n=0;n<5;n++)block(7.53*s,1.3+.11*n,z+j*2,.02,.036,.44+.22*Math.sin(n*2),color,1)
   for(let n=0;n<8;n++)block(s*(6+n*.29),.025,z+j*.93,.19,.04,.16,gold)
  }
  for(let n=0;n<3;n++)block(s*(8+n*.5),.09+n*.09,z,.5,.18+n*.18,1.5,metal)
  const light=new T.PointLight(color,2.8,7)
  light.position.set(s*7,2.9,z);scene.add(light)
 }
 const materials=[new T.MeshStandardMaterial({roughness:.52,metalness:.32}),new T.MeshBasicMaterial()]
 const batches=cubes.map((group,i)=>{
  const mesh=new T.InstancedMesh(geometry,materials[i],group.length)
  group.forEach(([m,c],k)=>{mesh.setMatrixAt(k,m);mesh.setColorAt(k,c)})
  scene.add(mesh);return mesh
 })
 let yaw=0,pitch=0,drag,frame,disposed=false
 const locator=canvas.parentElement.querySelector('#locator path:last-child')
 function render(){
  locator.setAttribute('transform','translate('+camera.position.x+' '+camera.position.z+') rotate('+(-yaw*180/Math.PI)+')')
  camera.rotation.set(pitch,yaw,0,'YXZ')
  lamp.position.copy(camera.position)
  renderer.render(scene,camera)
 }
 function move(i,instant=false){
  cancelAnimationFrame(frame)
  const [x,z]=rooms[i],from=camera.position.clone()
  const path=[from,new T.Vector3(0,1.58,from.z),new T.Vector3(0,1.58,z),new T.Vector3(x,1.58,z)]
  const route=new T.CurvePath()
  for(let k=1;k<4;k++)if(path[k].distanceTo(path[k-1])>.001)route.add(new T.LineCurve3(path[k-1],path[k]))
  pitch=0
  const start=performance.now()
  function glide(now){
   if(disposed)return
   const f=instant||!route.curves.length?1:Math.min(1,(now-start)/2100)
   if(f===1){camera.position.copy(path[3]);yaw=-Math.sign(x)*Math.PI/2}
   else{
    const u=f*f*(3-2*f)
    camera.position.copy(route.getPoint(u))
    const v=route.getPoint(Math.min(1,u+.085)).sub(camera.position)
    yaw=Math.atan2(-v.x,-v.z)
    frame=requestAnimationFrame(glide)
   }
   render()
  }
  glide(start)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,pitch,e.pointerId]}
 canvas.onpointermove=e=>{
  if(drag?.[4]!==e.pointerId)return
  yaw=drag[2]-(e.clientX-drag[0])*.009;pitch=Math.max(-1,Math.min(1,drag[3]-(e.clientY-drag[1])*.007))
  render()
 }
 canvas.onlostpointercapture=()=>drag=null
 const walking=pedestrian(canvas,camera,delta=>yaw+=delta,render,notify)
 move(room,true)
 return {move,free(on){cancelAnimationFrame(frame);walking.set(on)},dispose(){
  walking.dispose()
  disposed=true;cancelAnimationFrame(frame)
  batches.forEach(b=>b.dispose());materials.forEach(m=>m.dispose());geometry.dispose();renderer.dispose();renderer.forceContextLoss()
 }}
}
