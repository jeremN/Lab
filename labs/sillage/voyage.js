import {random} from './render.js'

export const sectors={ice:'Anneau de glace',yard:'Chantier naval',moon:'Ombre de Nacre'}
export const jobs={tanker:'Livraison fragile',frigate:'Escorte du convoi',corvette:'Cartographie',flagship:'Sauvetage'}
export function chart(opts={}){
  const number=(x,min,max,fallback)=>Number.isInteger(x)&&x>=min&&x<=max?x:fallback
  return {seed:number(opts.seed,1,999999,721),sector:Object.hasOwn(sectors,opts.sector)?opts.sector:'yard',
    density:number(opts.density,0,22,14),traffic:number(opts.traffic,0,6,3),marks:number(opts.marks,0,5,3)}
}
export function fromLink(hash){
  if(!hash.startsWith('#carte=')||hash.length>90)return
  const [sector,...values]=hash.slice(7).split('.')
  if(values.length!==4||!Object.hasOwn(sectors,sector)||values.some(s=>!/^\d{1,6}$/.test(s)))return
  const [seed,density,traffic,marks]=values.map(Number)
  const opts=chart({sector,seed,density,traffic,marks})
  if(linkCode(opts)===hash)return opts
}
export const linkCode=o=>'#carte='+[o.sector,o.seed,o.density,o.traffic,o.marks].join('.')
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function voyage(world,options){
  const {player:p,rocks,moon,kind}=world
  const {seed,sector,traffic,density,marks}=chart(options)
  const rand=random(seed),job=options.contract?kind:null
  const count=job==='tanker'?0:job?3:marks
  const port={port:true,x:sector==='moon'?5:10,y:1,vx:0,vy:0}
  const targets=Array.from({length:count},(_,i)=>({
    x:-7+(port.x+5)*(i+1)/(count+1),y:(i%2?5:0)+rand()*1.4,vx:0,vy:0
  }))
  targets.push(port)
  const ships=Array.from({length:traffic},(_,i)=>({phase:rand()*6.28,lane:i%2?8+i:-10-i}))
  const convoy=job==='frigate'?{x:-10,y:5,a:0,vx:0,vy:0}:null
  const route={sector,targets,ships,convoy,port,job,index:0,hold:0,damage:options.damage||0,done:false,
    get next(){return targets[this.index]},update,steer,impact}
  // Keep the approach corridor clear at launch. Only the ice field drifts.
  const background=rocks.filter(o=>o!==moon)
  rocks.length=0
  if(moon)rocks.push(moon)
  for(const [i,o] of background.slice(0,density).entries()){
    const a=6.283*(i+rand()*.32)/density,r=16+rand()*6
    o.x=Math.cos(a)*r;o.y=Math.sin(a)*r
    if(sector==='ice'){o.vx=-Math.sin(a)*.38;o.vy=Math.cos(a)*.38;o.rate=.13}
    rocks.push(o)
  }
  Object.assign(p,{vx:0,vy:0,a:0})
  function impact(speed){
    if(job==='tanker'&&speed>3&&!p.flash){
      route.damage=Math.min(3,route.damage+1);p.flash=.7
      if(route.damage===3)route.failed='Cargaison perdue'
    }
  }
  function steer(input){
    const t=route.next
    let x=input.x,y=input.y
    if(input.guide&&!route.done&&!input.brake){
      const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)
      const gain=Math.min(1.7,4.6/Math.max(.01,d))
      const vx=t.vx+dx*gain,vy=t.vy+dy*gain
      if(world.inertial){
        x=(vx-p.vx)*3.2;y=(vy-p.vy)*3.2
        if(moon){
          const k=moon.mu/Math.max(moon.r,distance(moon,p))**3
          x-=(moon.x-p.x)*k;y-=(moon.y-p.y)*k
        }
        x/=11*p.drive;y/=11*p.drive
      }else{
        x=vx*.141/Math.sqrt(p.drive);y=vy*.141/Math.sqrt(p.drive)
      }
    }
    const a=Math.hypot(x,y)>.01?Math.atan2(y,x):p.a
    return {x,y,a:input.angle??a}
  }
  function update(dt){
    const time=world.time
    port.y=1+2*Math.sin(time*.39);port.vy=.78*Math.cos(time*.39)
    for(const s of ships){
      const a=s.phase+time*.13
      s.x=13*Math.sin(a);s.y=s.lane+1.6*Math.cos(a)
      s.a=Math.atan2(-1.6*Math.sin(a),13*Math.cos(a))
    }
    if(convoy){
      const a=Math.atan2(p.y-convoy.y,p.x-convoy.x)
      const v=Math.min(3.9,Math.max(0,distance(convoy,p)-2)*2)
      if(v>.01)convoy.a=a
      convoy.x+=dt*v*Math.cos(a);convoy.y+=dt*v*Math.sin(a)
    }
    if(job==='flagship')for(const [i,q] of targets.entries()){
      if(q.port)continue
      q.vy=.32*Math.cos(time*.4+i);q.y+=q.vy*dt
    }
    const t=route.next
    route.relative=Math.hypot(p.vx-t.vx,p.vy-t.vy)
    if(route.done)return
    if(job==='corvette'&&!t.port&&time>=40)route.failed='Balises dans l’ombre'
    if(route.failed)return
    const near=distance(p,t)<(t.port?1.55:2)
    const ready=t.port?route.relative<.95:
      job==='flagship'?world.drones.some(d=>d.age>.2):
      job==='frigate'?distance(convoy,p)<4&&route.relative<2.8:true
    route.hold=near&&ready?route.hold+dt:0
    if(route.hold>=(t.port?.65:.06)){
      route.hold=0
      if(t.port)route.done=true
      else route.index++
    }
  }
  update(0)
  return route
}
