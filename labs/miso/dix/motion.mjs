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
const holding=[-24,37,23,41,38,73,71,12,-21,10,-.31,-.23]
const lying=[-31,31,24,30,50,37,52,10,-6,10,-.16,-.31]
const keys=[
 [0,stand],
 [.13,[-37,41,20,48,42,72,31,10,-29,10,-.09,.92]],
 [.26,[-34,50,27,64,49,91,67,17,-66,13,-.14,-.27]],
 [.47,[-33,56,31,60,53,94,83,14,-76,16,-.21,.23]],
 [.65,[-34,57,31,55,54,85,67,10,-80,15,-.21,1.08]],
 [.76,[-32,51,28,44,50,78,53,10,-70,19,-.16,1.34]],
 [.86,[-28,44,26,54,47,86,37,10,-39,16,-.05,1.21]],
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
  pet:0,lean:0,spot:0,wiggle:0,batSide:0,tilt:.12,curl:0,roll:0,velocity:0,lead:0,hips:0,
  tailLift:-.33,tailSpeed:0,tailTurn:0,ear:0,
  blades:[{slide:0,lift:0},{slide:0,lift:0}],
  ribs:0,waist:0,loin:0,flex:0,compression:0}
}
export function choose(s,mode){
 s.mode=mode;s.age=0;s.flight=null;s.face=cos(s.yaw)>0?1:-1
}
export function call(s,x,y){
 const dx=x-s.x,dy=y-s.y,d=hypot(dx,dy)
 if(d<55)return false
 const angle=atan2(dy,dx)
 const range=min(d-34,560)
 const air=s.height>2||!!(s.flight&&!s.flight.hit)
 const duration=(air?.083:.102)+.085*Math.sqrt(range/560)
 const amplitude=clamp(range/178,.36,1)
 const over=min(34*amplitude,range*.47)
 const speed=min(1.7*over/.112,(range-over)/duration)
 const paws=[0,1,2,3].map(i=>toe(s,i))
 s.mode='follow';s.age=0
 s.flight={paws,x:s.x,y:s.y,dx:dx/d*range,dy:dy/d*range,yaw:s.yaw,
  turn:delta(angle-s.yaw),start:s.pose.slice(),height:s.height,air,side:dx<0?-1:1,
  prep:air?0:s.pose[5]>105?.033:.018,duration,amplitude,over,speed,range,xEnd:x,yEnd:y,more:d-34>560}
 return true
}
// End the approach and begin braking at the same speed. Both planted
// forefeet and hindfeet use the same remaining distance in body space.
function remaining(j,elapsed){
 const {over,speed}=j
 const t=clamp(elapsed/.112)
 return (1-t)**2*(over*(1+2*t)-.112*speed*t)
}
function jump(s,j){
 const u=clamp((s.age-j.prep)/j.duration)
 const landed=max(0,s.age-j.prep-j.duration)
 const f=s.age<j.prep?.13*s.age/j.prep:u<1?mix(j.air?.37:.13,.65,u):.65+.35*clamp(landed/.172)
 const power=j.amplitude
 const {range,over,speed}=j
 const approach=(range-over)*smooth(u)-speed*j.duration*u*u*(1-u)
 const travel=(u<1?approach:range-remaining(j,landed))/range
 const arc=(j.arc||0)*sin(PI*u)**2/range
 s.x=j.x+j.dx*travel-j.dy*arc;s.y=j.y+j.dy*travel+j.dx*arc
 s.yaw=j.yaw+j.turn*smooth(s.age/(j.prep+.63*j.duration))
 s.height=j.height*(1-u)+4*u*(1-u)*power*(j.air?19:36)
 const pose=keyPose(f)
 const blend=smooth(s.age/(j.air?.041:.048))
 s.pose=pose.map((v,i)=>mix(j.start[i],mix(stand[i],v,.44+.56*power),blend))
 // Ease into the planted forefoot position instead of snapping to it
 // when a short jump has less braking distance than a long one.
 const contact=smooth((u-.66)/.34)
 s.pose[6]=mix(s.pose[6],31+over,contact)
 s.pose[7]=mix(s.pose[7],10,contact)
 // Root advances over the forefeet during the first half of the recoil.
 if(u===1){
  s.pose[6]=31+remaining(j,landed)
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
 let anticipation=0
 const previous=s.yaw
 const running=s.mode==='run',carry=s.mode==='carry',hunt=s.mode==='hunt'
 const bounce=hunt?7*sin(31*s.age)*smooth(s.age/.2):0
 s.wiggle+=(bounce-s.wiggle)*(1-exp(-dt*30))
 let gait=0
 if(s.flight){
  anticipation=clamp(s.flight.turn,-1,1)*(1-smooth(s.age/.113))
  jump(s,s.flight)
 }
 else{
  if(s.mode==='nap'&&s.age>2.6)choose(s,'sleep')
  const moving=running||carry||s.mode==='walk'
  if(s.mode==='follow'&&s.age>3.1)choose(s,'sit')
  if(['roll','stretch'].includes(s.mode)&&s.age>2.65)choose(s,'sit')
  if(s.mode==='wash'&&s.age>3.9)choose(s,'sit')
  const sit=['sit','wash','nap'].includes(s.mode)
  const rest=['sleep','lie','roll'].includes(s.mode)
  if(moving&&abs(s.x)>bounds&&s.x*s.face>0)s.face*=-1
  const aim=hunt?s.huntAngle:carry?atan2(s.carrySlope,s.face):s.mode==="catch"?-PI/2+.34*s.face:moving?atan2(clamp(-.26-s.y/120,-.7,.65),s.face)
   :sit||rest||s.mode==='stretch'?(s.face<0?-2.28:-.86):s.yaw
  const turn=delta(aim-s.yaw)
  anticipation=clamp(turn*1.3,-1,1)
  const rate=hunt||s.mode==="catch"?clamp(turn*12,-8,8):clamp(turn*6,-4.8,4.8)*smooth(s.age/.105)
  s.yaw+=rate*dt
  const distance=moving?(running?216:carry?78*smooth(((s.trip||1.85)-s.age)/.42):89)*smooth(s.age/.34)*max(0,cos(turn))*dt:0
  s.x+=cos(s.yaw)*distance;s.y+=sin(s.yaw)*distance
  const stride=running?108:68
  s.phase=(s.phase+(distance+abs(rate)*dt*18)/stride)%1
  gait=clamp((distance/dt+abs(rate)*22)/65)
  const target=(s.mode==="catch"?holding:sit?sitting:rest?lying:stand).slice()
  if(hunt){
   target[1]=49;target[3]=32;target[5]=58;target[6]=47;target[10]=-.15;target[11]=.38
  }
  if(carry){
   target[5]=78-20*smooth((s.age-(s.trip||1.85)+.43)/.43);target[10]=-.21;target[11]=.91
  }
  if(moving){
   const wave=2*PI*s.phase
   target[1]+=2.6*sin(2*wave-.7)*gait
   target[3]-=2.3*sin(2*wave)*gait
   target[5]+=1.25*cos(2*wave-.45)*gait
   if(running){
    const u=clamp((s.phase-.52)/.39)
    s.height=sin(PI*u)**2*gait*14
    target[11]=.55
   }
  }
  if(s.mode==='wash'){
   const k=smooth(s.age/.52)*smooth((3.9-s.age)/.6)
   target[5]-=(22+6*sin(10*s.age))*k
   target[10]-=.54*k
  }
  if(s.mode==='nap'){
   const k=sin(PI*s.age/2.6)**2
   target[5]+=8*k;target[10]+=.38*k
   for(let i=0;i<12;i++)target[i]=mix(target[i],lying[i],smooth((s.age-1.6)/1))
  }
  if(s.mode==='sleep'){
   const dream=max(0,sin(s.age*1.7))**8
   target[11]+=.23*dream*sin(s.age*19)
   target[8]+=6*dream*sin(s.age*12)
  }
  if(s.mode==='stretch'){
   const k=smooth(s.age/.85)*(1-smooth((s.age-1.6)/.85))
   target[1]+=k*15;target[3]-=k*24;target[5]-=k*37;target[6]+=k*33
  }
  if(!running)s.height*=exp(-dt*20)
  s.pet*=exp(-dt*(2.7-(s.trust||0)))
  target[5]+=s.pet*(s.spot===1?10:-4)
  target[1]+=s.pet*(s.spot===-1?11:0)
  target[10]+=.22*s.pet
  target[5]+=1.2*sin(s.clock*2.7)
  const k=1-exp(-dt*(moving?19:s.mode==="catch"?13:7))
  s.pose=s.pose.map((v,i)=>mix(v,target[i],k))
 }
 const lag=1-exp(-dt*12)
 s.tailSide+=lag*(-s.face-s.tailSide)
 s.turn+=lag*(clamp(delta(s.yaw-previous)/dt*.11,-.68,.68)-s.turn)
 const sit=s.mode==='sit'
 // Eyes lead, then the shoulders. The hips and tail oppose the turn.
 s.lead+=(anticipation-s.lead)*(1-exp(-dt*29))
 s.hips+=(s.turn-s.hips)*(1-exp(-dt*14))
 s.tailTurn+=(s.hips-s.tailTurn)*(1-exp(-dt*8))
 const idle=sit?smooth(s.age/1.1):0
 const glance=idle*.16*sin(2.6*s.clock)*max(0,cos(.98*s.clock))**4
 const look=sit?-s.face*.48+glance:s.flight?-.45*cos(s.yaw):-.24*cos(s.yaw)
 s.head+=(look+.53*s.lead+.13*s.turn-s.head)*(1-exp(-dt*22))
 s.ear+=(abs(s.lead)-s.ear)*lag
 // Exact critically damped response, including interruptions in mid-air.
 const w=s.flight?49:17,err=s.tailLift-s.pose[11],v=s.tailSpeed+w*err
 s.tailLift=s.pose[11]+(err+dt*v)*exp(-w*dt)
 s.tailSpeed=(s.tailSpeed-w*dt*v)*exp(-w*dt)
 s.tilt+=lag*(s.pet*s.lean*.32+(sit?-.14*s.face:.09*s.turn+.04*sin(s.phase*PI*2)*gait)-s.tilt)
 s.curl+=lag*((s.mode==='sleep'?1:0)-s.curl)
 const rolling=s.mode==='roll'
 const rollTarget=rolling?2*PI*smooth((s.age-.32)/1.79):0
 s.roll+=delta(rollTarget-s.roll)*(1-exp(-dt*(rolling?32:15)))
 s.roll=delta(s.roll)
 s.yawn=s.mode==='nap'?sin(PI*clamp((s.age-.3)/1.5))**2:0
 s.step+=lag*(gait-s.step)
 s.velocity+=lag*((running?1:0)-s.velocity)
 articulate(s,dt)
}
export function toe(s,i){
 if(s.flight&&s.age===0)return s.flight.paws[i].slice()
 const front=i<2,side=i%2?1:-1
 const k=front?6:8
 const run=s.velocity
 const f=(1+s.phase+[0,.5-.46*run,-.24+.1*run,.26-.36*run][i])%1
 const contact=.63-.25*run
 const u=clamp((f-contact)/(1-contact))
 const length=68+40*run
 const move=(contact/2-f+smooth(u))*length
 const lift=sin(PI*u)**2*(11+7*run)*(1+.23*cos(PI*u))
 const effort=s.flight?0:s.step
 // The leading paw reaches the mark first. Its partner folds under
 // the chest and catches the weight just after touchdown.
 const trail=front&&side===s.flight?.side
  ?smooth(s.age/.062)*(1-smooth((s.age-s.flight.prep-s.flight.duration+.017)/.079))*s.flight.amplitude:0
 const foot=[s.pose[k]+move*effort-41*trail,side*(front?14:17),s.pose[k+1]+lift*effort+31*trail]
 if(front&&s.mode==="catch"){
  if(s.batSide===side){
   const bat=smooth((s.age-1.19)/.29)
   foot[0]+=17*bat;foot[1]-=side*bat*29;foot[2]+=13*sin(PI*bat)
  }
  const close=smooth(s.age/.25)
  foot[1]+=side*close*(9+1.5*sin(s.age*6))
  foot[0]+=side*close*3*cos(s.age*6)
 }
 if(i===0&&s.mode==='wash'){
  const k=smooth(s.age/.5)*smooth((3.9-s.age)/.55)
  foot[0]=mix(foot[0],52,k);foot[2]=mix(foot[2],65+8*cos(10*s.age),k)
 }
 // The hind paw opposite the leading forepaw swings through first.
 // Both feet approach the floor on an arc, then stay fixed in world space.
 if(!front && s.flight){
  const j=s.flight,elapsed=s.age-j.prep-j.duration
  const delay=side===j.side?0:.023
  const duration=.077+.024*j.amplitude
  const swing=clamp((elapsed-delay)/duration)
  const plant=smooth(swing)
  const power=j.amplitude*smooth((s.age-j.prep)/(.6*j.duration))
  const stretch=1-smooth((elapsed-.008)/.088)
  const back=mix(s.pose[8],-90,power*stretch)
  foot[0]=mix(back,-32+remaining(j,elapsed),plant)
  foot[2]=mix(s.pose[9],10,plant)+power*6*sin(PI*swing)**2
  foot[1]*=1-.7*power*stretch*(1-plant)
 }
 // Preserve each offset from the old pose during a redirect, even
 // when the new leading leg was tucked away a frame ago.
 if(s.flight&&s.age<.052){
  const from=s.flight.paws[i],fade=1-smooth(s.age/.052)
  foot[0]+=(from[0]-s.flight.start[k])*fade
  foot[1]=mix(foot[1],from[1],fade)
  foot[2]+=(from[2]-s.flight.start[k+1])*fade
 }
 return foot
}

// Follow each forepaw independently. This is a one-way constraint:
// moving a scapula must never shift a planted toe.
function articulate(s,dt){
 const active=smooth((s.pose[5]-46)/24)*(1-smooth((s.pose[5]-98)/18))
 const air=smooth(s.height/23)
 const response=1-exp(-dt*38)
 let balance=0
 for(let i=0;i<2;i++){
  const [x,,z]=toe(s,i),blade=s.blades[i]
  const stride=clamp((x-31)/23,-1,1)
  const fold=smooth((z-10)/14)
  const load=(1-fold)*(1-air)*(1-stride*stride)*s.step
  const forward=active*(stride*8-2.5*fold)
  const lift=active*(6*fold+3*load-2*stride)
  blade.slide+=response*(forward-blade.slide)
  blade.lift+=response*(lift-blade.lift)
  balance+=(i?1:-1)*(load-fold*.48)
 }
 // Propagate the transfer of weight through the rib cage and lumbar
 // spine with different relaxation times. Keep all filters on redirects.
 const shift=active*balance*(1-air)*3.6
 s.ribs+=(6*s.lead+shift-s.ribs)*(1-exp(-dt*32))
 s.waist+=(s.ribs-4*s.turn-s.waist)*(1-exp(-dt*20))
 s.loin+=(s.waist-5*s.hips-s.loin)*(1-exp(-dt*14))
 const load=smooth((55-s.pose[3])/14)*active
 s.compression+=(load-s.compression)*(1-exp(-dt*37))
 const reach=smooth((-s.pose[8]-41)/29)
 const curve=6*s.compression-4*reach+2.4*s.step*sin(4*PI*s.phase-.95)
 s.flex+=(curve-s.flex)*(1-exp(-dt*24))
}
