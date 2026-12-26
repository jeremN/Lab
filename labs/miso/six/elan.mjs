const {sin,cos,min,max,PI}=Math
const clamp=x=>min(1,max(0,x))
const smooth=x=>x*x*(3-2*x)

// The leading front pad lands at 96%, its partner at 0%. Rear pads take the load
// 14% of a cycle later, then release at 54%. The spine leads the rebound.
export function bound(phase,run){
 const flight=clamp((phase-.54)/.42)
 const air=4*flight*(1-flight)*run
 const load=sin(PI*clamp(phase/.54))**2*run
 return {height:air*30,load,air}
}

// Build one continuous chain. Blending absolute vertex positions between
// left and right resting poses used to flatten the tail on every turn.
export function followTail(M,mix,g,seat,t,air){
 const {sit,rest,walk,run}=mix
 const moving=walk+run
 const base=180
 let x=M[base+3]-67*M[base]+74*M[base+2]
 let y=M[base+7]-67*M[base+4]+74*M[base+6]
 let z=M[base+11]-67*M[base+8]+74*M[base+10]
 const step=13-3.9*sit
 const travel=g.jump?1.32*g.jump.air:clamp(g.speed/195)
 for(let i=0;i<10;i++){
  const bind=-67-13*i,k=base+i*12
  const wave=sin(3*t-i*.38)
  const pitch=sit*(i<3?-.29:.016+.043*wave)+rest*(i<2?-.2:.022*wave)
   +moving*(.28+1.48*sin(.205*i)-.41*travel-.23*air+.11*wave-.22*Math.abs(g.tail[i]))
  const yaw=sit*(seat> -1?-1:1)*(-.63+.60*cos(i*.51)+.09*wave)
   +rest*(.36*i+.08*wave)+moving*(.18*wave-.9*g.tail[i]+.012*i)
  const a=cos(pitch),b=sin(pitch),c=cos(yaw),d=sin(yaw)
  M[k]=a*c;M[k+1]=-d;M[k+2]=b*c;M[k+3]=x-bind*a*c-74*b*c
  M[k+4]=a*d;M[k+5]=c;M[k+6]=b*d;M[k+7]=y-bind*a*d-74*b*d
  M[k+8]=-b;M[k+9]=0;M[k+10]=a;M[k+11]=z+bind*b-74*a
  x-=step*a*c;y-=step*a*d;z+=step*b
 }
}

// Keep the face and pelvis rigid. Compress above the planted pads, then
// lift the whole rig, including eyes, during the unsupported part of a stride.
export function spring(M,g,mix,seat,t){
 const {air,height,load}=bound(g.phase,mix.run)
 const moving=mix.walk+mix.run
 const nod=sin(g.phase*2*PI)
 const crouch=g.jump?g.jump.squash*13:load*7
 if(g.jump){
  M[35]-=g.jump.reach*21
  M[23]-=g.jump.reach*6
  M[11]+=g.jump.air*10
  M[191]+=g.jump.air*10
 }
 // Draw the chin over the chest. Keep the snout rigid throughout the stride.
 M[27]-=moving*16-air*5
 M[15]-=moving*4
 M[3]+=moving*6
 M[183]+=moving*6
 M[311]-=moving*4
 M[11]-=crouch
 M[23]-=crouch*1.25
 M[35]+=moving*6-crouch*.76+nod*mix.walk*1.5
 for(const i of [25,26,27])M[12*i+11]-=crouch
 M[191]-=crouch
 followTail(M,mix,g,seat,t,g.jump?.air??air)
 return height
}

export function approach(g,dt,delta,pace){
 const steer=clamp(1-Math.abs(delta)/1.52)
 const desired=pace*smooth(steer)
 g.speed+=max(-850*dt,min(680*dt,desired-g.speed))
 return g.speed*max(0,cos(delta))
}
