import {pieces} from './pieces.js'
const $=s=>document.querySelector(s), links=[...document.querySelectorAll('nav a')]
const docks=[['Havres','../havres/index.html#large','⚓'],['Flottaison','../flottaison/index.html','⚙'],['Émergence','../emergence/monde.html?continent&reprise&orbite','◉']]
let quay=location.hash==='#quais'
let area=quay?'quais':'village'
const hint=$('#hint'), enter=$('#enter'), garden=$('main')
const original=links.map(a=>a.cloneNode(true))
function destinations(){
 links.forEach((a,i)=>{
 if(!quay){
  a.href=original[i].href
  a.replaceChildren(...original[i].cloneNode(true).childNodes)
  return
 }
 const [title,path,icon]=docks[i]
 a.href=path;a.textContent=title
 const b=document.createElement('span');b.textContent=icon;b.style.fontSize='21px';a.prepend(b)
})
$('#change').textContent=quay?'Jardin':'Quais'
$('#change').style.width='67px'
}
destinations()
window.onhashchange=()=>location.reload()
const T=window.THREE
async function start(){
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,85)
 const r=new T.WebGLRenderer({canvas:$('canvas'),antialias:true})
 r.setPixelRatio(Math.min(1.4,devicePixelRatio))
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
 scene.fog=new T.Fog(0xffebc3,30,44);scene.background=scene.fog.color
 const sun=new T.DirectionalLight(0xffdfae,2),sky=new T.HemisphereLight(0xfffaff,0xeccbaa,1.3)
 sun.position.set(-7,13,6);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-13,right:13,bottom:-11,top:11,near:.1,far:38})
 sun.shadow.mapSize.setScalar(innerWidth<540?1024:2048)
 sun.shadow.bias=-.0003;sun.shadow.normalBias=.018
 scene.add(sky,sun)
 const world=new T.Group();world.rotation.x=-Math.PI/2;scene.add(world)
 const lamps=[]
 // Halos groupés et reflets du quai. Les sources suivent les instances Blender.
 const glow=document.createElement('canvas');glow.width=glow.height=128
 const ctx=glow.getContext('2d'),fade=ctx.createRadialGradient(64,64,0,64,64,64)
 for(const [p,a] of [[0,1],[.14,.55],[.35,.17],[1,0]])fade.addColorStop(p,'rgba(255,255,255,'+a+')')
 ctx.fillStyle=fade;ctx.fillRect(0,0,128,128)
 const glowMap=new T.CanvasTexture(glow)
 function nocturne(district,sources){
  const vertices=[],colors=[],ripples=[],tints=[]
  for(const [i,m] of sources.entries()){
   const [x,y,z]=m.slice(12,15),tint=new T.Color(i%3===1?0x42ebff:0xff6a28)
   vertices.push(x,y-.1,z+.13);colors.push(...tint.toArray())
   if(y>-2)continue
   for(let j=0;j<20;j++){
    const u=j/20,xx=x+.14*Math.sin(i+j*8),yy=y-.54-2.6*u,w=.16+.18*Math.cos(7*j)**2
    ripples.push(xx-w,yy,-.294,xx+w,yy,-.294)
    const c=tint.clone().multiplyScalar((1-u)*.78)
    tints.push(...c.toArray(),...c.toArray())
   }
  }
  const opts={transparent:true,blending:T.AdditiveBlending,vertexColors:true,depthWrite:false,opacity:0}
  const sparks=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({...opts,map:glowMap,size:96,sizeAttenuation:false}))
  const water=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial(opts))
  for(const [obj,p,c] of [[sparks,vertices,colors],[water,ripples,tints]]){
   obj.geometry.setAttribute('position',new T.Float32BufferAttribute(p,3))
   obj.geometry.setAttribute('color',new T.Float32BufferAttribute(c,3))
   district.add(obj)
  }
  district.userData.animate=(t,k)=>{
   sparks.visible=water.visible=k>.015
   sparks.material.size=Math.min(145,r.domElement.height*.16)
   sparks.material.opacity=k*.86
   water.position.x=.065*Math.sin(t*2.7)
   water.material.opacity=k*(.58+.14*Math.sin(t*3))
  }
 }

 async function district(area){
 const models=await (await fetch(area+'.json')).json()
 const district=new T.Group(),sources=[]
 const quay=area==='quais'
 for(const [color,vertices,index,instances] of models){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(index);g.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({color:'#'+color,side:T.DoubleSide})
  if(color==='ffce69'){
   lamps.push(mat)
   if(quay)sources.push(...instances)
  }
  if(quay&&color==='ffb436'){mat.userData.cyan=true;lamps.push(mat)}
  const batch=new T.InstancedMesh(g,mat,instances.length)
  instances.forEach((a,i)=>batch.setMatrixAt(i,new T.Matrix4().fromArray(a)))
  batch.castShadow=batch.receiveShadow=true;district.add(batch)
 }
 r.shadowMap.needsUpdate=true
 // One vertex-coloured batch for the grass and wildflowers.
 if(!quay){
  let seed=5
  const rand=()=>((seed=seed*16807%2147483647)/2147483647)
  const verts=[],colors=[]
  function blade(x,y,h,tint){
   const col=new T.Color(tint)
   verts.push(x-.03,y,.004,x+.03,y,.004,x+.05,y+.04,h)
   colors.push(...col.toArray(),...col.toArray(),...col.multiplyScalar(1.35).toArray())
  }
  for(let i=0;i<8900;i++){
   const x=rand()*18-8,y=rand()*11-6.5
   if(x< -4.13-.046*y*y+.21*Math.sin(2*y)||Math.abs(y+2.05-.31*Math.cos(.96*x)-.27*Math.sin(x*1.18))<.55||Math.abs(x-Math.round(x/6)*6)<.62&&y> -2.4)continue
   blade(x,y,.04+rand()*.16,i%16===0?0xffe6ac:i%2?0xa9bc41:0x688c2c)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  const grass=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
  grass.receiveShadow=true;district.add(grass)
 }
 if(quay)nocturne(district,sources)
 return district
 }
 let block=await district(area)
 world.add(block)
 const people=[]
 function citizen(color){
  const body=new T.Group();world.add(body);people.push(body)
  function bead(x,y,z,w,h,d,c){
   const bead=new T.Mesh(new T.SphereGeometry(1,14,9),new T.MeshStandardMaterial({color:c}))
   bead.position.set(x,y,z);bead.scale.set(w,h,d);body.add(bead)
  }
  bead(0,0,.26,.23,.17,.22,color)
  bead(0,0,.55,.31,.26,.27,0xffe6be)
  bead(0,0,.72,.345,.294,.13,color)
  bead(0,0,.89,.088,.088,.1,0xffbc47)
  for(const s of [-1,1]){
   bead(s*.105,-.25,.53,.027,.02,.045,0x231b23)
   bead(s*.118,-.056,.075,.105,.15,.076,0x583625)
  }
  const shade=new T.Mesh(new T.CircleGeometry(.33,18),new T.MeshBasicMaterial({color:0x321f18,transparent:true,opacity:.32}))
  shade.position.z=.04;body.add(shade)
  return body
 }
 let rooms=pieces(r,quay)
 let savedCamera=null
 const hero=citizen(0xf34c28)
 citizen(0x398383);citizen(0xf1aa28)
 const rain=new T.BufferGeometry(),drops=new Float32Array(420*3)
 for(let i=0;i<drops.length;i++)drops[i]=Math.random()*(i%3===2?10:21)-(i%3===2?0:10.5)
 rain.setAttribute('position',new T.BufferAttribute(drops,3))
 const shower=new T.Points(rain,new T.PointsMaterial({color:0xc2ecff,size:2,opacity:.77,transparent:true}));world.add(shower)
 const clamp=(a,b,c)=>Math.max(b,Math.min(c,a))
 let x=0,y=-2,angle=0,elevation=.65,zoom=1,dark=false,wet=false,goal=null,at=-1
 try{
  const state=JSON.parse(sessionStorage['alcove3'+area])
  if(state&&state.every(Number.isFinite))[x,y,angle,elevation,zoom,dark,wet]=state
 }catch{}
 function save(){
  try{sessionStorage['alcove3'+area]=JSON.stringify([x,y,...(savedCamera||[angle,elevation,zoom]),+dark,+wet])}catch{}
 }
 window.addEventListener('pagehide',save)
 function weather(){
  document.body.classList.toggle('dusk',!!dark)
  $('#clock').ariaLabel=dark?'Passer au jour':'Passer à la nuit'
  $('#weather').setAttribute('aria-pressed',!!wet)
  shower.visible=!!wet
 }
 weather()
 $('#clock').onclick=()=>{dark=!dark;weather()}
 $('#weather').onclick=()=>{wet=!wet;weather()}
 $('#reset').onclick=()=>{angle=0;elevation=.65;zoom=1}
 function resize(){r.setSize(innerWidth,innerHeight)}
 window.addEventListener('resize',resize);resize()
 function walk(X,Y,id=-1){
  if(switching)return
  rooms.close()
  if(at===id&&id>=0){rooms.show(id);return}
  at=-1;enter.hidden=true;hint.hidden=false
  goal={x:clamp(X,-8,8),y:clamp(Y,-3.3,-.48),id}
  hint.textContent=id<0?'En promenade…':'En route vers '+links[id].lastChild.textContent
  links.forEach((a,i)=>a.toggleAttribute('aria-current',i===id))
 }
 const atlas=$('#atlas')
 const paths=[
  [['Les galeries','../filon/'],['L’étang','../estampe/'],['Le poste de commandement','../sillage/rts/?campagne=1']],
  [['L’arsenal','../braise/'],['La tour du feu','../veille/campaign.html'],['La maison de Miso','../miso/dix/']]
 ]
 $('#guide').onclick=()=>{
  if(switching)return
  atlas.querySelectorAll('section').forEach(el=>el.remove())
  const sections=document.createElement('section')
  links.forEach((a,i)=>{
   const b=document.createElement('button')
   const seen=localStorageSeen(a.href)
   b.textContent=(seen?'✓ ':'')+'Marcher vers '+a.lastChild.textContent.trim()
   b.onclick=()=>{atlas.close();visit(i)}
   sections.append(b)
   if(seen){
    const link=document.createElement('a'),[label,href]=paths[+quay][i]
    link.href=href;link.textContent='↳ '+label;sections.append(link)
   }
  })
  const info=document.createElement('p');info.textContent='Découvre chaque maison pour ouvrir un passage vers un autre jeu.'
  const album=document.createElement('a')
  album.href='../velins/?v='+(quay?1:2)
  album.textContent=quay?'Retirer la mer · Vélins':'Franchir les glycines · Vélins'
  sections.append(info,album);atlas.querySelector('form').before(sections);atlas.showModal()
 }
 const visited=new Set()
 function localStorageSeen(url){
  try{if(localStorage.getItem('alcove.pass.'+url))return true}catch{}
  return visited.has(url)
 }
 function visit(id){walk((id-1)*6,-.54,id)}
 links.forEach((a,i)=>a.onclick=e=>{if(!e.metaKey&&!e.ctrlKey){e.preventDefault();visit(i)}})
 const change=$('#change')
 let switching=false
 change.onclick=async()=>{
  if(rooms.active||switching)return
  switching=true
  goal=null;rooms.close();at=-1;enter.hidden=true;hint.hidden=false
  hint.textContent='Traversée…'
  const next=quay?'village':'quais'
  try{
   const incoming=await district(next)
   const way=quay?-1:1
   world.add(incoming)
   const begin=performance.now(),duration=matchMedia('(prefers-reduced-motion: reduce)').matches?1:900
   // Un passage de pétales suit la traversée. Leur trajectoire se courbe
   // avec le déplacement horizontal du quartier et se dissipe sur place.
   const pétales=document.createElement('canvas')
   if(duration>1){
    pétales.width=innerWidth;pétales.height=innerHeight
    pétales.style.cssText='position:fixed;inset:0;pointer-events:none'
    garden.append(pétales)
   }
   const ctx=pétales.getContext('2d')
   await new Promise(resolve=>{
    function slide(t){
     const u=clamp((t-begin)/duration,0,1),v=u*u*(3-2*u)
     if(ctx&&duration>1){
      const {width:w,height:h}=pétales
      ctx.clearRect(0,0,w,h)
      for(let i=0;i<145;i++){
       const a=i*2.4+u*5
       const x=w*(.5+way*(.5-v)*1.8+.32*Math.sin(i*17)+.05*Math.cos(a))
       const y=h*((i*.618%1)*1.3-.22+.12*u+.08*Math.sin(a))
       ctx.fillStyle=(quay?['#ffd19d','#eadcbc','#92b35c']:['#ffc9a9','#e58b70','#fff3c9'])[i%3]
       ctx.globalAlpha=Math.sin(Math.PI*u)*.85
       ctx.beginPath();ctx.ellipse(x,y,5+i%10,1+3*Math.abs(Math.cos(a)),a,0,Math.PI*2);ctx.fill()
      }
     }
     block.position.x=-way*22*v;incoming.position.x=way*22*(1-v)
     r.shadowMap.needsUpdate=true
     if(u<1)requestAnimationFrame(slide);else resolve()
    }
    slide(begin)
   })
   pétales.remove()
   save()
   world.remove(block)
   block.traverse(o=>{
    if(o.isInstancedMesh)o.dispose?.()
    o.geometry?.dispose();o.material?.dispose()
    const i=lamps.indexOf(o.material)
    if(i>=0)lamps.splice(i,1)
   })
   block=incoming;area=next;quay=!quay
   rooms=pieces(r,quay)
   history.replaceState(null,'',quay?'#quais':location.pathname+location.search)
   destinations();links.forEach(a=>a.removeAttribute('aria-current'))
   hint.textContent=help
  }catch{hint.textContent='Quartier indisponible · réessaie'}
  switching=false
 }
 const help='Touche pour marcher · Glisse pour tourner'
 hint.textContent=help
 const fingers=new Map()
 let drag=false
 const gap=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 garden.onpointerdown=e=>{garden.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);drag=fingers.size>1}
 garden.onpointermove=e=>{
  const last=fingers.get(e.pointerId);if(!last)return
  const dx=e.x-last.x,dy=e.y-last.y
  if(!drag&&Math.hypot(dx,dy)<5)return
  drag=true
  if(fingers.size===2){
   const d=gap();fingers.set(e.pointerId,e);zoom=clamp(zoom*gap()/Math.max(1,d),.72,2.4)
  }else{
   angle-=dx*.008;elevation=clamp(elevation+dy*.006,.35,1.36);fingers.set(e.pointerId,e)
  }
 }
 garden.onpointercancel=e=>fingers.delete(e.pointerId)
 garden.onpointerup=e=>{
  if(!fingers.delete(e.pointerId)||drag)return
  if(rooms.active)return
  const ray=new T.Raycaster()
  ray.setFromCamera({x:e.x/innerWidth*2-1,y:1-e.y/innerHeight*2},camera)
  const hit=new T.Vector3()
  let nearest=Infinity,chosen=-1
  for(let i=0;i<3;i++){
   const X=(i-1)*6
   if(ray.ray.intersectBox(new T.Box3(new T.Vector3(X-2,0,-4),new T.Vector3(X+2,4.2,-.28)),hit)){
    const d=ray.ray.origin.distanceTo(hit)
    if(d<nearest){nearest=d;chosen=i}
   }
  }
  if(chosen>=0)return visit(chosen)
  ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0)),hit);walk(hit.x,-hit.z)
 }
 garden.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.72,2.4)}
 const keys=new Set()
 window.onkeydown=e=>{if(e.key==='Escape')rooms.close();else keys.add(e.key)}
 window.onkeyup=e=>keys.delete(e.key)
 window.onblur=()=>keys.clear()
 let last=0,light=dark?1:0,cx=x,cy=y
 r.setAnimationLoop(ms=>{
  const t=ms*.001,dt=Math.min(.35,t-last);last=t
  const dx=+keys.has('ArrowRight')-keys.has('ArrowLeft'),dy=+keys.has('ArrowUp')-keys.has('ArrowDown')
  if(rooms.active){
   if(!savedCamera){
    savedCamera=[angle,elevation,zoom]
    angle=.58;elevation=.45;zoom=1
   }
   angle+=dx*dt;elevation=clamp(elevation+dy*dt,.12,1.42)
   if(rooms.draw(dt,dark,angle,elevation,zoom))return
   if(!rooms.active){
    ;[angle,elevation,zoom]=savedCamera
    savedCamera=null
   }
  }
  if(!rooms.active&&(dx||dy))walk(x+dx,y+dy)
  if(goal){
   const u=goal.x-x,v=goal.y-y,d=Math.hypot(u,v),f=Math.min(1,dt*5/(d||1))
   x+=u*f;y+=v*f
   if(d<.08){
    at=goal.id;goal=null;hint.textContent=help
    if(at>=0){
     visited.add(links[at].href)
     try{localStorage.setItem('alcove.pass.'+links[at].href,'1')}catch{}
     enter.href=links[at].href;enter.textContent='Entrer · '+links[at].lastChild.textContent
     enter.hidden=false;hint.hidden=true;rooms.show(at)
    }
   }
  }
  people.forEach((p,i)=>{
   p.position.set(i?7*Math.sin(t*.25+i*3):x,i?-1.35-i*.76:y,.09+Math.abs(Math.sin(t*9))*((i||goal) ? .09 : 0))
   p.rotation.z=angle
  })
  if(wet){
   for(let i=2;i<drops.length;i+=3)drops[i]=(drops[i]+10-dt*7)%10
   rain.attributes.position.needsUpdate=true
  }
  light+=(+dark-light)*Math.min(1,dt*4)
  block.userData.animate?.(t,light)
  lamps.forEach(m=>m.emissive.setHex(m.userData.cyan?0x14b3ba:quay?0xff6922:0xffa331).multiplyScalar(light*(m.userData.cyan?.72:2)))
  sky.intensity=1.48-light*(quay?1.03:.68);sun.intensity=(wet?1.1:2.32)*(1-.69*light)
  sun.color.setHex(0xffdfae).lerp(new T.Color(quay?0x29bcca:0x768fff),light)
  sky.color.setHex(0xfffaff).lerp(new T.Color(quay?0x438997:0x8ba9ff),light)
  scene.background.setHex(wet?0x9bb7ba:0xffe2b9).lerp(new T.Color(quay?0x0d2934:0x182950),light)
  const aspect=innerWidth/innerHeight,h=Math.min(8.7,Math.max(5,10.6/aspect))/(zoom*(1+rooms.mix*2)),w=h*aspect
  Object.assign(camera,{top:h,bottom:-h,left:-w,right:w});camera.updateProjectionMatrix()
  cx+=(x*clamp((12-w)/6,0,1)-cx)*Math.min(1,dt*6);cy+=((y+2)*.55-cy)*Math.min(1,dt*6)
  const radius=26*Math.cos(elevation)
  camera.position.set(cx+Math.sin(angle)*radius,1+26*Math.sin(elevation),-cy+Math.cos(angle)*radius)
  camera.lookAt(cx,1,-cy);r.render(scene,camera)
 })
}
start().catch(e=>{console.warn(e);location.replace('index.html')})
