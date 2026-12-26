const {cos,sin,PI,min,max,exp,abs}=Math
export const depth=215/Math.hypot(600,215)
export const clamp=x=>max(0,min(1,x))
export const smooth=x=>clamp(x)**2*(3-2*clamp(x))
export function gait(){
 return {pads:[],phase:0,x:0,y:0,speed:0,bend:0,effort:0,forward:0,
  tail:new Float32Array(12),look:0,jump:null}
}

export function approach(g,dt,delta,pace){
 const desired=pace*smooth(1-abs(delta)/1.9)
 g.speed+=(desired-g.speed)*(1-exp(-dt*(desired<g.speed?13:7)))
 return g.speed*max(0,cos(delta))
}

// Each toe follows a single world-space arc from its last contact to a
// predicted landing. Only replan at lift-off, never drag a planted foot.
export function foot(g,i,angle,run){
 const front=i<2,side=i%2?-1:1
 const X=front?35:-35,Y=side*(front?16:19)
 const c=cos(angle),s=sin(angle)
 const phase=(g.phase+1+[0,.5-.46*run,-.24+.08*run,.26-.38*run][i])%1
 const support=.64-.26*run
 const ground=phase<support
 const u=clamp((phase-support)/(1-support))
 const length=min(135,g.forward*(.87-.38*run))
 const aim=(offset,yaw)=>[g.x+cos(yaw)*(X+offset)-sin(yaw)*Y,g.y+sin(yaw)*(X+offset)+cos(yaw)*Y]
 let pad=g.pads[i]
 if(!pad){
  const [x,y]=aim(length*(support/2-min(phase,support)),angle)
  pad=g.pads[i]={x,y,ground:true}
 }
 if(!ground&&pad.ground){
  pad.start=[pad.x,pad.y]
  pad.end=aim(length*(1-phase+support/2),angle+.54*g.bend)
 }
 if(!ground||!pad.ground){
  const a=ground?1:smooth(u)
  pad.x=pad.start[0]+a*(pad.end[0]-pad.start[0])
  pad.y=pad.start[1]+a*(pad.end[1]-pad.start[1])
 }
 pad.ground=ground
 const dx=pad.x-g.x,dy=pad.y-g.y
 const lift=sin(PI*u)**2*g.effort
 const limit=(v,d)=>max(-d,min(d,v))
 return [X+g.effort*limit(c*dx+s*dy-X,32),Y+g.effort*limit(c*dy-s*dx-Y,10),
  10+lift*(8+9*run),lift*(.29*sin(2*PI*u)-.08)]
}
