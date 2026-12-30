import {meadow,tide} from './rivage.js'
const T=THREE,$=s=>document.querySelector(s),canvas=$('canvas'),status=$('output')
const renderer=new T.WebGLRenderer({canvas,antialias:true}),scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.05,110)
renderer.setPixelRatio(Math.min(1.7,devicePixelRatio))
renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
renderer.shadowMap.type=T.PCFSoftShadowMap
const sun=new T.DirectionalLight(0xffe6c6,1.89)
sun.position.set(-6,11,4);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10})
sun.shadow.mapSize.setScalar(innerWidth<600?1024:2048)
sun.shadow.bias=-.00035;sun.shadow.normalBias=.021
scene.add(sun,new T.HemisphereLight(0xfff8ea,0xe5acc1,1.47))
const world=new T.Group();scene.add(world)
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),{sin,cos,hypot}=Math
let seed=1
const rand=()=>((seed=seed*16807%2147483647)/2147483647)
const paper=document.createElement('canvas');paper.width=paper.height=150
const ctx=paper.getContext('2d')
for(let i=0;i<22500;i++){ctx.fillStyle='hsl(32 30% '+rand()*100+'%)';ctx.fillRect(i%150,Math.floor(i/150),1,1)}
document.body.style.setProperty('--grain','url('+paper.toDataURL()+')')
const N=96,step=16/N,coord=i=>i*step-8,idx=(i,j)=>j*(N+1)+i
const cell=(x,z)=>idx(...[x,z].map(v=>clamp(Math.round((v+8)/step),0,N)))
const palette=[['#839f4c','#fac8be','#488469','#f7edd9'],['#66a47b','#fff5a9','#247b72','#f7e9c2'],['#827ea6','#ed91ce','#595485','#ecdff4']]
function island(level){
 const h=[],path={}
 for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){
  const x=coord(i),z=coord(j),r=hypot(x,z)+.4*sin(2*x+z)+.26*sin(z*3)+.48*cos(x-z*1.6+level)
  let y=clamp((5.4-r)*.63,-1,.49)+.55*Math.exp(-((x+2)**2+(z+2)**2)/3)
  if(level===0&&Math.abs(x-.84*sin(z*1.15)-1.48)<.51)y=-.22
  if(level===1){
   y+=.94*clamp((4.25-hypot(x+1.35,z+1.63))*1.4,0,1)*clamp(y*3,0,1)
   if(z>.25&&Math.abs(x+1.4-.48*cos(z))<.53)y=-.22
  }
  if(level===2)y=Math.min(y,(hypot(x-.3,z+.45)-1.85)*.83)
  h.push(y)
  if(Math.abs(z-1.42-.26*sin(x*1.6))<.32&&Math.abs(x)<4.4)path[h.length-1]=1
 }
 if(level===1)return {h,path,items:[['home',-2,-1.7,2.4],['tower',-3,0],['tree',-3.5,-1],['tree',-2.6,-2.8],['tree',0,-2.8],['tree',.6,-1],['tree',2,1],['tree',3.3,1],['tree',2.2,-1]]}
 if(level===2)return {h,path,items:[['tower',-3,-1],['home',2.9,-1.1,1.3],['tree',-2,2],['tree',-3.4,.4],['tree',1.8,-3.3]]}
 return {h,path,items:[['home',-2,-1.7,2],['home',-.9,.2,1.2],['tower',3,-1],['tree',-3,1],['tree',-3.6,-.6],['tree',.3,-2.5],['tree',3.3,1],['tree',-1.9,-3.3]]}
}
let level=0,ink=false,data,history=[],tool=0
const key='ilot-jardins-1'
try{data=JSON.parse(localStorage.getItem(key))}catch{}
if(!data?.every?.(a=>a.h?.length===(N+1)**2)||data.length!==3)data=[0,1,2].map(island)
const active=()=>data[level],height=(x,z)=>active().h[cell(x,z)]
function save(){try{localStorage.setItem(key,JSON.stringify(data))}catch{status.textContent='Sauvegarde locale indisponible'}}
const geo=new T.PlaneGeometry(16,16,N,N).rotateX(-Math.PI/2)
const colors=new T.BufferAttribute(new Float32Array(geo.attributes.position.count*3),3)
geo.setAttribute('color',colors)
// Masquer le fond carré du maillage sous la découpe de la mer.
const bed=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
bed.onBeforeCompile=meadow
const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
const land=new T.Mesh(geo,bed)
land.receiveShadow=land.castShadow=true
world.add(land)
// La même carte d'altitude pilote le liseré d'écume et la transparence des hauts-fonds.
const levels=new T.DataTexture(new Uint8Array((N+1)**2),N+1,N+1,T.RedFormat)
levels.minFilter=levels.magFilter=T.LinearFilter
const sea=new T.Mesh(new T.PlaneGeometry(130,130).rotateX(-Math.PI/2),new T.ShaderMaterial({
 uniforms:{dusk:{value:0},levels:{value:levels},time:{value:0},lagoon:{value:new T.Color()},outline:{value:0}},
 vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:tide
}))
world.add(sea)
const blade=new T.ConeGeometry(1,1,3,1,true),petal=new T.OctahedronGeometry(1)
const pebble=new T.IcosahedronGeometry(1,1)
const cube=new T.BoxGeometry(),ball=new T.DodecahedronGeometry(1),cone=new T.CylinderGeometry(.68,1,1,12),tip=new T.ConeGeometry(1,1,10)
let pos=[],col=[],edge=[]
const temp=new T.Object3D(),v=new T.Vector3(),lines=new Map()
function part(g,c,x,y,z,w,h,d,rz=0,rx=0){
 temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,0,rz);temp.updateMatrix()
 const tint=new T.Color(c)
 function append(a,i,out){v.fromBufferAttribute(a,i).applyMatrix4(temp.matrix);out.push(v.x,v.y,v.z)}
 for(let i=0;i<(g.index||g.attributes.position).count;i++){
  append(g.attributes.position,g.index?g.index.getX(i):i,pos);col.push(tint.r,tint.g,tint.b)
 }
 if(ink&&w+h+d>.34){
  if(!lines.has(g))lines.set(g,new T.EdgesGeometry(g,30).attributes.position)
  const a=lines.get(g)
  for(let i=0;i<a.count;i++)append(a,i,edge)
 }
}
const box=(...a)=>part(cube,...a),wood='#704435',ivory='#ffefd2',tile='#d75e41',slate='#355366'
function house(x,y,z,w){
 const roof=w<1.6?'#4c5363':'#ac4932'
 box('#928479',x,y-.16,z,w+.06,.57,1.04)
 box(ivory,x,y+.46,z,w,.83,1)
 for(let row=0;row<2;row++)for(let i=0;i<Math.floor(w*4);i++){
  box(i%3?'#ac9483':'#897875',x-w/2+.13+i*.25,y+.015-row*.115,z+.527,.233,.106,.08)
 }
 for(let i=0;i<3;i++)box('#b69c81',x,y+.12-i*.066,z+.58+i*.115,.47,.09,.16)
 for(const s of [-1,1]){
  box(wood,x,y+.14,z+s*.512,w,.065,.044)
  box(wood,x+s*.21,y+.475,z+.509,.049,.76,.048)
  box(wood,x+s*(w*.5-.19),y+.69,z-.51,.05,.43,.045,s*.84)
  box(wood,x+s*w*.5,y+.51,z,.06,.77,.065)
  box(wood,x+s*w*.5,y+.87,z,.07,.07,1.07)
  box(slate,x+s*w*.51,y+.52,z-.24,.074,.34,.23)
  box('#ffdc94',x+s*(w*.51+.006),y+.54,z-.24,.08,.23,.14)
 }
 box(wood,x,y+.7,z+.54,.47,.082,.105)
 for(let i=0;i<4;i++)box('#80523a',x-.115+i*.076,y+.36,z+.564,.063,.58,.025)
 box('#ffca65',x+.087,y+.34,z+.598,.045,.045,.039)
 for(const s of [-1,1]){
  box(roof,x,y+1.14,z+s*.33,w+.28,.125,.92,0,s*.71)
  box(wood,x+s*(w/2-.05),y+.45,z+.504,.08,.92,.07)
  box(wood,x,y+.84,z+s*.52,w+.1,.1,.08)
  const n=Math.ceil((w+.32)/.17),pitch=(w+.32)/n
  for(let i=0;i<6;i++)for(let k=0;k<n;k++){
   const shade=new T.Color(roof).multiplyScalar(1.02+.38*rand())
   box(shade,x-w*.5-.16+(k+.5)*pitch,y+1.491-i*.106,z+s*(.095+i*.124),pitch*.99,.058,.199,0,s*.60)
  }
  for(let i=0;i<5;i++)box(wood,x+s*w*.505,y+.93,z-.4+i*.2,.04,.12,.064)
  for(let k=0;k<2;k++)box(wood,x+s*w*.5,y+1.12,z+(k?-.24:.24),.08,.08,.78,0,k?-.86:.86)
 }
 box(ivory,x,y+.971,z,w,.68,.68,0,.785)
 box(roof,x,y+1.55,z,w+.39,.113,.139)
 box(wood,x,y+.32,z+.52,.29,.68,.07)
 for(let i=.39;i<w*.5-.06;i+=.42)for(const s of [-1,1]){
  box(slate,x+i*s,y+.52,z+.515,.24,.31,.06)
  box('#ffce74',x+i*s,y+.52,z+.55,.16,.22,.02)
  box(wood,x+i*s,y+.52,z+.57,.024,.22,.02)
  box(wood,x+i*s,y+.352,z+.582,.31,.078,.115)
  for(let j=0;j<4;j++)part(ball,j%2?'#f77675':'#699541',x+i*s-.105+j*.07,y+.422,z+.61,.049,.052,.045)
 }
 box('#b76547',x-w*.31,y+1.44,z-.19,.22,.73,.21)
 box(wood,x-w*.31,y+1.8,z-.19,.29,.08,.27)
}
function beacon(x,y,z){
 part(cone,ivory,x,y+.78,z,.53,2,.53)
 part(cone,tile,x,y+1,z,.46,.36,.46)
 for(const h of [1.78,2.25])part(cone,slate,x,y+h,z,.54,.11,.54)
 part(cone,'#ffb541',x,y+2,z,.33,.48,.33)
 for(let i=0;i<8;i++)box(slate,x+.35*cos(i*.785),y+2,z+.35*sin(i*.785),.04,.49,.04)
 part(tip,tile,x,y+2.49,z,.54,.45,.54)
 for(let i=0;i<16;i++){
  const a=i*Math.PI/8
  box(slate,x+.478*cos(a),y+1.89,z+.478*sin(a),.024,.23,.024)
  part(ball,wood,x+.48*cos(a),y+2,z+.48*sin(a),.11,.025,.11)
 }
 for(let i=0;i<3;i++)box(slate,x,y+.8+i*.31,z+.439-i*.027,.112,.156,.06)
 part(ball,'#ffc460',x,y+2.72,z,.075,.075,.075)
 box(wood,x,y+.3,z+.47,.24,.6,.1)
}
function tree(x,y,z){
 part(cone,wood,x,y+.49,z,.1,1.24,.1)
 const pink=rand()<.52
 for(let i=0;i<12;i++){
  const r=.21+rand()*.23
  if(i<4)part(cone,wood,x+.168*cos(i*2.4),y+.935,z+.168*sin(i*2.4),.049,.77,.049,-cos(i*2.4)*.68,sin(i*2.4)*.68)
  for(let k=0;k<5;k++){
   const a=rand()*6.28,rad=.53+rand()*.32
   part(petal,new T.Color(palette[level][pink?1:2]).multiplyScalar(.69+rand()*.87),x+rad*cos(a),y+1.05+rand()*.76,z+rad*sin(a),.12,.104,.14)
  }
  part(pebble,new T.Color(palette[level][pink?1:2]).multiplyScalar(.69+rand()*.56),x+.42*cos(i*2.4),y+1+rand()*.62,z+.41*sin(i*2.4),r,r*.87,r)
 }
}
const props=new T.Mesh(new T.BufferGeometry(),matte),outline=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({color:0x432d4d,transparent:true,opacity:.84}))
matte.polygonOffset=true;matte.polygonOffsetFactor=1;matte.polygonOffsetUnits=1
props.castShadow=props.receiveShadow=true;world.add(props,outline)
const cat=new T.Group();world.add(cat)
function fur(g,c,x,y,z,w,h,d){
 const m=new T.Mesh(g,new T.MeshLambertMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;cat.add(m);return m
}
const ginger='#ed8a38'
fur(pebble,ginger,0,.18,0,.15,.15,.22)
fur(pebble,ginger,0,.34,.15,.194,.17,.16)
fur(pebble,ivory,0,.31,.277,.11,.061,.05)
for(const s of [-1,1]){
 fur(tip,ginger,s*.115,.496,.13,.075,.15,.075)
 fur(pebble,'#25151c',s*.074,.365,.286,.018,.024,.016)
 for(const z of [-.11,.12])fur(pebble,ivory,s*.09,.076,z,.059,.11,.08)
}
const tail=fur(cone,ginger,0,.29,-.21,.04,.32,.04)
let pet=0
function terrain(){
 renderer.shadowMap.needsUpdate=true
 const {h,path}=active(),a=geo.attributes.position
 for(let i=0;i<h.length;i++){
  const y=h[i],x=a.getX(i),z=a.getZ(i)
  a.setY(i,y)
  levels.image.data[i]=clamp((1+y)*127.5,0,255)
  const tint=new T.Color(path[i]&&y>.05?'#dbac78':y<.045?'#fff5cd':y<.21?'#edcf92':palette[level][0])
  if(ink)tint.lerp(new T.Color(0xa6cacf),.24)
  tint.multiplyScalar(.94+.09*sin(i*137)+.13*sin(2*x+z)*cos(z*2))
  colors.setXYZ(i,tint.r,tint.g,tint.b)
 }
 levels.needsUpdate=colors.needsUpdate=a.needsUpdate=true;geo.computeVertexNormals()
}
const lights=new T.Points(new T.BufferGeometry(),new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 uniforms:{scale:{value:1},time:{value:0}},
 vertexShader:`uniform float scale,time;varying float strength;
 void main(){
  vec4 v=modelViewMatrix*vec4(position,1.);
  strength=.87+.1*sin(time*4.+position.x*23.);
  gl_Position=projectionMatrix*v;gl_PointSize=clamp(scale/-v.z,5.,140.);
 }`,
 fragmentShader:`varying float strength;
 void main(){
  float d=distance(gl_PointCoord,vec2(.5));
  gl_FragColor=vec4(vec3(1.,.51,.14)+.49*exp(-d*19.),strength*(exp(-d*9.)+.52*exp(-d*27.)));
 }`
}))
world.add(lights)
const sky=scene.children.find(o=>o.isHemisphereLight)
let dusk=false
function illuminate(){
 lights.visible=dusk
 sky.color.set(dusk?0x9ca5e9:0xfff8ea);sky.intensity=dusk?.87:1.47
 sun.color.set(dusk?0xffae6a:0xffe6c6);sun.intensity=dusk?1.52:1.89
 sun.position.set(-6,dusk?3:11,4)
 renderer.shadowMap.needsUpdate=true
 sea.material.uniforms.dusk.value=Number(dusk)
 scene.background.set(dusk?0x594964:ink?0xfff8e6:0xccdee8)
 scene.fog=new T.FogExp2(scene.background,ink?0:.013)
}
$('#dusk').onclick=e=>{
 dusk=!dusk;illuminate()
 e.currentTarget.setAttribute('aria-pressed',String(dusk));e.currentTarget.textContent=dusk?'☀':'☾'
}
function build(){
 terrain();pos=[];col=[];edge=[];seed=42
 const {items,path,h}=active()
 const lanterns=[]
 for(const [kind,x,z,w] of items){
  const y=height(x,z)
  if(kind==='tree')tree(x,y,z)
  else if(kind==='home')house(x,y,z,w)
  else beacon(x,y,z)
  if(kind==='tower')lanterns.push(x,y+2,z+.34)
  if(kind==='home'){
   for(let i=.39;i<w*.5-.06;i+=.42)for(const s of [-1,1])lanterns.push(x+i*s,y+.52,z+.65)
   const a=x+w*.5-.09,b=z+.74
   box(wood,a,y+.65,b,.043,1.3,.043)
   box('#ffb338',a,y+1.14,b,.148,.22,.148)
   part(tip,slate,a,y+1.30,b,.169,.14,.169)
   lanterns.push(a,y+1.14,b+.08)
  }
 }
 lights.geometry.dispose();lights.geometry=new T.BufferGeometry()
 lights.geometry.setAttribute('position',new T.Float32BufferAttribute(lanterns,3))
 lights.frustumCulled=false
 for(const i in path)if(h[i]<.21){
  const x=coord(i%(N+1)),z=coord(Math.floor(i/(N+1)))
  const alongX=Math.abs(height(x+.73,z)-h[i])+Math.abs(height(x-.73,z)-h[i])>Math.abs(height(x,z+.73)-h[i])+Math.abs(height(x,z-.73)-h[i])
  const top=.24+.085*clamp(1-h[i]*3,0,1)
  box((alongX?i%(N+1):Math.floor(i/(N+1)))%2?'#a06744':'#cd9458',x,top,z,step*(alongX?.95:1),.115,step*(alongX?1:.95))
  if(i%3===0&&(!path[+i+1]||!path[i-1]||!path[+i+N+1]||!path[i-N-1]))part(cone,wood,x,.19,z,.046,.68,.046)
 }
 for(let i=0;i<1150;i++){
  const x=rand()*11-5.5,z=rand()*11-5.5,y=height(x,z)
  if(y<-.07||path[cell(x,z)])continue
  if(y<.18||level===2){
   const r=.05+rand()*.16
   part(level===2?tip:ball,level===2?'#92dfdb':'#ae9983',x,y,z,r,level===2?r*4:r*.77,r,rand()*.55)
  }else{
   const flowers=sin(4*x+z)*cos(z*2.9)>.15
   for(let j=-1;j<2;j++)part(blade,j?'#8fad48':'#627f3e',x+j*.029,y+.052,z,.018,.11+rand()*.11,.016,-j*.42)
   if(flowers)for(let k=0;k<4;k++)part(petal,k===2?'#f6ac51':i%4?'#fff9e0':'#ee92ac',x+.11*sin(k*2),y+.1+.067*rand(),z+.09*cos(k*2),.032,.024,.03)
   if(i%3===0)box(i%2?'#fffbe6':'#ffaf37',x,y+.14,z,.066,.059,.067)
  }
 }
 for(const [mesh,points] of [[props,pos],[outline,edge]]){
  mesh.geometry.dispose();mesh.geometry=new T.BufferGeometry()
  mesh.geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 }
 props.geometry.setAttribute('color',new T.Float32BufferAttribute(col,3));props.geometry.computeVertexNormals()
 outline.visible=ink
 scene.background=new T.Color();illuminate()
 sea.material.uniforms.lagoon.value.set(['#0b9cad','#286d84','#594c9d'][level])
 sea.material.uniforms.outline.value=+ink
 // Préférer une clairière dégagée devant les maisons pour la visite.
 let site=-1,best=Infinity
 for(let i=0;i<h.length;i++){
  if(h[i]<.24)continue
  const x=coord(i%(N+1)),z=coord(Math.floor(i/(N+1)))
  const blocked=items.some(([,a,b,w])=>Math.abs(a-x-.18)<(w||1)/2+.83&&b>z-.85&&b<z+3.45)
  const score=hypot(x,z-2.2)+(blocked?50:0)+(path[i]?0:.63)
  if(score<best){site=i;best=score}
 }
 cat.visible=site>=0
 if(cat.visible)cat.position.set(coord(site%(N+1)),h[site],coord(Math.floor(site/(N+1))))
}
const tools=['Vue','Terre','Eau','Maison','Arbre','Sentier','Gomme','Visite']
const tips=['Glisse pour tourner · pince pour zoomer','Étends la rive au doigt','Trace une rivière jusqu’à la mer','Étire une maison sur la prairie','Touche la terre pour planter','Dessine un chemin, même sur l’eau','Efface une construction ou un sentier','Touche le sol pour marcher ou le chat pour le caresser']
let departing
let yaw=.46,tilt=.56,zoom=1,walk=false,travel=0,dirty=false
const target=new T.Vector3(),goal=new T.Vector3(),ray=new T.Raycaster(),flat=new T.Plane(new T.Vector3(0,1,0),0)
function select(i){
 tool=i;walk=i===7
 if(walk){
  goal.copy(cat.position);goal.y+=.26;zoom=1;tilt=.76
  // Choisir une ligne de vue libre même après ajout de bâtiments.
  for(let i=0;i<24;i++){
   yaw=.14+i*Math.PI/12
   const dir=new T.Vector3(sin(yaw),0,cos(yaw))
   if(!active().items.some(([,x,z,w])=>{
    const d=new T.Vector3(x,0,z).sub(goal),along=d.dot(dir)
    return along>-.24&&along<3.36&&Math.abs(d.x*dir.z-d.z*dir.x)<(w||1)*.5+.54
   }))break
  }
 }
 status.textContent=tips[i]
 document.querySelectorAll('nav button').forEach((b,k)=>b.setAttribute('aria-pressed',k===i))
}
tools.forEach((name,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<b>'+['✥','⛰','≈','⌂','♣','⋯','◇','⚑'][i]+'</b>'+name
 b.onclick=()=>select(i);$('nav').append(b)
})
const undo=$('#undo')
function finish(){
 if(!dirty)return
 dirty=false;build();save();undo.disabled=false
}
undo.onclick=()=>{if(history.length){data[level]=history.pop();build();save();undo.disabled=!history.length}}
$('#paint').onclick=e=>{ink=!ink;e.target.textContent=ink?'Encre':'Gouache';build()}
$('#home').onclick=()=>{yaw=.46;tilt=.56;zoom=1;select(0)}
$('#layer').onchange=e=>{
 const next=e.target.selectedIndex
 if(travel||next===level){e.target.selectedIndex=level;return}
 // Conserver l'étage précédent pendant le trajet de caméra.
 departing=world.clone()
 // La mer lointaine de l'étage supérieur masquerait l'île suivante.
 departing.children[1].visible=false
 for(const o of departing.children)if(o.geometry)o.geometry=o.geometry.clone()
 scene.add(departing)
 travel=next>level?1:-1;departing.userData.direction=travel;level=next;history=[];undo.disabled=true;select(0);build()
}
function hit(e){
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 const p=ray.intersectObject(land)[0]?.point
 return p&&p.y>0?p:ray.ray.intersectPlane(flat,new T.Vector3())
}
const pointers=new Map()
let last,start,first,pinch,moving=false,houseIndex=-1
function edit(p){
 const {h,path,items}=active()
 if(!p||hypot(p.x,p.z)>7.24)return
 const x=p.x,z=p.z
 if([3,4].includes(tool)){
  if(height(x,z)<.24||height(start.x,start.z)<.24)return
  if(tool===4&&items.some(([,a,b])=>hypot(a-x,b-z)<.7))return
  const w=Math.min(3.6,1+Math.abs(x-start.x)),cx=(x+start.x)/2
  if(tool===3){
   if(items.some(([,a,b,d],k)=>k!==houseIndex&&Math.abs(cx-a)<(w+(d||.85))/2&&Math.abs(start.z-b)<1.02))return
   if(houseIndex===-1)houseIndex=items.length
   items[houseIndex]=['home',cx,start.z,w]
  }else items.push(['tree',x,z])
  build();return
 }
 if(tool===6)active().items=items.filter(([,a,b,w])=>hypot(a-x,b-z)>(w||1)*.52+.22)
 const n=Math.max(1,Math.ceil(last.distanceTo(p)/.14))
 for(let k=1;k<=n;k++){
  const q=last.clone().lerp(p,k/n)
  for(let i=0;i<h.length;i++){
   const d=hypot(coord(i%(N+1))-q.x,coord(Math.floor(i/(N+1))-q.z))
   if(d>1||hypot(coord(i%(N+1)),coord(Math.floor(i/(N+1))))>7.55)continue
   if(tool===1)h[i]=Math.max(h[i],Math.min(.49,1.4-d*2.35))
   if(tool===2)h[i]=Math.min(h[i],d*1.65-.49)
   if(tool===5&&d<.275)path[i]=1
   if(tool===6&&d<.52)delete path[i]
  }
 }
 if(tool===2)active().items=items.filter(([,a,b])=>height(a,b)>.1)
 if(tool===6)build();else terrain()
}
function gap(){const [a,b]=[...pointers.values()];return hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
canvas.onpointerdown=e=>{
 if(travel)return
 canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)
 if(pointers.size>1){pinch=gap();moving=true;first=null;return}
 first=e;moving=false;houseIndex=-1;last=start=hit(e)
}
canvas.onpointermove=e=>{
 const prev=pointers.get(e.pointerId);if(!prev)return
 pointers.set(e.pointerId,e)
 if(pointers.size>1){zoom=clamp(zoom*gap()/Math.max(1,pinch),.7,3);pinch=gap();return}
 if(!first||hypot(e.clientX-first.clientX,e.clientY-first.clientY)<4&&!moving)return
 moving=true
 if(tool===0||walk){
  yaw-=(e.clientX-prev.clientX)*.009;tilt=clamp(tilt+(e.clientY-prev.clientY)*.006,.17,1.47)
 }else if(start){
  if(!dirty){history.push(structuredClone(active()));if(history.length>25)history.shift();dirty=true}
  const p=hit(e);edit(p);if(p&&hypot(p.x,p.z)<7.24)last=p
 }
}
canvas.onpointercancel=canvas.onpointerup=e=>{
 if(!pointers.delete(e.pointerId))return
 if(!moving&&start&&e.type==='pointerup'){
  if(walk){
   if(cat.visible&&ray.ray.distanceToPoint(cat.localToWorld(new T.Vector3(0,.29,0)))<.34){pet=2;status.textContent='♥  Ronron…'}
   else if(height(start.x,start.z)>0||active().path[cell(start.x,start.z)])goal.copy(start).add(new T.Vector3(0,.26,0))
  }else if(tool){
   history.push(structuredClone(active()));if(history.length>25)history.shift();dirty=true;edit(start)
  }
 }
 first=null;finish()
}
canvas.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.7,3)}
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
window.onresize=resize;resize();build();select(0)
let t0=0,distance=22*Math.max(1,.73/camera.aspect)
renderer.setAnimationLoop(ms=>{
 const dt=Math.min(.18,(ms-t0)/1000),time=ms/1000;t0=ms
 lights.material.uniforms.time.value=time;lights.material.uniforms.scale.value=canvas.height*2.35
 sea.material.uniforms.time.value=time
 if(travel){renderer.shadowMap.needsUpdate=true;travel=Math.sign(travel)*Math.max(0,Math.abs(travel)-dt*1.25);world.position.y=-travel*Math.abs(travel)*18
 departing.position.y=world.position.y+18*Math.sign(departing.userData.direction)
 if(!travel){
  scene.remove(departing)
  departing.children.forEach(o=>o.geometry?.dispose())
  departing=null
 }}
 const dest=walk?goal:new T.Vector3(0,.55,0)
 target.lerp(dest,1-Math.exp(-dt*(walk?3.5:5)))
 distance+=((walk?2.65:22*Math.max(1,.73/camera.aspect))/zoom-distance)*(1-Math.exp(-dt*5))
 const a=walk?tilt*.46:tilt
 camera.position.set(sin(yaw)*cos(a),sin(a),cos(yaw)*cos(a)).multiplyScalar(distance).add(target)
 camera.lookAt(target)
 tail.rotation.z=.51*sin(time*(pet?10:3));cat.rotation.y=yaw+.22*sin(time)
 cat.rotation.x=pet?.18*sin(time*12):0
 if(pet>0){pet=Math.max(0,pet-dt);if(!pet&&walk)status.textContent=tips[7]}
 renderer.render(scene,camera)
})
