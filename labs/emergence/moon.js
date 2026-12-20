import {metropolis} from './metropolis.js'
import {colors} from './systems.js'
import {peoples} from './commonwealth.js'

// A small, on-demand scene. No animation loop, WebGL context released on exit.
export function colony(canvas,space,report){
 const T=window.THREE,scene=new T.Scene(),camera=new T.PerspectiveCamera(36,2,.02,60)
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setSize(1280,640,false)
 renderer.setClearColor(0x040b18)
 const sun=new T.DirectionalLight(0xffefd7,3)
 sun.position.set(-5,3,1)
 scene.add(sun,new T.HemisphereLight(0xe4eeff,0x35415a,1.15))
 function mesh(geometry,material,x,y,z){
  const m=new T.Mesh(geometry,material)
  m.position.set(x,y,z);scene.add(m);return m
 }
 const ground=new T.PlaneGeometry(34,34,170,170).rotateX(-Math.PI/2)
 const attr=ground.attributes.position
 const {sin,cos,hypot,max,min,exp,PI}=Math
 for(let i=0;i<attr.count;i++){
  const x=attr.getX(i),z=attr.getZ(i)
  let height=.11*sin(x*3+cos(z*2))+.18*cos(z*2)+.052*sin(i*57)
  for(const [a,b,r] of [[-4,-3,1.5],[3,-4,1.8],[5,.6,1],[-4,3,.8],[1,5,1.4]]){
   const d=hypot(a-x,b-z)/r
   height+=r*(.16*exp(-65*(d-1)**2)-.48*max(0,1-d*d))
  }
  attr.setY(i,height*min(1,max(0,hypot(x,z)-2.5)))
 }
 ground.computeVertexNormals()
 mesh(ground,new T.MeshStandardMaterial({color:0x757984,flatShading:true}),0,-.015,0)
 const models=metropolis(T,(shape,n,mat)=>{
  const m=new T.InstancedMesh(shape,mat,n)
  m.count=0;m.frustumCulled=false;scene.add(m);return m
 })
 const model=new T.Object3D()
 function place(name,x,z,size,angle){
  const m=models[name]
  model.position.set(x,size*.5,z);model.scale.setScalar(size);model.rotation.y=angle
  model.updateMatrix();m.setMatrixAt(m.count++,model.matrix)
 }
 if(space.bases.length)place('institute5',0,0,1.05,0)
 const panels=new T.MeshStandardMaterial({color:0x345481,metalness:.4})
 for(const id of space.bases){
  const a=id*PI/3,x=sin(a),z=cos(a)
  const conduit=new T.MeshStandardMaterial({color:colors[id],emissive:colors[id],emissiveIntensity:.31})
  mesh(new T.BoxGeometry(.105,.059,1.55),conduit,.78*x,.03,.78*z).rotation.y=a
  place('institute'+id,x*1.52,z*1.52,.83,a)
  const tier=space.workshops?.[id]||0
  if(tier)place('energy'+id,x*1.77+z*.66,z*1.77-x*.66,.51,a)
  if(tier>1)place('garden'+id,x*1.77-z*.66,z*1.77+x*.66,.52,a)
  for(let i=-1;i<=1;i++){
   mesh(new T.BoxGeometry(.22,.045,.36),panels,x*2.18+z*i*.25,.068,z*2.18-x*i*.25).rotation.y=a
  }
 }
 report.textContent=space.bases.map(i=>peoples[i]+' · '+['Avant-poste','Raffinerie','Habitat'][space.workshops?.[i]||0]).join('   /   ')||'Aucune implantation lunaire pour le moment.'
 let yaw=.43,last
 function draw(){
  camera.position.set(6*sin(yaw),4.3,6*cos(yaw));camera.lookAt(0,.15,0);renderer.render(scene,camera)
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);last=e.clientX}
 canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw+=(last-e.clientX)*.013;last=e.clientX;draw()}}
 draw()
 return ()=>{
  canvas.onpointerdown=canvas.onpointermove=null
  scene.traverse(o=>{o.geometry?.dispose();o.material?.dispose();if(o.isInstancedMesh)o.dispose()})
  renderer.dispose();renderer.forceContextLoss();canvas.remove()
 }
}
