import {clamp,smooth} from './appuis.mjs?v=90'
const {min,sin,cos,atan2,hypot,PI,abs}=Math

export function launch(x,y,angle,goal,unit,depth){
 const a=(goal.x-x)/unit,b=(y-goal.y)/unit/depth,d=hypot(a,b)
 if(d<58)return null
 const turn=atan2(sin(atan2(b,a)-angle),cos(atan2(b,a)-angle))
 const range=min(490,d-51)
 return {x,y,angle,turn,range,dx:a*range/d,dy:b*range/d,last:d<=541,
  prep:.043+.006*abs(turn),duration:.108+.113*Math.sqrt(range/490),
  power:.46+.54*min(1,range/255),elapsed:0}
}

// Key poses relative to takeoff and front contact. The last two
// controls drive the spine and the trailing hind feet separately.
const poses=[
 // time, preload, fore compression, hip compression, hind lift, extension
 [-1,0,0,0,0,0],[-.35,1,0,0,0,-.28],[0,.3,0,0,0,.24],
 [.34,0,0,0,.38,1],[.68,0,0,0,1,.86],[1,0,.3,0,.74,.56],
 [1.32,0,1,.15,.38,-.2],[1.68,0,.46,1,0,-.38],[2,0,.06,.36,0,-.09],
 [2.4,0,0,0,0,0]
]
function key(time){
 const k=poses.findIndex(row=>row[0]>=time)
 if(k<1)return [0,0,0,0,0]
 const a=poses[k-1],b=poses[k],w=smooth((time-a[0])/(b[0]-a[0]))
 return a.slice(1).map((v,i)=>v+(b[i+1]-v)*w)
}
export function sample(j,dt,redirect=false){
 // Absorb a queued turn in the landing, without snapping out of flight.
 const contact=j.prep+j.duration
 const remaining=Math.max(0,contact-j.elapsed)
 j.elapsed+=dt+(redirect?Math.max(0,dt-remaining)*1.8:0)
 const time=j.elapsed-j.prep,u=clamp(time/j.duration)
 const after=time-j.duration
 const turn=smooth(j.elapsed/(j.prep+.43*j.duration))
 const power=j.power*min(1,j.range/24),arc=4*u*(1-u)
 const [wind,land,rear,lag,stretch]=key(time<0?time/j.prep:u+Math.max(0,after)/.15)
 const reach=smooth(u/.54)*(1-smooth(after/.16))*power
 const progress=u*(1-32*power/j.range)+32*power/j.range*smooth(after/.16)
 return {angle:j.angle+j.turn*turn,steer:sin(PI*turn)*j.turn*.28,
  dx:j.dx*progress,dy:j.dy*progress,height:arc*power*40,air:arc*power,
  wind,land,rear,reach,lag,stretch:stretch*power,done:after>=.21}
}
