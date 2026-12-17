import {universe} from './system10.js'
import {fleet} from './sim.js'
import {kit} from './equipment.js'

export const sectors=['Anneaux de Sélène','Brumes de Myr','Arc de Volta']
export const factions=['Ligue','Consortium']
export const modules=['Chantier','Batterie','Raffinerie']
const clamp=(v,n,m)=>Math.max(n,Math.min(v,m))
export function restore(s={}){
 const num=(v,d,m)=>Number.isInteger(v)&&v>=0&&v<=m?v:d
 return {orbit:universe(s?.orbit),credits:num(s?.credits,30,1e8),cargo:num(s?.cargo,0,6),day:num(s?.day,1,1e7),
 rep:factions.map((_,i)=>num(s?.rep?.[i],0,99)),ports:sectors.map((_,i)=>({
  stock:num(s?.ports?.[i]?.stock,6+i*3,20),built:num(s?.ports?.[i]?.built,0,7),
  control:num(s?.ports?.[i]?.control,[25,50,75][i],100)}))}
}
export function price(port){return 21-port.stock}
export function exchange(s,i,action){
 const q=s.ports[i],cost=price(q)
 if(action==='buy'&&s.credits>=cost&&q.stock&&s.cargo<6){
  s.credits-=cost;s.cargo++;q.stock--
 }else if(action==='sell'&&s.cargo&&q.stock<20){
  s.cargo--;q.stock++;s.credits+=Math.max(1,cost-1)
 }else if(Number.isInteger(action)&&action>=0&&action<=2&&!(q.built&1<<action)&&s.credits>=20){
  q.built|=1<<action;s.credits-=20
 }else return false
 return true
}
export function resolve(s,zone,side,won){
 const q=s.ports[zone],sign=side?1:-1
 q.control=clamp(q.control+sign*(won?25:-10),0,100)
 s.rep[side]=clamp(s.rep[side]+(won?2:-1),0,99)
 if(won)s.credits+=(s.orbit.officer===2?5:0)+12+Math.min(10,s.rep[side])
 s.day++
 s.ports.forEach((v,i)=>{
  v.stock=clamp(v.stock+(v.built&4?2:0)+((s.day+i)%3===0?2:-1),0,20)
 })
}
const speed=Math.hypot
const dist=(a,b)=>speed(a.x-b.x,a.y-b.y)
export function sortie(s,zone,side,kind){
 const k=kit(kind),h=fleet[kind],q=s.ports[zone]
 const actor=(x,y,hp,a)=>({x,y,hp,a,vx:0,vy:0,cool:0,lost:0,leak:0,jam:0,guard:0})
 const p=actor(-9,0,h.hp+k.hp+Number(!!(q.built&1)),0)
 const enemy=actor(9,0,5+zone,Math.PI)
 const dry=h.size**3,load=.05*s.cargo
 Object.assign(p,{fuel:.24*dry,mass:1.24*dry+load,center:0,omega:0})
 const g={p,enemy,time:0,missiles:[],fx:[],rack:0,queue:0,delay:0,salvos:0,decoy:0,charge:0,result:null,step,hit}
 function spark(x,y,type,a=0,extra={}){g.fx.push({x,y,type,a,born:g.time,...extra})}
 function hit(b,dx,dy){
  const axial=dx*Math.cos(b.a)+dy*Math.sin(b.a)
  const flank=dy*Math.cos(b.a)-dx*Math.sin(b.a)
  b.hp-=2
  const side=flank>0?1:-1
  const detached={pilot:b===p,side,axial,angle:b.a,vx:b.vx,vy:b.vy}
  const engine=axial<-.36&&!(b.lost&(side>0?1:2))
  if(!engine)spark(b.x,b.y,'breach',b.a+Math.atan2(flank,axial),detached)
  if(engine){
   b.lost|=flank>0?1:2
   spark(b.x,b.y,'engine',b.a+Math.PI+(flank>0?-.5:.5),detached)
  }else if(axial>.45)b.jam=4
  else b.leak=5
  spark(b.x,b.y,'impact')
 }
 function launch(b,target,v){
  const lead=Math.min(2,dist(b,target)/v)
  const a=Math.atan2(target.y+target.vy*lead-b.y,target.x+target.vx*lead-b.x)
  b.firedAt=g.time
  g.missiles.push({x:b.x,y:b.y,a,v,target,ttl:7})
 }
 function step(dt,c={}){
  if(g.result!==null)return
  g.time+=dt
  const t=g.time
  for(const a of [p,enemy]){
   for(const prop of ['cool','jam','leak','guard'])a[prop]=Math.max(0,a[prop]-dt)
   if(a.leak){a.vy-=.56*dt;if(Math.floor(t*12)!==Math.floor((t-dt)*12))spark(a.x,a.y,'gas',1.57)}
  }
  g.decoy=Math.max(0,g.decoy-dt);g.charge=Math.max(0,g.charge-dt)
  const dx=c.x||0,dy=c.y||0,len=Math.max(1,speed(dx,dy))
  const error=Math.atan2(enemy.y-p.y,enemy.x-p.x)-p.a
  p.turn=clamp(Math.atan2(Math.sin(error),Math.cos(error)),-1,1)

  const brake=c.brake?1/Math.max(.25,speed(p.vx,p.vy)):0
  const ax=c.brake?-p.vx*brake:dx/len,ay=c.brake?-p.vy*brake:dy/len
  p.rcs=-ax*Math.sin(p.a)+ay*Math.cos(p.a)
  p.main=ax*Math.cos(p.a)+ay*Math.sin(p.a)
  // Masses in hull-relative units. Cargo is amidships, propellant aft.
  const surviving=2-Number(!!(p.lost&1))-Number(!!(p.lost&2))
  const offset=p.lost===1?-h.span:p.lost===2?h.span:0
  p.mass=dry*(1-.042*(2-surviving))+load+p.fuel
  p.center=(load*.38-p.fuel*.75+.062*dry*(2-surviving))/p.mass
  const burn=dt*dry*(.008*Math.abs(p.main)+.006*Math.abs(p.rcs)+.002*Math.abs(p.turn))
  const supply=burn?Math.min(1,p.fuel/burn):1
  p.fuel=Math.max(0,p.fuel-burn)
  p.main*=supply;p.rcs*=supply
  const thrust=7*(s.orbit.officer===0?1.15:1)*h.drive*k.drive*1.24*dry/p.mass
  const moment=-offset*p.main*thrust-.68*p.rcs*p.center*thrust
  p.omega+=dt*((p.turn*9-p.omega*4)*supply+moment)/(1+p.center*p.center)
  p.a+=dt*p.omega
  p.main*=surviving===2?1:surviving===1?.54:.14
  p.vx+=dt*thrust*(p.main*Math.cos(p.a)-.68*p.rcs*Math.sin(p.a))
  p.vy+=dt*thrust*(p.main*Math.sin(p.a)+.68*p.rcs*Math.cos(p.a))
  if(zone===2&&Math.abs(p.x-4*Math.sin(t))<1.6){
   p.vy+=dt*2*Math.cos(t*2);g.charge=Math.min(3,g.charge+dt*1.6)
  }
  // The rival turns broadside during a reload, exposing the engine flanges.
  enemy.a=Math.atan2(p.y-enemy.y,p.x-enemy.x)+2.4*Math.sin(t*.72)*Math.min(1,enemy.cool)
  enemy.vy=(enemy.lost?.8:2.6)*Math.cos(.64*t)
  enemy.vx=-.7*Math.sin(t*.38)
  for(const a of [p,enemy]){
   for(const axis of ['x','y']){
    const v='v'+axis,lim=axis==='x'?14:8
    a[axis]+=dt*a[v]
    if(Math.abs(a[axis])>lim){a[axis]=clamp(a[axis],-lim,lim);a[v]*=-.45}
   }
  }
  if(c.fire&&!p.cool&&!p.jam){
   launch(p,enemy,9);p.cool=(s.orbit.officer===1?1.13:1.42)/k.rate;g.salvos++
  }
  g.rack=Math.max(0,g.rack-dt);g.delay=Math.max(0,g.delay-dt)
  if(c.volley&&!g.rack&&!p.jam){g.queue=3;g.rack=9}
  if(g.queue&&!g.delay){
   launch(p,enemy,6.8)
   const m=g.missiles.at(-1)
   m.a+=(g.queue-2)*.34;m.torpedo=true
   g.queue--;g.delay=.27
  }
  if(!enemy.cool&&!enemy.jam){launch(enemy,p,6+zone);enemy.cool=2.18-zone*.24}
  if(c.decoy&&!g.decoy){g.decoy=5;g.charge=0;spark(p.x,p.y,'flare')}
  for(const m of g.missiles){
   const b=m.target,d=dist(m,b),incoming=b===p
   if(incoming&&g.decoy>4&&d<9){m.ttl=0;spark(m.x,m.y,'flare');continue}
   const reload=incoming?(q.built&2?2.4:5):6
   if(!b.guard&&!b.jam&&d<3.6&&(!incoming||!g.charge)){
    b.guard=reload;m.ttl=0;spark(m.x,m.y,'intercept',0,{fromX:b.x,fromY:b.y});continue
   }
   if(d<1.3){hit(b,(m.x-b.x)/(d||1),(m.y-b.y)/(d||1));m.ttl=0;continue}
   const gap=Math.atan2(b.y-m.y,b.x-m.x)-m.a
   const rate=zone===1?1.32:2.6
   m.a+=clamp(Math.atan2(Math.sin(gap),Math.cos(gap)),-dt*rate,dt*rate)
   m.x+=dt*m.v*Math.cos(m.a);m.y+=dt*m.v*Math.sin(m.a);m.ttl-=dt
  }
  g.missiles=g.missiles.filter(m=>m.ttl>0)
  g.fx=g.fx.filter(f=>t-f.born<(['engine','breach'].includes(f.type)?6:.64))
  if(p.hp<=0||enemy.hp<=0||t>=90)g.result=p.hp>0&&enemy.hp<=0
 }
 return g
}
