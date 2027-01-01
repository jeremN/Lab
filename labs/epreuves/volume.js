const T=THREE,$=s=>document.querySelector(s),cv=$('canvas'),scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,80)
scene.add(new T.HemisphereLight(0xfff7f5,0xfaced9,1.52))
const sun=new T.DirectionalLight(0xfff4ea,1.5)
sun.position.set(-3,6,5);scene.add(sun)
let yaw=.22,pitch=.04,zoom=1,people=[],pause=false,time=0,previous=0
// Ouverture, sourire, mâchoire, sourcil, largeur, arc des yeux, asymétrie,
// pupilles, rotation de tête et direction du regard.
const expressions=[
 [.81,.004,.018,.009,.155,0,0,.92,-.027,0],
 [.12,.079,.065,.037,.239,.083,.012,1,-.09,.003],
 [.91,-.037,.081,-.103,.174,-.035,0,.96,.084,-.027],
 [1.46,0,.148,.098,.095,.009,0,.69,-.061,.012],
 [.72,-.036,.006,.082,.132,-.029,-.01,1,.147,-.043],
 [0,.072,.193,.055,.251,.096,0,1,-.19,0],
 [.86,-.009,.008,.031,.13,-.014,.06,.96,.027,.014],
 [0,.004,.006,.018,.13,-.058,0,1,-.13,0]
]
async function bytes(url){
 const r=await fetch(url)
 if(!r.ok)throw Error(url)
 return r.arrayBuffer()
}
function geometry(pos,color,index){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Uint8BufferAttribute(color,3,true))
 g.setIndex(index);g.computeVertexNormals()
 return g
}
const printWash=paperPrint(renderer)
function draw(){
 const w=cv.clientWidth,h=cv.clientHeight,aspect=w/h
 if(cv.width!==Math.round(w*renderer.getPixelRatio())||cv.height!==Math.round(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
 const r=Math.max(zoom,Math.min(zoom,.94)*(people.length>1?(innerWidth>800?1.78:1.81):.76)/aspect)
 const shift=0
 Object.assign(cam,{left:-r*aspect+shift,right:r*aspect+shift,top:r,bottom:-r})
 cam.updateProjectionMatrix()
 const near=1-T.MathUtils.smoothstep(zoom,1,2.8)
 const at=new T.Vector3(0,2.63+near*2.08,0)
 if(current&&people.length===1){
  const pos=current.group.position
  at.x=pos.x*near;at.y+=(pos.y-4.83)*near;at.z=pos.z*near
 }
 cam.position.setFromSphericalCoords(10,Math.PI/2-pitch,yaw).add(at);cam.lookAt(at)
 if(finish.value===0)printWash(scene,cam)
 else renderer.render(scene,cam)
}
function density(){
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.8,Math.sqrt(1760000/Math.max(1,cv.clientWidth*cv.clientHeight))))
}
density()
addEventListener('resize',density)
let wasm
WebAssembly.instantiateStreaming(fetch('pose.wasm')).then(r=>wasm=r.instance.exports).catch(()=>{})
const cache=new Map()
function load(name){
 if(!cache.has(name))cache.set(name,Promise.all([head(name),bytes(name+'.bin'),bytes(name+'.ao')]).then(([p,raw,ao])=>{
  const data=new DataView(raw),n=data.getUint32(0,true),m=data.getUint32(4,true)
  const weights=new Uint8Array(ao,n,4*n),shade=new Uint8Array(ao,0,n)
  const rgb=[],idx=[],indices=new Uint16Array(raw,24+12*n,m)
  for(let i=0;i<m;i+=3)if(!weights[4*indices[i]+1]&&(p.rune?!(indices[i]>=14720&&indices[i]<14784||indices[i]>=15418&&indices[i]<15502):!(indices[i]>=20644&&indices[i]<20964)))idx.push(indices[i],indices[i+1],indices[i+2])
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)
   rgb.push(255*Math.pow(data.getUint8(33+i*12+j)/255,2.2)*(1-.68*shade[i]/255))
  const g=geometry(couture(p,folds(p,decode(raw,12)),idx),rgb,idx)
  patron(p,g,new Uint8Array(ao),data)
  p.body=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:p.textiles[0]}))
  const hem=new Float32Array(n)
  for(let i=0;i<n;i++)hem[i]=weights[4*i+3]/255
  g.setAttribute('hem',new T.BufferAttribute(hem,1))
  g.setAttribute('crease',new T.BufferAttribute(p.field,2))
  manga(p.body.material,true,'',p.rune)
  p.body.rotation.x=-Math.PI/2;p.root.add(p.body)
  p.poses={'':g.attributes.position.array.slice()};p.weights=weights
  p.dressed=true;p.amount=1;p.pose='';p.to=p.poses[''];p.pivot=[0,0,4.51];p.settings={eyes:50,width:50,shape:50,tilt:50}
  return p
 }).catch(e=>{cache.delete(name);throw e}))
 return cache.get(name)
}
function decode(raw,stride){
 const data=new DataView(raw),v=new Float32Array(data.getUint32(0,true)*3)
 for(let i=0;i<v.length;i++)v[i]=data.getInt16(24+stride*Math.floor(i/3)+2*(i%3),true)/5000
 return v
}
let current,serial=0
async function select(name,duo=false){
 const token=++serial
 let next
 $('#msg').textContent='Préparation du portrait…'
 try{next=await Promise.all((duo?[name,name==='mica'?'rune':'mica']:[name]).map(load))}
 catch(e){if(token===serial)$('#msg').textContent='Portrait indisponible · Recharge la page';console.error(e);return}
 if(token!==serial)return
 people.forEach(p=>scene.remove(p.root));people=next;current=next[0]
 people.forEach((p,i)=>{scene.add(p.root);p.root.position.x=duo?(i-.5)*1.48:0})
 $('#sheet').href=name+'-etude.png'
 $('aside').inert=false
 $('#legend span').textContent=duo?'Mica & Rune':current.rune?'Rune':'Mica'
 $('#legend i').textContent=current.rune?'02':'01'
 $('#compare').disabled=false
 $('#pose option[value=course]').textContent=current.rune?'Salut':'Course'
 $('#pose option[value=elan]').textContent=current.rune?'Invocation':'Élan'
 syncRef()
 $('#msg').textContent=''
 $('#amount').value=current.amount*100;$('#mood').selectedIndex=current.expression;$('#pose').value=current.pose
 for(const key in current.settings)$('#'+key).value=current.settings[key]
 for(const key of ['mica','rune','pair'])$('#'+key).setAttribute('aria-pressed',String(key==='pair'?duo:key===name))
 pitch=yaw=0;zoom=duo?.84:.67;dirty=true
}
$('#mica').onclick=()=>select('mica',people.length>1)
$('#rune').onclick=()=>select('rune',people.length>1)
$('#pair').onclick=()=>select(current?.name||'mica',people.length!==2)
$('#mood').onchange=e=>current.expression=e.target.selectedIndex
$('#pose').onchange=async e=>{
 const p=current,key=e.target.value
 p.pending=key
 try{
 if(!p.poses[key]){const raw=await bytes(p.name+'-'+key+'.bin');p.poses[key]=couture(p,folds(p,decode(raw,9)));p.poses[key].pivot=new Float32Array(raw.slice(-36))}
 if(p.pending!==key)return
 p.pose=key
 await poseAmount(p)
 }catch(e){if(p===current&&p.pending===key){$('#pose').value=p.pose;$('#msg').textContent='Pose indisponible'}console.error(e)}
}
for(const key of ['width','eyes','tilt','shape'])$('#'+key).oninput=e=>current.settings[key]=+e.target.value
$('#amount').oninput=e=>{current.amount=e.target.value/100;poseAmount(current)}
$('#style').onchange=e=>{
 finish.value=e.target.selectedIndex
 document.body.dataset.style=finish.value
}
$('#front').onclick=()=>{yaw=pitch=0;zoom=.56}
$('#hero').onclick=()=>{yaw=-.56;pitch=-.29;zoom=.66;current.settings.tilt=+($('#tilt').value=26)}
$('#coat').onclick=()=>{
 current.dressed=!current.dressed
 if(current.rune){
  current.textiles[1]??=textile(true,true)
  current.body.material.map=current.textiles[current.dressed?0:1]
  return
 }
 const colors=current.body.geometry.attributes.color
 const base=current.original??=colors.array.slice()
 for(let i=0;i<base.length;i+=3){
  const dye=base[i]>base[i+2]*2.2 && (base[i+1]<base[i]*.32||base[i+1]>base[i]*.59&&base[i+2]<base[i]*.23)
  if(dye){
   colors.array[i]=current.dressed?base[i]:base[i+2]
   colors.array[i+2]=current.dressed?base[i+2]:base[i]
  }
 }
 colors.needsUpdate=true
}
$('#pause').onclick=e=>{pause=!pause;e.target.textContent=pause?'Animer':'Pause'}
$('#face').onclick=()=>{zoom=.66;yaw=.22;pitch=0}
$('#all').onclick=()=>{zoom=3.1;yaw=.1;pitch=0}
let turning=false,dirty=true,lastDraw=0
for(const evt of ['pointermove','wheel','change','click','input','resize'])addEventListener(evt,()=>dirty=true)
$('#full').onclick=()=>$('#all').click()
$('#turn').onclick=e=>{turning=!turning;e.target.setAttribute('aria-pressed',turning)}
$('#light').oninput=e=>{
 const x=(e.target.value-50)*.032
 lamp.value=x;sun.position.set(6*Math.sin(x),5,6*Math.cos(x))
}
for(const button of document.querySelectorAll('[data-tab]'))button.onclick=()=>{
 for(const b of document.querySelectorAll('[data-tab]')){b.setAttribute('aria-pressed',b===button);$('#'+b.dataset.tab).hidden=b!==button}
}
$('[data-tab]').click()
$('#compare').disabled=true
let compare=false
function syncRef(){
 let img=$('#ref')
 if(!img){img=new Image();img.id='ref';img.alt='Détail de la planche originale';$('main').append(img)}
 img.hidden=!compare
 if(compare)img.src=current.name+'-ref.webp'
}
$('#compare').onclick=e=>{
 compare=!compare;syncRef();e.currentTarget.setAttribute('aria-pressed',compare)
}
const fingers=new Map()
function spacing(){
 const [a,b]=fingers.values()
 return Math.max(10,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
}
cv.onpointerdown=e=>{if(fingers.size<2){cv.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e)}}
cv.onpointermove=e=>{
 const drag=fingers.get(e.pointerId)
 if(!drag)return
 if(fingers.size===2){
  const before=spacing()
  fingers.set(e.pointerId,e)
  zoom=Math.max(.46,Math.min(4,zoom*before/spacing()))
 }else{
  yaw-=(e.clientX-drag.clientX)*.009
  pitch=Math.max(-1.5,Math.min(1.5,pitch+(e.clientY-drag.clientY)*.008))
  fingers.set(e.pointerId,e)
 }
}
cv.onlostpointercapture=e=>fingers.delete(e.pointerId)
cv.onwheel=e=>{e.preventDefault();zoom=Math.max(.46,Math.min(4,zoom*Math.exp(.001*e.deltaY)))}
function update(p,dt){
 const k=1-Math.exp(-dt*12),{width,eyes,tilt,shape}=p.settings
 p.look=(eyes-50)*.00072
 p.mood=p.mood.map((x,i)=>x+k*(expressions[p.expression][i]-x))
 if(pause)p.mood=expressions[p.expression].slice()
 // Joie, défi, surprise, réserve. Repose the actual eyelids and mouth.
 const target=[[0,0,0,0],[.52,0,0,0],[0,1,0,0],[0,0,1,0],[0,0,.13,.83],[1,0,0,0],[0,.21,0,.62],[.14,0,0,.32]][p.expression]
 for(const m of p.parts){
  const w=m.morphTargetInfluences
  if(w)for(let i=0;i<4;i++)w[i]+=(pause?1:k)*(target[i]-w[i])
  if(m.name.startsWith('iris')){
   m.position.x=p.look*.67
   m.position.z=-Math.sign(m.geometry.attributes.position.getX(0))*m.position.x*.27
  }
 }
 const a=p.body.geometry.attributes.position,f=a.array
 if(p.transition){
  const step=pause||p.transition<.02?1:k
  if(wasm&&f.byteLength*2<=wasm.memory.buffer.byteLength){
   const buffer=new Float32Array(wasm.memory.buffer)
   buffer.set(f);buffer.set(p.to,f.length);wasm.mix(f.byteLength,step);f.set(buffer.subarray(0,f.length))
  }else for(let i=0;i<f.length;i++)f[i]+=(p.to[i]-f[i])*step
  a.needsUpdate=true;p.body.geometry.computeVertexNormals();p.transition*=1-step
 }
 const breath=pause?0:Math.sin(time*1.94+Number(p.rune))
 p.body.scale.set(1+(shape-50)*.003,1,1+.002*breath)
 const pivot=p.pose&&p.poses[p.pose]?p.poses[p.pose].pivot:null
 const v=[0,0,4.51].map((x,i)=>pivot?x+(pivot[i]-x)*p.amount:x)

 p.group.position.lerp(new T.Vector3(v[0],v[2]+.32+.009*breath,-v[1]),p.transition&&!pause?k:1)
 p.group.rotation.set((pause?0:.014*breath)+(p.expression?p.mood[8]:0),pause?0:.035*Math.sin(time*.85),.006*(tilt-50)+(pause?0:.012*breath)+p.mood[6]*1.8)
 // Le col reste dans le repère du thorax lorsque le visage se penche.
 p.col.quaternion.copy(p.group.quaternion).invert()
 p.group.scale.x=.355*(1+(width-50)*.002)
}
function animate(now){
 const dt=Math.min(.09,(now-previous)/1000)
 requestAnimationFrame(animate)
 if(document.hidden||!current||(!dirty&&!turning&&pause&&!people.some(p=>p.transition)))return
 if(!dirty&&now-lastDraw<(innerWidth<760?32:16))return
 lastDraw=previous=now;dirty=false
 if(turning)yaw+=dt*.42
 if(!pause)time+=dt
 gust.value=time*1.78
 for(const p of people)update(p,dt)
 draw()
}
function save(blob,ext){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='epreuves.'+ext;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#png').onclick=()=>cv.toBlob(b=>save(b,'png'))
$('#glb').onclick=async()=>{
 const {GLTFExporter}=await import('./GLTFExporter.js')
 const snap=new T.Group()
 snap.userData.credit='Face Lab by toyxyz, https://github.com/toyxyz/Anime-Character-AI-Guide · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · Fitted surfaces resampled and reshaped for Épreuves.'
 for(const p of people){
  const copy=p.root.clone()
  copy.traverse(m=>{if(m.isMesh){m.geometry=m.geometry.clone();m.geometry.deleteAttribute('hem');m.geometry.deleteAttribute('crease')
   const attr=m.geometry.attributes.position
   if(m.morphTargetInfluences){
    m.geometry.morphAttributes.position.forEach((v,j)=>{
     for(let i=0;i<attr.array.length;i++)attr.array[i]+=v.array[i]*m.morphTargetInfluences[j]
    })
    m.geometry.morphAttributes={};m.morphTargetInfluences=undefined
    m.geometry.computeVertexNormals()
   }}})
  snap.add(copy)
 }
 new GLTFExporter().parse(snap,buf=>save(new Blob([buf]),'glb'),console.error,{binary:true})
}
const page=document.createElement('canvas'),ink=page.getContext('2d')
let index=0
page.width=1800;page.height=1800
$('#strip').onclick=e=>{
 const x=index%2*900,y=Math.floor(index/2)*900,w=Math.min(cv.width,cv.height)
 ink.fillStyle='#fff9ed';ink.fillRect(x,y,900,900)
 ink.drawImage(cv,(cv.width-w)/2,(cv.height-w)/2,w,w,x+18,y+18,864,864)
 ink.lineWidth=6;ink.strokeRect(x+14,y+14,872,872)
 if(++index===4){page.toBlob(b=>save(b,'png'));index=0}
 e.target.textContent='Case '+(index+1)+'/4'
}
select('mica').catch(e=>{$('#msg').textContent='Chargement impossible';console.error(e)})
requestAnimationFrame(animate)
