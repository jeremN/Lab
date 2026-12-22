// Planar, renderer-independent gait. Callers supply their own world units.
// Keep one state per visible resident. Never serialize it with the simulation.
export function gait(id,yaw=0){
 return {yaw,stride:id*.7,speed:0,swing:0}
}
export function walk(pose,dt,distance,heading,stepLength){
 if(!(dt>0))return pose
 const response=1-Math.exp(-11*dt)
 const moving=distance>stepLength*.12*dt
 if(moving){
  const turn=heading-pose.yaw
  pose.yaw+=Math.atan2(Math.sin(turn),Math.cos(turn))*response
  pose.stride=(pose.stride+Math.PI*distance/stepLength)%(Math.PI*2)
 }
 pose.speed+=((moving?1:0)-pose.speed)*response
 pose.swing=Math.sin(pose.stride)*pose.speed
 return pose
}
