'use strict'
const surfaceCamera=new T.OrthographicCamera()
const reflection=new T.WebGLRenderTarget(512,320)
const mirror={value:reflection.texture},mirrorMatrix={value:new T.Matrix4()},reflectAmount={value:0}
let lastReflection=-1,staleMirror=true,waterSites=[],meadows=[],homes=[],groves=[]
function reflectedScene(){
 reflectAmount.value=(!low&&!walking&&waterSites.length)?(ultra?.61:.46):0
 if(reflectAmount.value&&rippleTime.value-lastReflection>(ultra?.19:.45))staleMirror=true
 if(!reflectAmount.value||!staleMirror||action)return
 if(typeof nextLab!=='undefined'){
  const width=ultra?896:512
  reflection.setSize(width,Math.round(width*.625))
 }
 const c=surfaceCamera.copy(camera)
 c.position.y*=-1;c.up.set(0,-1,0);c.lookAt(cx,-1.2,cz);c.updateMatrixWorld()
 mirrorMatrix.value.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)
 const hidden=[lake,ground,rim,markers,insects]
 const flags=hidden.map(o=>o.visible)
 hidden.forEach(o=>o.visible=false)
 renderer.setRenderTarget(reflection)
 renderer.render(scene,c)
 renderer.setRenderTarget(null)
 hidden.forEach((o,i)=>o.visible=flags[i]);staleMirror=false;lastReflection=rippleTime.value
}
const baseLake=lake.material.onBeforeCompile
lake.material.onBeforeCompile=shader=>{
 baseLake(shader)
 Object.assign(shader.uniforms,{mirror,mirrorMatrix,reflectAmount})
 shader.fragmentShader='uniform sampler2D mirror; uniform float reflectAmount; uniform mat4 mirrorMatrix;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 if(reflectAmount>0.){
  vec4 q=mirrorMatrix*vec4(shore.x,0.,shore.y,1.);
  vec2 uv=q.xy/q.w*.5+.5+vec2(.0025*crossRip,.006*w)*(1.+wake);
  outgoingLight=mix(outgoingLight,texture2D(mirror,uv).rgb,reflectAmount*(.33+.52*deep)*(1.-.7*foam));
 }
 #include <opaque_fragment>`)
}
function habitat(){
 staleMirror=true
 homes=volumes.filter(o=>!o.wing&&o.kind==='Maison')
 meadows=state.items.filter(o=>['Fleurs','Jardin fleuri','Potager'].includes(o.kind))
 groves=state.items.filter(o=>['Arbre','Sapin'].includes(o.kind))
 waterSites=[]
 for(let i=0;i<state.h.length;i+=23)if(state.h[i]<-.33&&inside(i%N/4-half,Math.floor(i/N)/4-half))waterSites.push([i%N/4-half,Math.floor(i/N)/4-half])
}
function lights(){
 const panes=groups.windows
 if(!panes)return
 const t=abs(state.time-12)
 for(let i=0;i<panes.mesh.count;i++){
  const k=panes.ids[i],on=clamp((t-4.9-.94*(.5+.5*sin(k*77)))*5,0,1)
  panes.mesh.setColorAt(i,color.set(0x304057).lerp(new T.Color(0xffc15e),on))
 }
 panes.mesh.instanceColor.needsUpdate=true
}
const fur=new T.MeshLambertMaterial({color:0xb46438}),coal=new T.MeshLambertMaterial({color:0x493227})
const bill=new T.MeshLambertMaterial({color:0xffae35}),jade=new T.MeshLambertMaterial({color:0x376f60})
function critter(cat){
 const g=new T.Group()
 function piece(material,x,y,z,w,h,d,shape='soft'){
  const p=new T.Mesh(shapes[shape],material)
  p.position.set(x,y,z);p.scale.set(w,h,d);g.add(p);return p
 }
 piece(cat?fur:coal,0,.115,0,.235,.145,.145)
 piece(cat?fur:jade,.165,.27,0,.125,.122,.125)
 if(cat){
  for(const s of [-1,1])piece(fur,.152,.39,.069*s,.05,.145,.052,'pine')
  piece(coal,-.24,.12,.02,.046,.214,.042).rotation.z=.74
 }else piece(bill,.28,.237,0,.105,.034,.075)
 scene.add(g);return g
}
const cats=[critter(true),critter(true)],ducks=Array.from({length:4},()=>critter(false))
const leavesFall=new T.InstancedMesh(shapes.round,new T.MeshLambertMaterial({color:0xe49939}),85)
leavesFall.frustumCulled=false;scene.add(leavesFall)
function wildlife(t){
 cats.forEach((g,i)=>{
  const o=homes[2*i]
  g.visible=!!o&&(o.age??0)<.83
  if(!g.visible)return
  const u=-o.w*.21
  g.position.set(o.x+u*o.c,o.floor+roofY(o,u,0)+.24,o.z-u*o.s)
  g.rotation.y=o.a-.7;g.children[1].rotation.y=sin(t*.72)*.66
  g.children[4].rotation.z=.8+.23*sin(t*1.6+i)
 })
 ducks.forEach((g,i)=>{
  g.visible=waterSites.length>0
  if(!g.visible)return
  const [x,z]=waterSites[Math.floor(waterSites.length*(i+1)/5)],a=t*.27+i
  let r=.98
  while(r>.05&&(!inside(x+r*cos(a),z+r*sin(a))||height(x+r*cos(a),z+r*sin(a))>-.06))r*=.5
  g.position.set(x+r*cos(a),.024*sin(t*2+i),z+r*sin(a))
  g.rotation.y=-a-PI/2
 })
 leavesFall.visible=state.season===2&&groves.length>0
 if(leavesFall.visible){
  leavesFall.count=low?26:85
  for(let i=0;i<leavesFall.count;i++){
   const o=groves[i%groves.length],f=(t*.19+i*.617)%1
   matrix.position.set(o.x+sin(t+i)*.76+f,o.w*2.85*(1-f)+height(o.x,o.z),o.z+cos(t*.74+i))
   matrix.scale.set(.072,.015,.039);matrix.rotation.set(i+t,f*8,t*2);matrix.updateMatrix()
   leavesFall.setMatrixAt(i,matrix.matrix)
  }
  leavesFall.instanceMatrix.needsUpdate=true
 }
}
function graze(g,o,t,i){
 const a=t*.22+i*32
 let x=o.x+sin(a)*1.12+.32*cos(a*3),z=o.z+cos(a*.77)*.95
 if(typeof nextLab!=='undefined'){
  for(const other of flock){
   if(other===g||!other.visible)continue
   const dx=other.position.x-x,dz=other.position.z-z,d=hypot(dx,dz)
   if(d<3.6){const attraction=d<.82?-.6:.092;x+=dx*attraction;z+=dz*attraction}
  }
  if(volumes.some(q=>footprintAt(q,x,z,.27))){x=o.x;z=o.z}
 }
 const dry=height(x,z)>.1&&inside(x,z),u=dry?x:o.x,v=dry?z:o.z
 const walk=sin(a*1.9)>-.42
 if(g.userData.source!==o){g.position.set(o.x,0,o.z);g.userData.source=o}
 const dx=u-g.position.x,dz=v-g.position.z,dist=hypot(dx,dz)
 const step=min(.5*min(.1,t-(g.userData.last??t)),dist)
 g.userData.last=t
 if(walk&&step>0&&dist>.02){
  g.position.x+=dx*step/dist;g.position.z+=dz*step/dist
  g.rotation.y=-Math.atan2(dz,dx)
 }
 g.visible=height(g.position.x,g.position.z)>0
 g.scale.setScalar(o.w)
 g.position.y=height(g.position.x,g.position.z)+(walk?.02*abs(sin(t*4)):0)
 sheepPose(g,t,i,walk,step>0&&dist>.02)
}
