import {puncture} from './pressure.js'
import {bend} from './coursiers.js'
export const batteries={
  beam:{name:'Lance',speed:Infinity},
  swarm:{name:'Nuée',speed:20,delay:3.1,heat:.05},
  plasma:{name:'Plasma',speed:21,delay:1.12,heat:.21},
  gun:{name:'Mitrailleuse',speed:43,delay:.065,heat:.042},
  burst:{name:'Salve',speed:28,delay:1.48,heat:.075},
  vector:{name:'Vecteur',speed:32,delay:1.35,heat:.2},
  rail:{name:'Rail',speed:54,delay:1.1,heat:.2},
  ion:{name:'Ions',speed:18,delay:.82,heat:.14}
}
export function armament(kind){
  if(kind==='cathedrale')return 'swarm'
  if(kind==='bastide'||kind==='vesper')return 'rail'
  if(kind==='mante'||kind==='dard'||kind==='orque')return 'vector'
  if(['cruiser','destroyer','dread','miner'].includes(kind))return 'rail'
  if(['lab','survey','flagship','carrier','hangarship'].includes(kind))return 'ion'
  return 'burst'
}

// A salvo continues after trigger release. The hull can turn between shots.
export function discharge(state,p,fire,event){
  const type=state.weapon,spec=batteries[type]
  if(type==='gun'&&p.hot)return
  if(fire&&p.cd<=0&&!p.rounds){
    p.rounds=type==='swarm'?6:type==='burst'?3:1
    p.cd=spec.delay/p.pulse/(p.rate||1)
    p.nextShot=state.time
  }
  if(!p.rounds||state.time<p.nextShot)return
  p.nextShot=state.time+.075
  p.rounds--
  p.firedAt=state.time
  p.heat=Math.min(1,p.heat+spec.heat)
  const side=type==='rail'?0:((p.barrel=-(p.barrel||1))*p.span*p.size)
  const reach=p.size*(type==='rail'?1.52:1.08)
  const c=Math.cos(p.a),s=Math.sin(p.a)
  const x=p.x+c*reach-s*side,y=p.y+s*reach+c*side
  const shot={x,y,ox:x,oy:y,vx:c*spec.speed,vy:s*spec.speed,owner:p,type}
  if(type==='gun'){
    // Alternating mounts, repeatable dispersion that opens up as the barrels heat.
    p.belt=((p.belt||0)+1)%96
    const a=p.a+Math.sin(p.belt*2.421)*(.004+.028*p.heat)
    shot.vx=spec.speed*Math.cos(a);shot.vy=spec.speed*Math.sin(a)
    shot.tracer=p.belt%3===1
  }
  if(type==='vector'){
    Object.assign(shot,{type:'rail',vector:true,target:state.bot,age:0})
    if(state.range?.curve)bend(shot,state.range.aim(),state.range.curve)
  }
  if(type==='swarm'){
    const a=p.a+Math.sign(side)*(.35+.18*Math.floor(p.rounds/2))
    Object.assign(shot,{x:x-c*reach,y:y-s*reach,vx:8*Math.cos(a),vy:8*Math.sin(a),
      lane:a-p.a,target:state.bot,path:[],nextSample:0,age:0})
  }
  state.pulses.push(shot)
  event('pulse',p,shot)
}

// Ion discharge delays the next shot of nearby hostiles. No friendly fire.
export function disrupt(state,b){
  const f=state.front
  const targets=f?(b.owner.side===1?f.invaders:[state.player,...f.defenders]):
    [b.owner===state.player?state.bot:state.player]
  for(const o of targets){
    if(o.hp&&!o.guard&&Math.hypot(o.x-b.x,o.y-b.y)<=4.5)o.cd=Math.max(o.cd,.52)
  }
}

