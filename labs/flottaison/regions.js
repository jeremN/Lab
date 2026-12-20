import {visitors,iceberg} from './encounters.js'
// Fixed landmarks move past the camera as the settlement drifts.
// Local coordinates are relative to the starting city (radius 7).
export function scenery(T,scene,small){
 const {sin,cos,PI}=Math,tau=2*PI
 const steel=0x304350,patina=0x416267,rust=0xa55235,orange=0xe59046,ivory=0xd6d2b9
 const glass=0x143e4b,foam=0xa6e4db
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,0),cylinders=new Map()
 const tint=new T.Color(),local=new T.Object3D(),point=new T.Vector3(),up=new T.Vector3(0,1,0)
 const regions=new Map()
 let pos=[],rgb=[],group,turns,frame=new T.Matrix4(),seed,procedural=false
 function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 function place(x,y,z,scale,yaw,roll,fn){
  const before=frame
  frame=new T.Matrix4().makeRotationFromEuler(new T.Euler(0,yaw,roll,'YXZ')).scale(new T.Vector3(scale,scale,scale)).setPosition(x,y,z).premultiply(before)
  fn()
  frame=before
 }
 // Sector layout uses a separate RNG from the navigation simulation.
 function site(x,y,z,s,yaw,roll,fn){
  if(!procedural)return place(x,y,z,s,yaw,roll,fn)
  const angle=(rand()-.5)*.24,r=Math.hypot(x,z),d=(r+rand()*.91)/r
  place((x*cos(angle)-z*sin(angle))*d,y,(x*sin(angle)+z*cos(angle))*d,
    s*(.81+.29*rand()),yaw+(rand()-.5)*.66,roll+(rand()-.5)*.114,fn)
 }
 function vertex(x,y,z){
  point.set(x,y,z).applyMatrix4(frame)
  pos.push(point.x,point.y,point.z);rgb.push(tint.r,tint.g,tint.b)
 }
 function shape(geo,color){
  tint.setHex(color)
  const p=geo.attributes.position,index=geo.index
  local.updateMatrix()
  for(let i=0;i<(index?.count??p.count);i++){
   point.fromBufferAttribute(p,index?index.getX(i):i).applyMatrix4(local.matrix)
   vertex(point.x,point.y,point.z)
  }
 }
 function block(x,y,z,w,h,d,c,rot=0,geo=cube){
  local.position.set(x,y,z);local.rotation.set(0,rot,0);local.scale.set(w,h,d)
  shape(geo,c)
 }
 function post(x,y,z,r,h,c,taper=1,segments=small?7:10){
  const key=taper+'/'+segments
  if(!cylinders.has(key))cylinders.set(key,new T.CylinderGeometry(taper,1,1,segments))
  block(x,y,z,r,h,r,c,0,cylinders.get(key))
 }
 function beam(a,b,w,c){
  const start=new T.Vector3(...a),end=new T.Vector3(...b)
  local.position.lerpVectors(start,end,.5);local.scale.set(w,start.distanceTo(end),w)
  local.quaternion.setFromUnitVectors(up,end.sub(start).normalize())
  shape(cube,c)
 }
 function quad(a,b,c,d,color){
  tint.setHex(color)
  for(const p of [a,b,c,a,c,d])vertex(...p)
 }
 function flush(){
  if(!pos.length)return
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.computeVertexNormals()
  const mesh=new T.Mesh(geo,mat)
  group?.add(mesh);pos=[];rgb=[]
  return mesh
 }
 // Build a detached visitor mesh without disturbing a pending scenery batch.
 function assemble(fn){
  const before=group
  group=null;fn()
  const mesh=flush()
  group=before
  return mesh
 }
 // One static batch per region. A moving assembly gets its own pivot.
 function pivot(x,y,z,axis,speed,fn){
  const v=pos,c=rgb,before=frame
  pos=[];rgb=[];frame=new T.Matrix4()
  fn()
  const part=flush(),joint=new T.Group()
  joint.matrixAutoUpdate=false
  joint.matrix.copy(before).multiply(new T.Matrix4().makeTranslation(x,y,z))
  joint.add(part);group.add(joint)
  turns.push([part,axis,speed])
  frame=before;pos=v;rgb=c
  return part
 }
 function wreck(){
  const paint=procedural?[patina,0xa95736,0x985139,0x80362c,0x6a654c][Math.floor(rand()*5)]:rust
  const outline=[[-2,-.63],[1,-.7],[1.68,-.46],[2.25,0],[1.68,.46],[1,.7],[-2,.63]]
  for(let i=0;i<outline.length;i++){
   const [x,z]=outline[i],[a,b]=outline[(i+1)%outline.length]
   quad([x,-.83,z],[x,.38,z],[a,.38,b],[a,-.83,b],i%2?paint:0x833b26)
   beam([x,.4,z],[a,.4,b],.067,ivory)
  }
  block(-.45,.284,0,3.04,.12,1.26,patina)
  block(-1.5,.75,0,.8,.82,1.03,ivory)
  block(-1.44,1.24,0,.9,.16,1.19,glass)
  block(-1.44,1.36,0,.99,.1,1.24,0xc9804f)
  for(const s of [-1,1]){
   post(-1.77,1.59,.31*s,.115,.55,rust)
   post(-1.77,1.84,.31*s,.127,.1,steel)
  }
  post(-1.23,1.93,0,.028,1.15,steel)
  block(-1.23,2.25,0,.05,.06,.64,ivory)
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){
   const x=-.69+.87*i,z=(j-1)*.39
   if(procedural&&rand()<.22)continue
   const c=[0x4a7473,0xba5a35,0xd18c45][(j+i)%3]
   block(x,.55,z,.8,.399,.36,c)
   if(!small)for(let k=-2;k<=2;k++)block(x+k*.126,.55,z+.18,.021,.36,.025,steel)
  }
  for(const s of [-1,1]){
   beam([.79,.31,s*.35],[.66,1.65,0],.06,orange)
   beam([.66,1.65,0],[1.99,.53,s*.34],.024,steel)
   beam([.83,.38,s*.37],[1.93,1.01,0],.055,orange)
  }
  for(let i=0;i<9;i++)block(-1.84+.32*i,.08,.718,.11,.44,.066,steel)
 }
 function graveyard(){
  site(-6.43,.04,-6.62,1.22,-.33,-.19,wreck)
  site(4.74,-.37,-6.85,1.03,2.49,.34,wreck)
  site(-1.63,-.71,-10.51,.94,.18,.39,wreck)
  for(let i=0;i<8;i++){
   const s=i%2?1:-1
   block(s*(7.75+rand()*2),-.03,-2-rand()*5,1.18,.75,.66,i%3?rust:patina,rand()*3)
  }
 }
 function turbine(broken,rot){
  if(procedural){
   broken=rand()<.58
   rot=rand()<.24?0:rot*(.6+rand()*1.14)
  }
  post(0,.1,0,.365,1.58,patina,.86)
  post(0,.714,0,.425,.24,orange)
  post(0,.93,0,.56,.14,steel)
  post(0,2.11,0,.163,2.35,ivory,.52)
  for(let i=0;i<10;i++){
   const a=tau*i/10,b=tau*(i+1)/10
   post(.48*cos(a),1.08,.48*sin(a),.018,.23,orange)
   beam([.48*cos(a),1.2,.48*sin(a)],[.48*cos(b),1.2,.48*sin(b)],.026,orange)
  }
  block(0,3.25,-.11,.38,.35,.77,ivory)
  block(0,3.25,-.467,.39,.2,.08,rust)
  pivot(0,3.25,.31,'z',rot,()=>{
   block(0,0,0,.33,.31,.25,rust,0,stone)
   for(let j=0;j<3;j++){
    const r=broken&&j===0?.45:1.62
    place(0,0,0,1,0,tau*j/3,()=>{
     quad([-.061,.08,0],[.06,.08,0],[.1,.42,.045],[-.153,.42,0],ivory)
     quad([-.153,.42,0],[.1,.42,.045],[.051,r,0],[-.02,r,-.035],ivory)
     if(r>1)quad([-.02,r,-.035],[.051,r,0],[.05,r+.21,0],[.001,r+.21,-.035],orange)
    })
   }
  })
 }
 function windfarm(){
  site(-6.26,0,-5.56,.88,.57,-.09,()=>turbine(false,-.19))
  site(5.52,-.29,-6.35,1.08,-.18,.32,()=>turbine(true,-.052))
  site(-2,0,-9.61,.71,.83,.47,()=>turbine(true,0))
  site(1.7,-.4,-12,.82,.22,0,()=>turbine(false,.16))
  for(let i=0;i<5;i++){
   post(-9.74+i*.72,.12,-3,.127,1.58,patina)
   if(i!==3)block(-9.38+i*.72,.87,-3,.8,.08,.58,rust)
  }
 }
 function island(){
  const phase=procedural?tau*rand():0
  for(let j=0;j<15;j++){
   const a=2.4*j+phase,r=.53*Math.sqrt(j)
   const x=r*cos(a),z=r*sin(a)*.66,h=.5+(2-r)*.54
   block(x,-.12,z,1.01,h,.84,0x64534a,a,stone)
   block(x,h*.47,z,.95,h*.53,.71,j%2?0x718452:0x495f40,a,stone)
   if(j===1||j===3||j===9){
    post(x,h,z,.064,.83,wood,.62)
    for(let i=0;i<3;i++)post(x,h+.23+i*.35,z,.51-i*.1,.87,i%2?0x315747:0x264741,.035)
   }
  }
 }
 const wood=0x573a2b
 function archipelago(){
  site(-6.6,0,-6,1.1,.29,0,island)
  site(5.25,0,-6.94,1.15,-.25,0,island)
  site(1.1,0,-10.7,.82,.14,0,island)
  site(3.83,0,-6.17,1.03,-.43,-.1,()=>{
   block(0,.4,0,.83,2.2,.85,0xab8764)
   for(let i=0;i<3;i++)block((i-1)*.24,1.13,.436,.132,.49,.032,steel)
   block(0,1.51,0,1.05,.14,1.05,ivory)
   post(0,2.16,0,.76,1.27,0x3f7569,.025,4)
   beam([0,2.71,0],[0,3.03,0],.045,wood)
   beam([-.12,2.91,0],[.12,2.91,0],.042,wood)
  })
 }
 function floe(x,z,r,h){
  const ring=[]
  for(let i=0;i<9;i++){
   const a=tau*i/9,f=r*(.81+.23*rand())
   ring.push([x+f*cos(a),h*(.8+.42*rand()),z+.83*f*sin(a)])
  }
  for(let j=0;j<9;j++){
   const a=ring[j],b=ring[(j+1)%9],apex=[x+r*.17,h*1.14,z-r*.18]
   quad(a,b,[b[0],-.75,b[2]],[a[0],-.75,a[2]],j%3?0x5da2b6:0x3f7d96)
   tint.setHex(j%3?0xd4eaf3:0xaccfe3)
   vertex(...a);vertex(...b);vertex(...apex)
  }
 }
 function icepack(){
  for(const s of [-1,1]){
   floe(s*5.31,-7.41,2.68,.53)
   if(procedural)floe(s*(1.3+rand()*2),-9.83,.77+rand()*.84,.51+.6*rand())
   for(let i=0;i<7;i++){
    const x=s*(4.04+rand()*2.68),z=-6.66-rand()*2.1,h=1+rand()*2.43
    block(x,.29,z,.96,h,.76,0x86c8dd,rand(),stone)
    block(x,.31+h*.46,z,.85,h*.59,.7,0xeaf4f6,rand(),stone)
   }
   for(let i=0;i<9;i++)floe(s*(7.53+rand()*2.75),-1-rand()*9,.49+.47*rand(),.22+.24*rand())
  }
  for(let i=0;i<7;i++)floe(rand()*4-2,-7.7-rand()*3,.33+rand(),.19+rand()*.21)
 }
 function vortex(x,z,size,speed){
  pivot(x,0,z,'y',speed,()=>{
   for(let k=0;k<4;k++){
    const path=(j,v)=>{
     const f=j/36,r=(.17+f*1.91+v)*size,a=f*3.7+k*PI/2
     return [r*cos(a),.19+.078*sin(a*4)+.037*cos(a*8),r*sin(a)]
    }
    for(let j=0;j<36;j++)if(rand()>.16)quad(path(j,0),path(j,.14),path(j+1,.14),path(j+1,0),j%4?foam:0x488b97)
   }
   for(let i=0;i<29;i++){
    const a=rand()*tau,r=(.51+rand())*size
    block(r*cos(a),rand()*.42,r*sin(a),.081,.061,.14,foam,-a,stone)
   }
  })
 }
 function storm(){
  vortex(-6.4,-5.58,1.27,1.19)
  vortex(-1.65,-9.97,.78,.85)
  waterspout(procedural?4.7+rand()*1.85:5.4,-6.17)
 }
 function waterspout(x,z){
  vortex(x,z,1.03,-1.47)
  // Broken, translucent spiral bands form the waterspout. Thin foam
  // filaments stay visible where the shaded sides overlap.
  const spout=pivot(x,0,z,'y',1.68,()=>{
   for(let j=0;j<7;j++){
    const edge=(i,k)=>{
     const f=i/40,h=f*4.85
     const a=tau*j/7+f*10+k*.82
     const r=.134+Math.pow(f,3.8)*1.62+.087*sin(a+f*12)
     return [r*cos(a)+h*.14,h+.04*sin(a*2),r*sin(a)]
    }
    for(let i=0;i<40;i++){
     const c=j%3===0?0x527b86:j%2?0xa4c6c8:0x84a8ae
     quad(edge(i,0),edge(i,1),edge(i+1,1),edge(i+1,0),c)
     if(j%2&&i%8<5)quad(edge(i,.09),edge(i,.21),edge(i+1,.21),edge(i+1,.09),foam)
    }
   }
  })
  spout.material=new T.MeshLambertMaterial({vertexColors:true,transparent:true,opacity:.46,depthWrite:false,side:T.DoubleSide})
  spout.material.forceSinglePass=true
 }
 function tower(w,h){
  if(procedural)h*=.76+.51*rand()
  block(0,h*.5-.4,0,w,h+.8,w,0x345060)
  for(let i=0;i<4;i++){
   const a=PI*.5*i
   place(0,0,0,1,a,0,()=>{
    block(-w*.475,h*.5,w*.5,.073,h+.29,.11,0x93a5a6)
    for(let k=.22;k<h-.1;k+=.37){
     block(0,k,w*.501,w*.9,.225,.043,glass)
     block(0,k+.138,w*.521,w*.98,.045,.099,0x7d939a)
     if(rand()>.42){
      const offset=(rand()-.5)*w*.67
      if(!small)block(offset,k,w*.533,.112,.156,.036,0xcb9964)
     }
    }
    for(const s of [-1,1])block(w*.234*s,h*.5,w*.533,.036,h,.036,patina)
   })
  }
  block(0,h,0,w*1.09,.12,w*1.09,0x96a7a4)
  block(.1,h+.19,0,w*.51,.32,w*.61,patina)
  post(.1,h+.69,0,.026,.87,rust)
  post(.1,h+1.11,0,.048,.095,orange)
 }
 function skyline(){
  place(-6.71,0,-6.3,1,.28,.16,()=>tower(1.37,3.74))
  place(-4.95,0,-5.73,1,-.19,-.12,()=>tower(1.21,2.08))
  place(5.66,0,-5.77,1,-.25,.07,()=>tower(1.56,3.84))
  place(3.53,0,-7.81,1,.67,-.28,()=>tower(1.36,2.48))
  for(let i=0;i<7;i++)place(i*2.43-7,0,-10.2-rand(),1,.16,rand()*.27,()=>tower(1.37,.55+rand()*1.8))
  beam([-6.6,1.58,-6.3],[-4.7,1.58,-5.27],.3,0x6a807a)
  beam([5.6,1.44,-5.8],[3.6,1.44,-7.8],.31,0x7f9497)
 }
 const builders=[graveyard,windfarm,archipelago,icepack,storm,skyline]
 const convoy=visitors(T,scene,small,{block,beam,post,quad,place,assemble})
 function reset(value){
  // Avalanche small adjacent sector numbers before the first LCG sample.
  seed=Math.imul(value^(value>>>16),0x7feb352d)
  seed=Math.imul(seed^(seed>>>15),0x846ca68b)
  seed^=seed>>>16
  frame.identity();turns=[];group=new T.Group()
 }
 function obtain(key,id,value){
  if(!regions.has(key)){
   procedural=value!=null
   reset(procedural?value+id*622:2178+id*622)
   if(!procedural)seed=2178+id*622
   const bias=procedural?(rand()-.5)*.245:0
   const height=procedural?.87+rand()*.28:1
   builders[id]();flush()
   group.name='sector-'+key
   scene.add(group)
   regions.set(key,{group,turns,bias,height})
  }
  return regions.get(key)
 }
 // A voyage may revisit arbitrarily many seeds. Only keep the two sectors
 // involved in a transition, sharing the opaque material and primitives.
 function discard(key){
  const region=regions.get(key)
  scene.remove(region.group)
  region.group.traverse(node=>{
   node.geometry?.dispose()
   if(node.material&&node.material!==mat)node.material.dispose()
  })
  regions.delete(key)
 }
 let current,previous,last,step=0,offset=0,hurricane,berg
 function hazards(meta,scale,time,progress,id){
  const storm=Boolean(meta?.storm)
  if(storm&&id!==4){
   if(!hurricane){
    reset(5021)
    waterspout(0,0)
    group.name='hurricane'
    scene.add(group);hurricane={group,turns}
   }
   hurricane.group.visible=true
   hurricane.group.position.set((-6.15+.45*sin(time*.27))*scale,0,6.32*scale)
   hurricane.group.scale.setScalar(Math.sqrt(scale))
   for(const [part,axis,speed] of hurricane.turns)part.rotation[axis]=time*speed
  }else if(hurricane)hurricane.group.visible=false
  if(meta?.ice){
   if(!berg){
    berg=new T.Mesh(iceberg(T),mat);scene.add(berg)
    berg.name='glacier'
   }
   berg.visible=true
   const r=scale*8.97,a=(storm?-1.27:-.8)+(progress-.5)*.24
   berg.position.set(r*sin(a),.04+.067*sin(time*.83),r*cos(a))
   berg.rotation.set(.03*sin(time),time*.035,.044*cos(time*.77))
   berg.scale.setScalar(1.47*Math.sqrt(scale))
  }else if(berg)berg.visible=false
 }
 return function draw(regionIndex,progress,time,extent,meta){
  const dt=last===undefined?0:Math.min(.2,Math.max(0,time-last))
  last=time
  const key=regionIndex+':'+(meta?.seed??'default')
  if(key!==current){
   if(previous!==undefined&&previous!==key)discard(previous)
   previous=current;current=key;step=0
   obtain(current,regionIndex,meta?.seed)
  }
  const scale=Math.max(1,extent/7)
  const target=(progress-.5)*.37
  offset+=dt?(target-offset)*(1-Math.exp(-dt*2.2)):target-offset
  step=dt?Math.min(1,step+dt*.88):1
  const blend=step*step*(3-2*step)
  function show(key,shift){
   const {group,turns,bias,height}=regions.get(key)
   group.scale.set(scale,Math.sqrt(scale)*height,scale)
   group.rotation.y=offset+bias
   group.position.set(0,-shift*6*Math.sqrt(scale),-(.28+shift*6)*scale)
   for(const [part,axis,speed] of turns)part.rotation[axis]=time*speed
  }
  show(current,previous===undefined?0:1-blend)
  if(previous!==undefined){
   if(step===1){discard(previous);previous=undefined}
   else show(previous,blend)
  }
  hazards(meta,scale,time,progress,regionIndex)
  convoy(meta?.encounter,progress,time,extent,meta?.storm)
 }
}
