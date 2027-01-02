const T=THREE,$=s=>document.querySelector(s),cv=$('canvas'),renderer=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true,preserveDrawingBuffer:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.1,80),bust=new T.Group()
scene.add(bust,new T.HemisphereLight(0xfffaf1,0xc3b3aa,1.56))
function light(color,power,x,y,z){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
}
light(0xffefdb,2.25,-3,5,3);light(0xffe6be,2.2,2,3,-4);light(0xcedbff,.47,3,1,1)
const brass=new T.MeshStandardMaterial({color:0xb88642,metalness:.48,roughness:.36})
const ivory=new T.MeshStandardMaterial({color:0xe1caaa,roughness:.83})
const dark=new T.MeshStandardMaterial({color:0x49362c})
const bodice=new T.MeshStandardMaterial()
function lathe(points,material,parent=bust,depth=1){
 const obj=new T.Mesh(new T.LatheGeometry(points.map(p=>new T.Vector2(...p)),72),material)
 obj.scale.z=depth;parent.add(obj);return obj
}
lathe([[0,.12],[.32,.19],[.48,.35],[.508,.57],[.444,.83],[.39,1.04],[.446,1.29],[.567,1.58],[.58,1.74],[.645,1.97],[.63,2.04],[.55,2.08],[.26,2.16],[.208,2.21],[.193,2.39],[0,2.4]],ivory,bust,.79)
lathe([[.41,1.02],[.434,1.19],[.49,1.35],[.56,1.52],[.59,1.68],[.601,1.8],[.582,1.815]],bodice,bust,.845)
lathe([[.595,1.78],[.601,1.81],[.582,1.82]],brass,bust,.85)
for(const s of [-1,1]){
 const strap=new T.CatmullRomCurve3([[-.38,1.775],[-.40,1.985],[-.235,2.105],[0,2.134],[.235,2.105],[.40,1.985],[.38,1.775]].map(([z,y])=>new T.Vector3(s*.366,y,z)))
 const obj=new T.Mesh(new T.TubeGeometry(strap,40,.041,12),bodice);bust.add(obj)
}
const shadow=document.createElement("canvas");shadow.width=shadow.height=256
const ctx=shadow.getContext('2d'),grad=ctx.createRadialGradient(128,128,0,128,128,128)
grad.addColorStop(0,'#492d1bc9');grad.addColorStop(.4,'#57362042');grad.addColorStop(1,'#57362000')
ctx.fillStyle=grad;ctx.fillRect(0,0,256,256)
const floor=new T.Mesh(new T.PlaneGeometry(5.4,4.6),new T.MeshBasicMaterial({map:new T.CanvasTexture(shadow),transparent:true}))
floor.rotation.x=-Math.PI/2;floor.position.y=-1.702;scene.add(floor)
const palette={'Pétrole':'#176363','Garance':'#a02e37','Minuit':'#283552','Ocre':'#b96c21','Prune':'#663c63'}
const state={cut:0,fabric:0,inner:3,dye:palette.Pétrole,print:0,trim:0,extra:0,lining:false,length:216,flare:87,panels:8,joined:true,wind:18,elastic:20,spin:0,walk:0,collision:true}
let parts=[],yaw=.36,angle=0,clock=0,paused=false,grab=null,drag=null,blast=0,twirl=0,predictor=null,wire=false
const straps=bust.children.slice(1)
function group(parent,x,y,z){
 const o=new T.Group();parent.add(o);o.position.set(x,y,z);return o
}
function orb(parent,m,x,y,z,w,h,d){
 const o=new T.Mesh(new T.SphereGeometry(1,28,18),m)
 parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,d);return o
}
orb(bust,ivory,0,2.685,.02,.287,.397,.302)
lathe([[.208,2.28],[.21,2.32]],brass)
const coat=lathe([[.423,1.01],[.454,1.25],[.58,1.57],[.622,1.79],[.671,1.99],[.58,2.1],[.226,2.19],[.227,2.26]],bodice,bust,.86)
const hips=lathe([[0,.077],[.32,.105],[.467,.202],[.525,.46],[.525,.59],[.42,1.06]],bodice,bust,.85)
const liner=new T.MeshStandardMaterial({color:0x302a2b,side:T.DoubleSide})
const tunic=lathe([[0,.05],[.532,.05],[.522,.54],[.451,1.08]],liner,bust,.89)
const limbs=[-1,1].map(s=>{
 const arm=group(bust,s*.639,1.94,0),elbow=group(arm,0,-.725,0)
 arm.rotation.z=s*.31
 orb(arm,ivory,0,0,0,.138,.14,.14)
 lathe([[.086,-.72],[.132,-.23],[.138,0]],ivory,arm)
 const sleeve=lathe([[.147,-.61],[.173,-.26],[.174,0],[.12,.126],[0,.16]],bodice,arm)
 orb(elbow,brass,0,0,0,.092,.094,.092)
 lathe([[.058,-.6],[.103,-.154],[.081,-.04]],ivory,elbow)
 orb(elbow,ivory,0,-.71,0,.077,.159,.091)
 const hip=group(bust,s*.225,.62,0),knee=group(hip,0,-1.08,0)
 lathe([[.116,-1.08],[.176,-.42],[.191,0]],ivory,hip)
 orb(knee,brass,0,0,0,.12,.12,.12)
 lathe([[.073,-1.14],[.129,-.33],[.108,0]],ivory,knee)
 orb(knee,dark,0,-1.145,.082,.113,.091,.215)
 const cuff=lathe([[.144,-.655],[.153,-.59]],liner,arm)
 const lower=lathe([[.093,-.57],[.125,-.15],[.114,0],[.14,.175]],bodice,elbow)
 const braid=lathe([[.096,-.555],[.098,-.515]],brass,elbow)
 const boot=lathe([[.118,-1.155],[.143,-.47],[.16,-.44],[.144,-.052]],liner,knee)
 return {s,arm,elbow,hip,knee,sleeve,cuff,lower,braid,boot}
})
const details=group(bust,0,0,0)
function tailor(){
 const {cut,extra,trim}=state
 for(const o of details.children)o.geometry.dispose()
 details.clear()
 coat.visible=cut>=3;hips.visible=cut===4
 for(const o of straps)o.visible=!coat.visible
 tunic.visible=cut===5||cut===6
 for(const l of limbs){
  l.sleeve.visible=l.cuff.visible=coat.visible
  l.lower.visible=l.braid.visible=cut===5
  l.boot.visible=tunic.visible
 }
 if(coat.visible)for(const s of [-1,1]){
  const lapel=new T.BufferGeometry(),pts=[[.018,2.184,.21],[.23,2.17,.22],[.355,2.015,.539],[.213,1.979,.585],[.305,1.903,.556],[.024,cut===5?1.52:1.923,.587],[.025,2.06,.549]]
  lapel.setFromPoints(pts.map(([x,y,z])=>new T.Vector3(s*x,y,z)))
  lapel.setIndex([0,1,6,6,1,2,6,2,3,6,3,5,3,4,5]);lapel.computeVertexNormals()
  details.add(new T.Mesh(lapel,liner))
 }
 if(extra<=1)lathe([[.452,1.025],[.46,1.115]],dark,details)
 if(extra===0)orb(details,brass,0,1.069,.463,.081,.053,.019)
 if(extra===1){
  for(const s of [-1,1])orb(details,bodice,s*.126,1.08,.472,.134,.084,.046).rotation.z=s*.27
  orb(details,brass,0,1.08,.495,.046,.048,.045)
 }
 if(extra===2)for(let k=0;k<7;k++)orb(details,brass,.32+.05*Math.sin(k*tau/7),1.68+.05*Math.cos(k*tau/7),.444,.026,.041,.025).rotation.z=-k*tau/7
 const at=(x,t)=>new T.Vector3(x,1.135+t*.634,.39+.134*Math.sin(t*1.67))
 if(trim===0)for(let i=0;i<6;i++)orb(details,brass,...at(0,i/5).toArray(),.028,.028,.016)
 if(trim===1)for(let i=0;i<=36;i++)orb(details,brass,...at(.009*(i%2),i/36).toArray(),.021,.009,.009)
 if(trim===2)for(const s of [-1,1])for(let i=0;i<6;i++)
  details.add(new T.Mesh(new T.TubeGeometry(new T.LineCurve3(at(s*.087,i/6),at(-s*.087,(i+1)/6)),4,.009,6),brass))
}
function weave(m,dye,under){
 const c=document.createElement('canvas');c.width=2048;c.height=1024
 const g=c.getContext('2d')
 g.fillStyle=dye;g.fillRect(0,0,2048,1024)
 for(let i=0;i<2048;i+=3){g.fillStyle='#ffedd815';g.fillRect(i,0,1,1024);g.fillStyle='#180c0a1c';g.fillRect(0,i,2048,1)}
 if(!under&&state.print===0){
 g.fillStyle='#e3bc76'
 for(const y of [936,943,994,1007])g.fillRect(0,y,2048,y===994?6:2)
 for(let i=0;i<48;i++){
  const x=2048*(i+.5)/48
  g.save();g.translate(x,969);g.rotate(Math.PI/4);g.strokeStyle='#edc680';g.lineWidth=2;g.strokeRect(-12,-12,24,24);g.fillRect(-4,-4,8,8);g.restore()
  if(i%2)continue
  for(let j=0;j<7;j++){
   g.save();g.translate(x+42.667*(j%2),875-j*121);g.fillStyle='#f9d99d8f'
   for(let k=0;k<4;k++){g.rotate(Math.PI/2);g.beginPath();g.ellipse(0,5,1.6,4,0,0,7);g.fill()}
   g.restore()
  }
 }
 }else if(!under){
  for(let y=0;y<1024;y+=64){
   g.fillStyle='#ffe2aa99'
   if(state.print===4)g.fillRect(0,y,2048,21)
   if(state.print===2){
    g.fillStyle='#120f2577';g.fillRect(0,y,2048,24);g.fillRect(y*2,0,45,1024)
    g.fillStyle='#ffcb82';g.fillRect(0,y+32,2048,2);g.fillRect(y*2+62,0,4,1024)
   }
   if(state.print===3)for(let x=64;x<2048;x+=128){
    g.save();g.translate(x+y%128,y+32)
    for(let i=0;i<5;i++){g.rotate(tau/5);g.beginPath();g.ellipse(0,10,6,9,0,0,tau);g.fill()}
    g.restore()
   }
  }
 }
 if(m===fabrics[6]){
  g.globalCompositeOperation='destination-out';g.fillStyle='black'
  for(let y=8;y<1024;y+=16)for(let x=8;x<2048;x+=32){g.beginPath();g.ellipse(x+y%32,y,9,5,0,0,tau);g.fill()}
 }
 if(m===fabrics[8]){
  g.strokeStyle='#ffffff35'
  for(let i=-1024;i<2048;i+=6){g.beginPath();g.moveTo(i,0);g.lineTo(i+1024,1024);g.stroke()}
 }
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const sheer=m===fabrics[7]
 return new T.MeshPhysicalMaterial({map,side:T.DoubleSide,roughness:m.rough,wireframe:wire,
  sheen:m===fabrics[4]?.88:.13,sheenColor:new T.Color(dye),alphaTest:m===fabrics[6]?.45:0,
  transparent:sheer,opacity:sheer?.66:1,depthWrite:!sheer})
}
function paint(){
 const mats=new Map()
 for(const c of parts){
  c.m=fabrics[c.under?state.inner:state.fabric]
  if(c.mesh.material){c.mesh.material.map?.dispose();c.mesh.material.dispose()}
  if(!mats.has(c.under))mats.set(c.under,weave(c.m,c.under?'#dfb786':state.dye,c.under))
  c.mesh.material=mats.get(c.under)
 }
 bodice.color.set(state.dye);bodice.roughness=fabrics[state.fabric].rough
}
function reset(){
 for(const {mesh} of parts){scene.remove(mesh);mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose()}
 parts=[];grab=drag=null;angle=clock=blast=twirl=0
 tailor()
 const mobile=innerWidth<720
 for(const leg of state.cut===4?[-1,1]:[0]){
  let inner=null
  for(const under of state.lining&&!leg?[true,false]:[false]){
   const c=new Cloth(state,leg?24:mobile?48:72,mobile?19:26,leg,under)
   const {nx,h}=c,cols=c.cols=nx+Number(!c.open),uv=[],idx=[],g=new T.BufferGeometry()
   for(let j=0;j<=h;j++)for(let i=0;i<cols;i++){
    uv.push(i/(cols-1),1-j/h)
    const k=j*cols+i
    if(j<h&&i<nx&&!c.skip(i))idx.push(k,k+cols,k+1,k+1,k+cols,k+cols+1)
   }
   g.setAttribute('position',new T.BufferAttribute(new Float32Array(3*(h+1)*cols),3))
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx)
   c.mesh=new T.Mesh(g,null);c.mesh.frustumCulled=false;scene.add(c.mesh);parts.push(c)
   c.inner=inner;inner=c
  }
 }
 paint();pose(0);draw()
}
function pose(stride){
 bust.rotation.y=angle
 for(const {s,arm,elbow,hip,knee} of limbs){
  hip.rotation.x=-s*Math.asin(stride)
  knee.rotation.x=Math.max(0,s*Math.cos(clock*5))*(state.walk?.21:0)
  arm.rotation.x=stride*s*.9;elbow.rotation.x=-.19+.45*stride*s
 }
 for(const c of parts)c.prepare(angle,stride)
}
function draw(){
 for(const c of parts){
  const g=c.mesh.geometry,pos=g.attributes.position,{cols,nx,p}=c
  for(let j=0;j<=c.h;j++){
   pos.array.set(p.subarray(j*nx*3,(j+1)*nx*3),j*cols*3)
   if(!c.open)pos.array.set(p.subarray(j*nx*3,j*nx*3+3),(j*cols+nx)*3)
  }
  pos.needsUpdate=true;g.computeVertexNormals();g.computeBoundingSphere()
  const norm=g.attributes.normal.array
  if(!c.open)for(let j=0;j<=c.h;j++)for(let d=0;d<3;d++){
   const a=j*cols*3+d,b=a+nx*3
   norm[a]=norm[b]=(norm[a]+norm[b])*.5
  }
 }
 const dist=Math.max(state.flare>110?11.2:10.55,5.25/camera.aspect)
 camera.position.set(dist*Math.sin(yaw),1.72,dist*Math.cos(yaw));camera.lookAt(0,.68,0)
 renderer.render(scene,camera)
}
function resize(){
 const w=cv.clientWidth,h=cv.clientHeight
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();draw()
}
const ray=new T.Raycaster(),plane=new T.Plane(),contact=new T.Vector3()
function pointer(e){
 const r=cv.getBoundingClientRect()
 ray.setFromCamera(new T.Vector2((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height),camera)
}
cv.onpointerdown=e=>{
 if(drag)return
 cv.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX}
 pointer(e)
 const hit=ray.intersectObjects(parts.map(c=>c.mesh))[0]
 if(!hit)return
 const cloth=parts.find(c=>c.mesh===hit.object),k=hit.face.a,j=Math.floor(k/cloth.cols)
 if(j<1)return
 plane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new T.Vector3()),hit.point)
 const a=cloth.index(k%cloth.cols,j)
 grab={cloth,a,target:hit.point.toArray(),anchor:new T.Vector3().fromArray(cloth.p,a)}
}
function constrain(){
 for(const c of parts)c.solve(c.m,state.elastic,grab,c.inner)
 if(state.collision)contacts(parts)
}
cv.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 if(grab){
  pointer(e)
  if(ray.ray.intersectPlane(plane,contact))grab.target=contact.sub(grab.anchor).clampLength(0,1.22).add(grab.anchor).toArray()
  if(paused){constrain();draw()}
 }else{yaw-=(e.clientX-drag.x)*.009;drag.x=e.clientX;draw()}
}
cv.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=grab=null}
$('#pause').onclick=()=>{paused=!paused;$('#pause').textContent=paused?'Reprendre':'Pause'}
$('#gust').onclick=()=>{if(paused)$('#pause').click();blast=1}
$('#turn').onclick=()=>{if(paused)$('#pause').click();twirl=2.4}
$('#mesh').onclick=e=>{
 wire=!wire;e.target.setAttribute('aria-pressed',wire)
 for(const c of parts)c.mesh.material.wireframe=wire
 draw()
}
$('#reset').onclick=()=>{yaw=.36;state.spin=0;sync();reset()}
function fallback(){
 predictor=null;$('#gpu').checked=false;$('#engine').textContent='WebGPU indisponible · calcul CPU'
}
let cached
$('#gpu').onchange=async e=>{
 const box=e.target
 if(!box.checked){predictor=null;$('#engine').textContent='Simulation CPU';return}
 box.disabled=true
 try{
  cached??=await createPredictor();predictor=cached
  $('#engine').textContent='Forces sur GPU · contacts sur CPU'
 }catch{fallback()}finally{box.disabled=false}
}
let previous=0,acc=0
async function loop(now){
 const dt=Math.min(.05,(now-previous)/1000);previous=now
 if(!paused&&!document.hidden){
  acc+=dt
  const render=acc>=1/60
  while(acc>=1/60){
   clock+=1/60;acc-=1/60
   angle+=(state.spin*.05+(state.walk===2?.86:0)+5.236*Math.sin(Math.PI*twirl/2.4)**2)/60
   pose(state.walk?.239*Math.sin(5*clock):0)
   const wind=state.wind*.085+17*Math.sin(Math.PI*blast)**2,list=parts
   if(predictor)try{await predictor(list,clock,wind)}catch{cached=null;fallback()}
   if(list!==parts)break
   if(!predictor)for(const c of list)c.predict(clock,wind,c.m)
   constrain()
   blast=Math.max(0,blast-1/60);twirl=Math.max(0,twirl-1/60)
  }
  if(render)draw()
 }
 requestAnimationFrame(loop)
}
addEventListener('resize',resize)
