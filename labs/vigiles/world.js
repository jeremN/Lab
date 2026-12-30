import {colors} from './arena.mjs'
const T=THREE, V=T.Vector3, clamp=T.MathUtils.clamp
export function world(canvas,state){
 const r=new T.WebGLRenderer({canvas,antialias:true}),s=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.4,780)
 const budget=canvasBudget(60),dummy=new T.Object3D(),pivot=new V(),aim=new V()
 const sun=new T.DirectionalLight(0xffedcd,2.4),sky=new T.HemisphereLight(0xd7f2ff,0x69728d,1.3)
 sun.position.set(-45,40,-24);s.add(sun,sky)
 let tracking=false,day=false,range=1,tx=0,tz=0,spin=-.17
 const fract=x=>x-Math.floor(x),rnd=(x,z)=>fract(Math.sin(x*77.1+z*13.7)*43758.54)
 function noise(x,z){
  const i=Math.floor(x),j=Math.floor(z),u=fract(x),v=fract(z)
  return (rnd(i,j)*(1-u)+rnd(i+1,j)*u)*(1-v)+(rnd(i,j+1)*(1-u)+rnd(i+1,j+1)*u)*v
 }
 const relief=(x,z)=>noise(x/13,z/13)*.54+noise(x/5,z/5)*.28+noise(x/2,z/2)*.13+.05*noise(x,z)
 function ground(x,z){
  const f=relief(x,z)
  const d=Math.hypot(x,z)+16*(f-.5)+3*Math.sin(x*.12)*Math.sin(z*.09)
  return 1+Math.pow(Math.max(0,f-.4),2)*36-12*clamp((d-74)/14,0,1)
 }
 const land=new T.PlaneGeometry(220,220,196,196).rotateX(-Math.PI/2),p=land.attributes.position
 const c=new T.BufferAttribute(new Float32Array(p.count*3),3);land.setAttribute('color',c)
 const terrain=new T.Mesh(land,new T.MeshStandardMaterial({vertexColors:true,flatShading:true}))
 s.add(terrain)
 const water=new T.Mesh(new T.PlaneGeometry(900,900).rotateX(-Math.PI/2),new T.MeshStandardMaterial({transparent:true,opacity:.85,roughness:.48}));s.add(water)
 const rock=new T.DodecahedronGeometry(1),box=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(.8,1,1,8)
 function batch(g,n,glow=false){
  const m=new T.InstancedMesh(g,glow?new T.MeshBasicMaterial():new T.MeshStandardMaterial({flatShading:true}),n)
  m.frustumCulled=false;m.count=0;s.add(m);return m
 }
 function add(m,x,y,z,w,h,d,col,a=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,0);dummy.updateMatrix()
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,new T.Color(col))
 }
 function flush(m){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 const forest=batch(rock,3500),posts=batch(cylinder,1800),beams=batch(box,2100),lights=batch(box,1300,true)
 function environment(green){
  day=green;forest.count=posts.count=0
  s.background=new T.Color(day?0xa9dce6:0x081624)
  s.fog=new T.FogExp2(day?0xb7e6ec:0x0b2132,.0023)
  water.material.opacity=day?.88:.96;water.material.color.setHex(day?0x42c4c0:0x103246)
  const hue=new T.Color()
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),z=p.getZ(i),h=ground(x,z);p.setY(i,h)
   hue.setHex(day?(h<.8?0xffdda2:h>5?0xa8a19a:0x7ca742):(h>4?0x81a0af:h<.7?0x365568:0x234257))
   hue.multiplyScalar(.47+.57*relief(x,z)+.24*rnd(i,7));c.setXYZ(i,hue.r,hue.g,hue.b)
  }
  p.needsUpdate=c.needsUpdate=true;land.computeVertexNormals()
  for(let j=0;j<3200;j++){
   const x=175*(rnd(j,2)-.5),z=175*(rnd(j,3)-.5),h=ground(x,z)
   if(h<2.8||state.nodes.some(n=>Math.hypot(n.x-x,n.z-z)<10))continue
   const k=.74+1.25*rnd(j,9)
   if(day&&h<5){
    add(posts,x,h+k*.55,z,.26,k*2,.26,0x5a412f)
    add(forest,x,h+1.6*k,z,k,k*1.38,k,j%2?0x216437:0x43812e,j)
   }else add(forest,x,h,z,k,k*1.45,k,day?0xada296:j%2?0x507080:0x7797a7,j)
  }
  for(const n of state.nodes){
   const h=ground(n.x,n.z)
   for(let j=0;j<3;j++)add(posts,n.x,h+.85*j,n.z,4-j*1.23,1.45,4-j*1.23,0x374354)
   add(posts,n.x,h+3.3,n.z,.41,5,.41,0xb7c9c7)
  }
  flush(forest);flush(posts)
 }
 environment(false)
 const rings=state.nodes.map(n=>{
  const m=new T.Mesh(new T.TorusGeometry(6,.18,4,50),new T.MeshBasicMaterial())
  m.rotation.x=1.57;m.position.set(n.x,ground(n.x,n.z)+1,n.z);s.add(m);return m
 })
 const shots=[],point=new V()
 function resize(){
  const w=innerWidth,h=innerHeight
  cam.aspect=w/h;cam.fov=2*Math.atan(.385/Math.min(1,cam.aspect))*180/Math.PI;cam.updateProjectionMatrix()
  r.setPixelRatio(budget.ratio(w,h));r.setSize(w,h,false)
 }
 resize();addEventListener('resize',resize)
 const film=document.getElementById('director')
 let watch=-1,lastCut=-Infinity
 film.onchange=()=>{lastCut=-Infinity;watch=-1;if(film.checked)tracking=false}
 const pointers=new Map()
 const gap=()=>{const [a,b]=[...pointers.values()];return b?Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY):0}
 const zoom=k=>range=clamp(range*k,.098,1.3)
 canvas.onwheel=e=>{e.preventDefault();zoom(Math.exp(.001*e.deltaY))}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
 canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onpointermove=e=>{
  const old=pointers.get(e.pointerId);if(!old)return
  film.checked=false
  const d=gap();pointers.set(e.pointerId,e)
  if(d){zoom(d/Math.max(1,gap()));return}
  const dx=e.clientX-old.clientX,dz=e.clientY-old.clientY,k=range*190/Math.min(innerWidth,innerHeight)
  if(e.buttons===2||e.shiftKey){spin+=dx*.009;return}
  tx=clamp(tx-k*(dx*Math.cos(spin)+dz*Math.sin(spin)),-80,80)
  tz=clamp(tz-k*(dz*Math.cos(spin)-dx*Math.sin(spin)),-80,80)
  tracking=false
 }
 canvas.oncontextmenu=e=>e.preventDefault()
 const models={}
 fetch(new URL('./arsenal.json',import.meta.url)).then(r=>r.json()).then(data=>{
  for(const [key,a] of Object.entries(data)){
   const geo=new T.BufferGeometry(),pts=[],rgb=[]
   for(let i=0;i<a.length;i+=10){
    pts.push(...a.slice(i+1,i+10))
    const col=[.12,1,.4,1.8][a[i]]
    for(let j=0;j<9;j++)rgb.push(col)
   }
   geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
   geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals()
   const m=models[key]=batch(geo,250);m.material.vertexColors=true;m.material.side=T.DoubleSide
  }
 }).catch(()=>{})
 const bursts=batch(rock,180,true)

 function draw(g,dt,follow,tags){
  for(const m of Object.values(models))m.count=0
  bursts.count=0
  budget.sample(dt,resize)
  const q=g.units.find(u=>u.id===follow)
  if(film.checked){
   if(g.tick<lastCut||g.tick-lastCut>=65){
    lastCut=g.tick
    let best=-1
    for(const n of g.nodes){
     const close=g.units.filter(u=>u.hp&&Math.hypot(u.x-n.x,u.z-n.z)<26)
     const score=10*new Set(close.map(u=>u.team)).size+close.length+(n.pressure?5:0)+(watch===n.id?2:0)
     if(score>best){best=score;watch=n.id}
    }
   }
   const n=g.nodes[watch]
   if(n){tx=n.x;tz=n.z}
   spin+=dt*.095;range+=(.31-range)*(1-Math.exp(-dt*1.3))
  }else if(q&&tracking){tx=q.x;tz=q.z}
  const angle=.29+1.01*Math.min(1,range),dist=221*range
  aim.set(tx,ground(tx,tz)+2,tz);pivot.lerp(aim,Math.min(1,dt*9))
  cam.position.set(Math.sin(spin)*Math.cos(angle),Math.sin(angle),Math.cos(spin)*Math.cos(angle)).multiplyScalar(dist).add(pivot)
  cam.lookAt(pivot);cam.updateMatrixWorld()
  s.fog.density=.002+.008*Math.max(0,.84-range)
  lights.count=beams.count=0
  g.nodes.forEach((n,i)=>{
   const col=colors[n.owner]||'#e3edf2',h=ground(n.x,n.z)
   rings[i].material.color.set(col);point.set(n.x,h+6,n.z)
   add(lights,n.x,h+5.4,n.z,1.4,1.1,1.4,col)
   if(n.structure){
    const high=n.structure==='fort'?7:n.structure==='factory'?4:2.6
    add(beams,n.x+3,h+high/2,n.z,3,high,3,col)
    add(lights,n.x+3,h+high,n.z,3,.32,3,n.job?'#ffffff':col)
   }
   for(const m of g.nodes)if(m.id>i&&n.supplied&&m.supplied&&n.owner===m.owner&&Math.hypot(n.x-m.x,n.z-m.z)<51)
    for(let j=1;j<12;j++){
     const x=n.x+(m.x-n.x)*j/12,z=n.z+(m.z-n.z)*j/12
     add(lights,x,ground(x,z)+.35,z,.51,.22,.51,col)
    }
   const el=tags[i];el.textContent=n.unknown?'?':n.job?Math.ceil(n.job.left/10)+'s':String(i+1);point.project(cam);el.style.outline=q?.target===i?"2px solid white":"none"
   el.hidden=Math.abs(point.z)>1||Math.abs(point.x)>1||Math.abs(point.y)>1
   el.style.left=(50+point.x*50)+'%';el.style.top=(50-point.y*50)+'%';el.style.color=col
   el.style.boxShadow='0 0 '+(n.pressure?16:4)+'px '+col
  })
  for(const u of g.units)if(u.hp){
   const a=u.heading,dx=Math.sin(a),dz=Math.cos(a),col=colors[u.team]
   for(let j=0;j<Math.ceil(u.hp/17);j++){
    const side=j===0?0:Math.ceil(j/2)*(j%2?-1.61:1.61)
    const x=u.x+side*dz-(Math.ceil(j/2)*1.62*dx),z=u.z-side*dx-(Math.ceil(j/2)*1.62*dz),y=ground(x,z)+(u.kind==='air'?7.3:1.22)
    if(range>.58){
     add(beams,x,y,z,u.kind==='air'?2.4:1.55,.76,2.7,col,a)
     add(lights,x+dx,y+.4,z+dz,.66,.16,.52,0xffddb4,a)
     continue
    }
    if(models[u.kind]){
     add(models[u.kind],x,y,z,1,1,1,col,a)
     add(lights,x-dx*1.72,y,z-dz*1.72,.44,.17,.62,0xffddb4,a)
     continue
    }
    add(beams,x,y,z,1.12,.51,2.45,0x273342,a)
    for(const side of [-1,1]){
     const ex=x+.67*dz*side,ez=z-.67*dx*side
     add(beams,ex,y,ez,.38,.42,2.1,col,a)
     add(lights,ex-1.22*dx,y,ez-1.22*dz,.21,.19,.54,0xffdb94,a)
     add(beams,ex-.31*dx,y+.27,ez-.31*dz,.26,.13,.57,0x2a3444,a)
    }
    add(beams,x,y+.31,z,.93,.32,1.8,col,a)
    add(beams,x+dx*1.2,y+.41,z+dz*1.2,.23,.22,1.74,0x9cadbd,a)
    add(lights,x,y+.51,z,.62,.08,.8,col,a)
    add(beams,x+.3*dx,y+.57,z+.3*dz,.7,.25,.72,0x162336,a)
    add(lights,x+.68*dx,y+.58,z+.68*dz,.58,.11,.08,0xc0faff,a)
   }
  }
  for(let j=shots.length-1;j>=0;j--){
   const f=shots[j];if((f.life-=dt)<0){shots.splice(j,1);continue}
   const {x,z,b,d}=f
   const radius=(.18-f.life)*15
   add(bursts,b,ground(b,d)+1.4,d,radius,radius,radius,0xffac54)
   add(lights,(x+b)/2,ground(x,z)+1.9,(z+d)/2,.12,.12,Math.hypot(b-x,d-z),0xffcf77,Math.atan2(b-x,d-z))
  }
  for(const m of Object.values(models))flush(m);flush(bursts);flush(beams);flush(lights);r.render(s,cam)
 }
 return {draw,zoom,environment,focus:()=>{film.checked=false;tracking=true;range=.23},reset(){film.checked=false;tracking=false;tx=tz=0;range=1;spin=-.17},hit(a,b){shots.push({x:a.x,z:a.z,b:b.x,d:b.z,life:.17})}}
}
