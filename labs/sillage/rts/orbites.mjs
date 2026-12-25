// Planar restricted N-body system. km, s, metric tonnes, MN, km³/s².
const {hypot,cos,sin,atan2,sqrt,min,max,abs,PI}=Math
const clip=(v,l,h)=>min(h,max(l,v))
export const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
export const primary={name:'Nacre',r:1380,mu:35400,x:0,y:0,vx:0,vy:0}
export function bodies(t){
 const list=[primary]
 for(const [name,r,mu,R,start] of [['Silex',275,160,3970,-.8],['Opale',465,700,7450,2.7],['Quai 07',1,0,2950,1.3]]){
  const n=sqrt(primary.mu/R**3),a=start+n*t,x=R*cos(a),y=R*sin(a)
  list.push({name,r,mu,R,x,y,vx:-y*n,vy:x*n})
 }
 return list
}
export function gravity(q,world){
 let x=0,y=0
 for(const b of world){
  if(!b.mu)continue
  const f=b.mu/max(distance(b,q),b.r)**3
  x+=(b.x-q.x)*f;y+=(b.y-q.y)*f
 }
 return {x,y}
}
const classes=[
 ['corvette','Épervier',12500,340,.26,.12,65],
 ['cruiser','Rempart',81000,1240,.1,.448,180],
 ['tanker','Atlas',126000,990,.062,1.2,110]
]
export function init(){
 const ships=[]
 for(let id=0;id<6;id++){
  const i=id%3,[kind,name,dry,force,turn,length,hp]=classes[i]
  const x=(id<3?-1:1)*(2830+i*370),y=(i-1)*680
  const v=sqrt(primary.mu/hypot(x,y))
  ships.push({id,kind,name,dry,force,turn,length,hp,maxHp:hp,team:id<3?0:1,cargo:i===2?72000:0,
   x,y,vx:-y*v/hypot(x,y),vy:x*v/hypot(x,y),a:id<3?0:PI,heat:0,fuel:dry*.32,
   thrust:0,phase:'Dérive',cool:0,queue:[],order:id===3?{mode:'intercept',target:2}:id===4?{mode:'escort',target:3,dx:210,dy:80}:{mode:'drift'}})
 }
 return {time:0,ships,shots:[],events:[]}
}
export const mass=q=>q.dry+q.fuel+q.cargo
export function order(q,o,append=false){
 if(append&&q.order.mode!=='drift')q.queue.push(o)
 else{q.order=o;q.queue=[]}
}
function advance(q){q.order=q.queue.shift()||{mode:'drift'}}
function steer(q,ships,world,dt){
 const o=q.order
 const g=gravity(q,world)
 const cap=q.force/mass(q)*max(.28,1-max(0,q.heat-.75)*2)
 q.thrust=0;q.lateral=0;q.phase='Dérive';q.eta=null
 let ax=0,ay=0
 if(o.mode==='orbit'){
  const b=world[o.body],r=distance(q,b)||1,nx=(q.x-b.x)/r,ny=(q.y-b.y)/r
  const vr=clip((o.radius-r)*.011,-3,3),vt=sqrt(b.mu/o.radius)
  ax=(b.vx+nx*vr-ny*vt-q.vx)/35-g.x-nx*vt*vt/r
  ay=(b.vy+ny*vr+nx*vt-q.vy)/35-g.y-ny*vt*vt/r
  q.phase=abs(r-o.radius)<10?'En orbite':'Insertion'
  if(q.queue.length&&abs(r-o.radius)<10&&hypot(ax,ay)<.002)advance(q)
 }else if(o.mode==='avoid'){
  const b=world[o.body],r=distance(q,b)||1,nx=(q.x-b.x)/r,ny=(q.y-b.y)/r
  const vr=(q.vx-b.vx)*nx+(q.vy-b.vy)*ny
  if(vr>=0&&r>=o.radius)advance(q)
  else{
   const sign=Math.sign((q.vy-b.vy)*nx-(q.vx-b.vx)*ny)||1
   ax=cap*(nx-.55*sign*ny);ay=cap*(ny+.55*sign*nx);q.phase='Évitement'
  }
 }else if(o.mode!=='drift'){
  const target=o.mode==='go'?o:o.target<0?world[-o.target]:ships[o.target]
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
  let d=hypot(dx,dy)||.001
  // Route the powered leg around the planet, retaining the chosen side.
  const r=hypot(q.x,q.y),clear=primary.r+520
  const k=clip(-(q.x*dx+q.y*dy)/(d*d),0,1)
  let bypass=false
  if(k>0&&hypot(q.x+k*dx,q.y+k*dy)<clear&&hypot(target.x,target.y)>clear){
   o.arc??=Math.sign(q.x*q.vy-q.y*q.vx)||1
   const angle=atan2(q.y,q.x)+o.arc*.8
   dx=cos(angle)*max(clear+480,r*.85)-q.x
   dy=sin(angle)*max(clear+480,r*.85)-q.y
   d=hypot(dx,dy);bypass=true
  }
  const vx=q.vx-(bypass||fly?0:target.vx||0),vy=q.vy-(bypass||fly?0:target.vy||0)
  const closing=(dx*vx+dy*vy)/d
  const stop=!bypass&&o.mode==='intercept'?min(480,d):0
  const left=max(0,d-stop)
  const brake=max(0,closing)**2/(2*cap)+max(0,closing)*PI/q.turn
  const cruise=min(9,sqrt(1.42*cap*left),left/26)
  q.eta=left/max(.1,cruise)+cruise/cap
  const tg=bypass||o.mode==='go'?{x:0,y:0}:gravity(target,world)
  ax=(dx*cruise/d-vx)/19-g.x+tg.x
  ay=(dy*cruise/d-vy)/19-g.y+tg.y
  q.phase=bypass?'Contournement':left<6?'Maintien':brake>=left?'Freinage':'Approche'
  if(fly){
   if(o.elapsed==null&&left<4&&hypot(vx,vy)<.08&&!bypass)o.elapsed=0
   if(o.elapsed!=null){
    const u=o.elapsed/o.duration
    ax=o.vx/o.duration+(o.vx*u-vx)/10+dx/250-g.x
    ay=o.vy/o.duration+(o.vy*u-vy)/10+dy/250-g.y
    q.phase='Traversée';q.eta=remaining
    o.elapsed+=dt
    if(o.elapsed>=o.duration)advance(q)
   }else q.eta+=o.duration
  }else if(left<6&&hypot(vx,vy)<.09&&q.queue.length)advance(q)
 }
 // Avoid the limb on a crossing transfer, but never override free drift.
 if(o.mode!=='drift')for(const b of world){
  if(!b.mu)continue
  const r=distance(q,b)||1,nx=(q.x-b.x)/r,ny=(q.y-b.y)/r
  const vx=q.vx-b.vx,vy=q.vy-b.vy,closing=-(vx*nx+vy*ny)
  const safe=b.r+min(170,b.r*.26)
  if(o.mode==='orbit'&&world[o.body]===b&&o.radius>safe&&r>safe&&closing<.5)continue
  if(r-safe<max(0,closing)**2/(1.45*cap)+max(0,closing)*PI/q.turn+60&&closing>-.15){
   const s=Math.sign(vy*nx-vx*ny)||1
   ax=cap*(nx-.42*s*ny);ay=cap*(ny+.42*s*nx);q.phase='Évitement'
  }
 }
 if(!q.fuel){q.phase='Réservoir vide';return g}
 const demand=hypot(ax,ay)
 if(demand<.00001){q.phase=o.mode==='drift'?'Dérive':q.phase;return g}
 const delta=atan2(ay,ax)-q.a
 q.a+=clip(atan2(sin(delta),cos(delta)),-q.turn*dt,q.turn*dt)
 const c=cos(q.a),s=sin(q.a)
 q.thrust=clip((ax*c+ay*s)/cap,0,1)
 q.lateral=clip((ay*c-ax*s)/cap,-.11,.11)
 if(q.thrust<.03&&demand>cap*.25)q.phase='Retournement'
 const load=hypot(q.thrust,q.lateral)
 q.fuel=max(0,q.fuel-load*q.force*dt/850)
 q.heat=min(1.2,q.heat+load*.0026*dt)
 return {x:g.x+cap*(q.thrust*c-q.lateral*s),y:g.y+cap*(q.thrust*s+q.lateral*c)}
}
export function step(game,dt=1,combat=true){
 const world=bodies(game.time),end=bodies(game.time+dt)
 for(const q of game.ships){
  if(q.hp<=0)continue
  q.heat=max(0,q.heat-.0014*dt)
  const g=gravity(q,world),a=steer(q,game.ships,world,dt)
  q.x+=q.vx*dt+.5*a.x*dt*dt;q.y+=q.vy*dt+.5*a.y*dt*dt
  const next=gravity(q,end)
  q.vx+=dt*(a.x+.5*(next.x-g.x));q.vy+=dt*(a.y+.5*(next.y-g.y))
  for(const b of end)if(b.mu&&distance(q,b)<b.r){q.hp=0;q.phase='Impact'}
 }
 game.time+=dt
 if(!combat)return
 for(const q of game.ships){
  if(q.hp<=0||q.kind==='tanker'||(q.cool-=dt)>0)continue
  const enemy=game.ships.filter(b=>b.hp>0&&b.team!==q.team).sort((a,b)=>distance(a,q)-distance(b,q))[0]
  if(!enemy||distance(enemy,q)>920)continue
  game.shots.push({x:q.x,y:q.y,id:enemy.id,team:q.team,life:95})
  q.cool=q.kind==='cruiser'?16:26
 }
 game.shots=game.shots.filter(m=>{
  const b=game.ships[m.id],r=distance(b,m)
  if(b.hp<=0||end.some(p=>p.mu&&distance(m,p)<p.r))return false
  if(r<17*dt){
   b.hp=max(0,b.hp-12)
   game.events.push({time:game.time,id:b.id})
   return false
  }
  m.x+=(b.x-m.x)*17*dt/r;m.y+=(b.y-m.y)*17*dt/r
  return (m.life-=dt)>0
 })
 game.events=game.events.filter(e=>game.time-e.time<10)
}
export function forecast(game,id,seconds=1400){
 const sim=structuredClone(game),out=[]
 for(let i=0;i<seconds;i++){
  step(sim,1,false)
  const q=sim.ships[id]
  if(i%8===0)out.push({x:q.x,y:q.y,phase:q.phase,t:i+1})
  if(q.hp<=0)break
 }
 return out
}
