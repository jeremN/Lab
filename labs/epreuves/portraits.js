const T=THREE,$=s=>document.querySelector(s),canvas=$('canvas')
const scene=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,.1,22)
const action=new T.PerspectiveCamera(54,1,.78,15)
let camera=ortho
const renderer=new T.WebGLRenderer({canvas,alpha:true})
const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
const material=new T.ShaderMaterial({
 uniforms:{ochre:{value:1},wash:{value:null},clock:{value:0},joints:{value:new Float32Array(9)},brush:{value:null},paint:{value:0},mica:{value:1}},side:T.DoubleSide,vertexColors:true,
 vertexShader:`uniform float mica;attribute vec3 rest;attribute float cavity;
 attribute vec4 weights;
 uniform float clock;
 uniform vec3 joints[3];
 mat2 turn(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,s,-s,c);
 }
 varying vec2 st;varying vec3 tint,N,P; varying float ao;
 void main(){
  st=uv;ao=cavity;tint=color;N=normalMatrix*normal;P=rest;{
   P.xy/=vec2(mica>.5?.506:.493,.536);
   P.z=3.78+(P.z-4.535)/.567;
  }
  vec3 q=position,nn=normal;
  // Les pivots viennent du squelette posé, les poids du maillage neutre.
  float t=clock*(mica>.5?1.57:1.32);
  float inhale=sin(t),sway=sin(.5*t);
  if(weights.z>0.){
   vec3 elbow=rest.x<0.?joints[1]:joints[2];
   mat2 twist=turn(weights.z*(.037*sin(t+.4*rest.x)+.021*sway));
   q.yz=elbow.yz+twist*(q.yz-elbow.yz);
   nn.yz=twist*nn.yz;
  }
  if(weights.y>0.){
   vec3 neck=joints[0];
   mat2 glance=turn(.094*sway+.029*sin(1.5*t));
   mat2 nod=turn(.031*inhale-.024*sway);
   q-=neck;
   q.xy=glance*q.xy;nn.xy=glance*nn.xy;
   q.yz=nod*q.yz;nn.yz=nod*nn.yz;
   q+=neck;
  }
  mat2 lean=turn(weights.x*(.021*sway+.009*inhale));
  q.xz=vec2(0.,3.07)+lean*(q.xz-vec2(0.,3.07));
  nn.xz=lean*nn.xz;
  q.z+=weights.x*.036*inhale;
  q.y-=weights.x*.024*inhale;
  if(weights.w>0.){
   float phase=t*1.5+rest.x*2.7+rest.z*2.1;
   float flow=weights.w*(.115*sin(phase)+.039*sin(phase*2.+rest.y));
   q.x+=flow;
   q.y+=weights.w*.066*sin(phase+.9);
   q.z+=weights.w*.031*sin(phase*2.);
   nn.xz=turn(flow*.73)*nn.xz;
  }
  N=normalMatrix*nn;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);
 }`,
 fragmentShader:`
 uniform sampler2D brush,wash;uniform float ochre;uniform float paint,mica;
 varying vec2 st;varying vec3 tint,N,P; varying float ao;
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
   // Deux brosses orientées sur la forme au repos. Tons bleus dans
   // les occlusions et rebond vermillon du côté opposé à la lumière.
   vec2 uv=vec2(P.x+.57*P.y,P.z-.38*P.y);
   float dry=texture2D(brush,uv*.59).r-.525;
   float wet=texture2D(brush,vec2(uv.x+.31*uv.y,uv.y*.52)*.32).r-.525;
   // Marques allongées qui dérivent autour des genoux et des coudes.
   float bend=.075*sin(4.8*P.z+P.y)+.024*sin(9.*P.z+2.6*P.x);
   vec2 drag=vec2(uv.x-bend,.39*uv.y);
   float bristle=texture2D(brush,drag*.92).r-.525;
   float stroke=dry*.41+wet*.65+bristle*.51;
   // Les grandes masses de valeur précèdent les accents de brosse sèche.
   float key=dot(n,normalize(vec3(-.72,.79,.34)));
   float sky=smoothstep(-.4,.93,n.y+.31*wet);
   vec3 base=tint;
   if((mica<.5||ochre<.5)&&distance(tint,vec3(.843,.784,.255))<.015)base=vec3(.54,.728,.777);
   if((mica<.5||ochre<.5)&&distance(tint,vec3(.404,.514,.224))<.015)base=vec3(.26,.425,.506);
   float mass=key-.55*ao+.8*wet+.51*bristle;
   float light=.48*smoothstep(-.41,.84,mass)+.52*smoothstep(.04,.23,mass);
   vec3 shadow=base*vec3(.36,.405,.56)+vec3(.021,.027,.049);
   vec3 pigment=mix(shadow,base*vec3(1.09,1.04,.98),light);
   pigment+=sky*vec3(.058,.083,.11);
   pigment+=max(0.,n.x)*vec3(.111,.046,.017)*(1.-sky);
   // Pigments opposés au creux des plis et sur les arêtes exposées.
   vec3 warm=vec3(.212,.117,.037),cool=vec3(.05,.124,.23);
   pigment+=stroke*vec3(.34,.36,.38);
   pigment+=mix(cool,warm,light)*smoothstep(.082,.216,dry+.55*bristle);
   pigment+=smoothstep(.7,.92,mass+dry)*vec3(.121,.098,.058);
   float edge=pow(max(0.,1.-abs(n.z)),3.6);
   pigment+=edge*mix(vec3(.156,.18,.21),vec3(.44,.15,.046),smoothstep(-.35,.35,n.x));
   pigment*=1.-.52*ao;
   if(face>.5){
    // Occlusion de la frange et de la casquette, lumière chaude sur la joue.
    float fringe=smoothstep(4.21,4.36,P.z+.043*cos(P.x*18.)+.027*wet);
    vec3 umber=mix(vec3(.645,.311,.264),vec3(.455,.214,.203),mica);
    vec3 litSkin=mix(vec3(1.05,.852,.695),vec3(.94,.661,.475),mica);
    float cheek=exp(-45.*pow(abs(abs(P.x)-.24),2.)-145.*pow(abs(P.z-4.056),2.));
    pigment=mix(umber,litSkin,smoothstep(-.52,.46,key+.36*stroke-.58*fringe));
    pigment+=sky*vec3(.073,.057,.06)+wet*.18;
    pigment-=vec3(.125,.196,.183)*ao;
    if(P.z>3.78){
     vec2 orbital=(vec2(abs(P.x),P.z)-vec2(.21,4.212))*vec2(6.6,12.);
     pigment-=vec3(.069,.14,.12)*exp(-dot(orbital,orbital));
     pigment+=vec3(.066,-.101,-.053)*cheek;
    }
   }
   if(mica>.5){
    vec3 dye=texture2D(wash,st).rgb;
    if(st.y>.5) pigment+=1.18*(dye-vec3(.74,.72,.74));
    if(ochre>.5){
     // Les ombres violettes et les lumières franches de la planche.
     float plane=smoothstep(.04,.126,key-.43*ao+.21*wet);
     vec3 cel=tint*mix(vec3(.58,.52,.65),vec3(1.09,1.05,1.),plane);
     cel+=vec3(.049,.026,.067)*(1.-plane)+.065*sky;
     cel*=1.-.36*ao;
     pigment=mix(pigment,cel,.66);
     if(st.y>.5)pigment+=.68*(dye-vec3(.74,.72,.74));
     if(face>.5){
      vec3 peach=st.y>.001?dye:tint;
      pigment=peach*mix(vec3(.83,.64,.65),vec3(1.04,1.02,1.),smoothstep(-.4,.02,key-.32*ao));
      pigment-=ao*vec3(.075,.145,.16);
     }
     if(P.z>3.74&&tint.r>.94&&tint.g>.48&&tint.b<.72){
      pigment=mix(pigment,vec3(.94,.38,.32),.73*(1.-smoothstep(3.76,4.24,P.z)));
      float fleck=abs(P.z-4.62-.052*sin(P.x*13.+P.y*4.));
      pigment+=vec3(.23,.19,.16)*(1.-smoothstep(.006,.039,fleck))*smoothstep(-.35,.67,key);
     }
    }else if(face>.5&&st.y>.001)pigment+=.53*(dye-tint);
   }
   col=mix(pigment,col,P.z>3.78&&tint.b>tint.r?.53:.035);
  }
  gl_FragColor=vec4(col,1.);
 }`
})
const screen=new T.Scene(),lens=new T.Camera()
const paper=new T.ShaderMaterial({
 uniforms:{mica:material.uniforms.mica,ochre:material.uniforms.ochre,paint:material.uniforms.paint,cutout:{value:0},ink:{value:0},tex:{value:target.texture},depth:{value:target.depthTexture},px:{value:new T.Vector2()},ground:{value:0},wide:{value:0}},
 vertexShader:`varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 p;uniform vec2 px;uniform sampler2D tex,depth;uniform float ground,wide,ink,cutout,paint,mica,ochre;
 void main(){
  float d=texture2D(depth,p).x;
  vec3 col=texture2D(tex,p).rgb;
  float line=0.;
  if(d>.999){
   vec2 a=vec2((p.x-.5)*wide,(p.y-ground)*12.);
   col=mix(vec3(.997,.99,.96),vec3(1.,.999,.996),paint)-.135*exp(-4.2*a.x*a.x-19.*a.y*a.y);
  }else{
   for(int i=0;i<8;i++){
    float angle=float(i)*.785398;
    vec2 uv=p+vec2(cos(angle),sin(angle))*px;
    float dz=texture2D(depth,uv).r-d;
    line=max(line,smoothstep(.0012,.006,dz));
   }
   col=mix(col,vec3(.14,.086,.16),mix(.84,.24+.39*mica*ochre,paint)*line);
  }
  if(ink>.5){
   float grey=dot(col,vec3(.28,.59,.13));
   vec2 xy=gl_FragCoord.xy;
   float hatch=sin((xy.x-xy.y)*1.17);
   float dots=cos(xy.x*1.6)*cos(xy.y*1.6);
   float tone=smoothstep(.15,.83,grey+.135*dots-.12*step(.82,hatch));
   col=vec3(.049+.951*tone*(1.-line*.91));
   if(ink>1.5){
    float fibre=.026*sin(xy.y*.7+sin(xy.x*.18))+dots*.035;
    float value=grey+fibre;
    vec3 pigment=mix(vec3(.085,.12,.19),vec3(.25,.42,.49),smoothstep(.26,.31,value));
    pigment=mix(pigment,vec3(.8,.33,.2),smoothstep(.49,.54,value));
    pigment=mix(pigment,vec3(.97,.87,.68),smoothstep(.73,.78,value));
    col=mix(pigment,vec3(.069,.095,.15),line*.94);
   }
  }
  float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  gl_FragColor=vec4(col+(grain-.5)*.021,1.-cutout*step(.999,d));
 }`
})
screen.add(new T.Mesh(new T.PlaneGeometry(2,2),paper))
const cache=new Map()
async function load(id){
 const res=await fetch(id+'.bin?v=12')
 if(!res.ok)throw Error('Modèle indisponible')
 const buf=await res.arrayBuffer(),n=new DataView(buf).getUint32(0,true)
 const source=id.split('-')[0]
 const bind=source===id?null:(await cache.get(source)).geometry
 const stride=bind?9:12
 if(bind&&buf.byteLength!==24+n*stride+36)throw Error('Pose tronquée')
 const vertices=new Float32Array(3*n),normals=new Int8Array(n*3)
 const rgb=bind?null:new Uint8Array(n*3)
 const v=new DataView(buf,24)
 for(let i=0;i<n;i++)for(let j=0;j<3;j++){
  vertices[3*i+j]=v.getInt16(i*stride+2*j,true)/5000
  normals[3*i+j]=v.getInt8(i*stride+6+j)
  if(rgb)rgb[3*i+j]=v.getUint8(i*stride+9+j)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(vertices,3))
 // Même ordre de sommets à chaque pose. Les fards restent sur les joues.
 const rest=bind?bind.attributes.position:g.attributes.position
 if(bind){
  g.setAttribute('cavity',bind.attributes.cavity)
  g.setAttribute('uv',bind.attributes.uv)
  g.setAttribute('weights',bind.attributes.weights)
 }
 else{
  const data=await fetch(source+'.ao?v=12')
  const cavity=new Uint8Array(await data.arrayBuffer())
  if(!data.ok||cavity.length!==(source==='mica'?7:5)*n)throw Error('Occlusion incompatible')
  g.setAttribute('cavity',new T.BufferAttribute(cavity.subarray(0,n),1,true))
  g.setAttribute('weights',new T.BufferAttribute(cavity.subarray(n,5*n),4,true))
  const uv=source==='mica'?cavity.subarray(5*n):new Uint8Array(2*n)
  g.setAttribute('uv',new T.BufferAttribute(uv,2,true))
  if(source==='mica')material.uniforms.wash.value=await new T.TextureLoader().loadAsync('mica-lavis.png?v=12')
 }
 if(rest.count!==n)throw Error('Pose incompatible')
 g.setAttribute('rest',rest)
 g.setAttribute('normal',new T.BufferAttribute(normals,3,true))
 g.setAttribute('color',bind?bind.attributes.color:new T.BufferAttribute(rgb,3,true))
 g.setIndex(bind?bind.index:new T.BufferAttribute(new Uint16Array(buf,24+n*12,(buf.byteLength-24-36-n*12)/2),1))
 const counts=Array.from(new Uint32Array(buf,4,5))
 if(counts.reduce((a,b)=>a+b)!==g.index.count)throw Error('Plages de dessin invalides')
 g.userData.counts=counts
 g.userData.joints=new Float32Array(buf.slice(-36))
 const mesh=new T.Mesh(g,[material,material])
 mesh.rotation.x=-Math.PI/2
 return mesh
}
let pose='',expression=0
function modelKey(){return id+pose}
let subject,yaw=0,tilt=.02,zoom=1,view=0,id
const views=[...document.querySelectorAll('nav button')],people=[...document.querySelectorAll('aside button:not(#motion)')]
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
 const close=view===3
 let h=(close?Math.max(id==="mica"?1.47:1.65,(id==="mica"?1.46:1.39)/ratio):Math.max(innerWidth<740?9.6:7.45,2.77/ratio))/zoom
 const mica=id==='mica'
 material.uniforms.mica.value=+mica
 material.uniforms.joints.value=subject.geometry.userData.joints
 const dynamic=mica&&pose==='-elan'&&!close&&!views.some(v=>v.getAttribute('aria-pressed')==='true')
 camera=dynamic?action:ortho
 const center=dynamic?3.12:close?(mica?4.89:4.96):innerWidth<740?2.7:2.8
 const focus=pose==='-elan'&&close?(mica?-.65:.14):mica&&pose==='-course'?(close?-.45:.34):0
 camera.position.setFromSphericalCoords(dynamic?4.1:10,Math.PI/2-tilt,yaw)
 camera.position.y+=center;camera.position.z-=focus;camera.lookAt(0,center,-focus)
 // Garder les mains et les pieds dans le cadre, même de profil.
 let shift=0
 if(!close&&(zoom<=1||dynamic)){
  const pos=subject.geometry.attributes.position.array
  const dx=Math.cos(yaw),dy=Math.sin(yaw)
  const cos=Math.cos(tilt),sin=Math.sin(tilt)
  let extent=0,bottom=Infinity,top=-Infinity
  for(let i=0;i<pos.length;i+=3){
   const x=pos[i],z=pos[i+1]-focus
   const depth=dynamic?(dy*x-dx*z)*cos+(pos[i+2]-center)*sin:0
   const scale=4.1/(4.1-depth)
   extent=Math.max(extent,Math.abs(dx*x+dy*z)*scale)
   if(dynamic){
    const y=((pos[i+2]-center)*cos-(dy*x-dx*z)*sin)*scale
    bottom=Math.min(bottom,y);top=Math.max(top,y)
   }
  }
  h=Math.max(h,2.21*extent/ratio/(dynamic?zoom:1))
  if(dynamic){
   // Réserver la place des deux barres tactiles et centrer la silhouette projetée.
   const fraction=innerWidth<740?.60:.76
   h=Math.max(h,(top-bottom)/fraction/zoom)
   shift=(top+bottom)/h
  }
 }
 if(dynamic){
  camera.aspect=ratio
  camera.fov=360/Math.PI*Math.atan(h/8.2)
 }else{
  camera.top=.5*h;camera.bottom=-camera.top
  camera.right=h*ratio*.5;camera.left=-camera.right
 }
 camera.updateProjectionMatrix()
 if(dynamic){
  camera.projectionMatrix.elements[9]=shift
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
 }
 paper.uniforms.wide.value=h*ratio
 paper.uniforms.ground.value=.5-center*Math.cos(tilt)/h
 draw()
}
function draw(){
 renderer.setRenderTarget(target);renderer.render(scene,camera)
 renderer.setRenderTarget(null);renderer.render(screen,lens)
}
$('#png').onclick=e=>{
 if(!subject||subject.name!==modelKey()){e.preventDefault();return}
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
const palette=$('#palette')
palette.onclick=()=>{
 const value=material.uniforms.ochre.value=1-material.uniforms.ochre.value
 palette.setAttribute('aria-pressed',!!value)
 palette.textContent=value?'Ocre':'Azur'
 if(!paint.value)$('#paint').click()
 else render()
}
async function choose(){
 const previous=id
 const key=id=location.hash==='#rune'?'rune':'mica'
 if(previous!==id){
  pose='-appui';yaw=key==='rune'?-.34:.34;tilt=.015;zoom=1;view=0
  views.forEach(v=>v.setAttribute('aria-pressed',false))
 }
 palette.hidden=key!=='mica'
 $('#run').textContent=key==='rune'?'Salut':'Course'
 $('#reach').textContent=key==='rune'?'Appel':'Élan'
 $('#reach').setAttribute('aria-pressed',pose==='-elan')
 $('#stand').setAttribute('aria-pressed',pose==='-appui')
 if(!cache.has(key))cache.set(key,load(key))
 $('#run').setAttribute('aria-pressed',pose==='-course')
 $('#turn').setAttribute('aria-pressed',pose==='-revers')
 const file=modelKey()
 if(!cache.has(file))cache.set(file,load(file))
 try{
  const [mesh]=await Promise.all([cache.get(file),cache.get(key)])
  if(id!==key||file!==modelKey())return
  if(subject)scene.remove(subject)
  subject=mesh;subject.name=file;scene.add(subject)
  people.forEach(a=>a.setAttribute('aria-pressed',a.textContent.toLowerCase()===key))
  $('#sheet').href=key==='mica'?'mica-concept.png':'rune.webp'
  $('h1').textContent=key==='rune'?'Rune':'Mica'
  express(expression)
  if(playing&&!request)playback(true)
 }catch(e){
  cache.delete(file)
  cache.delete(key)
  if(file===modelKey())$('h1').textContent='Modèle indisponible'
  console.error(e)
 }
}
function togglePose(next){
 pose=pose===next?'':next
 const reverse=pose==='-revers'
 view=reverse?3:0
 tilt=reverse?-.15:.02
 yaw=reverse?2.36:pose==='-appui'?(id==='rune'?-.34:.34):pose?(id==='rune'?-.28:-1.05):0
 zoom=reverse?.82:1
 if(pose==='-elan'){yaw=id==='mica'?-.33:.47;tilt=id==='mica'?.04:-.12;zoom=id==='mica'?1:.93}
 views.forEach(v=>v.setAttribute('aria-pressed',false))
 choose()
}
$('#stand').onclick=()=>togglePose('-appui')
$('#reach').onclick=()=>togglePose('-elan')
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
 $('#ink').textContent='Encre'
 $('#ink').setAttribute('aria-pressed',false)
 paint.value=1-paint.value
 button.setAttribute('aria-pressed',!!paint.value)
 render()
}
$('#ink').onclick=()=>{
 paint.value=0
 $('#paint').setAttribute('aria-pressed',false)
 const u=paper.uniforms.ink
 u.value=(u.value+1)%3
 $('#ink').textContent=['Encre','Estampe','Couleur'][u.value]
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
const motion=$('#motion'),reduced=matchMedia('(prefers-reduced-motion: reduce)')
let playing=false,request=0,last=0
function animate(now){
 request=0
 if(!playing||document.hidden||!subject)return
 const elapsed=now-last
 if(!last||elapsed>=1000/24){
  if(last)material.uniforms.clock.value+=Math.min(.12,elapsed*.001)
  last=now
  draw()
 }
 request=requestAnimationFrame(animate)
}
function playback(on){
 playing=on
 cancelAnimationFrame(request)
 request=last=0
 motion.setAttribute('aria-pressed',on)
 motion.textContent=on?'Pause':'Animer'
 if(on&&!document.hidden)request=requestAnimationFrame(animate)
}
motion.onclick=()=>playback(!playing)
document.addEventListener('visibilitychange',()=>playback(playing))
reduced.addEventListener('change',()=>playback(!reduced.matches))
resize();frame(0);choose();$('#paint').click()
playback(!reduced.matches)
