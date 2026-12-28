import {coastline} from './archipel15.js?v=20'
import {shafts as stormRays,floe,wreck} from './banquise.js'
import {fishMarket,shift} from './landing.js'
import {proposals} from './quarters.js'
import {districtKit} from './districts.js'
import {modelStream} from '../shared/stream.js'
import {atmosphere} from '../shared/light.js'
import {weldMasks} from './archipelago.js'
import {flotilla} from './flotilla.js'
import {createCitizens} from './citizens.js'
import {cascades} from '../shared/cascades.js'
import {journeys,walk} from './commute.js'
import {aperture} from './lens.js'
import {adaptiveQuality,weatherLight,surface} from '../shared/lab.js'
import {createMotion} from './motion.js?v=20'
import {iceberg} from './encounters.js'
import {shoal} from './shoal.js?v=20'
import {services,gallery,liftHeight,evolve,cutBuilding,setStyle,buildings,upgradeBuilding,animateBuilding,paintBuilding} from './shipyard.js'
import {shipyard} from './models.js'
import {attitude,ocean} from './sea.js'
import {scenery} from './regions.js'
import {landing,network,anchors,sector,moveSites,pier,zone,progress,fleet,load,capacity,weather,sites,connected,obstacle,stress,strength} from './drift.js'

export const paints=[0xc74a2e,0x218b88,0xe9a337,0x3973af,0xe8dec9,0x77476f]
export function city(canvas,onPick,still,onPilot){
 const T=window.THREE,V=T.Vector3,step=4.65
 let small=innerWidth<740||navigator.hardwareConcurrency<=4
 const renderer=new T.WebGLRenderer({canvas,antialias:!small,powerPreference:'high-performance'})
 const expose=aperture(T,renderer)
 const quality=adaptiveQuality(renderer,{small,targetFPS:24,maxRatio:still?1.5:undefined})
 const cpu=quality.software
 small=quality.small
 renderer.setPixelRatio(quality.ratio)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,180)
 const rays=stormRays(T,scene),expedition=wreck(T,scene)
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
 const offshore=coastline(T,scene,()=>dirty=true)
 const motion=createMotion(T,scene,small)
 const surroundings=scenery(T,scene,small)
 const kit=shipyard(T),models=buildings(T),bridge=kit.bridge(true)
 const district=districtKit(T,scene,small)
 const traffic=flotilla(T,scene,models)
 const air=atmosphere(T,scene)
 const galleries=[]
 const pieces=[],stream=modelStream(T,{quality,budgetMB:small?4:14,invalidate:()=>dirty=true,enabled:!!document.querySelector('script[src="../session.js"]')})
 function detail(model,part){
  const mesh=model.getObjectByName(part)
  if(mesh)pieces.push({key:model.name+'.'+part,mesh})
 }
 // Keep the entire surface simulation out of the dive render pass.
 const seabed=new T.Scene()
 seabed.background=new T.Color(0x062237)
 seabed.fog=new T.Fog(0x053650,41,50)
 const shafts=new T.DirectionalLight(0xbde9ff,1.56)
 shafts.position.set(-5,12,4)
 seabed.add(shafts,new T.HemisphereLight(0xa6e5ff,0x265d7a,1.26))
 let dive
 let mode='city',allowWater=false,follow=0,evening=false
 const trail=new V()
 const pipes=new T.InstancedMesh(new T.CylinderGeometry(.036,.036,1,6).rotateZ(Math.PI/2),new T.MeshStandardMaterial(),972)
 pipes.frustumCulled=false;scene.add(pipes)
 const signals=new T.InstancedMesh(new T.SphereGeometry(.03,7,5),new T.MeshBasicMaterial(),486)
 signals.frustumCulled=false;scene.add(signals)
 const selection=new T.Mesh(new T.RingGeometry(2.08,2.18,64).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0xffe6a3,side:T.DoubleSide}))
 const cursor=new T.Group(),pin=new T.Mesh(new T.RingGeometry(1.95,2.1,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:0x74ffcc,side:T.DoubleSide}))
 cursor.visible=false;scene.add(cursor)
 let current,buildingMode,preview,dragging=false,courseTarget=null
 const marker=new V(),seaPlane=new T.Plane(new V(0,1,0),-.53),beamRay=new T.Raycaster()
 const divePlane=new T.Plane(new V(0,1,0),2.7)
 function waterPoint(e,plane=seaPlane){
  const rect=canvas.getBoundingClientRect()
  beamRay.setFromCamera({x:2*(e.x-rect.x)/rect.width-1,y:1-2*(e.y-rect.y)/rect.height},camera)
  return beamRay.ray.intersectPlane(plane,marker)
 }
 function locate(e){
  const v=waterPoint(e)
  if(!v)return
  let x=Math.round(v.x/step*100)/100,z=Math.round(v.z/step*100)/100
  const snap=ghosts.children.find(q=>Math.hypot(q.position.x-v.x,q.position.z-v.z)<.95)
  if(snap)({x,z}=snap.userData.loc)
  const g=buildingMode==='move'?{...current,docks:current.docks.filter(p=>p.id!==selected),links:current.links.filter(e=>e.a!==selected&&e.b!==selected)}:current
  preview={x,z,valid:!!anchors(g,x,z).length}
  cursor.position.set(x*step,.64,z*step);cursor.visible=true
  pin.material.color.setHex(preview.valid?0x74ffcc:0xff4626)
  dirty=true
 }
 function steer({x,z}){
  courseTarget={x,z}
  if(still){Object.assign(current.world.dive,courseTarget);courseTarget=null}
  dirty=true
 }
 function pilot(e){
  const v=waterPoint(e,divePlane)
  if(!v)return
  steer({x:Math.min(10,Math.max(-10,v.x)),z:Math.min(10,Math.max(-10,v.z-radius-8))})
 }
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
 const tug=models.tug.clone(),towline=new T.Line(new T.BufferGeometry().setFromPoints([new V(),new V(),new V()]),new T.LineBasicMaterial({color:0xf9cb72}))
 towline.frustumCulled=false
 scene.add(tractor,tug,towline)
 const fleetGroup=new T.Group(),town=new T.Group(),ghosts=new T.Group()
 scene.add(town,fleetGroup,ghosts)
 const objects=new Map(),connections=[],picks=[]
 const dummy=new T.Object3D(),color=new T.Color()
 const market=fishMarket(T,scene)
 let berth
 const citizens=createCitizens(T,scene)
 const cargo=new T.InstancedMesh(new T.BoxGeometry(.265,.28,.265),surface(T,'wood',{color:0xffffff,seed:123}),810)
 const flames=new T.InstancedMesh(new T.ConeGeometry(.23,.88,6),new T.MeshBasicMaterial(),405)
 for(const m of [flames,cargo]){m.frustumCulled=false;scene.add(m)}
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
 function sync(g,id,construction,shape,orientation){
  current=g;buildingMode=construction;dragging=false;preview=null;cursor.clear();cursor.visible=false
  if(construction){
   const q=pier(g,id),move=construction==='move'
   const sample=models[move?q.type:construction].clone()
   if(move&&q.level)upgradeBuilding(T,sample,q.level)
   sample.rotation.y+=(move?q.orientation||0:orientation)*Math.PI/2
   cursor.add(kit.dock(null,move?q.shape||0:shape),sample,pin)
   pin.position.y=.17
  }
  const masks=weldMasks(g)
  for(const {mesh} of pieces)stream.release(mesh)
  galleries.length=pieces.length=0
  dirty=true;selected=id;allowWater=!!(construction&&g.openWater)
  town.clear();ghosts.clear();fleetGroup.clear();objects.clear();picks.length=connections.length=0
  const bounds=new T.Box3()
  for(const p of g.docks){
   const mask=masks.get(p.id)||0,deck=kit.dock(null,p.shape||0,mask),building=models[p.type].clone()
   if(p.level)upgradeBuilding(T,building,p.level)
   deck.position.set(p.x*step+(p.offsetX||0),.53,p.z*step+(p.offsetZ||0))
   building.rotation.y+=(p.orientation||0)*Math.PI/2
   if(p.paint!=null)paintBuilding(building,paints[p.paint])
   const part={engine:'turbine',boiler:'flywheel',battery:'barrels'}[p.type]
   setStyle(T,building,g.society.style)
   evolve(T,building,{...g.urban.blocks[p.id],defense:p.defense||0,closed:g.storm.closed})
   if(mode==='section'&&id!==p.id)building.visible=false
   else if(mode==='section')cutBuilding(T,building)
   else if(part)detail(building,part)
   bounds.expandByPoint(deck.position)
   deck.userData.id=p.id
   deck.add(building)
   if(mode!=='section'&&['home','tower','kitchen','clinic','harbour','dock'].includes(p.type)){
    const stage=g.urban.blocks[p.id]?.stage||0
    const nearby=g.docks.filter(q=>q!==p&&Math.hypot(q.x-p.x,q.z-p.z)<1.4)
    for(let i=0,count=0;i<4&&count<1+Math.floor(stage/2);i++){
     const a=i*Math.PI/2
     if(g.links.some(l=>{
      if(l.broken||l.a!==p.id&&l.b!==p.id)return false
      const q=pier(g,l.a===p.id?l.b:l.a)
      return Math.cos(Math.atan2(q.x-p.x,q.z-p.z)-a)>.72
     }))continue
     const houses=kit.terrace(Math.min(4,stage+Number(nearby.length>1)),(i+p.id)%3)
     const group=gallery(building,(i+p.id)%3)
     group.rotation.y=houses.rotation.y=a;deck.add(houses,group)
     galleries.push({p,a,group,houses,cage:group.getObjectByName('cage')})
     count++
    }
   }
   if(p.reinforced){const band=kit.band(p.shape||0,mask);band.position.y=-.12;deck.add(band)}
   if(p.type==='beacon'&&mode!=='section')deck.add(bulb,beam)
   if(p.id===id)deck.add(selection)
   objects.set(p.id,{deck,building})
   picks.push(deck);town.add(deck)
  }
  if(construction)for(const loc of construction==='move'?moveSites(g,pier(g,id)):proposals(g)){
   const tile=option.clone()
   tile.position.set(loc.x*step,.53,loc.z*step);tile.userData.loc=loc
   bounds.expandByPoint(tile.position);picks.push(tile);ghosts.add(tile)
  }
  center=bounds.getCenter(new V());center.y=.96
  const dim=bounds.getSize(new V())
  extent=Math.max(7,Math.hypot(dim.x,dim.z)*.5+2.55)
  for(const link of g.links)if(!link.broken){
   const node=link.welded?null:bridge.clone()
   const upper=node&&pier(g,link.a).level&&pier(g,link.b).level?bridge.clone():null
   if(upper)town.add(upper)
   connections.push({link,node,upper,start:new V(),end:new V(),danger:stress(g,link)>strength(g,link)});if(node)town.add(node)
  }
  for(const p of fleet(g)){
   const boat=models.tug.clone()
   boat.userData.route=p;fleetGroup.add(boat)
  }
  for(const vessel of g.ocean.ships){
   const boat=models[['tug','escort','sub'][vessel.kind]].clone()
   if(vessel.kind===2)detail(boat,'propeller')
   boat.userData.vessel=vessel;fleetGroup.add(boat)
  }
  shadows.prepare(town)
  if(construction){mode='city';zoom=1;if(allowWater)pitch=Math.max(.8,pitch)}
  resize()
 }
 const fingers=new Map()
 function resize(){
  const {clientWidth:w,clientHeight:h}=canvas
  if(renderer.getPixelRatio()!==quality.ratio)renderer.setPixelRatio(quality.ratio)
  renderer.setSize(w,h,false)
  const aspect=w/h
  const size=mode==='market'?Math.max(1.95,2.38/aspect)/zoom:mode==='gallery'?Math.max(1.76,1.52/aspect)/zoom:mode==='section'?Math.max(2.35,2.4/aspect)/zoom:mode==='dive'?Math.max(3.9,3.8/aspect)/zoom:mode==='walk'?Math.max(2.2,3/aspect)/zoom:Math.max((extent+1.6)/aspect,extent*.94)/zoom
  camera.top=size;camera.bottom=-size;camera.left=-size*aspect;camera.right=size*aspect
  camera.updateProjectionMatrix();dirty=true
 }
 new ResizeObserver(resize).observe(canvas)
 function magnify(ratio){zoom=Math.min(Math.max(2.5,extent*.31),Math.max(.82,zoom*ratio));resize()}
 function distance(){const [a,b]=fingers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)
  tap=fingers.size===1?e:null
  if(fingers.size===2){dist=distance();cursor.visible=dragging=false;dirty=true}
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
   if(mode==='dive'){pilot(e);return}
   if(allowWater&&tap){dragging=true;locate(e);return}
   tap=null;yaw-=(e.x-old.x)*.009;pitch=Math.max(.09,Math.min(1.35,pitch+(e.y-old.y)*.008))
   dirty=true
  }
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(fingers.delete(e.pointerId)){tap=null;cursor.visible=dragging=false;dirty=true}}
 canvas.onpointerup=e=>{
  fingers.delete(e.pointerId)
  if(!tap)return
  tap=null
  const box=canvas.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.x-box.x)/box.width-1,y:1-2*(e.y-box.y)/box.height},camera)
  if(mode==='dive'){pilot(e);return}
  if(mode!=='city')return
  if(dragging&&preview){
   cursor.visible=dragging=false;dirty=true;onPick(null,preview);return
  }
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
 const visitor=new T.PerspectiveCamera(69,1,.035,210)
 let tour=[],leg=0,elapsed=0
 const label=document.querySelector('#pierName')
 function changeLeg(n){
  if(mode==='gallery'&&galleries.length){
   leg=(leg+n+galleries.length)%galleries.length
   const {p,a}=galleries[leg]
   yaw=a+.34;pitch=.31;dirty=true
   const {live,water}=galleries[leg].supply
   label.textContent='Îlot '+p.id+' · '+(live?'⚡':'Hors tension')+' · '+(water?'Eau':'À sec')
   return
  }
  leg=(leg+n+tour.length)%Math.max(1,tour.length);elapsed=0;dirty=true
  label.textContent=tour.length?'Quai '+tour[leg].a+' → '+tour[leg].b:'Quai central'
 }
 document.querySelector('#prevPier').onclick=()=>changeLeg(-1)
 document.querySelector('#nextPier').onclick=()=>changeLeg(1)
 function promenade(gap){
  visitor.aspect=canvas.clientWidth/canvas.clientHeight;visitor.updateProjectionMatrix()
  let angle=yaw
  if(tour.length){
   if(!still)elapsed+=Math.min(200,gap)
   if(elapsed>5600)changeLeg(1)
   const {edge,a,b}=tour[leg],back=edge.link.a!==a
   const u=still?.45:.1+.8*elapsed/5600
   visitor.position.lerpVectors(edge.start,edge.end,back?1-u:u)
   visitor.position.y+=.62-4*u*(1-u)*edge.sag
   const p=objects.get(a).deck.position,q=objects.get(b).deck.position
   angle+=Math.atan2(q.x-p.x,q.z-p.z)+.38
  }else visitor.position.copy(center).add(new V(0,.55,-2))
  visitor.lookAt(target.set(Math.sin(angle),.28-pitch,Math.cos(angle)).add(visitor.position))
  return visitor
 }
 function lens(next,id=0,night=false){
  mode=next;follow=id;evening=night;courseTarget=null
  yaw=mode==='dive'?-.24:.21;pitch=mode==='dive'?.96:mode==='walk'?.76:mode==='deck'?.15:.59
  if(mode==='section'){
   yaw=(pier(current,selected).orientation||0)*Math.PI/2+.11
   pitch=.26
  }
  if(mode==='gallery')leg=0
  if(mode==='quai'){yaw=0;pitch=.21;leg=elapsed=0}
  if(mode==='tempest'){yaw=1.1-g.storm.wave.angle;pitch=.34}
  trail.copy(objects.get(selected).deck.position)
  zoom=mode==='deck'?1.42:1;resize()
 }
 document.querySelector('#reset').onclick=()=>lens('city')
 const axis=new V(1,0,0),point=new V(),target=new V(),delta=new V()
 let active=[],w,boats=[],radius=7
 function refresh(g,id,construction,shape=0,orientation=0){
  offshore.refresh(g)
  sync(g,id,construction,shape,orientation)
  active=connected(g);w=weather(g)
  meta={seed:sector(g).seed,encounter:g.sea.contact,storm:w.hurricane,ice:zone(g)===3}
  district.refresh(g,objects)
  citizens.families(g.society.families)
  if(mode==='quai'){
   tour=[]
   const seen=new Set()
   function visit(a){
    seen.add(a)
    for(const edge of connections){
     const l=edge.link,b=l.a===a?l.b:l.b===a?l.a:null
     if(!b||seen.has(b)||pier(g,b).flood)continue
     tour.push({edge,a,b});visit(b);tour.push({edge,a:b,b:a})
    }
   }
   visit(1);changeLeg(0)
  }
  const grid=network(g)
  for(const item of galleries)item.supply=services(item.p,active.includes(item.p),grid,g.sea.water)
  if(mode==='gallery'){
   galleries.sort((a,b)=>Number(b.p.type==='home')-Number(a.p.type==='home'))
   changeLeg(0)
  }
  commuters=journeys(g,connections)
  berth=landing(g)
  market.setup(mode==='section'?null:berth,commuters)
  if(mode==='market'&&berth){yaw=Math.atan2(berth.dx,berth.dz)+.26;pitch=.33}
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
  const t=still?0:now/1000,storm=Math.max(w.swell/6,Math.min(1,(g.storm.wave?.height||0)/22))
  const depth=mode==='dive'
  const d=g.world.dive
  if(depth&&courseTarget){
   const dx=courseTarget.x-d.x,dz=courseTarget.z-d.z,len=Math.hypot(dx,dz)
   const f=Math.min(1,Math.min(.2,gap*.001)*3/Math.max(.001,len))
   d.x+=dx*f;d.z+=dz*f
   if(f===1)courseTarget=null
  }
  if(depth){
   onPilot(d,courseTarget)
   dive??=shoal(T,seabed,models)
   dive(g,t,radius,courseTarget)
   point.set(d.x*.95,-2.16,radius+8+d.z*.95)
   camera.position.set(Math.sin(yaw)*Math.cos(pitch)*43,Math.sin(pitch)*43,Math.cos(yaw)*Math.cos(pitch)*43).add(point)
   camera.lookAt(point)
   expose(seabed,camera,false)
   if(quality.frame(now,still?0:cpu?5:small?20:24))resize()
   return
  }
  citizens.setLevel(quality.level);citizens.begin()
  selection.visible=mode==='city'
  u.time.value=t;u.swell.value=.72+storm*1.14;u.storm.value=storm
  u.surge.value=(w.surge?.82:0)+.16*Math.abs(w.tidal);u.night.value=depth?0:(evening||w.night)?1:0;u.mist.value=w.fog?.91:.06
  sea.climate(w,gap*.001,still)
  sea.advanceWave(g.storm?.wave,gap*.001,still,radius)
  stream.climate({age:Math.min(1,g.turn/240),wet:storm,salt:.8})
  air.update({night:u.night.value,storm,fog:u.mist.value,distance:43})
  const light=weatherLight({night:u.night.value,storm,fog:u.mist.value})
  sun.intensity=3.1*light.sun
  sky.intensity=1.74*light.ambient+u.flash.value*1.7
  sun.intensity+=u.flash.value*3
  rays(t,w,u.flash.value);expedition(g,radius,t);offshore.draw(radius,t)
  rain.visible=u.rain.value>.05&&!still;fog.visible=w.fog
  surroundings(zone(g),progress(g),t,radius,meta)
  beam.rotation.y=t*.66;bulb.intensity=u.night.value?17:5
  const focus=objects.get(selected).deck
  point.copy(focus.position);point.y=selected===1?2:1.4
  if(mode!=='section')point.lerp(center,1-Math.min(1,Math.max(0,(zoom-1)*1.25)))
  if(mode==='section')point.y=focus.position.y+1.35
  if(mode==='walk')point.copy(trail)
  camera.position.set(Math.sin(yaw)*Math.cos(pitch)*43,Math.sin(pitch)*43,Math.cos(yaw)*Math.cos(pitch)*43).add(point)
  camera.lookAt(point)
  u.skiff.value.set(200,200)
  for(const [i,boat] of boats.entries()){
   const v=boat.userData.vessel
   const sailing=v?.left&&v.dest!==g.sea.id
   const angle=sailing?Math.atan2(Math.floor(v.dest/6)-Math.floor(g.sea.id/6),v.dest%6-g.sea.id%6)+i*.04:t*(v?.left?.31:.17)+i*2.4
   const progress=sailing?1-v.left/(v.duration||v.left):0
   const distance=radius+.94+Math.sin(progress*Math.PI)*4
   let x=distance*Math.cos(angle),z=distance*Math.sin(angle),heading=-angle+(sailing?(progress>.5?Math.PI:0):-Math.PI/2)
   if(berth&&boat.userData.route===berth.p){
    const cycle=shift(t),base=objects.get(berth.p.id).deck.position
    x=base.x+cycle.distance*berth.dx+berth.dz*.86
    z=base.z+cycle.distance*berth.dz-berth.dx*.86
    heading=Math.atan2(berth.dx,berth.dz)+cycle.heading
   }
   const [y,rx,rz]=attitude(x,z,t,u.swell.value,.45,u.surge.value,u.wind.value,u.front.value)
   boat.position.set(x,y,z);boat.rotation.set(rx,heading,rz)
   animateBuilding(boat,t)
   if(!i)u.skiff.value.set(x,z)
  }
  if(tractor.visible){
   const x=(g.lane-1)*1.6+g.steer*2,z=radius+.16
   const [y,rx,rz]=attitude(x,z,t,u.swell.value,.45,u.surge.value,u.wind.value,u.front.value)
   tractor.position.set(x,y,z);tractor.rotation.set(rx,-Math.PI/2+.63*g.steer,rz)
   animateBuilding(tractor,t*g.speed)
  }
  const wakes=traffic(g,objects,radius,t,u,still,depth)
  const mission=g.sea.mission
  tug.visible=towline.visible=!!mission&&!depth
  if(tug.visible){
   const lead=mission.ids.map(id=>pier(g,id)).sort((a,b)=>(b.x-a.x)*Math.sign(a.offsetX))[0]
   const deck=objects.get(lead.id).deck,dir=Math.sign(lead.offsetX)
   const {x,y,z}=deck.position
   tug.position.set(x+dir*4.2,0,z+.16*Math.cos(t))
   tug.position.y=attitude(tug.position.x,z,t,u.swell.value,.45,u.surge.value,u.wind.value,u.front.value)[0]
   tug.rotation.y=dir>0?0:Math.PI
   const line=towline.geometry.attributes.position
   line.setXYZ(0,x+dir*1.7,y+.19,z)
   line.setXYZ(1,x+dir*2.7,(y+tug.position.y)*.5+.05,z)
   line.setXYZ(2,tug.position.x-dir*.78,tug.position.y+.45,tug.position.z)
   line.needsUpdate=true
   animateBuilding(tug,t);wakes.push(tug)
  }
  motion.update(g,objects,tractor.visible?[...boats,tractor,...wakes]:[...boats,...wakes],u,t,gap*.001,still)
  district.update(g,objects,t,u,still,mode)
  flames.count=cargo.count=0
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
   if(mode==='section')continue
   let j=0
   for(let k=0;k<3;k++)for(let n=0;n<p.stock[k]&&j<10;n++,j++){
    const a=-.46+j%5*.23
    point.set(Math.sin(a)*1.48,.16+Math.floor(j/5)*.294,Math.cos(a)*1.48).applyMatrix4(deck.matrixWorld)
    instance(cargo,point.x,point.y,point.z,[0xdb9239,0xa7c3c4,0xacc250][k])
   }
  }
  signals.count=0
  for(const item of galleries){
   const {p,cage,group,houses,supply}=item
   const show=mode==='gallery'?galleries[leg]===item:
     p.id===selected||((mode==='quai'||mode==='walk'||mode==='deck')&&galleries.length<=20)||
     (quality.level>0&&galleries.length<18)||g.docks.length<=6
   group.visible=show;houses.visible=!show
   if(!show)continue
   cage.position.y=liftHeight(t,p.id,supply.live)
   for(let i=0;i<2;i++){
    group.localToWorld(point.set(.804+i*.086,1.54,1.773))
    instance(signals,point.x,point.y,point.z,(i?supply.water:supply.live)?(i?0x46efff:0xffe480):0xff3820)
   }
  }
  pipes.count=0
  for(const edge of connections){
   const {link,node,danger}=edge
   const a=objects.get(link.a).deck,b=objects.get(link.b).deck
   const sag=kit.placeBridge(node,a,b,point,target,motion.tension(link),danger)
   if(edge.upper){
    edge.upper.position.copy(node.position);edge.upper.position.y+=2.45
    edge.upper.quaternion.copy(node.quaternion);edge.upper.scale.copy(node.scale)
    edge.upper.morphTargetInfluences[0]=sag*.4
   }
   edge.start.copy(point);edge.end.copy(target);edge.sag=sag
   if(!node)continue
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
  market.update(objects,t,!!u.night.value,depth)
  for(const r of commuters){
   if(r.post!==undefined&&!depth)market.position(r,t,point)
   else walk(r,t,objects,point)
   const {x,y,z}=point
   const watched=mode==='walk'&&r.id===follow
   if(watched)trail.set(x,y+.35,z)
   citizens.add(r,x,y,z,t,watched)
  }
  citizens.end()
  for(const {key,mesh} of pieces){
   mesh.getWorldPosition(marker)
   stream.update(key,mesh,camera.top+marker.distanceTo(focus.position)*.35,{near:12,far:17,visible:!depth&&quality.level>=1})
  }
  if(mode==='gallery'&&galleries[leg]||mode==='market'&&berth){
   if(mode==='market')market.root.localToWorld(point.set(0,1.05,2.74))
   else galleries[leg].group.localToWorld(point.set(0,1.04,1.46))
   camera.position.set(Math.sin(yaw)*Math.cos(pitch)*43,Math.sin(pitch)*43,Math.cos(yaw)*Math.cos(pitch)*43).add(point)
   camera.lookAt(point)
  }
  if(mode==='walk'){
   camera.position.set(Math.sin(yaw)*Math.cos(pitch)*43,Math.sin(pitch)*43,Math.cos(yaw)*Math.cos(pitch)*43).add(trail)
   camera.lookAt(trail)
  }
  for(const m of [cargo,flames,pipes,signals]){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
  const front=g.docks.filter(p=>!p.away).reduce((a,b)=>b.z>a.z?b:a)
  obstacleMesh.visible=progress(g)>.22&&progress(g)<.75
  obstacleMesh.material.color.setHex(zone(g)===3?0xbce9ef:0x624634)
  obstacleMesh.position.set(front.x*step+(obstacle(g)-g.lane)*radius*1.6+floe(g,w)*step,.02,front.z*step+2.55+(8-g.miles%12)*1.6)
  obstacleMesh.rotation.y=t*.08
  ice.visible=(meta.ice||w.ice>.24)&&obstacleMesh.visible
  if(ice.visible){obstacleMesh.visible=false;ice.position.copy(obstacleMesh.position);ice.rotation.y=t*.08}
  shadows.update(focus.position,center,extent,renderer.shadowMap.enabled&&quality.level>=2&&!depth)
  const eye=mode==='quai'?promenade(gap):camera
  sea.capture(renderer,scene,eye,quality.level)
  expose(scene,eye,quality.level>=2&&(mode==='walk'||mode==='deck'))


  if(quality.frame(now,still?0:cpu?5:small?20:24))resize()
 }
 resize()
 return {refresh,draw,magnify,lens,steer,hasGallery:()=>galleries.length>0,redraw:()=>{dirty=true},controls:host=>{quality.mount(host);host.onchange=()=>{dirty=true}},canFollow:id=>commuters.some(r=>r.id===id),pending:()=>dirty,perf:()=>quality.toggle(),dispose:()=>{citizens.dispose();stream.dispose();air.dispose();quality.dispose()}}
}
