// Centimetres in rig space. Each pad keeps its touchdown point in world
// coordinates until lift-off. The walk and run buttons move the rig across the floor.
const {sin,cos,hypot,min,max,PI,atan2}=Math
const smooth=x=>x*x*(3-2*x)
export const depth=215/Math.hypot(600,215)
export function gait(){
 return {tail:new Float32Array(10),pads:[],phase:0,x:0,y:0,speed:0,bend:0}
}
function move(M,k,x,y,z){
 return [0,4,8].map(i=>M[k+i]*x+M[k+i+1]*y+M[k+i+2]*z+M[k+i+3])
}
// Map the bind segment onto an articulated segment in the sagittal plane.
function bone(M,k,x,y,z,X,Y,Z,a,w){
 const c=cos(a),s=sin(a)
 const pose=[c,0,-s,X-x*c+z*s,0,1,0,Y-y,s,0,c,Z-x*s-z*c]
 for(let j=0;j<12;j++)M[k+j]+=w*(pose[j]-M[k+j])
}
export function plant(g,M,angle,mix,dt){
 const weight=mix.walk+mix.run,run=mix.run/max(weight,.001)
 if(weight<.02){g.pads=[];return}
 const c=cos(angle),s=sin(angle),period=.94-.4*run
 const stance=.62-.22*run,reach=min(29,(g.forward??g.speed)*period*stance*.5)
 const effort=g.effort??1
 for(let i=0;i<4;i++){
  const front=i<2,side=i%2?-1:1
  const inset=5*weight
  const X=front?43-inset:-47+inset,Y=side*(front?16:20),A=front?36:-43,K=front?25:-28
  // Circular offsets avoid dragging the rear pair through half a stride.
  const phase=(1+g.phase+[0,.5-.46*run,-.25+.11*run,.25-.35*run][i])%1
  const ground=phase<stance
  const local=(u,v)=>[g.x+c*u-s*v,g.y+s*u+c*v]
  // Aim ahead during swing so the toe slows before contact.
  const remaining=ground?0:period*(1-phase)
  const target=local(X+reach+(g.forward??g.speed)*remaining,Y)
  let pad=g.pads[i]
  if(!pad){
   const [x,y]=local(X+reach*(1-2*min(1,phase/stance)),Y)
   pad=g.pads[i]={x,y,from:[x,y],ground}
  }
  if(!ground&&pad.ground)pad.from=[pad.x,pad.y]
  const u=max(0,(phase-stance)/(1-stance))
  if(!ground||!pad.ground){
   const k=ground?1:smooth(u)
   pad.x=pad.from[0]+(target[0]-pad.from[0])*k
   pad.y=pad.from[1]+(target[1]-pad.from[1])*k
  }
  pad.ground=ground
  const dx=pad.x-g.x,dy=pad.y-g.y
  let px=c*dx+s*dy,py=c*dy-s*dx
  let lift=sin(PI*u)**2*effort,pz=10+lift*(7+8*run)
  if(g.effort!==undefined){
   px=X+(px-X)*effort
   py=Y+(py-Y)*effort
  }
  if(g.jump){
   const {air,reach}=g.jump
   px=X+(front?24*reach:-16*air)
   py=Y+side*reach*4
   pz=10+(front?air*11:air*14)
  }
  // Limit reach on an abrupt touch reversal.
  px=max(X-36,min(X+36,px));py=max(Y-10,min(Y+10,py))
  const [bx,by,bz]=move(M,front?12:0,A,0,front?69:66)
  const ax=bx+(px-X)*.21,ay=by+Y,az=bz-(front?4:0)+lift*3
  const vx=px-ax,vz=pz-az,d=max(.01,hypot(vx,vz))
  const l1=hypot(K-A,28),l2=hypot(X-K,28)
  const along=(l1*l1-l2*l2+d*d)/(2*d)
  const bend=(front?-1:1)*Math.sqrt(max(0,l1*l1-along*along))
  const kx=ax+(along*vx-bend*vz)/d,kz=az+(along*vz+bend*vx)/d
  const k=36+i*36
  bone(M,k,A,Y,66,ax,ay,az,atan2(kz-az,kx-ax)-atan2(-28,K-A),weight)
  bone(M,k+12,K,Y,38,kx,(ay+py)/2,kz,atan2(pz-kz,px-kx)-atan2(-28,X-K),weight)
  bone(M,k+24,front?43:-47,Y,10,px,py,pz,-lift*.37*sin(2*PI*u),weight)
 }
}
