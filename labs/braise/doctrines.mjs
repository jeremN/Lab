export const railX=62.35
export const sight=u=>u.type==='scout'?16:u.type==='air'||u.type==='zeppelin'?12:9
export const specialty=t=>t==='walker'||t==='zeppelin'
export const price=(type,cost,team)=>team===1&&specialty(type)?Math.round(cost*.8):cost
export function designate(s,u){
 if(u.type!=='scout'||u.scanAt>s.time)return
 u.scanAt=s.time+3
 for(const v of s.units){
  if(v.team!==u.team&&v.hp>0&&!v.cargoOf&&Math.hypot(u.x-v.x,u.y-v.y)<=8)v.markedUntil=s.time+5
 }
}
export function readyRail(s){
 return s.rail??={y:22,angle:Math.PI}
}
export function mission(s,x,y){
 const rail=readyRail(s)
 rail.target={x,y}
 rail.index=0
 rail.delay=.65
}
export function batteries(s,powered,dt){
 const rail=s.rail
 if(!rail?.target)return
 rail.offline=!powered
 if(!powered)return
 const {x,y}=rail.target
 const delta=Math.min(42,Math.max(2,y))-rail.y
 if(Math.abs(delta)>.001){
  rail.y+=Math.sign(delta)*Math.min(Math.abs(delta),dt*6)
  return
 }
 const j=rail.index
 const ty=Math.max(.5,Math.min(43.5,y+[0,-2,2,-1,1,0][j]))
 rail.angle=Math.atan2(ty-rail.y,x-railX)
 rail.delay-=dt
 if(rail.delay>0)return
 const total=.48+Math.hypot(x-railX,ty-rail.y)/39
 s.shots.push({x:railX,y:rail.y,tx:x,ty,left:total,total,damage:55,r:2.45,team:1,rail:true})
 rail.fired=s.time;rail.delay=.31
 if(++rail.index===6)delete rail.target
}
