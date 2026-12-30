const T=THREE,$=s=>document.querySelector(s),cv=$('canvas'),scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,80)
scene.add(new T.HemisphereLight(0xfff7f5,0xfaced9,1.52))
const sun=new T.DirectionalLight(0xfff4ea,1.5)
sun.position.set(-3,6,5);scene.add(sun)
let yaw=.22,pitch=.04,zoom=1,people=[],pause=false,time=0,previous=0
function manga(mat,cloth=false){
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
    float facing=abs(dot(normal,normalize(vViewPosition)));
    float light=dot(normal,normalize(vec3(-.5,.7,.45)));
    vec3 shaded=diffuseColor.rgb*mix(vec3(.64,.48,.59),vec3(1.05,1.,.93),smoothstep(.06,.14,light));
    outgoingLight=mix(outgoingLight,shaded,.39);
    outgoingLight=mix(outgoingLight,vec3(.048,.014,.026),.68*(1.-smoothstep(.035,.22,facing)));
    float fleck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    outgoingLight*=.95+.10*fleck;
    #include <opaque_fragment>`)
  if(cloth){
   shader.uniforms.wind={value:0}
   mat.wind=shader.uniforms.wind
   shader.vertexShader='attribute float hem;uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    transformed.x+=.056*hem*sin(wind+position.z*3.);
    transformed.y+=.036*hem*cos(wind+position.z*5.+position.x*2.);
   `)
  }
 }
 mat.customProgramCacheKey=()=>cloth?'textile':'ink'
 return mat
}
const expressions=[[1,.012,0,0],[.75,.038,.045,.02],[.82,-.025,.07,-.09],[1.35,0,.105,.07],[.83,-.045,.012,.08],[0,.06,.133,.035],[.89,-.012,0,.045],[0,.018,0,0]]
function paint(person){
 const {ctx:g,mood:[eye,smile,gap,brow],rune}=person
 g.setTransform(480,0,0,-480,512,512)
 g.fillStyle='#ffe2cd';g.fillRect(-2,-2,4,4)
 const ink='#411f2d'
 function glow(x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 }
 function path(d,c,w=0){
  const p=new Path2D(d)
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}
  else{g.fillStyle=c;g.fill(p)}
  return p
 }
 function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 glow(0,-.43,.16,.12,'#ed795caa');glow(0,-.6,.24,.1,'#e7656e77')
 const blink=pause?1:Math.min(1,Math.abs((time+Number(rune))%4.7-3)*10)
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  glow(.39,-.32,.30,.15,'#f77c7672');glow(.32,-.11,.29,.135,'#be535e99')
  for(let i=0;i<8;i++)path('M'+(.29+i*.028)+' -.33 l.021 .047','#cc535347',.004)
  path('M.045 -.454 q.024 .015 .044 -.004','#b25b50',.009)
  const h=eye*blink*(rune?.85:1),b=brow+(person.expression===6?s*.05:0)
  path(`M.105 ${.049+b} Q.382 ${.173+b*.19} .592 .058 Q.389 ${.134+b*.13} .144 ${.014+b} Z`,rune?ink:'#834235')
  const lid=`M.125 -.175 Q.332 ${-.116+.142*h} .535 -.112`
  g.save();g.clip(path(lid+` Q.342 ${-.116-.123*h} .125 -.175`,'#fffcf6'))
  const x=.319+s*(person.look+.018*Math.sin(time*1.25)),y=-.141
  disc(x,y,.095,ink);disc(x,y,.086,rune?'#a45636':'#7652ac')
  glow(x,y-.07,.109,.063,rune?'#ffcd5aff':'#89ddffff')
  disc(x,y+.008,.051,'#291f36')
  path('M.1 -.164 Q.33 .03 .57 -.085 L.56 .3 L.1 .3Z','#53234255')
  disc(x-.048*s,y+.047,.028,'#fff');disc(x+.043*s,y-.035,.013,'#fff')
  g.restore()
  path(lid+` L.589 -.076 L.517 -.08 Q.34 ${-.073+.13*h} .125 -.175`,ink)
  path(lid,ink,.012)
  for(let i=0;i<3;i++)path(`M${.465+i*.027} ${-.085-.009*i} l.049 .044`,ink,.009)
  path(`M.425 ${-.128-.052*h} Q.486 ${-.131-.027*h} .53 -.114`,ink,.008)
  g.restore()
 }
 disc(-.016,-.38,.014,'#fff7dd')
 const w=.155+smile*.7,y=-.606+smile,top=-.606+.62*gap
 g.save()
 g.clip(path(`M${-w} ${y} Q0 ${top-smile} ${w} ${y} Q0 ${top-2*gap-smile-.017} ${-w} ${y}`,'#762d39'))
 if(gap>.025){
  disc(0,-.765,.117,'#f48982')
  if(smile>.01)g.fillStyle='ivory',g.fillRect(-.19,-.604,.38,.1)
 }
 g.restore()
 path(`M${-w} ${y} Q0 ${top-smile} ${w} ${y}`,ink,.009)
 path(`M-.038 ${-.653-gap*.7} h.06`,'#fff2e4',.011)
 person.tex.needsUpdate=true
}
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
async function head(name){
 const rune=name==='rune',group=new T.Group(),root=new T.Group()
 root.add(group)
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const person={root,group,name,rune,tex,ctx:canvas.getContext('2d'),mood:expressions[0].slice(),expression:0,look:0}
 const v=new DataView(await bytes(name+'.tete'))
 const batches={}
 let k=0
 while(k<v.byteLength){
  const part=new TextDecoder().decode(new Uint8Array(v.buffer,k,16)).replaceAll('\0','')
  const key=part==='Visage'?'skin':part==='Carré'?'short':
   ['Col','Galon','Broche','Pierre'].includes(part)?'collar':
   ['Torsade','Chignon','Béret','Insigne'].includes(part)?'hat':['Mèche','Ruban','Boucle','Plume'].includes(part)?'flow':'fixed'
  const {p,c,f}=batches[key]??={p:[],c:[],f:[]}
  const n=v.getUint32(k+16,true),m=v.getUint32(k+20,true),offset=p.length/3;k+=24
  for(let i=0;i<n;i++,k+=9)for(let j=0;j<3;j++){
   p.push(v.getInt16(k+2*j,true)/8000)
   c.push(Math.round(255*Math.pow(v.getUint8(k+6+j)/255,2.2)))
  }
  for(let i=0;i<m*3;i++,k+=2)f.push(offset+v.getUint16(k,true))
 }
 for(const [key,{p,c,f}] of Object.entries(batches)){
  const g=geometry(p,c,f),skin=key==='skin'
  if(skin){
   const uv=[]
   for(let i=0;i<p.length;i+=3)uv.push(.5+.46875*p[i],.5+.46875*p[i+1])
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,map:skin?tex:null,vertexColors:!skin,roughness:.89}))
  manga(mesh.material);group.add(mesh);person[key]=mesh;mesh.base=g.attributes.position.array.slice()
 }
 person.short.visible=false
 group.position.y=4.833;group.scale.setScalar(.355)
 paint(person)
 return person
}
function draw(){
 const w=cv.clientWidth,h=cv.clientHeight,aspect=w/h
 if(cv.width!==Math.round(w*renderer.getPixelRatio())||cv.height!==Math.round(h*renderer.getPixelRatio()))renderer.setSize(w,h,false)
 const r=zoom*Math.max(1,(people.length>1?(innerWidth>800?2.36:1.8):.79)/aspect)
 const shift=innerWidth>800?244*r/h:0
 Object.assign(cam,{left:-r*aspect+shift,right:r*aspect+shift,top:r,bottom:-r})
 cam.updateProjectionMatrix()
 const at=new T.Vector3(0,T.MathUtils.lerp(people.length>1?4.47:4.68,2.65,T.MathUtils.smoothstep(zoom,1.1,3)),0)
 cam.position.setFromSphericalCoords(10,Math.PI/2-pitch,yaw).add(at);cam.lookAt(at)
 renderer.render(scene,cam)
}
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
let wasm
WebAssembly.instantiateStreaming(fetch('pose.wasm')).then(r=>wasm=r.instance.exports).catch(()=>{})
const cache=new Map()
function load(name){
 if(!cache.has(name))cache.set(name,Promise.all([head(name),bytes(name+'.bin'),bytes(name+'.ao')]).then(([p,raw,ao])=>{
  const data=new DataView(raw),n=data.getUint32(0,true),m=data.getUint32(4,true)
  const weights=new Uint8Array(ao,n,4*n),shade=new Uint8Array(ao,0,n)
  const rgb=[],idx=[],indices=new Uint16Array(raw,24+12*n,m)
  for(let i=0;i<m;i+=3)if(!weights[4*indices[i]+1])idx.push(indices[i],indices[i+1],indices[i+2])
  for(let i=0;i<n;i++)for(let j=0;j<3;j++)
   rgb.push(255*Math.pow(data.getUint8(33+i*12+j)/255,2.2)*(1-.68*shade[i]/255))
  const g=geometry(decode(raw,12),rgb,idx)
  p.body=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide}))
  const hem=new Float32Array(n)
  for(let i=0;i<n;i++)hem[i]=weights[4*i+3]/255
  g.setAttribute('hem',new T.BufferAttribute(hem,1))
  manga(p.body.material,true)
  p.body.rotation.x=-Math.PI/2;p.root.add(p.body)
  p.poses={'':g.attributes.position.array.slice()};p.weights=weights
  p.amount=1;p.pose='';p.to=p.poses[''];p.pivot=[0,0,4.51];p.settings={eyes:50,width:50,shape:50,tilt:50}
  return p
 }))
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
 const next=await Promise.all((duo?[name,name==='mica'?'rune':'mica']:[name]).map(load))
 if(token!==serial)return
 people.forEach(p=>scene.remove(p.root));people=next;current=next[0]
 people.forEach((p,i)=>{scene.add(p.root);p.root.position.x=duo?(i-.5)*1.48:0})
 $('#sheet').href=name+'-etude.png'
 $('#msg').textContent=''
 $('#amount').value=current.amount*100;$('#mood').selectedIndex=current.expression;$('#pose').value=current.pose
 for(const key in current.settings)$('#'+key).value=current.settings[key]
 for(const key of ['mica','rune','pair'])$('#'+key).setAttribute('aria-pressed',String(key==='pair'?duo:key===name))
 yaw=duo?0:.24;zoom=duo?.84:.84;draw()
}
$('#mica').onclick=()=>select('mica',people.length>1)
$('#rune').onclick=()=>select('rune',people.length>1)
$('#pair').onclick=()=>select(current?.name||'mica',people.length!==2)
$('#mood').onchange=e=>current.expression=e.target.selectedIndex
$('#pose').onchange=async e=>{
 const p=current,key=p.pose=e.target.value
 p.transition=0
 if(!p.poses[key]){const raw=await bytes(p.name+'-'+key+'.bin');p.poses[key]=decode(raw,9);p.poses[key].pivot=new Float32Array(raw.slice(-36))}
 if(p.pose!==key)return
 await poseAmount(p)
}
for(const key of ['width','eyes','tilt','shape'])$('#'+key).oninput=e=>current.settings[key]=+e.target.value
$('#amount').oninput=e=>{current.amount=e.target.value/100;poseAmount(current)}
$('#hair').onclick=()=>{
 const p=current
 p.short.visible=!p.short.visible
 p.hat.visible=p.flow.visible=!p.short.visible
}
$('#coat').onclick=()=>{
 current.collar.visible=!current.collar.visible
 const colors=current.body.geometry.attributes.color
 const base=current.original??=colors.array.slice()
 for(let i=0;i<base.length;i+=3){
  const dye=base[i]>base[i+2]*2.2 && (base[i+1]<base[i]*.32||base[i+1]>base[i]*.59&&base[i+2]<base[i]*.23)
  if(dye){
   colors.array[i]=current.collar.visible?base[i]:base[i+2]
   colors.array[i+2]=current.collar.visible?base[i+2]:base[i]
  }
 }
 colors.needsUpdate=true
}
$('#pause').onclick=e=>{pause=!pause;e.target.textContent=pause?'Animer':'Pause'}
$('#face').onclick=()=>{zoom=.8;yaw=.22;pitch=0}
$('#all').onclick=()=>{zoom=3.1;yaw=.1;pitch=0}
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
 p.look=(eyes-50)*.00115
 p.mood=p.mood.map((x,i)=>x+k*(expressions[p.expression][i]-x))
 if(pause)p.mood=expressions[p.expression].slice()
 if((!pause&&time-(p.lastTime||0)>.032)||p.last!==p.expression||p.oldLook!==p.look||p.wasPaused!==pause){
  paint(p);p.lastTime=time;p.wasPaused=pause;p.oldLook=p.look;p.last=p.expression
 }
 const a=p.body.geometry.attributes.position,f=a.array
 if(p.transition){
  const step=p.transition<.02?1:k
  if(wasm&&f.byteLength*2<=wasm.memory.buffer.byteLength){
   const buffer=new Float32Array(wasm.memory.buffer)
   buffer.set(f);buffer.set(p.to,f.length);wasm.mix(f.byteLength,step);f.set(buffer.subarray(0,f.length))
  }else for(let i=0;i<f.length;i++)f[i]+=(p.to[i]-f[i])*step
  a.needsUpdate=true;p.body.geometry.computeVertexNormals();p.transition*=1-step
 }
 const breath=Math.sin(time*1.94+Number(p.rune))
 p.body.scale.set(1+(shape-50)*.003,1,1+.002*breath)
 const pivot=p.pose&&p.poses[p.pose]?p.poses[p.pose].pivot:null
 const v=[0,0,4.51].map((x,i)=>pivot?x+(pivot[i]-x)*p.amount:x)
 if(p.body.material.wind)p.body.material.wind.value=time*1.78
 p.group.position.lerp(new T.Vector3(v[0],v[2]+.32+.009*breath,-v[1]),p.transition?k:1)
 p.group.rotation.set(.023*breath,.065*Math.sin(time*.85),.006*(tilt-50)+.02*breath)
 p.flow.rotation.z=.023*Math.sin(time*2.15)
 const skin=p.skin.geometry.attributes.position,base=p.skin.base
 for(let i=0;i<base.length;i+=3){
  const y=base[i+1],jaw=Math.max(0,-y-.4)
  skin.array[i]=base[i]*(1+(width-50)*.003*Math.max(0,1-Math.abs(y+.43)*1.9))
  skin.array[i+1]=y-jaw*p.mood[2]*.74
  skin.array[i+2]=base[i+2]+Math.max(0,1-Math.abs(y+.34)*5)*p.mood[1]*.32
 }
 skin.needsUpdate=true
}
function animate(now){
 const dt=Math.min(.09,(now-previous)/1000);previous=now
 if(!pause)time+=dt
 for(const p of people)update(p,dt)
 draw();requestAnimationFrame(animate)
}
function save(blob,ext){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='epreuves.'+ext;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
$('#png').onclick=()=>cv.toBlob(b=>save(b,'png'))
$('#glb').onclick=async()=>{
 const {GLTFExporter}=await import('./GLTFExporter.js')
 const snap=new T.Group()
 for(const p of people){
  const copy=p.root.clone()
  copy.traverse(m=>{if(m.isMesh){m.geometry=m.geometry.clone();m.geometry.deleteAttribute('hem')}})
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
