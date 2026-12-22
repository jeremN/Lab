import {batteries} from './weapons.js'

// Same flight and weapon simulation as a duel. The target never returns fire.
export function rangeSession(state,kind,spec,heading='side'){
 const b=state.bot
 const range=state.range={kind,hits:0,damage:0,heading,shield:false}
 state.rocks.length=0
 Object.assign(b,spec,{maxHp:spec.hp,x:4,y:0,vx:0,vy:0,tx:0,ty:0,thrust:0})
 Object.assign(state.player,{x:-5,y:0,vx:0,vy:0,a:0})
 range.reset=()=>{
   Object.assign(b,{hp:b.maxHp,flash:0,pitting:0,leak:0,rupture:false,fault:null,cuts:0,torn:null,burns:[],scars:[]})
   range.hits=range.damage=range.stops=range.ready=0
   range.tracer=null
   state.pulses.length=0
   range.arm(state.weapon)
 }
 range.arm=weapon=>{
   if(!Object.hasOwn(batteries,weapon))return
   state.weapon=weapon
   state.beam=null
   Object.assign(state.player,{rounds:0,ignition:undefined,cd:0,heat:0,hot:false})
 }
 range.aim=()=>{
   if(!range.part)return b
   const c=Math.cos(b.a),s=Math.sin(b.a),side=b.span*range.part
   return {x:b.x-b.size*(.97*c+side*s),y:b.y+b.size*(side*c-.97*s)}
 }
 range.intercept=shot=>{
   if(!range.defense||range.ready>state.time||Math.hypot(b.x-shot.x,b.y-shot.y)>3.8*b.size)return false
   range.stops++
   range.ready=state.time+.26
   range.tracer={x:shot.x,y:shot.y,until:state.time+.095}
   return true
 }
 range.tick=dt=>{
   b.flash=Math.max(0,b.flash-dt)
   b.a=range.heading==='spin'?b.a+.48*dt:({side:Math.PI/2,stern:0,bow:Math.PI})[range.heading]
 }
 range.impact=(type,target)=>{
   if(target!==b)return
   if(type==='shield'||type==='graze'){range.hits++;return}
   if(type!=='hit')return
   range.hits++
   range.damage+=b.maxHp-b.hp
   b.hp=b.maxHp
   if(b.rupture){b.rupture=false;b.leak=0}
 }
 range.reset();range.tick(0)
 return range
}
