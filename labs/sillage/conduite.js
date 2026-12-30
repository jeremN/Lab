// Pick a point on an actual component, even on twin or hollow engine blocks.
const centres=new WeakMap()
function centre(geo){
 if(!centres.has(geo)){
  geo.computeBoundingBox()
  const mid=geo.boundingBox.getCenter(new THREE.Vector3()),p=mid.clone(),out=p.clone()
  const a=geo.attributes.position
  let best=Infinity
  for(let i=0;i<a.count;i++){
   const d=p.fromBufferAttribute(a,i).distanceToSquared(mid)
   if(d<best){best=d;out.copy(p)}
  }
  centres.set(geo,out)
 }
 return centres.get(geo).clone()
}
export function solution(source,target,key,speed){
 let point=target.position.clone(),best=-1
 if(key)for(const m of target.children){
  if(!m.visible||m.name!==key)continue
  if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere()
  const radius=m.geometry.boundingSphere.radius
  if(radius>best){point=m.localToWorld(centre(m.geometry));best=radius}
 }
 const delta=point.clone().sub(source.position)
 const v=target.userData.velocity.clone().sub(source.userData.velocity)
 // Positive root of |delta + v*t| = speed*t
 const a=speed*speed-v.lengthSq(),b=delta.dot(v)
 const t=a>0?(b+Math.sqrt(b*b+a*delta.lengthSq()))/a:delta.length()/speed
 return {point,direction:delta.addScaledVector(v,t).normalize(),found:best>=0}
}
