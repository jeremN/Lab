const T=THREE,$=s=>document.querySelector(s),cv=$('canvas'),scene=new T.Scene()
const renderer=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true,preserveDrawingBuffer:true})
const cam=new T.OrthographicCamera(-1,1,1,-1,.1,80)
scene.add(new T.HemisphereLight(0xfff7f5,0xfaced9,1.52))
const sun=new T.DirectionalLight(0xfff4ea,1.5)
sun.position.set(-3,6,5);scene.add(sun)
let yaw=.22,pitch=.04,zoom=1,people=[],pause=false,time=0,previous=0
function manga(mat,cloth=false,skin=false){
 mat.onBeforeCompile=shader=>{
  // Deux échelles de grain de papier sur le dessin final.
  shader.fragmentShader=shader.fragmentShader.replace('#include <colorspace_fragment>',`
   #include <colorspace_fragment>
   vec2 sheet=gl_FragCoord.xy;
   float tooth=fract(52.982*fract(dot(sheet,vec2(.06711,.005837))));
   float spot=fract(52.982*fract(dot(floor(sheet*.54),vec2(.04111,.01687))));
   gl_FragColor.rgb+=.045*(tooth-.5)+.028*(spot-.5);`)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>', `
    float facing=abs(dot(normal,normalize(vViewPosition)));
    float light=dot(normal,normalize(vec3(-.5,.7,.45)));
    vec3 shaded=diffuseColor.rgb*mix(vec3(.64,.48,.59),vec3(1.05,1.,.93),smoothstep(.06,.14,light));
    outgoingLight=mix(outgoingLight,shaded,.39);
    outgoingLight=mix(outgoingLight,vec3(.048,.014,.026),.68*(1.-smoothstep(.035,.22,facing)));
    float fleck=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    outgoingLight*=.983+.034*fleck;
    #include <opaque_fragment>`)
  if(skin){
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 wash=diffuseColor.rgb*mix(vec3(.74,.59,.65),vec3(1.05,1.,.945),smoothstep(-.51,.59,light));
    outgoingLight=mix(wash,outgoingLight,.13);
    float contour=smoothstep(.15,.55,facing);
    outgoingLight*=mix(vec3(.71,.51,.47),vec3(1.,.98,.951),contour);
    outgoingLight+=vec3(.034,.009,.002)*smoothstep(.2,.8,light);
    outgoingLight=mix(outgoingLight,vec3(.11,.026,.031),.78*(1.-smoothstep(.0,.17,facing)));
    #include <opaque_fragment>`)
  }else if(!cloth){
   shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
    outgoingLight*=vec3(1.24,1.18,1.13);
    if(vMapUv.y<.99){
      float stroke=1.-smoothstep(.01,.21,facing);
      vec3 dye=diffuseColor.rgb;
      outgoingLight=mix(dye,outgoingLight,.065);
      outgoingLight=mix(outgoingLight,vec3(.048,.014,.028),.34*stroke);
    }
    if(vMapUv.y>=.99)outgoingLight=mix(outgoingLight,vec3(.042,.012,.018),.65*(1.-smoothstep(.02,.24,facing)));
    #include <opaque_fragment>`)
  }
  if(cloth){
   shader.uniforms.wind={value:0}
   mat.wind=shader.uniforms.wind
   shader.fragmentShader='varying vec3 thread;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
     float weave=sin(dot(thread,vec3(710.,48.,314.)))*sin(dot(thread,vec3(137.,221.,-561.)));
     outgoingLight*=.99+.078*weave*(1.-smoothstep(.002,.012,length(fwidth(thread))));
     outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.09,.86,.74),.35);
     #include <opaque_fragment>`)
   shader.vertexShader='varying vec3 thread;attribute float hem;uniform float wind;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    thread=position;
    transformed.x+=.056*hem*sin(wind+position.z*3.);
    transformed.y+=.036*hem*cos(wind+position.z*5.+position.x*2.);
   `)
  }
 }
 mat.customProgramCacheKey=()=>cloth?'textile':skin?'portrait':'ink'
 return mat
}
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
function paint(person){
 const {ctx:g,mood:[eye,smile,gap,brow,w,arc,asym,pupil,,lookY],rune}=person
 g.resetTransform();g.drawImage(person.paper,0,0)
 g.setTransform(480,0,0,-480,512,512)
 g.lineCap='round'
 const ink=rune?'#321625':'#43212a'
 function glow(x,y,w,h,c){
  g.save();g.translate(x,y);g.scale(w,h)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,c);grad.addColorStop(1,c.slice(0,7)+'00')
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.fillStyle=ink;g.restore()
 }
 function path(d,c,w=0){
  const p=new Path2D(d)
  if(w){g.lineWidth=w;g.strokeStyle=c;g.stroke(p)}
  else{g.fillStyle=c;g.fill(p)}
  return p
 }
 function disc(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
 g.save()
 g.translate(0,rune?.005:-.03)
 glow(0,-.43,.16,.12,'#ed795caa');glow(0,-.6,.24,.1,'#e7656e77')
 // Trait de plume fin sur l'arête et les ailes du nez.
 path('M-.022 -.287 Q-.05 -.352 -.086 -.404 Q-.102 -.436 -.061 -.45','#8e493377',.005)
 path('M-.079 -.426 q.024 -.036 .073 -.033','#fff1d2b0',.009)
 g.restore()
 const blink=pause?1:Math.min(1,Math.abs((time+Number(rune))%4.7-3)*10)
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  glow(.39,-.32+smile*.44,.33,.15,'#ed776e3a')
  glow(.32,-.085,.28,.14,'#923c3c75')
  for(let i=0;i<10;i++)path('M'+(.26+i*.027)+' '+(-.329+.019*Math.cos(i))+' l.021 .047','#b7363939',.004)
  g.save();g.translate(0,rune?.005:-.03)
  path('M.036 -.454 q.024 .015 .044 -.004','#933d38',.011)
  path('M.059 -.459 q.045 .022 .027 .05','#c4675180',.005)
  g.restore()
  g.translate(rune?.031:.014,0)
  g.scale(rune?1.008:.985,1)
  const h=eye*blink*(rune?.96:.785),b=brow+s*asym
  const browInk=rune?ink:'#88412c'
  path(`M.103 ${.042+b} Q.382 ${.173+b*.19} .592 .058 Q.389 ${.134+b*.13} .144 ${.014+b} Z`,browInk)
  for(let j=0;j<4;j++)path(`M${.12+j*.026} ${.019+b} l.039 .041`,browInk,.004)
  const left=-.169+brow*.26,right=-.126-arc*.13+(rune?.018:0),mid=(left+right)*.5+arc-(1-blink)*.047
  const top=mid+.108*h,low=mid-.09*h
  const lid=`M.13 ${left} C.228 ${top} .421 ${top+.032*h} .517 ${right}`
  if(h>.025){
   g.save()
   g.clip(path(lid+` C.414 ${low} .242 ${low} .13 ${left}Z`,'#fff4e6'))
   const x=.315+s*(person.look+.015*Math.sin(time*1.25)+asym*.41),y=-.142+lookY
   g.translate(x,y);g.scale(pupil,pupil)
   disc(0,0,.096,ink);disc(0,0,.088,rune?'#a05021':'#68527e')
   glow(0,-.064,.108,.073,rune?'#ffca56ff':'#c3c0e8ff')
   for(let j=0;j<19;j++){
    const t=j*.33
    path(`M${.061*Math.cos(t)} ${.061*Math.sin(t)} l${.027*Math.cos(t)} ${.027*Math.sin(t)}`,'#ffe7ce6b',.004)
   }
   disc(0,.01,.054,'#291f36')
   g.restore()
   g.save();g.clip(new Path2D(lid+` C.414 ${low} .242 ${low} .13 ${left}Z`))
   g.save();g.translate(0,-.035);path(lid+' L.6 .26 L.08 .26Z','#42182c6c')
   g.restore()
   disc(x-.045*s,y+.024,.017,'#fff');disc(x+.041*s,y-.035,.011,'#fff8df')
   g.restore()
  }
  path(lid+` L.589 ${right+.047} L.505 ${right+.039} C.394 ${top+.058} .211 ${top+.018} .13 ${left}Z`,ink)
  path(lid,ink,.018)
  if(h>.19){
   path(`M.134 ${left+.013} C.22 ${top+.09} .41 ${top+.114} .518 ${right+.059}`,'#7439398a',.009)
   path(`M.155 ${left-.012} Q.231 ${low-.033} .344 ${low+.002}`,'#ffecdb',.008)
  }
  if(h>.19){
   // Cils effilés suivant la courbure de la paupière supérieure.
   const curve=t=>[(1-t)**3*.13+3*t*(1-t)**2*.228+3*t*t*(1-t)*.421+t**3*.517,
    (1-t)**3*left+3*t*(1-t)**2*top+3*t*t*(1-t)*(top+.032*h)+t**3*right]
   for(let j=0;j<13;j++){
    const t=.25+.06*j,[px,py]=curve(t)
    path(`M${px} ${py} q.013 .036 ${.082*t-.029} ${.037+.035*t+.011*Math.sin(j*4)} q${-.06*t+.023} -.032 ${.038-.086*t} ${-.045-.035*t}`,ink)
   }
   for(let j=0;j<7;j++){
    const t=.15+j*.056,px=.517-.387*t,py=right*(1-t)**3+3*t*(1-t)*low+left*t**3
    path(`M${px} ${py} l.009 ${-.01-.012*Math.cos(j)}`,'#682a28bd',.004)
   }
  }
  if(h<=.19)for(let j=0;j<4;j++)path(`M${.44+j*.026} ${right+.031+.04*h-j*.016} l.049 .044`,ink,.009)
  path(`M.193 ${left+.047} Q.326 ${top+.107} .496 ${right+.066}`,'#913c3f91',.006)
  path(`M.224 ${low+.006} q.082 -.041 .182 .014`,'#843b3556',.004)
  path(`M.371 ${low+.016*h} Q.467 ${low+.008*h} .517 ${right}`,ink,.006)
  g.restore()
 }
 disc(-.016,rune?-.382:-.419,.014,'#fff7dd')
 g.save()
 g.translate(0,(rune?-.017:-.053)*(1-gap*2))
 g.scale(rune?1:1.16,1)
 const l=-.606+smile-asym*.26,r=-.606+smile+asym*.26
 const top=-.606+.63*gap-.54*smile,base=top-1.42*gap-.009
 const lip=`M${-w} ${l} C${-w*.56} ${top} ${w*.56} ${top} ${w} ${r}`
 glow(0,-.629-gap*.39,w*1.14,.074+gap*.45,'#dc55568a')
 const rose=rune?'#ae504e77':'#ce49379c'
 path(lip+` Q${w*.4} ${top+.041} .039 ${top+.034} L0 ${top+.026} L-.035 ${top+.033} Q${-w*.47} ${top+.039} ${-w} ${l}Z`,rose)
 const below=-.613-gap*.72
 path(`M${-w} ${l} C${-w*.67} ${base} ${w*.67} ${base} ${w} ${r} Q.078 ${below-.096} -.038 ${below-.056} Q${-w*.7} ${below-.032} ${-w} ${l}`,'#ec715c6a')

 g.save()
 g.clip(path(lip+` C${w*.67} ${base} ${-w*.67} ${base} ${-w} ${l}Z`,'#672836'))
 disc(.012,-.796,.143,'#f48982')
 if(smile>.03||brow<-.05)path(`M-.28 -.47 H.28 L.28 -.524 Q0 ${-.743+.39*gap} -.28 -.524Z`,'#fff4dd')
 g.restore()
 path(lip,ink,.01)
 disc(-.029,below-.024,.009,'#fff3dc');disc(-.005,below-.023,.005,'#fff5e4')
 path(`M-.046 ${-.644-gap*.72} q.044 -.009 .078 .001`,'#fff2e4',.011)
 g.restore()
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
 const fibre=fibres(rune)
 const person={paper:pigments(rune),root,group,name,rune,tex,ctx:canvas.getContext('2d'),mood:expressions[0].slice(),expression:0,look:0}
 const v=new DataView(await bytes(name+'.tete?v=35'))
 const batches={}
 let k=0,streak=0
 while(k<v.byteLength){
  const part=new TextDecoder().decode(new Uint8Array(v.buffer,k,16)).replaceAll('\0','')
  const key=part==='Visage'?'skin':part==='Carré'?'short':
   ['Col','Galon','Broche','Pierre'].includes(part)?'collar':
   ['Torsade','Chignon','Béret','Insigne'].includes(part)?'hat':['Mèche','Encre','Ruban','Boucle','Plume'].includes(part)?'flow':'fixed'
  const {p,c,f,st}=batches[key]??={p:[],c:[],f:[],st:[]}
  const n=v.getUint32(k+16,true),m=v.getUint32(k+20,true),offset=p.length/3;k+=24
  // Pour une surface tubulaire, chaque section sauf la dernière porte deux triangles par sommet.
  const cols=n-m/2,rows=n/cols-1
  const strand=['Cheveux','Frange','Torsade','Boucle','Carré','Mèche','Épi','Encre','Chignon'].includes(part)
  const band=streak++%8,seed=(streak*.61803399)%1
  for(let i=0;i<n;i++,k+=9){
   const x=v.getInt16(k,true)/8000,y=v.getInt16(k+2,true)/8000,z=v.getInt16(k+4,true)/8000
   p.push(x,y,z)
   if(!strand){
    st.push(.5,.997)
    for(let j=0;j<3;j++)c.push(Math.round(255*Math.pow(v.getUint8(k+6+j)/255,2.2)))
    continue
   }
   const side=Math.sin((part==='Cheveux'?12:1)*2*Math.PI*(i%cols)/cols)
   const t=Math.floor(i/cols)/rows
   st.push((.5+.47*side+band)/8,.977-.963*t)
   c.push(...hairTone(rune,x,y,z,seed,side,t,cols<6))
  }
  for(let i=0;i<m*3;i++,k+=2)f.push(offset+v.getUint16(k,true))
 }
 for(const [key,{p,c,f,st}] of Object.entries(batches)){
  const g=geometry(p,c,f),skin=key==='skin'
  if(skin){
   const uv=[]
   for(let i=0;i<p.length;i+=3)uv.push(.5+.46875*p[i],p[i+2]>.12?.5+.46875*p[i+1]:.98)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  if(!skin)g.setAttribute('uv',new T.Float32BufferAttribute(st,2))
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,map:skin?tex:fibre,vertexColors:!skin,roughness:.89}))
  manga(mesh.material,false,skin);group.add(mesh);person[key]=mesh;mesh.base=g.attributes.position.array.slice()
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
  const g=geometry(folds(p,decode(raw,12)),rgb,idx)
  patron(p,g,new Uint8Array(ao),data)
  p.body=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,map:p.textiles[0]}))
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
 $('#fit').href=name+'-face-lab.json'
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
 if(!p.poses[key]){const raw=await bytes(p.name+'-'+key+'.bin');p.poses[key]=folds(p,decode(raw,9));p.poses[key].pivot=new Float32Array(raw.slice(-36))}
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
 if(current.rune){
  current.textiles[1]??=textile(true,true)
  current.body.material.map=current.textiles[current.collar.visible?0:1]
  return
 }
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
 p.group.rotation.set(.023*breath+p.mood[8],.065*Math.sin(time*.85),.006*(tilt-50)+.02*breath+p.mood[6]*1.8)
 // Le col reste dans le repère du thorax lorsque le visage se penche.
 p.collar.quaternion.copy(p.group.quaternion).invert()
 // Chaque pointe suit la tête avec un retard croissant vers le bas.
 const locks=p.flow.geometry.attributes.position
 for(let i=0;i<locks.count;i++){
  const j=i*3,base=p.flow.base,h=Math.max(0,.64-base[j+1])
  locks.array[j]=base[j]+.029*h*Math.sin(time*2.15-.95*h+base[j])
  locks.array[j+2]=base[j+2]+.016*h*Math.cos(time*1.52-1.6*h)
 }
 locks.needsUpdate=true
 const skin=p.skin.geometry.attributes.position,base=p.skin.base
 for(let i=0;i<base.length;i+=3){
  const y=base[i+1],jaw=Math.max(0,-y-.4)
  skin.array[i]=base[i]*(1+(width-50)*.003*Math.max(0,1-Math.abs(y+.43)*1.9))
  const cheek=Math.max(0,1-Math.abs(y+.34)*5)*Math.max(0,1-Math.abs(Math.abs(base[i])-.39)*4)*Math.max(0,base[i+2])
  skin.array[i+1]=y-jaw*p.mood[2]*.67+cheek*p.mood[1]*.41
  skin.array[i+2]=base[i+2]+cheek*p.mood[1]*.52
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
 snap.userData.credit='Face Lab by toyxyz, https://github.com/toyxyz/Anime-Character-AI-Guide · CC BY 4.0 https://creativecommons.org/licenses/by/4.0/ · Fitted surfaces resampled and reshaped for Épreuves.'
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
