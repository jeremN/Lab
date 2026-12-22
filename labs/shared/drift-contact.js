// Sweep a floating fragment against circular footprints in map coordinates.
// Return the first contact along a unit direction, independent of display FPS.
export function driftContact(origin,dx,dz,reach,objects,radius){
 let target=null,travel=reach
 for(const p of objects){
  if(p===origin)continue
  const x=p.x-origin.x,z=p.z-origin.z
  const along=x*dx+z*dz,across=x*dz-z*dx
  const disc=radius*radius-across*across
  if(along<=0||disc<0)continue
  const entry=Math.max(0,along-Math.sqrt(disc))
  if(entry<travel||entry===travel&&p.id<(target?.id??Infinity)){
   travel=entry;target=p
  }
 }
 return {target,travel}
}
