// Fixed control point at launch. Losing lock, reflection or perforation ends steering.
export function bend(shot,target,side){
 const dx=target.x-shot.x,dy=target.y-shot.y,d=Math.hypot(dx,dy)
 if(d<3||d>17||!side||(dx*shot.vx+dy*shot.vy)<d*24)return
 const h=Math.min(4,d*.42)*side
 shot.arc={x:shot.x,y:shot.y,cx:shot.x+dx*.5-dy*h/d,cy:shot.y+dy*.5+dx*h/d,
  tx:target.x,ty:target.y,duration:Math.min(.6,d/28)}
 shot.trail=[]
}
export function curve(b,dt){
 const a=b.arc
 if(!a||b.reflected||b.spent||!b.target.hp||b.age>=a.duration)return false
 b.age+=dt
 const t=Math.min(1,b.age/a.duration),k=1-t
 b.trail.push({x:b.x,y:b.y})
 if(b.trail.length>35)b.trail.shift()
 b.vx=(k*k*a.x+2*k*t*a.cx+t*t*a.tx-b.x)/dt
 b.vy=(k*k*a.y+2*k*t*a.cy+t*t*a.ty-b.y)/dt
 return true
}
