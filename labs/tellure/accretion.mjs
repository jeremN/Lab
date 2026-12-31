// Local units: unit mass, radius and gravitational constant. Velocities are
// barycentric. Heat and spin store the unresolved energy and angular momentum.
export function body(x,y,z,vx,vy,vz,m,heat=0){
 return {x,y,z,vx,vy,vz,m,r:Math.cbrt(m),heat,sx:0,sy:0,sz:0}
}
export function collide(a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,R=a.r+b.r
 const d2=dx*dx+dy*dy+dz*dz
 if(d2>=R*R)return false
 const d=Math.sqrt(d2)||1e-8,nx=d2?dx/d:1,ny=dy/d,nz=dz/d
 const u=b.vx-a.vx,v=b.vy-a.vy,w=b.vz-a.vz
 const speed2=u*u+v*v+w*w,normal=u*nx+v*ny+w*nz
 const m=a.m+b.m,f=b.m/m,mu=a.m*f
 // A slow contact binds. A fast impact dissipates the normal component.
 if(speed2<2*m/R*(1+.35*(a.heat+b.heat))){
   a.sx+=b.sx+mu*(dy*w-dz*v)
   a.sy+=b.sy+mu*(dz*u-dx*w)
   a.sz+=b.sz+mu*(dx*v-dy*u)
   a.x+=f*dx;a.y+=f*dy;a.z+=f*dz
   a.vx+=f*u;a.vy+=f*v;a.vz+=f*w
   a.heat=Math.min(1,(a.heat*a.m+b.heat*b.m+mu*speed2*2)/m)
   a.m=m;a.r=Math.cbrt(m)
   return true
 }
 const impulse=-1.38*Math.min(0,normal),gap=R-d
 a.x-=nx*gap*f;a.y-=ny*gap*f;a.z-=nz*gap*f
 b.x+=nx*gap*(1-f);b.y+=ny*gap*(1-f);b.z+=nz*gap*(1-f)
 a.vx-=nx*impulse*f;a.vy-=ny*impulse*f;a.vz-=nz*impulse*f
 b.vx+=nx*impulse*(1-f);b.vy+=ny*impulse*(1-f);b.vz+=nz*impulse*(1-f)
 a.heat=Math.min(1,a.heat+f*impulse*.36)
 b.heat=Math.min(1,b.heat+(1-f)*impulse*.36)
 return false
}
function kick(bodies,h,hand){
 for(let i=0;i<bodies.length;i++){
   const a=bodies[i]
   for(let j=i+1;j<bodies.length;j++){
     const b=bodies[j],x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
     const d2=Math.max((a.r+b.r)**2,x*x+y*y+z*z)
     const k=h/(d2*Math.sqrt(d2))
     a.vx+=x*k*b.m;a.vy+=y*k*b.m;a.vz+=z*k*b.m
     b.vx-=x*k*a.m;b.vy-=y*k*a.m;b.vz-=z*k*a.m
   }
   if(hand){
     const x=hand.x-a.x,y=hand.y-a.y,z=hand.z-a.z,d2=.21+x*x+y*y+z*z
     const k=h*(hand.repel?-1.35:1.65)/(d2*Math.sqrt(d2)),drag=hand.repel?1:Math.exp(-h*.68/d2)
     a.vx=(a.vx+x*k)*drag;a.vy=(a.vy+y*k)*drag;a.vz=(a.vz+z*k)*drag
   }
 }
}
export function step(bodies,h,hand,contacts=true,limit=0){
 kick(bodies,h/2,hand)
 for(const a of bodies){
   a.x+=h*a.vx;a.y+=h*a.vy;a.z+=h*a.vz
   a.heat*=Math.exp(-h*(.12+.05/a.r))
 }
 if(contacts)for(let i=0;i<bodies.length;i++)for(let j=bodies.length-1;j>i;j--){
   if(limit&&bodies.length<limit)splinter(bodies,bodies[i],bodies[j],limit)
   if(collide(bodies[i],bodies[j]))bodies.splice(j,1)
 }
 kick(bodies,h/2,hand)
}
export function cloud(rand,n=112){
 const bodies=[]
 for(let i=0;i<n;i++){
   const t=i*2.39996,r=1.16+1.6*rand(),x=r*Math.sin(t),z=r*Math.cos(t)
   const v=.2+.19*rand()
   bodies.push(body(x,(rand()-.5)*1.86,z,-v*z/r,(rand()-.5)*.12,v*x/r,.001+rand()**3*.021,.12*rand()))
 }
 const mass=bodies.reduce((s,b)=>s+b.m,0)
 for(const b of bodies){b.m/=mass;b.r=Math.cbrt(b.m)}
 recenter(bodies)
 return bodies
}
export function recenter(bs){
 const m=bs.reduce((s,b)=>s+b.m,0)
 for(const key of ['x','y','z','vx','vy','vz']){
   const mean=bs.reduce((s,b)=>s+b.m*b[key],0)/m
   for(const b of bs)b[key]-=mean
 }
}

