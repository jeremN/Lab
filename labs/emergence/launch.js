import {industrialPart} from './industrie.js?v=311'
import {gantry} from './gantry.js'
// Port frame: Y is the surface normal, X is east, Z follows the meridian.
export function launchSites(T,scene,vec,g,radius,invalidate,pads){
 const sites=[],up=new T.Vector3(0,1,0),temp=new T.Object3D()
 const white=0xe6ecf1,iron=0x52667d,gold=0xf69636
 function mesh(root,geo,color,x,y,z,glow=0){
  const m=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:.34,roughness:.43,emissive:glow}))
  m.position.set(x,y,z);root.add(m);return m
 }
 function site(){
  const root=new T.Group(),station=new T.Group(),pad=new T.Group()
  scene.add(root);root.add(pad,station)
  pad.scale.setScalar(.24)
  mesh(pad,new T.CylinderGeometry(.013,.016,.009,12),iron,0,-.003,0)
  mesh(pad,new T.TorusGeometry(.010,.0007,6,24),gold,0,.002,0,0xff6821).rotateX(Math.PI/2)
  for(const d of [-1,1]){
   mesh(pad,new T.BoxGeometry(.002,.021,.003),white,.008*d,.01,0)
   mesh(pad,new T.BoxGeometry(.005,.0015,.002),gold,.006*d,.018,0,0x964011)
  }
  mesh(station,new T.CylinderGeometry(.008,.009,.071,12),white,0,0,0).rotateZ(Math.PI/2)
  const ring=mesh(station,new T.TorusGeometry(.022,.003,8,36),gold,0,0,0).rotateY(Math.PI/2)
  const panels=new T.InstancedMesh(new T.BoxGeometry(.012,.002,.034),new T.MeshStandardMaterial({color:0x295aab,emissive:0x071637,metalness:.35}),12)
  station.add(panels)
  const cells=new T.InstancedMesh(new T.BoxGeometry(.00055,.0024,.034),new T.MeshStandardMaterial({color:0x9ab8cd}),36)
  station.add(cells)
  for(let i=0;i<36;i++)cells.setMatrixAt(i,new T.Matrix4().makeTranslation((i%2?1:-1)*(.0298+Math.floor(i/2)*.00427),0,0))
  for(let i=0;i<8;i++){
   const a=i*Math.PI/4
   mesh(station,new T.BoxGeometry(.011,.005,.006),white,0,.022*Math.cos(a),.022*Math.sin(a)).rotateX(a)
  }
  for(let i=0;i<12;i++){
   temp.position.set((i%2?1:-1)*(.034+Math.floor(i/2)*.0128),0,0)
   temp.scale.setScalar(1);temp.updateMatrix();panels.setMatrixAt(i,temp.matrix)
  }
  for(const d of [-1,1]){
   mesh(station,new T.BoxGeometry(.009,.058,.009),white,.024*d,0,0)
   mesh(station,new T.BoxGeometry(.073,.002,.003),gold,.058*d,0,0)
   mesh(station,new T.CylinderGeometry(.006,.006,.047,10),iron,0,.017*d,0).rotateX(Math.PI/2)
  }
  gantry(T,pad,station)
  const elevator=new T.Group()
  root.add(elevator)
  mesh(elevator,new T.CylinderGeometry(.00044,.00072,.202,6),iron,0,.101,0)
  const cabin=mesh(elevator,new T.BoxGeometry(.004,.008,.004),gold,0,0,0,0xff8822)
  const dock=mesh(station,new T.TorusGeometry(.046,.002,5,12),white,0,0,0)
  const yard=new T.Group()
  station.add(yard)
  for(const sign of [-1,1]){
   mesh(yard,new T.BoxGeometry(.036,.004,.004),white,.026*sign,0,0)
   for(let j=0;j<3;j++){
    mesh(yard,new T.BoxGeometry(.008,.003,.022),iron,.044*sign,.011*(j-1),0)
    mesh(yard,new T.BoxGeometry(.003,.002,.003),gold,.044*sign,.011*(j-1),.012,0xff8334)
   }
  }
  const platform=new T.Group();root.add(platform)
  return {root,station,pad,ring,elevator,cabin,dock,yard,platform}
 }
 const rocket=new T.Group()
 const hull=new T.Group()
 rocket.add(hull)
 mesh(hull,new T.CylinderGeometry(.0028,.0032,.025,12),white,0,.013,0)
 mesh(hull,new T.ConeGeometry(.0028,.009,12),gold,0,.030,0)
 for(const d of [-1,1])mesh(hull,new T.CylinderGeometry(.0015,.0019,.016,8),iron,d*.0036,.008,0)
 const jet=mesh(hull,new T.ConeGeometry(.0036,.024,12),0xffcf72,0,-.012,0,0xff7822)
 jet.rotateZ(Math.PI)
 // Faint additive halo around the hot exhaust, fading towards orbit.
 const jetGlow=new T.Sprite(new T.SpriteMaterial({transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}))
 const pixels=new Uint8Array(32*32*4)
 for(let i=0;i<1024;i++){
  const r=Math.hypot(i%32-15.5,Math.floor(i/32)-15.5)/16
  pixels.set([255,151,61,Math.round(255*Math.pow(Math.max(0,1-r),2))],4*i)
 }
 const halo=new T.DataTexture(pixels,32,32)
 halo.magFilter=T.LinearFilter;halo.needsUpdate=true
 jetGlow.material.map=halo;jetGlow.material.addEventListener('dispose',()=>halo.dispose())
 jetGlow.scale.setScalar(.048);jetGlow.position.y=-.008;hull.add(jetGlow)
 const mist=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:0xe6f4ff,transparent:true,opacity:.26,depthWrite:false}),80)
 mist.frustumCulled=false;rocket.add(mist)
 const point=t=>new T.Vector3(.112*t*t,.004+.22*t-.022*t*t,-.026*t*t)
 let kit,pending=false,dead=false
 function update(s,day=1){
  if(kit)kit.mat.userData.night.value=1-day
  for(const p of sites)p.root.visible=false
  rocket.visible=false
  for(const [i,d] of (g.orbit.districts||[]).entries()){
   const lot=pads.get(d.base)
   const p=sites[i]??=site(),lon=d.base%96*Math.PI/48,lat=lot?.lat??((Math.floor(d.base/96)+.5)/48-.5)*Math.PI
   // Reserve an outlying plot, rather than covering the city centre.
   const padLon=lot?.lon??lon+.020/Math.max(.26,Math.cos(lat))
   const normal=vec(padLon,lat),east=new T.Vector3(Math.cos(padLon),0,-Math.sin(padLon))
   p.root.visible=!s.street&&s.layer<=3&&s.zoom<170
   p.root.position.copy(normal).multiplyScalar(lot?lot.ground+.00024:radius(padLon/(2*Math.PI),lat/Math.PI+.5)+.0005)
   p.root.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(east,normal,east.clone().cross(normal)))
   const flying=d.base===s.departure&&s.ascent<1
   p.station.visible=s.zoom<8&&(!flying||d.flights>1)
   p.station.position.copy(point(1))
   p.station.scale.setScalar(.83)
   p.pad.scale.setScalar(.24+.27*Math.max(0,Math.min(1,(10-s.zoom)/5)))
   if(s.zoom>=18&&!pending){
    pending=true
    industrialPart(T,'cosmodrome').then(part=>{
     if(dead){part.geo.dispose();part.mat.dispose();return}
     kit=part;invalidate()
    }).catch(e=>console.warn('Pas de tir simplifié',e))
   }
   if(kit&&!p.platform.children.length){
    const deck=new T.Mesh(kit.geo,kit.mat)
    deck.castShadow=deck.receiveShadow=true
    p.platform.add(deck)
   }
   p.platform.rotation.y=-(lot?.angle||0)
   p.platform.scale.set(lot?.width||.008,.009,lot?.depth||.007)
   p.platform.visible=!!kit&&s.zoom>=18
   p.pad.visible=!p.platform.visible
   p.dock.visible=d.flights>=2
   p.dock.rotation.z=s.time*.13
   p.yard.visible=p.dock.visible
   p.yard.rotation.copy(p.dock.rotation)
   p.elevator.visible=d.flights>=3&&s.zoom<8
   // Span from the service tower to the inclined docking axis.
   const end=p.station.position
   p.elevator.quaternion.setFromUnitVectors(up,end.clone().normalize())
   p.elevator.scale.y=end.length()/.202
   p.cabin.position.y=.1-.09*Math.cos(s.time*.32)
   p.station.rotation.set(.53,.18*Math.sin(s.time*.2),-.23)
   p.ring.material.emissive.setHex(!d.supply?0x320800:d.mode==='water'?0x00bfea:0xe68b22)
   if(!flying)continue
   if(rocket.parent!==p.root)p.root.add(rocket)
   rocket.visible=s.zoom<12
   const t=s.ascent*s.ascent*(2-s.ascent)
   hull.position.copy(point(t));hull.quaternion.setFromUnitVectors(up,point(t+.001).sub(point(t)).normalize())
   jet.scale.y=.94+.15*Math.sin(t*185)
   hull.scale.setScalar(1-.55*t)
   mist.count=Math.floor(80*t)
   for(let j=0;j<mist.count;j++){
    const u=j/80,age=t-u
    temp.position.copy(point(u))
    temp.position.x+=age*(.003*Math.sin(j*2.7)+.011*age)
    temp.position.z+=age*.005*Math.cos(j*2.1)
    temp.scale.setScalar((.0023+.0058*age)*(1+.21*Math.sin(j*5.4)))
    temp.updateMatrix();mist.setMatrixAt(j,temp.matrix)
   }
   mist.instanceMatrix.needsUpdate=true
   mist.material.opacity=.25*Math.min(1,(1-t)*6)
  }
 }
 update.dispose=()=>{dead=true;if(kit&&!sites.some(p=>p.platform.children.length)){kit.geo.dispose();kit.mat.dispose()}}
 return update
}
