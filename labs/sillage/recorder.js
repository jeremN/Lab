import {catalog} from './architecture.js'
import {metres} from './distances.js'
import {timeline} from '../shared/timeline.js'

export const tape=timeline(8,24)
const pose=o=>({x:o.x,y:o.y,a:o.a,size:o.size,span:o.span,hp:o.hp,maxHp:o.maxHp,thrust:o.thrust,mesh:o.torn||o.baseMesh})
export function remember(world,flashes,shards,force=false){
 tape.take(world.time,()=>{
  const {player,bot,front,beam}=world
  const shots=world.pulses.slice(-48).map(m=>({x:m.x,y:m.y,a:Math.atan2(m.vy,m.vx),type:m.type,path:m.path?.slice(-10),boost:!m.separated}))
  if(beam)shots.push({x:beam.x,y:beam.y,a:Math.atan2(beam.vy,beam.vx),type:'beam',length:Math.hypot(beam.x-beam.ox,beam.y-beam.oy)})
  const p=pose(player),others=(front?[...front.invaders,...front.defenders]:[bot]).filter(o=>o.hp).map(pose)
  if(world.range){
   p.length=catalog[world.kind][1]
   if(others[0])others[0].length=catalog[world.range.kind][1]
  }
  return {p,others,
   rocks:world.rocks.slice(0,40).map(o=>({x:o.x,y:o.y,r:o.r,a:o.spin||0,id:o.meshId,mesh:o.mesh})),
   plates:shards.filter(o=>o.mesh).slice(-12).map(({x,y,a,r,mesh})=>({x,y,a,r,mesh})),
   flashes:flashes.slice(-8).map(({x,y,r,age})=>({x,y,r,age})),shots}
 },force)
}

export function framing(f,mode,aspect,yaw){
 const p=f.p,r=p.length?p.length/(3.38*metres):p.size
 const missile=mode==='missile'&&f.shots.find(m=>m.type==='swarm')
 const actor=missile||p,a=actor.a
 const c=Math.cos(a),s=Math.sin(a),x=actor.x-p.x,z=actor.y-p.y
 const point=(u,h,v=0)=>[x+c*u-s*v,h,z+s*u+c*v]
 if(missile)return {eye:point(-.29,.085,.064),look:point(.22,-.026),label:'Missile'}
 if(mode==='deck')return {eye:point(-.38*r,.95*r),look:point(5*r,-.42*r),label:'Pont'}
 if(mode==='orbit'){
  const d=r*5.6*Math.max(1,.95/aspect)
  return {eye:point(d*Math.sin(yaw),d*.46,d*Math.cos(yaw)),look:[0,0,0],label:'Orbite'}
 }
 const d=r*5*Math.max(1,.76/aspect)
 return {eye:point(-d,d*.36),look:point(2.4*r,.45*r),label:mode==='missile'?'En attente de missile':'Poursuite'}
}
