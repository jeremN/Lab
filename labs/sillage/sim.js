import {radius as freeRadius} from './distances.js'
import {countermeasures} from './echoes.js'
import {puncture,depressurize,unbalance} from './pressure.js'
import {nefs} from './nefs.js'
import {curve} from './coursiers.js'
import {armament,batteries,discharge,disrupt,lance,guideMissile,reactorHit} from './weapons.js'
import {battery,defend,approach as launchWave} from './defense.js'
import {rangeSession} from './range.js'
import {cargoMass} from './horizons.js'
import {systems,strike,rotateHull} from './systems.js'
import {voyage} from './voyage.js'
import {random} from './render.js'
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const createPilot=(s)=>({x:-s*8,y:s*4,vx:0,vy:0,a:s>0?-.46:Math.PI-.46,hp:5,charge:1,cd:0,guard:0,flash:0})
// Dimensionless arena units. The same integrator drives the flight forecast.
export function drift(p,moon,dt,ax=0,ay=0){
  if(moon){
    const dx=moon.x-p.x,dy=moon.y-p.y
    const factor=moon.mu/Math.max(moon.r,Math.hypot(dx,dy))**3
    ax+=dx*factor;ay+=dy*factor
  }
  p.vx+=ax*dt;p.vy+=ay*dt
  p.x+=p.vx*dt;p.y+=p.vy*dt
}
export const fleet={
 ...nefs,
 vesper:{size:1.41,hp:7,drive:1.16,span:0},
 palan:{size:1.35,hp:10,drive:.68,span:0},
 dard:{size:.93,hp:5,drive:1.28,span:.39},
 orque:{size:1.31,hp:9,drive:.81,span:.57},
 kite:{size:1.16,hp:7,drive:1.02,span:.68},
 dread:{size:1.55,hp:12,drive:.61,span:.66},
 hangarship:{size:1.42,hp:8,drive:.72,span:.76},
 hauler:{size:1.24,hp:9,drive:.83,span:.64},
 destroyer:{size:1.04,hp:6,drive:1.14,span:.43},
 cruiser:{size:1.36,hp:10,drive:.64,span:.69},
 tender:{size:1.18,hp:7,drive:.89,span:.56},
 lab:{size:.96,hp:5,drive:1.06,span:.36},
 fork:{size:1.04,hp:6,drive:.92,span:.59},
 cistern:{size:1.29,hp:9,drive:.62,span:.52},
 carrier:{size:1.26,hp:7,drive:.73,span:.68},
 miner:{size:1.21,hp:8,drive:.8,span:.51},
 supply:{size:1.08,hp:6,drive:1.05,span:.42},
 courier:{size:.72,hp:3,drive:1.55,span:.31},
 salvager:{size:1.16,hp:7,drive:.87,span:.58},
 survey:{size:.94,hp:4,drive:1.12,span:.29},
 frigate:{size:1,hp:5,drive:1,span:.38},
 corvette:{size:.79,hp:4,drive:1.38,span:.48},
 tanker:{size:1.23,hp:8,drive:.66,span:.54},
 flagship:{size:1.32,hp:6,drive:.77,span:.63}
}
function advanceRocks(state,dt){
 const {rocks,moon}=state
 for(let i=rocks.length-1;i>=0;i--){
  const a=rocks[i]
  if(a===moon)continue
  if(a.fragment&&(a.life-=dt)<=0){rocks.splice(i,1);continue}
  a.spin+=a.rate*dt
  a.flash=Math.max(0,a.flash-dt)
  if(!a.vx&&!a.vy)continue
  a.x+=a.vx*dt;a.y+=a.vy*dt
  const limit=state.boundary+1-a.r,l=Math.hypot(a.x,a.y)
  if(l>limit){
   a.x*=limit/l;a.y*=limit/l
   const outward=Math.max(0,(a.vx*a.x+a.vy*a.y)/limit)
   a.vx-=1.7*outward*a.x/limit;a.vy-=1.7*outward*a.y/limit
  }
  for(const b of rocks){
   if(b===a)continue
   const x=a.x-b.x,y=a.y-b.y,d2=x*x+y*y
   if(!d2||d2>=(a.r+b.r)**2)continue
   const d=Math.sqrt(d2),nx=x/d,ny=y/d
   const share=b===moon?1:b.r**3/(a.r**3+b.r**3)
   const impulse=-1.65*Math.min(0,(a.vx-(b.vx||0))*nx+(a.vy-(b.vy||0))*ny)
   const overlap=a.r+b.r-d
   a.x+=nx*overlap*share;a.y+=ny*overlap*share
   a.vx+=nx*impulse*share;a.vy+=ny*impulse*share
   if(b!==moon){
    b.x-=nx*overlap*(1-share);b.y-=ny*overlap*(1-share)
    b.vx-=nx*impulse*(1-share);b.vy-=ny*impulse*(1-share)
   }
  }
 }
}
function fracture(state,o,b,rand){
 const {rocks}=state
 if(o===state.moon)return
 const l=Math.hypot(b.vx,b.vy)||1
 const kick=.76/Math.max(.7,o.r**2)
 o.vx+=kick*b.vx/l;o.vy+=kick*b.vy/l
 o.rate+=(rand()-.5)*.51;o.flash=.18
 o.split=Math.atan2(b.y-o.y,b.x-o.x)-o.spin
 const broken=--o.hp<=0
 if(broken)rocks.splice(rocks.indexOf(o),1)
 if(o.fragment)return
 const limit=16-rocks.filter(q=>q.fragment).length
 const start=Math.atan2(b.y-o.y,b.x-o.x)
 for(let i=0;i<Math.min(limit,broken?4:1);i++){
  const a=start+i*1.571,r=broken?o.r*(.23+rand()*.16):.2
  const offset=broken?o.r*.63:o.r+r
  const speed=.9+rand()*1.7
  rocks.push({x:o.x+Math.cos(a)*offset,y:o.y+Math.sin(a)*offset,r,
   vx:o.vx+speed*Math.cos(a),vy:o.vy+speed*Math.sin(a),fragment:true,
   hp:1,life:9+rand()*5,spin:a,rate:rand()*3-1.5,flash:.12,meshId:4+Math.floor(rand()*18)})
 }
}
// Launch in pairs, fan out, then converge on the moving hangar.
export const hasDrones=kind=>['flagship','carrier','hangarship','cathedrale'].includes(kind)
function escort(state,launch,dt,event){
 const {player:p,drones}=state
 state.recharge=Math.max(0,state.recharge-dt)
 if(launch&&state.route&&drones.some(d=>d.age>1&&d.age<4)){
  for(const d of drones)d.age=Math.max(4.09,d.age)
 }
 if(launch&&!state.recharge){
  state.recharge=12
  for(let i=0;i<8;i++)drones.push({age:-Math.floor(i/2)*.15,side:i%2?1:-1,index:i})
  event('launch',p)
 }
 for(let i=drones.length-1;i>=0;i--){
  const d=drones[i],t=d.age+=dt
  if(t<0)continue
  if(t>=5){
   drones.splice(i,1)
   if(!drones.length){p.hp=Math.min(p.maxHp,p.hp+1);event('dock',p)}
   continue
  }
  const f=Math.min(1,t/.94,(5-t)/.91)
  const angle=p.a+d.side*1.57
  const a=d.side*(t*1.53+Math.floor(d.index/2)*1.57)
  const radius=3.12+.43*Math.cos(t*2+d.index)
  const x=p.x+(1-f)*Math.cos(angle)+f*radius*Math.cos(a)
  const y=p.y+(1-f)*Math.sin(angle)+f*radius*Math.sin(a)
  d.angle=d.x==null?angle:Math.atan2(y-d.y,x-d.x)
  d.x=x;d.y=y
 }
}
export function duel(seed,level,event,flight='inertia',kind='frigate',trip=null,targetKind=null){
  const inertial=flight!=='assist'||['moon','well'].includes(trip?.sector)
  const rand=random(seed),player=createPilot(1),bot=createPilot(-1)
  Object.assign(player,fleet[kind],{maxHp:fleet[kind].hp})
  Object.assign(player,{baseDrive:player.drive,power:0,omega:0,shield:0,lock:0,heat:0,radiator:0,pulse:1})
  if(trip?.module==='drive')player.baseDrive*=1.15
  player.module=trip?.module
  if(trip?.space)player.baseDrive*=1+Math.min(5,trip.guilds?.[0]||0)*.02
  Object.assign(bot,fleet.frigate,{maxHp:5,span:.51})
  const rocks=[[-14,-5,2.7],[15,5,3],[-1,-10,2],[3,11,1.8]].map(([x,y,r])=>({x,y,r}))
  for(let i=0;i<140&&rocks.length<22;i++){
    const a=rand()*Math.PI*2,l=14+rand()*12
    const p={x:l*Math.cos(a),y:l*Math.sin(a),r:.55+rand()*2.2}
    if(rocks.every(o=>dist(o,p)>o.r+p.r+1.6)&&dist(player,p)>6&&dist(bot,p)>6)rocks.push(p)
  }
  rocks.forEach((o,i)=>Object.assign(o,{vx:0,vy:0,spin:i*2.31,rate:.03,meshId:i,hp:Math.ceil(o.r*1.6),flash:0}))
  const moon=trip?.sector==='well'?{x:-1,y:-8,r:1.65,mu:242}:(trip?trip.sector==='moon':flight==='orbit')?{x:-1,y:trip?-9:-4.6,r:2.28,mu:178}:null
  if(moon){
    rocks.push(moon)
    for(const p of [player,bot]){
      const l=dist(p,moon),rate=Math.sqrt(moon.mu/l**3)
      p.vx=-(p.y-moon.y)*rate;p.vy=(p.x-moon.x)*rate
    }
  }
  const state={boundary:trip?.space?freeRadius:25,weapon:armament(kind),player,bot,moon,inertial,rocks,kind,drones:[],recharge:0,pulses:[],time:0,slow:0,step}
  if(!trip){state.pdc=battery();state.nextWave=6}
  if(!trip&&Object.hasOwn(fleet,targetKind)){
    const range=rangeSession(state,targetKind,fleet[targetKind])
    const emit=event
    event=(type,o,shot)=>{
      emit(type,o,shot)
      range.impact(type,o)
    }
  }
  if(trip)state.route=voyage(state,trip)
  const obstacles=trip?[...rocks,...state.route.contacts]:rocks
  bot.cd=1.2
  function move(p,other,x,y,fire,dash,angle,dt,brake=false){
    const d=Math.max(1,Math.hypot(x,y))
    x/=d;y/=d
    const delta=angle-p.a
    if(p===player){
      if(trip?.horizons?.manual&&!x&&!y&&!brake){p.a+=p.omega*dt;p.torque=0}
      else rotateHull(p,angle,dt)
    }
    else p.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*12*p.drive)
    p.guard=Math.max(0,p.guard-dt);p.flash=Math.max(0,p.flash-dt)
    p.charge=Math.min(1,p.charge+dt*.49*(p.fastCharge?1.15:1)*(p.module==="capacitor"?1.3:1)*(p.rechargeFactor??1));p.cd-=dt
    if(dash&&p.charge>=1){
      if(!x&&!y){x=-Math.sin(p.a);y=Math.cos(p.a)}
      if(inertial){p.vx+=x*5.4;p.vy+=y*5.4}
      else {p.vx=x*21;p.vy=y*21}
      p.dashVector={x,y};p.guard=.27;p.charge=0
      event('dash',p)
    }
    if(inertial){
      const acceleration=11*p.drive*(p.leak&&p!==player?.66:1)
      if(brake){
        // Apply at most one tick of retrograde thrust. Never reverse at rest.
        const speed=Math.hypot(p.vx,p.vy),limit=acceleration*dt
        const norm=Math.max(limit,speed)
        x=-p.vx/norm;y=-p.vy/norm
        if(speed<=limit){
          p.vx=p.vy=0
          drift(p,moon,dt)
        }else drift(p,moon,dt,x*acceleration,y*acceleration)
      }else drift(p,moon,dt,x*acceleration,y*acceleration)
    }else{
      const drag=Math.exp(-dt*3.1*Math.sqrt(p.drive))
      p.vx=p.vx*drag+x*dt*22*p.drive;p.vy=p.vy*drag+y*dt*22*p.drive
      p.x+=p.vx*dt;p.y+=p.vy*dt
    }
    unbalance(p,x,y,dt)
    p.tx=x;p.ty=y;p.thrust=Math.hypot(x,y)
    for(const o of [...obstacles,other,{x:0,y:0,r:-26}]){
      if((trip&&o===bot)||(state.front&&o===other&&!other.hp))continue
      const l=dist(p,o)||.001,dx=(p.x-o.x)/l,dy=(p.y-o.y)/l
      const overlap=o.r<0?state.boundary-l:(o.r||1.1*other.size)+1.08*p.size-l
      if(o.r<0?overlap>=0:overlap<=0)continue
      p.x+=dx*overlap;p.y+=dy*overlap
      const speed=(p.vx-(o.vx||0))*dx+(p.vy-(o.vy||0))*dy
      if(speed*overlap<0){state.route?.impact(Math.abs(speed));if(trip&&Math.abs(speed)>4.5)strike(p,dx,dy);p.vx-=1.4*speed*dx;p.vy-=1.4*speed*dy}
    }
    if(p===player)p.fireBearing=angle
    if(p===player&&state.weapon==='beam')lance(state,p,fire,event,(o,b)=>fracture(state,o,b,rand))
    else if(p===player)discharge(state,p,fire,event)
    else if(fire&&p.cd<=0){
      p.firedAt=state.time
      p.cd=state.front?(p.side===1?1.38:2.1-level*.23)+rand()*.45:1.55-level*.28+rand()*.32
      const speed=p.side===1?19:15+level*2
      const c=Math.cos(p.a),s=Math.sin(p.a),x=p.x+c*p.size,y=p.y+s*p.size
      const shot={x,y,ox:x,oy:y,vx:c*speed,vy:s*speed,owner:p,type:'pulse'}
      state.pulses.push(shot)
      event('pulse',p,shot)
    }
  }
  function step(input,dt){
    const f=state.front
    if(!player.hp||(f?f.won:!bot.hp))return
    systems(player,input,dt,state.route)
    const h=trip?.horizons
    if(h?.real)player.drive*=(h.fuel>0?1:.24)/(1+.12*cargoMass(trip)+.001*h.fuel)
    if(h?.cooling)player.radiator=Math.min(1,player.radiator+dt*5)
    if(player.panel){
      const o=player.panel
      o.x+=dt*o.vx;o.y+=dt*o.vy
      if((o.life-=dt)<=0)player.panel=null
    }
    state.time+=dt
    advanceRocks(state,dt)
    if(trip){
      const {x,y,a}=state.route.steer(input)
      move(player,bot,x,y,false,input.dash,a,dt,input.brake)
      if(hasDrones(kind))escort(state,input.launch,dt,event)
      state.route.update(dt)
      if(!player.hp)state.route.failed="Coque perdue"
      return
    }
    if(f)f.tick(dt,move)
    if(f?.won)return
    const aim=state.bot
    const mark=state.range?.aim()||aim
    const dx=player.x-mark.x,dy=player.y-mark.y,d=dist(aim,player)||1
    const orbit=Math.sin(state.time*.98)*(.22+level*.17),approach=Math.max(-1,Math.min(1,(d-14)*.19))
    const evasive=!f&&level>0&&state.pulses.some(b=>b.owner===player&&dist(b,bot)<3.3)&&rand()<level*.043
    const damping=inertial ? .15 : 0
    const lead=inertial?d/(15+level*2):0
    if(state.range)state.range.tick(dt)
    else if(!f)move(bot,player,(dx*approach-dy*orbit)/d-damping*bot.vx,(dy*approach+dx*orbit)/d-damping*bot.vy,true,evasive,Math.atan2(dy+player.vy*lead,dx+player.vx*lead)+Math.sin(state.time*4)*(.12-level*.055),dt)
    move(player,aim,input.x,input.y,input.fire,input.dash,input.angle??Math.atan2(-dy-aim.vy*(inertial?d/batteries[state.weapon].speed:0),-dx-aim.vx*(inertial?d/batteries[state.weapon].speed:0)),dt,input.brake)
    if(hasDrones(kind))escort(state,input.launch,dt,event)
    for(const o of f?[player,...f.invaders,...f.defenders]:[player,bot]){
      if(!o.hp)continue
      depressurize(o,dt,!!state.range&&o===bot)
      if(!o.burns?.length)continue
      if(o.burns[0]<=state.time){
        o.burns.shift()
        o.hp--;o.flash=.2
        event('hit',o,{x:o.x,y:o.y,vx:0,vy:0,type:'plasma'})
      }
    }
    const range=state.range,source=state.bot
    if(source.hp&&state.time>=state.nextWave&&(range?range.incoming:f||level>0)){
      launchWave(state,source,range?6:f||level===2?4:2)
      state.nextWave=state.time+(range?4:9)
    }
    countermeasures(state.pdc,player,state.pulses,dt,player.guard?'flare':player.power===2?'jam':'off')
    if(range)countermeasures(range.bank,bot,state.pulses,dt,range.counter)
    defend(state.pdc,player,state.pulses,dt,event)
    if(range?.defense){
      defend(range.bank,bot,state.pulses,dt,event)
      range.stops=range.bank.stops
    }
    state.pulses=state.pulses.filter(b=>{
      if(b.dead)return false
      if(b.arc)curve(b,dt)
      else if(b.vector&&!b.reflected&&!b.spent&&(b.age+=dt)<.41&&b.target.hp){
        const delta=Math.atan2(b.target.y-b.y,b.target.x-b.x)-Math.atan2(b.vy,b.vx)
        const a=Math.atan2(b.vy,b.vx)+Math.max(-1.3*dt,Math.min(1.3*dt,Math.atan2(Math.sin(delta),Math.cos(delta))))
        b.vx=32*Math.cos(a);b.vy=32*Math.sin(a)
      }
      if(b.type==='swarm'){
        if(!guideMissile(b,state,dt,event))return false
      }
      b.x+=b.vx*dt;b.y+=b.vy*dt
      if(Math.hypot(b.x,b.y)>28)return false
      const hit=rocks.find(o=>dist(b,o)<o.r)
      if(hit){
        fracture(state,hit,b,rand)
        if(b.type==='ion')disrupt(state,b)
        event('spark',b)
        return false
      }
      if(b.inside){
        if(dist(b,b.inside)<=1.12*b.inside.size)return true
        if(b.type==='rail')puncture(b.inside,b,true)
        event('exit',b)
        b.inside=null;b.ox=b.x;b.oy=b.y
      }
      const target=f?(b.owner.side===1?f.invaders:[player,...f.defenders]).find(t=>t.hp&&dist(b,t)<=(t.guard?2.45:1.12)*t.size):b.owner===player?bot:player
      if(!target||!target.hp)return true
      if(dist(b,target)>(target.guard?2.45:1.12)*target.size)return true
      if(range&&target===player){
        range.through++
        event('shield',player,b)
        return false
      }
      if(target.guard){
        const l=dist(b,b.owner)||1
        b.vx=(b.owner.x-b.x)*30/l;b.vy=(b.owner.y-b.y)*30/l
        b.reflected=true;b.ox=b.x;b.oy=b.y;b.owner=target;state.slow=.24;event('parry',b);return true
      }
      if(b.type==='ion')disrupt(state,b)
      if(target===player&&player.lock){
        event('deflect',b)
        return false
      }
      const absorbed=target===player?player.shield>=1:!!state.range?.shield
      // Keep damage integral for repairs and HUD, even on mixed loadouts.
      if(b.type==='gun'&&!absorbed){
        target.pitting=((target.pitting||0)+1)%8
        if(target.pitting){
          target.flash=.045
          event('graze',target,b)
          return false
        }
      }
      const before=target.hp
      const damage=b.type==='rail'&&!b.spent?2:1
      if(target===player){
        const speed=Math.hypot(b.vx,b.vy)||1
        strike(player,-b.vx/speed,-b.vy/speed)
        if(!absorbed)player.hp=Math.max(0,player.hp-damage+1)
      }else if(!absorbed){target.hp=Math.max(0,target.hp-damage);target.flash=.24}
      if(!absorbed)reactorHit(target,b,before)
      if(!absorbed&&b.type==='plasma'&&target.hp){
        const burns=target.burns??=[]
        if(burns.length<3)burns.push(state.time+1.45)
      }
      event(absorbed?'shield':'hit',target,b)
      if(!absorbed&&(damage===2||b.type==='gun'&&!b.spent)){
        b.inside=target
        b.spent=true
        b.vx*=.68;b.vy*=.68
        return true
      }
      return false
    })
  }
  return state
}

