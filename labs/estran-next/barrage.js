'use strict'
$('#sandWind').onchange=e=>{sea.wind=Number(e.target.value);physics.invalidate();requestDraw()}
// Probe the two wetted faces, ignoring dry ground and intentional openings.
const breachSites=new WeakMap()
window.damLoad=o=>{
 if(o.kind!=='wall'||!sea.erosion)return 0
 const c=cos(o.angle),s=sin(o.angle),half=(o.len||1.8)*o.size*.5
 const offset=.235*o.size*(o.thick||1)+.16
 let load=0
 for(let d=-half+.1;d<half;d+=.22){
  const x=o.x+d*c,z=o.z-d*s
  if(!height(x,z,sea.blocked))continue
  const wet=side=>height(x+s*offset*side,z+c*offset*side,sea.depth)
  const a=wet(1),b=wet(-1),support=height(x,z,sea.compaction)
  // Saturated toes lose cohesion even when the head difference is small.
  const scour=Math.max(0,Math.min(a,b)-.12)*Math.min(.48,Math.abs(a-b)*2)
  const stress=(Math.abs(a*a-b*b)+scour)*(1-.68*support)
  if(stress>load){load=stress;breachSites.set(o,d/o.size)}
 }
 return Math.min(.09,Math.max(0,load-.04)*.044/((o.thick||1)*o.size))
}
window.fissure=(g,o)=>{
 if(o.kind!=='wall'||!o.damage)return
 if(!g.userData.cracks){
  const cracks=g.userData.cracks=[]
  for(const s of [-1,1])for(let i=0;i<6;i++){
   const line=box(g,mat(0x71442b),.085*sin(i*1.7),.97-i*.155,s*.241,.027,.207,.03)
   line.rotation.z=.67*cos(i*1.7)
   line.userData.moves=true;cracks.push(line)
  }
 }
 const x=breachSites.get(o)||0
 g.userData.cracks.forEach((m,i)=>{
  m.position.x=x+.085*sin(i%6*1.7)
  m.visible=o.damage*7>i%6
 })
}
