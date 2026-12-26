import {foot} from './appuis.mjs?v=90'
const {sin,cos,exp,atan2,hypot,min,max,PI}=Math
// Bind pivots shared by Blender, the skin and the runtime solver.
export const bones=[]
function joint(name,parent,x,y,z){bones.push({name,parent,p:[x,y,z]})}
joint('Bassin',-1,-43,0,66)
joint('Reins',0,-14,0,64)
joint('Thorax',1,12,0,64)
joint('Garrot',2,36,0,69)
joint('Nuque',3,51,0,82)
export const head=5
joint('Crane',4,65,0,93)
for(const side of [1,-1])joint('Oreille'+side,head,61,24*side,117)
for(let i=0;i<4;i++){
 const y=(i<2?16:20)*(i%2?-1:1),root=bones.length
 const points=i<2?[[36,66],[25,38],[38,24],[43,10]]:[[-43,66],[-28,38],[-42,24],[-47,10]]
 const names=i<2?['Epaule','Coude','Poignet','Main']:['Hanche','Genou','Jarret','Pied']
 points.forEach(([x,z],k)=>joint(names[k]+i,k?root+k-1:i<2?3:0,x,y,z))
}
for(let i=0;i<12;i++)joint('Queue'+i,i?23+i:0,-67-11*i,0,74)

