import {download} from '../shared/copie22.mjs'
import {sheet} from './papier.mjs'
const T=THREE,canvas=document.querySelector('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:false})
const {sin,cos,hypot,min,max,floor,PI}=Math
let seed=71
const rand=()=>((seed=seed*16807%2147483647)/2147483647),r=(v=1)=>(rand()*2-1)*v
const scene=new T.Scene(),cam=new T.OrthographicCamera(-9,9,9,-9,.1,80)
cam.position.set(6,19,23);cam.lookAt(0,0,0)
const sun=new T.DirectionalLight(0xffe6bb,2.1)
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024)
Object.assign(sun.shadow.camera,{left:-12,right:12,top:12,bottom:-12,near:1,far:50})
sun.shadow.bias=-.0006;sun.shadow.normalBias=.026
renderer.shadowMap.autoUpdate=false;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
scene.background=new T.Color('#f6eddb')
const sky=new T.HemisphereLight(0xdce6ff,0xd3ada1,1.96)
scene.add(sky,sun)
const page=new T.WebGLRenderTarget(1,1),paper=new T.Scene(),flat=new T.Camera()
const shader=new T.ShaderMaterial({uniforms:{garden:{value:0},season:{value:0},ink:{value:page.texture},px:{value:new T.Vector2()}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 v;uniform sampler2D ink;uniform float season,garden;uniform vec2 px;
 float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float grain(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 vec3 pigment(vec2 p){return pow(texture2D(ink,p).rgb,vec3(.4545));}
 void main(){
 vec2 p=v/px;float dry=hash(p)-.5;float wash=grain(p*.046)+.5*grain(p*.17)-.75;
 vec2 d=vec2(wash,grain(p*.11)-.5);
 vec2 q=v+px*(d*2.15+dry*1.25);
 vec3 c=pigment(q),bleed=vec3(0.);
 for(int i=0;i<6;i++){float a=float(i)*1.0472;bleed+=pigment(q+vec2(cos(a),sin(a))*px*(2.4+wash*2.))/6.;}
 float edge=length(c-bleed);
 float pool=grain(p*.018)*.19;
 c=mix(c,bleed,.18+pool)-(.17+pool)*edge;
 c=mix(c,pigment(q+px*vec2(4.*wash,grain(p*.22)*3.)),.08);
 c=mix(c,pigment(q+px*d*13.),.105);
 float wet=clamp(2.*length(c-vec3(.97,.93,.86)),0.,1.);
 c+=dry*(.035+.074*wet)+wash*(.018+.12*wet)+.018*(grain(p*.5)-.5);
 if(garden>.5){
  vec2 stepInk=px*(1.15+.45*wash);
  float line=length(pigment(q+stepInk)-pigment(q-stepInk))+.6*length(pigment(q+vec2(-stepInk.x,stepInk.y))-pigment(q+vec2(stepInk.x,-stepInk.y)));
  c=mix(c,vec3(.09,.073,.105),.47*smoothstep(.19,.84,line));
 }
 float foliage=smoothstep(.01,.15,c.g-c.b);
 float autumn=1.-smoothstep(.0,.32,abs(season-.68));
 c=mix(c,c*vec3(1.41,.84,.59),autumn*wet*foliage);
 c=mix(c,vec3(.85,.89,.97)+wash*.11,wet*smoothstep(.74,1.,season)*smoothstep(.16,.76,c.g)*.86);
 gl_FragColor=vec4(c,1.);
 }`})
paper.add(new T.Mesh(new T.PlaneGeometry(2,2),shader))
function resize(){
 const w=innerWidth,h=innerHeight,k=min(devicePixelRatio,2,Math.sqrt(2300000/(w*h)))
 renderer.setPixelRatio(k);renderer.setSize(w,h,false);page.setSize(canvas.width,canvas.height)
 shader.uniforms.px.value.set(1/canvas.width,1/canvas.height)
 const scale=max(8.7/w,6.6/max(h*.6,h-240))
 Object.assign(cam,{left:-w*scale,right:w*scale,top:h*scale+.32,bottom:-h*scale+.32})
 cam.updateProjectionMatrix()
}
resize();addEventListener('resize',resize)
const N=120,L=N+1,wet=new Float32Array(L*L),base=new Float32Array(L*L),field=new Float32Array(L*L)
let mode=0,azimuth=-.85,ground,land,plants,blades,wind=[],last=0
const pool=new T.Group();scene.add(pool)
const grid=(x,z)=>min(N,max(0,Math.round((z+8)*N/16)))*L+min(N,max(0,Math.round((x+8)*N/16)))
const radius=(x,z)=>hypot(x,z*1.11)+.24*sin(z*2+x)+.19*cos(x*3-z)+.07*sin(8*x+7*z)
const tint=new T.Color(),paint=new T.Color()
let positions=[],colors=[]
function triangle(a,b,c,color,shade=1){
 positions.push(...a,...b,...c)
 tint.set(color).multiplyScalar(shade)
 for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b)
}
// Irregular lofts for stone, terracotta, crowns and bark.
function solid(x,y,z,w,h,d,color,shape=0,lean=0){
 const n=shape===1?4:8,phase=shape===1?PI/4:rand()
 let prev
 for(const [level,size] of shape===1?[[0,1.414],[1,1.414]]:shape===2?[[0,.61],[.8,1],[1,.81]]:[[0,.55],[.38,1],[.78,.76],[1,.32]]){
  const ring=[]
  for(let i=0;i<n;i++){
   const a=phase+2*PI*i/n,k=size*(shape===1?1:1+r(.16))
   ring.push([x+w*k*cos(a)+lean*level,y+h*(level+(shape===1?0:r(.043))),z+d*k*sin(a)])
  }
  for(let i=0;i<n;i++){
   const j=(i+1)%n
   if(prev){triangle(prev[i],ring[i],ring[j],color,1+r(.09));triangle(prev[i],ring[j],prev[j],color,1+r(.09))}
   if(level===1)triangle(ring[j],ring[i],[x+lean,y+h,z],color,1+r(.12))
  }
  prev=ring
 }
}
function batch(dynamic=false){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals()
 const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mesh.castShadow=!dynamic;mesh.receiveShadow=true;pool.add(mesh)
 positions=[];colors=[];return mesh
}
function tree(x,z,h){
 const y=mode===8?paperState.relief[grid(x,z)]:base[grid(x,z)]
 solid(x,y-.15,z,.13,h*.81,.13,'#674630',2,.16)
 for(let i=0;i<34;i++){
  const a=rand()*6.28,k=rand()*.32*h,s=h*(.07+rand()*.105)
  solid(x+k*cos(a),y+h*.78-k*.36+r(h*.16),z+k*sin(a),s,s*1.35,s,(mode===6?['#a23619','#cc7322','#cc5320','#dda83c']:mode===4?['#eea3a0','#f4cfc5','#c77273','#f6d5bd']:['#506533','#80913f','#284937','#a3a733'])[i%4])
 }
}
function patio(){
 const box=(x,y,z,w,h,d,c)=>solid(x,y,z,w,h,d,c,1)
 for(let i=0;i<2;i++){
  for(let j=0;j<46;j++){
   let x=-4.5+j*.2
   const part=(a,y,b,w,h,d,c)=>i?box(b,y,a,d,h,w,c):box(a,y,b,w,h,d,c)
   if(!i&&j>10&&j<18)part(x,0,-4.5,.102,2.65,.17,'#568884')
   else part(x,0,-4.5,.102,3.8,.17,['#f6dcc0','#f4ddcb','#f9e3ce'][j%3])
   part(x,2.65,-4.5,.102,1.15,.18,'#f3dbca')
   part(x,3.8,-4.5,.099,.16,.29,j%3?'#ac4932':'#cd6944')
  }
 }
 for(let i=0;i<19;i++)for(let j=0;j<14;j++){
  const x=-5+i*.54,z=-1.98+j*.52
  box(x,.002,z,.265,.01,.254,['#edb194','#e6a988','#f1bba1'][floor(rand()*3)])
 }
 for(let i=0;i<12;i++){
  box(3.84-i*.45,0,-3.36,.23,.245*(i+1),.82,'#e1ba95')
  box(3.84-i*.45,.245*(i+1),-3.36,.26,.055,.85,'#ffe3bd')
 }
 for(let i=0;i<9;i++)box(-4.29,1,1.2+i*.23,.06,1.66,.08,'#7c4837')
 for(let i=0;i<5;i++)box(-4.22,1+i*.404,2.12,.06,.062,1.02,'#ae6645')
 for(const [x,z] of [[-3.7,3.6],[-3.4,-1],[1,-1.7],[3.6,-1.6],[-2,3.5]]){
  solid(x,0,z,.42,.8,.42,'#ba5631',2)
  solid(x,.76,z,.4,.13,.4,'#ea9257',2)
  for(let i=0;i<17;i++)solid(x+r(.28),.85,z+r(.28),.08,.2+rand()*.5,.1,'#768442',0,r(.3))
 }
 tree(3,2,3.7)
 for(let i=0;i<7;i++)box(-2.44+i*.21,0,-4.32,.1,2.61,.045,i%2?'#60958d':'#54867e')
 box(-2.13,1.25,-4.23,.06,.07,.06,'#e1ac55')
 for(let i=0;i<3;i++)box(-3.85,.04+i*.16,-2.35,.61,.16,.75-i*.16,'#e9c2a3')
}
const buttons=[...document.querySelectorAll('nav button')]
let season=0,wanted=0,visitor,life=0,clock=0,focus=new T.Vector3(),school=[]
function village(){
 for(const [x,z,w,h] of [[-4,-2,1.3,1.8],[-1.42,-3.5,1.12,3.8],[.72,-3.36,.9,2.38],[3,-2,1.25,2.82],[4.3,.44,.89,1.89],[-3.9,.97,.85,1.59]]){
  const stucco=['#f5dab5','#f1c688','#eaa18c'][floor(rand()*3)]
  solid(x,-.25,z,w,h+.25,1,stucco,1)
  for(let i=0;i<12;i++){
   const k=i/11
   solid(x,h+.52*(1-k),z,w+.16,.085,k*1.14+.035,i%2?'#b65032':'#cc643e',1)
  }
  solid(x+w*.5,h+.26,z,.16,.66,.16,stucco,1)
  solid(x,0,z+1,.235,1,.05,'#355d65',1)
  for(let j=1.3;j<h-.25;j+=.91)for(const d of [-1,1]){
   const u=x+d*w*.54
   solid(u,j,z+1,.19,.52,.06,'#343c46',1)
   for(const l of [-1,1])solid(u+l*.23,j,z+1.1,.07,.53,.04,'#477b73',1)
   solid(u,j-.05,z+1.11,.29,.085,.12,'#fff1c8',1)
  }
 }
 for(let i=0;i<80;i++){
  const z=4.9-i*.08
  solid(sin(z*1.1)+r(.59),base[grid(sin(z),z)],z,.16,.063,.12,'#f8debc')
 }
 tree(2.9,2,2.45);tree(-2.2,-1.36,2.94)
}
let petals,drift
function pond(){
 const shape=new T.CircleGeometry(1,6)
 shape.rotateX(-PI/2)
 petals=new T.InstancedMesh(shape,new T.MeshBasicMaterial({side:T.DoubleSide}),240)
 petals.frustumCulled=false
 pool.add(petals)
 drift=Array.from({length:petals.count},(_,i)=>{
  const a=i*2.4,d=3.72*Math.sqrt((i+.5)/petals.count)
  petals.setColorAt(i,new T.Color([0xffcc98,0xf79693,0xffeee0,0xe75d4b][i%4]))
  return [d*cos(a),d*sin(a)*.89,0,0]
 })
 for(let i=0;i<90;i++){
  const a=i*.88,d=4.5+r(.46),s=.22+rand()*.45
  solid(cos(a)*d,-.21,sin(a)*d*.89,s,s*1.26,s*.91,i%2?'#758279':'#58565b')
 }
 for(const x of [-4,3.5])tree(x,-3,3.64)
 for(const x of [-1,1])solid(x,0,-3.6,.12,2.9,.12,'#be3c20',1)
 for(const y of [2.26,2.8])solid(0,y,-3.6,1.65,.16,.16,'#bd4028',1)
 solid(0,2.96,-3.6,1.86,.13,.26,'#333b45',1)
 for(let i=0;i<36;i++){
  const z=r(2.9),x=-2.21+r(.88)
  solid(x,.02,z,.23,.038,.2,'#83a25b')
  if(i%5===0)solid(x,.06,z,.13,.18,.13,'#ed94a8')
 }
}
function animals(){
 school=[]
 if(mode===4)for(let i=0;i<7;i++){
  solid(0,0,0,.33,.15,.13,i%2?'#fff5cd':'#ed5522')
  solid(.1,.11,0,.093,.05,.11,i%2?'#bb3620':'#ffce94')
  triangle([-.2,.09,0],[-.53,.1,-.15],[-.53,.1,.15],'#da7040')
  const fish=batch(true);fish.position.set(r(2),.052,r(2));school.push(fish)
 }
 if(mode===6)for(let i=0;i<94;i++){
  const x=r(4),z=r(4)
  triangle([x,0,z],[x+.12,.16,z],[x+.23,0,z+.05],i%2?'#efad36':'#b63518')
 }
 else{
  solid(0,0,0,.13,.17,.22,'#604335')
  for(const d of [-1,1])solid(d*.19,.07,0,.21,.057,.16,mode===5?'#545265':'#ffae22')
 }
 visitor=batch(true);visitor.visible=false
}
function animateLife(dt){
 clock+=dt
 const fade=1-Math.exp(-dt*3)
 season+=(wanted-season)*fade
 shader.uniforms.season.value=season
 sky.intensity=mode===7?1.57:2.04-.26*sin(season*PI)
 for(const [i,m] of school.entries()){
  const a=clock*.44+i*4.3,k=life>0?.68:0
  const x=cos(a)*(1.43+i*.23)*(1-k)+focus.x*k,z=sin(a)*1.99*(1-k)+focus.z*k
  m.rotation.y=-Math.atan2(z-m.position.z,x-m.position.x)+.16*sin(clock*7+i)
  m.position.x+=(x-m.position.x)*fade*.46;m.position.z+=(z-m.position.z)*fade*.46
 }
 life=max(0,life-dt);visitor.visible=life>0&&mode!==4
 if(!visitor.visible)return
 const a=3-life
 visitor.position.set(focus.x+sin(4*a)*.66,mode===6?.34+life*.84:1+sin(a*5)*.24,focus.z+cos(3*a)*.57)
 visitor.rotation.y=a*1.73
 visitor.scale.setScalar(min(1,life*3,a*6))
 if(mode!==6)visitor.scale.x*=.63+.37*sin(32*a)
}

document.querySelector('#season').oninput=e=>{wanted=+e.target.value/100;settle=2;dirty=true}
const brush=document.querySelector('#brush'),rain=document.querySelector('#rain')
let drizzle=false,lights=[],flies,stamps=[],model
const drops=new T.BufferGeometry(),lines=new Float32Array(180*6)
drops.setAttribute('position',new T.BufferAttribute(lines,3))
const shower=new T.LineSegments(drops,new T.LineBasicMaterial({color:0xbadcec,transparent:true,opacity:.6}))
shower.frustumCulled=false;shower.visible=false;scene.add(shower)
rain.onclick=()=>{shower.visible=drizzle=!drizzle;rain.setAttribute('aria-pressed',drizzle);dirty=true}
function stamp([type,x,z]){
 const y=mode===8?paperState.relief[grid(x,z)]:base[grid(x,z)]
 if(type===4&&machiya){
  const [palette,faces]=machiya
  for(const [c,...face] of faces){
   const [a,b,u,v]=face.map(([i,h,j])=>[x+i*.68,y+h*.68,z+j*.68])
   triangle(a,b,u,palette[c]);triangle(a,u,v,palette[c])
  }
 }
 if(type===5)for(let j=0;j<4;j++){
  const h=1.5+rand(),a=x+r(.23),b=z+r(.21)
  solid(a,y,b,.048,h,.048,'#456444')
  for(let i=1;i<6;i++){
   const k=y+h*i/6
   solid(a,k,b,.059,.03,.059,'#939c65')
   for(const s of [-1,1])triangle([a,k,b],[a+s*.22,k+.16,b],[a+s*.42,k-.08,b+.1],'#527344')
  }
 }
 if(type===11){
  solid(x,y,z,.22,.46,.17,'#263248')
  solid(x,y+.46,z,.1,.18,.1,'#c38a61')
  solid(x,y+.62,z,.24,.141,.23,'#d99d51')
  solid(x+.16,y+.23,z,.016,1.08,.018,'#4c3531',2,.51)
  triangle([x+.67,y+1.31,z],[x+.75,y,z],[x+.762,y,z],'#2d2936')
 }
 if(type===1)tree(x,z,1.9)
 if(type===2)solid(x,y,z,.51,.39,.45,'#655761')
 if(type===3&&model){
  const [palette,faces]=model,s=mode===7?.89:.48
  for(let n=0;n<4;n++){
   const a=n*PI/2
   for(const [c,...face] of faces){
    const [p,q,u,v]=face.map(([i,h,j])=>[x+s*(i*cos(a)-j*sin(a)),y+h*s,z+s*(j*cos(a)+i*sin(a))])
    triangle(p,q,u,palette[c],c===2?5:1);triangle(p,u,v,palette[c],c===2?5:1)
   }
  }
 }
}
function lantern(x,z){
 if(lights.length===14){
  const m=lights.shift();pool.remove(m);m.geometry.dispose();m.material.dispose()
 }
 solid(0,0,0,.19,.04,.19,'#863935')
 solid(0,.05,0,.12,.25,.12,'#ffb03d')
 solid(0,.29,0,.14,.025,.14,'#dc5924')
 const m=batch(true);m.material.emissive.setHex(0xb65a17);m.position.set(x,.04,z)
 lights.push(m)
}
const paperState=sheet(L),memory=[],studio=document.querySelector('#studio')
let machiya,flock=[],terrainDirty=false
const layers=new Set([1,2,3,4,5,11])
function checkpoint(){
 memory.push({stamps:stamps.map(a=>a.slice()),field:field.slice(),paint:paperState.pack()})
 if(memory.length>8)memory.shift()
}
document.querySelector('#undo').onclick=()=>{
 const data=memory.pop()
 if(!data)return
 field.set(data.field);stamps=data.stamps;paperState.unpack(data.paint);start(8)
}
document.querySelector('#backup').onclick=()=>download('Estampe',{stamps,season:wanted,field:Array.from(field),paint:paperState.pack()})
document.querySelector('#print').onclick=()=>{
 update(clock,0)
 canvas.toBlob(async blob=>{
  if(!blob)return
  const files=[new File([blob],'estampe.png',{type:'image/png'})]
  if(navigator.canShare?.({files})){
   try{await navigator.share({files,title:'Mon jardin'}) ;return}catch(e){if(e.name==='AbortError')return}
  }
  const link=document.createElement('a');link.href=URL.createObjectURL(blob);link.download='estampe.png';link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),4000)
 })
}
function bird(x,z){
 for(const s of [-1,1]){
  triangle([0,0,0],[s*.17,.08,.08],[s*.39,.13,-.09],'#25232c')
  triangle([0,0,0],[s*.17,.08,.08],[0,0,.2],'#26212b')
 }
 const m=batch(true);flock.push({m,x,z})
}
function flow(t){
 for(const [i,{m,x,z}] of flock.entries()){
  m.position.set(x+2.6*cos(t*.27+i*.32),2.3+.2*sin(t+i),z+sin(t*.27+i*.32))
  m.rotation.y=-t*.27-i*.32;m.scale.y=.25+sin(t*5+i)*.94
 }
}
function wash(dt){
 const {color,position}=land.attributes
 if(drizzle){
  for(let i=0;i<lines.length;i+=6){
   const h=(i*.373+4000-clock*6)%5
   lines[i]=5.7*sin(i*1.72)+h*.17;lines[i+1]=h;lines[i+2]=5.7*cos(i*2.83)
   lines[i+3]=lines[i]+.05;lines[i+4]=h+.3;lines[i+5]=lines[i+2]
  }
  drops.attributes.position.needsUpdate=true
  if(mode<2)field[grid(r(5),r(5))]=.87
 }
 flow(clock)
 if(mode===8){
  paperState.step(field,dt,drizzle)
  const {red,blue,relief}=paperState
  for(let i=0;i<field.length;i++){
   const v=relief[i],f=field[i]
   tint.fromArray(ground.userData.dry,i*3)
   if(v<-.035)tint.lerp(paint.set('#407d89'),min(1,-v*6)).multiplyScalar(.91+.1*sin(clock*2+i*.34))
   if(v>.04)tint.lerp(paint.set('#8b9576'),min(.85,v))
   tint.r*=Math.exp(-f*4-red[i]*.32-blue[i]*3)
   tint.g*=Math.exp(-f*3.4-red[i]*2.8-blue[i]*1.55)
   tint.b*=Math.exp(-f*2.7-red[i]*2.9-blue[i]*.45)
   color.setXYZ(i,tint.r,tint.g,tint.b)
   if(terrainDirty)position.setY(i,v)
  }
  if(terrainDirty){position.needsUpdate=true;land.computeVertexNormals();terrainDirty=false}
  color.needsUpdate=true
 }
 if(mode!==7)return
 flies.rotation.y=clock*.1;flies.position.y=.2*sin(clock*2)
 lights.forEach((m,j)=>{m.position.y=.046+.036*sin(clock*3+j);m.rotation.y=clock*.32+j;m.position.x+=dt*.08*cos(j+clock*.4)})
 for(let i=0;i<field.length;i++){
  const x=position.getX(i),z=position.getZ(i)
  if(x*x+z*z>20)continue
  const ripple=sin(z*24+clock*2+x*4)*.09+sin(z*56+clock*4)*.06
  let k=0
  for(const m of lights){
   const dx=x-m.position.x,dz=z-m.position.z,d=dx*dx+dz*dz
   if(d<3)k+=.032/(d+.041)+.12*sin(23*Math.sqrt(d)-clock*4)/(1+5*d)
  }
  const u=x-.21*(z+3)+ripple
  tint.fromArray(ground.userData.dry,i*3).multiplyScalar(Math.abs(u)<1.12&&z<2&&z> -3?.56:1)
  if(Math.abs(u)<.68&&z<1.6&&z> -3&&sin(4.4*z+ripple*4)>.6)k+=.24
  tint.lerp(paint.set('#ffab41'),min(1,max(0,k*(1+3*ripple))))
  color.setXYZ(i,tint.r,tint.g,tint.b);position.setY(i,ripple*.095)
 }
 color.needsUpdate=position.needsUpdate=true
}
function remember(){
 try{localStorage.setItem('estampe.libre',JSON.stringify({stamps,paint:paperState.pack(),field:Array.from(field,f=>Math.round(f*255))}))}catch{}
}

function start(id){
 if(mode===4){petals.dispose?.();petals=null;drift=null}
 if(mode===8)remember()
 flock=[];studio.hidden=id!==8;terrainDirty=true;shader.uniforms.garden.value=Number(id>=7||id===5)
 lights=[];brush.hidden=id!==8
 sky.color.set(id===7?0x9caaff:0xdce6ff);sun.intensity=id===7?1.42:2.1

 life=0
 dirty=true;mode=id;seed=152+id;wet.fill(0);field.fill(0);wind=[];azimuth=-.85
 for(const mesh of [...pool.children]){pool.remove(mesh);mesh.geometry.dispose();mesh.material.dispose()}
 buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===id)))
 document.querySelector('small').textContent=['Effleure la neige pour réveiller la prairie','Trace un cours d’eau dans les terres arides','Glisse de gauche à droite pour guider le soleil','Fais onduler les blés du bout des doigts','Touche l’eau pour rassembler les carpes','Glisse pour changer la lumière du village','Secoue les branches pour faire tomber les feuilles','Pose des lanternes sur le lac','Peins ou plante · la pluie diffuse l’encre'][id]
 for(let j=0;j<L;j++)for(let i=0;i<L;i++){
  const x=i*16/N-8,z=j*16/N-8,idx=j*L+i
  const rim=mode===2?max(Math.abs(x),Math.abs(z))*1.22+r(.07):radius(x,z)+r(.12)
  const h=mode>=7?0:mode===4&&radius(x,z)<4.4?0:mode===2?0:.09*sin(x+z)+.12*cos(1.7*x-z)+r(.036)
  base[idx]=h
  positions.push(x,h,z)
  const col=mode===7?(hypot(x,z)<4.5?'#235074':'#202943'):mode===8?'#efdfbc':mode===4?(radius(x,z)<4.5?'#429e92':'#94ad62'):mode===5?'#e7bf92':mode===6?'#bb813c':mode===0?'#d8e2fa':mode===1?'#e7ab73':mode===2?'#e9b08d':'#b39745'
  tint.set(col).multiplyScalar(1+r(.13)+.09*sin(2*x+z)).lerp(paint.set('#f6eddb'),max(0,min(1,(rim-6.64)*1.6)))
  colors.push(tint.r,tint.g,tint.b)
 }
 ground=batch(true);land=ground.geometry
 const ix=[]
 for(let j=0;j<N;j++)for(let i=0;i<N;i++){
  const k=j*L+i,x=i*16/N-8,z=j*16/N-8
  if(mode===2?max(Math.abs(x),Math.abs(z))<5.68+r(.05):radius(x,z)<7.02+r(.23))ix.push(k,k+L,k+1,k+1,k+L,k+L+1)
 }
 land.setIndex(ix);land.computeVertexNormals()
 ground.userData.dry=land.attributes.color.array.slice()
 if(mode===7){
  for(let i=0;i<33;i++){
   const x=cos(i*2.4)*5.35,z=sin(i*2.4)*5.35
   if(z<2||Math.abs(x)>4)tree(x,z,1+rand()*2.2)
  }
  solid(0,-.17,-3.3,1.55,.24,1.56,'#352f44')
  stamp([3,0,-3.3]);batch()
  for(let i=0;i<3;i++){
   const h=.52+1.26*i
   solid(0,h,-2.57-i*.12,.58-i*.097,.14,.08,'#ffb640')
  }
  batch(true).material.emissive.setHex(0xe38222)
  for(let i=0;i<68;i++)solid(r(4),.45+rand()*1.7,r(4),.024,.029,.024,'#ffcf55')
  flies=batch(true);flies.material.emissive.setHex(0xfcba57)
  for(let i=0;i<6;i++)lantern(r(2.6),r(1.7)+.7)
 }
 if(mode===8){
  try{
   const data=JSON.parse(localStorage.getItem('estampe.libre'))
   if(data?.field.length===field.length){field.set(data.field.map(n=>n/255));paperState.unpack(data.paint);stamps=data.stamps;stamps.forEach(stamp)}
  }catch{}
 }
 if(mode===4)pond()
 if(mode===5){
  village()
  if(machiya)for(let i=-1;i<=1;i++)stamp([4,i*2.15,3.8])
  stamp([11,-3,2.1])
  for(let i=0;i<5;i++)stamp([5,4+r(.24),-2+i*.55])
 }
 if(mode===6)for(let i=0;i<24;i++){
  const x=r(5),z=r(4.5)
  if(radius(x,z)<5.9&&Math.abs(x-sin(z))>1.05)tree(x,z,2.1+rand()*2.13)
 }
 if(mode===2)patio()
 if(mode===0){
  for(let i=0;i<32;i++){
   const x=-5+i*.295,z=-4.5+.056*x*x,y=base[grid(x,z)]
   for(let j=0;j<4;j++)solid(x,y-.1+j*.235,z,.175,.28,.21,j===3?'#fbfaff':'#696179',1)
  }
  for(const x of [-4.7,3.8,4.7]){
   solid(x,-.1,-2,.12,2.4,.11,'#664947')
   for(let j=0;j<16;j++)solid(x,1+rand(),-2+r(.18),.042,1.4,.045,'#885340',2,r(1.4))
  }
 }
 if(mode===1){
  for(let j=0;j<26;j++){
   const x=r(4.6),z=-4.4+r(.87)+x*x*.05,h=.65+rand()*2.9
   for(let i=0;i<6;i++)solid(x,i*h/6-.1,z,.57-.047*i,h/6+.12,.63-i*.06,['#ae593b','#cb7547','#e29358','#d8885a'][i%4],2)
  }
  for(let j=0;j<126;j++){
   const x=r(6),z=r(5),k=rand()**4*.45+.05
   if(radius(x,z)<6.31)solid(x,base[grid(x,z)]-.04,z,k,k*1.35,k,'#ab623c')
  }
 }
 if(mode===3)for(let i=0;i<10;i++)tree(i-4.5,-4.55+.04*(i-4)**2,1.4+rand()*1.7)
 batch()
 if(mode<4&&mode!==2){
  for(let i=0;i<(mode===3?12600:6200);i++){
   const x=r(6.9),z=r(6.1),key=grid(x,z),y=base[key]
   if(radius(x,z)>6.65||z< -4.1||(mode===3&&Math.abs(x-3.68+.46*sin(z))<.48))continue
   const h=mode===3?.43+rand()*.45:.09+rand()**3*.44
   const color=mode===3?['#ecbe55','#bd852e','#ffe291','#cc9f42'][i%4]:['#578241','#a6b63e','#2f653a','#94a640'][i%4]
   const offset=positions.length/3,lean=r(.14)
   triangle([x-.035,y,z],[x+.035,y,z],[x+lean,y+h,z+.035],color)
   const tip=mode===3?'#ffda78':i%9?'#bccc5a':i%2?'#fbf4df':'#cc70a2'
   triangle([x+lean-.056,y+h*.81,z],[x+lean+.056,y+h*.81,z],[x+lean+.04,y+h+.13,z],tip)
   wind.push({offset,x,z,h,key})
  }
  blades=batch(true);blades.frustumCulled=false
 }
 if(mode===8||mode===5)for(let i=0;i<4;i++)bird(-1+i*.36,-3+.19*i)
 animals();update(0,0)
}
let dirty=true,drag=null,settle=0
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),point=new T.Vector3()
function touch(e){
 if(!drag||drag.id!==e.pointerId)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
 ray.ray.intersectPlane(plane,point)
 if(mode===7||mode===8&&layers.has(brush.selectedIndex)){
  if(mode===8&&(brush.selectedIndex===3&&!model||brush.selectedIndex===4&&!machiya))return
  if(!drag.placed&&hypot(point.x,point.z)<(mode===7?3.9:6.4)){
   drag.placed=true
   if(mode===7){if(point.z> -2||Math.abs(point.x)>1.65)lantern(point.x,point.z)}
   else if(stamps.length<80&&(brush.selectedIndex!==4||stamps.filter(a=>a[0]===4).length<14)&&(brush.selectedIndex!==3||stamps.filter(a=>a[0]===3).length<4)){
    const o=[brush.selectedIndex,point.x,point.z];stamps.push(o);stamp(o);batch();remember()
   }
   dirty=true
  }
  return
 }
 life=3;focus.copy(point)
 if(mode===4)focus.clampLength(0,3.24)
 if(mode===2||mode===5)azimuth=(e.clientX/innerWidth-.5)*4.9
 else{
  const a=drag.point||point,n=Math.ceil(a.distanceTo(point)*4)||1
  const tool=brush.selectedIndex
  const size=mode===8?Math.round((tool===8?12:tool===9?6:5)*(e.pointerType==='pen'?.44+1.6*e.pressure:1)):mode===1?10:14
  for(let step=1;step<=n;step++){
   const idx=grid(a.x+(point.x-a.x)*step/n,a.z+(point.z-a.z)*step/n)
   const x=idx%L,z=floor(idx/L)
   for(let j=max(0,z-size);j<=min(N,z+size);j++)for(let i=max(0,x-size);i<=min(N,x+size);i++){
    const k=j*L+i
    const pigment=max(0,1-hypot(i-x,j-z)/size)
    if(mode===8){
     if(!pigment)continue
     paperState.dab(tool,k,pigment)
     if(tool===12)field[k]*=1-pigment
     if([8,9,12].includes(tool))terrainDirty=true
     if(tool!==0)continue
    }
    field[k]=max(field[k],pigment)
   }
  }
  drag.point=point.clone();settle=1.1
 }
 dirty=true
}
canvas.onpointerdown=e=>{if(mode===8)checkpoint();canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId};touch(e)}
canvas.onpointermove=touch
canvas.onlostpointercapture=()=>{
 drag=null
 if(mode===8){
  remember()
  if([8,9,12].includes(brush.selectedIndex)&&stamps.length)start(8)
 }
}
const petalPose=new T.Object3D()
function update(t,dt){
 if(mode===4){
  drift.forEach((v,i)=>{
   const dx=v[0]+v[2]-focus.x,dz=v[1]+v[3]-focus.z
   const force=life>0?Math.exp(-(dx*dx+dz*dz)*.55)*min(1,life)*7:0
   v[2]=(v[2]+dt*force*dx)*Math.exp(-dt*.84)
   v[3]=(v[3]+dt*force*dz)*Math.exp(-dt*.84)
   const x=v[0]+v[2]+.09*sin(t+i),z=v[1]+v[3]+.08*cos(t+i)
   const k=max(1,hypot(x,z/.89)/3.92)
   petalPose.position.set(x/k,.11+.015*sin(t+i),z/k)
   petalPose.rotation.y=i+.4*sin(t+i)
   petalPose.scale.set(.16,1,.082)
   petalPose.updateMatrix()
   petals.setMatrixAt(i,petalPose.matrix)
  })
  petals.instanceMatrix.needsUpdate=true
 }
 animateLife(dt);wash(dt)
 renderer.shadowMap.needsUpdate=dirty
 sun.position.set(13*sin(azimuth),mode===2?7+4*cos(azimuth):14,13*cos(azimuth))
 if(mode<4&&mode!==2){
  const {color,position}=land.attributes,dry=ground.userData.dry
  let change=false
  for(let i=0;i<wet.length;i++){
   if(mode<2&&i>L&&i<field.length-L&&field[i]<.38){
    const spread=(field[i-1]+field[i+1]+field[i-L]+field[i+L])*.25
    field[i]+=max(0,spread-field[i]-.006)*dt*2
   }
   if(mode===3)field[i]*=Math.exp(-dt*1.85)
   if(wet[i]===field[i])continue
   let f=wet[i]+(field[i]-wet[i])*(1-Math.exp(-dt*9))
   if(Math.abs(f-field[i])<.001)f=field[i]
   wet[i]=f;change=true
   if(mode===3)continue
   const water=mode===1&&f>.56
   const m=min(1,f*3.1)
   tint.fromArray(dry,3*i)
   paint.set(water?f>.72?'#337888':'#6aa595':mode?'#6e9546':'#8ba141').multiplyScalar(.92+.19*sin(i*2.7+t*.02))
   tint.lerp(paint,m)
   color.setXYZ(i,tint.r,tint.g,tint.b)
   position.setY(i,base[i]*(water?.2:1)-.22*m-(water?.09:0))
  }
  if(change&&mode!==3){color.needsUpdate=position.needsUpdate=true;land.computeVertexNormals()}
  const p=blades.geometry.attributes.position
  for(const {offset:o,x,z,key,h} of wind){
   const f=wet[key],growth=mode===3?1:min(1,max(0,(f-.04)*4))*(mode===1?min(1,max(0,(.59-f)*13)):1)
   if(!growth){
    for(let i=0;i<6;i++)p.setXYZ(o+i,x,-1,z)
    continue
   }
   const y=position.getY(key)-.02
   p.setX(o,x-.035);p.setX(o+1,x+.035)
   const sway=.08*sin(x*1.5+z+t*2)+.04*sin(t*4+z)+(mode===3?.95*f:0)
   const top=y+growth*h*(mode===3?1-.63*f:1)
   p.setY(o,y);p.setY(o+1,y);p.setXYZ(o+2,x+sway,top,z)
   p.setXYZ(o+3,x+sway-.043,top-.08,z);p.setXYZ(o+4,x+sway+.043,top-.08,z)
   p.setXYZ(o+5,x+sway*1.24,top+.13,z)
  }
  p.needsUpdate=true
 }
 renderer.setRenderTarget(page);renderer.render(scene,cam);renderer.setRenderTarget(null);renderer.render(paper,flat)
 dirty=false
}
buttons.forEach((b,i)=>b.onclick=()=>start(i))
document.querySelector('#reset').onclick=()=>{if(mode===8){checkpoint();field.fill(0);paperState.unpack();stamps=[]}start(mode)}
addEventListener('resize',()=>dirty=true)
start(location.hash==="#bassin"?4:0)
addEventListener('pagehide',()=>{if(mode===8)remember()})
fetch('./machiya.json').then(res=>res.json()).then(data=>{machiya=data;if(mode===8||mode===5)start(mode)}).catch(()=>brush.options[4].disabled=true)
fetch('./pagode.json').then(res=>res.json()).then(data=>{model=data;if(mode>=7)start(mode)}).catch(()=>brush.options[3].disabled=true)
renderer.setAnimationLoop(ms=>{
 if(((mode===2||mode===0||mode===1)&&!drizzle&&!dirty&&life<=0&&settle<=0)||ms-last<32)return
 const dt=min(.1,(ms-last)/1000);last=ms;settle-=dt;update(ms/1000,dt)
})
