import {garden,grow,recover,act,friends,names,wait} from './garden.mjs'
const {sin,cos}=Math
const bake=location.search==='?bake'
const T=THREE,$=s=>document.querySelector(s),canvas=$('canvas'),out=$('output')
const icons=[
 '<ellipse fill="#ff852c" cx="21" cy="25" rx="17" ry="12"/><ellipse fill="#ffae3c" cx="21" cy="25" rx="8" ry="12"/><path fill="#79ac52" d="M22 15Q14 5 7 11Q12 21 22 15Q19 6 26 4L29 7Q22 9 22 15Z"/>',
 '<path fill="#ff5b67" d="M6 20C6 5 36 5 36 20Q35 32 21 38Q7 32 6 20Z"/><path fill="#6fb657" d="M21 11Q18 3 11 5L15 10L6 13L16 15L20 21L24 15L35 13L26 10L29 5Q24 5 21 11Z"/><path stroke="#ffe182" d="M12 20l1 2m15-2-1 2m-7 4 1 2"/>',
 '<circle cx="21" cy="24" r="14" fill="#a589e3"/><path fill="#89c15b" d="M20 13Q23 3 35 6Q32 17 20 13L15 5Z"/><path stroke="#f7deff" stroke-width="4" d="M12 23q0-4 4-6"/>',
 '<path fill="#b9e8ff" d="M10 26C1 26 1 12 11 12C14 1 29 1 31 13C42 14 40 26 32 26Z"/><path stroke="#449ac7" stroke-width="3" d="M13 30L10 36M22 30L19 36M31 30L28 36"/>',
 '<path fill="#aa7151" d="M6 34L25 14L29 18L10 38Z"/><path fill="#ffce47" d="M16 9L24 9L29 2L32 10L40 12L33 18L34 26L26 21L18 24L20 16Z"/><path d="M5 9h6M8 6v6M28 33h6M31 30v6"/>'
]
let tool=0,g=garden(),locked=false
const key='florilege.v1'
try{const raw=localStorage.getItem(key);if(raw)g=recover(raw)}catch{locked=true}
function save(){
 if(!locked)try{localStorage.setItem(key,JSON.stringify(g))}catch{locked=true}
 if(locked)out.textContent='Sauvegarde indisponible · Session temporaire'
}
function select(i){
 tool=i
 document.querySelectorAll('nav button').forEach((el,k)=>el.setAttribute('aria-pressed',i===k))
 out.textContent=['Touche la terre pour semer ou un fruit pour cueillir','Glisse sur les pousses pour arroser','Enrichis une pousse avant la récolte'][Math.max(0,i-2)]
}
;[...names.slice(0,3),'Pluie','Poudre'].forEach((label,i)=>{
 const b=document.createElement('button')
 b.innerHTML='<svg viewBox="0 0 42 42" aria-hidden="true">'+icons[i]+'</svg>'+label
 b.onclick=()=>select(i);$('nav').append(b)
})
$('#journal').onclick=()=>{
 $('section').replaceChildren(...friends.map((s,i)=>{
   const el=document.createElement('span')
   el.textContent=g.found.includes(i)?'✦ '+s:'◇ '+names[i]
   return el
 }))
 $('dialog').showModal()
}
async function start(){
 const [meta,data]=await Promise.all([fetch(bake?'garden.json':'live.json').then(r=>r.json()),fetch(bake?'garden.bin':'live.bin').then(r=>r.arrayBuffer())])
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:!bake,preserveDrawingBuffer:bake})
 renderer.shadowMap.enabled=bake;renderer.shadowMap.type=T.PCFSoftShadowMap
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,80)
 const sun=new T.DirectionalLight(0xffeed4,1.53)
 sun.position.set(-5,10,4);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-10,right:10,bottom:-10,top:10,near:.1,far:32})
 sun.shadow.mapSize.set(1536,1536);sun.shadow.normalBias=.019;sun.shadow.bias=-.00022
 const sky=new T.HemisphereLight(0xfffaff,0xffcec4,1.51)
 scene.add(sun,sky)
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h
   const height=bake?24:Math.min(21,Math.max(h<540?9.35:12.45,7.8/aspect))
   Object.assign(camera,{top:height/2,bottom:-height/2,left:-height*aspect/2,right:height*aspect/2})
   const z=bake?0:h<540?1.16:.45
   const scale=h/height
   if(!bake)canvas.style.backgroundImage='url(meadow.webp)'
   canvas.style.backgroundSize=24*scale+'px '+24*scale+'px'
   canvas.style.backgroundPosition='center calc(50% - '+z*scale/Math.SQRT2+'px)'
   camera.position.set(0,17,17+z);camera.lookAt(0,0,z);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   renderer.setPixelRatio(bake?1:Math.min(2,devicePixelRatio,Math.sqrt(1650000/(w*h))))
   renderer.setSize(w,h,false)
 }
 resize();addEventListener('resize',resize)
 const geo={},paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
 for(const [name,[off,n,count]] of Object.entries(meta)){
   const a=geo[name]=new T.BufferGeometry(),rgb=new Float32Array(3*n)
   const colors=new Uint8Array(data,off+12*n,4*n)
   for(let i=0;i<n;i++)new T.Color().setRGB(...Array.from(colors.subarray(i*4,i*4+3),x=>x/255),T.SRGBColorSpace).toArray(rgb,3*i)
   a.setAttribute('position',new T.BufferAttribute(new Float32Array(data,off,n*3),3))
   a.setAttribute('color',new T.BufferAttribute(rgb,3))
   a.setIndex(new T.BufferAttribute(new Uint16Array(data,off+16*n,count),1));a.computeVertexNormals()
 }
 function mesh(shape,mat,x,z,y=0){
   const o=new T.Mesh(shape,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o);return o
 }
 const object=(key,x,z,y)=>mesh(geo[key],paint,x,z,y)
 let seed=110
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const groups={}
 function add(key,x,z,s=1,yaw=0,y=0){
   const m=new T.Object3D();m.position.set(x,y,z);m.scale.setScalar(s);m.rotation.y=yaw;m.updateMatrix()
   ;(groups[key]??=[]).push(m.matrix)
 }
 if(bake){
 // Painted meadow with dappled moss, sandy paths and a pool
 const texture=document.createElement('canvas')
 texture.width=texture.height=2048
 const ctx=texture.getContext('2d')
 ctx.translate(1024,1024);ctx.scale(64,64)
 function dot(x,z,w,h,color,a=0){
   ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,z,w,h,a,0,Math.PI*2);ctx.fill()
 }
 dot(0,0,26,26,'#adc956')
 for(let i=0;i<3200;i++)dot(rand()*30-15,rand()*30-15,rand()*.84,rand()*.56,rand()<.52?'#efef7744':'#529f4c27')
 for(let i=0;i<600;i++){
   const x=rand()*28-14
   dot(x,-1.62+.19*Math.sin(x*1.6)+rand()*.64,.57,.37,'#eaca80')
   dot(Math.sin(x)*.27,x-16,.73,.65,'#efcf83')
   dot(.6*Math.sin(x)+.3,x+18.4,.95,.6,'#ebc878')
 }
 for(let i=0;i<13000;i++)dot(rand()*28-14,rand()*25-12,.024+rand()*.052,.012+rand()*.031,rand()<.6?'#fff5b356':'#a48e5133')
 for(let i=0;i<110;i++){
   const a=i*.485,d=1+Math.sin(3*a)*.1
   dot(6.6+1.86*cos(a)*d,2.12+2.6*sin(a)*d,.77,.71,'#87b353')
 }
 for(const [s,c] of [[1,'#ffde9b'],[.93,'#91e5c4'],[.85,'#53cac6'],[.72,'#45babc']]){
   dot(6.6,2.2,2.45*s,3.1*s,c,.26);dot(5.5,2.9,1.85*s,1.98*s,c,.3)
 }
 for(let i=0;i<94;i++)dot(5+rand()*2.9,1+rand()*3,.05+rand()*.2,.018,'#eaffda98')
 for(let j=0;j<4;j++)for(let i=0;i<3;i++){
   const x=(i-1)*.41+.082*sin(j*4+i),z=-2.56+j*.42
   dot(x,z,.215,.176,'#b88359');dot(x,z-.033,.211,.165,'#ffdea4')
 }
 for(let i=0;i<19;i++){
   const x=4.21+rand()*2.9,z=1.5+rand()*2.8
   dot(x,z,.23,.17,'#298c77');dot(x,z-.04,.225,.161,'#8dc956')
   if(i%3===0)add('flower1',x,z,.48)
 }
 const groundMap=new T.CanvasTexture(texture);groundMap.colorSpace=T.SRGBColorSpace
 const ground=mesh(new T.PlaneGeometry(32,32),new T.MeshLambertMaterial({map:groundMap}),0,0,-.015)
 ground.rotation.x=-Math.PI/2;ground.castShadow=false
 add('home',0,-4.9,1.035)
 for(const s of [-1,1]){
   for(let i=0;i<6;i++)add('fence',s*(3.28+1.5*i),-2.36,1,.04*sin(i))
   for(let i=0;i<3;i++)add('fence',s*3.13,i*1.5+.09,1,1.57)
   for(let i=0;i<7;i++)add('fence',s*(1.64+1.5*i),4.15,1,.035*sin(i))
   for(let i=0;i<10;i++)add('tree'+i%3,s*(1.32+i*1.84),-7.52+rand(),1+rand()*.6,i)
   for(let i=0;i<6;i++)add('tree'+(i+(s>0?1:0))%3,s*(3.77+i*1.95),-4.63+rand(),.88+rand()*.36,i)
   for(let i=0;i<8;i++)add('tree'+i%3,s*(3.59+rand()*2),6.2+rand()*6,.78+rand()*.42,i)
   for(let i=0;i<7;i++)add('tree'+i%3,s*(8.66+rand()*2),i*1.32,1+rand()*.2,i)
   for(let i=0;i<74;i++){
     const x=s*(.88+rand()*8),z=4.46+rand()*2.12
     add('flower'+i%4,x,z,.59+rand()*.85,i)
     if(i%4===0)add('cap',x,z+.32,.53+rand(),i)
   }
   for(let i=0;i<28;i++){
     const x=s*(2.55+rand()*.74)
     add('flower'+(i%4),x,rand()*4-.52,.67+rand()*.49,i)
     add('flower'+i%4,s*(1+rand()*5.7),-2.23+rand()*.52,.73+rand()*.4,i)
   }
 }
 for(let i=0;i<460;i++){
   const x=rand()*20-10,z=rand()*13-5
   if((Math.abs(x)<2.46&&z<3.6)||Math.abs(z+1.32)<.58||(x>3.64&&z<5.4)||Math.abs(x)<1.02)continue
   add('grass',x,z,.56+rand(),i)
   if(x< -3.4&&i%3===0)add('flower'+i%4,x,z,.8,i)
 }
 for(const [name,list] of Object.entries(groups)){
   const o=new T.InstancedMesh(geo[name],paint,list.length)
   list.forEach((m,i)=>o.setMatrixAt(i,m))
   o.receiveShadow=true;o.castShadow=!['grass'].includes(name);scene.add(o)
 }
 renderer.render(scene,camera)
   canvas.dataset.ready='bake'
   return
 }
 const wet=paint.clone();wet.color.setHex(0xb19491)
 const shade=new T.CircleGeometry(1,24)
 const dim=new T.MeshBasicMaterial({transparent:true,opacity:.22,color:0x442329,depthWrite:false})
 function shadow(x,z,w,h,y){
   const o=mesh(shade,dim,x+.04,z,y)
   o.scale.set(w,h,1);o.rotation.x=-Math.PI/2;return o
 }
 const plots=g.plots.map((_,i)=>{
   const x=(i%4-1.5)*1.21,z=Math.floor(i/4)*1.22+.04
   const soil=object('plot',x,z),shoot=object('shoot',x,z,.16),fruit=object('fruit0',x,z,.22)
   const bloom=object('flower0',x,z,.32)
   shadow(x,z,.69,.59,.006)
   const spot=shadow(x,z,.427,.37,.183)
   return {x,z,soil,shoot,fruit,bloom,spot}
 })
 const farmer=object('keeper',0,3.93),cloud=object('cloud',0,0,1.53)
 const base=shadow(0,3.93,.46,.294,.009)
 const petBases=friends.map(()=>shadow(0,0,.4,.32,.01))
 cloud.visible=false
 const pets=friends.map((_,i)=>object('pet'+i,0,0))
 const drops=new T.InstancedMesh(new T.SphereGeometry(1,5,4),new T.MeshBasicMaterial({color:0xb5f6ff}),24)
 const glitter=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xfffa99}),112)
 const m=new T.Object3D()
 scene.add(drops,glitter)
 function sync(){
   const season=Math.floor((g.day-1)/3)%4
   $('#count').textContent=g.found.length+'/4'
   $('#day').textContent=['Printemps','Été','Automne','Hiver'][season]+' · J. '+g.day
   $('#score').textContent='Récoltes '+g.total
   sky.color.setHex([0xfffaff,0xffefd6,0xffccc4,0xc0eaff][season])
   canvas.style.filter=['none','saturate(1.13) brightness(1.04)','sepia(.26) saturate(1.32)','saturate(.64) brightness(1.09)'][season]
   pets.forEach((p,i)=>p.visible=g.found.includes(i))
   plots.forEach(({soil,shoot,fruit,bloom,spot},i)=>{
     const p=g.plots[i]
     soil.material=p.until?wet:paint
     spot.visible=shoot.visible=p.crop>=0
     fruit.visible=shoot.visible&&p.stage===2
     bloom.visible=shoot.visible&&p.stage===1
     if(fruit.visible)fruit.geometry=geo['fruit'+p.crop]
     if(bloom.visible)bloom.geometry=geo['flower'+[3,1,2,0][p.crop]]
   })
 }
 const wings=new T.CircleGeometry(.098,10)
 const butterflies=Array.from({length:6},(_,i)=>{
   const pair=new T.Group()
   const mat=new T.MeshBasicMaterial({side:T.DoubleSide,color:[0xfffad6,0xffa4ac,0x86e5e9][i%3]})
   for(const side of [-1,1]){
     const wing=new T.Mesh(wings,mat)
     wing.scale.x=.64;wing.position.x=.059*side;pair.add(wing)
   }
   scene.add(pair);return pair
 })
 const mist=Array.from({length:4},()=>mesh(new T.SphereGeometry(1,8,6),new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false}),1.45,-5.43))
 let drag=null,rain=0,target=0,burst=0,bx,bz
 const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.18),pos=new T.Vector3()
 function touch(e){
   ray.setFromCamera({x:e.clientX/canvas.clientWidth*2-1,y:1-e.clientY/canvas.clientHeight*2},camera)
   ray.ray.intersectPlane(plane,pos)
   if(tool===3){
     cloud.position.set(pos.x,1.55,pos.z);rain=performance.now()+800
   }
   let i=plots.findIndex(p=>Math.abs(p.x-pos.x)<.606&&Math.abs(p.z-pos.z)<.61)
   // The top of a mature fruit projects above its ground cell.
   if(!drag.size&&tool<3){
     const hit=ray.intersectObjects(plots.map(p=>p.fruit).filter(o=>o.visible),false)[0]
     if(hit)i=plots.findIndex(p=>p.fruit===hit.object)
   }
   if(i<0||drag.has(i))return
   drag.add(i)
   const n=g.total,before=g.found.length
   out.textContent=act(g,i,tool,Date.now())
   target=plots[i].x*.58
   if(g.total!==n){
     burst=performance.now();bx=plots[i].x;bz=plots[i].z
     if(before<g.found.length&&!quiet)pets[g.found.at(-1)].userData.hatch={x:bx,z:bz,t:burst}
     g.day=1+Math.floor(g.total/3)
   }
   sync();save()
 }
 let prev
 canvas.onpointerdown=e=>{
   if(!e.isPrimary)return
   canvas.setPointerCapture(e.pointerId);drag=new Set();prev=e;touch(e)
 }
 canvas.onpointermove=e=>{if(!e.isPrimary||!drag)return
   const dx=e.clientX-prev.clientX,dy=e.clientY-prev.clientY
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dy)/14))
   for(let j=1;j<=steps;j++)touch({clientX:prev.clientX+dx*j/steps,clientY:prev.clientY+dy*j/steps})
   prev=e}
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{if(e.isPrimary)drag=null}
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 let last=0
 function frame(t){
   requestAnimationFrame(frame)
   if(document.hidden||$('dialog').open||(!drag&&t-last<31))return
   const dt=Math.min(.09,(t-last)/1000);last=t
   const now=Date.now(),s=quiet?0:t/1000
   if(grow(g,now)){
     sync();out.textContent='Floraison · Arrose les fleurs ou cueille les fruits';save()
   }
   butterflies.forEach((pair,i)=>{
     const phase=s*.78+i*17
     pair.position.set((i%2?1:-1)*(2.38+.72*sin(phase)),.68+.21*cos(phase*3),-2.27+i*1.25+.81*sin(phase*2))
     pair.rotation.set(-.56,.36*sin(phase),.76*cos(phase*2))
     pair.scale.x=.58+.41*sin(phase*19)
   })
   mist.forEach((o,i)=>{
     const f=(s*.27+i*.25)%1
     o.position.set(1.45+.67*f*f,-.02+3.99+1.5*f,-5.43)
     o.scale.setScalar(.112+.226*f);o.material.opacity=.52*(1-f)
   })
   const dx=target-farmer.position.x
   farmer.position.x+=Math.sign(dx)*Math.min(Math.abs(dx),dt*3)
   base.position.x=farmer.position.x+.06
   farmer.rotation.y=Math.abs(dx)>.06?Math.sign(dx)*1.47:.24*Math.sin(s)
   farmer.position.y=Math.abs(dx)>.06?.094*Math.abs(sin(s*13)):0
   farmer.scale.y=1+.016*sin(s*3)
   pets.forEach((p,i)=>{
     petBases[i].visible=p.visible
     if(!p.visible)return
     const phase=s*1.38+i
     p.position.set((i-1.5)*.98+.24*cos(phase),.19*Math.abs(sin(phase*2)),-1.38+.17*sin(phase))
     const egg=p.userData.hatch
     if(egg){
       const f=Math.min(1,(t-egg.t)/1860)
       const jump=Math.max(0,(f-.46)/.54)
       const mix=jump*jump*(3-2*jump)
       p.position.lerp(new T.Vector3(egg.x,.23,egg.z),1-mix)
       p.position.y+=1.36*sin(jump*pi)
       p.scale.setScalar(1+1.23*sin(f*pi))
       p.rotation.z=.13*sin(f*6*pi)*(1-f)
       if(f===1)delete p.userData.hatch
     }
     petBases[i].position.set(p.position.x,.02,p.position.z)
     p.rotation.y=-.51*sin(phase)
   })
   let k=0
   function spark(x,y,z,r){
     m.position.set(x,y,z);m.scale.set(r,r*1.75,r);m.updateMatrix();glitter.setMatrixAt(k++,m.matrix)
   }
   plots.forEach(({shoot,fruit,x,z},i)=>{
     const p=g.plots[i]
     if(p.crop<0)return
     const f=p.until?1-(p.until-now)/wait:0
     shoot.scale.setScalar(.52+.3*p.stage+.29*f)
     shoot.rotation.z=.055*sin(s*2+i)
     if(fruit.visible)fruit.scale.setScalar((p.fed?1.31:1)+.035*sin(s*3+i))
     if(p.until)for(let j=0;j<3;j++){
       spark(x+(j-1)*.2,.84+.06*sin(s*4+j),z,j/3<f?.05:.017)
     }
     if(p.fed||p.stage===2)for(let j=0;j<3;j++){
       const a=s*1.5+j*2.094+i
       spark(x+.43*cos(a),.8+.24*sin(a*2),z+.34*sin(a),.038+.025*cos(a*3.5))
     }
   })
   const b=(t-burst)/840
   if(burst&&b<1)for(let j=0;j<28;j++)spark(bx+b*cos(j*2.4),.6+Math.sin(b*pi)*(1+j%4*.28),bz+b*sin(j*2.4),.076*(1-b))
   glitter.count=k;glitter.instanceMatrix.needsUpdate=true
   drops.visible=cloud.visible=tool===3&&(!!drag||t<rain)
   if(drops.visible){
     cloud.position.y=1.54+.05*sin(s*4)
     for(let j=0;j<24;j++){
       m.position.set(cloud.position.x+.51*sin(j*33),1.53-(t*.003+j*.277)%1.34,cloud.position.z+.32*cos(j*2))
       m.scale.set(.026,.087,.026);m.updateMatrix();drops.setMatrixAt(j,m.matrix)
     }
     drops.instanceMatrix.needsUpdate=true
   }
   renderer.render(scene,camera)
 }
 const pi=Math.PI
 glitter.frustumCulled=drops.frustumCulled=false
 select(0);sync();save();requestAnimationFrame(frame)
}
start().catch(e=>{console.error(e);out.textContent='Chargement impossible · Vérifie WebGL puis recharge'})
