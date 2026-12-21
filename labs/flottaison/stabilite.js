import {capacity,connected,load,pier} from './drift.js'

// Tonnes and metres, calibrated to the original beacon's 32 cm freeboard at
// rated load. Flooding both adds water mass and removes sealed displacement.
const tare={dock:8.7,home:10.4,tower:14.8,store:13.6,foundry:16,boiler:13.8,
 battery:15.2,power:10.8,breakwater:14.4,crane:12.9,engine:14.3,beacon:.335/.028}
const limit=(v,cap)=>Math.max(-cap,Math.min(cap,v))

export function buoyancy(g,p,flood=p.flood||0){
 const cargo=load(p),water=Math.max(0,Math.min(4,flood))
 const dry=(tare[p.type]??11)+(p.level||0)*1.8+(p.reinforced?1.2:0)
 const mass=dry+cargo+water*2.7
 const support=(15/(.42)+(capacity(g,p)+p.damage-15)*1.42)*[1,1.1,.97][p.shape||0]
 const draft=mass/support+p.damage*.024+.078*water+.033*water**3
 const reserve=capacity(g,p)-cargo-water*2.7
 // The storeroom and machinery face the painted facade. Rotating a building
 // rotates its trim moment. A flooded corner lists towards the breach.
 const bearing=(p.orientation||0)*Math.PI/2
 const gravity=1+.09*(p.level||0)+(p.type==='tower'||p.type==='power'?.16:0)
 const trim=(p.defense===4?.42:1)*(.006+.0045*cargo+(p.type==='crane'?.042:0))*gravity
 const pitch=limit(trim*Math.cos(bearing)+.052*water*Math.sin(p.id),.32)
 const roll=limit(-trim*Math.sin(bearing)+.067*water*(p.id%2?1:-1),.36)
 return {mass,draft,freeboard:1.075-draft,roll,pitch,reserve}
}

// First moments around the geometric centre of the connected waterplane.
// Keeping these independent of the world origin avoids listing after a move.
export function stability(g,network=connected(g)){
 let mass=0,x=0,z=0,mx=0,mz=0,xx=0,zz=0,roll=0,pitch=0,freeboard=Infinity,n=0
 for(const p of network){
  const b=buoyancy(g,p)
  mass+=b.mass;n++;x+=p.x;z+=p.z;xx+=p.x*p.x;zz+=p.z*p.z
  mx+=p.x*b.mass;mz+=p.z*b.mass
  pitch+=b.pitch;roll+=b.roll
  freeboard=Math.min(freeboard,b.freeboard)
 }
 if(!n)return {mass:0,pitch:0,roll:0,freeboard:0}
 const lateral=(mx-x*mass/n)/(n+xx-x*x/n)
 const longitudinal=(mz-z*mass/n)/(n+zz-z*z/n)
 return {mass,roll:limit(roll/n-lateral*.021,.16),pitch:limit(pitch/n+longitudinal*.021,.16),freeboard}
}

// Peak structural demand over a watch, independent of render frequency.
// The forecast and the actual failure check use this same calculation.
export function lineStress(g,e,w){
 const a=pier(g,e.a),b=pier(g,e.b),left=buoyancy(g,a),right=buoyancy(g,b)
 const x=b.x-a.x,z=b.z-a.z,length=Math.max(.001,Math.hypot(x,z))
 const wind=w.wind??Math.PI/2
 const incidence=Math.abs(x*Math.cos(wind)+z*Math.sin(wind))/length
 const sea=w.swell*(.91+.14*incidence)*(1-.3*(w.ice||0))+(w.surge?2:0)
 const heel=Math.abs(x*(left.roll-right.roll)-z*(left.pitch-right.pitch))/length
 const mismatch=Math.abs(left.draft-right.draft)
 const overload=Math.max(0,-left.reserve,-right.reserve)
 const moment=1.28*Math.max(0,length-1)+.19*Math.abs(left.mass-right.mass)
 const fatigue=(a.damage+b.damage)*.17+overload*.2+(w.hurricane?.5:0)
 const shear=(mismatch*5.2+heel*2.6)*(e.welded?1.3:1)
 return Math.round((sea+moment+fatigue+shear)*10)/10
}
