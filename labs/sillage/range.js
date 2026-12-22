import {battery} from './defense.js'
import {batteries} from './weapons.js'

// Same flight and weapon simulation as a duel. Incoming training missiles cannot harm the pilot.
export function rangeSession(state,kind,spec,heading='side'){
 const b=state.bot
 const range=state.range={kind,hits:0,damage:0,heading,shield:false}
 state.rocks.length=0
 Object.assign(b,spec,{maxHp:spec.hp,x:4,y:0,vx:0,vy:0,tx:0,ty:0,thrust:0})
 Object.assign(state.player,{x:-5,y:0,vx:0,vy:0,a:0})
 range.cover=enabled=>{
   state.rocks.length=0
   if(enabled)state.rocks.push({x:0,y:0,r:.83,hp:9999,meshId:2,vx:0,vy:0,spin:0,rate:.16,flash:0})
 }
 range.reset=()=>{
   range.last=''
   Object.assign(b,{hp:b.maxHp,flash:0,pitting:0,cells:null,leak:0,rupture:false,fault:null,cuts:0,torn:null,burns:[],scars:[]})
   range.hits=range.damage=range.stops=range.through=0
   range.bank=battery();state.pdc=battery();state.nextWave=state.time+1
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
