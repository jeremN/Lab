import {retro} from './retro.js'
import {buildHull} from './dockyard.js'
const ships=[
 ['isthme','Isthme','Porte-escadre','Union',624,18,'8 canons doubles','Deux hangars latéraux'],
 ['vesper','Vesper','Frégate furtive','Essaim',392,7,'Accélérateur axial','Échangeurs internes'],
 ['ecarlate','Écarlate','Croiseur','Dominion',448,10,'Canon axial et 4 tourelles doubles','Batteries de flanc'],
 ['salve','Salve','Corvette','Dominion',216,5,'16 silos et 2 canons','Magasins blindés']
]
for(const variant of ['B','C']){
 for(const [id,title,...spec] of ships.slice(2,4))ships.push([id+'-'+variant.toLowerCase(),title+' '+variant,...spec])
}
for(const variant of ['A','B','C']){
 ships.push(['ecarlate-ii-'+variant.toLowerCase(),'Écarlate II '+variant,...ships[2].slice(2)])
}
ships.push(['palan','Palan','Transporteur','Union',336,6,'Aucun','4 citernes sur berceaux'])
const family=i=>i===11?4:i<2?i:i>=8?2:2+i%2
const variantOf=i=>i>=8?i-8:Math.floor((i-2)/2)
const $=s=>document.querySelector(s), canvas=$('canvas'),T=THREE
let selected=0,other=1,dual=false,revision=0
let yaw,pitch,zoom,renderer,detail=null
// Local targets follow the same drawing stations as the Blender generators.
const closeups=[
 {id:'anneau',view:'anneau',hull:'vesper',at:[-51,395-505,27],unit:9/790,yaw:2.27,pitch:1.04,zoom:2.7},
 {id:'ailettes',view:'ailettes',hull:'vesper',at:[-117,395-738,0],unit:9/790,yaw:4.24,pitch:.21,zoom:3.85},
 {id:'tranchant',view:'tranchant',hull:'ecarlate-ii-c',at:[-17,435-167,-14],unit:12.2/870,yaw:2.33,pitch:.10,zoom:1.75},
 {id:'fourche',view:'fourche',hull:'ecarlate-ii-c',at:[0,435-798,-132],unit:12.2/870,yaw:4.08,pitch:.17,zoom:3.25},
 {id:'hangars',view:'hangars',hull:'isthme',at:[-124,420-481,0],unit:13/840,yaw:2.79,pitch:.044,zoom:2.57},
 {id:'pistes',view:'pistes',hull:'isthme',at:[0,420-480,42],unit:13/840,yaw:1.96,pitch:.97,zoom:1.66},
 {id:'biseau',view:'biseau',hull:'ecarlate-ii-b',at:[-30,445-126,0],unit:12.2/890,yaw:2.22,pitch:-.12,zoom:2.72},
 {id:'passerelle',view:'passerelle',hull:'ecarlate-ii-b',at:[0,445-686,99],unit:12.2/890,yaw:2.37,pitch:.23,zoom:3.05},
 {id:'etrave',view:'etrave',hull:'ecarlate-ii-a',at:[-9,436-106,0],unit:12.2/818,yaw:2.08,pitch:-.086,zoom:2.54},
 {id:'verins',view:'verins',hull:'ecarlate-ii-a',at:[-21,436-98,0],unit:12.2/818,yaw:2.79,pitch:.10,zoom:4.15},
 {id:'dock',view:'cale',hull:'ecarlate-b',at:[-96,432-560,-1],unit:12.2/818,yaw:2.96,pitch:.12,zoom:2.88},
 {id:'lame',view:'lame',hull:'ecarlate-c',at:[-12,435.5-105,-10],unit:12.1/811,yaw:2.32,pitch:.028,zoom:1.86},
 {id:'radiateurs',view:'radiateurs',hull:'ecarlate-c',at:[-18,435.5-705,0],unit:12.1/811,yaw:3.47,pitch:.17,zoom:2.88}
]
const camera=new T.PerspectiveCamera(36,1,.05,380)
camera.up.set(0,0,1)
const scene=new T.Scene()
scene.add(new T.HemisphereLight(0xfff4ec,0x899bd5,1.36))
for(const [x,y,z,c,p] of [[5,7,6,0xffe0b7,4.2],[-2,-8,3,0xb7d8ff,4.4],[-6,1,3,0xffe0c8,.89]]){
 const light=new T.DirectionalLight(c,p)
 light.position.set(x,y,z);scene.add(light)
 if(x===5){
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
let roots=[],burn=false,animation=0
// No surfaces move during an exhaust preview. Keep the opaque image and
// depth until the view changes. Jets still occlude correctly at grazing angles.
let plate,copy,viewKey,shadowRoot
function drawPreview(w,h){
 if(!plate){
  plate=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),samples:2})
  copy=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms:{picture:{value:plate.texture},depth:{value:plate.depthTexture}},
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`
    varying vec2 v;
    uniform sampler2D picture,depth;
    void main(){
     gl_FragColor=texture2D(picture,v);
     gl_FragDepth=texture2D(depth,v).x;
     #include <colorspace_fragment>
    }`
  }))
  copy.frustumCulled=false
 }
 const key=[selected,w,h,yaw,pitch,zoom,detail?.id].join('/')
 if(key!==viewKey){
  plate.setSize(w,h)
  renderer.setRenderTarget(plate)
  renderer.clear()
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  viewKey=key
 }
 renderer.render(copy,camera)
 camera.layers.set(1)
 renderer.render(scene,camera)
 camera.layers.set(0)
}
function animate(){
 animation=0
 draw()
}
$('#retro').onclick=()=>{
 if(!burn&&scene.overrideMaterial)$('#clay').click()
 burn=!burn
 $('#retro').setAttribute('aria-pressed',burn)

 draw()
}

