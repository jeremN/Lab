// Use the same ground coordinates for the obstruction test and the drawn rays.
export function street(i,r=15){
 const a=i*Math.PI/3
 return {x:r*Math.sin(a),z:-r*Math.cos(a)}
}
export function trace(s,live){
 const sites=s.wards.flatMap(w=>w.sites)
 const obstacles=sites.filter(b=>['mill','chapel','wall','home'].includes(b.id))
 const paths=[],streets=s.wards.map(()=>({light:0,limit:18}))
 const origin={x:0,z:0}
 function cast(a,b){
  const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
  let distance=len,block
  for(const q of obstacles){
   const x=q.x-a.x,z=q.z-a.z,t=(dx*x+dz*z)/len
   if(t>0&&t<distance&&Math.abs(dx*z-dz*x)<len*.85){distance=t;block=q.id}
  }
  return {a,b:block?{x:a.x+dx*distance/len,z:a.z+dz*distance/len}:b,distance,block}
 }
 s.wards.forEach((w,i)=>{
  const ray=cast(origin,street(i,18))
  if(ray.block){
   streets[i].limit=Math.floor(ray.distance)
   streets[i].shade=ray.block
  }
  if(!live[i]||w.direction===0)return
  const dir=w.direction===-1?-1:1,j=(i+dir+6)%6,k=(j+dir+6)%6
  const mirror=s.wards[j].sites.find(q=>q.id==='mirror')
  for(const q of w.sites.filter(q=>q.id==='spot')){
   const beam=cast(q,mirror||street(j))
   paths.push({...beam,from:i,to:j})
   if(beam.block)continue
   streets[j].light+=6
   if(mirror){
    const bounce=cast(mirror,street(k))
    paths.push({...bounce,from:j,to:k,reflected:true})
    if(!bounce.block)streets[k].light+=4
   }
  }
 })
 return {streets,paths}
}
