// Fixed-step arcade defense. Both mounts share the same list of incoming darts.
const {sin,cos,hypot,atan2}=Math
export function battery(){
 return {guns:[-1,1].map(side=>({side,angle:null,cool:0})),rounds:[],stops:0,echoes:[],cool:0,fooled:0}
}
export function defend(bank,ship,missiles,dt,event){
 const c=cos(ship.a),s=sin(ship.a),span=ship.span*ship.size*.72
 const targets=missiles.filter(m=>m.type==='swarm'&&m.target===ship&&m.owner!==ship&&!m.dead&&!m.reflected&&!m.echo&&
  hypot(m.x-ship.x,m.y-ship.y)<8&&((m.x-ship.x)*m.vx+(m.y-ship.y)*m.vy)<0)
 let first
 for(const gun of bank.guns){
  gun.x=ship.x+c*.18*ship.size-s*span*gun.side
  gun.y=ship.y+s*.18*ship.size+c*span*gun.side
  gun.cool=Math.max(0,gun.cool-dt)
  gun.angle??=ship.a
  let best=Infinity,mark
  for(const m of targets){
   const cost=hypot(m.x-gun.x,m.y-gun.y)+(m===first?10:0)
   if(cost<best){best=cost;mark=m}
  }
  first=mark
  // Predict at the current velocity, capped at the lifetime of a burst.
  let lead=0
  if(mark)for(let j=0;j<3;j++)
   lead=Math.min(.13,hypot(mark.x+mark.vx*lead-gun.x,mark.y+mark.vy*lead-gun.y)/69)
  const desired=mark?atan2(mark.y+mark.vy*lead-gun.y,mark.x+mark.vx*lead-gun.x):ship.a
  const delta=atan2(sin(desired-gun.angle),cos(desired-gun.angle))
  gun.angle+=Math.max(-18*dt,Math.min(18*dt,delta))
  if(!mark||Math.abs(delta)>.16||gun.cool>0)continue
  gun.cool=.59
  for(let i=0;i<3;i++){
   const a=gun.angle+(i-1)*.025
   bank.rounds.push({x:gun.x,y:gun.y,vx:cos(a)*69,vy:sin(a)*69,age:-i*.018})
  }
  event('rattle',gun)
 }
 for(let i=bank.rounds.length-1;i>=0;i--){
  const r=bank.rounds[i]
  r.age+=dt
  if(r.age<0)continue
  r.x+=r.vx*dt;r.y+=r.vy*dt
  // Sweep the round across a tick. A stray can still stop a second dart.
  const hit=targets.find(m=>{
   if(m.dead)return false
   const x=m.x-r.x,y=m.y-r.y
   const t=Math.max(-dt,Math.min(0,(x*r.vx+y*r.vy)/(69*69)))
   return hypot(x-r.vx*t,y-r.vy*t)<.35
  })
  if(hit){
   hit.dead=true;bank.stops++
   event('spark',hit)
  }
  if(hit||r.age>.13)bank.rounds.splice(i,1)
 }
}

export function approach(state,source,count){
 const player=state.player
 const a=atan2(player.y-source.y,player.x-source.x)
 for(let i=0;i<count;i++){
  const offset=(i-(count-1)/2)*.16,angle=a+offset
  const x=source.x-sin(a)*offset,y=source.y+cos(a)*offset
  state.pulses.push({x,y,ox:x,oy:y,vx:8*cos(angle),vy:8*sin(angle),owner:source,
    target:player,lane:offset*2,type:'swarm',age:0,nextSample:0,path:[]})
 }
}

export function drawDefense(bank,ctx,X,Y,scale,line,glow){
 if(!bank)return
 ctx.save()
 for(const g of bank.guns){
  if(g.angle===null)continue
  const x=X(g.x),y=Y(g.y),r=Math.max(3,scale*.124)
  ctx.save()
  ctx.globalCompositeOperation='source-over'
  ctx.translate(x,y)
  ctx.rotate(atan2(.84*sin(g.angle),cos(g.angle)))
  ctx.scale(r,r)
  ctx.fillStyle='#192636';ctx.strokeStyle='#9ab4c3';ctx.lineWidth=.25
  ctx.beginPath();ctx.arc(0,0,1,0,Math.PI*2);ctx.fill();ctx.stroke()
  ctx.fillStyle='#d3e2e8'
  for(const side of [-1,1])ctx.fillRect(.45,side*.26-.11,1.85,.22)
  ctx.fillStyle=g.cool>.27?'#ffab38':'#758fa3'
  ctx.fillRect(-.65,-.56,1.46,1.12)
  ctx.restore()
  if(g.cool>.275)glow(x+2*r*cos(g.angle),y+1.68*r*sin(g.angle),r*2,'#ffb742')
 }
 for(const r of bank.rounds)if(r.age>=0){
  const u=X(r.x-r.vx*.017),v=Y(r.y-r.vy*.017),x=X(r.x),y=Y(r.y)
  line(u,v,x,y,'#ff752077',3);line(u,v,x,y,'#fff1b1',1.25)
 }
 ctx.restore()
}
