// The bridge input lives outside the save. The autopilot retains its route.
const {sin,cos,hypot,min,max}=Math
export function engagement(g){
 const templates=g.ships
 g.line=true
 g.ships=Array.from({length:216},(_,id)=>{
  const team=+(id>=108),side=team?-1:1,n=id%108,k=n%9,j=Math.floor(n/9)
  const leader=k===0,angle=k*Math.PI/4
  const q=structuredClone(templates[leader||k%4===0?1:0])
  return Object.assign(q,{id,team,name:(leader?'◆ ':'')+String.fromCharCode(65+j)+(k+1),
   x:side*(-358+(leader?0:38*cos(angle))),y:-3420+((j%4)-1.5)*168+(leader?0:44*sin(angle)),
   z:(Math.floor(j/4)-1)*151+(leader?0:27*cos(angle*2)),
   vx:side*1.35,vy:0,vz:0,a:team?Math.PI:0,order:{mode:'drift'},
   dome:leader?240:undefined,cool:(n*17)%49,rail:(n*7)%29,pdc:n%13})
 })
 return g
}
export function helm(q,input,dt,gravity,cap){
 q.a+=input.yaw*q.turn*dt
 q.pitch=max(-1.5,min(1.5,q.pitch+input.pitch*q.turn*dt))
 const drive=q.fuel>0?input.drive:0
 q.thrust=drive
 q.phase=drive?'Poussée manuelle':'Vol inertiel'
 q.fuel=max(0,q.fuel-drive*q.force*dt/850)
 q.heat=min(1.2,q.heat+drive*.0026*dt)
 const thrust=drive*cap
 return {x:gravity.x+thrust*cos(q.a)*cos(q.pitch),y:gravity.y+thrust*sin(q.a)*cos(q.pitch),z:gravity.z+thrust*sin(q.pitch)}
}
export function screenHit(g,m,dt,guards){
 // Sweep backwards from the end of the tick. The largest positive root
 // within the tick corresponds to the first membrane encountered.
 let first=null,back=-1
 for(const q of guards){
  if(!q.hp||q.team===m.team||q.silent||!(q.dome>0))continue
  const x=m.x-q.x,y=m.y-q.y,z=m.z-q.z,u=m.vx-q.vx,v=m.vy-q.vy,w=m.vz-q.vz
  const a=u*u+v*v+w*w,b=x*u+y*v+z*w,c=x*x+y*y+z*z-65**2
  if(!a||c-2*b*dt+a*dt*dt<=0)continue
  const disc=b*b-a*c
  if(disc<0)continue
  const t=(b+Math.sqrt(disc))/a
  if(t>=0&&t<=dt&&(t>back||t===back&&q.id<first.id)){back=t;first=q}
 }
 if(!first)return false
 first.dome=max(0,first.dome-(m.rail?13:31))
 first.recharge=g.time+32
 g.events.push({time:g.time,id:first.id,type:'Égide',x:m.x-m.vx*back,y:m.y-m.vy*back,z:m.z-m.vz*back})
 return true
}

// After the first pass, the opposing wings turn back onto surviving targets.
// Friendly wings always retain the player's last order.
export function regroup(g){
 if(g.time<180||g.time%15)return
 const allies=g.ships.filter(q=>q.hp&&!q.team)
 for(const q of g.ships){
  if(!q.hp||!q.team||g.ships[q.order.target]?.hp)continue
  let nearest,dist=Infinity
  for(const a of allies){
   const d=(a.x-q.x)**2+(a.y-q.y)**2+(a.z-q.z)**2
   if(d<dist){dist=d;nearest=a}
  }
  if(nearest)q.order={mode:'intercept',target:nearest.id,dy:(q.id%3-1)*32,dz:(Math.floor(q.id/3)%3-1)*32}
 }
}
