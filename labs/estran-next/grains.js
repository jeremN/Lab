'use strict'
// Rasterise the actual mould footprint into the same mutable bed used by
// the brush and the hydraulic solver. A single column cannot encode caves.
const grains=(()=>{
 function cast(o,terrain=heights){
  if(o.kind==='gate'||o.kind==='tunnel')return window.archSand.cast(o,terrain)
  if(!['tower','wall'].includes(o.kind))return false
  const size=o.size,c=cos(o.angle),s=sin(o.angle),half=(o.len||1.8)*.5
  const r=size*(o.kind==='wall'?half+.55:1.26)
  const base=height(o.x,o.z,terrain),rise=(o.rise||1)*size*(1-.5*(o.damage||0))
  const openings=sea.passages?.get(o)||[]
  const filled=[]
  for(let j=Math.max(sea.margin,Math.floor((o.z+8-r)/step));j<N-sea.margin&&j*step<=o.z+8+r;j++)
  for(let i=Math.max(0,Math.floor((o.x+8-r)/step));i<N&&i*step<=o.x+8+r;i++){
   const k=j*N+i,dx=(i*step-8-o.x)/size,dz=(j*step-8-o.z)/size
   const x=c*dx-s*dz,z=s*dx+c*dz
   let h=0
   if(o.kind==='tower'){
    const a=Math.atan2(x,z),edges=o.sides||32
    const d=hypot(x,z)*cos(a-Math.round(a*edges/TAU)*TAU/edges)/cos(PI/edges)
    if(d>.79)continue
    h=clamp((.79-d)*8.2,.03,1.76)
    if(d<.58)h=1.61
    if(o.roof!=='spire'&&d>.35&&d<.63&&cos(a*(edges===32?10:Math.min(10,edges*2)))>0&&o.teeth!==0)h=2.03
    if(o.roof==='spire')h+=Math.max(0,.96-1.6*d)
   }else{
    if(Math.abs(x)>half||Math.abs(z)>.31*(o.thick||1))continue
    if(o.kind==='gate'&&Math.abs(x)<.46)continue
    if(o.damage&&breachSites.has(o)&&Math.abs(x-breachSites.get(o))<.19)continue
    if(openings.some(([left,right])=>x>left&&x<right))continue
    const extra=cos(x*14)>.12&&o.teeth!==0?.2:0
    h=(o.kind==='wall'?1:1.36)+extra-.18*Math.pow(Math.abs(z)/(.31*(o.thick||1)),3)
   }
   const y=Math.min(2.94,base+h*Math.min(rise,(2.94-base)/(o.roof==='spire'?2.57:2.06))+.024*sin(i*7.7+j*3))
   if(y<=heights[k])continue
   // Keep water volume. A rising surface can discharge into adjacent cells.
   heights[k]=y;sea.compaction[k]=.75;sea.moisture[k]=Math.max(.49,sea.moisture[k])
   filled.push(k)
  }
  // Soften the stair steps at the edges without lowering the base.
  // Exchange only within this mould and conserve the added sand.
  const inside=new Set(filled)
  for(const k of filled)for(const d of [1,N]){
   if(!inside.has(k+d)||d===1&&k%N===N-1)continue
   const high=heights[k]>heights[k+d]?k:k+d,low=high===k?k+d:k
   const moved=Math.min(.09,.145*(heights[high]-heights[low]))
   heights[high]-=moved;heights[low]+=moved
  }
  return filled.length>0
 }
 $('#releaseSand').onclick=()=>{
  const before=snapshot()
  const keep=$('#sandOnly').checked?archSand.convert(objects):objects.filter(o=>!cast(o,before.h))
  if(keep.length===objects.length){$('#releaseNote').textContent='Ajoute une tour ou un mur à démouler.';return}
  objects=keep;selected=anchor=null;$('#stopChain').hidden=true
  sea.loose=true;sea.erosion=true
  remember(before);controls();updateGround();rebuild();requestDraw()
  $('#tides').close()
 }
 return {cast}
})()
