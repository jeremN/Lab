// Port shuttles alternate between two berths, with a dwell at either end.
// The approach is tangent to the moving berth when the engine cuts out.
export function civilTraffic(route,time){
  const {port,ships}=route
  if(!ships.length)return
  const depot=route.depot??={x:-11,y:0}
  depot.y=6.7+1.1*Math.cos(time*.21)
  for(const s of ships){
    const cycle=16+Math.abs(s.lane)*.5
    const phase=(time/cycle+s.phase/(Math.PI*2))%1*2
    const u=Math.min(1,phase%1/.81)
    const ease=u*u*(3-2*u),out=phase<1
    const q=out?ease:1-ease
    const bend=s.lane*.62
    const x0=depot.x+1.7,y0=depot.y+Math.sign(bend)
    const dx=port.x-1.8-x0,dy=port.y-3-y0
    s.x=x0+dx*q;s.y=y0+dy*q+4*q*(1-q)*bend
    s.a=Math.atan2(dy+4*(1-2*q)*bend,dx)+(out?0:Math.PI)
    s.moored=u===1
  }
}

export function approach(r,p){
  if(!r?.next.port)return 0
  const d=Math.hypot(p.x-r.port.x,p.y-r.port.y)
  const q=Math.min(1,Math.max(0,(6-d)/4.5))
  return q*q*(3-2*q)*Math.max(0,Math.min(1,(4-r.relative)/2.8))
}

export function gateMotion(p,time,entry){
  if(entry&&time<1.35)return entry*(1-time/1.35)**2
  if(Math.abs(p.x)>19||Math.abs(p.x)<=14||p.x*p.vx<=0||Math.abs(p.y)>=4)return 0
  const k=Math.max(0,Math.min(1,(Math.abs(p.x)-14)/5))
  return Math.sign(p.x)*k*k
}

// Keep dust in the same camera frame through a change of sector coordinates.
export function transferView(camera,before,after){
  const dx=after.x-before.x,dy=after.y-before.y
  return {x:camera.x+dx,y:camera.y+dy,offsetX:camera.offsetX-dx,offsetY:camera.offsetY-dy}
}

export function flightDust(ctx,stars,width,height,x,y,burst,quality){
  const count=quality<.76?48:quality<1?94:148
  ctx.save()
  const span=width+160
  for(let i=0;i<count;i++){
    const star=stars[i],depth=1+(i%3)*2.8
    const u=star.x*span-x*depth-burst*depth*7
    const v=star.y*height-y*depth
    const sx=u-Math.floor(u/span)*span-80,sy=v-Math.floor(v/height)*height
    const size=.6+depth*.12
    ctx.fillStyle=i%3===0?'#d1e4ff58':i%3===1?'#e1faff75':'#bde9ff9c'
    ctx.fillRect(sx,sy,size,size)
    if(burst){
      ctx.fillStyle='#87dbff48'
      ctx.fillRect(sx,sy,-burst*depth*9,size*.65)
    }
  }
  ctx.restore()
}

// Separate the event clock from rendering and keep flight controls untouched.
export function encounter(seed,sector,visit){
  const n=(seed*31+sector.charCodeAt(0)*17+visit*127)%997
  return {start:5+n%9,x:n%2?-13:13,y:4+n%4,vx:n%2?.55:-.55}
}
