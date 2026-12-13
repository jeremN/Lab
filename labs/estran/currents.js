'use strict'
// One draw call for a sparse sample of the actual flux field.
function currentOverlay(){
 const geometry=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(18*Math.ceil(N/6)**2),3)
 geometry.setAttribute('position',positions)
 const arrows=new T.LineSegments(geometry,new T.LineBasicMaterial({color:0xfffbd7,transparent:true,opacity:.93}))
 arrows.visible=false;arrows.frustumCulled=false;arrows.renderOrder=5
 scene.add(arrows)
 return ()=>{
  arrows.visible=$('#currents').checked&&!document.body.classList.contains('photo')
  if(!arrows.visible)return
  let k=0
  for(let z=sea.margin+3;z<N-3-sea.margin;z+=6)for(let x=3;x<N-3;x+=6){
   const i=z*N+x
   if(sea.depth[i]<.012)continue
   const u=sea.east[i]+sea.east[i-1],v=sea.south[i]+sea.south[i-N]
   const speed=hypot(u,v)
   if(speed<.0004)continue
   const f=Math.min(.38,.12+speed*8)/speed,dx=f*u,dz=f*v
   const px=verts.getX(i)-dx*.5,pz=verts.getZ(i)-dz*.5,y=heights[i]+sea.depth[i]+.044
   positions.setXYZ(k++,px,y,pz);positions.setXYZ(k++,px+dx,y,pz+dz)
   for(const s of [-1,1]){
    positions.setXYZ(k++,px+dx,y,pz+dz)
    positions.setXYZ(k++,px+.68*dx+s*.24*dz,y,pz+.68*dz-s*.24*dx)
   }
  }
  positions.needsUpdate=true
  geometry.setDrawRange(0,k)
 }
}
