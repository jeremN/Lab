import {inkLayer} from './encre.js'
import {hit,distance} from './traits.mjs'
const T=THREE,$=s=>document.querySelector(s),{cos,sin,PI,min,max,hypot}=Math
const canvas=$('canvas'),renderer=new T.WebGLRenderer({canvas,antialias:true})
const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,120)
camera.position.set(0,28,21);camera.lookAt(0,0,0)
function resize(){
 const a=innerWidth/innerHeight,w=max(8.7,9.25*a)
 Object.assign(camera,{left:-w,right:w,top:w/a,bottom:-w/a})
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.setPixelRatio(min(devicePixelRatio,1.8));renderer.setSize(innerWidth,innerHeight,false)
}
onresize=resize;resize()
let seed=72
const rand=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
const light=new T.DirectionalLight(0xfff3e7,2.1)
light.position.set(-6,13,6);scene.add(light,new T.HemisphereLight(0xfffbf4,0x848893,1.62))
const cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(.5),cone=new T.ConeGeometry(.5,1,9)
const env=new T.Group(),paints=new Map()
function part(parent,shape,col,x,y,z,w,h,d,angle=0){
 if(!paints.has(col))paints.set(col,new T.MeshLambertMaterial({color:col}))
 const m=new T.Mesh(shape,paints.get(col));m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.y=angle;parent.add(m);return m
}
// Paint a wet edge, fractured flagstones and lichen once, in ground coordinates.
const mat=document.createElement('canvas'),c=mat.getContext('2d')
mat.width=mat.height=2048
c.translate(1024,1024);c.scale(46,46)
c.fillStyle='#386962';c.fillRect(-24,-24,48,48)
function disc(x,z,r,color){
 c.fillStyle=color;c.beginPath();c.arc(x,z,r,0,2*PI);c.fill()
}
for(let i=0;i<3200;i++){
 c.fillStyle=i%3?'#97c2a22c':'#192e332b';c.fillRect(rand()*44-22,rand()*44-22,rand()*1.7,.02+rand()*.05)
}
disc(0,0,8.22,'#537135');disc(0,0,7.99,'#627357')
for(let j=0;j<10;j++){
 const n=6+j*4
 for(let i=0;i<n;i++){
  const a=(i+.28*(j%2))*2*PI/n,b=a+2*PI/n
  c.beginPath();c.arc(0,0,(j+1)*.79-.017,a+.003,b-.003)
  c.arc(0,0,j*.79+.015,b-.003,a+.003,true)
  c.closePath();c.fillStyle=['#d9cd9f','#cfbf90','#c2bb8a','#c7bf93','#ded4aa'][Math.floor(rand()*5)];c.fill()
 }
}
for(const r of [2.28,2.38,6.26,6.4,7.78]){
 c.beginPath();c.arc(0,0,r,0,2*PI);c.lineWidth=.043;c.strokeStyle='#866637';c.stroke()
}
for(let i=0;i<8500;i++){
 const a=rand()*6.28,r=rand()*8
 disc(r*cos(a),r*sin(a),rand()**3*.075,rand()<.5?'#77643420':'#ffffde32')
}
for(let j=0;j<165;j++){
 const a=rand()*6.28,r=7.1+rand()*1.4
 for(let i=0;i<28;i++)disc(cos(a)*r+rand()-.5,sin(a)*r+rand()-.5,rand()*.16,i%2?'#7c873568':'#4463326b')
}
for(let i=0;i<16;i++){
 c.rotate(PI/8);c.fillStyle='#826c4342';c.beginPath();c.moveTo(0,1.99);c.quadraticCurveTo(-.45,1.3,0,.62);c.quadraticCurveTo(.45,1.3,0,1.99);c.fill()
}
const tex=new T.CanvasTexture(mat);tex.colorSpace=T.SRGBColorSpace
const floor=new T.Mesh(new T.PlaneGeometry(44.52,44.52),new T.MeshBasicMaterial({map:tex}))
floor.rotation.x=-PI/2;scene.add(floor);scene.background=new T.Color(0x386962)
const models=await (await fetch('./atelier.json')).json()
const pigment=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
for(const [name,[vertices,colors,index]] of Object.entries(models)){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors.flatMap(x=>new T.Color(x).toArray()),3))
 g.setIndex(index);g.computeVertexNormals();models[name]=g
}
function sculpture(parent,name,x=0,z=0){
 const m=new T.Mesh(models[name],pigment)
 m.position.set(x,0,z);parent.add(m);return m
}
// Shadow washes follow the bank. Paint leaf clusters to a shared cutout atlas.
disc(0,0,22,'#1c36290d')
for(let i=0;i<380;i++){
 const a=rand()*PI*2,r=7.86+rand()*1.6,x=r*cos(a),z=r*sin(a)
 if(Math.abs(x)<1.9)continue
 const gradient=c.createRadialGradient(x,z,0,x,z,1.9)
 gradient.addColorStop(0,'#142d2740');gradient.addColorStop(1,'#17283600')
 disc(x,z,1.9,gradient)
 for(let j=0;j<20;j++)disc(x+rand()*3-1.6,z+rand()*3-1.5,rand()*.21,'#30442616')
}
const leaves=document.createElement('canvas'),l=leaves.getContext('2d')
leaves.width=leaves.height=512
for(let j=0;j<95;j++){
 const a=j*2.4,r=184*(1-j/95)**.5,x=256+r*cos(a),y=255+r*sin(a)
 const tone=42+j*.88+rand()*47-y*.09
 for(let i=0;i<135;i++){
  const t=rand()*6.28,d=rand()**.6*50,v=tone+(50-d)*.91+rand()*35-18*sin(t)
  l.fillStyle='rgb('+v*.76+','+v+','+(v*.195+17)+')'
  l.beginPath();l.ellipse(x+d*cos(t),y+d*sin(t),4+rand()*9,3+rand()*5,t+.3,0,6.29);l.fill()
 }
}
const leafTex=new T.CanvasTexture(leaves);leafTex.colorSpace=T.SRGBColorSpace
const canopy=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:leafTex,alphaTest:.49}),700)
const pose=new T.Object3D()
let count=0
for(let i=0;i<700;i++){
 const a=rand()*PI*2,r=8.5+rand()*10,x=r*cos(a),z=r*sin(a)
 if(Math.abs(x)<2.05)continue
 const h=min(r-7.45,.9+rand()*3.7)
 part(env,stone,i%2?0x405441:0x323d38,x,.06,z,h*1.35,h,h*1.3,a)
 pose.position.set(x,h*.48,z);pose.scale.set(h*1.54,h*1.26,1)
 pose.quaternion.copy(camera.quaternion);pose.rotateZ(rand()-.5);pose.updateMatrix()
 canopy.setMatrixAt(count,pose.matrix)
 canopy.setColorAt(count++,new T.Color().setRGB(.58+rand()*.58,.64+rand()*.57,.63+rand()*.6))
}
canopy.count=count;scene.add(canopy)