// A continuous beam clips against the first intersected disc, including cover.
export function lance(state,p,fire,event,fracture){
  if(fire&&p.cd<=0){
    p.cd=1.86/p.pulse/(p.rate||1)
    p.ignition=state.time+.28
    p.nextTick=p.ignition
    event('prime',p)
  }
  const elapsed=state.time-p.ignition
  if(!(elapsed>=0&&elapsed<.57)){state.beam=null;return}
  const c=Math.cos(p.a),s=Math.sin(p.a)
  const ox=p.x+1.4*p.size*c,oy=p.y+1.4*p.size*s
  let length=32,target
  for(const o of [...state.rocks,...(state.front?.invaders||[state.bot])]){
    if(!o.hp&&o!==state.moon)continue
    const x=o.x-ox,y=o.y-oy,r=o.r||o.size*(o.guard?2.45:1.12)
    const near=c*x+s*y,disc=r*r-(s*x-c*y)**2
    if(disc<0||near+Math.sqrt(disc)<0)continue
    const d=Math.max(0,near-Math.sqrt(disc))
    if(d<length){length=d;target=o}
  }
  const ray=state.beam={ox,oy,x:ox+c*length,y:oy+s*length,vx:c,vy:s,type:'beam',owner:p}
  if(state.time<p.nextTick)return
  p.nextTick+=.21;p.firedAt=state.time
  p.heat=Math.min(1,p.heat+.105)
  if(!target)return
  if(target.r){fracture(target,ray);event('spark',ray)}
  else if(target.guard||state.range?.shield)event('shield',target,ray)
  else {target.hp--;target.flash=.19;reactorHit(target,ray,target.hp+1);event('hit',target,ray)}
}

export function guideMissile(b,state,dt,event){
  b.age+=dt
  if(!b.separated&&b.age>=.32){
    b.separated=true
    event?.('booster',b)
  }
  if(b.age>3.1)return false
  if(b.echo){
    if(b.reflected||b.echo.life<=0)b.echo=null
    else if(Math.hypot(b.x-b.echo.x,b.y-b.echo.y)<.62){
      b.echo.life=0;b.bank.fooled++;event?.('spark',b)
      return false
    }
  }
  if(b.age>=b.nextSample){
    b.path.push({x:b.x,y:b.y})
    if(b.path.length>17)b.path.shift()
    b.nextSample+=.027
  }
  if(b.reflected||b.age<.12)return true
  const target=b.target.hp?b.target:state.bot
  if(!target.hp)return true
  const mark=b.echo||(target===state.bot&&state.range?state.range.aim():target)
  const dx=mark.x-b.x,dy=mark.y-b.y
  const lead=b.separated?Math.min(.32,Math.hypot(dx,dy)/23):0
  const lane=(b.lane||0)*Math.max(0,1-b.age/.36)
  const noise=b.noise>0?Math.sign(b.lane||1)*1.02:0
  if(noise)b.noise-=dt
  const desired=Math.atan2(dy+(mark.vy||0)*lead,dx+(mark.vx||0)*lead)+lane+noise
  const a=Math.atan2(b.vy,b.vx),d=desired-a
  const turn=Math.min(4.5*dt,Math.max(-4.5*dt,Math.atan2(Math.sin(d),Math.cos(d))))
  const speed=b.separated?Math.min(23,14.4+(b.age-.32)*32):8+b.age*20
  b.vx=speed*Math.cos(a+turn);b.vy=speed*Math.sin(a+turn)
  return true
}

// Resolve the hit in hull coordinates. Each engine has a separate fuel line.
export function reactorHit(p,b,previousHp){
  puncture(p,b)
  const c=Math.cos(p.a),s=Math.sin(p.a)
  const x=(b.x-p.x)/p.size,y=(b.y-p.y)/p.size
  const side=y*c-x*s
  if(x*c+y*s>-.52||Math.abs(Math.abs(side)-p.span)>.33||b.vx*c+b.vy*s<=0)return
  const bit=side<0?1:2
  if((p.leak&bit)||(b.type==='rail'&&!b.spent&&previousHp<=p.maxHp*.55)){
    p.hp=0;p.rupture=true
  }else if(p.hp){
    p.leak=(p.leak||0)|bit
    p.fault='engine'
  }
}
