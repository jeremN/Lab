import {flotsam} from './flotsam.js'
import {shear,waveGLSL,foam as dissipate,propagate} from '../shared/swell.js'
import {weatherFX,waveHeight,shields} from './breaker.js'
import {edgeBit} from './archipelago.js'
import {hullEdge} from './models.js'
import {attitude,level} from './sea.js'
import {connected,weather} from './drift.js'
import {stability,buoyancy} from './stabilite.js'
import {weatherLight} from '../shared/lab.js'

const step=4.65
const clamp=(x,limit)=>Math.max(-limit,Math.min(limit,x))

// A welded island uses a single rigid transform, even for chains and loops.
// Retain each local buoyancy sample to share the load and wave response.
function root(b){
 while(b.parent!==b)b=b.parent
 return b
}
function join(a,b){
 const ra=root(a),rb=root(b)
 if(ra!==rb)rb.parent=ra
 a.weldMask|=edgeBit(a.p,b.p);b.weldMask|=edgeBit(b.p,a.p)
}
function project(group,rotation,offset){
 let mass=0,x=0,y=0,z=0,cx=0,cz=0,spread=0
 let pitch=0,yaw=0,roll=0,vx=0,vy=0,vz=0,pitchRate=0,rollRate=0,spin=0
 for(const b of group){
  const m=1/b.inv
  mass+=m;x+=m*b.x;y+=m*b.y;z+=m*b.z
  cx+=m*b.anchorX;cz+=m*b.anchorZ
  pitch+=m*b.pitch;yaw+=m*b.yaw;roll+=m*b.roll
  vx+=m*b.vx;vy+=m*b.vy;vz+=m*b.vz
  pitchRate+=m*b.pitchRate;rollRate+=m*b.rollRate;spin+=m*b.spin
 }
 cx/=mass;cz/=mass
 for(const b of group)spread=Math.max(spread,Math.hypot(b.anchorX-cx,b.anchorZ-cz))
 const limit=.52/Math.max(1,spread)
 rotation.set(clamp(pitch/mass,limit),clamp(yaw/mass,limit),clamp(roll/mass,limit))
 for(const b of group){
  offset.set(b.anchorX-cx,0,b.anchorZ-cz).applyEuler(rotation)
  b.x=x/mass+offset.x;b.y=y/mass+offset.y;b.z=z/mass+offset.z
  b.pitch=rotation.x;b.yaw=rotation.y;b.roll=rotation.z
  b.co=Math.cos(b.yaw);b.si=Math.sin(b.yaw)
  b.vx=vx/mass;b.vy=vy/mass;b.vz=vz/mass
  b.pitchRate=pitchRate/mass;b.rollRate=rollRate/mass;b.spin=spin/mass
 }
}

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
  const stretch=Math.max(0,length-line.rest)
  line.tension=Math.min(1,stretch*3.3)
  if(!stretch)continue
  const speed=((b.vx-a.vx)*dx+(b.vy-a.vy)*dy+(b.vz-a.vz)*dz)/length
  const strain=stretch/line.rest
  const impulse=h*Math.max(0,stretch*(32+Math.min(28,strain*75))+speed*2.7)/length
  a.vx+=dx*impulse*a.inv;a.vy+=dy*impulse*a.inv;a.vz+=dz*impulse*a.inv
  b.vx-=dx*impulse*b.inv;b.vy-=dy*impulse*b.inv;b.vz-=dz*impulse*b.inv
 }
 for(const b of bodies){
  b.x+=h*b.vx;b.y+=h*b.vy;b.z+=h*b.vz
  b.pitch+=h*b.pitchRate;b.roll+=h*b.rollRate;b.yaw+=h*b.spin
  b.co=Math.cos(b.yaw);b.si=Math.sin(b.yaw)
 }
 // Hull fenders. Correct overlap in proportion to inverse mass, then
 // dissipate the incoming normal component without cancelling lateral drift.
 for(let i=1;i<bodies.length;i++)for(let j=0;j<i;j++){
  const a=bodies[i],b=bodies[j],dx=b.x-a.x,dz=b.z-a.z
  if(a.parent===b.parent||dx*dx+dz*dz>=6.8**2||Math.abs(a.y-b.y)>1.42)continue
  const d=Math.hypot(dx,dz),nx=d?dx/d:1,nz=d?dz/d:0
  const contact=edge(a,nx,nz)+edge(b,nx,nz)+.14
  if(d>=contact)continue
  const shift=(contact-d)/(a.inv+b.inv)
  const impact=Math.max(0,(a.vx-b.vx)*nx+(a.vz-b.vz)*nz)
  const impulse=1.18*impact/(a.inv+b.inv)
  a.x-=nx*shift*a.inv;a.z-=nz*shift*a.inv
  b.x+=nx*shift*b.inv;b.z+=nz*shift*b.inv
  a.vx-=nx*impulse*a.inv;a.vz-=nz*impulse*a.inv
  b.vx+=nx*impulse*b.inv;b.vz+=nz*impulse*b.inv
  a.splash=b.splash=Math.min(1,.26+impact*.42)
 }
}

