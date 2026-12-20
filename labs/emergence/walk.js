import {plan} from './fabric.js'
import {locationOf} from './links.js'
const {cos,sin,atan2,min,max,hypot}=Math
const clip=(x,a,b)=>max(a,min(b,x))

// A local tangent frame allows an uninterrupted crossing of the meridian.
// Keep the camera out of the occupied core of each plot while near the road.
export function walker(c,random,position){
 const {axis,blocks,point,spread}=plan(c,random)
 const origin=locationOf(c.k),u=cos(axis),v=sin(axis),k=cos(origin.lat)
 const {ahead}=position
 let x=(position.lon-origin.lon)*k,y=position.lat-origin.lat
 let yaw=atan2(ahead.lat-position.lat,(ahead.lon-position.lon)*k)
 let tilt=.14,height=.00081
 const lots=blocks.map(({x,y})=>{
  const [a,b]=point(x,y),[f,g]=point(x+.002,y)
  const angle=axis+atan2(g-b,f-a)
  return {x:a*u-b*v,y:b*u+a*v,c:cos(angle),s:sin(angle)}
 })
 function clear(x,y){
  if(hypot(x,y)>.106)return false
  if(height>.013)return true
  return !lots.some(p=>{
   const dx=x-p.x,dy=y-p.y
   return Math.abs(dx*p.c+dy*p.s)<.00392&&Math.abs(dy*p.c-dx*p.s)<.00275*spread
  })
 }
 function move(forward,side){
  const n=Math.max(1,Math.ceil(hypot(forward,side)/.00025))
  const dx=(forward*cos(yaw)-side*sin(yaw))/n,dy=(forward*sin(yaw)+side*cos(yaw))/n
  for(let i=0;i<n;i++){
   if(clear(x+dx,y+dy)){x+=dx;y+=dy}
   else if(clear(x+dx,y))x+=dx
   else if(clear(x,y+dy))y+=dy
  }
 }
 function rise(amount){
  const old=height
  height=clip(height+amount,.00055,.033)
  if(!clear(x,y))height=old
 }
 function view(){
  const lon=origin.lon+x/k,lat=origin.lat+y
  return {lon,lat,eyeHeight:height,eyeSlope:Math.tan(tilt)*.0028,
   ahead:{lon:lon+.0028*cos(yaw)/cos(lat),lat:lat+.0028*sin(yaw)}}
 }
 return {move,rise,view,look(dx,dy){yaw+=dx;tilt=clip(tilt+dy,-1.34,1.31)}}
}
