import {cascades} from '../shared/cascades.js'
import {journeys,walk} from './commute.js'
import {aperture} from './lens.js'
import {adaptiveQuality,weatherLight,surface} from '../shared/lab.js'
import {createMotion} from './motion.js'
import {iceberg} from './encounters.js'
import {instanceLOD} from '../shared/instances.js'
import {shoal} from './shoal.js'
import {buildings,upgradeBuilding,animateBuilding,paintBuilding} from './shipyard.js'
import {shipyard} from './models.js'
import {attitude,ocean} from './sea.js'
import {scenery} from './regions.js'
import {sector,moveSites,pier,zone,progress,fleet,load,capacity,weather,sites,connected,obstacle,stress,strength} from './drift.js'

export const paints=[0xc74a2e,0x218b88,0xe9a337,0x3973af,0xe8dec9,0x77476f]
export function city(canvas,onPick,still){
 const T=window.THREE,V=T.Vector3,step=4.65
 let small=innerWidth<740||navigator.hardwareConcurrency<=4
 const renderer=new T.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'})
 const expose=aperture(T,renderer)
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
 const shadows=cascades(T,scene,sun)
 const sea=ocean(T,small,true),u=sea.material.uniforms
 scene.add(sea)
 const motion=createMotion(T,scene,small)
 const surroundings=scenery(T,scene,small)
 const kit=shipyard(T),models=buildings(T),bases=[0,1,2].map(shape=>kit.dock(null,shape)),bridge=kit.bridge(true)
 const dive=shoal(T,scene,models)
 let mode='city',allowWater=false,follow=0,evening=false
 const trail=new V()
 const pipes=new T.InstancedMesh(new T.CylinderGeometry(.036,.036,1,6).rotateZ(Math.PI/2),new T.MeshStandardMaterial(),972)
 pipes.frustumCulled=false;scene.add(pipes)
 const selection=new T.Mesh(new T.RingGeometry(2.08,2.18,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffe6a3,side:T.DoubleSide}))
 const gold=[0,1,2].map(shape=>kit.band(shape))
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
 const tractor=models.tug.clone()
 scene.add(tractor)
 const fleetGroup=new T.Group(),town=new T.Group(),ghosts=new T.Group()
 scene.add(town,fleetGroup,ghosts)
 const objects=new Map(),connections=[],picks=[]
 const dummy=new T.Object3D(),color=new T.Color()
 const walkers=new T.InstancedMesh(new T.CylinderGeometry(.062,.084,.257,6),new T.MeshStandardMaterial(),300)
 const cargo=new T.InstancedMesh(new T.BoxGeometry(.265,.28,.265),surface(T,'wood',{color:0xffffff,seed:123}),810)
 const citizens=instanceLOD(T,[5,7,10,14].map(n=>new T.SphereGeometry(.089,n,n-1)),new T.MeshStandardMaterial(),300)
 const heads=citizens.mesh
 const flames=new T.InstancedMesh(new T.ConeGeometry(.23,.88,6),new T.MeshBasicMaterial(),405)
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
  dirty=true;selected=id;allowWater=!!(construction&&g.openWater)
  town.clear();ghosts.clear();fleetGroup.clear();objects.clear();picks.length=connections.length=0
  const bounds=new T.Box3()
  for(const p of g.docks){
   const deck=bases[p.shape||0].clone(),building=models[p.type].clone()
   if(p.level)upgradeBuilding(T,building,p.level)
   deck.position.set(p.x*step+(p.offsetX||0),.53,p.z*step+(p.offsetZ||0))
   building.rotation.y+=(p.orientation||0)*Math.PI/2
   if(p.paint!=null)paintBuilding(building,paints[p.paint])
   bounds.expandByPoint(deck.position)
   deck.userData.id=p.id
   deck.add(building)
   if(p.reinforced){const band=gold[p.shape||0].clone();band.position.y=-.12;deck.add(band)}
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
   connections.push({link,node,start:new V(),end:new V(),danger:stress(g,link)>strength(g,link)});town.add(node)
  }
  for(const p of fleet(g)){
   const boat=models.tug.clone()
   boat.userData.route=p;fleetGroup.add(boat)
  }
  for(const vessel of g.ocean.ships){
   if(vessel.left&&vessel.dest!==g.sea.id)continue
   const boat=models[['tug','escort','sub'][vessel.kind]].clone()
   boat.userData.vessel=vessel;fleetGroup.add(boat)
  }
  shadows.prepare(town)
  if(construction){mode='city';zoom=1;if(allowWater)pitch=Math.max(.8,pitch)}
  resize()
 }
 const fingers=new Map()
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas
  renderer.setSize(w,h,false)
  const aspect=w/h
  const size=mode==='dive'?Math.max(4,5/aspect)/zoom:mode==='walk'?Math.max(2.2,3/aspect)/zoom:Math.max((extent+1.6)/aspect,extent*.94)/zoom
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
   tap=null;yaw-=(e.x-old.x)*.009;pitch=Math.max(.09,Math.min(1.35,pitch+(e.y-old.y)*.008))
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
  if(mode==='dive')return
  const hit=ray.intersectObjects(picks,true)[0]
  if(hit){
   let node=hit.object
   while(node.parent&&node.parent!==town&&node.parent!==ghosts)node=node.parent
   onPick(node.userData.id,node.userData.loc)
  }else if(allowWater){
   const v=ray.ray.intersectPlane(new T.Plane(new V(0,1,0),-.53),new V())
   if(v)onPick(null,{x:Math.round(v.x/step*100)/100,z:Math.round(v.z/step*100)/100})
  }
 }
 canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.0015))}
 function lens(next,id=0,night=false){
  mode=next;follow=id;evening=night
  yaw=mode==='dive'?-.24:.21;pitch=mode==='dive'?.96:mode==='walk'?.76:mode==='deck'?.15:.59
  trail.copy(objects.get(selected).deck.position)
  zoom=mode==='deck'?1.42:1;resize()
 }
 document.querySelector('#reset').onclick=()=>lens('city')
 const axis=new V(1,0,0),point=new V(),target=new V(),delta=new V()
 let active=[],w,boats=[],radius=7
 function refresh(g,id,construction){
  sync(g,id,construction)
  active=connected(g);w=weather(g)
  meta={seed:sector(g).seed,encounter:g.sea.contact,storm:w.hurricane,ice:zone(g)===3}
  commuters=journeys(g,connections)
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
  citizens.setLevel(quality.level)
  const depth=mode==='dive'
  u.dive.value=depth?1:0
  dive(g,t,radius,depth)
  selection.visible=mode==='city'
  u.time.value=t;u.swell.value=.72+storm*1.14;u.storm.value=storm
  u.surge.value=w.surge?.82:0;u.night.value=depth?0:(evening||w.night)?1:0;u.mist.value=w.fog?.91:.06
  const light=weatherLight({night:u.night.value,storm,fog:u.mist.value})
  sun.intensity=3.1*light.sun
  sky.intensity=1.74*light.ambient
  rain.visible=storm>=.63&&!still;fog.visible=w.fog
  surroundings(zone(g),progress(g),t,radius,meta)
  beam.rotation.y=t*.66;bulb.intensity=u.night.value?17:5
  const focus=objects.get(selected).deck
  point.copy(focus.position);point.y=selected===1?2:1.4
  point.lerp(center,1-Math.min(1,Math.max(0,(zoom-1)*1.25)))
  if(depth)point.set(0,-2,radius+8)
  if(mode==='walk')point.copy(trail)
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*43,Math.sin(pitch)*43,Math.cos(yaw)*Math.cos(pitch)*43).add(point)
  camera.lookAt(point)
  u.skiff.value.set(200,200)
  for(const [i,boat] of boats.entries()){
   const p=boat.userData.route
   const angle=t*(boat.userData.vessel?.left?.31:.17)+i*2.4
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
  pipes.count=0
  for(const edge of connections){
   const {link,node,danger}=edge
   const a=objects.get(link.a).deck,b=objects.get(link.b).deck
   const sag=kit.placeBridge(node,a,b,point,target,motion.tension(link),danger)
   edge.start.copy(point);edge.end.copy(target);edge.sag=sag
   const flow=active.includes(pier(g,link.a))
   for(const side of [-1,1]){
    dummy.position.set(0,-.12,side*.23).applyQuaternion(node.quaternion).add(node.position)
    dummy.quaternion.copy(node.quaternion);dummy.scale.x=node.scale.x;dummy.updateMatrix()
    pipes.setMatrixAt(pipes.count,dummy.matrix)
    pipes.setColorAt(pipes.count++,color.setHex(!flow?0x764b3c:side<0?0xcfa03a:0x429da6))
   }
   dummy.scale.x=1;dummy.quaternion.identity()
   if(flow&&quality.level>0&&[link.a,link.b].some(id=>pier(g,id).type==='foundry')){
    const v=(t*.22)%1
    point.lerp(target,v);point.y+=.16-sag*4*v*(1-v)
    if(cargo.count<810)instance(cargo,point.x,point.y,point.z,0x697d86)
   }
  }
  for(const r of commuters){
   walk(r,t,objects,point)
   const {x,y,z}=point
   const watched=mode==='walk'&&r.id===follow
   if(watched)trail.set(x,y+.35,z)
   instance(walkers,x,y+.193,z,watched?0xff4711:[0x168997,0xffab3d,0xffffff,0x5589ac,0xad5947][r.job])
   instance(heads,x,y+.363,z,watched?0xffda28:0xffdb9c)
  }
  if(mode==='walk'){
   camera.position.set(Math.sin(yaw)*Math.cos(pitch)*43,Math.sin(pitch)*43,Math.cos(yaw)*Math.cos(pitch)*43).add(trail)
   camera.lookAt(trail)
  }
  for(const m of [cargo,walkers,heads,flames,pipes]){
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
  shadows.update(focus.position,center,extent,renderer.shadowMap.enabled&&quality.level>=2&&!depth)
  sea.capture(renderer,scene,camera,quality.level)
  expose(scene,camera,quality.level>=2&&(mode==='walk'||mode==='deck'))


  if(quality.frame(now,still?0:24)){renderer.setPixelRatio(quality.ratio);resize()}
 }
 resize()
 return {refresh,draw,magnify,lens,controls:host=>{quality.mount(host);host.onchange=()=>{dirty=true}},canFollow:id=>commuters.some(r=>r.id===id),pending:()=>dirty,perf:()=>quality.toggle(),dispose:()=>quality.dispose()}
}
