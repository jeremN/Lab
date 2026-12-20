import {monuments} from './regions.js'
import {metropolis} from './metropolis.js'
const exhibits=[
 ['Complexe sidérurgique','works'],['Centrale thermique','thermal'],['Réacteurs à fusion','fusion'],
 ['Terminal portuaire','terminalHD','jib'],['Cargo côtier','freighter'],['Arcologie','arcology'],
 ['Institut scientifique','research'],['Ascenseur orbital · ancrage','anchor'],
 ...Array.from({length:6},(_,i)=>['Tour '+(i+1),'spire'+i,'crown'+i]),
 ...Array.from({length:6},(_,i)=>['Résidence '+(i+1),'court'+i]),
 ...monuments.map((name,i)=>[name,'civic'+i]),
 ['Aéroport','airport'],['Avion-cargo','airliner'],['Moissonneuse','harvester'],
 ['Coopérative agricole','elevatorFarm'],['Colonie océanique','oceanLab']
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
  const [,main,addon]=exhibits[select.selectedIndex]
  for(const m of Object.values(models))m.visible=false
  const bounds=new T.Box3()
  for(const name of [main,addon].filter(Boolean)){
   const m=models[name]
   m.visible=true
   if(name==='jib')m.position.set(.27,.596,.225)
   bounds.expandByObject(m)
  }
  center=bounds.getCenter(new T.Vector3())
  extent=bounds.getSize(new T.Vector3()).length()*.53
  zoom.value=1
  request()
 }
 select.replaceChildren(...exhibits.map(([label])=>new Option(label)))
 select.onchange=change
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
  box.onclose=select.onchange=zoom.oninput=null
 }
 box.showModal()
 change();resize.observe(holder)
}
