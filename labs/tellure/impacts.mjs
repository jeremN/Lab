// G = 1. Sizes use the radius of the target as the local length unit.
export function projectile(target,n,moon,seconds,speed,tangent=null){
 const f=Math.min(1,Math.max(0,seconds/3))
 const radius=target.r*(moon ? .085+.695*f:.008+.182*f*f)
 const ratio=radius/target.r
 const m=ratio**3*target.m*(moon ? .68:.58)
 const contact=target.r+radius
 const distance=contact+target.r*.63
 const v=speed*Math.sqrt(2*(target.m+m)/distance)
 const b={kind:moon?'moon':'rock',fall:true,m,r:radius}
 for(const k of ['x','y','z']){
   b[k]=target[k]+distance*n[k]
   b['v'+k]=target['v'+k]+v*(tangent ? -.947*n[k]+.32*tangent[k] : -n[k])
 }
 return b
}
// Centre-of-mass kinetic energy compared with the binding of a uniform sphere.
// Coupling and dust are deliberately approximate, not a calibrated damage scale.
export function outcome(a,b,wet=false){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
 const u=b.vx-a.vx,v=b.vy-a.vy,w=b.vz-a.vz
 const m=a.m+b.m,s2=u*u+v*v+w*w
 const energy=.5*a.m*b.m*s2/m
 const cosine=Math.min(1,Math.abs(x*u+y*v+z*w)/Math.max(1e-12,Math.sqrt((x*x+y*y+z*z)*s2)))
 const binding=.6*m*m/Math.cbrt(a.r**3+b.r**3)
 const severity=energy*(.12+.88*cosine*cosine)/binding
 const dust=Math.min(4,Math.pow(severity/.00015,.62)*(wet ? .32:1))
 const heat=Math.min(2,severity*22)
 const mu=a.m*b.m/m
 const angular=[mu*(y*w-z*v),mu*(z*u-x*w),mu*(x*v-y*u)]
 return {energy,severity,dust,heat,angular,broken:severity>=1}
}
export function aftermath(g,result,wet){
 const dust=result.dust*(wet ? .32:1)*(g.pressure??1)
 g.dust=Math.min(5,(g.dust||0)+dust)
 g.fire=Math.min(3,(g.fire||0)+result.heat)
}
export function cool(g,dt){
 g.dust=(g.dust||0)*Math.exp(-dt/38)
 g.fire=(g.fire||0)*Math.exp(-dt/15)
 g.winter=38*(1-Math.exp(-g.dust))
}
export function spawn(star,p,seconds){
 const r=.21+2.35*Math.min(1,Math.max(0,seconds/3))
 const x=p.x-star.x,y=p.y-star.y,z=p.z-star.z
 const m=r**3,d=Math.hypot(x,y,z),l=Math.hypot(x,z)
 if(d<=star.r+r||l<.01)return null
 const v=Math.sqrt((star.m+m)/d)
 return {kind:'world',r,m,x:p.x,y:p.y,z:p.z,vx:star.vx-v*z/l,vy:star.vy,vz:star.vz+v*x/l}
}
// Debris jets in a cone. Recoil keeps both the centroid and momentum fixed.
export function ejecta(list,a,n,result){
 const count=Math.min(16-list.length,result.broken?9:6)
 if(count<1)return
 const fraction=result.broken ? .88:Math.min(.08,.35*result.energy*a.r/(a.m*a.m),.14*result.severity**.78)
 const mass=a.m*fraction/count
 const dir=Math.abs(n.y)<.9?{x:-n.z,y:0,z:n.x}:{x:n.y,y:-n.x,z:0}
 const len=Math.hypot(dir.x,dir.y,dir.z)
 for(const k of ['x','y','z'])dir[k]/=len
 const ortho={x:n.y*dir.z-n.z*dir.y,y:n.z*dir.x-n.x*dir.z,z:n.x*dir.y-n.y*dir.x}
 const v=Math.sqrt(2*a.m/a.r)
 const debris=[]
 for(let i=0;i<count;i++){
   const angle=i*2.39996,z=result.broken?1-2*(i+.5)/count:.94-.08*i
   const c=Math.sqrt(1-z*z),speed=result.broken?1.12:.22+1.04*i/Math.max(1,count-1)
   const b={m:mass,r:a.r*Math.cbrt(fraction/count),kind:'ejecta',fallback:true}
   for(const k of ['x','y','z']){
     const lateral=dir[k]*Math.cos(angle)+ortho[k]*Math.sin(angle)
     b[k]=a[k]+(a.r+b.r)*1.12*(n[k]*z+lateral*c)
     b['v'+k]=a['v'+k]+v*speed*(result.broken?n[k]*z+lateral*c:n[k]*.44+lateral*.898)
   }
   debris.push(b)
 }
 const old=a.m
 a.m-=mass*count
 if(a.kind!=='home')a.r*=Math.cbrt(1-fraction)
 for(const k of ['x','y','z','vx','vy','vz']){
   const shift=debris.reduce((sum,b)=>sum+(b[k]-a[k])*mass,0)/old
   a[k]-=shift
   for(const b of debris)b[k]-=shift
 }
 list.push(...debris)
}
export function tiltAfter(g,mergedMass,impactor,hit){
 const angle=(g.tilt??23)*Math.PI/180
 const old=g.axis||[Math.sin(angle),Math.cos(angle),0]
 // Uniform sphere inertia. A factor of 0.07 maps the UI day to orbital units.
 const spin=.4*(mergedMass-impactor.m)*.07*(g.rotation??1)
 const momentum=old.map((v,i)=>v*spin+hit.angular[i])
 const size=Math.hypot(...momentum)
 if(size>1e-10)g.axis=momentum.map(v=>v/size)
 else g.axis=old
 g.tilt=Math.acos(Math.max(-1,Math.min(1,g.axis[1])))*180/Math.PI
 g.rotation=Math.min(5,Math.max(.1,size/(.4*mergedMass*.07)))
}
