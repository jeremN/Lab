import {spawn,projectile} from './impacts.mjs'
import {forecast} from './monde.mjs?v=16'
const T=THREE,V=T.Vector3
export function bombardment(scene,camera){
 let hold=null
 const stone=new T.IcosahedronGeometry(1,3)
 const pos=stone.attributes.position
 for(let i=0;i<pos.count;i++){
   const p=new V().fromBufferAttribute(pos,i)
   p.multiplyScalar(.94+.068*Math.sin(p.x*7+p.y)*Math.cos(9*p.z)+.058*Math.sin(p.y*19))
   pos.setXYZ(i,p.x,p.y,p.z)
 }
 stone.computeVertexNormals()
 const round=new T.IcosahedronGeometry(1,5)
 const ghost=new T.Mesh(stone,new T.MeshStandardMaterial({emissive:0x49271a,roughness:.92,flatShading:true}))
 const mark=new T.Mesh(new T.RingGeometry(.8,1,48),new T.MeshBasicMaterial({color:0xffcb70,side:T.DoubleSide,depthTest:false,transparent:true}))
 mark.renderOrder=12
 const paths=Array.from({length:6},(_,i)=>{
   const line=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color:i?0x70edff:0xffca65,transparent:true,opacity:i ? .76:1,depthTest:false}))
   line.frustumCulled=false;line.renderOrder=11;scene.add(line);return line
 })
 scene.add(ghost,mark)
 function cancel(){hold=null;ghost.visible=mark.visible=false;for(const line of paths)line.visible=false}
 cancel()
 function start(e,target,type){
   hold={target,type,time:performance.now(),last:-1000}
   move(e)
 }
 function move(e){if(hold){hold.x=e.clientX;hold.y=e.clientY}}
 function path(i,data){
   const line=paths[i]
   line.geometry.dispose()
   line.geometry.setAttribute('position',new T.Float32BufferAttribute(data,3))
   line.visible=true
 }
 function update(list,speed,oblique){
   const {target:a,type,x,y,time}=hold,now=performance.now(),seconds=(now-time)/1000
   const ray=new T.Raycaster()
   ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
   const normal=camera.getWorldDirection(new V()).negate()
   const p=ray.ray.intersectPlane(new T.Plane().setFromNormalAndCoplanarPoint(normal,new V().copy(a)),new V())
   if(!p)return null
   const world=type==='create'
   const n=p.clone().sub(a).multiplyScalar(1/a.r).clampLength(0,.96)
   n.addScaledVector(normal,Math.sqrt(Math.max(0,1-n.lengthSq()))).normalize()
   const tangent=new V(1,0,0).applyQuaternion(camera.quaternion)
   tangent.addScaledVector(n,-tangent.dot(n)).normalize()
   const b=world?spawn(a,p,seconds):projectile(a,n,type==='lunar',seconds,speed,oblique?tangent:null)
   const valid=b&&list.every(o=>new V().copy(b).distanceTo(o)>b.r+o.r)
   ghost.visible=!!b;mark.visible=!world
   if(b){
     ghost.geometry=type==='drop'?stone:round
     ghost.material.color.setHex(!valid?0xf14129:world?0x75dab9:type==='drop'?0xdd9562:0xe1ddd3)
     ghost.scale.setScalar(b.r);ghost.position.copy(b);ghost.rotation.y=seconds*.55
   }
   if(!world){
     mark.position.copy(a).addScaledVector(n,a.r*1.015)
     mark.quaternion.copy(camera.quaternion);mark.scale.setScalar(.095*a.r)
   }
   if(now-hold.last>85||!valid){
     hold.last=now
     for(const line of paths)line.visible=false
     if(valid){
       if(world){
         const tracks=forecast([...list,b],480)
         path(0,tracks.pop())
         let j=1
         list.forEach((o,i)=>{if(j<paths.length&&['home','world'].includes(o.kind))path(j++,tracks[i])})
       }else{
         const u=new V().copy(b).sub(a)
         const side=oblique?tangent.multiplyScalar(-u.length()*.338):new V()
         const end=new V().copy(a).addScaledVector(n,a.r).sub(side.multiplyScalar(1-a.r/u.length()))
         path(0,[b.x,b.y,b.z,end.x,end.y,end.z])
         mark.position.copy(end)
       }
     }
   }
   return valid?b:null
 }
 return {start,move,cancel,update,stone,get active(){return !!hold}}
}
