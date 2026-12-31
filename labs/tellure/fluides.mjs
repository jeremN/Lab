// Depth-integrated water on the same geodesic cells as the terrain.
// One signed discharge per shared edge. All transfers share the donor budget.
export function oceanGrid(cells,sea){
 const n=cells.length,area=new Float64Array(n),depth=new Float64Array(n)
 const edges=[]
 for(const c of cells){
   let sum=0
   for(const j of c.links){
     const b=cells[j],d=Math.hypot(c.x-b.x,c.y-b.y,c.z-b.z)
     sum+=d*d
     if(c.id<j)edges.push(c.id,j)
   }
   area[c.id]=sum*Math.sqrt(3)/12
   depth[c.id]=Math.max(0,sea-c.h)
 }
 const pressure=new Float64Array(n)
 const pairs=new Uint16Array(edges),flux=new Float64Array(edges.length/2)
 const out=new Float64Array(n),volume=new Float64Array(n),pulse=new Float64Array(n)
 function strike(p,r,strength){
   for(const c of cells){
     const d2=(c.x-p.x)**2+(c.y-p.y)**2+(c.z-p.z)**2
     pulse[c.id]=Math.exp(-d2/(r*r*.32))*strength
   }
   for(let e=0;e<flux.length;e++){
     const a=pairs[e*2],b=pairs[e*2+1]
     flux[e]+=.0017*(pulse[a]-pulse[b])
   }
 }
 function force(axis,wind){
   for(const c of cells){
     const d=axis?c.x*axis.x+c.y*axis.y+c.z*axis.z:0
     pressure[c.id]=axis?axis.amp*(1.5*d*d-.5):0
   }
   for(let e=0;e<flux.length;e++){
     const a=cells[pairs[2*e]],b=cells[pairs[2*e+1]]
     const h=Math.min(depth[a.id],depth[b.id])
     if(h<=0)continue
     const drift=wind*(a.z*b.x-a.x*b.z)*Math.cos(6*a.y)
     flux[e]+=Math.min(.08,h)*(.004*(pressure[b.id]-pressure[a.id])+.000045*drift)
   }
 }
 function step(dt){
   out.fill(0);volume.fill(0)
   const damp=Math.exp(-dt*.86)
   for(let e=0;e<flux.length;e++){
     const a=pairs[e*2],b=pairs[e*2+1]
     const floor=Math.max(cells[a].h,cells[b].h)
     const ha=Math.max(0,cells[a].h+depth[a]-floor)
     const hb=Math.max(0,cells[b].h+depth[b]-floor)
     const q=damp*flux[e]+dt*.47*Math.min(.12,ha+hb)*(ha-hb)
     flux[e]=(q>0?ha:hb)>1e-8?q:0
     out[q>0?a:b]+=Math.abs(flux[e])*dt
   }
   for(let i=0;i<n;i++)out[i]=out[i]?Math.min(1,depth[i]*area[i]/out[i]):1
   for(let e=0;e<flux.length;e++){
     const a=pairs[e*2],b=pairs[e*2+1]
     const q=flux[e]*=out[flux[e]>0?a:b]
     volume[a]-=q*dt;volume[b]+=q*dt
   }
   for(let i=0;i<n;i++)depth[i]=Math.max(0,depth[i]+volume[i]/area[i])
 }
 return {area,depth,step,strike,force}
}

// Semi-Lagrangian advection and a pressure projection on a 2D mantle section.
// Coordinates are in grid cells. Insulating walls for velocity, hot inner boundary.
export function convection(size=96){
 const n=size*size,field=()=>new Float32Array(n)
 const u=field(),v=field(),heat=field(),radius=field(),du=field(),dv=field(),dh=field()
 const div=field(),p=field(),active=[],cx=size/2-.5
 for(let i=0;i<n;i++){
   const x=i%size-cx,y=Math.floor(i/size)-cx,r=Math.hypot(x,y)/(size*.5)
   radius[i]=r
   if(r>.49&&r<.93)active.push(i)
   heat[i]=Math.max(0,Math.min(1,(.93-r)/.44+.096*Math.sin(11*Math.atan2(y,x))+.04*Math.cos(x+y)))
 }
 function stir(x,y,dx,dy,power=1){
   for(const i of active){
     const a=(i%size-cx)*2/size-x,b=(Math.floor(i/size)-cx)*2/size-y
     const f=power*Math.exp(-62*(a*a+b*b))
     heat[i]=Math.min(1,heat[i]+f*.43)
     u[i]+=f*(dx-35*b);v[i]+=f*(dy+35*a)
   }
 }
 function sample(f,x,y){
   const j=Math.floor(x)+size*Math.floor(y),a=x%1,b=y%1
   return (1-b)*((1-a)*f[j]+a*f[j+1])+b*((1-a)*f[j+size]+a*f[j+size+1])
 }
 function step(dt){
   for(const i of active){
     const x=i%size,y=Math.floor(i/size)
     const a=x-dt*Math.max(-25,Math.min(25,u[i])),b=y-dt*Math.max(-25,Math.min(25,v[i]))
     const t=sample(heat,a,b)
     const lift=dt*1.25*(t-.46)/radius[i]
     du[i]=sample(u,a,b)*.972+(x-cx)*lift
     dv[i]=sample(v,a,b)*.972+(y-cx)*lift
     dh[i]=.94*t+.015*(heat[i-1]+heat[i+1]+heat[i-size]+heat[i+size])
     if(radius[i]<.53)dh[i]+=.15*(1-dh[i])
     if(radius[i]>.88)dh[i]*=.94
   }
   for(const i of active)div[i]=.5*(du[i+1]-du[i-1]+dv[i+size]-dv[i-size])
   for(let k=0;k<8;k++)for(const i of active)p[i]=.25*(p[i-1]+p[i+1]+p[i-size]+p[i+size]-div[i])
   for(const i of active){
     let a=du[i]-.5*(p[i+1]-p[i-1]),b=dv[i]-.5*(p[i+size]-p[i-size])
     if(radius[i]<.525||radius[i]>.895){
       const x=(i%size-cx)/(radius[i]*size*.5),y=(Math.floor(i/size)-cx)/(radius[i]*size*.5)
       const normal=a*x+b*y
       a-=x*normal;b-=y*normal
     }
     u[i]=a;v[i]=b;heat[i]=dh[i]
   }
 }
 return {size,heat,u,v,step,stir}
}
