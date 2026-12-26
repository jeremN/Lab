import {clamp,smooth} from './appuis.mjs?v=90'
const {min,sin,cos,atan2,hypot,PI,abs}=Math

export function launch(x,y,angle,goal,unit,depth){
 const a=(goal.x-x)/unit,b=(y-goal.y)/unit/depth,d=hypot(a,b)
 if(d<58)return null
 const turn=atan2(sin(atan2(b,a)-angle),cos(atan2(b,a)-angle))
 const range=min(490,d-51)
 return {x,y,angle,turn,range,dx:a*range/d,dy:b*range/d,last:d<=541,
  prep:.085+.034*abs(turn),duration:.135+.16*Math.sqrt(range/490),
  power:.46+.54*min(1,range/255),elapsed:0}
}

// Front toes land first. The hind pair stay tucked for another 85 ms.
// Slide the body over the planted forefeet while the spine recoils.
export function sample(j,dt){
 j.elapsed+=dt
 const time=j.elapsed-j.prep,u=clamp(time/j.duration)
 const after=time-j.duration
 const turn=smooth(j.elapsed/(j.prep+.04))
 const power=j.power*min(1,j.range/20),arc=4*u*(1-u)
 const wind=sin(PI*clamp(j.elapsed/j.prep))**2
 const land=sin(PI*clamp(after/.19))**2
 const rear=sin(PI*clamp((after-.07)/.20))**2
 const reach=smooth(u/.62)*(1-smooth(after/.20))*power
 const lag=smooth(u/.65)*(1-smooth(after/.085))
 const progress=u*(1-24*power/j.range)+24*power/j.range*smooth(after/.20)
 return {angle:j.angle+j.turn*turn,steer:sin(PI*turn)*j.turn*.23,
  dx:j.dx*progress,dy:j.dy*progress,height:arc*power*45,air:arc*power,
  wind,land,rear,reach,lag,done:after>=.27}
}
