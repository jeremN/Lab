// The fine grid and the original sphere share a material and a radius
// function. Replacing only the covered indices avoids a second colour pass
// and keeps the raycaster and the visible surface in agreement.
export function terrainLOD(T,base,width,radius,small,software){
 const {min,max,cos,sin,PI,floor,round,abs}=Math
 const height=width/2,stride=width+1
 const original=base.index.array.slice(),points=base.attributes.position
 const side=software?80:small?112:160
 const geo=new T.PlaneGeometry(1,1,side,side)
 const {position,uv}=geo.attributes
 const fine=new T.Vector3(),coarse=new T.Vector3(),corner=new T.Vector3()
 let current=null
 function mask(tile,hide){
  const indices=base.index
  const x=(tile.left%width+width)%width
  function range(row,start,count){
   if(!count)return
   // Only the two polar rows have a single triangle per segment.
   const i=(row*width+start)*6-width*3
   if(hide)indices.array.fill(0,i,i+count*6)
   else indices.array.set(original.subarray(i,i+count*6),i)
   indices.addUpdateRange(i,count*6)
  }
  for(let row=tile.top;row<tile.top+tile.span;row++){
   range(row,x,min(tile.span,width-x))
   range(row,0,max(0,x+tile.span-width))
  }
  indices.needsUpdate=true
 }
 function rebuild(tile){
  const {left,top,span}=tile
  const step=span/side
  for(let j=0;j<=side;j++){
   const y=top+j*step,v=y/height,lat=(v-.5)*PI
   const c=cos(lat),s=sin(lat)
   for(let i=0;i<=side;i++){
    const x=left+i*step,u=x/width,lon=u*PI*2
    fine.set(c*sin(lon),-s,c*cos(lon)).multiplyScalar(radius(u,v))
    // Morph the outer two parent rows onto the exact parent triangles.
    // The boundary positions remain collinear across the anti-meridian.
    const blend=min(1,min(i,j,side-i,side-j)*step/2)
    if(blend<1){
     const x0=floor(x),y0=floor(y),a=x-x0,b=y-y0
     const k=y0*stride+(x0%width+width)%width
     coarse.fromBufferAttribute(points,k).multiplyScalar(1-max(a,b))
     coarse.addScaledVector(corner.fromBufferAttribute(points,k+1),max(0,a-b))
     coarse.addScaledVector(corner.fromBufferAttribute(points,k+stride),max(0,b-a))
     coarse.addScaledVector(corner.fromBufferAttribute(points,k+stride+1),min(a,b))
     fine.lerp(coarse,1-blend*blend*(3-2*blend))
    }
    const idx=j*(side+1)+i
    position.setXYZ(idx,fine.x,fine.y,fine.z)
    uv.setXY(idx,u,1-v)
   }
  }
  position.needsUpdate=uv.needsUpdate=true
  geo.computeVertexNormals()
  geo.computeBoundingSphere()
 }
 function update(lon,lat,zoom,quality){
  const x=lon*width/(2*PI),y=(lat/PI+.5)*height
  const span=zoom>=35?side/8:zoom>=16?side/4:side/2
  const top=max(1,min(height-span-1,round(y)-span/2))
  const active=zoom>=(quality===0?13:9)&&y>2&&y<height-2
  if(!active&&!current)return false
  if(active&&current&&points.version===current.version&&span===current.span){
   const dx=(x-current.left-span/2)/width
   if(abs(dx-round(dx))*width<span*.16&&abs(top-current.top)<span*.16)return true
  }
  base.index.clearUpdateRanges()
  if(current)mask(current,false)
  if(!active){current=null;return false}
  current={left:round(x)-span/2,top,span,version:points.version}
  mask(current,true)
  rebuild(current)
  return true
 }
 return {geometry:geo,update}
}
