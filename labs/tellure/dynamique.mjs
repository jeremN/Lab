// Distances and times are in game units. All splits are barycentric.
export function divide(list,b,f,d,n,dv,kind){
 const other={kind,m:b.m*f,r:b.r*Math.cbrt(f)}
 b.m-=other.m
 if(b.kind!=='home')b.r*=Math.cbrt(1-f)
 for(const k of ['x','y','z']){
   b[k]-=f*d*n[k];other[k]=b[k]+d*n[k]
   b['v'+k]-=f*dv[k];other['v'+k]=b['v'+k]+dv[k]
 }
 list.push(other)
 return other
}
export function binaryWorld(list){
 if(list.length>=16)return false
 const a=list[1],d=2.15,v=Math.sqrt(a.m/d)
 return divide(list,a,.34,d,{x:0,y:0,z:1},{x:-v,y:0,z:0},'world')
}
export function rocheLimit(parent,child){
 // Between rigid and fluid limits, with weaker rubble moons.
 return (child.kind==='moon'?2.08:1.55)*child.r*Math.cbrt(parent.m/child.m)
}
export function tides(list){
 if(list.length>=16)return
 const p=list[1]
 for(let i=2;i<list.length;i++){
   const b=list[i]
   if(b.fall||!['world','moon'].includes(b.kind)||b.m>p.m*.23)continue
   const x=b.x-p.x,y=b.y-p.y,z=b.z-p.z,d=Math.hypot(x,y,z)
   if(d<=p.r+b.r||d>=rocheLimit(p,b))continue
   const n={x:x/d,y:y/d,z:z/d}
   const speed=.15*Math.sqrt(p.m/d)
   divide(list,b,.45,b.r*1.72,n,{x:speed*n.x,y:speed*n.y,z:speed*n.z},'ejecta')
   b.kind='ejecta'
   return b
 }
}
// Annual insolation comes from the actual star direction relative to the tilted axis.
export function season(g,list){
 const [star,h]=list,dx=star.x-h.x,dy=star.y-h.y,dz=star.z-h.z
 const tilt=(g.tilt??23)*Math.PI/180
 const [x,y,z]=g.axis||[Math.sin(tilt),Math.cos(tilt),0]
 g.declination=(x*dx+y*dy+z*dz)/Math.max(.01,Math.hypot(dx,dy,dz))
}
export function tideAxis(list,day){
 const p=list[1]
 let best=0,axis
 for(const b of list){
   if(b===p||!['world','moon'].includes(b.kind))continue
   const x=b.x-p.x,y=b.y-p.y,z=b.z-p.z,d=Math.hypot(x,y,z)
   const force=b.m/(d*d*d)
   if(force<=best)continue
   best=force
   axis={x:(x*Math.cos(day)-z*Math.sin(day))/d,y:y/d,z:(x*Math.sin(day)+z*Math.cos(day))/d,amp:Math.min(.016,force*18)}
 }
 return axis
}

// A compact chunk starts above the excavated surface with a tangential kick.
// The gesture sets its speed relative to circular velocity at the release radius.
export function excavate(list,n,t,speed,radius){
 if(list.length>=16)return
 const h=list[1],d=1.28,v=Math.sqrt(h.m/d)
 const dv={}
 for(const k of ['x','y','z'])dv[k]=v*(.14*n[k]+speed*t[k])
 return divide(list,h,.002*(radius/.15)**2,d,n,dv,'rock')
}
