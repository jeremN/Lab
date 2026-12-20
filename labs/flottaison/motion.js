import {attitude,level} from './sea.js'
import {capacity,load,connected,weather} from './drift.js'
import {weatherLight} from '../shared/lab.js'

const step=4.65
const clamp=(x,limit)=>Math.max(-limit,Math.min(limit,x))

// Semi-implicit integration, split even on a slow renderer. Deck motion is purely
// cosmetic. Link failure is resolved in drift.js on a watch, never per frame.
function integrate(bodies,lines,h){
 for(const b of bodies){
  b.vx+=h*((b.tx-b.x)*13*b.inv-b.vx*4.3)
  b.vz+=h*((b.tz-b.z)*13*b.inv-b.vz*4.3)
  b.vy+=h*((b.ty-b.y)*83*b.inv-b.vy*10)
  b.pitchRate+=h*((b.rx-b.pitch)*67*b.inv-b.pitchRate*9)
  b.rollRate+=h*((b.rz-b.roll)*67*b.inv-b.rollRate*9)
  b.spin+=h*((b.ry-b.yaw)*12*b.inv-b.spin*4)
 }
 for(const line of lines){
  const {a,b}=line
  const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z
  const length=Math.hypot(dx,dy,dz)
  const stretch=Math.max(0,length-step)
  line.tension=Math.min(1,stretch*3.3)
  if(!stretch)continue
  const speed=((b.vx-a.vx)*dx+(b.vy-a.vy)*dy+(b.vz-a.vz)*dz)/length
  const impulse=h*Math.max(0,stretch*36+speed*2)/length
  a.vx+=dx*impulse*a.inv;a.vy+=dy*impulse*a.inv;a.vz+=dz*impulse*a.inv
  b.vx-=dx*impulse*b.inv;b.vy-=dy*impulse*b.inv;b.vz-=dz*impulse*b.inv
 }
 for(const b of bodies){
  b.x+=h*b.vx;b.y+=h*b.vy;b.z+=h*b.vz
  b.pitch+=h*b.pitchRate;b.roll+=h*b.rollRate;b.yaw+=h*b.spin
 }
 // Circular fenders. Correct overlap in proportion to inverse mass, then
 // dissipate the incoming normal component without cancelling lateral drift.
 for(let i=1;i<bodies.length;i++)for(let j=0;j<i;j++){
  const a=bodies[i],b=bodies[j],dx=b.x-a.x,dz=b.z-a.z
  if(dx*dx+dz*dz>=3.96**2)continue
  const d=Math.hypot(dx,dz),nx=d?dx/d:1,nz=d?dz/d:0
  const shift=(3.96-d)/(a.inv+b.inv)
  const impact=Math.max(0,(a.vx-b.vx)*nx+(a.vz-b.vz)*nz)
  const impulse=1.18*impact/(a.inv+b.inv)
  a.x-=nx*shift*a.inv;a.z-=nz*shift*a.inv
  b.x+=nx*shift*b.inv;b.z+=nz*shift*b.inv
  a.vx-=nx*impulse*a.inv;a.vz-=nz*impulse*a.inv
  b.vx+=nx*impulse*b.inv;b.vz+=nz*impulse*b.inv
  a.splash=b.splash=Math.min(1,.26+impact*.42)
 }
}

// One bounded field for all decks and boats. Red is hull proximity, green
// is the wake, blue is lighthouse glow and alpha is a breaking bow wave.
function stamp(image,span,x,z,radius,channel,amount){
 const {data,width:n}=image
 const scale=n/span,cx=n/2+x*scale-.5,cz=n/2+z*scale-.5,r=radius*scale
 const x0=Math.max(0,Math.ceil(cx-r)),x1=Math.min(n-1,cx+r)
 for(let j=Math.max(0,Math.ceil(cz-r));j<=Math.min(n-1,cz+r);j++){
  for(let i=x0;i<=x1;i++){
   const d=(i-cx)**2+(j-cz)**2
   if(d>=r*r)continue
   const index=4*(j*n+i)+channel
   const value=Math.min(255,255*amount*(1-Math.sqrt(d)/r))
   if(value>data[index])data[index]=value
  }
 }
}
function wake(image,span,boat){
 const {x,z}=boat.position,heading=boat.rotation.y
 const dx=Math.cos(heading),dz=-Math.sin(heading)
 for(let j=0;j<13;j++){
  const back=j*.24,spread=.2+.32*back
  for(const side of [-1,1]){
   stamp(image,span,x-back*dx+side*spread*dz,z-back*dz-side*spread*dx,.48+.1*back,1,1.36-j*.103)
  }
 }
}

