import {adaptiveQuality,weatherLight,surface} from '../shared/lab.js'
import {createMotion} from './motion.js'
import {iceberg} from './encounters.js'
import {buildings,animateBuilding,paintBuilding} from './shipyard.js'
import {shipyard} from './models.js'
import {attitude,ocean} from './sea.js'
import {scenery} from './regions.js'
import {sector,resident,moveSites,pier,zone,progress,fleet,load,capacity,weather,sites,connected,obstacle,stress,strength} from './drift.js'

export const paints=[0xc74a2e,0x218b88,0xe9a337,0x3973af,0xe8dec9,0x77476f]
export function city(canvas,onPick,still){
 const T=window.THREE,V=T.Vector3,step=4.65
 let small=innerWidth<740||navigator.hardwareConcurrency<=4
 const renderer=new T.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'})
 const quality=adaptiveQuality(renderer,{small,targetFPS:24,maxRatio:still?1.5:undefined})
 const cpu=quality.software
 small=quality.small
 renderer.setPixelRatio(quality.ratio)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,180)
 scene.background=new T.Color(0x102e3b)
 const sun=new T.DirectionalLight(0xffdfae,2.4),sky=new T.HemisphereLight(0xfff2d5,0x71a1b5,1.66)
 sun.position.set(-7,18,8);scene.add(sun,sky)
 renderer.shadowMap.enabled=!cpu||still
 renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.setScalar(small?512:1024)
 Object.assign(sun.shadow.camera,{left:-14,right:14,bottom:-14,top:14,near:1,far:49})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.023
 const sea=ocean(T,small,true),u=sea.material.uniforms
 scene.add(sea)
 const motion=createMotion(T,scene,small)
 const surroundings=scenery(T,scene,small)
 const kit=shipyard(T),models=buildings(T),base=kit.dock(null),bridge=kit.bridge()
 const selection=new T.Mesh(new T.RingGeometry(2.08,2.18,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffe6a3,side:T.DoubleSide}))
 const gold=new T.Mesh(new T.CylinderGeometry(1.97,1.97,.145,12),new T.MeshStandardMaterial({color:0xffac38}))
 const option=new T.Mesh(new T.CircleGeometry(1.59,32).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x91ead2,transparent:true,opacity:.55,side:T.DoubleSide}))
 const plus=new T.Mesh(new T.BoxGeometry(1.14,.09,.19),new T.MeshBasicMaterial({color:0xfff9d1}))
 option.add(plus,plus.clone());option.children[1].rotation.y=Math.PI/2
 const bulb=new T.PointLight(0xffb042,12,5)
 const beam=new T.Mesh(new T.ConeGeometry(1.34,11,30,1,true).rotateZ(Math.PI/2).translate(5.5,0,0),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:'varying float alpha;void main(){alpha=1.-position.x/11.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'varying float alpha;void main(){gl_FragColor=vec4(1.,.75,.28,.24*alpha*alpha);}'
 }))
 bulb.position.y=beam.position.y=4
 const ropes=new T.InstancedMesh(new T.BoxGeometry(1,.035,.035),new T.MeshBasicMaterial(),168)
 ropes.frustumCulled=false;scene.add(ropes)
 const tractor=models.tug.clone()
 scene.add(tractor)
 const fleetGroup=new T.Group(),town=new T.Group(),ghosts=new T.Group()
 scene.add(town,fleetGroup,ghosts)
 const objects=new Map(),connections=[],picks=[]
 const dummy=new T.Object3D(),color=new T.Color()
 const walkers=new T.InstancedMesh(new T.CylinderGeometry(.062,.084,.257,6),new T.MeshStandardMaterial(),300)
 const cargo=new T.InstancedMesh(new T.BoxGeometry(.265,.28,.265),surface(T,'wood',{color:0xffffff,seed:123}),540)
 const heads=new T.InstancedMesh(new T.SphereGeometry(.089,6,5),new T.MeshStandardMaterial(),300)
 const flames=new T.InstancedMesh(new T.ConeGeometry(.23,.88,6),new T.MeshBasicMaterial(),245)
 for(const m of [walkers,heads,flames,cargo]){m.frustumCulled=false;scene.add(m)}
 const obstacleMesh=new T.Mesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial({color:0x574445,flatShading:true}))
 const ice=new T.Mesh(iceberg(T),new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.5}))
 scene.add(obstacleMesh,ice)
 // Falling streaks and a shallow bank of fog, integrated along the view ray.
 const streaks=[]
 for(let i=0;i<(small?400:900);i++){
  const x=Math.random()*32-16,y=Math.random()*12,z=Math.random()*24-12
  streaks.push(x,y,z,x+.066,y-.28,z+.02)
 }
 const rainGeo=new T.BufferGeometry()
 rainGeo.setAttribute('position',new T.Float32BufferAttribute(streaks,3))
 const rain=new T.LineSegments(rainGeo,new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,
  vertexShader:`uniform float time;void main(){
   vec3 p=position;
   float offset=step(.5,mod(float(gl_VertexID),2.))*.28;
   p.y=mod(p.y+offset-time*6.,12.)-offset;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:'uniform float storm;void main(){gl_FragColor=vec4(.74,.93,1.,.34*storm);}'
 }))
 scene.add(rain)
 const fog=new T.Mesh(new T.PlaneGeometry(80,80).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:u,transparent:true,depthWrite:false,
  vertexShader:'varying vec3 p;void main(){p=position+vec3(0.,6.,0.);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader:`uniform float time,night,mist;varying vec3 p;
  void main(){
   vec3 ray=normalize(p-cameraPosition);float depth=0.;
   for(int j=0;j<6;j++){
    vec3 q=p+ray*((float(j)+.5)/max(.26,-ray.y));
    float density=sin(.61*q.x+time*.25+sin(q.z*.71))+.6*sin(.87*q.z+q.y+time*.14)+.3*cos(q.x*1.86+q.y*2.);
    depth+=smoothstep(-.64,1.33,density)*exp(-abs(q.y-2.)*.47);
   }
   gl_FragColor=vec4(mix(vec3(.69,.78,.76),vec3(.24,.36,.48),night),mist*(1.-exp(-depth*.23)));
  }`
 }))
 scene.add(fog)
 let yaw=.29,pitch=.61,zoom=1,dirty=true,last=0,dist=0,tap,extent=7,selected=1
 let center=new V(),meta,commuters=[]
 function sync(g,id,construction){
  dirty=true;selected=id
  town.clear();ghosts.clear();fleetGroup.clear();objects.clear();picks.length=connections.length=0
  const bounds=new T.Box3()
  for(const p of g.docks){
   const deck=base.clone(),building=models[p.type].clone()
   deck.position.set(p.x*step+(p.offsetX||0),.53,p.z*step+(p.offsetZ||0))
   building.rotation.y+=(p.orientation||0)*Math.PI/2
   if(p.paint!=null)paintBuilding(building,paints[p.paint])
   bounds.expandByPoint(deck.position)
   deck.userData.id=p.id
   deck.add(building)
   if(p.reinforced){const band=gold.clone();band.position.y=-.12;deck.add(band)}
   if(p.type==='beacon')deck.add(bulb,beam)
   if(p.id===id)deck.add(selection)
   objects.set(p.id,{deck,building})
   picks.push(deck);town.add(deck)
  }
  if(construction)for(const loc of construction==='move'?moveSites(g,pier(g,id)):sites(g)){
   const tile=option.clone()
   tile.position.set(loc.x*step,.53,loc.z*step);tile.userData.loc=loc
   bounds.expandByPoint(tile.position);picks.push(tile);ghosts.add(tile)
  }
  center=bounds.getCenter(new V());center.y=.96
  const dim=bounds.getSize(new V())
  extent=Math.max(7,Math.hypot(dim.x,dim.z)*.5+2.55)
  for(const link of g.links)if(!link.broken){
   const node=bridge.clone()
   connections.push({link,node,danger:stress(g,link)>strength(g,link)});town.add(node)
  }
  for(const p of fleet(g)){
   const boat=models.tug.clone()
   boat.userData.route=p;fleetGroup.add(boat)
  }
  if(construction)zoom=1
  resize()
 }
 const fingers=new Map()
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas
  renderer.setSize(w,h,false)
  const aspect=w/h
  const size=Math.max((extent+1.6)/aspect,extent*.94)/zoom
  camera.top=size;camera.bottom=-size;camera.left=-size*aspect;camera.right=size*aspect
  camera.updateProjectionMatrix();dirty=true
 }
 new ResizeObserver(resize).observe(canvas)
 function magnify(ratio){zoom=Math.min(Math.max(2.5,extent*.31),Math.max(.82,zoom*ratio));resize()}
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
  const hit=ray.intersectObjects(picks,true)[0]
  if(hit){
   let node=hit.object
   while(node.parent&&node.parent!==town&&node.parent!==ghosts)node=node.parent
   onPick(node.userData.id,node.userData.loc)
  }
 }
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
 document.querySelector('#reset').onclick=()=>{yaw=.21;pitch=.59;zoom=1;resize()}
 const axis=new V(1,0,0),point=new V(),target=new V(),delta=new V()
 let active=[],w,boats=[],radius=7
 function refresh(g,id,construction){
  sync(g,id,construction)
  active=connected(g);w=weather(g)
  meta={seed:sector(g).seed,encounter:g.sea.contact,storm:w.hurricane,ice:zone(g)===3}
  commuters=g.sea.crew.map(r=>resident(g,r)).filter(r=>!r.sleeping&&!r.ill)
  boats=fleetGroup.children
  tractor.visible=active.some(p=>p.type==='engine')
  radius=Math.max(7,...g.docks.map(p=>Math.hypot(p.x,p.z)*step+2.35))
 }
 function instance(m,x,y,z,c){
  dummy.position.set(x,y,z);dummy.updateMatrix()
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.setHex(c))
 }
 function draw(now,g){
  if(!dirty&&(still||now-last<(cpu?185:small?42:32)))return
  const gap=now-last
  last=now;dirty=false
  const t=still?0:now/1000,storm=w.swell/6
  u.time.value=t;u.swell.value=.72+storm*1.14;u.storm.value=storm
  u.surge.value=w.surge?.82:0;u.night.value=w.night?1:0;u.mist.value=w.fog?.91:.06
  const light=weatherLight({night:u.night.value,storm,fog:u.mist.value})
  sun.intensity=3.1*light.sun
  sky.intensity=1.74*light.ambient
  rain.visible=storm>=.63&&!still;fog.visible=w.fog
  surroundings(zone(g),progress(g),t,radius,meta)
  beam.rotation.y=t*.66;bulb.intensity=w.night?17:5
  const focus=objects.get(selected).deck
  point.copy(focus.position);point.y=selected===1?2:1.4
  point.lerp(center,1-Math.min(1,Math.max(0,(zoom-1)*1.25)))
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*43,Math.sin(pitch)*43,Math.cos(yaw)*Math.cos(pitch)*43).add(point)
  camera.lookAt(point)
  u.skiff.value.set(200,200)
  for(const [i,boat] of boats.entries()){
   const p=boat.userData.route
   const angle=t*.17+i*2.4
   const x=(radius+.94)*Math.cos(angle),z=(radius+.94)*Math.sin(angle)
   const [y,rx,rz]=attitude(x,z,t,u.swell.value,.45,u.surge.value)
   boat.position.set(x,y,z);boat.rotation.set(rx,-angle-Math.PI/2,rz)
   animateBuilding(boat,t)
   if(!i)u.skiff.value.set(x,z)
  }
  if(tractor.visible){
   const x=(g.lane-1)*1.6+g.steer*2,z=radius+.16
   const [y,rx,rz]=attitude(x,z,t,u.swell.value,.45,u.surge.value)
   tractor.position.set(x,y,z);tractor.rotation.set(rx,-Math.PI/2+.63*g.steer,rz)
   animateBuilding(tractor,t*g.speed)
  }
  motion.update(g,objects,tractor.visible?[...boats,tractor]:boats,u,t,gap*.001,still)
  flames.count=cargo.count=walkers.count=heads.count=0
  for(const p of g.docks){
   const {deck,building:model}=objects.get(p.id)
   const loose=!active.includes(p)
   if(p.fire)for(let f=0;f<5;f++){
    const a=1.25*f
    point.set(Math.sin(a),.77+.34*Math.sin(9*t+a),Math.cos(a)).applyMatrix4(deck.matrixWorld)
    instance(flames,point.x,point.y,point.z,f%2?0xff4711:0xffae22)
   }
   animateBuilding(model,t)
   deck.updateMatrixWorld()
   if(p.id===selected)selection.material.color.setHex(loose||capacity(g,p)<load(p)?0xff6a48:0xffe6a3)
   let j=0
   for(let k=0;k<3;k++)for(let n=0;n<p.stock[k]&&j<10;n++,j++){
    const a=-.46+j%5*.23
    point.set(Math.sin(a)*1.48,.16+Math.floor(j/5)*.294,Math.cos(a)*1.48).applyMatrix4(deck.matrixWorld)
    instance(cargo,point.x,point.y,point.z,[0xdb9239,0xa7c3c4,0xacc250][k])
   }
  }
  ropes.count=0
  for(const [i,{link,node,danger}] of connections.entries()){
   const a=objects.get(link.a).deck,b=objects.get(link.b).deck
   delta.subVectors(b.position,a.position).normalize()
   point.copy(delta).multiplyScalar(1.59).applyMatrix4(a.matrixWorld)
   target.copy(delta).multiplyScalar(-1.59).applyMatrix4(b.matrixWorld)
   node.position.lerpVectors(point,target,.5)
   node.scale.x=point.distanceTo(target)
   node.quaternion.setFromUnitVectors(axis,delta.subVectors(target,point).normalize())
   for(const side of [-1,1]){
    dummy.position.copy(node.position)
    dummy.position.y+=.336
    dummy.position.x-=side*.26*delta.z
    dummy.position.z+=side*.26*delta.x
    dummy.quaternion.copy(node.quaternion)
    dummy.scale.x=node.scale.x;dummy.updateMatrix()
    ropes.setMatrixAt(ropes.count,dummy.matrix)
    ropes.setColorAt(ropes.count++,color.setHex(danger||motion.tension(link)>.84?0xff4430:0xc79552))
   }
   dummy.scale.x=1;dummy.quaternion.identity()
   const count=Math.min(quality.level===0&&!still?2:3,Math.max(0,Math.ceil((commuters.length-i)/connections.length)))
   for(let j=0;j<count;j++){
    const r=commuters[i+j*connections.length]
    const v=.5+.47*Math.sin(t*.61+i*4+j*2)
    const x=point.x+(target.x-point.x)*v,y=point.y+(target.y-point.y)*v+.02*Math.sin(t*8+i),z=point.z+(target.z-point.z)*v
    instance(walkers,x,y+.193,z,[0x168997,0xffab3d,0xffffff,0x5589ac,0xad5947][r.job])
    instance(heads,x,y+.363,z,0xffdb9c)
   }
  }
  for(const m of [cargo,walkers,heads,flames,ropes]){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
  const front=g.docks.filter(p=>!p.away).reduce((a,b)=>b.z>a.z?b:a)
  obstacleMesh.visible=progress(g)>.22&&progress(g)<.75
  obstacleMesh.material.color.setHex(zone(g)===3?0xbce9ef:0x624634)
  obstacleMesh.position.set(front.x*step+(obstacle(g)-g.lane)*radius*1.6,.02,front.z*step+2.55+(8-g.miles%12)*1.6)
  obstacleMesh.rotation.y=t*.08
  ice.visible=meta.ice&&obstacleMesh.visible
  if(ice.visible){obstacleMesh.visible=false;ice.position.copy(obstacleMesh.position);ice.rotation.y=t*.08}
  renderer.render(scene,camera)
  if(quality.frame(now,still?0:24)){renderer.setPixelRatio(quality.ratio);resize()}
 }
 resize()
 return {refresh,draw,magnify,pending:()=>dirty,perf:()=>quality.toggle(),dispose:()=>quality.dispose()}
}
