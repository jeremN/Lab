const {min,max,sin,cos,atan2,hypot,PI}=Math
const clip=u=>max(0,min(1,u))
const ease=u=>u*u*(3-2*u)

// Aim the forepaws, not the pelvis, at the cursor. Lock the landing point
// on takeoff. Changes of direction are picked up after the pads touch down.
export function launch(x,y,angle,goal,unit,depth){
 const dx=(goal.x-x)/unit,dy=(y-goal.y)/unit/depth
 const distance=hypot(dx,dy)
 if(distance<64)return null
 const turn=atan2(sin(atan2(dy,dx)-angle),cos(atan2(dy,dx)-angle))
 const fraction=min(distance-51,580)/distance
 return {x,y,angle,turn,dx:dx*fraction,dy:dy*fraction,
  prep:.065+.049*Math.abs(turn),duration:.14+.00034*min(distance,580),
  power:min(1,distance/215),last:distance<=631,elapsed:0}
}

export function sample(j,dt){
 j.elapsed+=dt
 const wind=clip(j.elapsed/j.prep)
 const u=clip((j.elapsed-j.prep)/j.duration)
 const settle=clip((j.elapsed-j.prep-j.duration)/.23)
 const arc=4*u*(1-u)
 const reach=ease(clip(2.4*u))*(1-ease(settle))*j.power
 const squash=sin(PI*wind)**2*.55+sin(PI*settle)**2
 const progress=.84*u+.16*ease(u)
 return {angle:j.angle+j.turn*ease(clip(j.elapsed/(j.prep+.04))),
  dx:j.dx*progress,dy:j.dy*progress,height:arc*49*j.power,
  reach,squash,air:arc*j.power,done:settle===1}
}
