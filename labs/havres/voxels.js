'use strict'
function createArchipelago(canvas){
 const T=THREE,renderer=new T.WebGLRenderer({canvas,context:canvas.getContext('webgl2'),preserveDrawingBuffer:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,1400)
 const sun=new T.DirectionalLight(0xffe6bc,2.24)
 const small=renderer.capabilities.maxTextureSize<8192||navigator.deviceMemory<=4||matchMedia('(pointer:coarse)').matches
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 sun.castShadow=true;sun.shadow.mapSize.setScalar(small?1024:2048)
 Object.assign(sun.shadow.camera,{left:-155,right:155,top:155,bottom:-155,near:1,far:560})
 sun.shadow.bias=-.00032;sun.shadow.normalBias=.24
 const ambient=new T.HemisphereLight(0xfffbef,0x88afcf,1.71)
 scene.add(sun,sun.target,ambient)
 const cube=new T.BoxGeometry(),mat=new T.MeshLambertMaterial(),matrix=new T.Object3D(),color=new T.Color()
 let seed=873
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 // One instance buffer per independently moving part or terrain chunk.
 function build(parent,make){
  const blocks=[]
  make((...args)=>blocks.push(args))
  if(!blocks.length)return
  const mesh=new T.InstancedMesh(cube,mat,blocks.length)
  blocks.forEach(([c,x,y,z,w,h,d,rx=0,ry=0,rz=0],i)=>{
   matrix.position.set(x,y,z);matrix.rotation.set(rx,ry,rz,'YXZ')
   matrix.scale.set(w,h,d);matrix.updateMatrix()
   mesh.setMatrixAt(i,matrix.matrix);mesh.setColorAt(i,color.set(c))
  })
  mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh);return mesh
 }
 const dark=0x472532,wood=0x975031,oak=0xd28844,brass=0xffb636,cream=0xffedb5,red=0xb92927
 const hull=new T.Group();scene.add(hull)
 const ram=build(hull,b=>{
  for(let i=0;i<6;i++)b(i%2?brass:0xbd7331,18+i,1.4,0,1.1,2.4-i*.32,3.8-i*.61)
  for(const s of [-1,1])b(brass,16,2,s*2.15,5,.55,.49,0,s*.48)
 })
 const winch=build(hull,b=>{
  b(dark,14,5,0,4,.9,5)
  for(const s of [-1,1]){
   b(brass,14,6.1,s*1.52,2.1,2.1,1.65)
   for(let i=-1;i<=1;i++)b(wood,14,6.1,s*1.52+i*.48,2.3,2.3,.28)
   b(dark,16.7,5.6,s*1.35,4,.37,.45)
  }
 })
 // One indexed hull design per distance class. Split corners for hard chines.
 const timbers=[wood,oak,dark,brass,0x65b9c9,0x852d28].map(c=>new T.Color(c))
 const shells=shipFrames.concat(spars).map(([vertices,triangles])=>{
  const positions=[],colors=[]
  for(const [a,b,c,m] of triangles){
   for(const index of [a,b,c]){
    positions.push(...vertices[index])
    colors.push(...timbers[m].toArray())
   }
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
 })
 const timber=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const mainHull=new T.Mesh(shells[0],timber.clone())
 mainHull.castShadow=mainHull.receiveShadow=true
 hull.add(mainHull)
 const ribs=shells[0].attributes.position
 const fair=ribs.array.slice()
 const planks=build(hull,b=>{
  for(let i=-16;i<=18;i++){
   const r=round(min(6,7.5-Math.abs(i)*.146,(20-i)*.54))
   const deck=i< -9?7:i>12?5:4
   for(const s of [-1,1]){
    b(dark,i,deck,s*(r-.5),1,1,1)
    if(i%3===0)b(brass,i,deck+.8,s*(r-.5),.8,.9,.8)
    if(i< -10)b(i%2?0x64ced5:brass,i,4.6,s*r,.85,1.7,.3)
   }
  }
  for(const s of [-1,1]){
   b(dark,-16.4,6,s*4,.8,6,.8);b(0xffda61,-16.4,9,s*4,1.4,1.8,1.4)
   b(brass,-16.4,10,s*4,1.7,.55,1.7)
   b(dark,-4,4,s*2.7,3,1.2,2)
  }
  b(wood,19,6,0,13,.83,.85,0,0,.26)
 })
 // Stagger the butt joints between adjacent deck planks.
 const deckTrim=build(hull,b=>{
  for(let z=-5;z<=5;z++){
   for(let x=-8;x<13;){
    const len=min(x===-8?4+(z+5)%4:7,13-x)
    if(Math.abs(z)<5||x+len<11)b((z+x)%2?0xc48247:0xbc7443,x+(len-1)*.5,3.54,z,len-.085,.14,.91)
    x+=len
   }
  }
  for(const s of [-1,1])for(let x=-8;x<=10;x+=3){
   b(dark,x,4.87,s*5.7,.34,2.4,.34)
   b(oak,x+1.4,6,s*5.7,3.04,.34,.43)
  }
 })
 const gunDeck=Array.from({length:6},(_,i)=>build(hull,b=>{
   const s=i<3?-1:1,x=(i%3-1)*7
   b(wood,x,4.4,s*4,2.4,1.1,2.3)
   b(dark,x,5.2,s*5.7,1.25,1.25,4.8)
   b(brass,x,5.2,s*7.5,1.39,1.39,.38)
   b(0x161b22,x,5.2,s*8.15,.88,.88,.12)
 }))
 const armorBands=build(hull,b=>{
  for(const s of [-1,1])for(let i=-10;i<=10;i+=2){
   const z=s*(6.22-max(0,i-8)*.48)
   b(0x4f6879,i,2,z,1.93,2.6,.65)
   for(const y of [1.2,2.8])b(brass,i,y,z+s*.36,.31,.31,.24)
  }
 })
 const endGuns=build(hull,b=>{
  for(const s of [-1,1]){
   b(wood,13,5.25,s*2,4.7,1.3,2.3)
   b(0x252a38,16,6.6,s*2,8.5,1.65,1.65)
   b(brass,19.5,6.6,s*2,.55,1.88,1.88)
   b(dark,20.3,6.6,s*2,.1,1.04,1.04)
  }
 })
 const deckMarines=build(hull,b=>{
  for(const s of [-1,1]){
   b(0x33578c,6,5.6,s*3,1.65,2.8,1.55)
   b(0xf6b870,6,7.44,s*3,1.35,1.32,1.38)
   b(red,6,8.35,s*3,2,.73,1.85)
   b(dark,7,6.56,s*3,4,.43,.45,0,0,.4)
  }
 })
 const shellColors=planks.instanceColor.array.slice()
 const plankPose=planks.instanceMatrix.array.slice()
 let damageStage=-1
 let finish=-1
 const refits=[null,build(hull,b=>{
  for(const s of [-1,1])for(let x=-13;x<=12;x+=2){
   const y=min(6,7.5-Math.abs(x)*.146,(20-x)*.54)
   b(0x98603f,x,2,s*y,2.1,2.3,.75)
   b(brass,x,2,s*(y+.45),.4,.4,.32)
  }
 }),build(hull,b=>{
  b(wood,23,7,0,17,.67,.67,0,0,.24)
  for(let j=0;j<12;j++)b(cream,18+j*.92,9+(12-j)*.46,0,1.1,12-j,.31)
 }),build(hull,b=>{
  for(const side of [-1,1])for(let x=-6;x<=6;x+=4){
   b(oak,x,5,side*3.8,3.8,3.4,2.9)
   b(dark,x,5,side*3.8,.61,3.6,3.1)
  }
 })]
 const masts=[[-11,19,7,7],[0,28,10,12],[11,22,7,10]].map(([x,h,r,rows])=>{
  const stump=new T.Mesh(shells[4],timber)
  const pivot=x<0?10.9:5.5
  stump.position.set(x,pivot-5.5,0);hull.add(stump)
  const joint=new T.Group(),mast=new T.Group()
  joint.position.set(x,pivot,0);mast.position.y=-pivot
  joint.add(mast);hull.add(joint)
  const spar=new T.Mesh(shells[2],timber)
  spar.position.y=pivot;spar.scale.y=(h-pivot)/22.5
  spar.castShadow=true;mast.add(spar)
  // Two sets of shrouds, ratlines and brass blocks at the chainplates.
  build(mast,b=>{
   for(const side of [-1,1]){
    for(const a of [-1,1]){
     const rise=h-9
     b(dark,1.65*a,5+rise/2,side*2.58,.125,hypot(rise,5.16),.125,-side*Math.atan2(5.16,rise))
     b(oak,1.65*a,5.35,side*5,1.06,1.55,.86)
     b(brass,1.65*a,5.35,side*5.42,.51,.51,.22)
    }
    for(let j=2;j<h-10;j+=1.36)b(wood,0,5+j,side*5.16*(1-j/(h-9)),3.45,.116,.14)
   }
  })
  const sail=new T.Group();mast.add(sail)
  const yard=new T.Mesh(shells[3],timber)
  yard.scale.z=(r+1)/11;sail.add(yard)
  const cloth=new T.PlaneGeometry(2,1,16,12),points=cloth.attributes.position,colors=[]
  for(let i=0;i<points.count;i++){
   const k=points.getX(i),f=.5-points.getY(i)
   points.setXYZ(i,.5+sin(f*Math.PI)*(3.6-1.6*k*k)+f*(1-k*k),-rows*f,k*(r-1.6*f))
   const emblem=!x&&Math.abs(Math.abs(k)*r+Math.abs(f*12-6)-3)<.8
   const [clothTint,trimTint,crest]=lineBattle&&!campaign&&livery===1?[0x26436e,0xd99047,0xffe6c1]:lineBattle&&!campaign&&livery===2?[0x952936,0xffe6ba,0xffdc83]:[0xfff3cf,0xe7a650,red]
   colors.push(...color.set(emblem?crest:Math.abs(k)>.95||f>.94?trimTint:clothTint).toArray())
  }
  cloth.setIndex(Array.from(cloth.index.array).reverse())
  cloth.computeVertexNormals()
  const canvasSail=new T.Mesh(cloth,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
  cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  canvasSail.castShadow=true;sail.add(canvasSail)
  // Stretch the canvas along the boom normal as the apparent wind fills it.
  sail.position.y=h-5
  const rest=points.array.slice()
  const cords=new T.BufferGeometry(),lines=new T.BufferAttribute(new Float32Array(24),3)
  cords.setAttribute('position',lines)
  const ropes=new T.LineSegments(cords,new T.LineBasicMaterial({color:0x402c23}))
  ropes.frustumCulled=false;mast.add(ropes)
  return {intact:cloth.index.array.slice(),tear:0,joint,stump,mast,sail,cloth,canvasSail,points,rest,lines,h,r,rows}
 })
 const cabin=build(hull,b=>{
  b(wood,-13,9,0,6,4,10)
  b(dark,-13,11,0,7,1,11)
  for(const z of [-5,5])for(let x=-15;x<=-11;x+=2)b(brass,x,9,z,1.2,2,.4)
 })
 const flag=build(hull,b=>{
  for(let i=0;i<10;i++)b(i===2?brass:red,-i,28+sin(i*.67)*.56,0,1.05,4-i*.27,.54)
 })
 function palm(b,x,y,z,size){
  const a=rand()*6.28
  for(let i=0;i<8;i++)b(i%2?wood:oak,x+cos(a)*i*.54,y+i*size*1.6,z+sin(a)*i*.54,1.8*size,2*size,1.8*size)
  x+=cos(a)*4;z+=sin(a)*4
  for(let k=0;k<8;k++)for(let j=0;j<6;j++){
   const angle=a+k*.785,r=size*(j*1.55+1)
   b([0xb4d736,0x86c831,0x68b72c,0x389445,0x147249,0x11684d][j],x+r*cos(angle),y+size*(14+sin(j*.8)*2-j*.57+k%2),z+r*sin(angle),size*2,size*1.6,size*(j<4?3.2:1.75),0,-angle)
  }
 }
 tropics(T,scene,rand,small)
 function lodge(b,x,z,h,c){
  b(0xc78258,x,h/2,z,15,h,13)
  b(cream,x,h+3,z,14,7,12)
  for(const s of [-1,1]){
   b(wood,x+s*6.6,h+3,z,1,7,13)
   b(0x375469,x+s*4,h+3,z+6,2.1,3,.54)
   b(oak,x+s*4,h+1.4,z+6.6,3,.62,1.1)
   for(let i=0;i<7;i++)b(i===0?dark:c,x,h+6+i*.95,z+s*(7-i),17-i*.25,1.4,1.6)
  }
  b(wood,x,h+2,z+6,3,5,.9)
  b(cream,x-4,h+11,z-2,2.6,6,2.6)
  b(dark,x-4,h+14,z-2,3.3,1,3.3)
 }
 const [sx,sz]=trip.ports[1]
 build(scene,b=>{
  for(let i=0;i<18;i++)b(i%2?oak:wood,sx,2,sz-i*2,11,1,1.9)
  for(const s of [-1,1])for(let i=0;i<4;i++)b(dark,sx+s*5,1,sz-i*9,1.5,7,1.5)
  lodge(b,sx,sz-44,7,0x327f80)
  for(const [x,z] of [...isles.slice(7,14),...isles.slice(-8)])for(let i=0;i<15;i++){
   const a=x+round(14*cos(i)),y=z+round(14*sin(i))
   if(bed[idx(a,y)]<-.31)continue
   b(i%2?0xc15745:0xff9a62,a,.3,y,1,3,1)
   b(0xffc595,a+.7,1,y,1.6,.7,.9)
  }
 })
 const workshops=[[88,221],[sx+17,sz-37],[435,344]].map(([x,z],i)=>build(scene,b=>{
  lodge(b,x,z,5,[0x983b32,0x36788d,0x42506a][i])
  for(let j=0;j<7;j++)b(j%2?cream:red,x-6+j*2,10,z+9,2,1,6,.22)
  for(const s of [-1,1])b(wood,x+6*s,5,z+11,1,10,1)
  for(let j=0;j<4;j++){
   b(i===1?cream:oak,x+j*3-5,5,z+9,2.9,3,3)
   b(dark,x+j*3-5,5,z+9,.47,3.2,3.2)
  }
 }))
 const crew=[-1,1].map(s=>{
  const sailor=new T.Group();hull.add(sailor)
  const limbs=[-1,1].map(k=>{
   const arm=build(sailor,b=>b(s===1?red:cream,0,-.8,0,.62,1.9,.61))
   arm.position.set(-4,6,s*4+k*1.12)
   return arm
  })
  build(sailor,b=>{
  b(0x224055,-4,5,s*4,2,3,2)
  b(0xedac72,-4,7,s*4,1.8,1.8,1.8)
  b(s===1?red:cream,-4,8,s*4,2.4,.7,2.4)
  })
  return {sailor,limbs}
 })
 for(const [i,[x,z]] of trip.ports.slice(3).entries())build(scene,b=>{
  for(let j=0;j<23;j++)b(j%2?oak:wood,x,2.4,z-j*2,13,1,1.93)
  for(const s of [-1,1])for(let j=0;j<7;j++)b(dark,x+6*s,1,z-j*7,1.5,8,1.5)
  for(let j=0;j<=i+2;j++)palm(b,x-38+j*3,3,z-39-j*7,.86)
 })
 function fortification(b,g){
  const w=g.type==='lourd'?16:g.type==='rapide'?10:13
  b(0x756059,0,1,0,w+3,10,w+3)
  b(0xa1866c,0,9,0,w,10,w)
  b(cream,0,14,0,w+2,2,w+2)
  for(const side of [-1,1])for(const j of [-1,0,1]){
   b(cream,side*w/2,16,j*w*.4,2,3,3)
   b(cream,j*w*.4,16,side*w/2,3,3,2)
  }
  b(wood,0,20,-w*.45,.8,13,.8)
  b(red,3,25,-w*.45,6,3,.6)
 }
 const batteries=trip.ports.slice(3).flatMap((_,i)=>{
  const port=i+3,sites=[...garrison(port,trip.ports),...waterfront(port,trip.ports)]
  const roof=[0x417b83,0xd18c2d,0x714648,0x366273,0xb64c2e,0xd46642,0x317568,0xa04835,0x297780,0xe29d37][i]
  return sites.map((g,index)=>{
   const tower=build(scene,b=>g.building?lodge(b,0,0,6,roof):fortification(b,g))
   tower.position.set(g.x,0,g.y)
   const barrel=g.fort&&build(scene,b=>{
    b(wood,0,17,0,6,4,5)
    for(const j of g.type==='rapide'?[-1.4,1.4]:[0]){
     const size=g.type==='lourd'?3.6:g.type==='rapide'?1.5:2.4
     b(dark,4,19,j,14,size,size)
     for(const x of [1,9])b(brass,x,19,j,1,size+.4,size+.4)
    }
   })
   if(barrel)barrel.position.set(g.x,0,g.y)
   return {g,tower,barrel,port,index}
  })
 })
 const batterySignals=Array.from({length:3},()=>{
  const ring=new T.Mesh(new T.RingGeometry(8,10,28),new T.MeshBasicMaterial({transparent:true,opacity:.88,depthWrite:false,depthTest:false}))
  ring.rotation.x=-Math.PI/2;ring.renderOrder=9;scene.add(ring)
  return ring
 })
 const marines=Array.from({length:6},()=>build(scene,b=>{
  b(0x235983,0,1.4,0,2.4,3,2)
  b(cream,0,3.8,0,2,2,2)
  b(0x4bd4c8,0,5,0,3,1,2.6)
  b(wood,1.5,3,0,.5,6,.5)
 }))
 const launchBoat=build(scene,b=>{
  b(wood,0,0,3,8,2,13)
  for(const side of [-1,1])b(oak,side*4,1,3,1,2,14)
 })
 const houses=[]
 for(let i=0;i<5;i++)houses.push(build(scene,b=>lodge(b,70-i%2*20,182+floor(i/2)*21,6,i%2?0x358481:0xc54827)))
 build(scene,b=>{
  for(let i=0;i<3;i++)lodge(b,445+i*19,315,6,i%2?red:0x358481)
  for(const [x,z,sign] of [[111,202,-1],[396,338,1]]){
   for(let j=0;j<26;j++)b([0xbe7546,0xc58244,0xd18d56][j%3],x+j*2*sign,2.55,z,1.92,.85,12)
   for(let k=0;k<6;k++)for(const d of [-1,1]){
    b(dark,x+sign*k*9,.8,z+d*5.7,1.69,7,1.69)
    b(cream,x+sign*k*9,4,z+d*5.7,1.75,.65,1.75)
   }
  }
  for(const [x,z] of [[66,166],[53,177],[62,215],[83,225],[71,234]])palm(b,x,3,z,1.28)
  for(let i=0;i<5;i++){
   b(0x736356,90,1+i*.7,155,18-i*2,1.3,18-i*2)
   b(0xb69b77,96,1+i*.54,161,7-i,1,6-i)
  }
  // Beacon with a stepped lantern room and a striped tower.
  for(let i=0;i<12;i++){
   const r=10-floor(i/3)
   b(i===10?dark:i===11?0xffd12e:i%6<3?cream:red,90,4+i*2,155,r,2,r)
  }
  b(dark,90,24,155,11,.85,11)
  for(let i=0;i<5;i++)b(red,90,28+i,155,10-2*i,1,10-2*i)
 })
 const chests=crates.map(()=>build(scene,b=>{
  b(wood,0,1.7,0,7,5,6)
  b(0xffaf26,0,4.27,0,7,.6,6)
  for(const s of [-1,1]){
   b(0xffda54,s*2.4,2,0,.7,5.6,6.4)
   b(brass,0,2,s*3,7,.65,.5)
  }
  b(cream,0,5,0,1,1,1)
 }))
 const surface=new T.DataTexture(Uint8Array.from(bed,h=>round(255*max(0,min(1,(h+2)/4)))),W,H,T.RedFormat)
 surface.magFilter=surface.minFilter=T.LinearFilter;surface.needsUpdate=true
 const rogue={value:new T.Vector4()},eddySite={value:new T.Vector3()}
 const swell={value:1},clock={value:0},levelY={value:0}
 const grain=new T.DataTexture(Uint8Array.from({length:128*128},()=>rand()*255),128,128,T.RedFormat)
 grain.magFilter=grain.minFilter=T.LinearFilter;grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.needsUpdate=true
 const wake=breakers(T),boatPos={value:new T.Vector2()}
 // Les aiguilles reposent sur des îles existantes, hors des chenaux navigables.
 const passage={value:0},cliffs=new T.Group()
 const basalt=new T.CylinderGeometry(.28,1,1,7,5)
 const rockPoints=basalt.attributes.position
 for(let i=0;i<rockPoints.count;i++){
  const x=rockPoints.getX(i),y=rockPoints.getY(i),z=rockPoints.getZ(i)
  const r=1+.14*sin(y*13+x*6+z)
  rockPoints.setXYZ(i,x*r+.19*y,y+.07*sin(8*x+7*z),z*r)
 }
 basalt.computeVertexNormals()
 const needles=[]
 for(const [x,z,r,d] of isles)for(let k=0;k<12;k++){
  const a=k*2.39,px=x+.42*r*cos(a),pz=z+.37*d*sin(a)-.17*d
  if(bed[idx(px,pz)]<.32||trip.ports.some(([u,v])=>hypot(px-u,pz-v)<43))continue
  needles.push([px,pz,min(14,r*.19,d*.19),a])
 }
 const rocks=new T.InstancedMesh(basalt,new T.MeshLambertMaterial({flatShading:true}),needles.length)
 needles.forEach(([x,z,r,a],i)=>{
  const h=r*(2.45+1.53*cos(4*a))
  matrix.position.set(x,h*.46,z);matrix.scale.set(r,h,r*.91)
  matrix.rotation.set(.096*cos(a),a,.094*sin(a));matrix.updateMatrix()
  rocks.setMatrixAt(i,matrix.matrix);rocks.setColorAt(i,color.setHex(i%3?0x384554:0x5d6266))
 })
 rocks.castShadow=rocks.receiveShadow=true
 cliffs.add(rocks);scene.add(cliffs)
 const haze=new T.Fog(0x586675,570,738)
 const moonlit=new T.Color(0xbfdbff),cold=new T.Color(0x829caf)
 const sky=`
 uniform float passage;
 uniform sampler2D ripple;
 uniform float seconds;
 float clouds(vec2 pos){
  vec2 q=pos*.000065+vec2(-.00056,.00021)*seconds;
  return smoothstep(.44,.84,.54*texture2D(ripple,q).r+.29*texture2D(ripple,q*2.7).r+.17*texture2D(ripple,q*6.6).r);
 }`
 const mist=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{passage,rain5:{value:0},seconds:clock,ripple:{value:grain},center:boatPos},
  vertexShader:`varying vec2 world;
   void main(){vec4 v=modelMatrix*vec4(position,1.);world=v.xz;gl_Position=projectionMatrix*viewMatrix*v;}`,
  fragmentShader:sky+`
   varying vec2 world;
   uniform float rain5;
   uniform vec2 center;
   void main(){
    float f=clouds(world)*smoothstep(18.,105.,distance(world,center));
    float rays=sin(dot(world,vec2(.31,.17))+.2*seconds)*.035;
    float fog=0.;
    if(rain5>.01){
     for(int i=0;i<6;i++){
      float z=float(i);
      vec2 at=world+vec2(z*8.-seconds*2.,z*14.);
      fog+=clouds(at*5.)*(1.-fog)*.27;
     }
    }
    if(passage>.5){
     vec2 q=world-center;
     float veil=smoothstep(22.,110.,length(q*vec2(.82,1.08)));
     float wisps=clouds(world*vec2(4.,12.)+vec2(-10.*seconds,4.*seconds));
     float streak=clouds(world*vec2(8.,23.)+vec2(16.*seconds,0.));
     float farBank=smoothstep(22.,122.,-q.y);
     gl_FragColor=vec4(mix(vec3(.22,.31,.39),vec3(.58,.65,.69),wisps),veil*(.065+.36*wisps+.16*streak+.25*farBank+.12*fog));
     return;
    }
    gl_FragColor=vec4(mix(vec3(.88,.97,1.),vec3(.29,.38,.49),rain5),min(.83,f*(.57+rays)+fog*rain5*smoothstep(12.,80.,distance(world,center))));
   }`
 }))
 mist.renderOrder=5;scene.add(mist)
 const seaMat=new T.MeshLambertMaterial({transparent:true,depthWrite:false})
 seaMat.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{passage,rogue,eddySite,skyLight:lights.phase,foamMap:{value:wake.map},center:boatPos,ripple:{value:grain},groundMap:{value:surface},swellGain:swell,seconds:clock,seaHeight:levelY})
  const shared=sky+`uniform vec3 skyLight; uniform sampler2D groundMap,foamMap;uniform vec2 center;
   uniform float swellGain,seaHeight;
   uniform vec4 rogue;
   uniform vec3 eddySite;
   float crest7(vec2 at){
    float f=dot(at-rogue.xy,rogue.zw);
    return dot(rogue.zw,rogue.zw)*exp(-f*f/110.);
   }
   varying vec2 uvSea;
   float sound(vec2 q){return seaHeight-(texture2D(groundMap,q/vec2(${W}.,${H}.)).r*4.-2.);}
   float phase(vec2 q,float d){float shoal=clamp(1.-d,0.,1.);return dot(q,vec2(.085,.04))+sin(q.y*.09)*.56-seconds*1.52-shoal*(1.46+.47*shoal);}`
  shader.vertexShader=shared+LabSwell.waveGLSL+'\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   vec3 transformed=position;
   uvSea=(modelMatrix*vec4(position,1.)).xz;
   float dep=sound(uvSea);
   vec2 incoming=vec2(${cos(fetchBearing)},${sin(fetchBearing)});
   vec3 detail=labWave(uvSea*.11,seconds,3.8+.7*swellGain,incoming,0.);
   float ridge=pow(max(0.,cos(phase(uvSea,dep))),10.)*exp(-.17*max(0.,1.-dep));
   transformed.y+=9.*crest7(uvSea)+seaHeight*6.5+smoothstep(.0,.48,dep)*(swellGain*2.65*ridge+detail.x);
  `)
  shader.fragmentShader=shared+'\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   vec2 q=uvSea;
   float d=sound(q);
   float s=seconds;
   float bands=texture2D(ripple,q*.00072+vec2(-s*.003,s*.0009)).r;
   float fine=texture2D(ripple,q*.003+vec2(s*.005,-s*.005)).r;
   float wind=sin(q.x*.64+sin(q.y*.85+s)+s+bands*6.)+sin(q.y*1.33+sin(q.x*.66-s)+fine*4.);
   // Snell refraction through moving capillary waves onto the depth field.
   vec3 N=normalize(vec3(.11*wind,1.,.19*(fine-.5)+.095*cos(q.y*.53+s)));
   vec3 ray=refract(vec3(0.,-.703,-.711),N,.7519);
   vec2 floorUV=q+ray.xz*(6.5*max(0.,d)/max(.4,-ray.y));
   float seabed=sound(floorUV);
   float coral=texture2D(ripple,floorUV*.002).r;
   float ch=cos(phase(q,d)+wind*.048);
   float peak=pow(max(0.,ch),10.)*exp(-.17*max(0.,1.-d));
   float lace=abs(sin(q.x*.47+q.y*.38+wind*.55+s*.6)+sin(q.y*.76+wind*.63-s*.82));
   float glint=smoothstep(1.61,1.98,wind)*smoothstep(.42,.91,bands)*(.54+.46*peak);
   float foam=1.-smoothstep(.012,.076,abs(d-.065+.018*wind+.095*(fine-.5)));
   foam+=smoothstep(.8,1.,peak)*smoothstep(.39,.91,fine+.17*wind)*smoothstep(.05,.73,bands);
   vec3 shelf=mix(vec3(.41,.84,.59),vec3(.008,.53,.49),smoothstep(.01,.45,d));
   vec3 waterColor=mix(shelf,vec3(.002,.104,.206),smoothstep(.38,1.5,d+.041*wind+.34*(bands-.5)));
   waterColor+=vec3(.009,.067,.067)*(peak+.06*wind+.22*(fine-.5));
   waterColor+=vec3(.15,.24,.21)*(1.-smoothstep(.0,.14,lace))*(1.-smoothstep(.26,1.16,d));
   float reef=(1.-smoothstep(.26,.97,seabed))*smoothstep(.07,.26,seabed);
   vec2 rippleUV=floorUV*.53+N.xz*2.;
   float rays=abs(sin(rippleUV.x+s*.4)+cos(rippleUV.y-s*.56)+.4*sin(dot(rippleUV,vec2(1.7,-.8))));
   waterColor=mix(waterColor,vec3(.014,.128,.09),reef*.77*smoothstep(.43,.75,coral));
   waterColor+=reef*vec3(.12,.22,.155)*(1.-smoothstep(.01,.17,rays));
   float gale=clamp((swellGain-1.)*.794,0.,1.);
   waterColor*=1.-gale*.46;
   foam+=gale*smoothstep(.36,.95,peak)*smoothstep(.21,.7,fine);
   float shoal=1.-smoothstep(.06,.68,d);
   float rim=abs(d-.14-.05*sin(.58*s+q.y*.15)-.035*wind);
   foam+=shoal*(1.-smoothstep(.0,.038,rim))*smoothstep(.22,.74,fine);
   waterColor+=shoal*vec3(.11,.18,.1)*smoothstep(1.25,1.88,lace);
   vec2 wakeUV=(q-center+vec2(wind,cos(lace+s))*.76)/128.+.5;
   float wake=texture2D(foamMap,clamp(wakeUV,.005,.995)).r;
   wake*=1.-smoothstep(.42,.49,max(abs(wakeUV.x-.5),abs(wakeUV.y-.5)));
   float eddy=sin(length(q-center)*2.8-seconds*4.+wind*4.);
   foam+=wake*(.36+fine+.31*wind+.22*eddy);
   float caustic=abs(sin(floorUV.x*.33+fine*4.+s*.44)+cos(floorUV.y*.39+bands*6.-s*.58));
   waterColor+=vec3(.11,.29,.26)*reef*(1.-smoothstep(.01,.13,caustic));
   foam+=crest7(q)*(.6+fine);
   vec2 radial=q-eddySite.xy;
   float radius=length(radial);
   if(radius<62.&&eddySite.z>0.){
    float swirl=sin(atan(radial.y,radial.x)*4.+radius*.48+s*3.+wind*.3);
    float pull=eddySite.z*(1.-smoothstep(8.,62.,radius));
    waterColor*=1.-pull*.83;
    foam+=smoothstep(.65,1.,swirl)*pull;
   }
   glint+=wake*.08*max(0.,eddy);
   waterColor*=1.-.44*clouds(q+vec2(16.,-15.));
   glint+=smoothstep(1.87,2.,wind)*.87;
   float path=exp(-abs(q.x-center.x-skyLight.z*28.+wind*8.)*.031);
   float star=step(.974,texture2D(ripple,(q+N.xz)*.00085).r);
   waterColor+=vec3(1.,.46,.11)*skyLight.y*path*(.22+glint+peak*.59);
   waterColor+=(1.-skyLight.x)*vec3(.48,.65,1.)*(star*2.5+.25*peak*path);
   if(passage>.5){
    vec2 local=q-center;
    float facet=texture2D(ripple,q*vec2(.0016,.0062)+vec2(.001*s,-.006*s)).r;
    float cut=facet*.56+.24*fine+.2*bands;
    float moon=exp(-abs(local.x+local.y*.31-22.+8.*wind+26.*(bands-.5))*.044);
    float glimmer=smoothstep(.53,.86,cut+.13*peak+.04*wind);
    float glow=exp(-length(local*vec2(1.,.51))*.082);
    waterColor=mix(vec3(.006,.011,.021),vec3(.037,.081,.12),cut+.18*peak);
    waterColor+=vec3(.028,.136,.14)*(1.-smoothstep(.0,.56,d));
    waterColor+=vec3(4.4,2.52,.98)*moon*(.053+1.24*glimmer+.45*glint);
    waterColor+=vec3(.22,.46,.66)*glimmer*(.4+peak)+vec3(1.,.24,.032)*glow*glimmer;
    glint*=.34;
    foam*=.73;
   }
   diffuseColor.a=mix(1.,.48,(1.-smoothstep(.09,.84,d))*(1.-clamp(foam,0.,1.)));
   diffuseColor.rgb=mix(waterColor,vec3(.87,1.,1.),clamp(foam+glint,0.,1.));
  `)
 }
 const grid=new T.PlaneGeometry(1,1,small?106:190,small?116:154).rotateX(-Math.PI/2)
 const sea=new T.Mesh(grid,seaMat)
 sea.receiveShadow=true;scene.add(sea)
 const smoke=new T.InstancedMesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.76,depthWrite:false}),224)
 smoke.renderOrder=5;smoke.frustumCulled=false;scene.add(smoke)
 const sparks=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xffe399}),32)
 sparks.frustumCulled=false;scene.add(sparks)
 const spray=new T.InstancedMesh(cube,new T.MeshBasicMaterial({color:0xd9ffff}),720)
 spray.frustumCulled=false;scene.add(spray)
 const marker=new T.Mesh(new T.RingGeometry(3.2,3.8,24),new T.MeshBasicMaterial({color:0xfff6b6}))
 marker.rotation.x=-Math.PI/2;scene.add(marker)
 const arrow=build(scene,b=>{
  for(let i=0;i<5;i++)b(0xffcd39,i,0,0,1.05,1,7-i*1.52)
 })
 let width,span,zoom=1,leadX=0,leadZ=0
 const limited=navigator.deviceMemory<=4||navigator.hardwareConcurrency<=4
 let resolution=limited?.83:1,lastDraw=0,samples=0,frameCost=0
 const angle=.78,pitch=sin(angle)
 function resize(){
  const ratio=innerWidth/innerHeight
  const budget=({eco:540000,balanced:1100000,high:1840000,film:3280000})[settings.quality]||(small?1100000:1760000)
  renderer.shadowMap.enabled=settings.quality!=='eco'
  mist.visible=settings.quality!=='eco'
  if(settings.quality!=='auto')resolution=1
  const factor=min(devicePixelRatio,settings.quality==='film'?3.5:2,Math.sqrt(budget/(innerWidth*innerHeight)))
  renderer.setSize(round(innerWidth*factor*resolution),round(innerHeight*factor*resolution),false)
  width=(lineBattle?max(!campaign&&armada>6?405:305,min(530,250*ratio)):max(145,min(395,166*ratio)))/zoom;span=width/ratio
  Object.assign(camera,{left:-width/2,right:width/2,top:span/2,bottom:-span/2})
  camera.updateProjectionMatrix()
  sea.scale.set(width*1.25+20,1,span*1.25/pitch+40)
  mist.scale.copy(sea.scale)
 }
 function point(e){
  return [p.x+leadX+(e.clientX/innerWidth-.5)*width/camera.zoom,p.y+leadZ+(e.clientY/innerHeight-.5)*span/pitch/camera.zoom-(6-(ashore?walker.position.y:tide()*6.5))/Math.tan(angle)]
 }
 $('view').hidden=$('film').hidden=false
 function change(k){
  zoom=min(1.65,max(.62,zoom*k));resize()
  $('plus').disabled=zoom>=1.65;$('minus').disabled=zoom<=.62
 }
 $('plus').onclick=()=>change(1.28);$('minus').onclick=()=>change(1/1.28)
 canvas.onwheel=e=>{e.preventDefault();change(e.deltaY<0?.91**-1:.91)}
 const updateCoast=coast(T,scene,small)
 const vessels=[...cruising.ships,cruising.guard,...cruising.escorts]
 const targetRing=ocean?new T.Mesh(new T.RingGeometry(14,15.2,32),new T.MeshBasicMaterial({color:0xff9a50,depthTest:false,transparent:true,opacity:.88})):null
 if(targetRing){scene.add(targetRing);targetRing.rotation.x=-Math.PI/2;targetRing.renderOrder=10}
 const vesselMesh=o=>{
  const g=build(scene,b=>{
  const n=o.ally?3:o.kind+1,r=3+n
  if(ocean)for(const side of [-1,1]){
   b(red,-5,5,side*3,1.8,3,1.8);b(cream,-5,7,side*3,2,1.6,2)
  }
  // The escort hull is a child mesh; damage only removes rigging blocks.
  if(!o.ally)for(const side of [-1,1]){
   b(brass,0,3.8,side*r,14,.32,.38)
   for(let j=-5;j<=5;j+=5){
    b(wood,j,4,side*(r-.65),1.6,1.35,1.25)
    b(dark,j,4.6,side*r,1.1,.9,2.6)
   }
   b(0xffc257,-8,5,side*3,.83,1.27,.85)
  }
  for(let i=0;i<n;i++){
   const x=(i-(n-1)/2)*7,h=12+i*2
   b(wood,x,h/2+2,0,.7,h,.7)
   for(let j=-5;j<=5;j++)b(o.record||o.companyGuard?0x47c7ab:o.ally?0x55dace:o.base?j===0?red:0x432437:cream,x+1-j*j*.05,h-2,j,1,7,1)
   b([0x38bfb9,0xff9638,0x735bbb][o.flag],x-1.6,h+2,0,4,1.8,.4)
  }
  if(n===3)b(0x9b4427,-7,5,0,5,4,8)
 })
  const body=new T.Mesh(shells[1],timber)
  body.scale.set(.566,.68,(o.ally?6:o.kind+4)/6.29)
  body.castShadow=body.receiveShadow=true
  g.add(body)
  return g
 }
 // One shared batch for impact marks on moving hulls and one for the fleet HUD.
 function batch(size,hud){
  const mesh=new T.InstancedMesh(cube,new T.MeshBasicMaterial({depthTest:!hud,depthWrite:!hud,transparent:hud}),size)
  mesh.frustumCulled=false
  if(hud)mesh.renderOrder=11
  scene.add(mesh)
  return mesh
 }
 const impacts=batch(vessels.length*12,false),bars=batch(vessels.length*2,true)
 function block(mesh,c,x,y,z,w,h,d,parent){
  matrix.position.set(x,y,z);matrix.rotation.set(0,0,0)
  matrix.scale.set(w,h,d);matrix.updateMatrix()
  if(parent)matrix.matrix.premultiply(parent.matrix)
  mesh.setMatrixAt(mesh.count,matrix.matrix);mesh.setColorAt(mesh.count++,color.set(c))
 }
 function hullStatus(g,o,damage){
  if(o.scars){
   g.updateMatrix()
   for(const zone of ['port','starboard','bow','stern']){
    const flank=zone==='port'||zone==='starboard'
    for(let j=0;j<(o.scars[zone]||0);j++){
     const x=flank?(j-1)*4:zone==='bow'?10:-9
     const z=flank?(zone==='port'?-1:1)*(o.ally?6:o.kind+4):j-1
     block(impacts,j===0?0x301b22:0x663124,x,2.7+j*.24,z,flank?2.6:1.6,2,flank?1:1.4,g)
    }
   }
  }
  if(!filming&&lineBattle&&damage>0&&damage<1){
   const {x,y,z}=g.position,life=16*(1-damage)
   block(bars,0x23182b,x,y+26,z,17,2.4,.6)
   block(bars,o.ally?0x54f6ea:0xff5361,x-8+life/2,y+26,z+.1,life,1.4,.6)
  }
 }
 const splinters=fragmentPool(small?48:120)
 const debris=batch(small?48:120,false)
 let prevWear=0
 const traffic=vessels.map(vesselMesh)
 let combatMeshes=[],shown=null
 const lights=navigationLights(T,scene,hull,traffic,sun,ambient,small)
 const cargoStacks=trip.ports.map(([x,z])=>build(scene,b=>{
  for(let i=0;i<16;i++){
   const h=floor(i/8),u=x+(i%4-1.5)*3,v=z-19+floor(i%8/4)*3
   b(i%3?oak:wood,u,4+h*3,v,2.9,2.9,2.9)
   b(brass,u,4+h*3,v,.49,3,3)
  }
 }))
 const portWorks=trip.ports.map(([x,z])=>build(scene,b=>{
  b(wood,x+10,5,z-18,6,9,6)
  b(red,x+10,10,z-18,7,1.6,7)
  b(dark,x+10,14,z-18,1,9,1)
  b(brass,x+6,17,z-18,11,.85,.85)
  b(dark,x+1,14,z-18,.24,6,.24)
  b(oak,x+1,11,z-18,2.5,2.5,2.5)
 }))
 const scars=build(hull,b=>{
  for(let i=0;i<16;i++){
   const x=(i*7%17)-8
   b(0x26171e,x,2.4+sin(i),i%2?6.05:-6.05,1.8,1.55,.4)
  }
 })
 const wrecks=Array.from({length:6},()=>build(scene,b=>{
  for(let j=-4;j<=4;j++){
   b(j%2?dark:wood,j*2.7,.3+sin(j*3),sin(j)*2,2.2,2.8,7+2*cos(j))
   b(oak,j*2.7,1.7,cos(j)*5,1.8,.7,5,0,j*.57)
  }
  b(dark,-3,3,0,.7,16,.7,.62,0,.94)
  b(red,-7,7,2,4,1.9,.51)
 }))
 const extensions=[]
 function docks(){
  while(extensions.length<trip.log.docks.length){
   const {x,y:z,kind}=trip.log.docks[extensions.length]
   extensions.push(build(scene,b=>{
    if(kind===0){
     for(let i=-6;i<=9;i++)b(i%2?wood:oak,0,3,i,10,1,1)
     for(const side of [-1,1])for(const q of [-5,1,8]){
      b(dark,side*4,0,q,1.4,10,1.4)
      b(cream,side*4,5,q,1.5,.65,1.5)
     }
     b(brass,3,6,8,1,1,1)
     b(wood,-2,5,-4,3,3,3)
     return
    }
    if(kind===1)return lodge(b,x,z,5,0x337b79)
    for(let i=-6;i<=6;i++)b(i%2?wood:oak,x,3,z+i,10,1,1)
    for(const s of [-1,1])for(const q of [-1,1])b(dark,x+4*s,0,z+q*5,1.5,9,1.5)
    if(kind===3){
     b(0x736465,x,6,z,11,7,12)
     for(const side of [-1,1]){
      b(cream,x+side*4,11,z,3,4,10)
      b(dark,x+side*2,11,z+4,2,2,9)
     }
    }
    if(kind===2){
     for(let i=0;i<6;i++)b(i%2?red:cream,x,5+3*i,z,8-i*.8,3,8-i*.8)
     b(brass,x,22,z,5,3,5);b(dark,x,24,z,7,1,7)
    }
   }))
  }
  extensions.forEach((mesh,i)=>{
   const d=trip.log.docks[i]
   if(!d.kind){
    mesh.position.set(d.x,0,d.y)
    mesh.rotation.y=-d.heading*Math.PI/4
   }
   mesh.scale.y=1-.26*d.loss
   mesh.position.y=-.42*d.loss
  })
 }
 const walker=ocean&&build(scene,b=>{
  b(dark,0,1.3,0,2,2.6,2);b(red,0,3.3,0,2.8,2.8,3)
  b(cream,0,5.4,0,2.4,2,2.4);b(brass,0,6.6,0,4,.8,4)
  b(dark,0,7.2,0,2.6,1,2.6)
 })
 const seaY=seaSurface
 const chain=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:0xffdd94}))
 const nodes=new T.BufferAttribute(new Float32Array(17*3),3)
 chain.geometry.setAttribute('position',nodes)
 chain.frustumCulled=false;scene.add(chain)
 function draw(dir){
  const end=fleet.battle.link
  chain.visible=!!end
  if(end){
   const strain=fleet.battle.tension
   chain.material.color.setHex(strain>.7?0xff532a:0xffdd94)
   for(let i=0;i<=16;i++){
    const u=i/16,x=p.x+(end.x-p.x)*u,y=p.y+(end.y-p.y)*u
    nodes.setXYZ(i,x,seaY(x,y)+5-3*(1-strain)*sin(u*Math.PI),y)
   }
   nodes.needsUpdate=true
  }
  const now=performance.now(),dt=now-lastDraw;lastDraw=now
  if(settings.quality==='auto'&&!restingAtSea()&&dt>0&&dt<250){samples++;frameCost+=dt}
  if(samples>=48&&settings.quality==='auto'){
   const avg=frameCost/samples
   const next=max(.62,min(1,resolution+(avg>(limited?40:26)?-.1:avg<(limited?32:19)?.04:0)))
   if(next!==resolution){resolution=next;resize()}
   samples=frameCost=0
  }
  docks()
  portWorks.forEach((g,i)=>g.visible=trip.log.yards[i])
  cargoStacks.forEach((g,i)=>g.count=2*trip.log.goods[i])
  const appearance=trip.log.timber*4+trip.log.fabric
  if(appearance!==finish){
   finish=appearance
   const c=[0xffffff,0x765969,0xffddb1][trip.log.timber]
   mainHull.material.color.set(c)
   const rgb=new T.Color(c).toArray()
   planks.instanceColor.array.set(shellColors.map((a,i)=>a*rgb[i%3]))
   planks.instanceColor.needsUpdate=true
   for(const m of masts)m.canvasSail.material.color.set([0xffffff,0xf6a849,0x66ccdf,0xd66a95][trip.log.fabric])
  }
  refits.forEach((v,i)=>{if(v)v.visible=i===trip.log.plan})
  wrecks.forEach((v,i)=>{
   const q=trip.log.wrecks[i]
   v.visible=!!q
   if(!q)return
   const age=t-q.born
   v.position.set(q.x,seaY(q.x,q.y)+max(0,3-age)-max(0,age-84),q.y)
   v.rotation.set(.28+.15*sin(t*2),-q.a,.19*cos(t),'YXZ')
  })
  const aftGuns=trip.log.mount===2
  armorBands.visible=!!trip.log.armor
  endGuns.visible=!!trip.log.mount
  endGuns.rotation.y=aftGuns?Math.PI:0
  endGuns.position.y=aftGuns?2:0
  const recoil=max(0,1-5*(t-(p.fired??-1)))
  endGuns.position.x=(aftGuns?1:-1)*recoil
  gunDeck.forEach((gun,i)=>{
   gun.visible=!trip.log.mount&&!!(trip.log.guns&1<<i)
   gun.scale.z=1-.12*recoil
  })
  deckMarines.visible=trip.log.deck===2
  const wear=fleet.battle.wear
  if(wear>prevWear){
   for(let j=0;j<(small?9:22);j++){
    const a=rand()*Math.PI*2,v=4+rand()*12
    splinters.emit(p.x+cos(a)*5,seaY(p.x,p.y)+5,p.y+sin(a)*5,cos(a)*v,7+rand()*13,sin(a)*v,2+rand()*2,a)
   }
  }
  prevWear=wear
  debris.count=0
  splinters.step(min(.08,dt/1000),22,seaY,q=>{
   matrix.position.set(q.x,q.y,q.z)
   matrix.rotation.set(q.spin+q.age*3,q.spin*q.age,q.age*2)
   matrix.scale.set(2.4,.51,.69).multiplyScalar(min(1,q.life*2));matrix.updateMatrix()
   debris.setMatrixAt(debris.count,matrix.matrix)
   debris.setColorAt(debris.count++,color.set(q.spin>4?oak:wood))
  })
  if(debris.count)debris.instanceMatrix.needsUpdate=debris.instanceColor.needsUpdate=true
  scars.count=floor(16*wear)
  if(damageStage!==scars.count){
   damageStage=scars.count
   // Move every coincident vertex together so a hit never opens a seam.
   for(let j=0;j<fair.length;j+=3){
    const x=fair[j],y=fair[j+1],z=fair[j+2]
    const zone=x>8?'bow':x< -8?'stern':z<0?'port':'starboard'
    const dent=min(.36,(p.scars?.[zone]||0)*.09)*max(0,min(1,(y+1)/3))
    ribs.array[j+2]=z*(1-dent)
   }
   ribs.needsUpdate=true
   shells[0].computeVertexNormals()
   planks.instanceMatrix.array.set(plankPose)
   for(let j=0;j<planks.count;j++){
    const k=j*16,x=plankPose[k+12],y=plankPose[k+13]
    // Break the raised rail first, then open gaps above the waterline.
    const zone=x>8?'bow':x< -8?'stern':plankPose[k+14]<0?'port':'starboard'
    const local=(p.scars?.[zone]||0)*9
    if(y>=2&&Math.abs(x)<15&&((j*37+11)%53)<damageStage*(y>=4?1.7:.6)+local){
     planks.instanceMatrix.array[k+5]=.24
     planks.instanceMatrix.array[k+10]*=.58
    }
   }
   planks.instanceMatrix.needsUpdate=true
  }
  if(shown!==fleet){
   for(const mesh of combatMeshes){scene.remove(mesh);mesh.dispose()}
   combatMeshes=lineBattle?fleet.ships.map(vesselMesh):[]
   for(const mesh of traffic)mesh.visible=!lineBattle
   shown=fleet
  }
  launchBoat.visible=!!fleet.party
  marines.forEach((m,i)=>{
   m.visible=!!fleet.party
   if(!m.visible)return
   const [u,v,walk]=troopPosition(fleet.party,i)
   m.position.set(u,walk?3+Math.abs(sin(t*10+i)):2,v)
   if(!i)launchBoat.position.set(u+2,1,v+38*walk)
  })
  if(targetRing){
   const q=lineBattle?fleet.battle.target:fleet.mail?.mark
   targetRing.visible=!!q
   targetRing.material.color.set(lineBattle?0xff9a50:0xffdf68)
   if(targetRing.visible)targetRing.position.set(q.x,q.fort||q.building?16:seaY(q.x,q.y)+1,q.y)
  }
  const activeTraffic=lineBattle?combatMeshes:traffic
  impacts.count=bars.count=0
  activeTraffic.forEach((g,i)=>{
   const o=lineBattle?fleet.ships[i]:vessels[i]
   const sinking=lineBattle&&o.sankAt!=null?min(1,(t-o.sankAt)/5):0
   g.visible=(!o.hidden||sinking>0&&sinking<1)&&(!o.base||lineBattle||trip.log.raids&&!(o.away>t))
   if(Math.abs(o.x-p.x)>width*.71+32||Math.abs(o.y-p.y)>span/pitch*.71+50)g.visible=false
   if(!g.visible)return
   if(lineBattle&&o.hp<(g.userData.prevHp??o.maxHp)&&(!g.userData.debrisTime||t-g.userData.debrisTime>.42)){
    g.userData.debrisTime=t
    splinters.burst(o.x,seaY(o.x,o.y)+5,o.y,small?5:13,15,12,3,rand)
   }
   g.userData.prevHp=o.hp
   const damage=o.maxHp?1-max(0,o.hp)/o.maxHp:o===fleet.battle.target?fleet.battle.damage:0
   if(o.ally)g.scale.setScalar(.76+.12*o.kind)
   const start=(ocean?4:0)+(o.ally?0:16)
   const count=1+o.kind
   g.count=o.ally?start+13*count:g.instanceMatrix.count
   // Transform the thirteen instances belonging to each mast together.
   // Rigging damage never hides a gun or removes part of the hull.
   const step=floor(t*(small?8:16))
   if(g.userData.step!==step){
    const a=g.instanceMatrix.array,rest=g.userData.rest??=a.slice()
    for(let j=0;j<count;j++){
     const hit=o.lost?.[j]
     const loss=lineBattle?(hit==null?0:min(1,(t-hit)/1.2)):
      o===fleet.battle.target&&j<Math.round(fleet.battle.rigDamage*count)?1:0
     for(let id=0;id<13;id++){
      const k=(start+j*13+id)*16
      const edge=rest[k+14]/5
      a[k+5]=rest[k+5]*(loss===1?(id?0:.18):1-.74*loss*loss)
      a[k+0]=id&&loss===1?0:rest[k]
      a[k+10]=id&&loss===1?0:rest[k+10]
      a[k+12]=rest[k+12]+(id&&id<12?(1-edge*edge)*(.58+sin(t*3+i+edge)*.33):0)
      a[k+13]=3+(rest[k+13]-3)*(1-.82*loss*loss)
      a[k+14]=rest[k+14]+(loss<1?loss*loss*(rest[k+13]-3):0)
     }
    }
    g.instanceMatrix.needsUpdate=true;g.userData.step=step
   }
   const list=o===fleet.battle.target?fleet.battle.ingress:0
   g.position.set(o.x,seaY(o.x,o.y)-damage*1.6-list*4,o.y);g.rotation.set(.08*sin(t*2+i)+damage*.56+list*.65,-o.a,.06*cos(t+i),'YXZ')
   if(sinking){
    g.position.y-=22*sinking*sinking
    g.rotation.x+=sinking*.95;g.rotation.z+=sinking*.67
   }else hullStatus(g,o,damage)
  })
  for(const mesh of [impacts,bars]){
   mesh.visible=mesh.count>0
   if(mesh.visible)mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
  }
  const storm=trip.storm()
  lights.update(storm)
  const darkPass=settings.hour==='brume'
  passage.value=darkPass?1:0
  cliffs.visible=darkPass
  scene.fog=darkPass?haze:null
  if(darkPass){
   ambient.color.copy(cold);ambient.intensity=.78
   sun.color.copy(moonlit);sun.intensity=1.07-storm*.35
   sun.position.set(p.x+62,65,p.y-172)
  }
  mist.material.uniforms.rain5.value=ocean?storm:0
  swell.value=(ocean?1.38:1)+1.26*storm;clock.value=t;levelY.value=tide()
  const x=p.x,z=p.y,base=seaY(x,z)
  const blend=1-Math.exp(-min(dt,90)*.003),lead=filming?min(p.v*.69,width*.18):0
  const focus=campaign?min(fleet.party?.78:.42,width*.19/max(1,Math.abs(fleet.objective.x-x)),span*.22/max(1,Math.abs(fleet.objective.y-z))):0
  leadX+=((campaign?focus*(fleet.objective.x-x):lead*cos(p.a))-leadX)*blend
  leadZ+=((campaign?focus*(fleet.objective.y-z):lead*sin(p.a))-leadZ)*blend
  camera.zoom+=((fleet.party?min(1.95,span/125+1):ashore?1.7:filming?.84:1)-camera.zoom)*blend
  camera.updateProjectionMatrix()
  camera.position.set(x+leadX,6+pitch*600,z+leadZ+cos(angle)*600)
  camera.lookAt(x+leadX,6,z+leadZ)
  const risk=seaRisk,shift=(risk.age-6)*38
  if(risk.age<13)rogue.value.set(risk.x+shift*risk.dx,risk.y+shift*risk.dy,risk.dx,risk.dy)
  else rogue.value.set(0,0,0,0)
  eddySite.value.set(risk.wx,risk.wy,risk.whirl)
  boatPos.value.set(x,z);wake.update()
  mist.position.set(x+leadX,34,z+leadZ+28/Math.tan(angle))
  sun.target.position.set(x,0,z)
  sea.position.set(x+leadX,0,z+leadZ)
  const spec=rigs[rig],dx=cos(p.a),dz=sin(p.a)
  const l=12*spec.length,r=5.5*spec.width
  const bow=seaY(x+l*dx,z+l*dz),aft=seaY(x-l*dx,z-l*dz)
  const port=seaY(x+r*dz,z-r*dx),starboard=seaY(x-r*dz,z+r*dx)
  hull.position.set(x,(bow+aft+port+starboard+base)*.2+.63-fleet.battle.flood*3-p.load*.085,z)
  hull.scale.set(spec.length,spec.width,spec.width)
  hull.rotation.set(Math.atan2(port-starboard,2*r)+(p.heel||0),-p.a,Math.atan2(bow-aft,2*l),'YXZ')
  if(walker)walker.visible=!!ashore
  if(ashore){
   hull.position.set(ashore.x,seaY(ashore.x,ashore.y)+.63,ashore.y)
   hull.rotation.set(0,-ashore.a,0)
   const h=bed[idx(x,z)],rise=x>1200&&Math.abs(x-1240)>36?min(1,max(0,(h-.24)*4)):0
   walker.position.set(x,riverBed(x,z,h*6.5+rise*(10+4*cos(x*.17)+3*sin(z*.13))),z)
   walker.rotation.y=-p.a
  }
  ram.visible=trip.log.bowKit===1;winch.visible=trip.log.bowKit===2
  cabin.visible=rig==='galleon'
  masts.forEach(({joint,stump,mast,sail,cloth,points,rest,lines,h,r,rows},i)=>{
   stump.visible=i===1||rig==='galleon'||i===2&&rig==='brig'
   const broken=lineBattle&&p.lost?.[i]!=null
   const fall=broken?min(1,(t-p.lost[i])/1.45):0
   joint.visible=stump.visible&&fall<1
   if(!joint.visible)return
   const loss=max(0,fleet.battle.wear-(i===1?.7:.45))
   joint.rotation.x=(i===0?-1:1)*(broken?1.86*fall*fall:min(.38,loss))
   joint.scale.y=[1,1.2,.77][trip.log.canvasRig]*(1-loss*.3)
   joint.position.y=stump.position.y+5.5-8*fall**4
   const m=masts[i],tear=floor(fleet.battle.wear*9+fleet.battle.flames*3)
   if(tear!==m.tear){
    m.tear=tear
    const index=cloth.index.array
    index.set(m.intact)
    for(let k=0;k<index.length;k+=3){
     const u=index[k]%17,v=floor(index[k]/17)
     if(tear>0&&((u-5-i)**2+(v-7)**2<tear||((u-14)**2+(v-3-i)**2)*.7<tear-1))
      index[k+1]=index[k+2]=index[k]
    }
    cloth.index.needsUpdate=true
   }
   const tension=min(1,efficiency*.82)
   sail.scale.x=.54+tension*.58+.085*sin(t*4+i)*(1.3-tension)
   sail.scale.y=(p.disabled>t?.22:full?1:.46)*(1-.19*fleet.battle.wear)
   sail.rotation.z=.035*sin(t*4.5+i)*(1.4-tension)
   sail.rotation.y=-trim
   // Leave the head attached to the yard, let the clews flutter under load.
   for(let j=0;j<points.count;j++){
    const f=-rest[3*j+1]/rows,k=rest[3*j+2]/r
    points.setX(j,rest[3*j]+f*(.36+storm+.54*(1-tension))*sin(t*5.2+k*3+f*4+i))
   }
   points.needsUpdate=true
   if(settings.quality!=='eco'||floor(t*30)%3===0)cloth.computeVertexNormals()
   for(let j=0;j<4;j++){
    const s=j%2?1:-1,z=s*(j<2?r:r-1.6)
    lines.setXYZ(j*2,-sin(trim)*z,h-5-(j<2?0:rows*sail.scale.y),cos(trim)*z)
    lines.setXYZ(j*2+1,j<2?-5:4,4,s*4.8)
   }
   lines.needsUpdate=true
  })
  flag.visible=masts[1].joint.visible&&!(lineBattle&&p.lost?.[1]!=null)
  flag.position.y=22.5*(masts[1].joint.scale.y-1)
  flag.rotation.y=p.a-wind+Math.PI+.14*sin(t*5)
  crew.forEach(({sailor,limbs},i)=>{
   sailor.visible=!!(trip.log.crew&1<<i)
   const repair=t-(p.mended??-5)<2.5,fire=t-(p.fired??-5)<1.6
   const aim=repair?9:fire?(trip.log.mount===1?14:trip.log.mount===2?-5:2):sin(t+i)*2.3
   sailor.position.x+=(aim-sailor.position.x)*min(1,dt*.008)
   sailor.scale.y=repair?.76+.14*sin(t*9):fire?.88:1
   limbs.forEach((arm,j)=>arm.rotation.z=.42+.81*sin(4*t+i+j*Math.PI))
  })
  workshops.forEach((g,i)=>g.visible=!!(trip.log.built&1<<i))
  houses.forEach((g,i)=>g.visible=i<level)
  chests.forEach((g,i)=>{
   const q=crates[i];g.position.set(q.x,seaY(q.x,q.y),q.y)
   g.rotation.set(.12*sin(t*3+i),i+.19*sin(t*.71),.14*cos(t*2+i))
  })
  sparks.count=smoke.count=0
  if(lineBattle)for(const o of [p,...fleet.ships]){
   if(o.hidden||!(o.burning>t))continue
   for(let j=0;j<(small?5:9)&&smoke.count<84;j++){
    const u=(j*.23+t*.7)%1
    matrix.position.set(o.x+cos(wind)*9*u+sin(j*3),seaY(o.x,o.y)+4+u*14,o.y+sin(wind)*9*u+cos(j*3))
    matrix.rotation.set(t+j,j,t*.5);matrix.scale.setScalar(1.7+u*2)
    matrix.updateMatrix();smoke.setMatrixAt(smoke.count,matrix.matrix)
    smoke.setColorAt(smoke.count++,color.set(u<.36?j%2?0xffdd66:0xff6929:0x493d38))
   }
  }
  for(const q of fleet.battle.fx){
   if(sparks.count>=32)break
   const age=t-q.start
   if(age<0)continue
   if(q.spray&&t-q.spray.at<.38){
    const {x,y,at}=q.spray,v=(t-at)/.38
    for(let j=0;j<10&&smoke.count<224;j++){
     matrix.position.set(x+cos(j*2.4)*v*8,seaY(x,y)+1+v*(1-v)*(22+j*1.8),y+sin(j*2.4)*v*8)
     matrix.scale.setScalar(2.4*(1-v));matrix.rotation.set(j,v,j*2);matrix.updateMatrix()
     smoke.setMatrixAt(smoke.count,matrix.matrix);smoke.setColorAt(smoke.count++,color.set(j%2?0xa4ebfa:0xffffff))
    }
   }
   for(let j=0;j<7&&smoke.count<224;j++){
    const splash=q.hit&&j>1,f=splash?age-(q.duration||.4):age
    const [a,b]=splash?q.to:q.from
    const radius=1+f*(splash?18:10)
    matrix.position.set(a+cos(j*2.4)*radius+cos(wind)*f*10,
     seaY(a,b)+(splash?2+26*f*(1-f*2.6):6+f*10+j*.55),b+sin(j*2.4)*radius+sin(wind)*f*10)
    matrix.rotation.set(j,f,j*1.6);matrix.scale.setScalar((splash?2.8:3.6)*max(.1,1-age/(q.duration+.26)))
    matrix.updateMatrix();smoke.setMatrixAt(smoke.count,matrix.matrix)
    smoke.setColorAt(smoke.count++,color.set(splash?0xffe6ae:0xe9e5d7))
   }
   matrix.position.set(q.x,seaY(q.x,q.y)+q.h,q.y)
   matrix.scale.setScalar(q.hit?3.5:1.8);matrix.rotation.set(t*9,0,t*3);matrix.updateMatrix()
   sparks.setMatrixAt(sparks.count++,matrix.matrix)
  }
  batterySignals.forEach((ring,i)=>{
   const gun=campaign&&fleet.guns[i]
   ring.visible=!!gun&&gun.hp>0
   if(!ring.visible)return
   const live=gun.disabled<=t
   const exposed=live&&hypot(gun.x-p.x,gun.y-p.y)<=gun.reach&&clearShot(gun,p)
   ring.position.set(gun.x,19,gun.y)
   ring.material.color.set(!live?0x4afad8:exposed?0xff5842:0xffeaae)
   ring.scale.setScalar(exposed&&gun.reload-t<2?1+.18*sin(9*t):1)
  })
  for(const {g,tower,barrel,port,index} of batteries){
   const site=campaign?.sortie===port?fleet.sites[index]:null
   const record=trip.log.repairs[port]
   const health=site?max(0,site.hp/site.maxHp):restoration(record,index,t)
   tower.count=max(4,Math.ceil(tower.instanceMatrix.count*(.18+.82*health)))
   tower.scale.y=.35+.65*health
   tower.rotation.z=(1-health)*.15
   if(barrel){
    barrel.visible=health>.25
    barrel.position.y=17*(tower.scale.y-1)
    barrel.rotation.y=-(site||g).a
   }
   const age=record?.damage?.[index]>0?t-record.since:Infinity
   const flame=site?site.burning>t:age<7
   if(!(site?site.smoke>t:age<17)||hypot(g.x-x,g.y-z)>340)continue
   for(let j=0;j<(small?9:15)&&smoke.count<224;j++){
    const fire=flame&&j<5,u=(t*.36+j*.381+index*.17)%1
    const drift=fire?0:u*u*27
    matrix.position.set(g.x+cos(j*7)*4+drift*cos(wind),tower.scale.y*13+u*(fire?10:43),g.y+sin(j*7)*4+drift*sin(wind))
    matrix.rotation.set(t+j,j,t*.6);matrix.scale.setScalar(fire?6-u*3:4+u*6)
    matrix.updateMatrix();smoke.setMatrixAt(smoke.count,matrix.matrix)
    smoke.setColorAt(smoke.count++,color.set(fire?(j%2?0xffdb44:0xff5414):j%2?0x433941:0x736766))
   }
  }
  sparks.instanceMatrix.needsUpdate=true
  smoke.instanceMatrix.needsUpdate=true
  if(smoke.instanceColor)smoke.instanceColor.needsUpdate=true
  let count=0
  for(const o of fleet.ships){
   if(o.hidden||o.base&&!lineBattle&&(!trip.log.raids||o.away>t)||hypot(p.x-o.x,p.y-o.y)>220)continue
   for(let j=0;j<16;j++){
    const reach=10+(j+t*14)%16,side=(j%2?1:-1)*reach*.33
    const u=o.x-reach*cos(o.a)-side*sin(o.a),v=o.y-reach*sin(o.a)+side*cos(o.a)
    matrix.position.set(u,seaY(u,v)+.5,v);matrix.rotation.set(0,-o.a,0);matrix.scale.set(2,.52,1.3-reach*.04)
    matrix.updateMatrix();spray.setMatrixAt(count++,matrix.matrix)
   }
  }
  // Ballistic droplets follow the bow wave and fall back under gravity.
  if(p.v>7){
   const n=settings.quality==='eco'?10:36
   const impact=LabSwell.energy(wave(x+dx*l,z+dz*l)*swell.value,depth(x+dx*l,z+dz*l))
   for(let i=0;i<n;i++){
    const f=(t*1.46+i*.618)%1,along=spec.length*(15-18*f),side=(i%2?1:-1)*(3+f*(7+3*sin(i)))
    const rise=(.11*p.v+storm*3+impact*1.9)*4*f*(1-f)
    matrix.position.set(x+along*dx-side*dz,base+.5+rise,z+along*dz+side*dx)
    matrix.scale.setScalar((1-f)*(.39+.43*storm))
    matrix.updateMatrix();spray.setMatrixAt(count++,matrix.matrix)
   }
  }
  deckTrim.visible=zoom>.74||settings.quality!=='eco'
  spray.count=count;spray.instanceMatrix.needsUpdate=true
  arrow.visible=!filming;marker.visible=!filming&&!!goal
  if(goal)marker.position.set(goal[0],base+3.4,goal[1])
  arrow.position.set(x+cos(dir)*28,base+6,z+sin(dir)*28)
  arrow.rotation.y=-dir
  updateCoast()
  renderer.render(scene,camera)
 }
 // Reuse the WebGL context. Only construct the close-up deck on first boarding.
 let encounter
 function boardingDeck(){
  const stage=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,.1,180)
  stage.background=new T.Color(0x14697a)
  const ripples=build(stage,b=>{
   for(let j=0;j<620;j++){
    const x=rand()*180-90,z=rand()*200-100
    b([0x2198a3,0x337f91,0x1b8e9a,0x13586d,0x83dad0][j%5],x,-3,z,1+rand()*6,.1,.16+rand()*.45)
   }
   for(const side of [-1,1])for(let i=-16;i<17;i++){
    b(0xa6ebe5,i,-2,side*(12+rand()*2),1.9,.26,.7)
   }
  })
  const key=new T.DirectionalLight(0xffdfae,2.4)
  key.position.set(-20,25,15)
  stage.add(key,new T.HemisphereLight(0xc3ebff,0xa55738,1.8))
  const deck=new T.Group();stage.add(deck)
  build(deck,b=>{
   for(let j=-11;j<=11;j++){
    const l=22-max(0,Math.abs(j)-6)*1.25
    b(dark,0,-1,j,2*l,1.6,1)
    b([wood,0xb97844,0xad6d3c][(j+12)%3],0,-.18,j,2*l,.34,.95)
    for(const s of [-1,1]){
     b(wood,s*l,.7,j,1.2,2.3,1)
     b(brass,s*l,1.92,j,1.25,.25,1)
    }
   }
   for(const s of [-1,1]){
    b(dark,0,.8,s*11,32,1.7,.7)
    b(oak,0,1.7,s*11,32,.3,.85)
    for(let i=-12;i<=12;i+=8){
     b(wood,i,.65,s*9,3,1.25,2.5)
     b(0x293340,i,1.65,s*10,1.7,1.55,5)
     b(brass,i,1.65,s*12,1.8,1.65,.3)
    }
    for(let i=0;i<4;i++){
     b(wood,s*(14+i%2*2.7),1,-7+floor(i/2)*2.8,2.6,2.3,2.6)
     b(brass,s*(14+i%2*2.7),1,-7+floor(i/2)*2.8,.4,2.4,2.7)
    }
    b(wood,s*13,7,-9,1.45,14,1.45)
    b(cream,s*13,11,-9,1.7,.8,1.7)
    b(s<0?0x28bfb9:red,s*13+2.6,13,-9,5,2.4,.4)
   }
  })
  const figures=Array.from({length:16},(_,i)=>build(deck,b=>{
   const s=i<8?1:-1
   b(dark,0,.65,0,1.15,1.3,1.4)
   b(s>0?0x10acb4:red,0,2,0,1.5,1.75,1.8)
   b(cream,0,1.58,0,1.56,.35,1.9)
   b(0xffbe83,0,3.55,0,1.45,1.4,1.45)
   b(dark,0,4.32,0,1.92,.59,1.96)
   b(dark,s*1.6,2.45,.95,4.5,.4,.4)
   b(brass,s*2.9,2.45,.95,.5,.5,.5)
  }))
  return {stage,lens,figures,deck,ripples}
 }
 function board({men,foes,position,threat}){
  const {stage,lens,figures,deck,ripples}=encounter??=boardingDeck()
  const clock=performance.now()/1000
  ripples.position.x=sin(clock)*1.3
  deck.rotation.x=.025*sin(clock*2)
  figures.forEach((g,i)=>{
   const ally=i<8,j=i%8,s=ally?1:-1
   g.visible=j<(ally?men:foes)
   g.position.set(s*(-11+position*2.6-(j%2)*3.2+.22*sin(clock*4+i)),.14*Math.abs(sin(clock*4+i)),floor(j/2)*4-6)
   g.rotation.z=!ally&&threat===0?-.2:.04*sin(clock*3+i)
  })
  const ratio=innerWidth/innerHeight,w=max(23,ratio*20)
  lens.left=-w;lens.right=w;lens.top=w/ratio*.75;lens.bottom=-w/ratio*1.25
  lens.position.set(1,36,45);lens.lookAt(0,0,0);lens.updateProjectionMatrix()
  renderer.render(stage,lens)
 }
 return {resize,point,draw,board}
}