// Assisted flight compensates for momentum near the finger. Orbital flight
// uses the displacement as thrust, so lifting the finger leaves velocity intact.
export function dragCommand(grip,p,screenX,screenY,scale,orbital,dash){
  const dx=grip.x+grip.dx-screenX,dy=(grip.y+grip.dy-screenY)/.84
  const distance=Math.hypot(dx,dy)
  if(orbital||dash){
    if(distance<4)return {x:0,y:0}
    const length=dash?distance:Math.max(distance,48)
    return {x:dx/length,y:dy/length}
  }
  // With the simulator's linear drag this gives a near-critically damped approach.
  const x=(distance<3?0:dx*2.2/scale)-p.vx*.48
  const y=(distance<3?0:dy*2.2/scale)-p.vy*.48
  const length=Math.max(1,Math.hypot(x,y))
  return {x:x/length,y:y/length}
}

// A floating stick lives in screen coordinates. Slide its origin on overtravel
// so reversing direction never requires dragging back across the screen.
export function thumbCommand(grip,x,y,radius=40){
  const dead=5
  const dx=x-grip.startX,dy=y-grip.startY,d=Math.hypot(dx,dy)
  if(d<=dead)return {x:0,y:0}
  if(d>radius){
    grip.startX=x-radius*dx/d
    grip.startY=y-radius*dy/d
  }
  const gain=Math.min(1,(d-dead)/(radius-dead))/d
  return {x:dx*gain,y:dy*gain}
}
