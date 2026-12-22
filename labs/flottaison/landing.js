// One harbour clock drives the return, unloading and departure.
export function shift(t){
 const phase=(t+2)%16
 const sail=Math.max(0,phase-5)/11
 const lift=Math.min(1,phase,Math.max(0,5-phase))+Math.min(1,Math.max(0,phase-5),16-phase)
 const reach=Math.min(1,Math.max(0,(phase-1)/3),Math.max(0,(15-phase)/9))
 const turn=x=>Math.PI/2*Math.min(1,Math.max(0,x))
 return {distance:4.7+6*Math.sin(Math.PI*sail)**2,
  heading:turn(phase-4.25)-2*turn((phase-9.5)/2)+turn(phase-15),
  lift,reach,loaded:phase<5}
}
export function fishMarket(T,scene){
 const root=new T.Group(),local=new T.Object3D(),color=new T.Color()
 const cube=new T.BoxGeometry()
 const paint=new T.MeshStandardMaterial({roughness:.71})
 const lamps=new T.MeshBasicMaterial({color:0xffe491})
 function batch(n,mat=paint,geometry=cube){
  const m=new T.InstancedMesh(geometry,mat,n)
  m.count=0;m.frustumCulled=false;root.add(m)
  return m
 }
 const fixed=batch(155),moving=batch(48),lights=batch(10,lamps)
 const bowls=batch(12,paint,new T.CylinderGeometry(.5,.31,1,12))
 const steel=0x284552,yellow=0xf5a131,red=0xc3432c,cream=0xffe7b0
 function box(m,x,y,z,w,h,d,c,tilt=0,roll=0){
  local.position.set(x,y,z);local.rotation.set(tilt,0,roll)
  local.scale.set(w,h,d);local.updateMatrix()
  m.setMatrixAt(m.count,local.matrix)
  if(c)m.setColorAt(m.count,color.setHex(c))
  m.count++
 }
 const lamp=new T.PointLight(0xffad48,0,3.8)
 lamp.position.set(-.58,.95,3.09)
 root.add(lamp)
 const add=(...args)=>box(fixed,...args)
 add(0,.12,2.44,3.66,.25,1.52,steel)
 for(let i=0;i<19;i++)add((i-9)*.19,.28,2.44,.18,.09,1.52,i%3?0xb27545:0xc68952)
 for(const x of [-1.76,1.76]){
  add(x,.14,2.48,.21,.65,1.64,steel)
  for(const z of [1.84,3.11])add(x,.43,z,.2,.11,.2,yellow)
 }
 for(const x of [-1.48,-.17]){
  add(x,.79,2.28,.052,.96,.052,steel)
  add(x,1.18,2.62,.052,.05,.79,steel)
 }
 for(let i=0;i<10;i++){
  const c=i%2?cream:red,x=i*.16-1.54
  add(x,1.21,2.48,.16,.043,.95,c,.18)
  add(x,1.076,2.94,.16,.12,.038,c)
 }
 add(-.82,.47,2.64,1.46,.28,.32,0x296f72)
 for(let i=0;i<12;i++){
  const x=-1.42+.108*i
  const shade=[0x81b3af,yellow,cream][Math.floor(i/4)]
  add(x,.65,2.64,.079,.065,.16,shade,0,.15)
  add(x,.65,2.536,.094,.026,.057,shade)
  add(x+.021,.683,2.69,.019,.018,.02,steel)
 }
 for(const x of [.72,1.47]){
  add(x,1.17,2.21,.097,1.7,.11,yellow)
  add(x,.49,2.21,.16,.29,.17,steel)
  add(x,1.87,2.91,.094,.1,1.85,yellow)
  add(x,1.48,2.6,.062,1.16,.071,steel,.74)
 }
 for(let i=0;i<8;i++)add(1.09,1.89,2.17+i*.224,.8,.046,.078,steel)
 for(let i=0;i<7;i++)box(lights,-1.47+i*.22,1.024-.06*Math.sin(i*.52),2.88,.056,.075,.056)
 box(lights,1.1,1.81,3.76,.14,.08,.08)
 let berth,workers=[]
 function setup(site,commuters){
  root.removeFromParent()
  berth=site
  workers=[]
  if(!site)return
  scene.add(root)
  for(const r of commuters)if(r.route.at(-1).to===site.p.id&&workers.length<6){
   r.post=workers.length
   workers.push(r)
  }
 }
 function update(objects,t,night,hidden){
  root.visible=!!berth&&!hidden
  if(!root.visible)return
  const deck=objects.get(berth.p.id).deck
  root.position.copy(deck.position)
  root.quaternion.copy(deck.quaternion)
  root.rotateY(Math.atan2(berth.dx,berth.dz))
  root.updateMatrixWorld()
  lights.visible=night
  lamp.intensity=night?.78:0
  moving.count=bowls.count=0
  const put=(...args)=>box(moving,...args)
  const {lift,reach,loaded}=shift(berth.sailing?t:0)
  const z=berth.sailing?3.72-1.04*reach:2.68,y=.51+.73*lift
  put(1.1,1.79,z,.68,.15,.25,red)
  put(1.1,(1.72+y)/2,z,.028,1.72-y,.028,steel)
  if(loaded){
   put(1.1,y,z,.42,.33,.41,yellow)
   for(const x of [.98,1.22])put(x,y,z,.038,.34,.42,steel)
  }
  for(let i=0;i<workers.length;i++){
   const x=-1.46+i*.51,h=.99+.043*Math.sin(3*t+i)
   if(berth.protest){
    put(x,h-.16,3.08,.025,.66,.025,steel)
    put(x,h+.16,3.08,.43,.27,.03,cream)
    put(x,h+.16,3.1,.28,.055,.02,red)
   }else if(berth.meal){
    box(bowls,x,.58,3.06,.144,.069,.144,cream)
    box(bowls,x,.616,3.06,.122,.009,.122,0xe05e28)
   }
  }
  if(bowls.count){
   bowls.instanceMatrix.needsUpdate=true
   bowls.instanceColor.needsUpdate=true
  }
  moving.instanceMatrix.needsUpdate=true
  moving.instanceColor.needsUpdate=true
 }
 function position(r,t,point){
  r.working=true
  r.facing=Math.atan2(berth.dx,berth.dz)-Math.PI/2
  const i=r.post
  if(berth.protest||berth.meal)point.set(-1.46+i*.51,.33,2.94)
  else if(i<3)point.set(-1.24+i*.41,.33,2.29)
  else point.set(.1+(i-3)*.355,.33,2.87+.11*Math.sin(t+i))
  point.applyMatrix4(root.matrixWorld)
 }
 return {setup,update,position,root}
}
