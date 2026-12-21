import {railLink} from './secours.js'
import {span,pier} from './drift.js'
import {hullEdge} from './models.js'
import {weldMasks} from './archipelago.js'
import {level} from './sea.js'

// The deck edges are sampled in their local frame. Both ends of every
// strip follow the actual orientation of their respective floats.
export function districtKit(T,scene,small){
 const group=new T.Group()
 scene.add(group)
 const box=new T.BoxGeometry(1,1,1)
 const parts=new T.InstancedMesh(box,new T.MeshStandardMaterial({roughness:.71}),small?1200:2600)
 const lights=new T.InstancedMesh(box,new T.MeshBasicMaterial(),360)
 const geo=new T.BufferGeometry(),verts=new T.BufferAttribute(new Float32Array(486*8*18),3)
 geo.setAttribute('position',verts)
 const apron=new T.Mesh(geo,new T.MeshStandardMaterial({color:0xb97941,roughness:.84,side:T.DoubleSide,flatShading:true}))
 for(const m of [parts,lights,apron]){m.frustumCulled=false;group.add(m)}
 const dummy=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),dir=new T.Vector3()
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),d=new T.Vector3(),v=new T.Vector3(),w=new T.Vector3()
 let paths=[],towers=[],n=0
 function refresh(g,objects){
  paths=[];towers=[]
  const masks=weldMasks(g)
  for(const p of g.docks)if(g.urban.blocks[p.id].stage>=3&&!p.away&&p.flood!==4)towers.push(objects.get(p.id).deck)
  for(const e of g.links){
   if(e.broken)continue
   const left=pier(g,e.a),right=pier(g,e.b)
   if(left.away||right.away)continue
   const dist=span(left,right),x=(right.x-left.x)/dist,z=(right.z-left.z)/dist
   const mature=Math.min(g.urban.blocks[e.a].stage,g.urban.blocks[e.b].stage)
   const wide=!e.welded&&dist<1.24&&mature>=1
   const rail=railLink(g,left,right)
   if(!wide&&!rail)continue
   function edge(p,sign,k){
    const l=sign*(x-z*k),m=sign*(z+x*k),r=Math.hypot(l,m)
    const length=hullEdge(p.shape||0,l/r,m/r,masks.get(p.id))-.05
    return new T.Vector3(l*length/r,.012,m*length/r)
   }
   const strip=[]
   if(wide)for(let i=-4;i<=4;i++)strip.push([edge(left,1,i*.15),edge(right,-1,-i*.15)])
   paths.push({one:objects.get(e.a).deck,two:objects.get(e.b).deck,strip,rail,x,z,id:e.a})
  }
 }
 function tri(a,b,c){
  for(const p of [a,b,c])verts.setXYZ(n++,p.x,p.y,p.z)
 }
 function block(p,x,y,z,hex,glow=false){
  const m=glow?lights:parts
  if(m.count>=m.instanceMatrix.count)return
  dummy.position.copy(p);dummy.scale.set(x,y,z);dummy.updateMatrix()
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.setHex(hex))
 }
 function line(p,q,width,hex){
  dir.subVectors(q,p)
  const len=dir.length()
  dummy.quaternion.setFromUnitVectors(up,dir.normalize())
  block(v.lerpVectors(p,q,.5),width,len,width,hex)
  dummy.quaternion.identity()
 }
 function update(g,objects,t,u,still,mode){
  group.visible=mode!=='section'&&mode!=='dive'
  if(!group.visible)return
  n=parts.count=lights.count=0
  for(const {one,two,strip,rail,x,z,id} of paths){
   for(let i=0;i<strip.length;i++){
    a.copy(strip[i][0]).applyMatrix4(one.matrixWorld)
    b.copy(strip[i][1]).applyMatrix4(two.matrixWorld)
    if(i){tri(c,d,a);tri(d,b,a)}
    if(i===0||i===strip.length-1)line(a,b,.085,0x563c31)
    c.copy(a);d.copy(b)
   }
   if(!rail)continue
   a.set(x*1.6-z*.94,0,z*1.6+x*.94).applyMatrix4(one.matrixWorld)
   b.set(-x*1.6-z*.94,0,-z*1.6+x*.94).applyMatrix4(two.matrixWorld)
   c.copy(a);d.copy(b);c.y+=1.46;d.y+=1.46
   line(a,c,.095,0x345054);line(b,d,.095,0x345054);line(c,d,.109,0x283941)
   block(c,.16,.12,.16,0xffdb83,true)
   w.lerpVectors(c,d,.5+.48*Math.sin(t*.78+id));w.y+=.16
   block(w,.35,.26,.35,0xd35827);w.y+=.12;block(w,.34,.06,.34,0xffc971,true)
  }
  for(const deck of towers){
   a.set(-1.3,0,.93).applyMatrix4(deck.matrixWorld)
   b.set(-1.3,1.91,.93).applyMatrix4(deck.matrixWorld)
   line(a,b,.078,0x274448)
   w.lerpVectors(a,b,.5+.42*Math.sin(t+deck.userData.id))
   block(w,.34,.39,.33,0x406161);w.y+=.07;block(w,.36,.1,.35,0xffba57,true)
  }
  for(const p of g.docks){
   if(p.away||p.flood===4||(!p.wash&&!p.scars))continue
   const deck=objects.get(p.id)?.deck
   if(!deck)continue
   dummy.quaternion.setFromRotationMatrix(deck.matrixWorld)
   for(let i=0;i<Math.min(p.scars||0,5);i++){
    a.set(.43*i-.93,.036,-1.34).applyMatrix4(deck.matrixWorld)
    block(a,.32,.045,.29,i%2?0x503b35:0x9e6340)
   }
   for(let i=0;i<Math.min(p.wash||0,8);i++){
    a.set(1.13*Math.sin(2.4*i),.055+.013*Math.sin(3*t+i),1.13*Math.cos(2.4*i)).applyMatrix4(deck.matrixWorld)
    block(a,.62,.045,.57,i%2?0x428da1:0x5099ad)
   }
   dummy.quaternion.identity()
  }
  for(let i=0;i<Math.min(30,g.storm.scrap);i++){
   const x=Math.sin(9*i+t*.037)*(6+i*.48),z=Math.cos(9*i+t*.037)*(6+i*.48)
   a.set(x,level(x,z,t,u.swell.value,u.surge.value,u.wind.value,u.front.value)+.06,z)
   dummy.rotation.y=i+t*.085;block(a,.76,.16,.33,i%2?0xa35e2a:0x485d66)
  }
  dummy.quaternion.identity()
  verts.needsUpdate=true;geo.setDrawRange(0,n)
  for(const m of [parts,lights]){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 return {refresh,update}
}
