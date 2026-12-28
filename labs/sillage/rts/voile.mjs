// Thickness in metres, reserve in impact points and recovery per simulated second.
const bases={drone:[.55,8],dard:[1.6,12],corvette:[2.5,15],frigate:[4,21],destroyer:[6,27],
 orque:[7,30],cruiser:[11,39],carrier:[12,43],flagship:[19,58],tanker:[14,30]}
const generators=[[1,1,.65,12],[.62,.65,1.3,5],[1.65,1.6,.41,20]]
export function veil(q){
 const [depth,capacity]=q.temple!=null?[[28,83],[13,50],[78,155],[62,119]][q.temple]:bases[q.hull||q.kind]||bases.corvette
 const [width,charge,rate,wait]=generators[q.kit?.generator]||generators[0]
 return {depth:depth*width,capacity:Math.round(capacity*charge),rate,wait}
}
export function recover(q,time,dt){
 const p=veil(q)
 q.charge=Math.min(p.capacity,(q.charge??0)+(time>=(q.delay||0)&&!q.silent?dt*p.rate:0))
}
export function deflect(g,q,m){
 if(q.silent)return false
 const p=veil(q),cost=m.rail?13:31
 const x=m.vx-q.vx,y=m.vy-q.vy,z=m.vz-q.vz
 const speed=Math.hypot(x,y,z)
 // Low relative velocities pass through. The shot that overloads a field penetrates it.
 const held=speed>=9&&(q.charge??0)>=cost
 q.charge=Math.max(0,(q.charge??0)-cost)
 q.delay=g.time+p.wait
 q.pulse={at:g.time,held,x:-x/(speed||1),y:-y/(speed||1),z:-z/(speed||1)}
 return held
}
