// Fixed reactor budget. Flight instruments share the pulse circuit outside duels.
export const circuits=[
  {name:'Équilibre',engine:1,shield:1,pulse:1},
  {name:'Moteurs',engine:1.5,shield:.75,pulse:.75},
  {name:'Bouclier',engine:.75,shield:1.5,pulse:.75},
  {name:'Impulsions',engine:.75,shield:.75,pulse:1.5}
]
export function systems(p,input,dt,route){
  if(Number.isInteger(input.power)&&circuits[input.power])p.power=input.power
  const c=circuits[p.power]
  p.lock=Math.max(0,p.lock-dt)
  p.shield=Math.min(p.fault==='bow'?.6:c.shield>1?1.5:1,p.shield+dt*.22*c.shield)
  if(p.heat>=1)p.hot=true
  const hot=p.heat>.52
  p.radiator+=((hot||p.heat>.32&&p.radiator>.5?1:0)-p.radiator)*dt*4
  const load=(route?.ionLoad??(route?.exposed?1:0))*(p.power===2?.65:1)
  p.rechargeFactor=1-.78*load
  const extra=p.power===1?.09:0
  p.heat=Math.max(0,Math.min(1,p.heat+dt*((p.thrust||0)*(.19+extra)+
    load*.54-(p.module==="cool"?.16:.083)-p.radiator*(p.fault==='radiator'?.08:.18))))
  if(p.heat>=1)p.hot=true
  if(p.heat<.58)p.hot=false
  // The shield bus powers emergency isolation valves. No hull points recovered.
  if(p.fault||p.leak||p.cells){
    const safe=p.power===2&&!input.fire&&!input.dash&&!p.lock&&!p.hot&&(p.thrust||0)<.12
    p.service=safe?Math.min(4,(p.service||0)+dt):0
    if(p.service>=4){p.service=0;p.leak=0;p.fault=null;p.cells=null;p.burns=[]}
  }else p.service=0
  p.drive=p.baseDrive*c.engine*(1-.18*load)*(p.hot?.53:1)*(p.fault==='engine'?.66:1)
  p.pulse=c.pulse*(p.hot?.55:1)
}
export function strike(p,nx,ny){
  if(p.lock||p.guard)return
  p.service=0
  p.lock=.65
  p.flash=.28
  if(p.shield>=1){p.shield-=1;return}
  p.hp=Math.max(0,p.hp-1)
  const along=nx*Math.cos(p.a)+ny*Math.sin(p.a)
  p.scar=[-along*1.1,.52*(nx*Math.sin(p.a)-ny*Math.cos(p.a))]
  p.fault=along>.52?'engine':along<-.52?'bow':'radiator'
  if(p.fault==='bow')p.shield=0
  p.panel={x:p.x,y:p.y,vx:p.vx-nx*2,vy:p.vy-ny*2,life:3}
}
export function rotateHull(p,angle,dt){
  const delta=angle-p.a
  const error=Math.atan2(Math.sin(delta),Math.cos(delta))
  p.torque=Math.max(-20,Math.min(20,error*52-p.omega*11))*Math.sqrt(p.drive)
  p.omega+=p.torque*dt
  p.a+=p.omega*dt
}
