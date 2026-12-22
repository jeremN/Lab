import {railX} from './doctrines.mjs'
import {altitude,heights,dam,trainY} from './relief.mjs'
import {W,H,maps,random,defs,cell,visible,ready} from './vallee.mjs'
const T=window.THREE,pi=Math.PI
const colors=[0x05bcb4,0xec452c],gold=0xffbc47,ivory=0xffefcb,steel=0x304455
export async function makeView(canvas,budget){
 const pocket=await loadKit(T,'pocket.bin')
 let kit=pocket,full,loading=false
 function detail(){
  const high=budget.detail===3||budget.detail>0&&cam.span<15||budget.detail===2&&cam.span<25
  if(high&&!loading){
   loading=true
   loadKit(T,'kit.bin').then(models=>full=models).catch(()=>console.warn('Maillage allégé conservé'))
  }
  kit=high&&full?full:pocket
 }
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,220)
 scene.background=new T.Color(0x173737)
 camera.up.set(0,0,1)
 const sun=new T.DirectionalLight(0xffedcd,2.4)
 sun.position.set(6,48,55);sun.target.position.set(32,22,0)
 sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-42,right:42,top:39,bottom:-39,near:1,far:132})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.036;sun.shadow.bias=-.00015
 const sky=new T.HemisphereLight(0xfffaff,0xcca782,1.8)
 sky.position.set(0,0,1)
 scene.add(sun,sun.target,sky)
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,10,7),rock=new T.DodecahedronGeometry(.55),cone=new T.ConeGeometry(.54,1,9).rotateX(pi/2),drum=new T.CylinderGeometry(.5,.5,1,16).rotateX(pi/2)
 const ring=new T.RingGeometry(.87,1,40)
 const satin=new T.MeshStandardMaterial({roughness:.48,metalness:.08})
 const gloss=new T.MeshStandardMaterial({vertexColors:true,roughness:.33,metalness:.13})
 // A short, irregular dry-brush stroke on grazing edges, in model space.
 gloss.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 brush;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n brush=position;')
  shader.fragmentShader='varying vec3 brush;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
   float grain=fract(sin(dot(floor(brush*vec3(16.,65.,24.)),vec3(17.2,68.33,37.4)))*3283.);
   float rim=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
   outgoingLight=outgoingLight*(.93+.14*grain)+vec3(1.,.79,.49)*rim*(.12+grain*.32);
   #include <opaque_fragment>`)
 }
 const flat=new T.MeshBasicMaterial({side:T.DoubleSide})
 const paint=new Map()
 function model(name,color){
  const key=name+color+":"+(kit===pocket)
  if(paint.has(key))return paint.get(key)
  const g=kit[name].clone(),a=g.attributes,p=a.pigment,team=new T.Color(color)
  const rgb=new T.Color(),rand=random(593)
  for(let i=0;i<p.count;i++){
   if(a.finish.getX(i)===1)rgb.copy(team)
   else rgb.fromBufferAttribute(p,i)
   rgb.multiplyScalar(.84+.26*rand())
   if(rand()<.025)rgb.lerp(new T.Color(ivory),.26)
   p.setXYZ(i,rgb.r,rgb.g,rgb.b)
  }
  g.setAttribute('color',p);paint.set(key,g);return g
 }
 const dummy=new T.Object3D(),tint=new T.Color()
 const land=new Map(),moving=new Map()
 let batch=land,terrain,treeParts,ashCount=0
 const grove=new Map()
 function charTrees(s){
  while(ashCount<(s.ash?.length||0)){
   const tile=s.ash[ashCount++]
   for(const [obj,i] of grove.get(tile)||[]){
    obj.setMatrixAt(i,new T.Matrix4().makeScale(0,0,0));obj.instanceMatrix.needsUpdate=true
   }
  }
 }
 function piece(g,x,y,z,w,d,h,color,a=0,mat=satin,rx=0){
  const key=g.id+'-'+mat.id
  let slot=batch.get(key)
  if(!slot){slot={items:[],n:0};batch.set(key,slot)}
  const index=Math.floor(slot.n/256),i=slot.n++%256
  let obj=slot.items[index]
  if(!obj){
   obj=new T.InstancedMesh(g,mat,256);obj.frustumCulled=false
   obj.castShadow=obj.receiveShadow=mat!==flat
   slot.items.push(obj);scene.add(obj)
  }
  if(treeParts)treeParts.push([obj,i])
  dummy.position.set(x,y,z+(g===box&&w>=W?0:altitude(terrain,x,y)));dummy.scale.set(w,d,h);dummy.rotation.set(rx,0,a,'ZXY');dummy.updateMatrix()
  obj.setMatrixAt(i,dummy.matrix);obj.setColorAt(i,tint.set(color))
 }
 function finish(){
  for(const slot of batch.values()){
   let count=slot.n
   for(const obj of slot.items){
    obj.count=Math.max(0,Math.min(256,count));count-=256
    if(batch===land&&obj.count){obj.computeBoundingSphere();obj.frustumCulled=true}
    obj.visible=!!obj.count;obj.instanceMatrix.needsUpdate=obj.instanceColor.needsUpdate=true
   }
   slot.n=0
  }
 }
 function miniature(name,col,x,y,z,k,a){
  piece(model(name,col),x,y,z,k,k,k,0xffffff,a,gloss)
 }
 const map=document.createElement('canvas'),m=map.getContext('2d')
 map.width=2048;map.height=1408
 const tex=new T.CanvasTexture(map);tex.colorSpace=T.SRGBColorSpace;tex.flipY=false;tex.anisotropy=4
 const floor=new T.Mesh(new T.PlaneGeometry(W,H,W,H),new T.MeshStandardMaterial({map:tex,roughness:.86}))
 floor.position.set(W/2,H/2,0);floor.receiveShadow=true;scene.add(floor)
 let shallows=[]
 function rebuild(s){
  terrain=s;grove.clear();ashCount=0
  const grid=heights(s),pos=floor.geometry.attributes.position
  for(let i=0;i<pos.count;i++)pos.setZ(i,grid[(H-Math.floor(i/(W+1)))*(W+1)+i%(W+1)])
  pos.needsUpdate=true;floor.geometry.computeVertexNormals();floor.geometry.computeBoundingSphere()
  shallows=s.tiles.flatMap((v,i)=>v==="water"?[i]:[])
  batch=land;kit=pocket
  const rand=random(s.seed),[,grass,leaf,dirt,sea]=maps[s.id]
  m.fillStyle=grass;m.fillRect(0,0,map.width,map.height)
  for(let i=0;i<1700;i++){
   m.fillStyle=i%2?'#ffffad12':'#2836120d'
   m.beginPath();m.ellipse(rand()*2048,rand()*1408,8+rand()*74,5+rand()*28,rand(),0,2*pi);m.fill()
  }
  for(let i=0;i<83000;i++){
   m.fillStyle=i%2?'#ffef9e4a':'#2b38133d';m.fillRect(rand()*2048,rand()*1408,1+rand()*4,rand()*3)
  }
  piece(box,32,22,-.88,64.45,44.45,1.55,0x663724)
  piece(box,32,22,-.53,64.51,44.51,.1,gold)
  piece(box,32,22,-.1,64.14,44.14,.16,0x9d703d)
  const snow=s.id===3
  function tree(x,y,h){
   piece(drum,x,y,h*.28,.14,.14,h*.56,0x744829)
   for(let j=0;j<3;j++){
    const c=snow&&j>0?0xf9fcff:[leaf,s.id===1?0xc88031:0x639444,s.id===5?0x879040:0x92ad33][j]
    piece(snow?cone:rock,x+rand()*.23-.1,y+rand()*.18,h*(.42+.2*j),h*(.67-.11*j),h*(.63-.1*j),h*.58,c,rand()*6)
   }
  }
  for(let i=0;i<s.tiles.length;i++){
   const t=s.tiles[i],x=i%W+.5,y=Math.floor(i/W)+.5,X=x*32,Y=y*32
   if(t==='water'||t==='bridge'){
    m.fillStyle=sea;m.fillRect(X-16,Y-16,32,32)
    for(let j=0;j<6;j++){
     m.fillStyle=j%2?'#d8ffff63':'#0a6a782e';m.fillRect(X-16+rand()*27,Y-16+rand()*32,3+rand()*6,1.5)
    }
    if(t==='water')for(const side of [-1,1])if(!['water','bridge'].includes(s.tiles[i+side]))
     for(let j=0;j<4;j++)piece(rock,x+side*.48,y+rand()-.5,.04,.48,.41,.42,rand()<.5?0x91968a:0xb8ae90,rand())
   }
   if(t==='bridge'){
    piece(box,x,y,.08,.99,.99,.15,0x996145)
    for(let j=-1;j<=1;j++)piece(box,x+j*.33,y,.17,.305,.99,.09,0xd1a777)
    if(s.tiles[i+W]!=='bridge'||s.tiles[i-W]!=='bridge'){
     const side=s.tiles[i+W]==='bridge'?-1:1
     piece(box,x,y+side*.43,.54,1,.12,.13,steel)
     piece(box,x,y+side*.43,.39,.09,.13,.86,steel)
     piece(ball,x,y+side*.43,.86,.23,.23,.23,gold)
    }
   }
   if(t==='road'){
    m.fillStyle=dirt;m.fillRect(X-16,Y-16,32,32)
    const horizontal=s.lanes.some(n=>Math.abs(n-Math.floor(y))<=1)
    m.save();m.translate(X,Y);if(!horizontal)m.rotate(pi/2)
    for(let d of [-1,1]){
     m.fillStyle='#63331120';m.fillRect(-16,d*10,32,3)
     for(let j=0;j<10;j++)m.fillRect(j*3-16,d*10,1,4)
    }
    if(s.lanes.includes(Math.floor(y))||[7,56].includes(Math.floor(x))){m.fillStyle='#ffe9b8';m.fillRect(-9,0,18,2)}
    m.restore()
   }
   if(t==='grass'&&s.id===5&&rand()<.09){
    piece(drum,x,y,.36,.52,.52,.7,steel)
    piece(drum,x,y,.47,.54,.54,.25,0xbbeb54)
   }
   if(x>61.9&&x<63&&['hill','block'].includes(t)){
    // Cut through the eastern ridge. The retaining walls keep this track impassable.
    for(const side of [-1,1])piece(box,railX+side*.61,y,.19,.12,1,.39,steel)
    continue
   }
   if(t==='hill'){
    const h=.63+.53*Math.cos(x*.7)*Math.sin(y*.61)+rand()*.42
    for(let j=0;j<3;j++)piece(rock,x,y,h*(j*.28+.08),1.44-j*.11,1.42-j*.08,h*.81,[0x735240,0xa37e60,snow?ivory:grass][j],.1*rand())
    if(rand()<.23)tree(x,y,1.92)
   }
   if(t==='wood'){
    treeParts=[];grove.set(i,treeParts)
    tree(x,y,1.25+rand()*1.04);if(rand()<.4)tree(x-.36,y+.15,1.21)
    treeParts=null
   }
   if(t==='block')miniature('house',steel,x,y,.01,.28,0)
   if(t==='grass'&&rand()<.21){
    for(let j=0;j<4;j++)piece(rock,x+rand()*.5,y+rand()*.44,.07,.17,.17,.16,j===0?(rand()>.5?0xffbe37:ivory):leaf,j)
   }
  }
  const hub=dam(s)
  if(hub){
   for(const sign of [-1,1]){
    const x=hub.x+sign*1.35,y=hub.y-1.42
    piece(box,x,y,.54,1.76,.86,1.08,steel)
    piece(box,x,y,1.14,1.89,.94,.18,gold)
    for(let n=-1;n<=1;n++)piece(box,x+n*.46,y-.44,.56,.27,.12,.87,ivory)
    piece(drum,x,y,1.54,.73,.73,.82,0x236d75)
    piece(drum,x,y,1.98,.83,.83,.16,gold)
   }
  }
  for(const t of s.towns){
   const x=t.x<32?4.8:59.2
   piece(box,x,t.y,.14,1.65,4.1,.28,0x96673f)
   for(const side of [-1,1])piece(box,x,t.y+side*1.64,.77,.13,.16,1.5,steel)
   piece(box,x,t.y,1.54,1.93,3.98,.21,0xc84828)
   for(let j=-1;j<=1;j++)piece(box,x,t.y+j,1.67,1.97,.23,.08,ivory)
  }
  // Brass gantries, striped barriers and enamel lamps at each bridgehead.
  for(const lane of s.lanes){
   const deck=s.tiles.slice(lane*W,(lane+1)*W)
   const ends=[]
   deck.forEach((v,i)=>{
    if(v!=='bridge')return
    if(deck[i-1]!=='bridge')ends.push(i-.38)
    if(deck[i+1]!=='bridge')ends.push(i+1.38)
   })
   for(const x of ends)for(const y of [lane-.78,lane+1.78]){
    piece(box,x,y,.53,.58,.55,1.05,steel)
    for(let i=0;i<3;i++)piece(box,x,y,.25+i*.32,.6,.58,.13,gold)
    piece(ball,x,y,1.19,.46,.46,.5,ivory)
    piece(drum,x,y,1.52,.39,.39,.11,steel)
   }
  }
  // Patchwork fields and hay bales around the hamlets.
  if([0,1,3].includes(s.id))for(const t of s.towns){
   const x=t.x+(t.x<32?-2:2),y=t.y+(t.x<32?4.8:-4.8)
   for(let j=-4;j<=4;j++)for(let k=-8;k<=8;k++){
    const a=x+j*.58,b=y+k*.27
    if(s.tiles[cell(a,b)]!=='grass')continue
    m.fillStyle='#88532da0';m.fillRect(a*32-8,b*32-5,16,10)
    piece(rock,a,b,.16,.34,.45,.32+rand()*.28,snow?ivory:j%3?0xddac41:0xd9bb55,.16)
   }
  }
  for(const t of s.towns){
   for(let j=0;j<20;j++){
    const x=t.x+(j%10)*.39-1.8,y=t.y+(j<10?-3:3)
    piece(box,x,y,.26,.1,.1,.52,ivory)
    piece(box,x,y,.31,.4,.06,.12,0xc99357)
   }
  }
  for(const p of s.wells){
   if(p.x>11&&p.x<53){
    const x=p.x+(p.x<32?-1.35:1.35)
    for(const d of [-1,1]){
     piece(box,x+d*.38,p.y,.87,.14,.27,1.74,steel)
     piece(box,x,p.y+d*.28,1.56,1.22,.11,.14,gold)
    }
    piece(box,x,p.y,1.85,1.25,.84,.18,0xa43f25)
    piece(drum,x,p.y,1.54,.59,.59,.22,steel,0,satin,pi/2)
    piece(drum,x,p.y-.15,1.54,.37,.37,.12,gold,0,satin,pi/2)
    piece(box,x,p.y-.74,.24,.8,1.24,.39,0x684433)
    for(let n=0;n<3;n++)piece(rock,x,p.y-.5-.26*n,.54,.42,.49,.43,gold,n)
   }
   for(let j=0;j<32;j++)piece(rock,p.x+rand()*2.45-1.22,p.y+rand()*1.84-.92,.21,.52,.45,.28+rand()*.57,j%3?gold:0xc67825,j)
  }
  for(const t of s.towns){
   piece(drum,t.x,t.y,.021,5.1,5.1,.04,dirt)
   for(let j=0;j<7;j++){
    const a=pi*2*j/8
    miniature('house',[0xc54b26,0x356b77,0xbe7939][j%3],t.x+Math.cos(a)*1.97,t.y+Math.sin(a)*1.97,.04,.39,a)
   }
   piece(drum,t.x,t.y,1,.1,.1,2,steel)
  }
  // Hand-painted landmarks sit outside the lanes and the unit footprints.
  if(s.id===2)for(const x of [18,46])for(const y of [5,26,41]){
   const side=x<32?1:-1
   const berth=x+side*4.8
   if(s.tiles[cell(berth,y)]==='water'){
    for(let j=0;j<12;j++)piece(box,x+side*2.1,y-1.6+j*.27,.24,3.8,.24,.35,0x935832)
    for(const dy of [-1.52,1.52])piece(drum,berth-side*.94,y+dy,.5,.28,.28,.94,steel)
    piece(ball,berth,y,.25,1.42,3.48,.8,0x92302a)
    piece(box,berth,y,.63,1.16,2.7,.22,steel)
    piece(box,berth,y-.5,.97,.99,.97,.66,ivory)
    piece(box,berth,y-.5,1.16,1.03,1.02,.16,0x286174)
    piece(drum,berth,y-.63,1.57,.34,.34,.59,0xb73822)
    piece(box,berth,y+.62,.91,.89,.82,.39,gold)
   }
   piece(drum,x,y,.26,1.1,1.1,.44,steel)
   piece(box,x,y,1.74,.65,.72,3.2,gold)
   piece(box,x+side*1.14,y,3.38,4.7,.45,.44,gold)
   piece(box,x-side*.95,y,3.5,1.2,.83,.88,steel)
   piece(box,x+side*3.1,y,2.52,.055,.055,1.66,steel)
   piece(box,x+side*3.1,y,1.59,.66,.64,.48,0xb34523)
  }
  if(s.id===5)for(let i=0;i<16;i++){
   const a=i*pi/8,x=32+Math.cos(a)*7,y=22+Math.sin(a)*5.5
   if(s.tiles[cell(x,y)]!=='grass')continue
   piece(drum,x,y,.71,1.17,1.17,1.44,steel)
   piece(drum,x,y,1.46,1.21,1.21,.19,gold)
   piece(ball,x,y,1.58,1.12,1.12,.66,0xbdea51)
  }
  // Narrow gauge line, ballast, timber sleepers and overhead telegraph wire.
  for(const x of [3.4,60.6]){
   piece(box,x,22,.03,1.15,44,.05,0x998b78)
   for(let j=0;j<132;j++)piece(box,x,j/3,.08,1.04,.16,.12,0x644032)
   for(const d of [-.32,.32])piece(box,x+d,22,.18,.09,44,.09,steel)
   for(let j=2;j<44;j+=5){
    piece(drum,x+(x>32?-1:1),j,1,.11,.11,2,0x834326)
    piece(box,x+(x>32?-1:1),j,1.87,.94,.13,.11,steel)
    if(j<42)piece(box,x+(x>32?-1:1),j+2.5,2,.028,5,.026,steel)
   }
  }
  piece(box,railX,22,.03,1.26,44,.05,0x806454)
  for(let j=0;j<110;j++)piece(box,railX,j*.4,.075,1.19,.18,.1,0x684732)
  for(const d of [-.39,.39])piece(box,railX+d,22,.17,.1,44,.1,steel)
  tex.needsUpdate=true;finish();renderer.shadowMap.needsUpdate=true
 }
 const cam={x:12,y:22,angle:0,span:28,tilt:.82}
 function update(){
  const h=canvas.clientHeight,w=canvas.clientWidth
  const v=cam.span/Math.min(w,h)*.5
  camera.left=-v*w;camera.right=v*w;camera.top=v*h;camera.bottom=-v*h
  camera.position.set(cam.x+80*Math.sin(cam.angle)*Math.cos(cam.tilt),cam.y-80*Math.cos(cam.angle)*Math.cos(cam.tilt),80*Math.sin(cam.tilt))
  camera.lookAt(cam.x,cam.y,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 }
 function resize(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  renderer.setPixelRatio(budget.ratio(w,h));renderer.setSize(w,h,false)
  renderer.shadowMap.enabled=budget.detail>0;renderer.shadowMap.needsUpdate=true
  update()
 }
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,0,1),0)
 function point(x,y){
  const b=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(x-b.left)/b.width-1,y:1-2*(y-b.top)/b.height},camera)
  return ray.intersectObject(floor,false)[0]?.point||ray.ray.intersectPlane(plane,new T.Vector3())
 }
 function project(x,y,z=0){
  const p=new T.Vector3(x,y,z+altitude(terrain,x,y)).project(camera)
  return {x:(p.x+1)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2}
 }
 function wreck(p,time){
  const {x,y,a=0}=p,age=time-(p.at??-9)
  const size=p.building?1.52:1
  piece(drum,x,y,.04,size*1.98,size*1.67,.08,0x51372a)
  if(p.building){
   // The roof falls first, leaving split beams and the lower courses standing.
   const drop=Math.max(0,1-age/1.35)**2
   for(let j=0;j<7;j++){
    const angle=j*2.4,r=.63+j*.104
    piece(rock,x+r*Math.cos(angle),y+r*Math.sin(angle),.22+j*.045,.93,.87,.61,steel,angle)
   }
   for(const side of [-1,1]){
    piece(box,x+side*.94,y,.57,.22,1.76,1.12,0x824e35,.08*side)
    piece(box,x+side*.59,y,.69+drop*1.52,1.23,1.75,.14,0x3c474a,.29*side,satin,side*(.4+drop*.27))
   }
  }else if(['twin','tank','how','bus','rig','truck'].includes(p.type)){
   const chassis=['bus','rig','truck'].includes(p.type)?p.type:'tank'
   miniature(chassis,0x5e493d,x,y,-.15,.236,a)
   if(chassis==='tank')miniature(p.type==='twin'?'twin':'turret',0x56372e,x+.46,y-.31,-.23,.19,a+1.94)
   piece(rock,x-.24,y,.39,.85,.82,.62,0x302a25)
  }else{
   piece(rock,x,y,.13,.8,.53,.58,steel,x)
   piece(box,x+.42,y+.13,.15,.31,.68,.26,0x87452a,y)
  }
  if(age<7)smoulder(x,y,age,size)
 }
 function smoulder(x,y,t,k){
  for(let i=0;i<4;i++){
   const f=(t*.59+i*.25)%1
   const r=(.24+f*.42)*k
   piece(rock,x+f*.68,y+.14*Math.sin(i),k*(.69+f*1.94),r,r,r,f<.28?0xff932d:0x514b44,f*3)
  }
 }
 function mechanics(u,z,time,loaded){
  const {x,y,a,type:t}=u
  if(['tank','twin','how'].includes(t)){
   const scale=t==='twin'?1.13:1
   for(const side of [-1,1])for(let i=0;i<9;i++){
    const dx=((i*.164+(u.travel||0)/scale)%1.476-.8)*scale,dy=side*.516*scale
    piece(box,x+Math.cos(a)*dx-Math.sin(a)*dy,y+Math.sin(a)*dx+Math.cos(a)*dy,z+.17*scale,.078,.34*scale,.264*scale,i%3?0x383e41:0x705f4b,a)
   }
  }
  if(t==='bus'){
   const f=Math.max(0,(u.ramp||0)-time)/1.25
   if(f)piece(box,x-Math.cos(a)*1.04,y-Math.sin(a)*1.04,z+.14,.77,.8,.1,gold,a)
   if(loaded)piece(box,x,y,z+.84,.42,.42,.06,gold,a)
  }
  if(u.fired==null||!['tank','twin','how','gun','aa','walker'].includes(t))return
  const b=u.fireYaw,c=Math.cos(b),v=Math.sin(b)
  for(const side of t==='twin'?[-1,1]:[0]){
   const age=time-u.fired-(side===1?.13:0)
   if(age<0||age>1.3)continue
   const span=t==='twin'?1.49:t==='walker'?.74:1.16
   if(age<.13){
    const r=.34-age*1.6
    piece(ball,x+c*span-v*side*.21,y+v*span+c*side*.21,z+(t==='walker'?1.08:.69),r*1.8,r,r,0xffed95,b,flat)
   }
   const f=Math.min(1,age/.6),d=(side||1)*(.37+f*.81)
   piece(drum,x-v*d-c*f*.26,y+c*d-v*f*.26,z+.06+(1-f)*(.73+2.35*f),.094,.094,.24,gold,b+f*8,satin,f*7.85)
  }
 }
 let shadowTime=-1
 function draw(s,ids,effects){
  if(Math.abs(s.time-shadowTime)>.18){renderer.shadowMap.needsUpdate=true;shadowTime=s.time}
  update();detail();batch=moving
  for(const t of s.towns)piece(box,t.x+.46,t.y,1.74,.94,.08,.62,colors[t.owner]||ivory)
  charTrees(s)
  for(const i of s.ash||[]){
   const x=i%W+.5,y=(i/W|0)+.5
   piece(drum,x,y,.034,1.06,1.06,.06,0x483e30)
   piece(drum,x,y,.28,.18,.18,.56,0x312c29)
  }
  for(const {x,y,r} of s.craters||[]){
   piece(drum,x,y,.042,r*2,r*1.65,.095,0x96633f)
   piece(drum,x,y,.092,r*1.63,r*1.32,.048,0x453531)
   for(let j=0;j<6;j++)piece(rock,x+r*.9*Math.cos(j),y+r*.78*Math.sin(j),.13,.37,.31,.23,0x78523a,j)
  }
  for(const {i,age} of s.fires||[]){
   const x=i%W+.5,y=(i/W|0)+.5
   for(let j=0;j<4;j++){
    const f=(age*1.6+j*.25)%1
    piece(cone,x+.36*Math.sin(i+j),y+.32*Math.cos(i+j),.68+f,1-f*.68,1-f*.68,1.4+f,j%2?0xffcb35:0xff5414,0,flat)
    piece(rock,x+f*.79,y,2+1.93*f,.48+f,.48+f,.6+f,0x554843,j+f)
   }
  }
  for(const p of s.scars)wreck(p,s.time)
  for(const g of s.gaps||[]){
   const center=g.cells.filter(i=>(i/W|0)===(g.y|0))
   const left=center[0]%W,right=center.at(-1)%W
   for(const side of [-1,1]){
    const x=side<0?left:right+1
    for(const dy of [-1,1]){
     piece(drum,x,g.y+dy,.38,.28,.28,.74,steel)
     piece(drum,x,g.y+dy,.78,.31,.31,.18,gold)
    }
   }
   for(let j=0;j<Math.ceil((right-left+1)*g.work*3/8);j++){
    const x=g.east?right+1-(j+.5)/3:left+(j+.5)/3
    piece(box,x,g.y,.11,.305,2.77,.16,0xb77942)
    for(const dy of [-1,1])piece(box,x,g.y+dy,.21,.33,.13,.07,steel)
   }
  }
  if(s.rail){
   const {y,angle:a,fired}=s.rail
   const age=s.time-(fired??-2),kick=.32*Math.max(0,1-age*4)
   miniature('carriage',colors[1],railX,y,.18,.49,0)
   miniature('pulverizer',colors[1],railX-kick*Math.cos(a),y-kick*Math.sin(a),.18,.49,a)
   if(age<.22){
    const r=1.03-age*4
    piece(ball,railX+2.69*Math.cos(a),y+2.69*Math.sin(a),1.83,r*1.6,r,r,gold,a,flat)
   }
  }
  for(const x of [3.4,60.6])for(let i=0;i<4;i++){
   const y=trainY(s.time,i)
   if(y>43.2)continue
   piece(box,x,y,.61,.97,1.53,.81,i?0xac5338:steel)
   piece(box,x,y,1.06,1.02,1.49,.14,i?0x654c42:ivory)
   if(!i){
    piece(drum,x,y+.42,1.28,.36,.36,.61,steel)
    for(let j=0;j<4;j++){
     const v=(s.time+j*.25)%1
     piece(rock,x+v*.45,y+.42-v,1.66+v*1.28,.27+v*.57,.28+v*.57,.36+v*.58,ivory,v)
    }
   }
  }
  for(let i=0;i<52&&shallows.length;i++){
   const k=shallows[Math.floor(i*shallows.length/52)]
   const y=Math.floor(k/W)+.5+.43*Math.sin(s.time+i),x=k%W+.5
   if(s.tiles[cell(x,y)]==='water')piece(ball,x,y,.048,.22+.18*Math.cos(s.time+i),.076,.05,0xb4e9d8)
  }
  for(const u of s.units){
   if(u.cargoOf||u.team!==s.team&&!visible(s,u))continue
   const q=project(u.x,u.y)
   const pad=4*Math.min(canvas.clientWidth,canvas.clientHeight)/cam.span
   if(q.x < -pad||q.y < -pad||q.x>canvas.clientWidth+pad||q.y>canvas.clientHeight+pad)continue
   const {x,y,a,type:t}=u,C=colors[u.team],z=s.tiles[cell(x,y)]==='bridge'?.22:0
   let k=u.build?Math.max(.15,1-u.build/5):1
   if(!defs[t][3]&&u.hp<u.max*.65){
    smoulder(x+.37,y,s.time,u.hp<u.max*.32?1.32:.76)
    if(u.hp<u.max*.32){
     k*=.81
     for(let j=0;j<6;j++)piece(rock,x+Math.cos(j)*1.25,y+Math.sin(j)*1.25,.25,.6,.62,.48,0x714939,j)
    }
   }
   mechanics(u,z,s.time,t==='bus'&&s.units.some(v=>v.cargoOf===u.id))
   const yaw=u.yaw??a
   const kick=.19*Math.max(0,1-(s.time-(u.fired??-8))*4)
   if(ids.includes(u.id))piece(ring,x,y,z+.09,1,1,1,0xf5ffda,0,flat)
   if(t==='hq'||t==='factory'||t==='power'){
    for(let i=0;i<4;i++){
     const v=(s.time*.31+i*.25)%1,r=.2+.37*v
     piece(rock,x+(t==='power'?-.45:-1.9*k*(t==='hq'?.61:.47))+v*.93,y+(t==='power'?0:.72),k*(t==='power'?2:t==='hq'?3.26:2.6)+v*1.52,r,r,r,0xccc8b9,v)
    }
   }
   if(t==='scout'){
    const lift=1.72+.1*Math.sin(s.time*3+u.id)
    miniature('scout',C,x,y,lift,.34,a)
    for(const side of [-1,1]){
     const rx=x-.105*Math.cos(a)-side*.56*Math.sin(a),ry=y-.105*Math.sin(a)+side*.56*Math.cos(a)
     for(const blade of [0,Math.PI/2])piece(box,rx,ry,lift+.07,.56,.05,.04,steel,blade+s.time*side*15)
    }
    const scan=1-((u.scanAt??s.time)-s.time)/3
    if(scan>0&&scan<.44){
     const radius=scan*18
     piece(ring,x,y,.13,radius,radius,1,0x4fead3,0,flat)
    }
   }else if(t==='engineer'){
    for(const side of [-1,1]){
     const px=x-.29*side*Math.sin(a),py=y+.29*side*Math.cos(a)
     miniature('trooper',C,px,py,z,.21,a)
     piece(drum,px,py,z+.74,.46,.46,.13,gold)
     piece(box,px+.23*Math.cos(a),py+.23*Math.sin(a),z+.29,.37,.11,.13,steel,a)
    }
    if(u.job!=null&&!u.path.length)piece(ball,x,y,1,.29,.29,.29,gold,0,flat)
   }else if(t==='walker'){
    const stride=u.path.length?Math.sin(s.time*9):0
    for(const side of [-1,1]){
     const ahead=side*stride*.18
     miniature('leg',C,x+ahead*Math.cos(a)-side*.25*Math.sin(a),y+ahead*Math.sin(a)+side*.25*Math.cos(a),z+Math.max(0,side*stride)*.16,.27,a)
    }
    miniature('walker',C,x,y,z+Math.abs(stride)*.06,.27,yaw)
   }else if(t==='zeppelin'){
    const lift=2.42+.14*Math.sin(s.time*1.6+u.id)
    miniature('envelope',C,x,y,lift,.41,a)
    for(const side of [-1,1]){
     const px=x-.95*Math.cos(a)-side*.62*Math.sin(a),py=y-.95*Math.sin(a)+side*.62*Math.cos(a)
     piece(box,px,py,lift-.29,.06,.93,.075,ivory,a,satin,s.time*15)
    }
   }else if(t==='factory')miniature('hangar',C,x,y,z,k*.5,0)
   else if(t==='tank'||t==='how'||t==='twin'){
    miniature('tank',C,x,y,z,t==='twin'?.295:.26,a)
    miniature(t==='twin'?'twin':t==='tank'?'turret':'gunner',C,x-kick*Math.cos(yaw),y-kick*Math.sin(yaw),z+(t==='how'?.44:0),t==='how'?.36:t==='twin'?.295:.26,yaw)
   }else if(['bus','truck','rig'].includes(t))miniature(t,C,x,y,z,.27,a)
   else if(t==='squad')for(let j=0;j<3;j++)miniature('trooper',C,x+.36*Math.cos(j*2.1),y+.36*Math.sin(j*2.1),z+.04*Math.sin(j+s.time*9),.19,yaw)
   else if(t==='air')miniature('air',C,x,y,1.74+.13*Math.cos(s.time*3),.33,a)
   else if(t==='gun'||t==='aa'){
    miniature('gun',C,x,y,z,.33*k,0)
    miniature('gunner',C,x,y,z+.56*k,.31*k,yaw)
    if(t==='aa')piece(drum,x,y,z+1,.49,.49,.85,ivory)
   }else if(t==='wall')piece(box,x,y,.48,1,1,.96,C)
   else if(t==='camp'||t==='port'){
    if(t==='port'){
     piece(box,x,y,.03,4,2.45,.07,steel)
     for(let j=-2;j<3;j++)piece(box,x+j*.72,y,.08,.43,.09,.05,ivory)
    }
    miniature('house',C,x,y+(t==='port'?.71:0),z,k*(t==='port'?.32:.54),0)
   }else if(['radar','power','lab'].includes(t)){
    piece(drum,x,y,.33*k,2.35,2.35,.66*k,C)
    piece(drum,x,y,.72*k,2.04,2.04,.14*k,ivory)
    if(t==='radar'){
     piece(drum,x,y,1.36*k,.23,.23,1.37*k,steel)
     piece(ball,x,y,2*k,1.94,.37,1.41,ivory,s.time,satin,.55)
    }else if(t==='lab'){
     piece(ball,x,y,.86*k,1.91,1.91,2.12*k,0x93d8de)
     piece(drum,x,y,1.39*k,1.75,1.75,.11,gold)
    }else for(const v of [-.48,.48]){
     piece(drum,x+v,y,1.34*k,.85,.85,1.33*k,ivory)
     piece(drum,x+v,y,1.86*k,.86,.86,.24*k,C)
     piece(drum,x+v,y,2.02*k,.65,.65,.06,steel)
    }
   }else miniature(t==='mine'?'mine':'hq',C,x,y,z,k*(t==='hq'?.61:t==='mine'?.38:.47),0)
  }
  for(const p of s.shots){
   if(p.left>p.total)continue
   const f=p.left/p.total
   if(p.orbital){
    const k=.06+.24*(1-f)**4
    piece(drum,p.x,p.y,5,k,k,10,0x6ffff2,0,flat)
    piece(ring,p.x,p.y,.16,3.5*f,3.5*f,1,0x5fffe3,0,flat)
    piece(ball,p.x,p.y,.26,k*4,k*4,k*3,ivory,0,flat)
    continue
   }
   if(p.rail){
    for(let i=0;i<7;i++){
     const v=Math.min(1,f+i*.018),size=.4-i*.048
     piece(ball,p.x*v+p.tx*(1-v),p.y*v+p.ty*(1-v),v*1.86+v*(1-v)*9,size,size,size,i<2?ivory:0xff8625,0,flat)
    }
    continue
   }
   piece(ball,p.special?p.x:p.x*f+p.tx*(1-f),p.special?p.y:p.y*f+p.ty*(1-f),p.special?8*f:.43+f*(1-f)*(p.r?12:2),.27,.27,.27,gold,0,flat)
  }
  for(const e of effects){
   const k=e.age
   for(let j=0;j<6;j++){
    const r=(1-k)*e.radius
    piece(rock,e.x+Math.cos(j*7)*k,e.y+Math.sin(j*7)*k,k*(j+1)*.52+.22,r,r,r,k<.24?gold:k<.44?0xdc5321:steel,k+j)
   }
  }
  finish();renderer.render(scene,camera)
 }
 resize()
 return {draw,cam,resize,point,project,rebuild,update}
}