// Rigid transforms about each anatomical pivot. Poses are composed from
// angles and targets before skinning, never by interpolating matrices.
function put(M,i,x,y,z,pitch=0,yaw=0,roll=0){
 const [a,b,c]=bones[i].p,k=i*12
 const C=cos(yaw),S=sin(yaw),p=cos(pitch),q=sin(pitch),r=cos(roll),s=sin(roll)
 M[k]=C*p;M[k+1]=-S*r-C*q*s;M[k+2]=S*s-C*q*r
 M[k+4]=S*p;M[k+5]=C*r-S*q*s;M[k+6]=-C*s-S*q*r
 M[k+8]=q;M[k+9]=p*s;M[k+10]=p*r
 M[k+3]=x-a*M[k]-b*M[k+1]-c*M[k+2]
 M[k+7]=y-a*M[k+4]-b*M[k+5]-c*M[k+6]
 M[k+11]=z-a*M[k+8]-b*M[k+9]-c*M[k+10]
}
export function point(M,i,[x,y,z]){
 const k=12*i
 return [0,4,8].map(j=>x*M[k+j]+y*M[k+j+1]+z*M[k+j+2]+M[k+j+3])
}
function limb(M,i,root,toe){
 const [x,y,z]=root,[tx,ty,tz,roll]=toe
 const front=i<2,sign=front?-1:1
 const base=8+4*i
 // Separate carpus/hock and elbow/knee. Fold the upper joint towards
 // the belly, keeping it inside the trunk in compressed poses.
 const lift=max(0,tz-10)
 const wx=tx+sign*(5+.25*lift),wz=tz+min(14,max(3,(z-tz)*.27))
 const dx=wx-x,dz=wz-z,d=max(.01,hypot(dx,dz))
 const bend=min(15,Math.sqrt(max(0,24**2-d*d*.25)))*sign
 const kx=x+.61*dx-bend*dz/d,kz=z+.61*dz+bend*dx/d
 const path=[root,[kx,(y+ty)*.5,kz],[wx,ty,wz],toe]
 for(let j=0;j<3;j++){
  const [a,b,c]=path[j],[u,,v]=path[j+1]
  const [A,,B]=bones[base+j].p,[U,,V]=bones[base+j+1].p
  put(M,base+j,a,b,c,atan2(v-c,u-a)-atan2(V-B,U-A))
 }
 put(M,base+3,tx,ty,tz,roll)
}
const still={wind:0,land:0,rear:0,lag:0,reach:0,air:0,height:0,steer:0}
export function solve(M,g,mix,angle,seat,t,dt,gesture={}){
 const {stretch=0,roll=0,curl=0}=gesture
 const {sit,rest,walk,run}=mix,moving=walk+run
 const f=run/max(.001,moving),phase=2*PI*g.phase
 const j=g.jump||still
 const line=j.stretch||0
 const side=seat< -1?1:-1
 const step=walk*g.effort,fast=run*g.effort
 const arc=max(0,min(1,(g.phase-.54)/.42))
 const fly=4*arc*(1-arc)*fast
 const load=sin(PI*min(1,g.phase/.54))**2*fast
 const breath=sin(t*2.35)
 const rearZ=32*sit+32*rest+12*stretch+moving*62+2*step*sin(phase*2)-10*j.wind+10*j.lag-10*j.rear-7*load
 const frontZ=(82+breath)*sit+32*rest+moving*65-22*stretch-2*step*sin(phase*2)-5*j.wind-18*j.land-9*j.reach-9*load
 const hx=-14*sit-39*rest-36*moving-5*j.wind-9*line
 const sx=21*sit+28*rest+31*moving+8*line+10*stretch
 const sway=2.3*step*sin(phase)+g.bend*6
 for(let i=0;i<=3;i++){
  const u=[0,.37,.7,1][i]
  const hump=sin(PI*u)*(4*moving+3*load-9*line)
  put(M,i,hx+(sx-hx)*u,sway*(1-1.6*u),rearZ+(frontZ-rearZ)*u+hump,
   sit*.76+moving*atan2(frontZ-rearZ,sx-hx)*.6,(u-.5)*g.bend*.55,.035*step*cos(phase+i*.8))
 }
 const aim=side*.53*sit-.24*cos(angle)*moving+.62*g.bend+j.steer-.45*rest+.77*curl
 g.look+=(aim-g.look)*(1-exp(-dt*15))
 const x=31*sit+60*rest+52*moving+12*line+15*stretch
 const z=(124+breath)*sit+43*rest+94*moving-31*stretch-5*j.wind-16*j.land-16*j.reach+1.6*step*sin(phase*2-.6)-5*load
 const tilt=.16*side*sit+.10*g.bend+.045*step*sin(phase-.4)
 const pitch=.035*step*cos(phase*2)-.22*j.reach+.11*j.wind+.29*stretch-.14*rest
 put(M,4,(x+sx)/2,0,(z+frontZ)/2,pitch*.5,g.look*.5)
 put(M,head,x,-sway*.5,z,pitch,g.look,tilt)
 for(const i of [6,7]){
  const pivot=point(M,head,bones[i].p)
  const flick=.1*max(0,cos(t*1.35+i))**36
  put(M,i,...pivot,pitch-.13*j.air+.075*j.land,g.look,tilt+(i===6?-1:1)*flick)
 }
 if(moving<.02||g.jump)g.pads=[]
 for(let i=0;i<4;i++){
  const front=i<2,sign=i%2?-1:1
  const p=foot(g,i,angle,f)
  const ext=front?32*j.reach+31*stretch:-26*j.air+10*j.lag
  const lift=front?8*j.air:16*j.lag+6*j.air
  const toe=[moving*(p[0]+ext)+sit*(front?31:1)+rest*(front?61:-20),
   moving*p[1]+sign*(sit*14+rest*18),10+moving*(p[2]-10+lift),moving*p[3]-.24*j.air]
  const drive=(p[0]-(front?35:-35))*.26*moving
  limb(M,i,[(front?sx:hx)+drive,sign*(front?16:19)+sway*(front?-.6:1),
   (front?frontZ:rearZ)-3+step*sign*2*cos(phase)],toe)
 }
 let [X,Y,Z]=point(M,0,[-67,0,74])
 let trail=g.bend+j.steer
 for(let i=0;i<12;i++){
  g.tail[i]+=(trail-g.tail[i])*(1-exp(-dt*32))
  trail=g.tail[i]
  const wave=sin(2.8*t-.32*i)
  const a=sit*(i<3?-.36:.025*wave)+rest*(i<3?-.7:.03*wave)+
   moving*(.35+1.38*sin(.173*i)-.2*step-.53*fast-.82*j.air+.095*wave-.22*j.reach-.19*Math.abs(trail))
  const b=sit*side*(-.7+.66*cos(.45*i))+rest*.31*i+moving*(.18*wave-trail)
  put(M,24+i,X,Y,Z,-a,b)
  X-=11*cos(a)*cos(b);Y-=11*cos(a)*sin(b);Z+=11*sin(a)
 }
 // Bend the chain about the sleeping pose, keeping each bone rigid.
 // Roll the whole skeleton around its long axis, including the eyes.
 if(curl||roll){
  const c=cos(roll),s=sin(roll)
  for(let i=0;i<bones.length;i++){
   const k=i*12,[x,y]=point(M,i,bones[i].p)
   const theta=x*.014*curl,a=cos(theta),b=sin(theta)
   for(let h=0;h<4;h++){
    const u=M[k+h],v=M[k+h+4]
    M[k+h]=a*u-b*v;M[k+h+4]=b*u+a*v
   }
   if(curl){
    const R=1/(.014*curl)
    M[k+3]+=(R-y)*b-(a*x-b*y)
    M[k+7]+=(1-a)*R-b*x-18*curl
   }
   for(let h=0;h<4;h++){
    const u=M[k+h+4],v=M[k+h+8]
    M[k+h+4]=c*u-s*v;M[k+h+8]=s*u+c*v
   }
   M[k+7]+=57*s
   M[k+11]+=52*(1-c)
   // Transport the next pivot along its parent instead of bending the
   // distance between them when the kitten curls up.
   if(curl&&i>24){
    const p=bones[i].p,tip=point(M,i-1,p),base=point(M,i,p)
    for(let d=0;d<3;d++)M[k+3+d*4]+=tip[d]-base[d]
   }
  }
 }
 return j.height+26*fly
}
