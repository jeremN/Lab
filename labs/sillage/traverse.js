// Local coordinates are metres, shared with the outer docks.
export function traverse(T,yard,request,mobile){
 const $=id=>document.getElementById(id)
 const track=$('altitude30'),go=$('play30'),label=$('distance30')
 const pier=new T.Group(),worker=new T.Group(),boots=[],ships=[]
 const point=new T.Vector3(),eye=new T.Vector3(),sky=new T.Vector3()
 const plate=new T.MeshStandardMaterial({color:0x494750,metalness:.61,roughness:.48})
 const gold=new T.MeshStandardMaterial({color:0xc78134,metalness:.41})
 const strip=new T.MeshBasicMaterial({color:0xffe6a8})
 const box=new T.BoxGeometry(),batches=[[],[],[]],clock={value:0}
 const spot=new T.DirectionalLight(0xffdfb8,2.4)
 spot.castShadow=true;spot.shadow.mapSize.setScalar(mobile?512:1024)
 Object.assign(spot.shadow.camera,{top:5,bottom:-5,left:-5,right:5})
 spot.shadow.bias=-.0003
 spot.shadow.normalBias=.0015
 const actor=new T.Group()
 actor.position.set(-2950,-465,-5700);yard.add(actor)
 actor.add(worker,pier,spot,spot.target)
 let loaded=false,loading=false,playing=false,stamp=0,targetDistance=0
 function material(key){
  return [plate,gold,strip][key]
 }
 function beam(x,y,z,w,h,d,k=0){
  const m=new T.Mesh(box,material(k));m.position.set(x,y,z);m.scale.set(w,h,d)
  m.updateMatrix();batches[k].push(m.matrix)
 }
 async function load(){
  const data=await fetch(new URL('./artisan.json',import.meta.url)).then(r=>r.json())
  const models={},alloy=new T.MeshStandardMaterial({vertexColors:true,metalness:.39,roughness:.39})
  const palette=[0x141923,0x525666,0xe6d7bd,0xf19536,0xd2fcff,0xd7401c,0xffd690]
  for(const [key,a] of Object.entries(data)){
   const g=new T.BufferGeometry(),p=[],c=[]
   for(let i=0;i<a.length;i+=10){
    p.push(...a.slice(i+1,i+10));const col=new T.Color(palette[a[i]])
    if(a[i]===4||a[i]===6)col.multiplyScalar(3)
    for(let j=0;j<3;j++)c.push(...col.toArray())
   }
   g.setAttribute('position',new T.Float32BufferAttribute(p,3))
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
   models[key]=g
  }
  function part(key,parent,x,y,z){
   const m=new T.Mesh(models[key],alloy);m.position.set(x,y,z)
   m.castShadow=m.receiveShadow=parent===worker;parent.add(m);return m
  }
  part('suit',worker,0,0,0)
  for(const s of [-1,1]){
   boots.push(part('boot',worker,s*.135,.82,0))
   beam(0,-.21,s*1.77,42,.35,.27,1)
   beam(0,-.012,s*1.5,42,.023,.067,2)
   for(let j=-10;j<=10;j++){
    if(s===1&&Math.abs(j)<3)continue
    beam(j*2,.52,s*1.78,.065,1.05,.065)
    beam(j*2,1.04,s*1.78,2.02,.083,.086,1)
    beam(j*2,.52,s*1.78,2.02,.04,.05)
   }
  }
  beam(0,-.24,0,42,.386,3.54)
  for(let i=-20;i<=20;i++)beam(i,-.033,0,.98,.066,3.38)
  for(let i=0;i<5;i++){
   const h=part('pier',pier,i*8-16,-4.46,0);h.rotation.y=1.57
  }
  beam(0,-10,0,43,3.2,6)
  beam(0,-16,11,45,9,36)
  beam(0,-432,27,42,830,35)
  beam(0,-847,-610,63,38,1290)
  beam(630,-847,-1200,1260,38,64)
  for(let j=0;j<12;j++){
   beam(0,-55-j*69,27,52,5,45)
   beam(-22,-50-j*69,27,2,4,21,2)
  }
  batches.forEach((list,k)=>{
   const m=new T.InstancedMesh(box,material(k),list.length)
   list.forEach((a,i)=>m.setMatrixAt(i,a))
   m.castShadow=k!==2;m.receiveShadow=true;pier.add(m)
  })
  const plume=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
   uniforms:{clock},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float clock;varying vec2 v;
   void main(){
    float flow=v.y*23.-clock*17.;
    float wave=.09*sin(flow+1.6*sin(v.x*18.85+clock*3.));
    vec3 tint=mix(vec3(.12,.39,1.),vec3(1.,.98,.83),exp(-v.y*8.));
    gl_FragColor=vec4(tint,(.47+wave+.13*cos(v.y*34.))*pow(1.-v.y,1.45));
   }`
  })
  const nozzle=new T.CylinderGeometry(.13,.5,1,14,1,true)
  for(let i=0;i<8;i++){
   const s=part('launch',yard,0,0,0);ships.push(s)
   const jet=new T.Mesh(nozzle,plume)
   jet.rotation.z=-Math.PI/2;jet.position.set(7.5,0,2.15);s.add(jet)
   const twin=jet.clone();twin.position.z=-2.15;s.add(twin)
  }
  loaded=true;request()
 }
 function play(value){
  playing=value;go.textContent=playing?'Pause':'Lecture';stamp=performance.now();request()
 }
 go.onclick=()=>{if(+track.value>=1000)track.value=0;play(!playing)}
 track.oninput=()=>play(false)
 function start(){
  if(!loading){loading=true;load().catch(()=>{loading=false;label.textContent='Passerelle indisponible';play(false)})}
  track.value=0;label.textContent='Chargement…';play(!matchMedia('(prefers-reduced-motion: reduce)').matches)
 }
 function update(t,active,ready,camera,station,metre){
  actor.visible=active
  spot.visible=false
  if(!loaded)return
  clock.value=t
  ships.forEach((s,i)=>{
   const direction=i%2?1:-1
   s.position.set(-2950+direction*(480-((t*32+i*133)%960)),-440+i*15,-5820-i*58)
   s.rotation.y=i%2?0:Math.PI
   s.children.forEach(j=>{j.scale.y=5+.75*Math.sin(t*7+i);j.position.x=5.7+j.scale.y*.5})
  })
  if(!active)return
  const now=performance.now()
  if(playing&&ready){
   track.value=Math.min(1000,+track.value+Math.min(now-stamp,120)/27)
   if(+track.value===1000)play(false)
  }
  stamp=now
  const u=Number(track.value)/1000
  const ease=(a,b)=>{const v=T.MathUtils.clamp((u-a)/(b-a),0,1);return v*v*(3-2*v)}
  const steps=Math.sin(t*4.2)*Math.abs(Math.cos(t*.28))
  worker.position.set(3.5*Math.sin(.28*t),.018*Math.abs(steps),0)
  worker.rotation.y=1.36*Math.cos(t*.28)
  boots.forEach((m,i)=>m.rotation.x=steps*(i?.27:-.27))
  const wide=ease(.63,1),hull=ease(.52,.92)
  point.copy(actor.position).add(worker.position);point.y+=.77
  point.x+=hull*4500;point.y+=ease(.45,.64)*1120;point.z-=hull*1170
  point.lerp(sky.set(0,0,0),wide)
  const d=6.2*Math.pow(5600,u)/Math.min(1,camera.aspect+.14*ease(0,.27)*(1-wide))
  const yaw=.23-1.18*ease(.08,.47)-.36*ease(.58,.8)
  eye.set(Math.sin(yaw),.103+.52*ease(.45,.69)+.23*wide,Math.cos(yaw)).normalize().multiplyScalar(d)
  eye.add(point)
  eye.multiplyScalar(metre).add(station)
  point.multiplyScalar(metre).add(station)
  camera.position.copy(eye);camera.lookAt(point)
  camera.near=Math.max(.006,d*metre*.001);camera.far=Math.max(48000,d*3)*metre
  camera.updateProjectionMatrix();targetDistance=d*metre
  actor.visible=d<15000
  spot.visible=d<50
  spot.position.set(-3,6,3);spot.target.position.x=worker.position.x
  spot.shadow.camera.far=metre*16;spot.shadow.camera.near=.001
  for(const k of ['left','bottom'])spot.shadow.camera[k]=-4*metre
  for(const k of ['right','top'])spot.shadow.camera[k]=4*metre
  spot.shadow.camera.updateProjectionMatrix()
  label.textContent=(d<1000?d.toFixed(1)+' m':(d/1000).toFixed(1)+' km').replace('.',',')
 }
 return {start,update,play,get focus(){return targetDistance},get moving(){return playing&&loaded}}
}
