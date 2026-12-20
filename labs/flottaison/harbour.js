import {load,heel,tide,margin} from './flot.js'
import {attitude,ocean} from './sea.js'
import {shipyard} from './models.js'

export function harbour(canvas,select,still){
 const T=window.THREE
 const small=innerWidth<720||navigator.hardwareConcurrency<=4
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.35:1.75))
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,95)
 scene.background=new T.Color(0x0b2830)
 const sun=new T.DirectionalLight(0xffdfae,2.4)
 sun.position.set(-7,12,5)
 scene.add(sun,new T.HemisphereLight(0xffefd9,0x538da8,1.9))
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.setScalar(small?512:1024)
 Object.assign(sun.shadow.camera,{left:-9,right:9,bottom:-9,top:9,near:1,far:36})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.018
 const sea=ocean(T,small),uniforms=sea.material.uniforms
 scene.add(sea)
 const kit=shipyard(T),piers=[],bridges=[],parts={},braces=[],rings=[]
 for(const key of ['float','crane','kitchen'])parts[key]=kit.module(key)
 const marker=new T.RingGeometry(2.16,2.26,72).rotateX(-Math.PI/2)
 const crate=new T.BoxGeometry(.37,.37,.37)
 const cargo=[0xe89540,0x92afb6,0xb4d653].map(color=>new T.MeshStandardMaterial({color}))
 const stock=new T.InstancedMesh(crate,new T.MeshStandardMaterial(),40)
 stock.frustumCulled=false;stock.castShadow=true;scene.add(stock)
 const beamGeo=new T.ConeGeometry(1.35,9,36,1,true).rotateZ(Math.PI/2).translate(4.5,0,0)
 const beam=new T.Mesh(beamGeo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:'varying float strength;void main(){strength=1.-position.x/9.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float strength;void main(){gl_FragColor=vec4(1.,.79,.32,.23*strength*strength);}'
 }))
 const lantern=new T.PointLight(0xffaf3c,8,4)
 lantern.position.y=beam.position.y=3.96
 for(let i=0;i<3;i++){
  const dock=kit.dock(i)
  dock.position.set((i-1)*4.5,0,i===1?-.75:.55)
  scene.add(dock);piers.push(dock)
  if(i===1)dock.add(beam,lantern)
  const ring=new T.Mesh(marker,new T.MeshBasicMaterial({color:0xffdb7d,side:T.DoubleSide}))
  ring.position.y=.045;dock.add(ring);rings.push(ring)
  const bars=new T.Mesh(new T.CylinderGeometry(1.968,1.968,.15,12),new T.MeshStandardMaterial({color:0xf4ac36}))
  bars.position.y=-.068;dock.add(bars);braces.push(bars)
  if(i<2){const m=kit.bridge();bridges.push(m);scene.add(m)}
 }
 const drops=[]
 for(let i=0;i<(small?450:950);i++){
  const x=Math.random()*32-16,y=Math.random()*12,z=Math.random()*24-12
  drops.push(x,y,z,x+.066,y-.28,z+.02)
 }
 const rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.Float32BufferAttribute(drops,3))
 const rain=new T.LineSegments(rainGeo,new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`uniform float time;void main(){
   vec3 p=position;
   float offset=step(.5,mod(float(gl_VertexID),2.))*.28;
   p.y=mod(p.y+offset-time*6.,12.)-offset;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`uniform float storm;void main(){gl_FragColor=vec4(.74,.93,1.,.34*storm);}`
 }))
 scene.add(rain)
 const boat=kit.skiff(),parcel=new T.Mesh(crate,cargo[0])
 parcel.position.set(.32,.33,0);boat.add(parcel);scene.add(boat)
 let yaw=.21,pitch=.59,zoom=1,dirty=true,last=0,dist=0,tap
 const fingers=new Map()
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas
  renderer.setSize(w,h,false)
  const aspect=w/h
  const size=Math.max(7.7/aspect,5.25)/zoom
  camera.top=size;camera.bottom=-size;camera.left=-size*aspect;camera.right=size*aspect
  camera.updateProjectionMatrix();dirty=true
 }
 new ResizeObserver(resize).observe(canvas)
 function magnify(ratio){zoom=Math.min(2.55,Math.max(.82,zoom*ratio));resize()}
 function distance(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
  tap=fingers.size===1?e:null
  if(fingers.size===2)dist=distance()
 }
 canvas.onpointermove=e=>{
  const old=fingers.get(e.pointerId)
  if(!old)return
  fingers.set(e.pointerId,e)
  if(fingers.size===2){
   const next=distance()
   if(dist>5&&next>5)magnify(next/dist)
   dist=next
  }else if(fingers.size===1){
   if(tap&&Math.hypot(tap.x-e.x,tap.y-e.y)<6)return
   tap=null;yaw-=(e.x-old.x)*.009;pitch=Math.max(.31,Math.min(1.35,pitch+(e.y-old.y)*.008))
   dirty=true
  }
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(fingers.delete(e.pointerId))tap=null}
 canvas.onpointerup=e=>{
  fingers.delete(e.pointerId)
  if(!tap)return
  tap=null
  const box=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.x-box.x)/box.width-1,y:1-2*(e.y-box.y)/box.height},camera)
  const hit=ray.intersectObjects(piers,false)[0]
  if(hit)select(piers.indexOf(hit.object))
 }
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
 document.querySelector('#reset').onclick=()=>{yaw=.21;pitch=.59;zoom=1;resize()}
 const helper=new T.Object3D(),axis=new T.Vector3(1,0,0)
 const world=(i,x)=>piers[i].localToWorld(new T.Vector3(x,0,0))
 const fitted=[null,null,null]
 function draw(now,g,port,item,busy,start){
  if(!dirty&&(still||now-last<(small?40:32)))return
  const dt=Math.min(.09,(now-last)/1000)
  last=now;dirty=false
  const t=still?0:now/1000,storm=(tide[g.turn]??0)/5
  uniforms.time.value=t;uniforms.storm.value=storm
  const swell=uniforms.swell.value=.8+storm*1.35
  rain.visible=storm>=.55&&!still
  sun.intensity=2.4-1.6*storm
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*23,1.05+Math.sin(pitch)*23,Math.cos(yaw)*Math.cos(pitch)*23)
  const focus=piers[port].position.clone()
  focus.y=port===1?1.44:.34
  focus.multiplyScalar(Math.min(1,Math.max(0,(zoom-1)*1.6)))
  focus.y+=1.05
  camera.position.add(focus);camera.position.y-=1.05
  camera.lookAt(focus)
  stock.count=0
  for(const [i,dock] of piers.entries()){
   const {x,z}=dock.position
   const [y,tilt,roll]=attitude(x,z,t,swell,1.33)
   const draft=.63+.035*Number(g.braced[i])+.08*Number(g.modules[i]==='float')-.045*load(g,i)
   const blend=still?1:1-Math.exp(-dt*6)
   dock.position.y+=(y+draft-dock.position.y)*blend
   dock.rotation.x+=(tilt-dock.rotation.x)*blend
   dock.rotation.z+=(roll-heel(g)*.014-dock.rotation.z)*blend
   const key=g.modules[i]
   if((fitted[i]?.name??null)!==key){
    if(fitted[i])dock.remove(fitted[i])
    fitted[i]=key?parts[key].clone():null
    if(key){fitted[i].name=key;dock.add(fitted[i])}
   }
   braces[i].visible=g.braced[i]
   rings[i].visible=i===port||margin(g,i)<0
   rings[i].material.color.setHex(margin(g,i)<0?0xff6547:0xffdb7d)
   dock.updateMatrixWorld()
   let j=0
   g.stock[i].forEach((n,k)=>{
    for(let b=0;b<n;b++,j++){
     helper.position.set((j%5-2)*.416,.204+.39*Math.floor(j/5),1.08)
     helper.updateMatrix();helper.matrix.premultiply(dock.matrixWorld)
     stock.setMatrixAt(stock.count,helper.matrix);stock.setColorAt(stock.count++,cargo[k].color)
    }
   })
  }
  stock.instanceMatrix.needsUpdate=true
  if(stock.instanceColor)stock.instanceColor.needsUpdate=true
  for(let i=0;i<2;i++){
   const a=world(i,1.63),b=world(i+1,-1.63),bridge=bridges[i]
   bridge.position.lerpVectors(a,b,.5)
   bridge.scale.x=a.distanceTo(b)
   bridge.quaternion.setFromUnitVectors(axis,b.sub(a).normalize())
  }
  beam.rotation.y=t*.66
  const phase=busy?Math.min(1,(now-start)/1750):0
  const x=piers[port].position.x+Math.sin(Math.PI*phase)*(port===2?-3:3),z=piers[port].position.z+2.62+Math.sin(phase*Math.PI)*1.8
  const [y,tilt,roll]=attitude(x,z,t,swell,.43)
  boat.position.set(x,y+.08,z);boat.rotation.set(tilt,Math.PI*phase,roll)
  parcel.material=cargo[item];uniforms.skiff.value.set(x,z)
  renderer.render(scene,camera)
 }
 resize()
 return {draw,refresh(){dirty=true}}
}
