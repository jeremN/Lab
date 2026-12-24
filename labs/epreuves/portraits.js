const T=THREE,$=s=>document.querySelector(s),canvas=$('canvas')
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,22)
const renderer=new T.WebGLRenderer({canvas,alpha:true})
const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
const material=new T.ShaderMaterial({
 uniforms:{brush:{value:null},paint:{value:0},mica:{value:1}},side:T.DoubleSide,vertexColors:true,
 vertexShader:`uniform float mica;attribute vec3 rest;
 varying vec3 tint,N,P;
 void main(){
  tint=color;N=normalMatrix*normal;P=rest;if(mica>.5){
   P.xy/=.65;
   P.z=3.78+(P.z-4.525)/.675;
  }else P.z-=.227;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 uniform sampler2D brush;uniform float paint;
 varying vec3 tint,N,P;
 void main(){
  vec3 n=normalize(N);
  float f=dot(n,normalize(vec3(-.44,.72,.47)));
  float band=smoothstep(.04,.11,f);
  vec3 col=tint*mix(vec3(.65,.586,.695),vec3(1.,.992,.978),band);
  float face=1.-step(.015,distance(tint,vec3(1.,.886,.788)));
  if(face>.5&&P.z>3.74&&P.y<0.){
   col=mix(vec3(1.,.738,.672),tint,smoothstep(-.64,.15,f));
   vec2 cheek=vec2((abs(P.x)-.27)*7.,(P.z-4.055)*12.);
   col=mix(col,vec3(1.,.525,.46),.42*exp(-dot(cheek,cheek)));
  }
  if(P.z>3.64&&tint.r>.94&&tint.b<.7&&tint.g>.45){
   col=mix(col,vec3(1.,.525,.489),.76*(1.-smoothstep(3.75,4.355,P.z)));
   float h=abs(P.z-4.635-.036*cos(17.*P.x+P.y));
   col+=vec3(.078,.106,.133)*(1.-smoothstep(.007,.041,h))*smoothstep(-.02,.58,f);
  }
  if(P.z>3.76&&P.y<0.&&tint.b>.8&&tint.g>.88)col=mix(col,tint,.86);
  if(P.z<3.74){
   float shadow=1.-smoothstep(-.47,-.39,f);
   col*=1.-shadow*.19;
   col+=vec3(.056,.05,.046)*smoothstep(.59,.62,f);
  }
  float rim=1.-smoothstep(.09,.32,abs(n.z));
  col+=rim*vec3(.11,.062,.047)*step(.19,tint.r);
  col+=smoothstep(.904,.919,f)*vec3(.065,.049,.036);
  if(paint>.5){
   // Coordonnées de repos, identiques même quand le buste se retourne.
   vec2 uv=vec2(P.x+.61*P.y,P.z-.43*P.y);
   float dry=texture2D(brush,uv*.52).r-.525;
   float wet=texture2D(brush,vec2(uv.y,-uv.x)*.223).r-.525;
   float stroke=dry+.78*wet;
   float light=smoothstep(-.49,.78,f+stroke*1.6);
   vec3 pigment=tint*mix(vec3(.46,.48,.69),vec3(1.11,1.01,.92),light);
   pigment+=vec3(.045,.044,.108)*(1.-light)+vec3(.98,.79,.64)*stroke*.61;
   pigment+=vec3(.26,.16,.095)*smoothstep(.76,1.,f+dry);
   pigment+=rim*mix(vec3(.27,.18,.32),vec3(.46,.23,.09),smoothstep(-.35,.35,n.x));
   float preserve=face>.5?.77:(P.z>3.78&&tint.b>tint.r?.64:.13);
   col=mix(pigment,col,preserve);
  }
  gl_FragColor=vec4(col,1.);
 }`
})
const screen=new T.Scene(),lens=new T.Camera()
const paper=new T.ShaderMaterial({
 uniforms:{cutout:{value:0},ink:{value:0},tex:{value:target.texture},depth:{value:target.depthTexture},px:{value:new T.Vector2()},ground:{value:0},wide:{value:0}},
 vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 p;uniform vec2 px;uniform sampler2D tex,depth;uniform float ground,wide,ink,cutout;
 void main(){
  float d=texture2D(depth,p).x;
  vec3 col=texture2D(tex,p).rgb;
  float line=0.;
  if(d>.999){
   vec2 a=vec2((p.x-.5)*wide,(p.y-ground)*12.);
   col=vec3(.997,.99,.96)-.085*exp(-dot(a,a)*13.);
  }else{
   for(int i=0;i<8;i++){
    float angle=float(i)*.785398;
    vec2 uv=p+vec2(cos(angle),sin(angle))*px;
    float dz=texture2D(depth,uv).r-d;
    line=max(line,smoothstep(.0012,.006,dz));
   }
   col=mix(col,vec3(.14,.086,.16),.84*line);
  }
  if(ink>.5){
   float grey=dot(col,vec3(.28,.59,.13));
   vec2 xy=gl_FragCoord.xy;
   float hatch=sin((xy.x-xy.y)*1.17);
   float dots=cos(xy.x*1.6)*cos(xy.y*1.6);
   float tone=smoothstep(.15,.83,grey+.135*dots-.12*step(.82,hatch));
   col=vec3(.049+.951*tone*(1.-line*.91));
  }
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  gl_FragColor=vec4(col+(grain-.5)*.021,1.-cutout*step(.999,d));
 }`
})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),paper))
const cache=new Map()
async function load(id){
 const res=await fetch(id+'.bin?v=6')
 if(!res.ok)throw Error('Modèle indisponible')
 const buf=await res.arrayBuffer(),n=new DataView(buf).getUint32(0,true)
 const vertices=new Float32Array(3*n),normals=new Int8Array(n*3),rgb=new Uint8Array(n*3)
 const raw=new Uint8Array(buf,24),v=new Int16Array(buf,24)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){
  vertices[3*i+j]=v[i*6+j]/5000
  normals[3*i+j]=raw[i*12+6+j]
  rgb[3*i+j]=raw[i*12+9+j]
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(vertices,3))
 // Même ordre de sommets à chaque pose. Les fards restent sur les joues.
 const rest=id.startsWith('mica-')?(await cache.get('mica')).geometry.attributes.position:g.attributes.position
 if(rest.count!==n)throw Error('Pose incompatible')
 g.setAttribute('rest',rest)
 g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
 g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
 g.setIndex(new T.BufferAttribute(new Uint16Array(buf,24+n*12),1))
 const counts=Array.from(new Uint32Array(buf,4,5))
 if(counts.reduce((a,b)=>a+b)!==g.index.count)throw Error('Plages de dessin invalides')
 g.userData.counts=counts
 const mesh=new T.Mesh(g,[material,material])
 mesh.rotation.x=-Math.PI/2
 return mesh
}
let pose='',expression=0
function modelKey(){return id+pose}
let subject,yaw=0,tilt=.02,zoom=1,view=0,id
const views=[...document.querySelectorAll('nav button')],people=[...document.querySelectorAll('aside button')]
const moods=[...document.querySelectorAll('#moods button')]
function express(i){
 expression=i
 moods.forEach((v,j)=>v.setAttribute('aria-pressed',j===i))
 if(!subject)return
 const g=subject.geometry,counts=g.userData.counts
 g.clearGroups()
 g.addGroup(0,counts[0],0)
 g.addGroup(counts.slice(0,i+1).reduce((a,b)=>a+b),counts[i+1],1)
 render()
}
moods.forEach((v,i)=>v.onclick=()=>express(i))
function render(){
 if(!subject)return
 const ratio=innerWidth/innerHeight
 zoom=T.MathUtils.clamp(zoom,.71,4)
 tilt=T.MathUtils.clamp(tilt,-.7,.85)
 const close=view===3,h=(close?Math.max(id==="mica"?1.64:2.42,(id==="mica"?1.72:1.98)/ratio):Math.max(innerWidth<740?(id==="mica"?9.6:8.21):7.45,2.77/ratio))/zoom
 const mica=id==='mica'
 material.uniforms.mica.value=+mica
 const center=close?(mica?4.93:4.58):innerWidth<740?(mica?2.66:2.54):2.8
 const focus=pose==='-course'&&close?-.45:0
 camera.position.setFromSphericalCoords(10,Math.PI/2-tilt,yaw)
 camera.position.y+=center;camera.position.z-=focus;camera.lookAt(0,center,-focus)
 camera.top=.5*h;camera.bottom=-camera.top
 camera.right=h*ratio*.5;camera.left=-camera.right
 camera.updateProjectionMatrix()
 paper.uniforms.wide.value=h*ratio
 paper.uniforms.ground.value=.5-center*Math.cos(tilt)/h
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(screen,lens)
}
$('#png').onclick=e=>{
 if(!subject){e.preventDefault();return}
 const a=e.currentTarget
 const k=Math.min(3,Math.sqrt(6000000/(innerWidth*innerHeight)),renderer.capabilities.maxTextureSize/Math.max(innerWidth,innerHeight))
 try{
  paper.uniforms.cutout.value=1
  size(k)
  a.download=modelKey()+'-'+moods[expression].textContent+'.png'
  a.href=canvas.toDataURL()
 }finally{
  paper.uniforms.cutout.value=0
  resize()
 }
}
function resize(){
 const k=Math.min(2,Math.sqrt(2950000/(innerWidth*innerHeight)))
 size(k)
}
function size(k){
 renderer.setPixelRatio(k);renderer.setSize(innerWidth,innerHeight,false)
 target.setSize(canvas.width,canvas.height);paper.uniforms.px.value.set(1/canvas.width,1/canvas.height)
 render()
}
function frame(i){
 view=i;yaw=[0,Math.PI/2,Math.PI,pose==='-revers'?1.39:-.19][i];tilt=.02;zoom=1
 views.forEach((v,j)=>v.setAttribute('aria-pressed',j===i))
 render()
}
async function choose(){
 const previous=id
 const key=id=location.hash==='#rune'?'rune':'mica'
 if(previous&&previous!==id&&pose){yaw=0;tilt=.02;zoom=1;view=0}
 if(key==='rune')pose=''
 $('#run').hidden=key==='rune'
 $('#turn').hidden=key==='rune'
 $('#run').setAttribute('aria-pressed',pose==='-course')
 $('#turn').setAttribute('aria-pressed',pose==='-revers')
 const file=modelKey()
 if(!cache.has(file))cache.set(file,load(file))
 try{
  const mesh=await cache.get(file)
  if(id!==key||file!==modelKey())return
  if(subject)scene.remove(subject)
  subject=mesh;scene.add(subject)
  people.forEach(a=>a.setAttribute('aria-pressed',a.textContent.toLowerCase()===key))
  $('#sheet').href=key==='mica'?'mica-concept.png':'rune.webp'
  $('h1').textContent=key==='rune'?'Rune':'Mica'
  express(expression)
 }catch(e){cache.delete(file);$('h1').textContent='Modèle indisponible';console.error(e)}
}
function togglePose(next){
 pose=pose===next?'':next
 const reverse=pose==='-revers'
 view=reverse?3:0
 tilt=reverse?-.15:.02
 yaw=reverse?2.36:pose?-1.05:0
 zoom=reverse?.82:1
 views.forEach(v=>v.setAttribute('aria-pressed',false))
 choose()
}
$('#run').onclick=()=>togglePose('-course')
$('#turn').onclick=()=>togglePose('-revers')
const paint=material.uniforms.paint
$('#paint').onclick=async()=>{
 const button=$('#paint')
 if(!material.uniforms.brush.value){
  button.disabled=true
  try{
   const tex=await new T.TextureLoader().loadAsync('gouache.webp')
   tex.wrapS=tex.wrapT=T.MirroredRepeatWrapping
   material.uniforms.brush.value=tex
  }finally{button.disabled=false}
 }
 paper.uniforms.ink.value=0
 $('#ink').setAttribute('aria-pressed',false)
 paint.value=1-paint.value
 button.setAttribute('aria-pressed',!!paint.value)
 render()
}
$('#ink').onclick=()=>{
 paint.value=0
 $('#paint').setAttribute('aria-pressed',false)
 const u=paper.uniforms.ink
 u.value=1-u.value
 $('#ink').setAttribute('aria-pressed',!!u.value)
 render()
}
people.forEach(a=>a.onclick=()=>location.hash=a.textContent.toLowerCase())
views.forEach((a,i)=>a.onclick=()=>frame(i))
const points=new Map()
function gap(){const [a,b]=points.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);points.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>points.delete(e.pointerId)
canvas.onpointermove=e=>{
 const a=points.get(e.pointerId)
 if(!a)return
 const dist=gap();points.set(e.pointerId,e)
 if(dist)zoom*=gap()/dist
 else{yaw-=(e.x-a.x)*.011;tilt+=(e.y-a.y)*.005}
 views.forEach(v=>v.setAttribute('aria-pressed',false))
 render()
}
canvas.onwheel=e=>{e.preventDefault();zoom*=Math.exp(-e.deltaY*.001);render()}
canvas.onkeydown=e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){yaw+=e.key==='ArrowLeft'?-.13:.13;render()}
}
addEventListener('resize',resize)
addEventListener('hashchange',choose)
resize();frame(0);choose()
