import {hull,alloy} from './model.js?v=231'
const T=THREE,$=s=>document.querySelector(s),cv=$('canvas'),renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),eye=new T.PerspectiveCamera(33,1,.005,60),ortho=new T.OrthographicCamera(-1,1,1,-1,.01,12)
// Procedural HDR studio. Cool reflected sky and warm slit softboxes.
const soft=new T.Scene()
soft.background=new T.Color(.125,.109,.106)
for(const [x,y,z,w,h,power] of [[1,-2,2,2,4,3],[-1,0,2,4,1,1],[.4,2,.4,3,.6,1.4],[2,1,-1,.27,3,1.1]]){
 const card=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(power,power*.89,power*.77)}))
 card.position.set(x,y,z);card.lookAt(0,0,0);soft.add(card)
}
const probe=new T.PMREMGenerator(renderer)
scene.environment=probe.fromScene(soft,.04,.05,12).texture
probe.dispose();soft.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
const sun=new T.DirectionalLight(0xffe6c6,6.1),rim=new T.DirectionalLight(0xffeedb,2.4)
sun.position.set(.32,-1,.54);rim.position.set(-1,.52,.33)
scene.add(sun,rim,new T.HemisphereLight(0xfff0da,0x997d6b,.68))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false
sun.castShadow=true;const resolution=innerWidth<700?1024:2048;sun.shadow.mapSize.set(resolution,resolution)
Object.assign(sun.shadow.camera,{left:-.87,right:.87,bottom:-.87,top:.87,near:.1,far:4});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.normalBias=.00048;sun.shadow.bias=-.00011
const mat=alloy(),ship=new T.Mesh(new T.BufferGeometry(),mat);ship.castShadow=ship.receiveShadow=true;scene.add(ship)
// Share the moving door transform between the PBR and shadow passes.
ship.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking})
ship.customDepthMaterial.onBeforeCompile=s=>{
 s.uniforms.deploy=mat.userData.aperture
 s.vertexShader='attribute float leaf;uniform float deploy;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y+=leaf*deploy;')
}
const names=['Obélisque','Oracle','Cathédrale','Couronne'],roles=['Forteresse · 1 400 m','Sanctuaire · 380 m','Vaisseau amiral · 8 km','Chantier mobile · 8 km']
const params=new URLSearchParams(location.search)
let elapsed=0,amount=0,dock=false
let k=0,yaw,tilt,zoom=1,sheet=params.has('six'),auto=false,open=false,drag,time=0
function resize(){
 renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2150000/innerWidth/innerHeight)))
 renderer.setSize(innerWidth,innerHeight,false);if(sheet)sheet=true;eye.aspect=innerWidth/innerHeight;eye.updateProjectionMatrix()
}
resize();onresize=resize
async function select(i){
 dock=false;$('#dock').classList.remove('on')
 k=i;amount=0;open=false;$('#open').classList.remove('on');yaw=[-.46,-.59,1.04,.59][k];tilt=[-.15,.1,.07,.13][k];zoom=1;time=0
 $('#notice').textContent='Construction de la coque…'
 try{
  const geo=await hull(k)
  if(i!==k)return
  ship.geometry=geo;renderer.shadowMap.needsUpdate=true
  $('h1').textContent=names[k];$('#role').textContent=roles[k];$('#trial').href='../?heg='+k
  Array.from($('#ships').children).forEach((b,j)=>b.classList.toggle('on',j===i))
  $('#notice').textContent='';document.body.dataset.ready=k
 }catch(e){$('#notice').textContent='Coque indisponible · recharge la page';console.error(e)}
}
names.forEach((s,i)=>{const b=document.createElement('button');b.textContent=s;b.onclick=()=>select(i);$('#ships').append(b)})
select(Math.min(3,Math.max(0,parseInt(params.get('v'))||0)))
function camera(c,y,p,d){
 c.up.set(0,0,1);c.position.set(Math.cos(y)*Math.cos(p),Math.sin(y)*Math.cos(p),Math.sin(p)).multiplyScalar(d);c.lookAt(0,0,0)
}
function grid(){
 renderer.clear()
 renderer.setScissorTest(true)
 const views=[[yaw,tilt],[0,0],[Math.PI/2,0],[Math.PI,0],[0,Math.PI/2],[0,-Math.PI/2]]
 const cols=innerWidth>innerHeight?3:2,W=innerWidth/cols,H=innerHeight/(6/cols)
 for(const [i,[y,p]] of views.entries()){
  const x=i%cols*W,z=innerHeight-(1+Math.floor(i/cols))*H
  renderer.setViewport(x,z,W,H);renderer.setScissor(x+1,z+1,W-2,H-2)
  camera(ortho,y,p,3)
  if(i>=4){ortho.up.set(1,0,0);ortho.lookAt(0,0,0)}
  const pos=ship.geometry.attributes.position
  const v=new T.Vector3(),inv=ortho.quaternion.clone().invert()
  let r=0
  for(let n=0;n<pos.count;n++){
   v.fromBufferAttribute(pos,n).applyQuaternion(inv)
   r=Math.max(r,Math.abs(v.x)*H/W,Math.abs(v.y))
  }
  r*=1.11
  Object.assign(ortho,{left:-r*W/H,right:r*W/H,top:r,bottom:-r})
  ortho.updateProjectionMatrix();renderer.render(scene,ortho)
 }
 renderer.setScissorTest(false)
}
function toggle(){sheet=!sheet;document.body.classList.toggle('sheet',sheet)}
document.body.classList.toggle('sheet',sheet)
$('#six').onclick=toggle
// View from outside each docking axis. Drag around its own target point.
const quays=[
 [.097,0,-.343,-.20,-.041,.51],
 [.038,0,.043,-.27,.05,.54],
 [.213,.058,-.026,1.18,.063,.335],
 [.00,.36,-.399,1.32,.086,.36]
]
let offsets=[0,0],closeZoom=1
$('#dock').onclick=e=>{
 dock=!dock;offsets=[0,0];closeZoom=1;time=0
 e.target.classList.toggle('on',dock)
}
cv.onpointerdown=e=>{if(sheet){toggle();return}drag=e;cv.setPointerCapture(e.pointerId);auto=false;$('#film').classList.remove('on')}
cv.onpointermove=e=>{if(drag){if(dock){
 offsets[0]+=(e.clientX-drag.clientX)*.004
 offsets[1]=Math.max(-1.3,Math.min(1.3,offsets[1]+(e.clientY-drag.clientY)*.004))
 drag=e;return
 }yaw+=(e.clientX-drag.clientX)*.009;tilt=Math.max(-1.54,Math.min(1.54,tilt+.009*(e.clientY-drag.clientY)));drag=e}}
