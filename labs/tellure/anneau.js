// Each visible grain samples a bound Kepler orbit around the local planet.
export function belt(T,root,count){
 const g=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(count*3),3)
 g.setAttribute('position',p)
 const grains=new T.Points(g,new T.PointsMaterial({color:0xffd998,size:.014,transparent:true,opacity:.8,depthWrite:false}))
 grains.frustumCulled=false;root.add(grains)
 const u=new T.Vector3(),v=new T.Vector3(),axis=new T.Vector3()
 return (ring,mass,t)=>{
   grains.visible=!!ring
   if(!ring)return
   axis.fromArray(ring)
   u.set(0,Math.abs(axis.y)>.9?0:1,Math.abs(axis.y)>.9?1:0).cross(axis).normalize()
   v.crossVectors(axis,u)
   for(let i=0;i<count;i++){
     const radius=1.28+.86*(.5+.5*Math.sin(i*17.09)),angle=i*2.39996+t*Math.sqrt(mass/radius**3)
     const a=radius*Math.cos(angle),b=radius*Math.sin(angle),z=.033*Math.sin(3*angle+i)
     p.setXYZ(i,a*u.x+b*v.x+axis.x*z,a*u.y+b*v.y+axis.y*z,a*u.z+b*v.z+axis.z*z)
   }
   p.needsUpdate=true
 }
}
