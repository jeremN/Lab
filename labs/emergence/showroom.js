import {districtsList,families} from './blueprints.js'
import {monuments} from './regions.js'
import {metropolis} from './metropolis.js'
import {projects,kits} from './megas.js'
const exhibits=[
 ['Belvédère · gare aérienne','belvedere'],['Portique · tours jumelles','portique'],['Raffinerie solaire','raffinerie'],['Navette interquartiers','taxi'],
 ['Complexe sidérurgique','works'],['Centrale thermique','thermal'],['Réacteurs à fusion','fusion'],
 ['Terminal portuaire','terminalHD','jib'],['Cargo côtier','freighter'],['Arcologie','arcology'],
 ['Institut scientifique','research'],['Ascenseur orbital · ancrage','anchor'],
 ...Array.from({length:6},(_,i)=>['Tour '+(i+1),'spire'+i,'crown'+i]),
 ...Array.from({length:6},(_,i)=>['Résidence '+(i+1),'court'+i]),
 ...monuments.map((name,i)=>[name,'civic'+i]),
 ['Aéroport','airport'],['Avion-cargo','airliner'],['Moissonneuse','harvester'],
 ['Coopérative agricole','elevatorFarm'],['Colonie océanique','oceanLab'],
 ...projects.map((title,i)=>[title,...[1,2,3].map(n=>kits[i]+n)])
]
export function inspectModels(){
 const T=window.THREE,box=document.querySelector('#showroom'),holder=box.querySelector('section')
 const select=box.querySelector('select'),zoom=box.querySelector('input')
 const renderer=new T.WebGLRenderer({antialias:true,alpha:true})
 renderer.setPixelRatio(Math.min(1.6,devicePixelRatio))
 const canvas=renderer.domElement
 holder.replaceChildren(canvas)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,20)
 const sun=new T.DirectionalLight(0xffe6c1,2.4)
 sun.position.set(-2,4,2)
 const rim=new T.DirectionalLight(0x87deff,2.1)
 rim.position.set(1,1,-2)
 scene.add(sun,rim,new T.HemisphereLight(0xecfdff,0xaab4cc,1.15))
 const models=metropolis(T,(shape,n,mat)=>{
  const m=new T.InstancedMesh(shape,mat,1)
  m.visible=false
  scene.add(m)
  return m
 })
 const grid=new T.GridHelper(12,60,0x528696,0x284757)
 grid.position.y=-.51
 scene.add(grid)
 let kit
 let yaw=.65,angle=.49,drag,frame,center,extent
 function render(){
  const width=holder.clientWidth,height=holder.clientHeight
  const size=extent/Number(zoom.value)
  renderer.setSize(width,height,false)
  camera.right=-(camera.left=-size*Math.max(1,width/height))
  camera.top=-(camera.bottom=-size*Math.max(1,height/width))
  camera.position.set(Math.sin(yaw)*Math.cos(angle),Math.sin(angle),Math.cos(yaw)*Math.cos(angle)).multiplyScalar(5).add(center)
  camera.lookAt(center);camera.updateProjectionMatrix()
  renderer.render(scene,camera)
 }
 function request(){cancelAnimationFrame(frame);frame=requestAnimationFrame(render)}
 function change(){
  if(kit){scene.remove(kit);kit.geometry.dispose();kit.dispose();kit=null}
  const index=select.selectedIndex
  const [,...parts]=exhibits[index]||[]
  for(const m of Object.values(models))if(m.isMesh)m.visible=false
  const bounds=new T.Box3()
  for(const name of parts){
   const m=models[name]
   m.visible=true
   if(name==='jib')m.position.set(.27,.596,.225)
   bounds.expandByObject(m)
  }
  if(index>=exhibits.length){
   const {family,i}=districtsList[index-exhibits.length]
   kit=models.avenue(family,i);kit.visible=true;bounds.expandByObject(kit)
  }
  center=bounds.getCenter(new T.Vector3())
  extent=bounds.getSize(new T.Vector3()).length()*.53
  zoom.value=1
  request()
 }
 select.replaceChildren(...exhibits.map(([label])=>new Option(label)))
 for(const [index,name] of families.entries()){
  const group=document.createElement('optgroup')
  group.label=name
  for(const row of districtsList)if(row.family===index)group.append(new Option(row.label))
  select.append(group)
 }
 select.onchange=change
 for(const button of box.querySelectorAll('[data-step]'))button.onclick=()=>{
  select.selectedIndex=(select.selectedIndex+Number(button.dataset.step)+select.length)%select.length
  change()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=e}
 canvas.onpointermove=e=>{
  if(!drag||drag.pointerId!==e.pointerId)return
  yaw-=(e.clientX-drag.clientX)*.013
  angle=Math.min(1.54,Math.max(.05,angle+(e.clientY-drag.clientY)*.011))
  drag=e;request()
 }
 canvas.onlostpointercapture=()=>drag=null
 zoom.oninput=request
 canvas.onwheel=e=>{e.preventDefault();zoom.value=Number(zoom.value)*Math.exp(-e.deltaY*.001);request()}
 const resize=new ResizeObserver(request)
 box.onclose=()=>{
  resize.disconnect();cancelAnimationFrame(frame)
  scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();if(m.isInstancedMesh)m.dispose()})
  renderer.dispose();renderer.forceContextLoss();canvas.remove()
  for(const b of box.querySelectorAll("[data-step]"))b.onclick=null
  box.onclose=select.onchange=zoom.oninput=null
 }
 box.showModal()
 change();resize.observe(holder)
}