cv.onlostpointercapture=()=>drag=null
cv.onwheel=e=>dock?closeZoom=Math.max(.7,Math.min(2,closeZoom*Math.exp(e.deltaY*.001))):zoom=Math.min(2,Math.max(.43,zoom*Math.exp(e.deltaY*.001)))
cv.ondblclick=()=>dock?closeZoom=closeZoom===1?.75:1:zoom=zoom===1?.59:1
$('#film').onclick=e=>{auto=!auto;e.target.classList.toggle('on',auto)}
$('#open').onclick=e=>{open=!open;e.target.classList.toggle('on',open)}
// View-dependent haze accumulated along a short camera ray through moving dust.
const fog=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 depthTest:false,depthWrite:false,transparent:true,uniforms:{clock:{value:0},gust:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform float clock,gust;
 float hash(vec2 p){return fract(sin(dot(mod(p,121.),vec2(71.4,19.5)))*21933.3);}
 float n(vec2 p){vec2 b=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 return mix(mix(hash(b),hash(b+vec2(1.,0.)),u.x),mix(hash(b+vec2(0.,1.)),hash(b+1.),u.x),u.y);}
 void main(){
 vec2 uv=v;float radius=length(v-.5);
 float plume=exp(-abs(radius-.27)*38.)*gust;
 uv+=normalize(v-.5+.0001)*plume*.02;
 vec2 ray=uv-vec2(.09,.79);float sum=0.;
 for(int i=0;i<5;i++){
  vec2 q=ray*(1.3+float(i)*.27)+vec2(clock*.013,float(i)*3.2);
  float d=n(q*3.)*.63+n(q*8.)*.27+n(q*30.)*.1;
  sum+=(1.-sum)*smoothstep(.38,.86,d)*.13;
 }
 float light=exp(-length(ray)*2.5);
 float noise=hash(gl_FragCoord.xy);
 gl_FragColor=vec4(mix(vec3(.94,.66,.38),vec3(.06,.046,.039),smoothstep(.4,.71,radius)),
 .02*noise+sum*(.095+.84*light)+.32*smoothstep(.43,.74,radius)+.12*plume);
 }`
}))
fog.frustumCulled=false;fog.renderOrder=10;scene.add(fog)
const fleet=new T.Group();scene.add(fleet)
// Flattened tenders with a recessed waist and transverse amber running lights.
const shuttle=new T.LatheGeometry([[0,-.5],[.09,-.5],[.13,-.45],[.132,-.39],[.115,-.38],[.115,-.32],[.144,-.31],[.167,-.06],[.149,.13],[.102,.34],[.083,.36],[.082,.4],[.058,.465],[0,.49]].map(([r,x])=>new T.Vector2(r,x)),16)
shuttle.rotateZ(-Math.PI/2);shuttle.scale(1,1.53,.81)
const skin=new T.MeshStandardMaterial({color:0x594b40,metalness:.45})
const lamp=new T.MeshBasicMaterial({color:0xffe59b})
for(let i=0;i<8;i++){
 const hull=new T.Mesh(shuttle,skin)
 const window=new T.Mesh(new T.BoxGeometry(.015,.232,.025),lamp);window.position.x=-.501
 hull.add(window);fleet.add(hull)
}
const pts=[]
for(let j=0;j<1750;j++)pts.push(Math.cos(j*2.35)*2.4,Math.sin(j*.33)*2.6,Math.cos(j*j)*2.3)
const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),new T.PointsMaterial({color:0xffdab0,size:.0028,transparent:true,opacity:.43,depthWrite:false}))
scene.add(dust)

function animate(dt){
 elapsed+=dt
 const previous=amount
 amount=Math.min(1,Math.max(0,amount+(open?1:-1)*dt*.6))
 const t=amount*amount*(3-2*amount)
 mat.userData.aperture.value=t*[.082,.022,.066,.094][k]
 if(Math.floor(previous*6)!==Math.floor(amount*6))renderer.shadowMap.needsUpdate=true
 dust.rotation.z=elapsed*.011
 fog.material.uniforms.clock.value=elapsed
 fog.material.uniforms.gust.value=4*t*(1-t)
 fleet.children.forEach((f,i)=>{
  const progress=(elapsed*.047+i*.127)%1
  const side=i%2?1:-1
  f.visible=i<2||t>.94
  f.scale.setScalar([.016,.028,.009,.01][k]*(i<2?1.32:1))
  const d=i<2?.53+.21*Math.sin(.11*elapsed+i):progress*.88
  if(k===0)f.position.set(.126+d,side*(i<2?.21:.041),-.368+.015*i)
  if(k===1)f.position.set(d-.26,side*.039,.011*i)
  if(k===2)f.position.set(.477+d,side*.019,-.029+.004*i)
  if(k===3)f.position.set(.009*i-.04,.397+d,side*.393)
  if(dock){
   // Keep the witness craft in the approach lane, away from the inspection camera.
   f.scale.multiplyScalar(.62)
   if(k===1)f.position.x=progress*.4-.21
   if(k===2&&i<2)f.position.set(.13+progress*.21,.128,-.017-i*.019)
   if(k===3&&i<2)f.position.set(side*.021,.394+.079*progress,-.389)
   if(k===0&&i<2)f.position.set(.14+.13*progress,side*.039,-.354-.024*i)
  }
  f.rotation.z=k===3?Math.PI/2:0
 })
}
let last=0
renderer.setAnimationLoop(ms=>{
 if(ms-last<(sheet||auto||drag||amount!==(open?1:0)?32:70)||!ship.geometry.boundingBox)return
 const dt=Math.min(.09,(ms-last)/1000);last=ms
 if(sheet){
  if(sheet!==ship.geometry){
   fleet.visible=dust.visible=fog.visible=false
   mat.userData.aperture.value=0;renderer.shadowMap.needsUpdate=true
   grid();sheet=ship.geometry
   renderer.shadowMap.needsUpdate=true
  }
  return
 }
 fleet.visible=dust.visible=fog.visible=true
 animate(dt)
 renderer.setViewport(0,0,innerWidth,innerHeight)
 if(auto)time+=dt
 if(dock){
  const [x,y,z,az,el,r]=quays[k]
  camera(eye,az+offsets[0]+.16*Math.sin(.28*time),el+offsets[1]+.045*Math.sin(.51*time),r*closeZoom*Math.max(1,.75/eye.aspect)*(1+.12*Math.sin(.22*time)))
  eye.position.add(new T.Vector3(x,y,z))
 }else camera(eye,yaw+.71*Math.sin(time*.23),tilt+.22*Math.sin(time*.38),Math.max(2.28,2.07/eye.aspect)*zoom*(.72+.28*Math.cos(time*.29)))
 renderer.render(scene,eye)
})