// Spray is a single draw call. Each droplet rises and falls from its own
// waterline sample. Reduced-motion mode skips the entire particle pass.
function spray(T,scene,small){
 const limit=small?96:320
 const geo=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(limit*3),3)
 geo.setAttribute('position',positions)
 const cloud=new T.Points(geo,new T.PointsMaterial({color:0xe1faf7,size:small?1.65:2.2,sizeAttenuation:false,transparent:true,opacity:.68,depthWrite:false}))
 cloud.frustumCulled=false;scene.add(cloud)
 return (bodies,t,storm,still)=>{
  let n=0
  if(!still)for(const b of bodies){
   const force=Math.min(1,b.splash+.65*storm**2+Math.abs(b.vy)*.38)
   if(force<.24)continue
   for(let j=0;j<force*limit/Math.max(4,bodies.length);j++){
    const age=(t*1.72+j*.618+b.id*.37)%1
    const a=3.54+j*2.39+Math.floor(t*1.72+j*.618+b.id*.37)*.68
    const r=1.93+age*(.46+.47*force)
    positions.setXYZ(n++,b.x+r*Math.sin(a)+storm*age*.33,b.surface+.08+age*(1-age)*force*(2.2+j%3),b.z+r*Math.cos(a))
    if(n===limit)break
   }
   if(n===limit)break
  }
  cloud.visible=n>0;geo.setDrawRange(0,n)
  if(n)positions.needsUpdate=true
 }
}

export function createMotion(T,scene,small){
 const particles=spray(T,scene,small),states=new Map(),lines=new Map()
 function update(g,objects,boats,u,t,dt,still){
  const storm=u.storm.value,swell=u.swell.value,surge=u.surge.value
  u.light.value=weatherLight({night:u.night.value,storm,fog:u.mist.value}).water
  const active=new Set(connected(g)),bodies=[]
  const tilt=clamp(g.docks.reduce((n,p)=>n+(active.has(p)?p.x*load(p):0),0)/(active.size*85),.14)
  const cyclone=u.cyclone.value=Number(weather(g).hurricane)
  const gust=still?0:cyclone*(.26+.2*Math.sin(t*1.72))
  let reach=11
  for(const id of states.keys())if(!objects.has(id))states.delete(id)
  for(const p of g.docks){
   const x=p.x*step+(p.offsetX||0),z=p.z*step+(p.offsetZ||0)
   const draft=load(p)/Math.max(1,capacity(g,p))
   const loose=!active.has(p)
   let b=states.get(p.id)
   const reset=!b||still||dt>1||Math.hypot(x-b.x,z-b.z)>step*1.5
   if(reset)b={id:p.id,x,z,vx:0,vy:0,vz:0,pitchRate:0,rollRate:0,spin:0,splash:0}
   const [heave,rx,rz]=attitude(b.x,b.z,t,swell,1.28,surge)
   const sway=still?0:(loose?.48:.12)*(.44+storm)
   b.tx=x+gust+sway*(Math.sin(.86*t+p.id)+rz)
   b.tz=z+gust*.35+sway*(Math.cos(.71*t+p.id*2)-rx)
   b.surface=level(b.x,b.z,t,swell,surge)
   b.ty=heave+.74-.42*Math.min(1.6,draft)-.024*p.damage
   b.rx=clamp(rx,.32);b.rz=clamp(rz-(loose?0:tilt)-gust*.16,.37)
   b.ry=sway*.34*Math.sin(t*.72+p.id)
   b.inv=1/(1+.58*draft+Number(p.reinforced)*.16)
   b.splash=Math.max(0,b.splash-dt*1.8,b.surface-heave-.13)
   if(reset)Object.assign(b,{y:b.ty,pitch:b.rx,roll:b.rz,yaw:0})
   states.set(p.id,b);bodies.push(b)
  }
  lines.clear()
  for(const link of g.links)if(!link.broken){
   lines.set(link,{a:states.get(link.a),b:states.get(link.b),tension:0})
  }
  const elapsed=still?0:Math.min(.2,dt),steps=Math.ceil(elapsed*60)
  for(let i=0;i<steps;i++)integrate(bodies,lines.values(),elapsed/steps)
  // Keep the harbour crisp when zoomed in but include distant expeditions.
  for(const b of bodies)reach=Math.max(reach,Math.abs(b.x),Math.abs(b.z))
  for(const boat of boats)if(boat.visible)reach=Math.max(reach,Math.abs(boat.position.x),Math.abs(boat.position.z))
  const span=u.span.value=8*Math.ceil((reach+5)/4)
  const field=u.field.value
  field.image.data.fill(0)
  for(const b of bodies){
   const deck=objects.get(b.id).deck
   deck.position.set(b.x,b.y,b.z)
   deck.rotation.set(b.pitch,b.yaw,b.roll)
   deck.updateWorldMatrix(false,false)
   stamp(field.image,span,b.x,b.z,3.4,0,1)
   if(b.id===1)stamp(field.image,span,b.x,b.z,2.4,2,1.34)
   if(b.splash>.06)stamp(field.image,span,b.x,b.z-1.94,1.35,3,b.splash)
  }
  for(const boat of boats)if(boat.visible)wake(field.image,span,boat)
  field.needsUpdate=true
  particles(bodies,t,storm,still)
 }
 return {update,tension:link=>lines.get(link)?.tension||0}
}
