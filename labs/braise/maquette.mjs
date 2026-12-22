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
   loadKit(T).then(models=>full=models).catch(()=>console.warn('Maillage allégé conservé'))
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
 let batch=land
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
  dummy.position.set(x,y,z);dummy.scale.set(w,d,h);dummy.rotation.set(rx,0,a,'ZXY');dummy.updateMatrix()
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
 const floor=new T.Mesh(new T.PlaneGeometry(W,H),new T.MeshStandardMaterial({map:tex,roughness:.86}))
 floor.position.set(W/2,H/2,0);floor.receiveShadow=true;scene.add(floor)
 let shallows=[]
 function rebuild(s){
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
   if(t==='hill'){
    const h=.63+.53*Math.cos(x*.7)*Math.sin(y*.61)+rand()*.42
    for(let j=0;j<3;j++)piece(rock,x,y,h*(j*.28+.08),1.44-j*.11,1.42-j*.08,h*.81,[0x735240,0xa37e60,snow?ivory:grass][j],.1*rand())
    if(rand()<.23)tree(x,y,1.92)
   }
   if(t==='wood'){tree(x,y,1.25+rand()*1.04);if(rand()<.4)tree(x-.36,y+.15,1.21)}
   if(t==='block')miniature('house',steel,x,y,.01,.28,0)
   if(t==='grass'&&rand()<.21){
    for(let j=0;j<4;j++)piece(rock,x+rand()*.5,y+rand()*.44,.07,.17,.17,.16,j===0?(rand()>.5?0xffbe37:ivory):leaf,j)
   }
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
    piece(drum,x+1,j,1,.11,.11,2,0x834326)
    piece(box,x+1,j,1.87,.94,.13,.11,steel)
    if(j<42)piece(box,x+1,j+2.5,2,.028,5,.026,steel)
   }
  }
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
  return ray.ray.intersectPlane(plane,new T.Vector3())
 }
 function project(x,y,z=0){
  const p=new T.Vector3(x,y,z).project(camera)
  return {x:(p.x+1)*canvas.clientWidth/2,y:(1-p.y)*canvas.clientHeight/2}
 }
 let shadowTime=-1
 function draw(s,ids,effects){
  if(Math.abs(s.time-shadowTime)>.18){renderer.shadowMap.needsUpdate=true;shadowTime=s.time}
  update();detail();batch=moving
  for(const t of s.towns)piece(box,t.x+.46,t.y,1.74,.94,.08,.62,colors[t.owner]||ivory)
  for(const p of s.scars){
   piece(drum,p.x,p.y,.04,1.75,1.35,.08,0x59362a)
   piece(rock,p.x,p.y,.13,.8,.53,.58,steel,p.x)
   piece(box,p.x+.42,p.y+.13,.15,.31,.68,.26,0x87452a,p.y)
  }
  for(let i=0;i<4;i++){
   const y=(s.time*1.35-i*1.65+50)%50
   if(y>43.2)continue
   piece(box,3.4,y,.61,.97,1.53,.81,i?0xac5338:steel)
   piece(box,3.4,y,1.06,1.02,1.49,.14,i?0x654c42:ivory)
   if(!i)piece(drum,3.4,y+.42,1.28,.36,.36,.61,steel)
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
   const k=u.build?Math.max(.15,1-u.build/5):1
   const yaw=u.yaw??a
   const kick=.22*Math.max(0,1-(defs[t][6]-u.cool)*6)
   if(ids.includes(u.id))piece(ring,x,y,z+.09,1,1,1,0xf5ffda,0,flat)
   if(t==='hq'||t==='factory'||t==='power'){
    for(let i=0;i<4;i++){
     const v=(s.time*.31+i*.25)%1,r=.2+.37*v
     piece(rock,x+(t==='power'?-.45:-1.9*k*(t==='hq'?.61:.47))+v*.93,y+(t==='power'?0:.72),k*(t==='power'?2:t==='hq'?3.26:2.6)+v*1.52,r,r,r,0xccc8b9,v)
    }
   }
   if(t==='tank'||t==='how'){
    miniature('tank',C,x,y,z,.26,a)
    miniature(t==='tank'?'turret':'gunner',C,x-kick*Math.cos(yaw),y-kick*Math.sin(yaw),z+(t==='how'?.44:0),t==='how'?.36:.26,yaw)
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
     piece(ball,x,y,2*k,1.94,.37,1.41,ivory,s.time, .55)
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
   const f=p.left/p.total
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
