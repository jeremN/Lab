let resources
async function models(){
 const get=async name=>{
  const r=await fetch(new URL(name,import.meta.url))
  if(!r.ok)throw Error(name)
  return name.endsWith('.bin')?new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).json():r.json()
 }
 return Object.assign({},...await Promise.all(['foundry.bin','artisan.json'].map(get)))
}
export async function visit(api){
 if(document.getElementById("bay35"))return
 const d=document.createElement('dialog')
 d.id='bay35'
 d.innerHTML=`
 <style>
 #bay35{position:fixed;inset:0;margin:auto;padding:0;width:100vw;height:100dvh;max-height:none;max-width:none;overflow:hidden;border:0;background:#090c14;color:#ffe9ce;font:14px system-ui;touch-action:none}
 #bay35 canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none}
 #bay35 .bar35{position:absolute;left:0;right:0;display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:14px 3vw;pointer-events:none}
 #bay35 .top35{top:0;padding-top:max(12px,env(safe-area-inset-top));background:linear-gradient(#070a11ed,transparent)}
 #bay35 .foot35{bottom:0;padding-bottom:max(12px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#070a11f7 32%)}
 #bay35 :is(button,select){pointer-events:auto;font:inherit;color:#ffe2b6;border:1px solid #dcb1746b;border-radius:6px;background:#16171ceb;min-height:38px;padding:7px 10px;margin:0}
 #bay35 button:disabled{opacity:.52}
 #bay35 b{font:600 12px monospace;letter-spacing:.13em;margin-right:auto}
 #bay35 output{width:100%;text-shadow:0 1px 5px #000;font-weight:600}
 #bay35 progress{width:100%;height:5px;accent-color:#ffc568}
 #bay35 .row35{display:flex;flex-wrap:wrap;gap:5px;width:100%}
 #bay35 [hidden]{display:none}
 @media(max-width:610px),(max-height:485px){#bay35 .bar35{font-size:12px;padding:8px;gap:4px}#bay35 :is(button,select){padding:4px 6px;min-height:34px}#bay35 b{display:none}}
 </style>
 <canvas></canvas>
 <div class="bar35 top35"><b>NACRE　/　35</b>
 <select aria-label="Environnement"><option>Sanctuaire</option><option>Éclipse</option><option>Creuset</option><option>Couronne</option></select>
 <select aria-label="Qualité"><option>Auto</option><option>Éco</option><option>Max</option></select>
 <button>Fermer</button></div>
 <div class="bar35 foot35">
 <output>Préparation du chantier…</output><progress max="1"></progress>
 <div class="row35"><select aria-label="Emplacement"></select><button>Construire</button><button>Temps</button><button>Réparer · 2 000 t</button><button>Transferts</button></div>
 <div class="row35"><select aria-label="Déplacement"><option>Vue orbitale</option><option>Passerelle</option><option>Ascenseur</option><option>Soute</option><option>Réacteur</option><option>Navette</option></select>
 <button aria-label="Reculer">−</button><button aria-label="Avancer">+</button><button>Recentrer</button></div>
 </div>`
 const [site,quality,slot,view]=d.querySelectorAll('select')
 const [exit,make,time,repair,transfer,back,next,center]=d.querySelectorAll('button')
 const output=d.querySelector('output'),gauge=d.querySelector('progress')
 const canvas=d.querySelector('canvas')
 document.body.append(d);d.showModal()
 const mobile=matchMedia('(pointer:coarse)').matches||innerWidth<700
 quality.selectedIndex=0
 let alive=true,dispose,flash='',until=0
 exit.onclick=()=>d.close()
 d.onclose=()=>{alive=false;dispose?.();d.remove();api.close?.();window.dispatchEvent(new Event("resize"))}
 api.names.forEach((v,i)=>slot.add(new Option(api.rts?v:'Quai 0'+(i+1))))
 slot.selectedIndex=api.start||0
 time.hidden=!api.rts;transfer.hidden=!api.transfer;repair.hidden=true
 transfer.onclick=()=>{d.close();api.transfer()}
 const report=s=>{flash=s;until=performance.now()+2600}
 const read=()=>api.snapshot(slot.selectedIndex)
 make.onclick=()=>{if(!api.build(slot.selectedIndex))report('Métal insuffisant ou flotte complète')}
 time.onclick=()=>api.speed(read().speed?0:5)
 repair.onclick=()=>{if(!api.fix())report('Il faut 2 000 t de métal')}
 try{
 const T=window.THREE
 if(!T)throw Error('WebGL')
 const data=await (resources??=models())
 if(!alive)return
 const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
 const world=new T.Scene(),camera=new T.PerspectiveCamera(42,1,.08,1200)
 const textures=[],materials=new Set(),geometries=new Set()
 let frame,elapsed=0,last=0,previous=-1
 dispose=()=>{
  cancelAnimationFrame(frame)
  world.traverse(o=>{if(o.isInstancedMesh||o.isLight)o.dispose?.()})
  for(const item of [...textures,...materials,...geometries])item.dispose()
  r.dispose();r.forceContextLoss()
 }
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.35
 r.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xffdfb2,3.8)
 sun.position.set(-28,46,16);world.add(sun)
 Object.assign(sun.shadow.camera,{left:-46,right:46,bottom:-36,top:36,near:1,far:132})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.036;sun.shadow.bias=-.00015
 const fill=new T.HemisphereLight(0xb9cdef,0x795442,1.35);world.add(fill)
 const rim=new T.DirectionalLight(0x9fcfff,2);rim.position.set(6,7,-24);world.add(rim)
 const light=new T.PointLight(0x82e6ff,0,14);world.add(light)
 const V=T.Vector3,box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(1,1,1,20)
 const steel=new T.MeshStandardMaterial({color:0x5b5860,metalness:.56,roughness:.43})
 const iron=new T.MeshStandardMaterial({color:0x272731,metalness:.45})
 const copper=new T.MeshStandardMaterial({color:0xca7138,metalness:.39})
 const amber=new T.MeshBasicMaterial({color:0xffc270}),ice=new T.MeshBasicMaterial({color:0x8beaff})
 const glass=new T.MeshStandardMaterial({color:0x75bfe8,transparent:true,opacity:.105,depthWrite:false,side:T.DoubleSide})
 const alloy=new T.MeshStandardMaterial({vertexColors:true,metalness:.41,roughness:.54})
 const skin=new T.TextureLoader().load(new URL(mobile?'mineral-lite.webp':'mineral.webp',import.meta.url).href)
 textures.push(skin);skin.wrapS=skin.wrapT=T.RepeatWrapping
 for(const m of [steel,copper,alloy,iron])m.onBeforeCompile=s=>{
  s.uniforms.grit35={value:skin}
  s.vertexShader='varying vec3 loc35;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   loc35=position;
   #ifdef USE_INSTANCING
   loc35=(instanceMatrix*vec4(position,1.)).xyz;
   #endif`)
  s.fragmentShader='varying vec3 loc35;uniform sampler2D grit35;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 axis35=abs(cross(dFdx(loc35),dFdy(loc35)));
   vec2 st35=axis35.z>max(axis35.x,axis35.y)?loc35.xy:axis35.x>axis35.y?loc35.zy:loc35.xz;
   vec3 pat35=texture2D(grit35,st35*.112).rgb;
   vec2 line35=abs(fract(st35*vec2(.51,.91))-.5);
   float edge35=smoothstep(.466,.499,max(line35.x,line35.y))*(1.-smoothstep(.02,.16,length(fwidth(st35))));
   diffuseColor.rgb*=.55+.87*pat35.r-.36*edge35;
   diffuseColor.rgb+=vec3(.11,.04,.013)*smoothstep(.54,.87,pat35.b);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+.52*(pat35.g-.5),.22,.91);`)
 }
 const palette=[0x262633,0x676772,0xe3d3b7,0xea872d,0x90ecff,0xaa3930,0xffcb78].map((n,i)=>new T.Color(n).multiplyScalar(i===4||i===6?4:1))
 const shapes={}
 for(const [name,a] of Object.entries(data)){
  const g=shapes[name]=new T.BufferGeometry(),p=[],c=[]
  for(let i=0;i<a.length;i+=10){
   p.push(...a.slice(i+1,i+10))
   for(let j=0;j<3;j++)c.push(...palette[a[i]].toArray())
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
  geometries.add(g)
 }
 function group(parent=world){const o=new T.Group();parent.add(o);return o}
 function put(parent,g,m,x,y,z,w=1,h=1,b=1){
  const o=new T.Mesh(g,m);parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,b)
  o.receiveShadow=o.castShadow=!m.isMeshBasicMaterial&&!m.transparent
  materials.add(m);geometries.add(g);return o
 }
 const part=(parent,name,...a)=>put(parent,shapes[name],alloy,...a)
 const bar=(parent,m,...a)=>put(parent,box,m,...a)
 function batch(parent){
  const bins=new Map()
  for(const o of [...parent.children]){
   if(!o.isMesh)continue
   const k=o.geometry.uuid+o.material.uuid
   if(!bins.has(k))bins.set(k,[])
   bins.get(k).push(o)
  }
  for(const list of bins.values()){
   if(list.length<2)continue
   const a=list[0],mesh=new T.InstancedMesh(a.geometry,a.material,list.length)
   list.forEach((o,i)=>{o.updateMatrix();mesh.setMatrixAt(i,o.matrix);parent.remove(o)})
   mesh.receiveShadow=a.receiveShadow;mesh.castShadow=a.castShadow;parent.add(mesh)
  }
 }
 const dock=group(),environs=[group(),group(),group(),group()]
 bar(dock,iron,0,-1,0,94,2,46)
 for(let i=-9;i<=9;i++){
  bar(dock,steel,i*4.8,0,0,4.7,.1,45)
  for(const s of [-1,1]){
   bar(dock,amber,i*4.8,.09,s*7,3.7,.06,.12)
   bar(dock,iron,i*4.8,.18,s*8,4.4,.28,1)
   bar(dock,copper,i*4.8,.44,s*8,3.6,.24,.13)
  }
 }
 for(const x of [-32,-24,-16,-8,0,8,16,24,32]){
  for(let j=0;j<3;j++)part(dock,'rib',x,4.5+9*j,-14)
  part(dock,'rib',x,28,-10).rotation.x=.84
  bar(dock,amber,x,13,-13,.17,16,.14)
  bar(dock,steel,x,2.1,0,2,4,8)
 }
 for(const i of [0,1,4]){
  bar(dock,iron,0,2+i*4,-16,81,3.7,1.8)
  for(let j=-38;j<39;j+=2)bar(dock,j%6?amber:ice,j,2+i*4,-15,.94,.13,.1)
 }
 bar(dock,copper,0,23,-9,80,1.6,1.8)
 for(const y of [22.1,23.9])bar(dock,amber,0,y,-8.1,80,.11,.14)
 // Glass observation gallery, goods deck and reactor chamber.
 bar(dock,steel,0,5.75,18,74,.5,5)
 bar(dock,glass,0,8.4,15.56,70,4.8,.05)
 for(let x=-35;x<=35;x+=5){
  bar(dock,iron,x,8,15.5,.12,4,.13)
  bar(dock,steel,x,2.8,18,.62,5.8,3)
  bar(dock,ice,x,6.03,16,4.7,.04,.07)
 }
 for(const h of [6.9,10])bar(dock,copper,0,h,15.5,72,.086,.14)
 for(let i=0;i<10;i++){
  const x=-33+i%5*2.35,y=7+Math.floor(i/5)*2
  bar(dock,i%3?copper:steel,x,y,14,2.2,1.9,2.1)
  for(const s of [-1,1])bar(dock,iron,x+s*.76,y,14,.12,2,2.19)
 }
 for(let i=0;i<3;i++){
  const x=24+i*4
  part(dock,'core',x,9,13)
  put(dock,cyl,ice,x,9,13,1.34,8,1.34)
  for(let j=0;j<9;j++)put(dock,cyl,j%3?steel:iron,x,5+j,13,1.62,j%3?.63:.9,1.62)
  put(dock,cyl,copper,x,13.7,13,1.08,1.11,1.08)
  put(dock,cyl,steel,x,15.2,13,.7,2.1, .7)
 }
 batch(dock)
 const rock=new T.DodecahedronGeometry(1,1)
 for(let i=0;i<38;i++){
  const a=i*.14-1.05
  const o=put(environs[0],rock,iron,92*Math.sin(a),80*Math.cos(a),-100,30,43,33)
  o.rotation.set(i,2*i,3*i)
 }
 for(let i=-5;i<=5;i++){
  const x=i*12
  for(let level=0;level<2;level++){
   part(environs[0],'vault',x,level*27-4,-46-level*11,1.4,1.52,2)
  }
  for(const s of [-1,1]){
   bar(environs[2],iron,x,21+10*Math.sin(i),s*48,6,56+20*Math.sin(i),7)
   for(let j=0;j<4;j++)bar(environs[2],copper,x,38+10*Math.sin(i)+j*3,s*48,6.6,1,7.6)
  }
  bar(environs[2],amber,x,-8,0,1.3,1,125)
 }
 for(let j=0;j<34;j++){
  const h=12+9*Math.sin(j*3.1)
  bar(environs[0],iron,-63+j*4,h*.5,-35,3.8,h,5)
  for(let u=0;u<h;u+=2.4)bar(environs[0],amber,-63+j*4,u,-32.4,1.3,.14,.1)
 }
 const sphere=new T.SphereGeometry(1,64,42)
 function planet(parent,x,y,z,radius,hot){
  const m=new T.ShaderMaterial({uniforms:{field:{value:skin}},vertexShader:`varying vec3 v;void main(){v=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 v;uniform sampler2D field;void main(){
    vec3 n=normalize(v);float a=atan(n.z,n.x)/6.283;vec2 p=vec2(a,n.y+.044*sin(n.x*8.));
    float h=texture2D(field,p*vec2(4.,1.)).r;
    float f=.5+.5*sin(p.y*53.+h*2.);
    float edge=pow(1.-abs(n.z),2.);
    vec3 gas=mix(vec3(.016,.022,.05),vec3(.39,.52,.71),(.26+.22*f+.42*h)*smoothstep(-.4,.4,n.x-n.z*.54));
    vec3 lava=mix(vec3(.12,.03,.019),vec3(1.,.32,.042),smoothstep(.51,.68,h));
    gl_FragColor=vec4((${hot?'lava':'gas'})+edge*vec3(.45,.36,.25),1.);
   }`})
  put(parent,sphere,m,x,y,z,radius,radius,radius).castShadow=false
 }
 planet(environs[1],114,10,-185,86,false)
 planet(environs[2],82,-77,-168,147,true)
 planet(environs[3],64,7,-199,65,false)
 const halo=new T.ShaderMaterial({transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;void main(){
    float d=distance(v,vec2(.5));float ray=exp(-d*10.);
    gl_FragColor=vec4(1.,.67,.31,ray+.27*exp(-abs(v.y-.5)*140.)*ray);
  }`})
 put(environs[1],new T.PlaneGeometry(190,190),halo,34,32,-157)
 for(let j=0;j<32;j++){
  const a=j*Math.PI/16
  const pod=part(environs[3],'hold3',82+59*Math.cos(a),-31+59*Math.sin(a),-88,1.35,.87,.87)
  pod.rotation.z=a
  bar(environs[3],copper,82+67*Math.cos(a),-31+67*Math.sin(a),-91,13,.76,1).rotation.z=a
 }
 for(let j=0;j<9;j++){
  const x=j*10-40
  bar(environs[2],amber,x,13,-44,1.4,48,1)
  for(let u=0;u<6;u++)bar(environs[2],steel,x,u*6,-43,3.8,1.9,2.2)
 }
 for(let i=0;i<108;i++){
  const a=i*Math.PI/54,x=77+74*Math.cos(a),y=74*Math.sin(a)-31
  bar(environs[3],steel,x,y,-96,5,6,12).rotation.z=a+Math.PI/2
  bar(environs[3],amber,x,y,-89,5,.65,1).rotation.z=a+Math.PI/2
  if(i%4===0)part(environs[3],'hold1',x,y,-77,1.5,1.5,1.5).rotation.y=1.57
 }
 environs.forEach(batch)
 const stars=new T.BufferGeometry(),dust=new T.BufferGeometry()
 for(const [g,n,b] of [[stars,2400,460],[dust,740,38]]){
  const p=[]
  for(let i=0;i<n;i++)p.push(Math.sin(i*727)*b,Math.sin(i*392.7)*b+12,Math.cos(i*512)*b)
  g.setAttribute('position',new T.Float32BufferAttribute(p,3))
  const m=new T.PointsMaterial({color:g===stars?0xeedbc9:0xffba70,size:g===stars?.92:.056,transparent:true,opacity:.61,depthWrite:false})
  world.add(new T.Points(g,m));materials.add(m);geometries.add(g)
 }
 const glows=[]
 for(const x of [-32,-16,0,16,32]){
  const lamp=new T.PointLight(0xff9644,44,16)
  lamp.position.set(x,7,-9);world.add(lamp);glows.push(lamp)
 }
 const shade=new T.ShaderMaterial({transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(.012,.008,.01,.8*(1.-smoothstep(.2,.52,length(v-.5))));}`})
 put(world,new T.PlaneGeometry(67,21),shade,0,.12,0).rotation.x=-Math.PI/2
 const blocks=group(),arms=[],team=[],crane=group(),tug=part(world,'launch',0,15,0),pod=part(world,'launch',0,14,0)
 bar(crane,steel,0,22,-4,4,1.2,12)
 for(const x of [-1,1])bar(crane,iron,x,18,0,.1,8,.1)
 bar(crane,copper,0,14,0,3,.8,1)
 for(let i=0;i<3;i++){
  const g=group();g.position.set(-15+i*15,2,8)
  bar(g,iron,0,-.8,0,2.8,1.8,2.8)
  const base=part(g,'arm',0,0,0),elbow=part(base,'arm',4,0,0)
  const tip=put(elbow,cyl,ice,4,0,0,.17,.5,.17)
  arms.push({g,base,elbow,tip})
  const person=group()
  part(person,'suit',0,0,0)
  const feet=[-1,1].map(s=>part(person,'boot',.135*s,.82,0))
  team.push({person,feet})
 }
 const sparks=new T.BufferGeometry(),coords=new T.BufferAttribute(new Float32Array(270),3)
 sparks.setAttribute('position',coords);geometries.add(sparks)
 const flame=new T.PointsMaterial({color:0xffb655,size:.17,blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 materials.add(flame)
 const arc=new T.Points(sparks,flame);arc.frustumCulled=false;world.add(arc)
 const fogColors=[0x30222a,0x0d1528,0x3f1812,0x111823]
 world.fog=new T.FogExp2(0x291e28,.006)
 const beams=group()
 for(let x=-30;x<=30;x+=12){
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec2 v;void main(){gl_FragColor=vec4(1.,.73,.46,.115*pow(sin(v.y*3.14159),2.)*(.6+.4*sin(v.x*6.28)));}`})
  put(beams,new T.CylinderGeometry(.54,5.5,32,28,1,true),m,x,14,-4).rotation.z=.28
 }
 let high,ratio
 function configure(){
  const i=site.selectedIndex
  high=quality.selectedIndex===2||!quality.selectedIndex&&!mobile&&(navigator.hardwareConcurrency||4)>=6
  ratio=Math.min(devicePixelRatio,high?1.8:quality.selectedIndex===1?.8:1.15)
  r.setPixelRatio(ratio);r.setSize(innerWidth,innerHeight,false)
  camera.aspect=innerWidth/innerHeight;camera.fov=2*Math.atan(.384/Math.min(1,camera.aspect))*180/Math.PI;camera.updateProjectionMatrix()
  glows.forEach(l=>l.visible=high)
  r.shadowMap.enabled=high;sun.shadow.mapSize.set(1536,1536)
  beams.visible=quality.selectedIndex!==1
  environs.forEach((g,j)=>g.visible=i===j)
  world.background=new T.Color([0x110e13,0x060915,0x501e14,0x040913][i])
  world.fog.color.setHex(fogColors[i]);world.fog.density=[.009,.003,.006,.003][i]
  sun.color.setHex([0xffce95,0xb7d8ff,0xff8844,0xffefe0][i])
  rim.color.setHex(i===2?0xff4922:0x9acfff)
 }
 site.onchange=quality.onchange=configure;configure()
 window.addEventListener('resize',configure)
 d.addEventListener('close',()=>window.removeEventListener('resize',configure))
 let yaw,pitch,range,x,height,walk=0,ride=0,origin=0,drag=null
 const clamp=T.MathUtils.clamp
 function reset(){
  const v=view.selectedIndex
  yaw=v?0:-.51;pitch=v?0:.16;range=1
  x=[0,2.4,11,-28,28,0][v];height=v===2?1.7:7.7;origin=elapsed;ride=0
 }
 reset();view.onchange=center.onclick=reset
 canvas.onpointerdown=e=>{drag=e;canvas.setPointerCapture(e.pointerId)}
 canvas.onpointermove=e=>{
  if(!drag||drag.pointerId!==e.pointerId)return
  yaw-=(e.clientX-drag.clientX)*.006
  pitch=clamp(pitch+(e.clientY-drag.clientY)*.005,-1.2,1.22);drag=e
 }
 canvas.onlostpointercapture=()=>drag=null
 function move(n){
  const v=view.selectedIndex
  if(!v)range=clamp(range-n*.6,.46,1.6)
  else if(v===2){origin=-10;height=clamp(height+n*5,1.7,21)}
  else if(v===5)ride+=n*8
  else x=clamp(x+n*7,-34,34)
 }
 canvas.onwheel=e=>{e.preventDefault();move(-Math.sign(e.deltaY)*.16)}
 for(const [el,n] of [[back,-1],[next,1]]){
  el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);walk=n;move(n*.12)}
  el.onlostpointercapture=()=>walk=0
  el.onclick=e=>{if(!e.detail)move(n*.3)}
 }
 const lift=group()
 bar(lift,steel,0,-1.88,0,3.8,.31,3.2)
 bar(lift,copper,0,-.7,-1.35,3.8,.08,.08)
 for(const s of [-1,1])bar(lift,iron,s*1.72,0,-1.35,.13,4,.13)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let lastUI=-1
 function tick(now){
  if(!alive)return
  frame=requestAnimationFrame(tick)
  if(now-last<(high?15:31))return
  const dt=Math.min(.09,(now-last)/1000);last=now
  if(!reduced)elapsed+=dt
  const s=read(),t=elapsed,f=s.f,k=s.kind,v=view.selectedIndex
  if(k!==previous){
   previous=k;blocks.clear()
   const count=[5,3,4,3,6][k]
   for(let j=0;j<count;j++)part(blocks,'hold'+k,(j-(count-1)/2)*8,9,0)
   part(blocks,'bow'+k,-4*count,9,0)
   part(blocks,'jet'+k,4*count,9,0)
  }
  const building=!s.empty&&f<1
  const n=blocks.children.length
  blocks.children.forEach((o,j)=>{
   const a=s.empty?1:clamp(f*n-j,0,1)
   o.visible=a>0
   o.position.y=9+7*(1-a)**2
  })
  const focus=blocks.children[Math.min(n-1,Math.floor(f*n))]
  crane.position.x=focus.position.x;crane.visible=building
  crane.scale.y=clamp((22-focus.position.y-3.3)/8,.18,1.4)
  crane.position.y=22*(1-crane.scale.y)
  tug.position.set(building?focus.position.x+9:32*Math.sin(.19*t-1.6),17+Math.sin(t),building?14*(1-f*n%1):6)
  const destroyed=Math.floor(s.loss||0)
  arms.forEach(({g,base,elbow,tip},i)=>{
   g.visible=i>=destroyed
   const segment=blocks.children[Math.min(Math.floor(f*n),n-1)]
   g.position.x=building?clamp(segment.position.x+(i-1)*8,-30,30):i*15-15
   g.rotation.y=1.48+.18*Math.sin(t+i)
   base.rotation.z=1.37+.08*Math.sin(t*1.5+i);elbow.rotation.z=-.59+.14*Math.cos(t*2+i)
   tip.visible=building
  })
  arc.visible=building&&destroyed<3
  light.intensity=arc.visible?60+35*Math.sin(39*t):0
  if(arc.visible){
   arms[destroyed+Math.floor(t*1.6)%(3-destroyed)].tip.getWorldPosition(arc.position)
   light.position.copy(arc.position)
   for(let i=0;i<90;i++){
    const a=(i*.373+t*1.73)%1
    coords.setXYZ(i,Math.sin(i*81)*a*1.9,Math.sin(i)*a-3*a*a,Math.cos(i*13)*a*2)
   }
   coords.needsUpdate=true
  }
  team.forEach(({person,feet},i)=>{
   const u=t*.18+i*2
   person.position.set(6*Math.sin(u)+i*17-17,6,16.9)
   person.rotation.y=Math.atan(15*Math.cos(u))
   feet.forEach((o,j)=>o.rotation.x=.29*Math.sin(t*5+j*Math.PI)*Math.abs(Math.cos(u)))
  })
  if(walk)move(walk*dt)
  if(v===2&&!walk&&t-origin<6)height=1.7+17*(.5-.5*Math.cos((t-origin)*Math.PI/6))
  lift.position.set(11,height,21);lift.visible=v===2
  pod.position.set(37*Math.sin((t-origin)*.15+ride*.06+1.24),15,25);pod.visible=v!==5
  if(!v){
   const dist=range*(camera.aspect<1?89:71)
   camera.position.set(Math.sin(yaw)*Math.cos(pitch)*dist,9+dist*Math.sin(pitch),dist*Math.cos(yaw)*Math.cos(pitch))
   camera.lookAt(0,9,0)
  }else{
   camera.position.set(x,height,v===2?21:v===3||v===4?22:18.8)
   if(v===5)camera.position.copy(pod.position)
   camera.rotation.set(-pitch,yaw,0,'YXZ')
  }
  if(now-lastUI>160){
   lastUI=now
   const label=api.rts?api.names[k-3]:api.names[k]
   const phase=s.empty?'Aperçu':building?['Livraison','Assemblage','Armement','Essais'][Math.floor(f*4)]+' · '+Math.floor(100*f)+' %':'En service'
   output.textContent=now<until?flash:[label,phase,s.metal+' t',s.siege?'Blocus':s.raid?'Attaque':'',destroyed?destroyed+' portique(s) HS':''].filter(Boolean).join('   ·   ')
   gauge.value=f
   slot.disabled=!!api.rts&&building
   make.hidden=!s.empty&&!s.ready;make.disabled=!!s.closed
   make.textContent='Construire · '+api.labels[slot.selectedIndex]
   time.textContent=s.speed?'Pause ×'+s.speed:'Lancer ×5'
   repair.hidden=!s.loss
  }
  r.render(world,camera)
 }
 frame=requestAnimationFrame(tick)
 }catch(e){resources=null;output.textContent='Chantier 3D indisponible sur ce navigateur';console.error(e)}
}
