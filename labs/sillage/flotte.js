import {alloy} from './alloy.js'
const ships=[
 ['isthme','Isthme','Porte-escadre','Union',624,18,'8 canons doubles','Deux hangars latéraux'],
 ['vesper','Vesper','Interdicteur','Essaim',392,7,'Bombe à singularité','Réacteur annulaire'],
 ['ecarlate','Écarlate','Croiseur','Dominion',448,10,'Canon axial et 4 tourelles doubles','Batteries de flanc'],
 ['salve','Salve','Corvette','Dominion',216,5,'16 silos et 2 canons','Magasins blindés']
]
const $=s=>document.querySelector(s), canvas=$('canvas'),T=THREE
let selected=0,other=1,dual=false,revision=0
let yaw,pitch,zoom,renderer
const camera=new T.PerspectiveCamera(36,1,.05,160)
camera.up.set(0,0,1)
const scene=new T.Scene()
scene.add(new T.HemisphereLight(0xfff4ec,0x899bd5,1.36))
for(const [x,y,z,c,p] of [[-5,4,8,0xffe6c6,3],[6,-4,2,0x96d5ff,2],[-2,-7,-3,0xff9070,1.85]]){
 const light=new T.DirectionalLight(c,p)
 light.position.set(x,y,z);scene.add(light)
 if(x===-5){
  light.castShadow=true
  light.position.multiplyScalar(2)
  Object.assign(light.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:1,far:42})
  light.shadow.camera.updateProjectionMatrix()
  light.shadow.mapSize.setScalar(innerWidth<700?768:1536)
  light.shadow.normalBias=.019;light.shadow.bias=-.00015
 }
}
const stars=new T.BufferGeometry(),dots=[]
for(let i=0;i<3800;i++)dots.push(...new T.Vector3().randomDirection().multiplyScalar(110).toArray())
stars.setAttribute('position',new T.Float32BufferAttribute(dots,3))
const starField=new T.Points(stars,new T.PointsMaterial({color:0xbacdee,size:.18}))
scene.add(starField)
const cache=new Map()
async function model(i){
 const response=await fetch(ships[i][0]+'.json')
 if(!response.ok)throw Error(response.status)
 const palette=(i===1?[0x21172e,0x372551,0xa04379,0x37ffda,0xa158cf,0x59477d]:
 [0x18202c,i===0?0x16737a:0xbf2234,0xc3894c,0x97eaff,0xd1cdc0,0x8293a4]).map(alloy)
 const root=new T.Group()
 for(const [tag,m,v,f] of await response.json()){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setIndex(f);g.computeVertexNormals()
  const mesh=new T.Mesh(g,palette[m]);mesh.castShadow=mesh.receiveShadow=true;mesh.name=tag;root.add(mesh)
 }
 const bounds=new T.Box3().setFromObject(root)
 root.position.copy(bounds.getCenter(new T.Vector3())).negate()
 root.userData.length=bounds.max.y-bounds.min.y
 return root
}
let roots=[]
function draw(){
 if(!renderer)return
 const w=canvas.clientWidth,h=canvas.clientHeight
 const size=renderer.getSize(new T.Vector2())
 if(size.x!==w||size.y!==h)renderer.setSize(w,h,false)
 renderer.setScissorTest(false);renderer.clear()
 renderer.setScissorTest(true)
 const vertical=dual&&w<h*1.22
 const width=dual&&!vertical?w/2:w,height=vertical?h/2:h
 camera.clearViewOffset();if(vertical)camera.setViewOffset(width,height,0,14,width,height)
 camera.aspect=width/height;camera.updateProjectionMatrix()
 roots.forEach((root,i)=>{
  const x=vertical?0:i*width,y=vertical?(1-i)*height:0
  renderer.setViewport(x,y,width,height);renderer.setScissor(x,y,width,height)
  // Equal metres per pixel in both viewports, independent of authoring units.
  const length=ships[i?other:selected][4]
  const distance=root.userData.length*(dual?2.16*Math.max(ships[selected][4],ships[other][4])/length:1.88)/Math.min(1,camera.aspect)/zoom
  camera.position.set(Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)).multiplyScalar(distance)
  camera.lookAt(0,0,0)
  scene.add(root);renderer.render(scene,camera);scene.remove(root)
 })
 $('#labels').classList.toggle('stack',vertical)
}
function sheet(i,second){
 const [,name,role,faction,length,hp,weapon,equipment]=ships[i]
 const title=second?'<select aria-label="Second vaisseau">'+ships.map((s,k)=>k===selected?'':'<option value="'+k+'" '+(i===k?'selected':'')+'>'+s[1]+'</option>').join('')+'</select>':'<h2>'+name+'</h2>'
 return '<article>'+title+'<small>'+faction+' · '+role+'</small><dl>'+
 [['Longueur',length+' m'],['Coque',hp+' PV'],['Armement',weapon],['Équipement',equipment],['Statut',i<2?'Prototype':'Jouable dans Dominion']].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></article>'
}
async function show(){
 const ticket=++revision
 document.body.classList.toggle('dual',dual)
 $('#compare').setAttribute('aria-pressed',dual)
 $('#compare').textContent=dual?'Vue solo':'Comparer'
 document.querySelectorAll('nav button').forEach((b,k)=>b.setAttribute('aria-pressed',selected===k))
 $('#sheets').innerHTML=sheet(selected,false)+(dual?sheet(other,true):'')
 if(dual)$('select').onchange=e=>{other=Number(e.target.value);show()}
 const ids=dual?[selected,other]:[selected]
 $('#labels').innerHTML=ids.map(i=>'<b>'+ships[i][1]+'</b>').join('')
 roots=[];draw()
 $('output').textContent='Ouverture du hangar…'
 try{
  if(!renderer)throw Error('WebGL')
  const result=await Promise.all(ids.map(i=>{
   if(!cache.has(i))cache.set(i,model(i).catch(e=>{cache.delete(i);throw e}))
   return cache.get(i)
  }))
  if(ticket!==revision)return
  roots=result;draw();$('output').textContent=''
 }catch(e){
  if(ticket===revision)$('output').textContent=renderer?'Modèle indisponible · réessaie':'Vue 3D indisponible · WebGL requis'
 }
}
ships.forEach((s,i)=>{
 const b=document.createElement('button')
 b.innerHTML=s[1]+'<small>'+s[2]+'</small>'
 b.onclick=()=>{if(other===i)other=selected;selected=i;show()}
 $('#list').append(b)
})
$('#compare').onclick=()=>{dual=!dual;show()}
const neutral=new T.MeshStandardMaterial({color:0xb6b9bf,roughness:.72,flatShading:true,side:T.DoubleSide})
$('#clay').onclick=()=>{
 scene.overrideMaterial=scene.overrideMaterial?null:neutral
 $('#clay').setAttribute('aria-pressed',!!scene.overrideMaterial)
 starField.visible=!scene.overrideMaterial
 scene.background=scene.overrideMaterial?new T.Color(0x263344):null
 draw()
}
function reset(){yaw=.63;pitch=.46;zoom=1;draw()}
function scale(f){zoom=Math.max(.56,Math.min(3.2,zoom*f));draw()}
function rotate(x,y){yaw-=x*.01;pitch=Math.max(-1.54,Math.min(1.54,pitch+y*.01));draw()}
$('#reset').onclick=reset
$('#plus').onclick=()=>scale(1.2)
$('#minus').onclick=()=>scale(1/1.2)
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001))}
canvas.onkeydown=e=>{
 const delta={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,10],ArrowDown:[0,-10]}[e.key]
 if(delta){e.preventDefault();rotate(...delta)}
}
const touches=new Map()
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)}
canvas.onpointermove=e=>{
 const old=touches.get(e.pointerId)
 if(!old)return
 touches.set(e.pointerId,e)
 if(touches.size===1)rotate(e.clientX-old.clientX,e.clientY-old.clientY)
 if(touches.size===2){
  const b=[...touches.values()].find(p=>p.pointerId!==e.pointerId)
  const d=a=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)
  if(d(old)>1)scale(d(e)/d(old))
 }
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>touches.delete(e.pointerId)
try{
 renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 renderer.setPixelRatio(Math.min(1.75,devicePixelRatio))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.setClearColor(0,0);renderer.autoClear=false
}catch{}
reset();show()
new ResizeObserver(draw).observe(canvas)
canvas.addEventListener('webglcontextrestored',draw)
