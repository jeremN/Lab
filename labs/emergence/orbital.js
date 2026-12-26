// Fixed upper bound of eight launches. A station adds a rotating habitat.
export function orbital(T,scene,vec,g){
 const group=new T.Group()
 scene.add(group)
 const vessels=[]
 function part(parent,geometry,color,x,y,z){
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.48,metalness:.22}))
  parent.add(mesh);mesh.position.set(x,y,z)
  return mesh
 }
 function craft(station){
  const body=new T.Group()
  group.add(body)
  part(body,new T.CylinderGeometry(.008,.009,.038,10),0xd6e2eb,0,0,0)
  part(body,new T.BoxGeometry(.091,.003,.003),0xedb76e,0,0,0)
  for(const sign of [-1,1]){
   part(body,new T.BoxGeometry(.031,.018,.002),0x4064ab,.029*sign,0,0)
   if(station)part(body,new T.CylinderGeometry(.005,.005,.046,8),0xb6ccd4,.011*sign,0,0)
  }
  if(station){
   const ring=new T.Group()
   body.add(ring);body.userData.ring=ring
   part(ring,new T.TorusGeometry(.033,.0034,8,48),0xffcf84,0,0,0)
   const cabins=new T.InstancedMesh(new T.BoxGeometry(.012,.006,.008),new T.MeshStandardMaterial({color:0xe9f0fc,metalness:.45,roughness:.36}),12)
   for(let i=0;i<12;i++){
    const a=i*Math.PI/6
    cabins.setMatrixAt(i,new T.Matrix4().makeRotationZ(a).setPosition(-.033*Math.sin(a),.033*Math.cos(a),0))
   }
   ring.add(cabins)
   for(let i=0;i<3;i++)part(ring,new T.BoxGeometry(.064,.0014,.002),0x92b4c8,0,0,0).rotateZ(i*Math.PI/3)
   part(body,new T.CylinderGeometry(.006,.006,.026,10),0xffe6c6,0,0,.012).rotateX(Math.PI/2)
  }
  return body
 }
 const lift=new T.Group()
 group.add(lift)
 part(lift,new T.CylinderGeometry(.001,.001,.20,6),0xafd9ec,0,.1,0)
 part(lift,new T.TorusGeometry(.026,.004,6,24),0x6acded,0,.2,0).rotateX(Math.PI/2)
 const cabin=part(lift,new T.BoxGeometry(.012,.018,.012),0xefaf44,0,0,0)
 // The orbital transfer ring adds a berth for each lunar outpost.
 const dock=new T.Group()
 dock.position.y=.2;lift.add(dock)
 const berths=Array.from({length:6},(_,i)=>{
  const arm=new T.Group()
  dock.add(arm);arm.rotation.y=i*Math.PI/3
  part(arm,new T.BoxGeometry(.032,.004,.004),0xbdc8d8,.038,0,0)
  part(arm,new T.BoxGeometry(.015,.014,.026),0x4666a1,.053,0,0)
  const pod=part(arm,new T.CylinderGeometry(.006,.006,.02,8),0xf3b068,.053,0,0)
  return {arm,pod}
 })
 const rocket=new T.Group()
 group.add(rocket)
 part(rocket,new T.CylinderGeometry(.004,.004,.03,10),0xe8edfa,0,0,0)
 part(rocket,new T.ConeGeometry(.004,.01,10),0xffae51,0,.020,0)
 const flame=part(rocket,new T.ConeGeometry(.003,.026,8),0xff9933,0,-.028,0)
 flame.rotateZ(Math.PI);flame.material.emissive.setHex(0xff6a26)
 const up=new T.Vector3(0,1,0)
 // A segmented solar array above each commissioned city. The core rises
 // through the atmosphere as steel arrives, then unfurls its two wings.
 const platforms=[]
 function platform(){
  const axis=new T.Group(),hub=new T.Group()
  group.add(axis);axis.add(hub)
  part(hub,new T.CylinderGeometry(.009,.013,.046,8),0xdfe9ed,0,0,0)
  const rim=part(hub,new T.TorusGeometry(.026,.003,6,32),0xf9b354,0,0,0)
  rim.rotateX(Math.PI/2)
  const panels=new T.InstancedMesh(new T.BoxGeometry(.012,.002,.033),new T.MeshStandardMaterial({color:0x355d99,metalness:.4,roughness:.5}),10)
  hub.add(panels)
  for(let i=0;i<10;i++)panels.setMatrixAt(i,new T.Matrix4().makeTranslation((i%2?1:-1)*(.034+Math.floor(i/2)*.014),0,0))
  const mast=part(hub,new T.BoxGeometry(.19,.003,.003),0xf1ce92,0,0,0)
  return {axis,hub,rim,panels,mast}
 }
 return (s)=>{
  const fleet=g.orbit.fleet||[]
  group.visible=s.zoom<6
  if(!group.visible)return
  const relays=g.orbit.relays||[]
  for(const p of platforms)p.axis.visible=false
  for(const [i,r] of relays.entries()){
   const p=platforms[i]??=platform()
   const n=vec(r.base%96*Math.PI/48,((Math.floor(r.base/96)+.5)/48-.5)*Math.PI)
   p.axis.visible=true;p.axis.quaternion.setFromUnitVectors(up,n)
   p.axis.position.copy(n).multiplyScalar(r.online?1.26:1.04+r.steel*.017)
   p.hub.rotation.set(.55,s.time*.08,0)
   p.panels.scale.x=p.mast.scale.x=r.online?1:.13+r.steel*.06
   p.rim.material.emissive.setHex(!r.online?0x78370b:r.mode==='solar'?0xf08b26:0x16bede)
  }
  for(const [i,sat] of fleet.entries()){
   const body=vessels[i]??=craft(sat.station)
   if(body.userData.ring)body.userData.ring.rotation.z=s.time*.31
   const delta=sat.station?11:19+sat.id*2
   const fresh=g.orbit.launched===sat.base&&i===fleet.length-1
   body.visible=!fresh||s.launch>=1
   const a=(sat.phase-(fresh?0:delta)*(1-(s.progress??1)))*Math.PI/48
   body.position.copy(vec(a,.58*Math.sin(a+sat.id))).multiplyScalar(sat.station?1.19:1.115)
   body.lookAt(0,0,0);body.rotateZ(.75*sat.id+s.time*.035)
  }
  const hub=g.space?.elevator
  lift.visible=hub!=null
  if(lift.visible){
   dock.rotation.y=s.time*.14
   for(const [i,{arm,pod}] of berths.entries()){
    arm.visible=g.space.bases.includes(i)
    pod.scale.y=1+.64*(g.space.workshops?.[i]||0)
   }
   const axis=vec(hub%96*Math.PI/48,((Math.floor(hub/96)+.5)/48-.5)*Math.PI)
   lift.position.copy(axis);lift.quaternion.setFromUnitVectors(up,axis)
   cabin.position.y=.107-.091*Math.cos(s.time*.65)
  }
  const k=g.orbit.launched
  rocket.visible=k!=null&&s.launch<1
  if(rocket.visible){
   const n=vec((k%96+s.launch*s.launch*1.6)*Math.PI/48,((Math.floor(k/96)+.5)/48-.5)*Math.PI)
   rocket.position.copy(n).multiplyScalar(1.03+.13*s.launch)
   rocket.quaternion.setFromUnitVectors(up,n)
   rocket.rotateZ(-.7*s.launch)
  }
 }
}
