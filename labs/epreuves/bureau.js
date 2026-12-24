const T=THREE,canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,120)
scene.background=new T.Color(0x07121c)
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
let seed=342
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const wood=0x8c4931,trim=0x482832,metal=0x243b46,gold=0xd59649,paper=0xffecc4
const cube=new T.BoxGeometry(),round=new T.SphereGeometry(.5,20,14),can=new T.CylinderGeometry(.5,.5,1,20)
const mats=new Map()
function part(geo,x,y,z,w,h,d,c){
 if(!mats.has(c))mats.set(c,c.isMaterial?c:new T.MeshStandardMaterial({color:c,roughness:.72}))
 const o=new T.Mesh(geo,mats.get(c))
 o.scale.set(w,h,d);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o
}
const box=(...a)=>part(cube,...a),orb=(...a)=>part(round,...a),tube=(...a)=>part(can,...a)
function rod(a,b,d,c){
 const dir=new T.Vector3(...b).sub(new T.Vector3(...a))
 const o=tube(...a,d,dir.length(),d,c)
 o.position.addScaledVector(dir,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize())
}
function paint(w,h,draw,lit=false){
 const el=document.createElement('canvas');el.width=w;el.height=h;draw(el.getContext('2d'),w,h)
 const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace
 return lit?new T.MeshBasicMaterial({map}):new T.MeshStandardMaterial({map})
}
function mottled(a,b){
 return paint(512,512,(g,w,h)=>{
  g.fillStyle=a;g.fillRect(0,0,w,h);g.fillStyle=b
  for(let i=0;i<11000;i++)g.fillRect(rand()*w,rand()*h,rand()*8,rand()*3)
 })
}
const plaster=mottled('#275057','#11283722')
box(0,2.4,-.17,9,4.8,.28,plaster)
for(let i=0;i<16;i++)box(0,-.116,.12+i*.225,9,.22,.222,[wood,0x714432,0x794130][i%3])
for(const x of [-4.47,4.47])box(x,2.4,.15,.13,4.83,.79,trim)
for(const y of [.12,4.69])box(0,y,.08,9,.2,.17,trim)
const city=paint(768,1024,(g,w,h)=>{
 const sky=g.createLinearGradient(0,0,0,h);sky.addColorStop(0,'#061329');sky.addColorStop(.58,'#498baa');sky.addColorStop(1,'#0e2243')
 g.fillStyle=sky;g.fillRect(0,0,w,h)
 for(let row=0;row<3;row++)for(let x=-30;x<w;x+=105){
  const y=rand()*320+110+row*224
  g.fillStyle=['#23506b','#0e354e','#081829'][row];g.fillRect(x,y,103,h)
  for(let j=y+10;j<h;j+=27)for(let k=x+8;k<x+91;k+=21)if(rand()<.34){
   g.fillStyle=rand()<.8?'#7ce5ff':'#ffc273';g.fillRect(k,j,11,13)
  }
  g.shadowColor=g.fillStyle=rand()<.5?'#ff3462':'#33eaff';g.shadowBlur=23;g.fillRect(x+8,y,6,6);g.shadowBlur=0
 }
 g.strokeStyle='#c2fbff42'
 for(let i=0;i<580;i++){const x=w*rand(),y=h*rand();g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+rand()*39);g.stroke()}
},true)
box(-2.66,2.61,.02,2.03,3,.04,city)
for(const x of [-3.71,-2.66,-1.61])box(x,2.61,.1,.083,3.14,.14,metal)
for(const y of [1.08,2.22,4.14])box(-2.66,y,.11,2.26,.105,.23,metal)
for(let i=0;i<8;i++)box(-2.66,4.04-i*.126,.17,2.09,.043,.15,metal).rotation.x=.38
box(-2.66,1.02,.16,2.4,.1,.52,wood)
for(let i=0;i<15;i++)box(-3.53+i*.124,.52,.21,.091,.73,.32,0x526265)
for(const y of [.27,.78])box(-2.66,y,.12,1.94,.09,.15,metal)
// Porte vitrée, patère et classeur
box(3.21,1.85,.055,1.83,3.7,.16,trim)
box(3.21,1.8,.16,1.64,3.56,.09,0x19524f)
box(3.21,2.58,.22,1.36,1.46,.06,paint(512,512,(g,w,h)=>{
 g.fillStyle='#987251';g.fillRect(0,0,w,h);g.fillStyle='#3b3031';g.font='bold 72px Georgia';g.textAlign='center';g.fillText('AGENCE',256,242);g.font='44px Georgia';g.fillText('N° 07',256,318)
},true))
box(2.62,1.38,.25,.13,.39,.07,gold);orb(2.62,1.43,.34,.15,.15,.15,gold)
box(-3.74,.77,.91,1,1.54,.87,metal)
for(let i=0;i<4;i++){
 const y=.23+i*.365
 box(-3.74,y,1.37,.91,.33,.06,0x456367)
 box(-3.74,y,1.414,.27,.11,.04,gold);box(-3.74,y,1.44,.22,.075,.02,paper)
}
// Panneau de liège et fils tendus entre punaises
box(.26,2.86,.075,3.27,1.99,.16,trim)
box(.26,2.86,.164,3.13,1.85,.035,mottled('#b87349','#70341759'))
const pins=[]
for(let i=0;i<15;i++){
 const x=-.93+i%5*.59+.13*rand(),y=3.45-Math.floor(i/5)*.57-.076*rand()
 const note=paint(128,160,(g,w,h)=>{
  g.fillStyle=i%4?'#ffe6b5':'#e0906f';g.fillRect(0,0,w,h)
  g.fillStyle='#3a3333';g.fillRect(10,18,85,7)
  if(i%3){for(let j=35;j<145;j+=9)g.fillRect(10,j,42+rand()*64,3)}
  else{g.fillStyle='#344551';g.fillRect(10,29,108,109);g.fillStyle='#819399';g.beginPath();g.arc(64,77,25,0,7);g.fill();g.fillRect(27,105,74,33)}
 })
 box(x,y,.2,.41,.511,.015,note).rotation.z=rand()*.45-.23
 pins.push([x,y+.18,.242]);orb(...pins[i],.054,.054,.047,0xe73929)
}
for(const [a,b] of [[0,7],[7,4],[4,13],[13,6],[6,2],[2,9],[9,11],[11,5]])rod(pins[a],pins[b],.013,0xb51618)
// Plateau à double caisson
box(.17,1.1,1.14,3.85,.15,1.26,wood)
for(const x of [-1.25,1.59]){
 box(x,.52,1.14,.84,1.04,1.14,trim)
 for(let i=0;i<3;i++){box(x,.236+i*.316,1.73,.79,.295,.06,wood);box(x,.236+i*.316,1.78,.26,.055,.05,gold)}
}
for(let i=0;i<13;i++)box(-1.22,1.193+.036*i,1.15,.59,.035,.68,i%4?paper:0x9d482e).rotation.y=.34*rand()
box(.12,1.184,1.31,1.48,.017,.74,0x165555)
for(let i=0;i<5;i++)box(.18,1.2+.008*i,1.3,.57,.008,.52,paper).rotation.y=.5*rand()
rod([.28,1.256,1.52],[.56,1.256,1.24],.032,trim)
tube(.82,1.306,1.38,.19,.25,.19,paper);tube(.82,1.434,1.38,.158,.008,.158,trim)
tube(1.48,1.22,1,.49,.1,.49,gold)
rod([1.48,1.23,1],[1.65,1.85,1],.047,gold);rod([1.65,1.85,1],[1.12,2.023,1],.052,gold)
orb(1.14,1.98,1,.75,.32,.43,0x168663)
const bulb=new T.MeshBasicMaterial({color:0xffe6a1})
orb(1.14,1.859,1,.68,.097,.385,bulb).castShadow=false
// Fauteuil en cuir
tube(-.45,.16,2.24,.79,.09,.79,metal);tube(-.45,.42,2.24,.13,.54,.13,metal)
orb(-.45,.69,2.24,1.01,.26,.83,0x813722)
for(let i=-1;i<=1;i++)rod([-.45+i*.31,.64,2.49],[-.45+i*.31,1.41,2.67],.044,gold)
box(-.45,1.31,2.67,.9,.51,.17,trim).rotation.x=.18
for(let i=-3;i<=3;i++)orb(-.45+i*.128,1.31,2.75,.155,.53,.127,0x873f2a).rotation.x=.18
for(const [x,y,z,s] of [[3.71,0,1.48,1],[-3.73,1.54,.88,.57]]){
 tube(x,y+.26*s,z,.6*s,.52*s,.6*s,0xb56039)
 for(let i=0;i<14;i++){
  const a=i*2.39,b=.35+rand()*.79
  const leaf=orb(x+.39*s*Math.sin(b)*Math.cos(a),y+.49*s+.39*s*Math.cos(b),z+.39*s*Math.sin(b)*Math.sin(a),s*.21,s*.96,s*.091,i%2?0x378665:0x6daa75)
  leaf.rotation.order='YXZ';leaf.rotation.y=Math.PI/2-a;leaf.rotation.x=b
 }
}
// Accessoires et indices laissés sur place
function hoop(x,y,z,r,w,c){
 return part(new T.TorusGeometry(r,w,8,32),x,y,z,1,1,1,c)
}
hoop(.921,1.308,1.38,.066,.015,paper)
box(-.59,1.252,1.23,.54,.146,.44,metal)
for(let i=0;i<2;i++)orb(-.59+(i-.5)*.49,1.416,1.135,.19,.207,.19,metal)
rod([-.86,1.469,1.135],[-.32,1.469,1.135],.104,metal)
hoop(-.59,1.338,1.29,.115,.019,gold).rotation.x=-Math.PI/2
for(let i=0;i<10;i++){
 const a=i*.555
 tube(-.59+.084*Math.sin(a),1.338,1.29+.084*Math.cos(a),.024,.016,.024,paper)
}
for(let i=0;i<7;i++){
 const x=i<4?-1.49+(i%2)*.24:1.955+(i%2)*.21
 const y=2.15+(i%4)*.26
 box(x,y,.155,.235,.293,.012,i%2?paper:0xe9a762).rotation.z=rand()*.45-.3
 orb(x,y+.101,.178,.035,.035,.021,trim)
}
for(let i=0;i<9;i++){
 const x=-1.85+rand()*3.89
 box(x,.008+.005*i,2.1+rand()*1.25,.39,.005,.28,i%2?paper:0x9e775b).rotation.y=rand()*2
}
// Diffusion de la petite lampe
const haloMap=paint(128,128,g=>{
 const grad=g.createRadialGradient(64,64,0,64,64,64)
 grad.addColorStop(0,'#ffb74e88');grad.addColorStop(.4,'#ff953733');grad.addColorStop(1,'#ff7b1300')
 g.fillStyle=grad;g.fillRect(0,0,128,128)
},true)
const halo=new T.Sprite(new T.SpriteMaterial({map:haloMap.map,transparent:true,blending:T.AdditiveBlending,depthWrite:false}))
halo.position.set(1.13,1.78,1.24);halo.scale.set(1.61,.91,1);scene.add(halo)
const fill=new T.DirectionalLight(0xffcdac,.79)
fill.position.set(-2,4,6);scene.add(fill)
scene.add(new T.HemisphereLight(0x99ccff,0xa26b55,.76))
function light(x,y,z,c,p,r){
 const lamp=new T.PointLight(c,p,r,1.65);lamp.position.set(x,y,z);scene.add(lamp);return lamp
}
light(-2.63,2.3,.68,0x58cdff,3.4,4)
light(3.44,3.4,.92,0xffae6a,1.4,3.4)
const desk=light(1.11,1.77,1,0xffb258,3.6,4)
desk.castShadow=true;desk.shadow.mapSize.set(512,512);desk.shadow.bias=-.001
light(.04,3.56,1.5,0xffbe83,1.6,4)
let view=0,angle=0,pitch=.12,zoom=1
const buttons=[...document.querySelectorAll('nav button')]
function render(){
 const ratio=canvas.clientWidth/canvas.clientHeight
 if(canvas.width!==Math.floor(canvas.clientWidth*renderer.getPixelRatio())||canvas.height!==Math.floor(canvas.clientHeight*renderer.getPixelRatio()))renderer.setSize(canvas.clientWidth,canvas.clientHeight,false)
 camera.aspect=ratio;camera.updateProjectionMatrix()
 const [x,y,z,w,h]=[[0,2.14,1,10.4,7.2],[-2.65,2.51,.48,2.87,4.8],[.26,2.87,.19,3.62,2.85],[.36,1.41,1.11,3.95,3]][view]
 const r=Math.max(w/ratio,h)*1.54/zoom
 camera.position.setFromSphericalCoords(r,Math.PI/2-pitch,angle).add(new T.Vector3(x,y,z))
 camera.lookAt(x,y,z);renderer.render(scene,camera)
}
buttons.forEach((b,i)=>b.onclick=()=>{
 view=i;angle=[.07,-.19,0,.37][i];pitch=[.14,.09,0,.33][i];zoom=1
 buttons.forEach(k=>k.setAttribute('aria-pressed',k===b));render()
})
document.querySelector('#lamp').onclick=e=>{
 halo.visible=desk.visible=!desk.visible;bulb.color.set(desk.visible?0xffe6a1:0x655b44)
 e.currentTarget.setAttribute('aria-pressed',desk.visible);renderer.shadowMap.needsUpdate=true;render()
}
const fingers=new Map()
function gap(){
 const [a,b]=fingers.values()
 return b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0
}
canvas.onpointerdown=e=>{fingers.set(e.pointerId,e);canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=e=>fingers.delete(e.pointerId)
canvas.onpointermove=e=>{
 const last=fingers.get(e.pointerId)
 if(!last)return
 const before=gap()
 fingers.set(e.pointerId,e)
 if(before){zoom=T.MathUtils.clamp(zoom*gap()/before,.74,2.6);render();return}
 angle=T.MathUtils.clamp(angle+(last.clientX-e.clientX)*.006,-.78,.78)
 pitch=T.MathUtils.clamp(pitch+(e.clientY-last.clientY)*.005,-.11,.63)
 render()
}
canvas.onwheel=e=>{zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.74,1.44);render()}
renderer.setPixelRatio(Math.min(2,Math.sqrt(2300000/(innerWidth*innerHeight))))
renderer.shadowMap.needsUpdate=true
addEventListener('resize',render)
buttons[innerWidth/innerHeight<.7?3:0].click()