function edge(b,x,z){
 if(!b.shape&&!b.weldMask)return 1.91
 const co=b.co,si=b.si
 return hullEdge(b.shape,co*x-si*z,si*x+co*z,b.weldMask)
}

// One bounded field for all decks and boats. Red is hull proximity, green
// is the wake, blue is lighthouse glow and alpha is a breaking bow wave.
function stamp(image,span,x,z,radius,channel,amount,hull=null){
 const {data,width:n}=image
 const scale=n/span,cx=n/2+x*scale-.5,cz=n/2+z*scale-.5,r=radius*scale
 const x0=Math.max(0,Math.ceil(cx-r)),x1=Math.min(n-1,cx+r)
 for(let j=Math.max(0,Math.ceil(cz-r));j<=Math.min(n-1,cz+r);j++){
  for(let i=x0;i<=x1;i++){
   const d=(i-cx)**2+(j-cz)**2
   if(d>=r*r)continue
   const index=4*(j*n+i)+channel
   const distance=Math.sqrt(d)
   let weight=1-distance/r
   if(hull&&distance>0){
    const edgeDistance=edge(hull,(i-cx)/distance,(j-cz)/distance)
    weight=1-(distance/scale+1.91-edgeDistance)/3.4
   }
   const value=Math.min(255,255*amount*weight)
   if(value>data[index])data[index]=value
  }
 }
}
// Keep a short track per boat. The foam follows the path the stern actually
// took, including turns. Discard history after jumps between strategic views.
function wake(image,span,boat,tracks,t,still){
 const {x,z}=boat.position,heading=boat.rotation.y
 const power=Math.min(2,Math.max(0,boat.userData.wake??1))
 if(!power){tracks.delete(boat);return}
 let track=tracks.get(boat)
 const previous=track?.[0]
 const moved=previous?Math.hypot(previous.x-x,previous.z-z):0
 if(!previous||still||moved>2.6||t-previous.t>1.8||previous.t>t){
  track=[{x,z,t,dx:Math.cos(heading),dz:-Math.sin(heading)}]
  tracks.set(boat,track)
 }else if(moved>.13){
  track.unshift({x,z,t,dx:(x-previous.x)/moved,dz:(z-previous.z)/moved})
  if(track.length>32)track.pop()
 }
 const size=Math.sqrt(power)
 let distance=0
 for(let j=0;j<track.length;j++){
  const p=track[j],age=t-p.t
  if(j)distance+=Math.hypot(track[j-1].x-p.x,track[j-1].z-p.z)
  if(age>2.8||distance>5.5)break
  // Extend new tracks briefly along the last known heading.
  const length=j===track.length-1?Math.max(1,13-distance*4):1
  for(let k=0;k<length;k++){
   const back=k*.24,d=distance+back
   const spread=(.19+.29*d)*size
   const foam=power*(1-age/2.8)*Math.max(0,1.32-.235*d)
   stamp(image,span,p.x-back*p.dx,p.z-back*p.dz,.42*size,1,foam*.5)
   for(const side of [-1,1]){
    stamp(image,span,p.x-back*p.dx+side*spread*p.dz,p.z-back*p.dz-side*spread*p.dx,(.4+.091*d)*size,1,foam)
   }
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
 cloud.name='spray';cloud.frustumCulled=false;scene.add(cloud)
 return (bodies,t,storm,still,wind)=>{
  let n=0
  if(!still)for(const b of bodies){
   const force=Math.min(1,b.splash+.65*storm**2+Math.abs(b.vy)*.38)
   if(force<.24||b.y<b.surface-1&&!b.impact)continue
   for(let j=0;j<force*limit/Math.max(4,bodies.length);j++){
    const age=(t*1.72+j*.618+b.id*.37)%1
    const seed=3.54+j*2.39+Math.floor(t*1.72+j*.618+b.id*.37)*.68
    const a=b.impact?b.facing+Math.sin(seed)*1.13:seed
    const r=edge(b,Math.sin(a),Math.cos(a))+.02+age*(.46+.47*force)
    const jet=age*b.impact*1.67
    positions.setXYZ(n++,b.x+r*Math.sin(a)+Math.cos(wind)*storm*age*.58-jet*Math.sin(a),
     b.surface+.08+age*(1-age)*force*(2.2+j%3+7*b.impact),
     b.z+r*Math.cos(a)+Math.sin(wind)*storm*age*.58-jet*Math.cos(a))
    if(n===limit)break
   }
   if(n===limit)break
  }
  cloud.visible=n>0;geo.setDrawRange(0,n)
  if(n)positions.needsUpdate=true
 }
}

export function createMotion(T,scene,small){
 let tracks=new WeakMap()
 const rotation=new T.Euler(),offset=new T.Vector3()
 const fragments=flotsam(T,scene,small,step)
 const particles=spray(T,scene,small),states=new Map(),lines=new Map()
 const weatherEffects=weatherFX(T,scene,small,waveGLSL)
 function update(g,objects,boats,u,t,dt,still){
  const front=u.front.value
  shields(front,u.shield.value,g.docks)
  weatherEffects(u,t,still)
  const storm=u.storm.value,swell=u.swell.value,surge=u.surge.value
  u.light.value=weatherLight({night:u.night.value,storm,fog:u.mist.value}).water
  const active=new Set(connected(g)),bodies=[]
  const trim=stability(g,active)
  const cyclone=u.cyclone.value=Number(weather(g).hurricane)
  const wind=u.wind.value,ice=u.ice.value,dx=Math.cos(wind),dz=Math.sin(wind)
  const gust=still?0:cyclone*(.26+.2*Math.sin(t*1.72))
  let reach=11
  for(const id of states.keys())if(!objects.has(id))states.delete(id)
  for(const p of g.docks){
   const x=p.x*step+(p.offsetX||0),z=p.z*step+(p.offsetZ||0)
   // An expedition can tow a district as a unit. Only slide across clear
   // water, never animate a hull passing straight through a neighbour.
   const towing=p.away&&g.docks.every(q=>q.away||Math.abs(q.z-p.z)>=1||(q.x-p.x)*p.offsetX<=0)
   const loose=!active.has(p)
   let b=states.get(p.id)
   const reset=!b||still||dt>1||(!towing&&Math.hypot(x-b.x,z-b.z)>step*1.5)
   if(reset)b={id:p.id,x,z,vx:0,vy:0,vz:0,pitchRate:0,rollRate:0,spin:0,splash:0}
   if(!reset&&towing){
    const target=b.towX??b.x
    b.towX=target+clamp(x-target,Math.min(dt,.2)*3.2)
   }else b.towX=x
   b.p=p;b.parent=b;b.weldMask=0
   b.anchorX=p.x*step;b.anchorZ=p.z*step;b.shape=p.shape||0
   // Water entering or leaving a compartment takes time even if a watch
   // resolved several damage events together.
   const pending=front.w&&!still&&!reset&&front.hits.has(p.id)&&x*front.x+z*front.y-front.z>1.3+.64*front.peak
   const flood=pending?b.flood:Math.min(4,Math.max(0,p.flood||0))
   b.flood=reset?flood:b.flood+clamp(flood-b.flood,Math.min(dt,.2)*1.6)
   const hydro=buoyancy(g,p,b.flood)
   const conformity=loose?0:Math.max(.15,.42-.025*p.damage-.036*b.flood)
   const response=Math.min(1.13,Math.sqrt(19/hydro.mass))
   const pitch=hydro.pitch*(1-conformity)+trim.pitch*conformity
   const roll=hydro.roll*(1-conformity)+trim.roll*conformity
   const [heave,rx,rz]=attitude(b.x,b.z,t,swell,1.28,surge,wind,front)
   const sway=still?0:(loose?.48:.12)*(.44+storm)*(1-.62*ice)
   b.tx=b.towX+gust*dx+sway*(Math.sin(.86*t+p.id)+rz)
   b.tz=z+gust*dz+sway*(Math.cos(.71*t+p.id*2)-rx)
   b.surface=level(b.x,b.z,t,swell,surge,wind,front)
   b.ty=heave+hydro.freeboard
   b.impact=0
   if(front.w>0){
    // Residual per-hull energy accounts for upstream breakwaters. The hull
    // rises under the crest but may be overtopped before inertia catches up.
    const arrival=waveHeight(b.x,b.z,front)
    const exposure=front.hits.get(p.id)??front.peak/5
    const peak=Math.max(0,arrival)/front.peak
    b.impact=propagate(exposure*peak,Math.max(0,hydro.mass-15),.012)
    b.facing=Math.atan2(-front.x,-front.y)
    b.ty-=Math.max(0,arrival)*Math.min(.36,.22*b.impact)
    const impulse=b.impact*response*(loose?1.82:.86)
    b.tx+=front.x*impulse;b.tz+=front.y*impulse
   }
   const ballast=g.veilles?.keel.includes(p.id)?.63:1
   b.rx=ballast*(p.defense===4?.65:1)*clamp((rx+gust*dz*.16)*response+pitch,.41)
   b.rz=ballast*(p.defense===4?.65:1)*clamp((rz-gust*dx*.16)*response+roll,.46)
   b.ry=sway*.34*Math.sin(t*.72+p.id)
   b.inv=14/hydro.mass
   b.splash=dissipate(b.splash,Math.max(b.impact,b.surface-heave-.13,.15-hydro.freeboard),dt)
   if(reset)Object.assign(b,{y:b.ty,pitch:b.rx,roll:b.rz,yaw:0,co:1,si:0})
   states.set(p.id,b);bodies.push(b)
  }
  lines.clear()
  for(const link of g.links)if(!link.broken){
   const a=states.get(link.a),b=states.get(link.b)
   const rest=Math.hypot(a.anchorX-b.anchorX,a.anchorZ-b.anchorZ)
   if(link.welded&&edgeBit(a.p,b.p))join(a,b)
   else lines.set(link,{a,b,rest,tension:0})
  }
  const islands=new Map()
  for(const b of bodies)if(b.weldMask){
   const key=b.parent=root(b)
   if(!islands.has(key))islands.set(key,[])
   islands.get(key).push(b)
  }
  const elapsed=still?0:Math.min(.2,dt),steps=Math.ceil(elapsed*60)
  for(let i=0;i<Math.max(1,steps);i++){
   if(steps)integrate(bodies,lines.values(),elapsed/steps)
   for(const group of islands.values())project(group,rotation,offset)
  }
  if(front.w)for(const line of lines.values()){
   const {a,b}=line
   line.tension=Math.max(line.tension,Math.min(1,Math.max(a.impact,b.impact)*.8+shear(a.impact,b.impact,line.rest/step)*.45))
  }
  // Keep the harbour crisp when zoomed in but include distant expeditions.
  for(const b of bodies)reach=Math.max(reach,Math.abs(b.x),Math.abs(b.z))
  for(const boat of boats)if(boat.visible)reach=Math.max(reach,Math.abs(boat.position.x),Math.abs(boat.position.z))
  const span=u.span.value=8*Math.ceil((reach+5)/4)
  const field=u.field.value
  field.image.data.fill(0)
  for(const b of bodies){
   const deck=objects.get(b.id).deck
   deck.position.set(b.x,b.y,b.z)
   deck.rotation.set(b.pitch,b.yaw,b.roll+(b.id%2?1:-1)*Math.max(0,b.flood-2)**2*.29)
   deck.updateWorldMatrix(false,false)
   const contact=Math.max(0,Math.min(1,1.3+b.y-b.surface))
   if(contact)stamp(field.image,span,b.x,b.z,b.weldMask?4.82:b.shape?4.22:3.4,0,contact,b.shape||b.weldMask?b:null)
   if(b.id===1)stamp(field.image,span,b.x,b.z,2.4,2,1.34)
   if(b.impact>.02){
    const wash=Math.min(1,Math.max(0,b.surface-b.y-.32))
    if(wash){
     b.splash=Math.max(b.splash,wash)
     stamp(field.image,span,b.x+front.x,b.z+front.y,2.2,3,wash)
    }
    const r=edge(b,front.x,front.y)
    stamp(field.image,span,b.x-r*front.x,b.z-r*front.y,1.44+b.impact,3,1.7*b.impact)
   }
   if(contact&&b.splash>.06){
    const r=edge(b,dx,dz)
    stamp(field.image,span,b.x-r*dx,b.z-r*dz,1.35,3,b.splash)
   }
  }
  if(still||dt>1)tracks=new WeakMap()
  for(const boat of boats)if(boat.visible)wake(field.image,span,boat,tracks,t,still)
  fragments(still?null:g.storm.wave,front,(x,z)=>level(x,z,t,swell,surge,wind,front),
   (x,z,r,k)=>stamp(field.image,span,x,z,r,3,k))
  field.needsUpdate=true
  particles(bodies,t,storm*(1-.65*ice),still,wind)
 }
 return {update,tension:link=>lines.get(link)?.tension||0}
}
