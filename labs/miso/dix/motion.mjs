// Centimetres in the ground plane. Positive x points along the nose.
const {sin,cos,hypot,PI,atan2,abs,min,max,exp}=Math
export const depth=.405
export const clamp=(n,lo=0,hi=1)=>max(lo,min(hi,n))
export const smooth=n=>clamp(n)**2*(3-2*clamp(n))
export const delta=a=>atan2(sin(a),cos(a))
const mix=(a,b,k)=>a+(b-a)*k
// Hip, shoulder, skull, front toe, back toe (x,z), skull pitch and tail elevation.
// Land on the front pads, then catch the hips and push back to neutral.
const stand=[-30,55,26,57,46,87,31,10,-32,10,0,1.22]
const sitting=[-19,32,14,77,25,118,29,10,1,10,.035,-.33]
const lying=[-31,31,24,30,50,37,52,10,-6,10,-.16,-.31]
const keys=[
 [0,stand],
 [.13,[-37,41,20,48,42,72,31,10,-29,10,-.09,.92]],
 [.26,[-34,47,29,72,54,99,59,23,-60,9,.03,.44]],
 [.47,[-39,56,38,64,64,89,88,20,-82,20,-.16,.19]],
 [.65,[-35,64,34,49,59,68,67,10,-48,32,-.28,.42]],
 [.76,[-28,53,28,36,51,57,53,10,-18,23,-.27,.85]],
 [.86,[-28,43,26,49,48,76,37,10,-28,10,-.08,1.18]],
 [1,stand]
]
function keyPose(f){
 let i=1
 while(i<keys.length-1&&f>keys[i][0])i++
 const [a,p]=keys[i-1],[b,q]=keys[i]
 const k=clamp((f-a)/(b-a))
 return p.map((v,j)=>mix(v,q[j],smooth(k)))
}
export function kitten(){
 return {x:0,y:0,yaw:-2.28,head:.45,turn:0,mode:'sit',clock:0,age:0,
  pose:sitting.slice(),height:0,phase:0,flight:null,trail:null,face:-1,tailSide:1,step:0,
  tilt:.12,curl:0,roll:0,velocity:0}
}
export function choose(s,mode){
 s.mode=mode;s.age=0;s.flight=null;s.face=cos(s.yaw)>0?1:-1
}
export function call(s,x,y){
 const dx=x-s.x,dy=y-s.y,d=hypot(dx,dy)
 if(d<55)return false
 const angle=atan2(dy,dx)
 const range=min(d-34,560)
 const air=s.height>2
 const duration=(air?.104:.128)+.107*Math.sqrt(range/560)
 s.mode='follow';s.age=0
 s.flight={x:s.x,y:s.y,dx:dx/d*range,dy:dy/d*range,yaw:s.yaw,
  turn:delta(angle-s.yaw),start:s.pose.slice(),height:s.height,air,
  prep:air?0:s.pose[5]>105?.052:.021,duration,amplitude:clamp(range/178,.36,1),xEnd:x,yEnd:y,more:d-34>560}
 return true
}
function jump(s,j){
 const u=clamp((s.age-j.prep)/j.duration)
 const landed=max(0,s.age-j.prep-j.duration)
 const f=s.age<j.prep?.13*s.age/j.prep:u<1?mix(j.air?.37:.13,.65,u):.65+.35*clamp(landed/.172)
 const power=j.amplitude
 const over=min(36*power,hypot(j.dx,j.dy)*.47)
 const travel=mix(0,1-over/hypot(j.dx,j.dy),u)+over/hypot(j.dx,j.dy)*smooth(landed/.112)
 s.x=j.x+j.dx*travel;s.y=j.y+j.dy*travel
 s.yaw=j.yaw+j.turn*smooth(s.age/(j.prep+.49*j.duration))
 s.height=j.height*(1-u)+4*u*(1-u)*power*(j.air?21:40)
 const pose=keyPose(f)
 const blend=smooth(s.age/(j.air?.052:.065))
 s.pose=pose.map((v,i)=>mix(j.start[i],mix(stand[i],v,.44+.56*power),blend))
 // Root advances over the forefeet during the first half of the recoil.
 if(u===1){
  s.pose[6]=31+over*(1-smooth(landed/.112))
  if(!j.hit){
   j.hit=true
   s.trail={time:s.clock,x:s.x+s.pose[6]*cos(s.yaw),y:s.y+s.pose[6]*sin(s.yaw)}
  }
 }
 if(landed>=.172){
  s.flight=null;s.age=0
  if(j.more)call(s,j.xEnd,j.yEnd)
 }
}
export function tick(s,dt,bounds){
 s.clock+=dt;s.age+=dt
 const previous=s.yaw
 const running=s.mode==='run'
 let gait=0
 if(s.flight)jump(s,s.flight)
 else{
  const moving=running||s.mode==='walk'
  if(s.mode==='follow'&&s.age>3.1)choose(s,'sit')
  if(['roll','stretch'].includes(s.mode)&&s.age>2.65)choose(s,'sit')
  const sit=s.mode==='sit'
  const rest=['sleep','lie','roll'].includes(s.mode)
  if(moving&&abs(s.x)>bounds&&s.x*s.face>0)s.face*=-1
  const aim=moving?atan2(clamp(-.26-s.y/120,-.7,.65),s.face)
   :sit||rest||s.mode==='stretch'?(s.face<0?-2.28:-.86):s.yaw
  const turn=delta(aim-s.yaw)
  const rate=clamp(turn*6,-4.8,4.8)
  s.yaw+=rate*dt
  const distance=moving?(running?216:89)*smooth(s.age/.34)*max(0,cos(turn))*dt:0
  s.x+=cos(s.yaw)*distance;s.y+=sin(s.yaw)*distance
  const stride=running?108:68
  s.phase=(s.phase+(distance+abs(rate)*dt*18)/stride)%1
  gait=clamp((distance/dt+abs(rate)*22)/65)
  const target=(sit?sitting:rest?lying:stand).slice()
  if(moving){
   const wave=2*PI*s.phase
   target[1]+=2.3*sin(2*wave)*gait
   target[3]-=2.3*sin(2*wave)*gait
   target[5]+=1.7*cos(2*wave)*gait
   if(running){
    const u=clamp((s.phase-.52)/.44)
    s.height=4*u*(1-u)*gait*20
    target[11]=.55
   }
  }
  if(s.mode==='stretch'){
   const k=smooth(s.age/.85)*(1-smooth((s.age-1.6)/.85))
   target[1]+=k*15;target[3]-=k*24;target[5]-=k*37;target[6]+=k*33
  }
  if(!running)s.height*=exp(-dt*20)
  target[5]+=1.2*sin(s.clock*2.7)
  const k=1-exp(-dt*(moving?19:7))
  s.pose=s.pose.map((v,i)=>mix(v,target[i],k))
 }
 const lag=1-exp(-dt*12)
 s.tailSide+=lag*(-s.face-s.tailSide)
 s.turn+=lag*(clamp(delta(s.yaw-previous)/dt*.11,-.68,.68)-s.turn)
 const sit=s.mode==='sit'
 const look=sit?-s.face*.48:s.flight?s.flight.turn*.12*(1-smooth(s.age/.15)):-.20*cos(s.yaw)
 s.head+=lag*(look+.45*s.turn-s.head)
 s.tilt+=lag*((sit?-.14*s.face:.09*s.turn+.04*sin(s.phase*PI*2)*gait)-s.tilt)
 s.curl+=lag*((s.mode==='sleep'?1:0)-s.curl)
 s.roll=s.mode==='roll'?2*PI*smooth((s.age-.32)/1.79):delta(s.roll)*exp(-dt*15)
 s.step+=lag*(gait-s.step)
 s.velocity+=lag*((running?1:0)-s.velocity)
}
export function toe(s,i){
 const front=i<2,side=i%2?1:-1
 const k=front?6:8
 const run=s.velocity
 const f=(1+s.phase+[0,.5-.46*run,-.24+.1*run,.26-.36*run][i])%1
 const contact=.63-.25*run
 const u=clamp((f-contact)/(1-contact))
 const length=68+40*run
 const move=(contact/2-f+smooth(u))*length
 const lift=sin(PI*u)**2*(9+9*run)
 const effort=s.flight?0:s.step
 return [s.pose[k]+move*effort,side*(front?14:17),s.pose[k+1]+lift*effort]
}
