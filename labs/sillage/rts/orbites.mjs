import {helm,regroup} from './ligne.mjs'
import {local} from './confins.mjs'
import {operations,contact} from './patrouille.mjs'
import {systems,command} from './capitaines.mjs?v=220'
import {industry} from './industrie.mjs?v=220'
import {start,zones,tick,first,radius as sectorRadius} from './campagne.mjs?v=100'
import {logistics,service} from './logistique.mjs?v=220'
import {imperial,armada,tend} from './hegemonie/pacte.mjs'
import {shipLimit} from './logistique.mjs?v=220'
import {battle,rupture} from './combat.mjs?v=300'
// Spatial restricted N-body system. km, s, metric tonnes, MN, km³/s².
const {hypot,cos,sin,atan2,sqrt,min,max,abs,PI}=Math
const clip=(v,l,h)=>min(h,max(l,v))
export const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y,(a.z||0)-(b.z||0))
export const primary={name:'Nacre',r:1380,mu:35400,x:0,y:0,z:0,vx:0,vy:0,vz:0}
export function bodies(t,front=false){
 const system=front?.system||0
 const list=[system?{...primary,name:systems[system]}:primary]
 for(const [name,r,mu,R,start,tilt] of [['Silex',275,160,3970,-.8,.22],['Opale',465,700,7450,2.7,-.32],['Quai 07',1,0,3450,2.77,0],['Fer 01',5,0,3650,2.99,0],['Fer 02',7,0,3980,3.27,.035],...(front?zones:[])]){
  const offset=list.length<=2?system*.87:list.length>6?(system%3)*.21*sin(list.length*3.7):0
  const n=sqrt(primary.mu/R**3),a=start+offset+n*t,x=R*cos(a),y=R*sin(a)
  list.push({name,r,mu,R,tilt,x,y:y*cos(tilt),z:y*sin(tilt),vx:-y*n,vy:x*n*cos(tilt),vz:x*n*sin(tilt)})
 }
 return list
}
export function gravity(q,world){
 let x=0,y=0,z=0
 for(const b of world){
  if(!b.mu)continue
  const f=b.mu/max(distance(b,q),b.r)**3
  x+=(b.x-q.x)*f;y+=(b.y-q.y)*f;z+=(b.z-(q.z||0))*f
 }
 return {x,y,z}
}
const classes=[
 ['corvette','Épervier',12500,340,.26,.12,65],
 ['cruiser','Rempart',81000,1240,.1,.448,180],
 ['tanker','Atlas',126000,1950,.062,1.2,110]
]
function shipAtStart(id){
  const i=id%3,[kind,name,dry,force,turn,length,hp]=classes[i]
  const x=(id<3?-1:1)*(2830+i*370),y=(i-1)*680
  const v=sqrt(primary.mu/hypot(x,y))
  return {id,kind,ore:0,name,dry,force,turn,length,hp,maxHp:hp,team:id<3?0:1,cargo:i===2?72000:0,
   x,y,vx:-y*v/hypot(x,y),vy:x*v/hypot(x,y),a:id<3?0:PI,heat:0,fuel:dry*.32,
   z:0,vz:0,pitch:0,rail:0,pdc:0,reactor:100,breaches:0,ammo:i===0?8:14,thrust:0,phase:'Dérive',cool:0,queue:[],order:id===3?{mode:'intercept',target:2}:id===4?{mode:'escort',target:3,dx:210,dy:80}:{mode:'drift'}}
}
export function init(campaign=false,system=0){
 const ships=Array.from({length:6},(_,id)=>shipAtStart(id))
 const g={yard:logistics(),time:0,ships,shots:[],events:[],debris:[],next:1}
 if(!campaign)return g
 start(g,bodies(0,{system}),launch)
 g.front.system=system
 if(system){
  g.front.reserve[1+(system-1)%2]+=12000
  g.front.next[1+(system-1)%2]-=260
  g.yard.stock[(system-1)%2]*=2
 }
 return imperial?armada(g,launch):g
}
export function trial(i){return armada(init(),launch)}
function launch(kind,id,quay,serial){
 const q=shipAtStart(kind==='corvette'?0:1)
 return {...q,id,name:q.name+' '+serial,x:quay.x+24,y:quay.y-30*serial,z:quay.z,
  vx:quay.vx,vy:quay.vy,vz:quay.vz,order:{mode:'escort',target:-3,dx:24,dy:-30*serial}}
}
export const mass=q=>q.dry+q.fuel+q.cargo+q.ore
export function order(q,o,append=false){
 q.doctrine=""
 if(append&&q.order.mode!=='drift')q.queue.push(o)
 else{q.order=o;q.queue=[]}
}
// Same time reference for all members on a rendezvous leg. The controller
// slows the faster units, subject to braking, heat and obstacle avoidance.
export function dispatch(game,ids,o,formation='line',append=false){
 const group=game.ships.filter(q=>q.hp&&ids.includes(q.id)&&!q.team&&q.id!==o.target)
 const sync=group.length>1&&o.mode==='go'&&!hypot(o.vx||0,o.vy||0)
 const duration=sync?max(...group.map(q=>2.45*sqrt((distance(q,o)+200)*mass(q)/q.force)+150)):0
 group.forEach((q,i)=>{
  const slot=i-(group.length-1)/2
  let dx=formation==='wedge'&&i?-180*Math.ceil(i/2):formation==='column'?slot*175:0
  let dy=formation==='wedge'?(i%2?150*Math.ceil(i/2):-150*Math.ceil(i/2)):formation==='column'?0:slot*175
  const cmd={...o}
  if(formation==='wall'){
   const cols=Math.ceil(sqrt(group.length)),rows=Math.ceil(group.length/cols)
   const z=(Math.floor(i/cols)-(rows-1)/2)*44
   dx=0;dy=(i%cols-(cols-1)/2)*44
   if(o.mode==='go')cmd.z=(o.z||0)+z
   else cmd.dz=z
  }
  if(formation==='tier'){
   if(o.mode==='go')cmd.z=(o.z||0)+slot*145
   if(['escort','sector','intercept'].includes(o.mode))cmd.dz=slot*145
   if(o.mode==='orbit')cmd.tilt=(o.tilt||0)+slot*.17
  }
  if(o.mode==='go'){cmd.x+=dx;cmd.y+=dy;cmd.durationSync=duration}
  if(['intercept','escort','sector'].includes(o.mode)){cmd.dx=(o.dx||0)+dx;cmd.dy=(o.dy||0)+dy}
  if(o.mode==='sector'&&group.length>3){cmd.dx*=.45;cmd.dy*=.45}
  if(o.mode==='orbit')cmd.radius+=i*130
  order(q,cmd,append)
 })
}
function advance(q){q.order=q.queue.shift()||{mode:'drift'}}
function steer(q,ships,world,dt,input){
 const o=q.order
 const g=gravity(q,world)
 const cap=q.force/mass(q)*(.16+.84*q.reactor/100)*max(.28,1-max(0,q.heat-.75)*2)
 q.thrust=0;q.lateral=0;q.phase='Dérive';q.eta=null
 let ax=0,ay=0,az=0
 if(q.silent){q.phase='Silence';return g}
 if(input)return helm(q,input,dt,g,cap)
 if((o.mode==='intercept'||o.mode==='boarding')&&ships[o.target]?.team&&!contact(q,ships[o.target])){
  q.phase='Contact perdu';return g
 }
 if(o.mode==='swing'){
  const b=world[o.body],r=distance(q,b),x=q.x-b.x,y=q.y-b.y
  const approach=(x*(q.vx-b.vx)+y*(q.vy-b.vy)+(q.z-b.z)*(q.vz-b.vz))/r
  if(o.coast||r<b.r+420&&approach<0){
   o.coast=true;q.phase='Survol balistique'
   if(approach>0&&r>b.r+480)advance(q)
   return g
  }
  // Aim for the tangent of a safe encounter circle in the moon's frame.
  const k=min(1,(b.r+175)/r),v=2.1,along=-sqrt(1-k*k)
  const speed=hypot(x,y)||1,side=x*(q.vy-b.vy)-y*(q.vx-b.vx)<0?-1:1
  ax=(b.vx+v*(along*x-side*k*y)/speed-q.vx)/28-g.x
  ay=(b.vy+v*(along*y+side*k*x)/speed-q.vy)/28-g.y
  az=(b.vz+clip((b.z-q.z)/80,-2,2)-q.vz)/28-g.z
  q.phase='Approche de '+b.name
 }else if(o.mode==='orbit'){
  const b=world[o.body],c=cos(o.tilt||0),s=sin(o.tilt||0)
  const x=q.x-b.x,y=(q.y-b.y)*c+(q.z-b.z)*s,h=(q.z-b.z)*c-(q.y-b.y)*s
  const r=hypot(x,y)||1,nx=x/r,ny=y/r
  const vr=clip((o.radius-r)*.011,-3,3),vt=sqrt(b.mu/o.radius)
  const tx=nx*vr-ny*vt,ty=ny*vr+nx*vt,vh=clip(-h*.009,-3,3)
  const acc=vt*vt/r
  const bg=b===primary?{x:0,y:0,z:0}:gravity(b,[primary])
  ax=(b.vx+tx-q.vx)/35-g.x+bg.x-nx*acc
  ay=(b.vy+ty*c-vh*s-q.vy)/35-g.y+bg.y-ny*acc*c
  az=(b.vz+ty*s+vh*c-q.vz)/35-g.z+bg.z-ny*acc*s
  const stable=abs(r-o.radius)<10&&abs(h)<10
  q.phase=stable?'En orbite':'Insertion'
  if(q.queue.length&&stable&&hypot(ax,ay,az)<.002)advance(q)
 }else if(o.mode==='avoid'){
  const b=world[o.body],r=distance(q,b)||1,nx=(q.x-b.x)/r,ny=(q.y-b.y)/r,nz=(q.z-b.z)/r
  const vr=(q.vx-b.vx)*nx+(q.vy-b.vy)*ny+(q.vz-b.vz)*nz
  if(vr>=0&&r>=o.radius)advance(q)
  else{
   const sign=Math.sign((q.vy-b.vy)*nx-(q.vx-b.vx)*ny)||1
   ax=cap*(nx-.55*sign*ny);ay=cap*(ny+.55*sign*nx);az=cap*nz;q.phase='Évitement'
  }
 }else if(o.mode!=='drift'){
  const target=['go','salvage'].includes(o.mode)?o:o.target<0?world[-o.target]:ships[o.target]
  if(!target||target.hp<=0){advance(q);return g}
  // A nonzero terminal velocity needs a run-up. Stage upstream, then
  // follow a constant-acceleration reference ending at the fixed point.
  const fly=o.mode==='go'&&hypot(o.vx,o.vy)>.01
  if(fly)o.duration??=max(25,hypot(o.vx,o.vy)/(.63*cap))
  const remaining=fly?max(0,o.duration-(o.elapsed||0)):0
  let dx=target.x+(o.dx||0)-q.x,dy=target.y+(o.dy||0)-q.y
  if(fly){
   const offset=remaining*(1-remaining/(2*o.duration))
   dx-=o.vx*offset;dy-=o.vy*offset
  }
  let dz=(target.z||0)+(o.dz||0)-q.z,d=hypot(dx,dy,dz)||.001
  // Route the powered leg around the planet, retaining the chosen side.
  const r=hypot(q.x,q.y,q.z),clear=primary.r+520
  const k=clip(-(q.x*dx+q.y*dy+q.z*dz)/(d*d),0,1)
  let bypass=false
  if(k>0&&hypot(q.x+k*dx,q.y+k*dy,q.z+k*dz)<clear&&hypot(target.x,target.y)>clear){
   o.arc??=Math.sign(q.x*q.vy-q.y*q.vx)||1
   const angle=atan2(q.y,q.x)+o.arc*.8
   dx=cos(angle)*max(clear+480,r*.85)-q.x
   dy=sin(angle)*max(clear+480,r*.85)-q.y
   dz=0;d=hypot(dx,dy);bypass=true
  }
  const vx=q.vx-(bypass||fly?0:target.vx||0),vy=q.vy-(bypass||fly?0:target.vy||0)
  const vz=q.vz-(bypass?0:target.vz||0)
  const closing=(dx*vx+dy*vy+dz*vz)/d
  const stop=!bypass&&o.mode==='intercept'?min(480,d):0
  const left=max(0,d-stop)
  const brake=max(0,closing)**2/(2*cap)+max(0,closing)*PI/q.turn
  if(o.durationSync)o.durationSync=max(0,o.durationSync-dt)
  const pace=o.durationSync>100&&!bypass?left/(o.durationSync-45):Infinity
  const cruise=min(pace,9,sqrt(1.42*cap*left),left/26)
  q.eta=max(o.durationSync||0,left/max(.1,cruise)+cruise/cap)
  const tg=bypass||o.mode==='go'?{x:0,y:0,z:0}:gravity(target,world)
  ax=(dx*cruise/d-vx)/19-g.x+tg.x
  ay=(dy*cruise/d-vy)/19-g.y+tg.y
  az=(dz*cruise/d-vz)/19-g.z+tg.z
  q.phase=bypass?'Contournement':left<6?'Maintien':brake>=left?'Freinage':'Approche'
  if(fly){
   if(o.elapsed==null&&left<4&&hypot(vx,vy,vz)<.08&&!bypass)o.elapsed=0
   if(o.elapsed!=null){
    const u=o.elapsed/o.duration
    ax=o.vx/o.duration+(o.vx*u-vx)/10+dx/250-g.x
    ay=o.vy/o.duration+(o.vy*u-vy)/10+dy/250-g.y
    q.phase='Traversée';q.eta=remaining
    o.elapsed+=dt
    if(o.elapsed>=o.duration)advance(q)
   }else q.eta+=o.duration
  }else if(!['mine','dock','supply','sector','trade'].includes(o.mode)&&left<6&&hypot(vx,vy,vz)<.09&&q.queue.length)advance(q)
 }
 // Avoid the limb on a crossing transfer, but never override free drift.
 if(o.mode!=='drift')for(const b of world){
  if(!b.mu)continue
  const r=distance(q,b)||1,nx=(q.x-b.x)/r,ny=(q.y-b.y)/r,nz=(q.z-b.z)/r
  const vx=q.vx-b.vx,vy=q.vy-b.vy,closing=-(vx*nx+vy*ny+(q.vz-b.vz)*nz)
  const safe=b.r+min(170,b.r*.26)
  if(o.mode==='orbit'&&world[o.body]===b&&o.radius>safe&&r>safe&&closing<.5)continue
  if(r-safe<max(0,closing)**2/(1.45*cap)+max(0,closing)*PI/q.turn+60&&closing>-.15){
   const s=Math.sign(vy*nx-vx*ny)||1
   ax=cap*(nx-.42*s*ny);ay=cap*(ny+.42*s*nx);az=cap*nz;q.phase='Évitement'
  }
 }
 if(!q.fuel){q.phase='Réservoir vide';return g}
 const demand=hypot(ax,ay,az)
 if(demand<.00001){q.phase=o.mode==='drift'?'Dérive':q.phase;return g}
 const delta=atan2(ay,ax)-q.a
 q.a+=clip(atan2(sin(delta),cos(delta)),-q.turn*dt,q.turn*dt)
 q.pitch+=clip(atan2(az,hypot(ax,ay))-q.pitch,-q.turn*dt,q.turn*dt)
 const c=cos(q.a),s=sin(q.a),cp=cos(q.pitch),sp=sin(q.pitch)
 q.thrust=clip(((ax*c+ay*s)*cp+az*sp)/cap,0,1)
 q.lateral=clip((ay*c-ax*s)/cap,-.11,.11)
 if(q.thrust<.03&&demand>cap*.25)q.phase='Retournement'
 const load=hypot(q.thrust,q.lateral)
 q.fuel=max(0,q.fuel-load*q.force*dt/850*(q.crew==='engine'?.85:1)*(q.kit?.drive?1.4/1.26:1))
 q.heat=min(1.2,q.heat+load*.0026*dt)
 return {x:g.x+cap*(q.thrust*c*cp-q.lateral*s),y:g.y+cap*(q.thrust*s*cp+q.lateral*c),z:g.z+cap*q.thrust*sp}
}
export function step(game,dt=1,combat=true,input=null){
 if(game.front?.result)return
 const world=bodies(game.time,game.front),end=bodies(game.time+dt,game.front)
 if(combat){local(game,world,dt,gravity);if(game.line)regroup(game);else command(game,world,launch)}
 for(const q of game.ships){
  if(q.hp<=0)continue
  if(combat)operations(game,q,world,dt)
  q.heat=max(0,q.heat-(q.crew==='cool'?.0021:.0014)*dt*(q.hot?.28:q.kit?.cooler?1.72:1))
  const g=gravity(q,world),a=steer(q,game.ships,world,dt,input?.id===q.id?input:null)
  q.x+=q.vx*dt+.5*a.x*dt*dt;q.y+=q.vy*dt+.5*a.y*dt*dt
  q.z+=q.vz*dt+.5*a.z*dt*dt
  const next=gravity(q,end)
  q.vx+=dt*(a.x+.5*(next.x-g.x));q.vy+=dt*(a.y+.5*(next.y-g.y))
  q.vz+=dt*(a.z+.5*(next.z-g.z))
  for(const b of end)if(b.mu&&distance(q,b)<b.r){if(combat)rupture(game,q);q.hp=0;q.phase='Impact'}
 }
 game.time+=dt
 service(game,end,dt,launch)
 if(combat){tend(game,dt,launch,shipLimit);battle(game,dt,end,gravity,input)}
 if(game.front){
  if(combat)game.yard.metal+=(game.front.imports||0)*dt
  if(combat){tick(game,end,dt,launch);industry(game,end,dt)}
  for(const q of game.ships){
   if(!q.hp||!q.queue.length||q.order.mode!=='sector')continue
   const i=-q.order.target,p=game.front.posts[i-first]
   if(p?.owner===q.team&&!p.contested&&distance(q,end[i])<sectorRadius)advance(q)
  }
 }
}
export function forecast(game,id,seconds=1400){
 const sim=structuredClone(game),out=[]
 for(let i=0;i<seconds;i++){
  step(sim,1,false)
  const q=sim.ships[id]
  if(i%8===0)out.push({x:q.x,y:q.y,z:q.z,phase:q.phase,t:i+1})
  if(q.hp<=0)break
 }
 return out
}
