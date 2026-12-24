import {ordnance} from './ordnance.js'
import {decor,stones} from './decors.js'
import {capitalReady} from './capital.js'
import {slideBays} from './mechanics.js'
import {spinHabitat} from './habitat.js'
import {scars} from './scars.js'
import {openHive} from './hive.js'
import {aimBatteries} from './batteries.js'
import {nacre} from './nacre.js'
import {finish,atmosphere} from './radiance.js'
import {ship,rock,random} from './render.js'
const T=window.THREE
const {cos,sin,PI}=Math
// All dimensions are local to the central truss. Each drum turns on its own bearing.
function arkModel(shadows){
 const root=new T.Group(),rand=random(466),drums=[],sections=[]
 const alloy=0xbfc6cc,base=0x343a43,iron=0x727888,oxide=0x923b26
 const mat=finish(new T.MeshStandardMaterial({metalness:.22,roughness:.5}))
 function batch(parent,build){
  const blocks=[],o=new T.Object3D()
  build((c,x,y,z,w,h,d,a=0,b=0)=>{
   o.position.set(x,y,z);o.rotation.set(a,b,0);o.scale.set(w,h,d);o.updateMatrix()
   blocks.push([o.matrix.clone(),new T.Color(c)])
  })
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),mat,blocks.length)
  blocks.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=shadows;parent.add(mesh)
 }
 for(let i=0;i<3;i++){const group=new T.Group();sections.push(group);root.add(group)}
 batch(root,box=>{
  box(base,0,0,0,29,1,1)
  for(let i=0;i<90;i++){
   const x=-14+i*.314
   for(const s of [-1,1]){
    box(i%6?iron:alloy,x,s*.55,0,.29,.26,.88+rand()*.45)
    box(i%4?alloy:oxide,x,0,s*.61,.28,.7,.13)
    box(iron,x,s*2.35,1.3,.32,.13,.17)
   }
  }
  for(const s of [-1,1])for(let i=0;i<12;i++)
   box(base,i*2.2-12,s*2.35,1.3,.39,.29,.32)
 })
 for(let j=0;j<3;j++){
  const ring=new T.Group();ring.position.x=-6.5+j*3.1;drums.push(ring);sections[1].add(ring)
  batch(ring,box=>{
   for(let i=0;i<72;i++){
    const a=PI*i/36
    const radial=(c,r,w,h,d)=>box(c,0,r*cos(a),r*sin(a),w,h,d,a)
    radial(i%6?alloy:iron,3.54,.87,.41,.32)
    radial(base,3.23,.69,.21,.3)
    radial(i%9?iron:oxide,3.79,.49,.11,.24)
    if(i%9===0)radial(iron,1.8,.31,2.77,.16)
    if(i%3===0)radial(0xffcd85,3.78,.09,.16,.17)
   }
  })
 }
 batch(sections[0],box=>{
  for(let j=0;j<7;j++){
   const a=j*PI/3,y=j===6?0:1.55*cos(a),z=j===6?0:1.55*sin(a)
   for(let i=0;i<14;i++){
    const r=1.03+.29*cos(i*.39)
    box(i===7?oxide:i%4?iron:base,-14.5+i*.38,y,z,.35,r,r,a)
   }
   box(0x75dafa,-14.78,y,z,.18,.9,.9,a)
  }
 })
 batch(sections[2],box=>{
  // A segmented heat shield around the open radiator channel.
  for(let i=0;i<42;i++){
   const a=i*PI/21
   if(sin(a)>.55)continue
   for(let j=0;j<32;j++){
    const f=j/32,x=1.2+f*13,r=1.37+2.86*f
    if(j<5&&i%7===0)continue
    box(j===31||j%9===0?iron:rand()<.035?oxide:alloy,x,r*cos(a),r*sin(a),.404,.26,r*.151,a)
    if(rand()<.43)box(rand()<.4?base:iron,x,(r+.15)*cos(a),(r+.15)*sin(a),.12,.05,.083,a)
   }
  }
  for(const s of [-1,1]){
   for(let i=0;i<24;i++){
    box(i%6?base:oxide,3+i*.424,s*1.17,.92,.39,.91,1.1)
    box(iron,3+i*.424,s*1.17,1.57,.32,.88,.18)
    box(alloy,3+i*.424,s*1.83,1.9,.406,.16,.24)
   }
   box(iron,9,s*.95,2.31,7,.54,.36)
   box(base,9,s*.95,2.51,7.2,.43,.09)
   for(let j=0;j<52;j++){
    const x=5.5+j*.135
    box(j%7?iron:alloy,x,s*.95,2.58,.082,.39,.09)
    if(j%7===0)box(0xffc674,x,s*1.2,2.55,.09,.07,.07)
   }
   for(let i=0;i<32;i++){
    const x=1.2+i*.40625,r=1.37+i*.089
    box(i%8?iron:base,x,s*.863*r,.5*r,.406,.3,.2)
    box(alloy,x,s*.863*r,.5*r+.13,.401,.19,.09)
   }
  }
 })
 root.rotation.set(-.58,.27,.12)
 return {root,update(t,parts){
  drums.forEach((v,i)=>v.rotation.x=t*(i===1?-.22:.17))
  sections.forEach((v,i)=>v.visible=parts[i]>0)
 }}
}
function maxOpening(age){
 const t=Math.max(0,1-Math.abs(age))
 return t*t*(3-2*t)
}
function geometry(data){
 const {points,faces,armor}=data
 const g=new T.BufferGeometry(),n=points.length/10,colors=new Float32Array(n*3)
 const buffer=new T.InterleavedBuffer(points,10),c=new T.Color()
 g.setAttribute('position',new T.InterleavedBufferAttribute(buffer,3,0))
 g.setAttribute('normal',new T.InterleavedBufferAttribute(buffer,3,3))
 for(let i=0;i<n;i++){
  const k=i*10
  c.setRGB(Math.abs(points[k+6]),points[k+7],points[k+8],T.SRGBColorSpace)
  c.multiplyScalar(points[k+9]?3.5:Math.hypot(points[k+3],points[k+4],points[k+5])).toArray(colors,i*3)
 }
 g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(new T.BufferAttribute(faces,1))
 if(data.rig?.bays)g.userData.carrier=data
 if(data.rig?.habitat)g.userData.habitat=data
 if(data.rig?.mounts||data.rig?.petals)g.userData.battery=data
 if(armor){
  // Partition the index buffer once. Keep the same vertex attributes on
  // both sides of the break, including the baked ambient visibility.
  const owner=new Uint8Array(n),groups=Array.from({length:armor.length+1},()=>[])
  armor.forEach((p,i)=>owner.fill(i+1,p.start,p.end))
  for(const i of faces)groups[owner[i]].push(i)
  g.setIndex(groups[0])
  g.userData.panels=armor.map(({side,x},i)=>{
   const panel=new T.BufferGeometry()
   for(const [name,attr] of Object.entries(g.attributes))panel.setAttribute(name,attr)
   panel.setIndex(groups[i+1])
   return {side,x,panel}
  })
 }
 return g
}
export function theatre(canvas,small,quality){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!small})
 const fog=atmosphere(renderer,small,quality)
 const shadows=!small&&quality!=='eco'
 renderer.shadowMap.enabled=shadows
 renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,500)
 const lens=new T.PerspectiveCamera(42,1,.15,600)
 camera.position.z=200
 const sun=new T.DirectionalLight(0xffdece,3.6),rim=new T.DirectionalLight(0x6ab7ff,1.15)
 sun.castShadow=shadows
 sun.shadow.mapSize.set(quality==='film'?2048:1024,quality==='film'?2048:1024)
 Object.assign(sun.shadow.camera,{left:-24,right:24,top:24,bottom:-24,near:1,far:140})
 sun.shadow.normalBias=.043;sun.shadow.bias=-.0002
 scene.add(sun.target)
 sun.position.set(6,5,4);rim.position.set(-5,-2,1)
 scene.add(sun,rim,new T.HemisphereLight(0xc9d7ff,0xcb6847,.68))
 const lights=Array.from({length:small?2:4},()=>{const l=new T.PointLight(0xff9836,0,26,1);scene.add(l);return l})
 const rounds=ordnance(T,scene,small)
 const orbit=nacre(T,scene)
 const models=new Map(),assets=new Map(),ark=arkModel(shadows)
 const skin=finish(new T.MeshStandardMaterial({vertexColors:true,metalness:.32,roughness:.54,side:T.DoubleSide}))
 const wound={value:0},impact={value:new T.Vector2()}
 const chitin=new T.MeshStandardMaterial({vertexColors:true,metalness:.27,roughness:.43,side:T.DoubleSide})
 chitin.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{impact,wound})
  shader.vertexShader='varying vec3 shellPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nshellPos=position;')
  shader.fragmentShader=scars+'\nuniform float wound;varying vec3 shellPos;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    float scar=fractureMask(shellPos,wound);
    if(scar>.965)discard;
    diffuseColor.rgb*=1.-scar;`)
   .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vec3(.86,.23,.025)*step(1.,diffuseColor.r)*(1.-scar);`)
 }
 const basalt=finish(new T.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.98}),true)
 const barrel=new T.BoxGeometry(1.7,.19,.19),metal=new T.MeshStandardMaterial({color:0xb8c9cd})
 function mesh(q,id){
  const node=new T.Group();scene.add(node)
  if(q.ark)node.add(ark.root)
  else{
   const key=q.kind||(q.stone?'rock'+id%5:q.id===0?'dread':q.id>0?'frigate':'corvette')
   if(!assets.has(key))assets.set(key,geometry(q.stone?rock(small?2:3):ship(q.id>0?[252,76,45]:[75,204,255],false,!small,key,false,'race')))
   const body=new T.Mesh(assets.get(key),q.stone?basalt:q.kind==='hive'?chitin:skin)
   if((key==='vesper'||key==='palan')&&!small&&capitalReady(key))body.geometry.userData.upgraded=true
   body.scale.setScalar(q.stone?q.r:q.r*(key==='halo'?.79:1.23));body.castShadow=body.receiveShadow=shadows;node.add(body)
   if(!body.geometry.userData.battery&&!q.stone&&q.kind!=='hive'&&!q.larva)for(const gun of q.guns){
    const mount=new T.Group()
    mount.position.set(0,-gun.side*q.r*.65,q.r*.51)
    for(const s of [-1,1]){
     const b=new T.Mesh(barrel,metal);b.position.set(.84,s*.17,0);mount.add(b)
    }
    node.add(mount)
   }
  }
  if(q.modules){
   for(const [j,id] of ['shipWorks','battery'].entries()){
    const unit=new T.Mesh(geometry(ship([245,171,69],false,false,id)),skin)
    unit.name=id;unit.position.set(j?5:-5,0,1);unit.scale.setScalar(2);node.add(unit)
   }
  }
  if(q.id===0){
   const body=node.children[0]
   node.userData.armor=body.geometry.userData.panels.map(({panel,side,x},i)=>{
    const part=new T.Mesh(panel,skin)
    part.castShadow=part.receiveShadow=shadows
    body.add(part)
    const sector=x<-.9?2:x>.5?0:side>0?3:1
    return {part,side,sector,threshold:q.armor[sector]*(.22+.16*(i%6))}
   })
  }else if(!q.ark&&!q.stone&&!q.modules&&!q.fighter&&q.kind!=='halo'&&q.kind!=='hive'&&!q.larva){
   const panels=[]
   for(let j=0;j<6;j++){
    const plate=new T.Mesh(barrel,metal)
    plate.scale.set(q.r*.42,2,2)
    plate.position.set((j%3-1)*q.r*.68,(j<3?1:-1)*q.r*.56,q.r*.14)
    node.add(plate);panels.push(plate)
   }
   node.userData.plates=panels
  }
  return node
 }
 return function render(g,v,t){
  const {w,h,k,flat:project,portrait}=v
  sun.intensity=g.ark?3.65+g.flux*.85:3.65
  sun.color.set(g.ark?0xf9faff:0xffd0b4)
  const [sx,sy]=project(g.ark||g.p)
  sun.target.position.set((sx-w/2)/k,(h/2-sy)/k,0)
  sun.position.copy(sun.target.position)
  sun.position.x+=g.ark?Math.max(-55,Math.min(55,(.29*w-sx)/k)):42
  sun.position.y+=g.ark?Math.max(14,(sy-.205*h)/k):38
  sun.position.z=32
  rim.intensity=g.ark?2:1.15
  if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false)
  camera.right=w/k/2;camera.left=-camera.right;camera.top=h/k/2;camera.bottom=-camera.top
  camera.updateProjectionMatrix()
  // Shear world altitude, not the distance from the camera. The z=0
  // plane must coincide with the HUD even when the viewport changes.
  const projection=camera.projectionMatrix.elements
  projection[9]=.42*2*k/h
  projection[13]+=camera.position.z*projection[9]
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
  if(v.cinema){
   lens.aspect=w/h
   lens.fov=360/PI*Math.atan(h/(2*v.focal))
   lens.position.set(0,-v.range*sin(v.tilt),v.focusZ+v.range*cos(v.tilt))
   lens.rotation.x=v.tilt
   lens.updateProjectionMatrix()
  }
  orbit(!!g.wing,t)
  const hive=g.wing?.hive
  wound.value=hive?1-hive.hp/hive.max:0
  if(hive?.scar)impact.value.set(...hive.scar)
  const items=[...g.rocks,...g.ships]
  for(const [q,node] of models)if(!items.includes(q)){scene.remove(node);models.delete(q)}
  items.forEach((q,i)=>{
   if(!models.has(q))models.set(q,mesh(q,i))
   const node=models.get(q),[x,y]=project(q)
   node.visible=q.hp>0&&(!v.preview||!!q.ark)
   if(!small&&node.visible&&(q.stone||q.kind==='station')){
    const hull=node.children[0]
    const key=q.stone?stones[i%3]:'relais'
    const data=decor(key,k*q.r,1)
    if(data&&!assets.has(key))assets.set(key,geometry(data))
    hull.geometry=assets.get(data?key:q.stone?'rock'+i%5:'station')||hull.geometry
   }
   node.position.set((x-w/2)/k,(h/2-y)/k,0)
   const a=portrait?-PI/2:0
   if(q.ark){node.rotation.z=a;ark.update(t,q.parts)}
   else if(q.stone)node.rotation.set(i+t*.043,i*.35,t*.03+i)
   else{
    node.rotation.set(-.48,q.kind==='halo'?.54:.08*sin(t+q.id),-q.a+a,'ZXY')
    if((q.kind==='vesper'||q.kind==='palan')&&capitalReady(q.kind)){
     const hull=node.children[0]
     if(!hull.geometry.userData.upgraded){
      const prev=hull.geometry
      hull.geometry=geometry(ship([75,204,255],false,true,q.kind))
      hull.geometry.userData.upgraded=true
      assets.set(q.kind,hull.geometry)
      prev.dispose()
     }
    }
    const geo=node.children[0].geometry,battery=geo?.userData.battery
    if(q.kind==='hangarship'&&!small){
     const hull=node.children[0]
     if(!geo.userData.carrier&&capitalReady('hangarship')){
      hull.geometry=geometry(ship([75,204,255],false,true,'hangarship',false,'plain','orbis'))
      assets.set('hangarship',hull.geometry);geo.dispose()
     }
     const carrier=hull.geometry.userData.carrier
     const age=g.time-(q.departure??-10)
     if(carrier&&slideBays(carrier,g.wing?.recall?1:Math.min(age*4,2.2-age))){
      const buffer=hull.geometry.attributes.position.data
      buffer.addUpdateRange?.(carrier.rig.offset,carrier.points.length-carrier.rig.offset)
      buffer.needsUpdate=true
     }
    }
    if(q.kind==='halo'){
     const hull=node.children[0]
     if(!small&&!geo.userData.habitat.authored&&capitalReady('halo')){
      hull.geometry=geometry(ship([75,204,255],false,true,'halo',false,'plain','orbis'))
      assets.set('halo',hull.geometry);geo.dispose()
     }
     const data=hull.geometry.userData.habitat
     const before=data.rig.version
     spinHabitat(data,Math.floor(g.time*24)*.008)
     if(before!==data.rig.version){
      const buffer=hull.geometry.attributes.position.data
      buffer.addUpdateRange?.(data.rig.offset,data.points.length-data.rig.offset)
      buffer.needsUpdate=true
     }
    }else if(battery){
     const age=g.time-(q.release??q.brood)
     if(battery.rig.petals?openHive(battery,maxOpening(age),age):aimBatteries(battery,m=>{
      const gun=q.guns.find(g=>g.side===-m.side)||q.guns[0]
      return {bearing:q.a-gun.a,age:g.time-(gun.firedAt??-1)}
     })){
      const buffer=geo.attributes.position.data
      buffer.addUpdateRange?.(battery.rig.offset,battery.points.length-battery.rig.offset)
      buffer.needsUpdate=true
     }
    }else if(q.modules){
     for(const m of node.children.slice(1))m.visible=q.modules.includes(m.name)
    }else if(q.kind!=='hive'&&!q.larva)q.guns.forEach((gun,j)=>node.children[j+1].rotation.z=q.a-gun.a)
    node.userData.armor?.forEach(piece=>{
     if(q.armor[piece.sector]<piece.threshold)piece.fall??=t
     if(piece.fall===undefined)return
     const f=t-piece.fall
     piece.part.position.y=piece.side*f*.76
     piece.part.rotation.x=f*piece.side*2
     piece.part.visible=f<2
    })
    node.userData.plates?.forEach((plate,j)=>{
     if(q.hp/q.max<.85-j*.13){
      plate.userData.fall??=t
      const f=t-plate.userData.fall
      plate.position.y=(j<3?1:-1)*(q.r*.56+f*2)
      plate.rotation.x=f*3;plate.rotation.z=f*1.44;plate.visible=f<2
     }
    })
   }
  })
  const burst=g.events.filter(e=>g.time-e.start<.42&&['flash','break','pulse','spark'].includes(e.type)).slice(-lights.length)
  // Spend unused flash lights on nearby engines, without adding shadow passes.
  const hot=g.demo&&burst.length<lights.length?g.shots.filter(m=>m.missile):[]
  lights.forEach((l,i)=>{
   const e=burst[i]
   if(!e){
    const engine=hot[i-burst.length]
    if(!engine){l.intensity=0;return}
    const [x,y]=project(engine)
    l.position.set((x-w/2)/k,(h/2-y)/k,engine.z)
    l.color.set(engine.swarm?0xff651a:0x5dcfff)
    l.intensity=engine.swarm?9:18
    return
   }
   const [x,y]=project(e)
   l.position.set((x-w/2)/k,(h/2-y)/k,2+(e.z||0))
   l.color.set(e.type==='pulse'?0x409aff:0xff9a41)
   l.intensity=(1-(g.time-e.start)/.42)*e.size*46
  })
  rounds(g,v,models)
  fog(g,v,t,burst)
  renderer.autoClear=quality==='eco'||!renderer.capabilities.isWebGL2
  renderer.render(scene,v.cinema?lens:camera)
  renderer.autoClear=true
 }
}
