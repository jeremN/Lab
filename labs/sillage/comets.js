// Game units, deliberately magnified to make a close flyby perceptible.
// Negative X and positive Y point away from the backlight in the sky.
export const dustAxis=y=>-.27*y-.024*y*y
export const cometY=(o,t)=>32-((t*o.speed+o.phase)%64)
export const jetAngle=(o,t)=>o.phase+t*o.spin
export function cometField(objects,p,t,dt){
  let density=0
  for(const o of objects){
    const x=p.x-o.x,y=p.y-cometY(o,t),d2=x*x+y*y
    if(d2>256)continue
    const d=Math.sqrt(d2+.01)
    // Softened inverse-square attraction. Fade at the edge of the encounter.
    const g=o.mu*Math.min(1,(16-d)/4)/(d2+.42)**1.5
    p.vx-=x*g*dt;p.vy-=y*g*dt
    const coma=Math.max(0,1-d/4.2)**2
    const width=1+.13*y
    const u=y>0&&y<11?(x-dustAxis(y))/width:1
    const dust=Math.max(0,1-u*u)**2*Math.max(0,1-y/11)
    const a=jetAngle(o,t),jx=Math.cos(a),jy=Math.sin(a)
    const jet=coma*Math.max(0,(x*jx+y*jy)/d)**16
    density+=coma+dust*.68+jet
    if(!coma&&!dust)continue
    // Drag follows the local gas velocity relative to the ship. Broadside
    // exposure and mass (through the hull's acceleration) change the response.
    const vx=(x/d*coma+jx*jet*3)*3-dust*(1.9+.3*y)-p.vx
    const vy=(y/d*coma+jy*jet*3)*3+dust*7-o.speed-p.vy
    const side=Math.abs(vx*Math.sin(p.a)-vy*Math.cos(p.a))/Math.max(.01,Math.hypot(vx,vy))
    const drag=(.16*coma+.42*dust+.8*jet)*(.65+.7*side)*p.drive*p.size*dt
    p.vx+=vx*drag;p.vy+=vy*drag
  }
  return Math.min(1,density)
}
