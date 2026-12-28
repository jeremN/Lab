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
 return {x:0,y:0,steer:0,pace:0,bank:0,yaw:-2.28,head:.45,turn:0,mode:'sit',clock:0,age:0,
  pose:sitting.slice(),height:0,phase:0,flight:null,trail:null,face:-1,tailSide:1,step:0,
  pet:0,lean:0,spot:0,wiggle:0,batSide:0,tilt:.12,curl:0,roll:0,rollTwist:0,tailSweep:0,tailTip:0,velocity:0,lead:0,hips:0,
  tailLift:-.33,tailSpeed:0,tailTurn:0,ear:0,
  blades:[{slide:0,lift:0},{slide:0,lift:0}],
  ribs:0,waist:0,loin:0,flex:0,compression:0}
}
export function choose(s,mode){
 if(mode==='roll'&&s.mode==='roll')return
 s.mode=mode;s.age=0;s.flight=null;s.face=cos(s.yaw)>0?1:-1
}
export function call(s,x,y){
 const dx=x-s.x,dy=y-s.y,d=hypot(dx,dy)
 if(d<55)return false
 const angle=atan2(dy,dx)
 const range=d-34
 const air=s.height>2||!!(s.flight&&!s.flight.hit)
 const bounds=Math.max(1,Math.ceil(range/490))
 const turn=delta(angle-s.yaw)
 // Give a reversal enough time to unwind before the landing.
 const duration=.065*smooth((abs(turn)-.45)/2.69)+(air?.083:.102)+.085*Math.sqrt(range/bounds/560)+.165*(bounds-1)
 const amplitude=clamp(range/178,.36,1)
 const over=min(34*amplitude,range*.47)
 const speed=min(1.7*over/.112,(range-over)/duration)
 const paws=[0,1,2,3].map(i=>toe(s,i))
 s.mode='follow';s.age=0
 s.flight={paws,x:s.x,y:s.y,dx:dx/d*range,dy:dy/d*range,yaw:s.yaw,
  turn,entryRate:clamp(s.steer,-6,6),start:s.pose.slice(),height:s.height,air,side:dx<0?-1:1,
  prep:air?0:s.pose[5]>105?.033:.018,duration,amplitude,over,speed,range,bounds}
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
 const cycle=u===1?1:(u*j.bounds)%1
 const f=s.age<j.prep?.13*s.age/j.prep:u<1?mix(j.air?.37:.13,.65,cycle):.65+.35*clamp(landed/.172)
 const power=j.amplitude
 const {range,over,speed}=j
 // Long crossings have a short push-off, a cruising section, then
 // decelerate into the same braking curve as a single short leap.
 const ramp=.22,cruise=1/(1-ramp)
 const path=u<ramp?.5*u*u/ramp:u>1-ramp?1-ramp-.5*(1-u)**2/ramp:u-ramp/2
 const approach=(range-over)*(j.bounds>1?cruise*path:smooth(u))-speed*j.duration*u*u*(1-u)
 const travel=(u<1?approach:range-remaining(j,landed))/range
 const arc=(j.arc||0)*sin(PI*u)**2/range
 s.x=j.x+j.dx*travel-j.dy*arc;s.y=j.y+j.dy*travel+j.dx*arc
 const pivot=j.prep+min(j.duration,.78*j.duration/j.bounds+.05*abs(j.turn)/PI)
 const t=clamp(s.age/pivot)
 s.yaw=j.yaw+j.turn*smooth(t)+j.entryRate*pivot*t*(1-t)**2
 s.height=j.height*(1-u)+4*cycle*(1-cycle)*power*(j.air?19:j.bounds>1?24:32)
 const pose=keyPose(f)
 if(j.bounds>1&&u<1){
  const fold=smooth((cycle-.54)/.38)
  const tuck=keyPose(.13)
  const gather=(u<1-1/j.bounds?fold:0)+(u>=1/j.bounds?1-smooth(cycle/.38):0)
  for(let i=0;i<pose.length;i++)pose[i]=mix(pose[i],tuck[i],gather)
  pose[6]-=14*gather;pose[8]+=19*gather;pose[5]-=5*gather
  const final=smooth((u*j.bounds-j.bounds+.28)/.28)
  pose[11]=mix(.27+.19*cos(2*PI*cycle),pose[11],final)
 }
 const blend=smooth(s.age/(j.air?.041:.048))
 s.pose=pose.map((v,i)=>mix(j.start[i],mix(stand[i],v,.44+.56*power),blend))
 // Ease into the planted forefoot position instead of snapping to it
 // when a short jump has less braking distance than a long one.
 const contact=smooth((1-(1-u)*j.bounds-.66)/.34)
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

 }
}
// Two pushes separated by a short rest on the back. Sample each end
// of the spine independently, before wrapping the root angle.
function rollPhase(t){
 return PI*(smooth((t-.43)/.91)+smooth((t-1.6)/.91))
}
export function tick(s,dt,bounds){
 if(!(dt>0))return
 s.clock+=dt;s.age+=dt
 let anticipation=0
 const previous=s.yaw
 const running=s.mode==='run',carry=s.mode==='carry',hunt=s.mode==='hunt'
 const bounce=hunt?5.8*sin(24*s.age)*smooth(s.age/.15)*(1-.66*smooth((s.age-.39)/.18)):0
 s.wiggle+=(bounce-s.wiggle)*(1-exp(-dt*30))
 let gait=0
 if(s.flight){
  anticipation=clamp(s.flight.turn,-1,1)*(1-smooth(s.age/.113))
  jump(s,s.flight)
  s.steer=delta(s.yaw-previous)/dt
  s.pace=0
 }
 else{
  if(s.mode==='nap'&&s.age>2.6)choose(s,'sleep')
  const moving=running||carry||s.mode==='walk'
  if(s.mode==='follow'&&s.age>3.1)choose(s,'sit')
  if((s.mode==='roll'&&s.age>2.88)||(s.mode==='stretch'&&s.age>2.65))choose(s,'sit')
  if(s.mode==='wash'&&s.age>3.9)choose(s,'sit')
  const sit=['sit','wash','nap'].includes(s.mode)
  const rest=['sleep','lie','roll'].includes(s.mode)
  const patrol=running||s.mode==='walk'
  const leadIn=patrol?min(bounds*.37,running?43:16):0
  if(moving&&abs(s.x)>bounds-leadIn&&s.x*s.face>0)s.face*=-1
  const aim=Number.isFinite(s.social)?s.social:hunt?(s.huntAngle??s.yaw):carry?atan2(s.carrySlope,s.face):s.mode==="catch"?-PI/2+.34*s.face:moving?atan2(clamp(-.26-s.y/120,-.7,.65),s.face)
   :sit||rest||s.mode==='stretch'?(s.face<0?-2.28:-.86):s.yaw
  let turn=delta(aim-s.yaw)
  // Hold the chosen side of a U-turn when the target crosses the rear axis.
  if(patrol&&abs(turn)>2.94&&turn*s.steer<0&&abs(s.steer)>.4)turn-=Math.sign(turn)*2*PI
  anticipation=clamp(turn*1.3,-1,1)
  const fast=hunt||s.mode==='catch'
  const limit=fast?8:running?6.7:4.8
  const wanted=clamp(turn*(fast?12:7),-limit,limit)
  s.steer+=(wanted-s.steer)*(1-exp(-dt*(fast?38:19)))
  const rate=clamp(s.steer,-limit,limit)
  s.yaw+=rate*dt
  const speed=running?295:carry?78*smooth(((s.trip||1.85)-s.age)/.42):89
  const throttle=patrol ? .23+.77*smooth((cos(turn)+.2)/1.2):max(0,cos(turn))
  const goal=moving?speed*smooth(s.age/.34)*throttle:0
  s.pace=patrol?mix(s.pace,goal,1-exp(-dt*(goal<s.pace?18:12))):goal
  const distance=s.pace*dt
  s.x+=cos(s.yaw)*distance;s.y+=sin(s.yaw)*distance
  const stride=running?132:68
  s.phase=(s.phase+(distance+abs(rate)*dt*18)/stride)%1
  gait=clamp((distance/dt+abs(rate)*22)/65)
  const target=(s.mode==="catch"?holding:sit?sitting:rest?lying:stand).slice()
  if(hunt){
   const tense=smooth((s.age-.14)/.41)
   target[1]=49+4*sin(12*s.age)-7*tense;target[3]=32-4*tense;target[5]=58-6*tense;target[6]=47;target[10]=-.15;target[11]=.38
  }
  if(carry){
   target[5]=78-20*smooth((s.age-(s.trip||1.85)+.43)/.43);target[10]=-.21;target[11]=.91
  }
  if(moving){
   const bend=abs(s.bank)
   target[1]-=bend*4;target[3]-=bend*6;target[5]-=bend*5
   const wave=2*PI*s.phase
   target[1]+=2.6*sin(2*wave-.7)*gait
   target[3]-=2.3*sin(2*wave)*gait
   target[5]+=1.25*cos(2*wave-.45)*gait
   if(running){
    // Front pads land at 0 and .06, rears at .34 and .40.
    // Once the last hind foot lifts, extend into a low suspended bound.
    const drive=smooth(distance/dt/265)
    const gather=cos(wave-2.16)*drive
    const u=clamp((s.phase-.68)/.32)
    s.height=sin(PI*u)*drive*11
    target[0]+=6*gather;target[2]-=4*gather
    target[1]+=drive*(4*cos(wave-1.6)-4)
    target[3]-=drive*(6+4*cos(wave-.86))
    target[4]+=drive*6-4*gather
    target[5]-=drive*(7+3*cos(wave-.8))
    target[10]=-.16*drive
    target[11]=.42+.26*cos(wave-.52)
    s.drive=drive
   }
  }
  if(s.mode==='meal'){
   const k=smooth(s.age/.66)*smooth((3.55-s.age)/.65)
   const nibble=sin(s.age*14)*2.1
   target[1]-=5*k;target[2]+=8*k;target[3]-=19*k
   target[4]+=22*k;target[5]-=(47+nibble)*k
   target[6]+=9*k;target[8]-=6*k
   target[10]-=(.73+.032*nibble)*k
   target[11]-=.62*k
   if(s.age>=3.55)choose(s,'sit')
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
   const breath=sin(2.42*s.age)
   target[4]-=10;target[5]+=1.3*breath;target[3]+=1.15*breath
   target[6]-=13;target[8]+=7
   const dream=max(0,sin(s.age*1.7))**8
   target[11]+=.23*dream*sin(s.age*19)
   target[8]+=6*dream*sin(s.age*12)
  }
  if(s.mode==='stretch'){
   const k=smooth(s.age/.85)*(1-smooth((s.age-1.6)/.85))
   target[1]+=k*15;target[3]-=k*24;target[5]-=k*37;target[6]+=k*33
  }
  if(s.nuzzle){
   target[2]+=4*s.nuzzle;target[4]+=11*s.nuzzle
   target[5]+=3*s.nuzzle;target[10]-=.28*s.nuzzle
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
 s.bank+=(clamp(s.steer/6,-1,1)*clamp(s.pace/100)-s.bank)*(1-exp(-dt*13))
 s.tailSide+=lag*(-s.face-s.tailSide)
 s.turn+=lag*(clamp(delta(s.yaw-previous)/dt*.11,-.68,.68)-s.turn)
 const sit=s.mode==='sit'
 // Eyes lead, then the shoulders. The hips and tail oppose the turn.
 s.lead+=(anticipation-s.lead)*(1-exp(-dt*29))
 s.hips+=(s.turn-s.hips)*(1-exp(-dt*14))
 s.tailTurn+=(s.hips-s.tailTurn)*(1-exp(-dt*8))
 const idle=sit?smooth(s.age/1.1):0
 const glance=idle*.16*sin(2.6*s.clock)*max(0,cos(.98*s.clock))**4
 const look=Number.isFinite(s.social)?-.09*s.face:Number.isFinite(s.watch)&&!s.flight&&(s.mode==='sit'||s.mode==='lie'||hunt)?clamp(delta(s.watch-s.yaw),-.81,.81):sit?-s.face*.48+glance:s.flight?-.45*cos(s.yaw):-.24*cos(s.yaw)
 s.head+=(look+.53*s.lead+.13*s.turn-s.head)*(1-exp(-dt*22))
 s.ear+=(abs(s.lead)-s.ear)*lag
 // Exact critically damped response, including interruptions in mid-air.
 const w=s.flight?49:17,err=s.tailLift-s.pose[11],v=s.tailSpeed+w*err
 s.tailLift=s.pose[11]+(err+dt*v)*exp(-w*dt)
 s.tailSpeed=(s.tailSpeed-w*dt*v)*exp(-w*dt)
 s.tilt+=lag*(s.pet*s.lean*.32-.13*s.bank+(sit?-.14*s.face:.09*s.turn+.04*sin(s.phase*PI*2)*gait)-s.tilt)
 s.curl+=lag*((s.mode==='sleep'?1:0)-s.curl)
 // Roll about the ground contact. Store translation in the playfield
 // so both the shadow and touch target follow the body past the half turn.
 if(s.mode==='roll'&&s.age>.36){
  if(!s.rollDir){
   const lateral=s.x*sin(s.yaw)-s.y*cos(s.yaw)
   s.rollDir=abs(lateral)<1?-s.face:lateral>0?-1:1
  }
  const fore=rollPhase(s.age+.07),hind=rollPhase(s.age-.07)
  s.rollTwist=s.rollDir*(fore-hind)*.5
  const target=s.rollDir*(fore+hind)*.5
  const step=clamp(delta(target-s.roll),-6*dt,6*dt)
  s.x+=23*sin(s.yaw)*step
  s.y-=23*cos(s.yaw)*step
  s.roll=delta(s.roll+step)
 }else{
  s.rollTwist*=exp(-dt*15)
  if(abs(s.rollTwist)<1e-5)s.rollTwist=0
  s.rollDir=0
  s.roll-=clamp(s.roll,-6*dt,6*dt)
 }
 if(abs(s.roll)<1e-8)s.roll=0
 const follow=1-exp(-dt*10)
 s.tailSweep+=follow*(sin(s.roll-s.rollTwist)-s.tailSweep)
 s.tailTip+=follow*(s.tailSweep-s.tailTip)
 s.yawn=s.mode==='nap'?sin(PI*clamp((s.age-.3)/1.5))**2:0
 s.step+=lag*(gait-s.step)
 s.velocity+=(1-exp(-dt*20))*((running?(s.drive||0):0)-s.velocity)
 articulate(s,dt)
}
export function toe(s,i){
 if(s.flight&&s.age===0)return s.flight.paws[i].slice()
 const front=i<2,side=i%2?1:-1
 const k=front?6:8
 const run=s.velocity
 // Blend foot positions rather than phase offsets. The latter can
 // reverse the swing in mid-air when the cat brakes for a turn.
 const f=(1+s.phase+[0,.5,-.24,.26][i])%1
 const u=clamp((f-.63)/.37)
 const gallop=(1+s.phase-[0,.06,.34,.40][i])%1
 const swing=clamp((gallop-.28)/.72)
 const reach=sin(2*PI*swing)*sin(PI*swing)
 const move=mix((.315-f+smooth(u))*68,(.14-gallop+smooth(swing))*132-20*reach,run)
 const lift=mix(11*sin(PI*u)**2*(1+.23*cos(PI*u)),
   22*sin(PI*swing)**2*(1+.26*cos(PI*swing)),run)
 const effort=s.flight?0:s.step
 // The leading paw reaches the mark first. Its partner folds under
 // the chest and catches the weight just after touchdown.
 const trail=front&&side===s.flight?.side
  ?smooth(s.age/.062)*(1-smooth((s.age-s.flight.prep-s.flight.duration+.017)/.079))*s.flight.amplitude:0
 const foot=[s.pose[k]+move*effort*(1-.29*side*s.bank)-41*trail,side*(front?14:17),s.pose[k+1]+lift*effort+31*trail]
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
  const cycle=clamp((s.age-j.prep)/j.duration)*j.bounds
  const coil=j.bounds>1&&cycle<j.bounds-1?sin(PI*cycle)**2:1
  const extend=j.bounds>1&&cycle>=j.bounds-1?smooth((cycle-j.bounds+1)/.42):coil
  const back=mix(s.pose[8],-78,power*stretch*extend)
  const tuck=j.bounds>1&&cycle<j.bounds-.5?1-smooth(Math.abs(cycle-Math.round(cycle))*4):0
  foot[0]=mix(back,-32+remaining(j,elapsed),plant)
  foot[2]=mix(s.pose[9],10,plant)+tuck*10*smooth(cycle*3)+power*6*sin(PI*swing)**2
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
 if(s.roll && !s.flight){
  // The supporting paw folds last and reaches the floor first.
  const bend=front?s.rollTwist:-s.rollTwist
  const local=delta(s.roll+bend)
  const inside=side*local<0
  const fold=smooth((abs(local)-(inside ? .34:.04))/(front?1.08:1.32))
  const kick=sin(s.clock*7+side*1.1+(front?0:2.4))
  foot[0]+=fold*((front?-14:-7)+4*kick)
  foot[1]*=1-.32*fold
  foot[2]+=fold*(front?6+2*kick:4-2*kick)
  // Lift paws clear of the belly, with a staggered hind kick.
  const belly=smooth((abs(local)-.6)/1.82)
  foot[2]-=belly*((front?29:32)+6*kick)
  foot[0]-=belly*(front?14:12)
  foot[1]+=side*belly*6
  const y=foot[1],z=foot[2]-31
  foot[1]=cos(bend)*y-sin(bend)*z
  foot[2]=31+sin(bend)*y+cos(bend)*z
  const c=cos(s.roll),sn=sin(s.roll)
  const lift=max(0,10-(31+sn*foot[1]+c*(foot[2]-31)))
  foot[1]+=sn*lift
  foot[2]+=c*lift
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
 s.ribs+=(6*s.lead+shift+3*s.bank-s.ribs)*(1-exp(-dt*32))
 s.waist+=(s.ribs-4*s.turn-s.waist)*(1-exp(-dt*20))
 s.loin+=(s.waist-5*s.hips-s.loin)*(1-exp(-dt*14))
 const load=smooth((55-s.pose[3])/14)*active
 s.compression+=(load-s.compression)*(1-exp(-dt*37))
 const reach=smooth((-s.pose[8]-41)/29)
 const curve=6*s.velocity*cos(2*PI*s.phase-2.16)+6*s.compression-4*reach+2.4*s.step*sin(4*PI*s.phase-.95)
 s.flex+=(curve-s.flex)*(1-exp(-dt*24))
}
