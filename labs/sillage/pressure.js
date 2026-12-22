// Three pressure zones on each flank. Only damaged compartments need storage.
export function puncture(p,b,exit=false){
 const c=Math.cos(p.a),s=Math.sin(p.a),dx=(b.x-p.x)/p.size,dy=(b.y-p.y)/p.size
 const u=Math.max(-1.1,Math.min(1.1,c*dx+s*dy)),side=c*dy-s*dx<0?-1:1
 const zone=u<-.45?0:u>.45?2:1,key=zone+(side>0?3:0)
 const cells=p.cells??=[]
 const h=cells[key]??={air:1,fire:0,hole:0,side,zone,u}
 h.u=u
 h.hole=Math.min(1,h.hole+(b.type==='rail'?.58:b.type==='gun'?.14:.29))
 if(!exit&&h.air>.16&&['plasma','beam','swarm'].includes(b.type))h.fire=1
 return h
}

export function depressurize(p,dt,anchored=false){
 if(!p.cells)return
 const c=Math.cos(p.a),s=Math.sin(p.a)
 for(const h of p.cells){
  if(!h?.air)continue
  const out=h.air*(1-Math.exp(-h.hole*dt))
  h.air=h.air-out<.01?0:h.air-out
  if(h.air<.16)h.fire=0
  if(h.fire){
   h.hole=Math.min(1,h.hole+.075*dt)
   if(Number.isFinite(p.heat))p.heat=Math.min(1,p.heat+.16*h.air*dt)
  }
  if(anchored)continue
  const impulse=h.side*out*.65/p.size
  p.vx+=s*impulse;p.vy-=c*impulse
  if(Number.isFinite(p.omega))p.omega-=impulse*h.u
 }
}

// With one failed engine, off-axis thrust produces yaw. Coasting is unaffected.
export function unbalance(p,x,y,dt){
 if(p.leak!==1&&p.leak!==2)return
 const c=Math.cos(p.a),s=Math.sin(p.a)
 const yaw=(p.leak===1?-1:1)*Math.max(0,c*x+s*y)*dt/p.size
 if(Number.isFinite(p.omega))p.omega+=yaw*5
 else p.a+=yaw*.75
 p.vx-=s*yaw*2;p.vy+=c*yaw*2
}

export function report(p){
 let worst
 for(const h of p.cells||[]){
  if(h&&(!worst||h.fire>worst.fire||h.fire===worst.fire&&h.air<worst.air))worst=h
 }
 if(!worst)return ''
 return (worst.fire?'Feu ':worst.air?'Air ':'Vide ')+['AR','MIL','AV'][worst.zone]+(worst.side>0?' D':' G')+(worst.air?' '+Math.round(worst.air*100)+'%':'')
}

export function fragmentMotion(o,x,y,shot){
 const {vx=0,vy=0}=shot
 const speed=Math.hypot(vx,vy)||1,spin=o.omega||0
 const kick=o.rupture?5:2
 return {vx:o.vx-spin*y+1.6*vx/speed+kick*x/o.size,
         vy:o.vy+spin*x+1.6*vy/speed+kick*y/o.size,
         spin:spin+(x*vy-y*vx)*2/speed}
}