function draw(){
 if(!renderer)return
 const firing=burn&&selected!==0&&!scene.overrideMaterial
 const preview=firing&&!dual&&renderer.capabilities.isWebGL2
 if(!preview&&plate){
  plate.dispose();copy.geometry.dispose();copy.material.dispose()
  plate=copy=viewKey=null
 }
 if(firing&&!animation&&roots.length)animation=requestAnimationFrame(animate)
 const w=canvas.clientWidth,h=canvas.clientHeight
 const size=renderer.getSize(new T.Vector2())
 if(size.x!==w||size.y!==h)renderer.setSize(w,h,false)
 renderer.setScissorTest(false);renderer.clear()
 renderer.setScissorTest(true)
 const vertical=dual&&w<h*1.22
 const width=dual&&!vertical?w/2:w,height=vertical?h/2:h
 camera.clearViewOffset();if(vertical)camera.setViewOffset(width,height,0,14,width,height)
 camera.fov=selected>=2?(dual?24:selected===6&&!detail?28:selected===9&&!detail?30:selected===8&&!detail?39:ships[selected][0].startsWith('ecarlate')?14:17):36
 camera.aspect=width/height;camera.updateProjectionMatrix()
 const metres=i=>ships[i?other:selected][4]
 const fov=Math.atan(Math.min(1,camera.aspect)*Math.tan(camera.fov*Math.PI/360))
 const fit=Math.max(...roots.map((r,i)=>metres(i)*r.userData.radius/r.userData.length))
 roots.forEach((root,i)=>{
  const x=vertical?0:i*width,y=vertical?(1-i)*height:0
  renderer.setViewport(x,y,width,height);renderer.setScissor(x,y,width,height)
  // Equal metres per pixel in both viewports, independent of authoring units.
  const length=metres(i)
  const distance=(firing&&selected===11?1.46:firing&&selected===1?1.21:1)*fit*root.userData.length/length*(dual?1.26:selected>=2?1.063:1.16)/Math.sin(fov)/zoom
  camera.position.set(Math.cos(yaw)*Math.cos(pitch),Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch)).multiplyScalar(distance)
  const target=new T.Vector3()
  if(detail)target.fromArray(detail.at).multiplyScalar(detail.unit).add(root.position)
  camera.position.add(target)
  camera.lookAt(target)
  root.userData.retro(performance.now()/1000,firing?1:0)
  scene.add(root)
  renderer.shadowMap.autoUpdate=false
  renderer.shadowMap.needsUpdate=shadowRoot!==root
  shadowRoot=root
  if(preview)drawPreview(canvas.width,canvas.height)
  else{
   camera.layers.enable(1)
   renderer.render(scene,camera)
   camera.layers.set(0)
  }
  scene.remove(root)
 })
 $('#labels').classList.toggle('stack',vertical)
}
function sheet(i,second){
 const [,name,role,faction,length,hp,weapon,equipment]=ships[i]
 const title=second?'<select aria-label="Second vaisseau">'+ships.map((s,k)=>k===selected?'':'<option value="'+k+'" '+(i===k?'selected':'')+'>'+s[1]+'</option>').join('')+'</select>':'<h2>'+name+'</h2>'
 return '<article>'+title+'<small>'+faction+' · '+role+'</small><dl>'+
 [['Longueur',length+' m'],['Coque',hp+' PV'],['Armement',weapon],['Équipement',ships[i][0]==='ecarlate-b'?'Cale et grue de bâbord':ships[i][0]==='ecarlate-c'?'Lame et radiateurs':equipment],['Statut',i<2||i===11?'Prototype':'Jouable dans Dominion']].map(([label,value])=>'<div><dt>'+label+'</dt><dd>'+value+'</dd></div>').join('')+'</dl></article>'
}
async function show(){
 const ticket=++revision
 document.body.classList.toggle('dual',dual)
 $('#compare').setAttribute('aria-pressed',dual)
 $('#compare').textContent=dual?'Vue solo':'Comparer'
 document.querySelectorAll('nav button').forEach((b,k)=>b.setAttribute('aria-pressed',family(selected)===k))
 const prototype=selected===1||selected===11
 $('#variants').hidden=selected===0
 for(const button of document.querySelectorAll('#variants button:not(#retro)'))button.hidden=prototype
 $('#retro').textContent=prototype?'Poussée':'Rétros'
 $('#series').hidden=family(selected)!==2
 document.querySelectorAll('#series button').forEach((b,k)=>{
  b.setAttribute('aria-pressed',k===Number(selected>=8))
  b.onclick=()=>choose(k?8+variantOf(selected):2+2*variantOf(selected))
 })
 const hull=ships[selected][0]
 $('#dock').hidden=dual||hull!=='ecarlate-b'
 $('#lance').hidden=dual||hull!=='ecarlate-c'
 $('#flagship').hidden=dual||hull!=='ecarlate-ii-a'
 $('#chisel').hidden=dual||hull!=='ecarlate-ii-b'
 for(const c of closeups.slice(0,6))$('#'+c.id).hidden=dual||hull!==c.hull
 for(const id of ['explore','command'])$('#'+id).hidden=!prototype
 $('#explore').href='index.html?coque='+hull+'#escale'
 $('#command').href='tactique.html?coque='+hull
 $('#concept').href='concepts/'+hull+'.png'
 $('#planche').textContent='Modèle 3D · 6 vues'
 $('#planche').href='planches/'+ships[selected][0]+'.webp'
 $('#dominion').href='dominion.html'+(selected>=2&&selected!==11?'#'+ships[selected][0]:'')
 document.querySelectorAll('#variants button:not(#retro)').forEach((b,k)=>{
  const index=selected>=8?8+k:family(selected)+2*k
  b.setAttribute('aria-pressed',selected===index)
  b.onclick=()=>choose(index)
 })
 $('#sheets').innerHTML=sheet(selected,false)+(dual?sheet(other,true):'')
 if(dual)$('select').onchange=e=>{other=Number(e.target.value);show()}
 const ids=dual?[selected,other]:[selected]
 $('#labels').innerHTML=ids.map(i=>'<b>'+ships[i][1]+'</b>').join('')
 roots=[];draw()
 $('output').textContent='Ouverture du hangar…'
 try{
  if(!renderer)throw Error('WebGL')
  const result=await Promise.all(ids.map(i=>{
   if(!cache.has(i))cache.set(i,buildHull(ships[i][0]).then(root=>{root.userData.retro=retro(root,ships[i][0],1);return root}).catch(e=>{cache.delete(i);throw e}))
   return cache.get(i)
  }))
  if(ticket!==revision)return
  roots=result;draw();$('output').textContent=''
 }catch(e){
  if(ticket===revision)$('output').textContent=renderer?'Modèle indisponible · réessaie':'Vue 3D indisponible · WebGL requis'
 }
}
function choose(i){
 if(i!==selected){burn=false;$('#retro').setAttribute('aria-pressed','false')}
 if(other===i)other=selected
 selected=i
 if(!dual)frameHull()
 history.replaceState(null,'','#'+ships[i][0])
 show()
}
;[0,1,2,3,11].forEach(i=>{
 const s=ships[i]
 const b=document.createElement('button')
 b.innerHTML=s[1]+'<small>'+s[2]+'</small>'
 b.onclick=()=>choose(i)
 $('#list').append(b)
})
$('#compare').onclick=()=>{if(detail)frameHull();dual=!dual;show()}
const neutral=new T.MeshStandardMaterial({color:0xb6b9bf,roughness:.72,flatShading:true,side:T.DoubleSide})
$('#clay').onclick=()=>{
 if(burn)$('#retro').click()
 scene.overrideMaterial=scene.overrideMaterial?null:neutral
 $('#clay').setAttribute('aria-pressed',!!scene.overrideMaterial)
 starField.visible=!scene.overrideMaterial
 scene.background=scene.overrideMaterial?new T.Color(0x263344):null
 draw()
}
function frameHull(){
 detail=null
 for(const c of closeups)$('#'+c.id).setAttribute('aria-pressed','false')
 // Keep bows pointing left and separate the catamaran hulls.
 const id=ships[selected][0]
 yaw=selected===11?2.89:selected===10?2.54:id==='isthme'?2.29:id==='vesper'?2.44:selected===9?2.58:selected===8?2.40:selected>=8?2.86:id==='ecarlate'?2.73:id==='ecarlate-c'?2.62:id==='ecarlate-b'?2.76:id==='salve'?2.41:id==='salve-b'?2.29:id==='salve-c'?2.37:id.endsWith('-c')?2.88:2.96
 pitch=selected===11?.41:selected===10?.05:id==='isthme'?.35:id==='vesper'?.66:selected===9?-.084:selected===8?-.108:selected>=8?(id.endsWith('-a')?-.077:.086):id==='ecarlate-c'?-.055:id==='ecarlate-b'?.067:id==='ecarlate'?.16:id==='salve-c'?.556:id==='salve'?.388:id==='salve-b'?.445:.113
 zoom=1
}
function reset(){frameHull();draw()}
function scale(f){zoom=Math.max(.56,Math.min(detail?6:3.2,zoom*f));draw()}
function rotate(x,y){yaw-=x*.01;pitch=Math.max(-1.54,Math.min(1.54,pitch+y*.01));draw()}
for(const c of closeups)$('#'+c.id).onclick=()=>{
 if(detail===c)return reset()
 frameHull()
 detail=c
 $('#'+c.id).setAttribute('aria-pressed','true')
 yaw=c.yaw;pitch=c.pitch;zoom=c.zoom
 draw()
}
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
const initial=ships.findIndex(([id])=>location.hash==='#'+id)
if(initial>=0){selected=initial;other=initial?0:1}
window.addEventListener('hashchange',()=>{
 const index=ships.findIndex(([id])=>location.hash==='#'+id)
 if(index>=0&&index!==selected)choose(index)
})
reset()
const view=new URLSearchParams(location.search).get('vue')
for(const c of closeups)if(ships[selected][0]===c.hull&&view===c.view)$('#'+c.id).click()
show()
new ResizeObserver(draw).observe(canvas)
canvas.addEventListener('webglcontextrestored',()=>{shadowRoot=viewKey=null;draw()})
