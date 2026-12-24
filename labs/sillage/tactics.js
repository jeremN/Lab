import {eject,steer,sweep,distance3,canIntercept} from './flight.js'
import {engineSample} from './ordnance.js'
import {rangeMap,rangeDirector} from './arsenal.js'
import {armada,orbitalMap} from './wing.js'
const {cos,sin,hypot,atan2,PI,min,max,abs}=Math
const clamp=(x,a,b)=>min(b,max(a,x))
export const distance=(a,b)=>hypot(a.x-b.x,a.y-b.y)
const bearing=(a,b)=>atan2(b.y-a.y,b.x-a.x)
const delta=a=>atan2(sin(a),cos(a))
export const sectors=['Proue','Tribord','Poupe','Bâbord']
export const modules=['Réacteur','Habitats','Radiateurs']
export const maps={
 arsenal:rangeMap,orbite:orbitalMap,
 rempart:{ships:[[71,32],[17,17],[24,48]],rocks:[[11,35,3],[38,6,4],[49,22,3],[57,53,4],[88,13,5],[83,48,2],[6,9,2]]},
 exode:{ships:[[29,34],[91,35],[69,53]],rocks:[[11,51,4],[52,38,3],[84,47,3],[6,32,2],[94,5,3]]}
}
export function readMap(data){
 if(!Array.isArray(data?.ships)||!Array.isArray(data.rocks)||data.ships.length!==3||data.rocks.length>18)return null
 const all=[...data.ships,...data.rocks]
 for(const [i,p] of all.entries()){
  if(!Array.isArray(p)||p.length!==(i<3?2:3)||!p.every(Number.isFinite))return null
  const [x,y,r=4]=p
  if(r<2||r>5||x<r||x>100-r||y<r||y>60-r)return null
  for(const [u,v,s=4] of all.slice(0,i))if(hypot(x-u,y-v)<s+r+1)return null
 }
 return structuredClone(data)
}
export function obstruction(a,b,rocks){
 const dx=b.x-a.x,dy=b.y-a.y
 let best=Infinity,hit
 for(const q of rocks){
  if(q===b||q.hp<=0)continue
  const f=clamp(((q.x-a.x)*dx+(q.y-a.y)*dy)/(dx*dx+dy*dy||1),0,1)
  if(f<best&&hypot(a.x+dx*f-q.x,a.y+dy*f-q.y)<q.r){hit=q;best=f}
 }
 return hit
}
export const commands={
 vesper:{hp:78,drive:1.32,r:3,shield:22},
 palan:{hp:120,drive:.72,r:3.35,shield:34}
}
export function battle(mode='rempart',map=maps[mode],kind='dread'){
 const profile=mode!=='arsenal'&&Object.hasOwn(commands,kind)?commands[kind]:null
 const escort=mode==='exode',rocks=map.rocks.map(([x,y,r])=>({x,y,r,hp:r*3,max:r*3,stone:true}))
 function vessel(x,y,id){
  const player=id===0,ark=id===-1
  const max=ark?135:player?100:55
  return {x,y,id,ark,r:ark?4:player?3.5:2.4,a:player&&!escort?PI:ark?0:player?-.15:bearing({x,y},{x:50,y:30}),
   vx:0,vy:0,hp:player&&!escort?72:max,max,shield:player?16:ark?28:6,capacity:player?26:ark?28:6,
   armor:player?[18,14,9,14]:[5,4,3,4],parts:[40,40,40],cool:2+id*.53,defense:0,
   guns:(ark?[]:player?[-1,1]:[0]).map(side=>({side,a:0,wait:player?0:1.6+id*.64,burst:0}))}
 }
 function spawn(i){
  const [x,y]=map.ships[i]
  return vessel(x,y,mode==='arsenal'&&i>=4?2-i:i)
 }
 const ships=map.ships.map((_,i)=>spawn(i))
 let p=ships[0]
 if(profile){
  Object.assign(p,{kind,r:profile.r,max:profile.hp,hp:escort?profile.hp:Math.round(profile.hp*.72),capacity:profile.shield})
 }
 const ark=escort?vessel(21,17,-1):null
 if(ark)ships.push(ark)
 const g={ships,rocks,p,ark,time:0,crew:escort?4:3,power:0,duty:0,heat:0,flux:0,repair:0,focus:null,shots:[],wakes:[],events:[],result:'',reserve:true,charge:0,lock:null,fuel:100,spin:0}
 if(mode==='orbite')armada(g,vessel)
 if(mode==='arsenal')g.demo=rangeDirector(g,i=>{
  ships[i]=spawn(i)
  if(i===0){g.p=p=ships[i];g.spin=0}
 },(q,b,side)=>fire(q,b,{a:bearing(q,b)+side*.32,side},true))
 const effect=(type,x,y,size,angle=0,z=0)=>g.events.push({type,x,y,z,size,angle,start:g.time})
 function hit(q,amount,from){
  if(q.hp<=0)return
  const a=bearing(q,from)
  let d=amount
  if(!q.stone){
   // A rapid second hit on the same local emitter bypasses part of the screen.
   const sector=(4+Math.round(delta(a-q.a)/(PI/2)))%4
   q.emitters??=[0,0,0,0]
   const overload=!q.ark&&q.emitters[sector]>g.time
   const blocked=min(q.shield,d*(overload?.45:1))
   if(blocked>3&&!q.ark)q.emitters[sector]=g.time+2.6
   q.shield-=blocked;d-=blocked
   if(blocked&&amount>.2){
    effect('shield',q.x,q.y,q.r,a)
    if(g.demo){
     const x=from.x-q.x,y=from.y-q.y
     q.ripple={x:x*cos(q.a)+y*sin(q.a),y:y*cos(q.a)-x*sin(q.a),z:from.z||0,start:g.time}
    }
   }
   if(!d)return
   if(q.ark){
    const j=clamp(Math.round(1+(from.x-q.x)/7),0,2)
    if(q.parts[j]&&q.parts[j]<=d)effect('break',q.x+(j-1)*10,q.y,2.4)
    q.parts[j]=max(0,q.parts[j]-d)
    if(!q.parts[1])q.hp=0
   }else{
    const j=(4+Math.round(delta(a-q.a)/(PI/2)))%4
    const absorb=min(q.armor[j],d*.7)
    q.armor[j]-=absorb;d-=absorb
    if(!q.armor[j]&&d>1){
     q.breach=j;q.leak=5
     effect('vent',q.x,q.y,q.r,a)
    }
   }
  }
  if(q===g.wing?.hive){
   q.lastWound=g.time
   q.scar=[.99*cos(a-q.a),-.56*sin(a-q.a)]
  }
  q.hp=max(0,q.hp-d)
  if(q.hp&&from.missile)effect('spark',from.x,from.y,1,a,from.z)
  else if(!q.hp||amount>.2)effect(q.hp?'spark':'break',q.x+cos(a)*(q.hp?q.r:0),q.y+sin(a)*(q.hp?q.r:0),q.hp?1:q.r,a)
  if(!q.hp){
   q.death=g.time
   if(g.focus===q)g.focus=null
  }else if(!q.stone&&q.hp<q.max*.55&&amount>1)effect('vent',q.x,q.y,q.r,a)
 }
 function patch(){
  if(g.repair||g.crew<=Number(!!g.duty)||g.result)return
  const a=ark&&distance(p,ark)<19&&ark.parts.some(v=>v<40)?ark:p
  if(a.hp===a.max&&a===p&&p.armor.every((n,i)=>n===[18,14,9,14][i]))return
  g.crew--;g.repair=5
  a.hp=min(a.max,a.hp+21)
  if(a.ark)a.parts=a.parts.map(n=>min(40,n+14))
  else {p.leak=0;p.armor=p.armor.map((n,j)=>min([18,14,9,14][j],n+6))}
  effect('repair',a.x,a.y,a.r)
 }
 function fire(q,b,gun,missile=false){
  gun.firedAt=g.time
  const a=gun.a,side=gun.side*q.r*.65
  const x=q.x-side*sin(q.a)+cos(a)*q.r*.56,y=q.y+side*cos(q.a)+sin(a)*q.r*.56
  g.shots.push({x,y,a,trail:[],speed:missile?9:76,life:missile?5:1.45,owner:q,target:b,missile})
  if(gun.swarm){
   Object.assign(g.shots.at(-1),{swarm:true,delay:gun.delay,life:5.8})
  }else effect('flash',x,y,missile?.9:.5,a)
  if(missile)eject(g.shots.at(-1),gun.side,gun.side*1.7+g.time*13+a*2)
 }
 function aim(q,b,dt){
  if(!b)return
  const d=distance(q,b),self=q===p
  q.cool-=dt
  for(const gun of q.guns){
   gun.wait-=dt
   const lead=d/76,a=atan2(b.y+(b.vy||0)*lead-q.y,b.x+(b.vx||0)*lead-q.x)
   const arc=delta(a-q.a)
   const free=!gun.side||gun.side*arc>-.28&&abs(arc)<2.78
   const traverse=self&&g.duty===1?5:3.2
   gun.a+=clamp(delta(a-gun.a),-dt*traverse,dt*traverse)
   gun.free=free
   if(!free||d>(self?g.flux>.6?46:84:64)||abs(delta(gun.a-a))>.16||obstruction(q,b,rocks))continue
   if(g.demo&&!g.demo.automatic&&g.demo.weapon!=='guns')continue
   if(gun.wait<=0){
    fire(q,b,gun)
    gun.burst=(gun.burst+1)%3
    gun.wait=gun.burst?.115:self?(g.power===1?.74:1.25)*(q.armor[1+(gun.side<0?2:0)]?1:1.7):2.55
   }
   if(!g.demo&&!self&&!q.fighter&&q.cool<=0){fire(q,b,gun,true);q.cool=8}
  }
 }
 function updateShots(dt){
  let expired=0
  while(expired<g.wakes.length&&g.time-g.wakes[expired].time>1.65)expired++
  if(expired)g.wakes.splice(0,expired)
  for(const m of g.shots){
   m.life-=dt
   if(m.missile){
    if(m.swarm&&!m.target.hp)m.target=g.ships.find(o=>o.id>0&&o.hp)||m.target
    steer(m,dt)
    if(!m.trail.length||distance3(m,m.trail.at(-1))>.6){
     m.alternate=!m.alternate
     g.wakes.push({...engineSample(m,g.time),skip:m.alternate})
     m.trail.push({x:m.x,y:m.y,z:m.z})
     if(m.trail.length>(m.swarm?35:17))m.trail.shift()
    }
    if(p.hp&&m.owner.id>0&&p.defense<=0&&canIntercept(p,m,rocks)){
     p.defense=g.power===2?1.4:4.7;m.life=0
     effect('beam',m.x,m.y,distance(m,p),bearing(m,p),m.z);effect('pulse',m.x,m.y,3,0,m.z);continue
    }
   }
   let q
   if(m.missile)q=sweep(m,dt,rocks,ships)
   else{
    m.x+=dt*m.speed*cos(m.a);m.y+=dt*m.speed*sin(m.a)
    q=rocks.find(o=>o.hp&&distance(o,m)<o.r)||ships.find(o=>o.hp&&o!==m.owner&&(o.id>0)!==(m.owner.id>0)&&(o.ark?hypot((o.x-m.x)/3.3,o.y-m.y)<3:distance(o,m)<o.r))
   }
   if(q){
    m.life=0
    hit(q,m.swarm?1.2:m.missile?13:m.owner===p?1.55:m.owner.id<0?1:m.owner.larva?.57:2.3,m)
    if(m.swarm)effect('ember',m.x,m.y,2.4,0,m.z)
    else if(m.missile)effect('pulse',m.x,m.y,5,0,m.z)
   }
  }
  g.shots=g.shots.filter(m=>m.life>0)
 }
 function step(dt,c={}){
  if(g.result)return
  g.time+=dt
  if(g.demo)c=g.demo.tick()
  for(const q of ships){q.prevX=q.x;q.prevY=q.y}
  g.wing?.update(dt)
  g.events=g.events.filter(e=>g.time-e.start<(e.type==='break'?7:e.type==='vent'||e.type==='pulse'?2:.42))
  g.repair=max(0,g.repair-dt);g.charge=max(0,g.charge-dt*(g.duty===1?1.5:1))
  p.defense-=dt*(g.duty===2?1.6:1)
  if(ark){
   ark.vx=(ark.parts[0]?1.3:.66);ark.x+=dt*ark.vx
   g.flux=clamp((sin(g.time*.39-1)+.3)*.84,0,1)
   const hot=abs(sin(bearing(p,{x:52,y:-40})-p.a))
   g.heat=clamp(g.heat+dt*(g.flux*(.045+.135*hot)-((g.power===2?.107:.068)+(g.duty===2?.045:0))),0,1)
   p.shield=max(0,p.shield-dt*3*g.flux)
   if(g.heat>.9)hit(p,dt*4,ark)
   const drain=g.flux*(ark.parts[2]?1.7:4)
   if(distance(p,ark)<19&&g.power===2)ark.shield=min(28,ark.shield+dt*4)
   hit(ark,drain*dt,{x:ark.x+8,y:0})
   if(g.time-dt<24&&g.time>=24)ships.push(vessel(95,29,3))
  }
  if(!g.wing&&c.reserve&&g.reserve&&g.time>=12){
   g.reserve=false;ships.push(vessel(clamp(p.x+5,4,96),clamp(p.y+8,4,56),-2))
  }
  if(!ark)g.heat=max(0,g.heat-dt*.077)
  const burn=hypot(c.x||0,c.y||0)
  g.fuel=clamp(g.fuel+dt*(burn?-burn*(g.power===3?2:1):g.power===3?2:.38),0,100)
  const mass=.86+.14*g.fuel/100
  const accel=(profile?.drive??1)*(g.fuel>0?1:.27)/mass*(g.power===3?17:10)*(p.armor[2]?1:.55)*(g.heat>.8?.55:1)
  p.vx+=(c.x||0)*accel*dt;p.vy+=(c.y||0)*accel*dt
  if(c.brake){p.vx*=Math.exp(-4*dt);p.vy*=Math.exp(-4*dt)}
  const hostiles=ships.filter(q=>q.id>0&&q.hp)
  const target=g.focus?.hp?g.focus:hostiles.sort((a,b)=>Number(!!obstruction(p,a,rocks))-Number(!!obstruction(p,b,rocks))||distance(p,a)-distance(p,b))[0]
  g.target=target
  for(const q of ships){
   if(!q.hp||q.ark)continue
   if(q.leak>0){
    q.leak=max(0,q.leak-dt)
    const jet=q.a+q.breach*PI/2
    q.vx-=cos(jet)*dt*.48;q.vy-=sin(jet)*dt*.48
    q.shield=max(0,q.shield-2*dt)
    if(Math.floor(q.leak*2)!==Math.floor((q.leak+dt)*2))effect('vent',q.x,q.y,q.r,jet)
   }
   const self=q===p,friendly=q.id<0
   const b=g.demo&&q.id>0&&!p.hp?ships.find(o=>o.id<0&&o.hp):g.wing?g.wing.target(q,target):self||friendly?target:ark&&q.id!==2?ark:p
   const a=q.kind==='halo'?(hypot(q.vx,q.vy)>.2?atan2(q.vy,q.vx):q.a):b?bearing(q,b):q.a
   if(friendly&&g.wing){g.wing.steer(q,b,dt);if(q.docked)continue}
   else if(!self&&b){
    const side=q.id%2?1:-1,d=distance(q,b)
    let dir=a+side*clamp((46-d)*.09,.15,2.4)
    if(!friendly&&!q.larva){
     const missile=g.shots.find(m=>m.missile&&m.target===q&&distance(q,m)<15)
     const wall=q.x<9||q.x>91||q.y<9||q.y>51
     if(wall)dir=atan2(30-q.y,50-q.x)
     else if(missile)dir=bearing(q,missile)+side*PI/2
     else if(q.shield<1&&d<30)dir=a+PI
     else if(obstruction(q,b,rocks))dir=a+side*PI/2
    }
    const speed=q.larva?10:4
    q.vx+=(cos(dir)*speed-q.vx)*dt;q.vy+=(sin(dir)*speed-q.vy)*dt
   }
   const turn=self?(c.turn||0):0
   if(turn)p.manual=true
   if(c.align)p.manual=false
   const rate=self&&p.manual?turn*1.52:clamp(delta(a-q.a)*2,-1.2,1.2)
   if(self)g.spin+=(rate-g.spin)*(1-Math.exp(-dt*8/mass))
   q.a+=dt*(self?g.spin:rate)
   const speed=hypot(q.vx,q.vy),limit=self?16:q.fighter||q.larva?13:5
   if(speed>limit){q.vx*=limit/speed;q.vy*=limit/speed}
   q.x+=q.vx*dt;q.y+=q.vy*dt
   for(const o of [...rocks,...ships]){
    if(o===q||!o.hp||q.kind==='station')continue
    const gap=distance(q,o)-q.r-o.r
    if(gap<0){
     const u=bearing(o,q)
     q.x-=gap*cos(u);q.y-=gap*sin(u)
     q.vx+=cos(u)*dt*6;q.vy+=sin(u)*dt*6
    }
   }
   if(q.x<4||q.x>96)q.vx*=-.4
   if(q.y<4||q.y>56)q.vy*=-.4
   q.x=clamp(q.x,4,96);q.y=clamp(q.y,4,56)
   q.shield=min(q.capacity,q.shield+dt*(self?(g.power===2?2.45:.62):.28))
   aim(q,b,dt)
  }
  if(g.lock&&(g.power!==1||!g.lock.target.hp))g.lock=null
  if(c.prime&&g.power===1&&target&&!g.charge&&!g.lock)g.lock={target,start:g.time}
  const ready=g.lock&&g.time-g.lock.start>=1.25
  if((ready||c.salvo)&&target&&!g.charge){
   if(g.power===1){
    const aimed=g.lock?.target||target
    g.lock=null;g.heat=min(1,g.heat+.31)
    const impact=obstruction(p,aimed,rocks)||aimed
    effect('lance',p.x,p.y,distance(p,impact),bearing(p,impact))
    hit(impact,22,p);g.charge=10
   }else if(!g.wing||g.wing.ammo){
    if(c.swarm){
     g.salvo={start:g.time,wave:0}
     g.heat=min(1,g.heat+.16)
    }else for(const s of [-1,0,1])fire(p,target,{a:bearing(p,target)+s*.64,side:s},true)
    if(g.wing)g.wing.ammo--
    g.charge=c.swarm?11:8
   }
  }
  if(g.salvo&&target&&p.hp){
   const burst=g.salvo
   // Stagger the pods. Launch geometry varies without consuming simulation RNG.
   while(burst.wave<6&&g.time-burst.start>=burst.wave*.155){
    const row=burst.wave++
    for(let i=0;i<6;i++){
     const n=i+row*6
     const prey=g.focus?.hp?g.focus:hostiles[n%hostiles.length]
     const angle=(i-2.5)*.49+.18*sin(n*14.23)
     fire(p,prey,{a:bearing(p,prey)+angle,side:i<3?-1:1,swarm:true,delay:.18+.035*((n*7)%11)},true)
    }
    effect('flash',p.x,p.y,1.45,bearing(p,target))
   }
   if(burst.wave===6)g.salvo=null
  }else g.salvo=null
  updateShots(dt)
  if(g.demo)return
  if(g.wing&&!g.wing.base.hp)g.result='Station perdue'
  else if(!p.hp||ark&&!ark.hp)g.result=ark&&!ark.hp?'Arche perdue':profile?'Vaisseau perdu':'Cuirassé perdu'
  else if(ark?ark.x>=79:!g.wing?.waves&&!ships.some(q=>q.id>0&&q.hp))g.result=ark?'Population évacuée':'Secteur sécurisé'
 }
 return Object.assign(g,{step,hit,patch})
}
