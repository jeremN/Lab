import {toe,depth} from './motion.mjs?v=125'

// The yarn and the cat share the same ground plane. Use the actual
// animated forefeet, including their height, not the canvas bounds.
export function touches(s,x,y,radius){
 const co=Math.cos(s.yaw),si=Math.sin(s.yaw)
 for(let i=0;i<2;i++){
  const [u,v,z]=toe(s,i)
  const dx=x-s.x-u*co+v*si,dy=y-s.y-u*si-v*co
  if(Math.hypot(dx,dy,z+s.height-radius)<=radius+15)return true
 }
 return false
}
export function grip(s,scale){
 const x=82
 return [scale*x*Math.cos(s.yaw),-scale*depth*x*Math.sin(s.yaw)]
}