for(const side of [-1,1]){
 for(let i=0;i<39;i++)part(env,cube,0x905330,0,.04,side*(7.95+i*.32),3.22,.13,.29)
 for(const x of [-1.52,1.52]){
  part(env,cube,0xb02f1a,x,.55,side*14,.13,.18,12.5)
  for(let j=0;j<11;j++)part(env,cube,0x722719,x,.38,side*(7.9+j*1.2),.2,.9,.2)
 }
}
for(let j=0;j<8;j++){
 const a=(j+.5)*PI/4,x=7.75*cos(a),z=7.75*sin(a)
 if(z<0&&Math.abs(x)>6)sculpture(scene,'Stèle',x,z).rotation.y=-Math.sign(x)*.53
 else if(z<0||Math.abs(x)>6)sculpture(scene,'Lanterne',x,z)
}
sculpture(scene,'Portique',0,-7.98)
sculpture(scene,'Portique',0,11.3)

// Dappled shadows on the stone and small brush-like sprays at the bank.
for(let i=0;i<320;i++){
 const a=rand()*2*PI,r=7.95+rand()*.83
 const x=cos(a)*r,z=sin(a)*r
 if(Math.abs(x)<1.9)continue
 disc(x+.23,z-.23,.48+rand()*.66,'#2633181c')
 for(let j=0;j<4;j++){
  const m=part(env,cone,j%2?0xa9bb3e:0x759227,x+.15*cos(j*2),.21,z+.15*sin(j*2),.14,.33+rand()*.46,.15,a)
  m.rotation.z=(rand()-.5)*1.5
 }
 if(i%3===0)part(env,stone,i%2?0xffbe47:0xf6eac0,x,.48,z,.18,.17,.18)
}
for(let i=0;i<156;i++){
 const a=rand()*PI*2,r=4+rand()*3.7
 c.save();c.translate(r*cos(a),r*sin(a));c.rotate(a*3)
 c.fillStyle=i%2?'#b13719b0':'#ffce67';c.fillRect(0,0,.056,.14);c.restore()
}
// Group the static scenery by geometry, with one colour per instance.
for(const shape of [cube,stone,cone]){
 const parts=env.children.filter(m=>m.geometry===shape)
 const batch=new T.InstancedMesh(shape,new T.MeshLambertMaterial(),parts.length)
 parts.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);batch.setColorAt(i,m.material.color)})
 scene.add(batch)
}
env.clear()
const shade=new T.MeshBasicMaterial({color:0x151737,opacity:.27,transparent:true})
const disk=new T.CircleGeometry(1,28).rotateX(-PI/2)
function actor(type){
 const body=new T.Group(),model=new T.Group(),shadow=new T.Mesh(disk,shade)
 body.add(shadow,model);scene.add(body);shadow.position.y=.019;shadow.scale.set(.6,1,.46)
 sculpture(model,['Kitsune','Héron','Ombre'][type])
 const scarf=type<2?sculpture(model,'Ruban'):null
 model.rotation.x=.32
 return {body,model,scarf,x:0,z:0,phase:rand()*6.28,charge:0}
}
const heroes=[actor(0),actor(1)],foes=[],petals=[]
for(let i=0;i<42;i++)petals.push(part(scene,stone,i%2?0xdc4526:0xffb637,rand()*19-9.5,rand()*6,rand()*18-9,.14,.035,.086))
const brush=inkLayer(T,scene,768,.062),stains=inkLayer(T,scene,768,.025)
let wet=0,lastWash=-1
function stroke(points){brush.draw(points,hero)}
function splatter(target,radius,color){
 if(clock-lastWash>.46||wet<=0){stains.clear();lastWash=clock}
 stains.splash(target,radius,color);wet=1.1
}
const warning=new T.RingGeometry(.87,1,48).rotateX(-PI/2)
const danger=new T.MeshBasicMaterial({color:0xdd135d,transparent:true,opacity:.84})
let wave=1,hero=0,hp=5,ink=23,limit=23,ward=0,clock=0,started=false,boost=0
let path=[],pointer=null,dash=[],flash=0,aimTime=0
const dialog=$('dialog')
function stage(){
 ink=limit;wet=0;ward=1.6;dash=[];path=[];pointer=null
 for(const h of heroes){h.x=0;h.z=2}
 for(let i=0;i<(wave===4?3:wave+2);i++){
  const e=actor(2),a=i*2*PI/(wave===4?3:wave+2)-1.57
  e.x=cos(a)*4.65;e.z=sin(a)*4.65
  e.boss=wave===4&&!i;e.hp=e.boss?10:wave===1?1:2
  e.r=e.boss?3.5:1.75;e.body.scale.setScalar(e.boss?1.86:.86)
  e.ring=new T.Mesh(warning,danger);scene.add(e.ring)
  if(e.boss){
   e.outer=new T.Mesh(warning,danger);scene.add(e.outer)
   const crown=part(e.model,cone,0xe99e26,0,1.58,0,.65,.56,.52)
   crown.rotation.z=PI
  }
  foes.push(e)
 }
}
function stop(title,text,choices){
 pointer=null;path=[];flash=0
 $('h2').textContent=title;$('dialog p').textContent=text;$('section').replaceChildren()
 for(const [name,fn] of choices){
  const button=document.createElement('button');button.textContent=name;button.onclick=()=>{dialog.close();fn()}
  $('section').append(button)
 }
 dialog.showModal()
 for(const b of $('section').children)b.disabled=true
 setTimeout(()=>{for(const b of $('section').children)b.disabled=false},320)
}
dialog.oncancel=e=>e.preventDefault()
function pause(){
 if(!dialog.open)stop('Jardin suspendu','Renard frappe fort sur le trait. Grue soigne sa réserve d’encre en fermant une boucle. Les cercles rouges annoncent les attaques.',[['Reprendre',()=>{}],['Recommencer',()=>location.reload()]])
}
$('#pause').onclick=pause
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)pause()})
$('#switch').onclick=()=>{
 if(dash.length||pointer!==null)return
 hero=1-hero
 $('#switch').textContent=hero?'Changer · Renard':'Changer · Grue'
}
function point(e){
 const p=new T.Vector3(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,0).unproject(camera)
 const z=p.z-p.y*.75,k=min(1,7.36/hypot(p.x,z))
 return {x:p.x*k,z:z*k}
}
function move(e){
 if(pointer!==e.pointerId)return
 const p=point(e),a=path.at(-1),d=distance(a,p)
 if(d<.09||ink<.01)return
 const k=min(1,ink/d)
 path.push({x:a.x+(p.x-a.x)*k,z:a.z+(p.z-a.z)*k});ink=max(0,ink-d)
 stroke(path)
}
canvas.onpointerdown=e=>{
 if(pointer!==null||dash.length||ink<.5||dialog.open)return
 started=true;$('#guide').hidden=true
 aimTime=0;pointer=e.pointerId;canvas.setPointerCapture(pointer)
 path=[point(e)];stroke(path)
}
canvas.onpointermove=move
canvas.onpointercancel=()=>{pointer=null;path=[]}
canvas.onpointerup=e=>{
 if(pointer!==e.pointerId)return
 move(e);pointer=null
 const h=heroes[hero],first=path[0]
 if(path.length===1){
  const d=distance(h,first),k=min(1,ink/(d||1))
  path=[{x:h.x,z:h.z},{x:h.x+(first.x-h.x)*k,z:h.z+(first.z-h.z)*k}]
  ink=max(0,ink-d)
 }
 const loop=path.length>3&&distance(path.at(-1),first)<1.3
 if(loop)path.push(first)
 let captures=0
 for(const q of foes)if(hit(path,q,q.boss?1.17:.68)){
  q.hp-=(loop?3:hero?1:2)+boost
  splatter(q,q.boss?1.8:1.04,hero?"#104452":"#1c1028");q.flash=.22;captures++
 }
 if(hero&&loop&&captures)ink=min(limit,ink+5)
 dash=path;ward=max(ward,.32);flash=.52;stroke(path);path=[]
}
function tick(dt){
 clock+=dt;ward-=dt;flash-=dt
 brush.fade(path.length?1:flash*2)
 wet-=dt;stains.fade(wet*1.25)
 if(pointer===null&&!dash.length)ink=min(limit,ink+dt*6)
 const h=heroes[hero]
 let remaining=dt*52
 while(remaining>0&&dash.length){
  const p=dash[0],d=distance(h,p),k=min(1,remaining/(d||1))
  if(d>.05)h.model.rotation.y=Math.atan2(p.x-h.x,p.z-h.z)
  h.x+=(p.x-h.x)*k;h.z+=(p.z-h.z)*k
  remaining-=d;if(d<=.001||k===1)dash.shift()
 }
 if(!dash.length)h.model.rotation.y*=Math.exp(-dt*5)
 for(const a of heroes){
  a.scarf.rotation.x=.13*sin(clock*5)+min(.7,flash>0?flash:0);a.scarf.rotation.y=.17*cos(clock*4)
  a.body.visible=a===h;a.x=h.x;a.z=h.z
  a.body.position.set(h.x,0,h.z);a.model.position.y=.1+.045*sin(clock*4)
  a.model.rotation.z=ward>0&&started?.1*sin(clock*28):0
 }
 for(const [i,p] of petals.entries()){
  p.position.y-=dt*(.6+.1*cos(i));p.position.x+=dt*cos(clock+i)
  p.rotation.z=clock*2+i
  if(p.position.y<0)p.position.y=6
 }
 for(let i=foes.length-1;i>=0;i--){
  const e=foes[i],d=distance(h,e),t=clock*3+e.phase
  if(e.hp<=0){
   scene.remove(e.ring,e.body);if(e.outer)scene.remove(e.outer);foes.splice(i,1);continue
  }
  e.flash=max(0,(e.flash||0)-dt)
  if(started&&e.charge>0){
   e.charge-=dt
   if(e.charge<=0){
    if((d<e.r||e.boss&&d>5.57&&d<6.4)&&ward<=0&&!dash.length){hp--;ward=1.15}
    splatter(e,e.r*.83,"#ae1457");e.wait=1.05
   }
  }else if(started){
   if(e.wait>0)e.wait-=dt
   else if(d<e.r*.81)e.charge=.95
   else{
    const k=dt*(.77+wave*.18)/d
    e.x+=(h.x-e.x)*k;e.z+=(h.z-e.z)*k
   }
  }
  if(e.outer){
   e.outer.visible=e.charge>0;e.outer.position.set(e.x,.055,e.z);e.outer.scale.setScalar(6.4)
  }
  e.ring.visible=e.charge>0;e.ring.position.set(e.x,.04,e.z);e.ring.scale.setScalar(e.r*(1-.23*e.charge))
  e.body.position.set(e.x,0,e.z);e.model.position.y=.11+.1*sin(t)+e.flash
  e.model.rotation.y=Math.atan2(h.x-e.x,h.z-e.z)
 }
 if(hp<=0||!foes.length){
  if(hp<=0||wave===4)stop(hp<=0?'L’encre a séché':'Le jardin refleurit','Vague '+wave+' sur 4',[['Rejouer',()=>location.reload()]])
  else{
   const next=()=>{wave++;stage()}
   stop('Vague effacée','Choisis un sceau pour la suite.',[['Vie +2',()=>{hp+=2;next()}],['Encre +6',()=>{limit+=6;next()}],['Force +1',()=>{boost++;next()}]])
  }
 }
 $('#hp').textContent='◆'.repeat(max(0,hp))
 $('#ink i').style.width=100*ink/limit+'%'
 const boss=foes.find(e=>e.boss)
 const round='Vague '+wave+' / 4 · '+(boss?'Roi '+boss.hp+'/10':foes.length+' ombre'+(foes.length>1?'s':''))
 if($('#round').textContent!==round)$('#round').textContent=round
}
stage()
let last=0
renderer.setAnimationLoop(ms=>{
 const dt=min(.055,(ms-last)/1000);last=ms
 if(dialog.open)return
 aimTime+=dt;tick(pointer===null||aimTime>1.8?dt:dt*.22);renderer.render(scene,camera)
})
