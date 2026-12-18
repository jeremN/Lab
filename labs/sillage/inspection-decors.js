import {scenery,loadDecor,decorGeometry,plated,mineralFinish,paintedFinish} from './decors.js'
import {starfield} from './starfield.js'
import {atlasSize} from './plating.js'
const T=window.THREE,canvas=document.querySelector('canvas'),select=document.querySelector('select')
const $=id=>document.getElementById(id)
const keys=Object.keys(scenery),mobile=matchMedia('(pointer:coarse)').matches
for(const key of keys)select.add(new Option(scenery[key][0],key))
let quality='auto'
try{quality=localStorage.getItem('sillage-graphics')||quality}catch{}
const renderer=new T.WebGLRenderer({canvas,antialias:true})
renderer.toneMapping=T.ACESFilmicToneMapping
renderer.toneMappingExposure=1.16
renderer.shadowMap.enabled=quality!=='eco'
renderer.shadowMap.type=T.PCFSoftShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,60)
scene.background=starfield(T)
const sun=new T.DirectionalLight(0xffe6c6,3.8),rim=new T.DirectionalLight(0x99ccff,3.4)
sun.position.set(3,5,4);rim.position.set(-4,1,-3)
sun.castShadow=true
sun.shadow.mapSize.setScalar(mobile?1024:2048)
Object.assign(sun.shadow.camera,{left:-2.2,right:2.2,bottom:-2.2,top:2.2,near:.1,far:12})
sun.shadow.normalBias=.006
scene.add(sun,rim,new T.HemisphereLight(0xc3e6ff,0x86736d,.93))
const axis=new T.Group()
scene.add(axis)
let item,zoom=1,frame=0,last=0,token=0,spin=!matchMedia('(prefers-reduced-motion: reduce)').matches
function request(){if(!frame)frame=requestAnimationFrame(draw)}
function draw(now){
 frame=0
 if(spin&&item)axis.rotation.z+=Math.min(.06,(now-last)/1000)*.15
 last=now
 camera.position.z=3.82/Math.min(1,camera.aspect)/zoom
 renderer.render(scene,camera)
 if(spin&&item)request()
}
function resize(){
 const w=innerWidth,h=innerHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,2,Math.sqrt((mobile?1300000:3200000)/(w*h))))
 renderer.setSize(w,h,false)
 camera.aspect=w/h;camera.updateProjectionMatrix();request()
}
async function show(){
 const id=++token,key=keys.includes(location.hash.slice(1))?location.hash.slice(1):keys[0]
 select.value=key
 $('count').textContent='DÉCORS   /   '+String(select.selectedIndex+1).padStart(2,'0')+'   —   '+keys.length
 $('info').textContent='Chargement…'
 $('count').parentNode.querySelector('h1').textContent=scenery[key][0]
 canvas.dataset.decor=''
 if(item){axis.remove(item);item.geometry.dispose();item.material.dispose();item=null}
 request()
 const data=await loadDecor(key)
 if(id!==token)return
 if(!data){$('info').textContent='Décor indisponible. Recharge la page pour réessayer.';return}
 const size=Math.min(renderer.capabilities.maxTextureSize,atlasSize(key,quality,mobile))
 const material=data.mineral?mineralFinish(T):plated.includes(key)?paintedFinish(T,key,size,request):
  new T.MeshStandardMaterial({vertexColors:true,metalness:.37,roughness:.5})
 const geo=decorGeometry(T,data)
 geo.center();geo.computeBoundingSphere()
 item=new T.Mesh(geo,material)
 item.castShadow=item.receiveShadow=true
 item.scale.setScalar(1/geo.boundingSphere.radius)
 axis.add(item)
 axis.rotation.set(key==='anneau'?-.76:-.77,0,-.42,'XYZ')
 zoom=1
 $('info').textContent=scenery[key][1]
 canvas.dataset.decor=key
 request()
}
function step(n){location.hash=keys[(select.selectedIndex+n+keys.length)%keys.length]}
function magnify(n){zoom=Math.min(3,Math.max(.65,n));request()}
function rotate(on){spin=on;$('spin').setAttribute('aria-pressed',String(on));request()}
select.onchange=()=>location.hash=select.value
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('more').onclick=()=>magnify(zoom*1.22)
$('less').onclick=()=>magnify(zoom/1.22)
$('spin').onclick=()=>rotate(!spin)
const fingers=new Map()
function distance(){const [a,b]=fingers.values();return Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))}
canvas.onpointerdown=e=>{
 rotate(false);canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
}
canvas.onpointermove=e=>{
 const before=fingers.get(e.pointerId)
 if(!before)return
 const d=fingers.size===2?distance():0
 fingers.set(e.pointerId,e)
 if(d)magnify(zoom*distance()/d)
 else{
  axis.rotation.z+=(e.x-before.x)*.009
  axis.rotation.x+=(e.y-before.y)*.009
  request()
 }
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>fingers.delete(e.pointerId)
canvas.onwheel=e=>{e.preventDefault();magnify(zoom*Math.exp(-e.deltaY*.001))}
onkeydown=e=>{
 if(e.target===select)return
 if(e.key==='ArrowRight')step(1)
 if(e.key==='ArrowLeft')step(-1)
}
onresize=resize;onhashchange=show
rotate(spin);resize();show()