// Map the local experiment back into the moving orbital frame. Unresolved
// matter stays with the planet. Keep the centre of mass and momentum fixed.
export function transfer(system,parts,big){
 const home=system[1],mass=home.m,scale=Math.sqrt(mass)
 const out=[]
 for(const b of [...parts].sort((a,b)=>b.m-a.m)){
   if(out.length>=3||out.length+system.length>=16)break
   if(b===big||b.m<.003)continue
   const x=b.x-big.x,y=b.y-big.y,z=b.z-big.z
   const dist=Math.hypot(x,y,z)
   if(dist<=1+b.r||dist>5)continue
   out.push({x,y,z,vx:(b.vx-big.vx)*scale,vy:(b.vy-big.vy)*scale,vz:(b.vz-big.vz)*scale,
     r:b.r,m:mass*b.m,kind:b.m>.11?'world':'moon'})
 }
 for(const k of ['x','y','z','vx','vy','vz']){
   home[k]-=out.reduce((s,b)=>s+b[k]*b.m,0)/mass
   for(const b of out)b[k]+=home[k]
 }
 home.m-=out.reduce((sum,b)=>sum+b.m,0)
 system.push(...out)
 return out.length
}

// Break up hot, weak fragments on high specific impact energy. The two
// daughters inherit the parent's centre of mass and remaining momentum.
export function splinter(list,a,b,limit){
 const small=a.m<b.m?a:b,large=small===a?b:a
 if(list.length>=limit||small.m<.0015||small.ruptured)return
 const x=small.x-large.x,y=small.y-large.y,z=small.z-large.z
 const d=Math.hypot(x,y,z)
 if(!d||d>=small.r+large.r)return
 const speed=-((small.vx-large.vx)*x+(small.vy-large.vy)*y+(small.vz-large.vz)*z)/d
 const resistance=(small.strength??1)*(1-.48*small.heat)
 if(speed<=resistance*(1.85+small.r))return
 const n=Math.abs(y)<.9*d?{x:-z,y:0,z:x}:{x:y,y:-x,z:0}
 const len=Math.hypot(n.x,n.y,n.z),piece=body(0,0,0,0,0,0,small.m*.4,1)
 small.m-=piece.m;small.r=Math.cbrt(small.m);small.heat=1
 small.ruptured=piece.ruptured=true
 for(const k of ['x','y','z']){
   const delta=n[k]/len
   small[k]-=.4*(small.r+piece.r)*delta
   piece[k]=small[k]+(small.r+piece.r)*delta
   small['v'+k]-=.08*speed*delta
   piece['v'+k]=small['v'+k]+.2*speed*delta
   piece['s'+k]=small['s'+k]*.4;small['s'+k]*=.6
 }
 list.push(piece)
 return true
}
