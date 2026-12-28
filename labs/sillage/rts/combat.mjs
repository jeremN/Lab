import {recover,deflect} from './voile.mjs'
import {screenHit} from './ligne.mjs'
// Fixed simulation steps. All velocities are inertial, including at launch.
const {hypot,min,max,sin,cos,sqrt}=Math
import {wreck} from './confins.mjs'
import {contact} from './patrouille.mjs'
import {field} from './hegemonie/pacte.mjs'
const axes=['x','y','z']
function range(a,b){return hypot(a.x-b.x,a.y-b.y,a.z-b.z)}
function event(game,q,type,extra={}){
 game.events.push({time:game.time,id:q.id,x:q.x,y:q.y,z:q.z,type,...extra})
}
function scatter(game,q,count,vent=false){
 for(let i=0;i<count;i++){
  const a=i*2.4+game.time,v=vent?.32:.09+.32*(i%5)
  game.debris.push({x:q.x,y:q.y,z:q.z,vx:q.vx+v*cos(a),vy:q.vy+v*sin(a),
   vz:q.vz+v*.45*cos(i),life:vent?10:i<3?3600:100,vent})
 }
}
export function rupture(game,q){
 q.hp=0
 wreck(game,q)
 const critical=!q.reactor
 event(game,q,critical?'Explosion du réacteur':'Rupture');scatter(game,q,critical?60:30)
 if(critical)for(const other of game.ships){
  if(other===q||!other.hp)continue
  const d=range(q,other)
  if(d<80){
   other.hp=max(0,other.hp-Math.ceil((80-d)*.45))
   if(!other.hp)rupture(game,other)
  }
 };q.hp=0;q.phase='Détruit';q.thrust=0
}
export function impact(game,q,m){
 // The incoming vector selects a hull sector relative to the drive axis.
 const dx=q.vx-m.vx,dy=q.vy-m.vy,dz=q.vz-m.vz
 const dot=((dx*cos(q.a)+dy*sin(q.a))*cos(q.pitch)+dz*sin(q.pitch))/(hypot(dx,dy,dz)||1)
 const damage=Math.round((m.rail?(m.pierced!=null?7:13):31)*(q.kit?.armor?.7:1))
 const part=dot<-.45?'Réacteur':dot>.55?'Batterie':'Brèche'
 const source=game.ships?.[m.source]
 if(source&&source.team!==q.team)source.xp=(source.xp||0)+(q.hp<=damage?3:1)
 if(damage>=20)q.wounds=min(5,(q.wounds||0)+1)
 q.hp-=damage
 if(part==='Réacteur'){
  q.reactor=max(0,q.reactor-damage*2)
  q.fuel*=.88
 }else if(part==='Batterie'){q.ammo=max(0,q.ammo-2);q.rail+=35;q.pdc+=10}
 else{q.breaches++;q.leak=30}
 if(part==='Réacteur')q.torn=true
 if(part==='Batterie')q.jam=38
 if(part==='Brèche')q.hot=true
 q.damage=part
 event(game,q,part);scatter(game,q,5)
 if(damage>=20){
  const a=q.a+(part==='Réacteur'?Math.PI:part==='Brèche'?1.57:0)
  game.debris.push({x:q.x,y:q.y,z:q.z,vx:q.vx+.06*cos(a),vy:q.vy+.06*sin(a),vz:q.vz+.015,
   life:110,section:q.length*.22})
 }
 if(q.hp<=0||!q.reactor)rupture(game,q)
}
// Intercept a constant-velocity contact in the launcher's frame.
function aim(q,b,speed){
 const d=axes.map(k=>b[k]-q[k]),v=axes.map(k=>b['v'+k]-q['v'+k])
 const a=v.reduce((r,x)=>r+x*x,0)-speed*speed
 const dot=d.reduce((r,x,i)=>r+x*v[i],0),r=range(q,b)
 const t=min(95,r*r/max(.001,sqrt(max(0,dot*dot-a*r*r))-dot))
 const course=d.map((x,i)=>x+t*v[i]),length=hypot(...course)||1
 return course.map(x=>x/length)
}
function launch(game,q,b,rail,fan=0){
 const dir=aim(q,b,rail?48:18)
 const m={id:game.next++,source:q.id,team:q.team,target:b.id,life:rail?25:190,fuel:rail?0:30,rail}
 axes.forEach((k,i)=>{m[k]=q[k];m['v'+k]=q['v'+k]+dir[i]*(rail?48:6)})
 m.vz+=fan*1.6;m.vx+=fan*sin(q.a);m.vy-=fan*cos(q.a)
 game.shots.push(m)
}
function move(q,dt,world,gravity){
 const g=gravity(q,world)
 for(const k of axes){q['v'+k]+=g[k]*dt;q[k]+=q['v'+k]*dt}
}
export function battle(game,dt,world,gravity,input=null){
 const guards=[]
 for(const q of game.ships){
  if(!q.hp)continue
  recover(q,game.time,dt)
  if(!game.line&&q.dome==null&&q.kind==='cruiser')q.dome=95
  if(q.dome!=null){
   if(game.time>=(q.recharge||0))q.dome=min(game.line?240:95,q.dome+dt*1.5)
   guards.push(q)
  }
 }
 if(game.empire)field(game)
 game.events=game.events.filter(e=>game.time-e.time<14)
 game.debris=game.debris.filter(p=>{move(p,dt,world,gravity);return (p.life-=dt)>0}).slice(-200)
 for(const q of game.ships){
  if(!q.hp)continue
  if(q.torn)q.fuel=max(0,q.fuel-dt*.42)
  if(q.jam>0)q.jam-=dt
  if(q.leak>0){
   q.leak-=dt;q.fuel=max(0,q.fuel-dt*3*q.breaches)
   if(game.time%2===0)scatter(game,q,1,true)
  }
  const skill=1+min(.25,(q.xp||0)*.012)-.08*(q.wounds||0)
  q.pdc-=dt*skill;q.cool-=dt*skill;q.rail-=dt*skill
  if(q.silent)continue
  let threat,near=124*124
  if(q.pdc<=0)for(const m of game.shots){
   if(m.rail||m.team===q.team||m.dead)continue
   const d=(q.x-m.x)**2+(q.y-m.y)**2+(q.z-m.z)**2
   if(d<near){threat=m;near=d}
  }
  if(threat&&q.pdc<=0){
   q.pdc=q.kind==='cruiser'?13:27
   threat.dead=true;event(game,q,'Défense',{end:{x:threat.x,y:threat.y,z:threat.z}})
  }
 }
 game.shots=game.shots.filter(m=>{
  if(m.dead||m.life<=0)return false
  const target=game.ships[m.target]
  if(m.fuel>0&&target.hp){
   const dir=aim(m,target,18)
   const change=axes.map((k,i)=>target['v'+k]+18*dir[i]-m['v'+k])
   const budget=hypot(...change),burn=min(budget,.95*dt,m.fuel)
   axes.forEach((k,i)=>m['v'+k]+=change[i]*burn/(budget||1))
   m.fuel-=burn
  }
  m.life-=dt
  move(m,dt,world,gravity)
  if(world.some(b=>b.mu&&range(b,m)<b.r))return false
  if(screenHit(game,m,dt,guards))return false
  // Closest point over the entire relative motion segment prevents tunnelling.
  for(const b of game.ships){
   if(!b.hp||m.team===b.team||b.id===m.pierced)continue
   if(Math.abs(m.x-b.x)>12+dt*Math.abs(m.vx-b.vx))continue
   const v=axes.map(k=>m['v'+k]-b['v'+k])
   const t=min(dt,max(0,axes.reduce((r,k,i)=>r+(m[k]-b[k])*v[i],0)/(hypot(...v)**2||1)))
   if(hypot(...axes.map((k,i)=>m[k]-b[k]-v[i]*t))<(m.rail?2.8:12)){
    if(deflect(game,b,m)){event(game,b,'Voile');return false}
    impact(game,b,m)
    if(!m.rail||m.pierced!=null)return false
    m.pierced=b.id;m.life=min(10,m.life)
    event(game,b,'Perforation',{end:{x:m.x,y:m.y,z:m.z}})
   }
  }
  return true
 })
 for(const q of game.ships){
  if(!q.hp||q.silent||q.jam>0||q.boarding!=null||q.kind==='tanker')continue
  const manual=input?.id===q.id
  if(manual&&!input.fire)continue
  let enemy,dist=Infinity
  for(const b of game.ships){
   if(!b.hp||b.team===q.team||game.front&&!contact(q,b))continue
   const x=b.x-q.x,y=b.y-q.y,z=b.z-q.z,d=x*x+y*y+z*z
   if(d>=dist)continue
   if(manual&&(x*cos(q.a)*cos(q.pitch)+y*sin(q.a)*cos(q.pitch)+z*sin(q.pitch))<.88*sqrt(d))continue
   enemy=b;dist=d
  }
  if(!enemy)continue
  const d=range(enemy,q)
  if(q.cool<=0&&q.ammo&&d<(q.radar?2550:1300)){
   const salvo=min(q.ammo,q.hull==='carrier'||q.hull==='destroyer'||q.kit?.weapon===2?4:1)
   for(let i=0;i<salvo;i++)launch(game,q,enemy,false,i-(salvo-1)/2)
   q.ammo-=salvo;q.cool=q.kit?.weapon===2?11:q.kit?.weapon===1?32:q.kind==='cruiser'?18:23
  }
  if(d<820&&q.rail<=0){launch(game,q,enemy,true);q.rail=q.kit?.weapon===1?10:q.kit?.weapon===2?40:q.kind==='cruiser'?16:29}
 }
 if(game.debris.length>256)game.debris=game.debris.slice(-256)
}
