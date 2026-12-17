export const docks=[[0,0],[56,-29],[81,33]]
export const officers=['Ari · timonier · poussée +15 %','Nell · artillerie · recharge −20 %','Io · intendance · primes +5 CR']
export const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function universe(raw={}){
 const choice=(n,fallback)=>[0,1,2].includes(n)?n:fallback
 const bounded=(n,a,b)=>Number.isFinite(n)?Math.min(b,Math.max(a,n)):0
 return {time:bounded(raw?.time,0,1e9),x:bounded(raw?.x,-22,103),y:bounded(raw?.y,-55,59),
  officer:choice(raw?.officer,0),contract:choice(raw?.contract,-1),active:raw?.active===true,
  lastDock:choice(raw?.lastDock,0),fall:bounded(raw?.fall,0,2.8),goal:raw?.goal===4?4:raw?.goal===3?3:choice(raw?.goal,-1),log:typeof raw?.log==='string'?raw.log.slice(0,90):'Trafic normal'}
}
export function patrol(time,i){
 const leg=time/(i<3?26:37)+i*.316
 const n=Math.floor(leg),a=(n+i)%3,b=(a+(i%2?1:2))%3
 const [x,y]=docks[a],[u,v]=docks[b],f=leg-n
 return {x:x+(u-x)*f,y:y+(v-y)*f,a:Math.atan2(v-y,u-x),to:b,leg:n}
}
export function evolve(s,dt){
 const o=s.orbit,prev=o.time
 o.time+=dt
 for(let i=0;i<6;i++){
  const ship=patrol(o.time,i)
  if(ship.leg===patrol(prev,i).leg)continue
  const p=s.ports[ship.to]
  if(i<3){
   p.stock=Math.min(20,p.stock+2)
   o.log='Convoi livré · secteur '+(ship.to+1)
  }else if(i===3){
   p.stock=Math.max(0,p.stock-(p.built&2?0:3));o.log=p.built&2?'Raid repoussé':'Pirates · entrepôt pillé'
  }else if(p.control!==0&&p.control!==100){
   p.control=Math.max(1,Math.min(99,p.control+(i===4?5:-5)))
   o.log=(i===4?'Consortium':'Ligue')+' · escadre en progression'
  }
 }
}
// Match the tangential velocity at the aft transfer point, clear of the rotor.
export function haloOrbit(time){
 const t=time*.048,x=16+8*Math.sin(t),y=-11-5*Math.cos(t)
 const a=Math.atan2(5*Math.sin(t),8*Math.cos(t))
 return {x,y,a,berth:[x-5.3*Math.cos(a),y-5.3*Math.sin(a)]}
}
export function rendezvous(o){
 return !o.fall&&distance([o.x,o.y],haloOrbit(o.time).berth)<1.6
}
export function supplyHalo(s){
 if(!rendezvous(s.orbit)||!s.cargo)return false
 s.cargo--;s.credits+=16;s.orbit.log='Halo ravitaillé · +16 CR'
 return true
}
export function course(o){
 return o.goal===4?haloOrbit(o.time).berth:o.goal===3?singularity:docks[o.goal]
}
export function navigate(s,dt,vector){
 const o=s.orbit
 if(o.fall){
  o.fall=Math.max(0,o.fall-dt)
  if(!o.fall){
   const i=o.lastDock||0
   ;[o.x,o.y]=docks[i];o.goal=-1;o.log='Capsule récupérée · remorquage au quai'
   return i
  }
  return -1
 }
 const target=course(o)
 const dx=target?target[0]-o.x:vector[0],dy=target?target[1]-o.y:vector[1]
 const d=Math.hypot(dx,dy),step=Math.min(1,dt*(o.officer===0?10.35:9)/Math.max(.001,d))
 if(d>.001){
  o.x=Math.min(103,Math.max(-22,o.x+dx*step))
  o.y=Math.min(59,Math.max(-55,o.y+dy*step))
  o.angle=Math.atan2(dy,dx)
 }
 if(o.goal===4&&rendezvous(o))o.angle=haloOrbit(o.time).a
 gravity(o,dt)
 const nearest=docks.findIndex(q=>distance([o.x,o.y],q)<2)
 if(nearest>=0)o.lastDock=nearest
 if(nearest===o.goal&&nearest>=0)o.goal=-1
 return nearest
}
export function deliver(s,i){
 const o=s.orbit
 if(i<0||o.contract!==i||distance([o.x,o.y],docks[i])>2)return false
 const pay=o.officer===2?23:18
 s.credits+=pay;o.contract=-1;o.log='Courrier livré · +'+pay+' CR'
 return true
}
// Orbital map uses a continuous world transform. Only local bodies are painted.
export function orbitView({ctx,model,station,traffic,pirate,capital,halo,hero,shards,s,w,h,r,labels}){
 const o=s.orbit,z=Math.max(r*.68,Math.min(w,h)/33)
 const X=x=>w*.5+(x-o.x)*z,Y=y=>h*.5+(y-o.y)*z,t=o.time
 ctx.save()
 ctx.setLineDash([4,7]);ctx.strokeStyle='#7ed6fa77';ctx.beginPath()
 docks.forEach(([x,y])=>ctx.lineTo(X(x),Y(y)));ctx.closePath();ctx.stroke();ctx.setLineDash([])
 accretion(ctx,X(singularity[0]),Y(singularity[1]),2.6*z,t)
 for(let i=0;i<3;i++){
  const [u,v]=docks[i],x=X(u),y=Y(v),R=z*(5+i)
  const px=x-4*z,py=y+4*z
  if(px<-R*2||px>w+R*2||py<-R*2||py>h+R*2)continue
  const color=['#66cfff','#ff9059','#a899ff'][i]
  const glow=ctx.createRadialGradient(px,py,R*.9,px,py,R*1.21)
  glow.addColorStop(0,color);glow.addColorStop(1,color+'00')
  ctx.fillStyle=glow;ctx.fillRect(px-2*R,py-2*R,R*4,R*4)
  ctx.save();ctx.beginPath();ctx.arc(px,py,R,0,7);ctx.clip()
  const ball=ctx.createRadialGradient(px-R*.57,py-R*.52,0,px,py,R)
  ball.addColorStop(0,color);ball.addColorStop(.79,'#101d37');ball.addColorStop(.98,'#030912');ball.addColorStop(1,color)
  ctx.fillStyle=ball;ctx.fillRect(px-R,py-R,2*R,2*R)
  for(let j=0;j<90;j++){
   const k=j/45-1
   ctx.fillStyle='rgba(190,231,246,'+(.055+.05*Math.sin(k*27+t*.12))+')'
   ctx.fillRect(px-R,py+R*k,2*R,R*.014)
  }
  ctx.globalCompositeOperation='screen'
  for(let j=-48;j<=48;j++){
   const f=j/55
   const dy=Math.sin(13*f+t*.7)*.043+Math.cos(22*f+t)*.021
   const top=py+R*(-.72+.42*f*f+dy)
   const light=ctx.createLinearGradient(0,top,0,top+.19*R)
   light.addColorStop(0,'#63ffde00');light.addColorStop(.68,'#45ffc071');light.addColorStop(1,'#45ffc000')
   ctx.fillStyle=light;ctx.fillRect(px+R*f,top,R*.02,R*.19)
  }
  ctx.globalCompositeOperation='source-over'
  const moonX=px+R*1.8*Math.sin(.17*t+i*2)
  ctx.fillStyle='#01091cbb';ctx.beginPath();ctx.arc(moonX,py,R*.39,0,7);ctx.fill()
  ctx.restore()
  // Small work platforms on one orbital ring, eclipsed behind the planet.
  ctx.strokeStyle='#8cacc7aa';ctx.lineWidth=z*.09
  ctx.beginPath();ctx.ellipse(px,py,R*1.27,R*.61,-.32,-.6,Math.PI+.6);ctx.stroke()
  for(let j=0;j<14;j++){
   const a=j*.45+t*.058
   const u=R*1.27*Math.cos(a),v=R*.61*Math.sin(a)
   if(v<0&&Math.hypot(u,v)<R)continue
   model(station,px+.949*u+.315*v,py-.315*u+.949*v,a+1.25,z*.23,w,h,.73)
  }
  model(station,x,y,t*.075,z*2.35,w,h,.7)
  ctx.font='600 '+Math.max(14,z*.72)+'px system-ui';ctx.textAlign='center';ctx.fillStyle='#effaff'
  ctx.fillText(labels[i],x,y-4*z)
 }
 for(let i=0;i<6;i++){
  const a=patrol(t,i)
  if(Math.abs(a.x-o.x)*z>w/2+z*3||Math.abs(a.y-o.y)*z>h/2+z*3)continue
  model(i<3?traffic[i]:i===3?pirate:capital,X(a.x),Y(a.y),a.a,z*(i<4?.53:1.04),w,h)
 }
 const ship=haloOrbit(t)
 if(halo&&Math.abs(ship.x-o.x)*z<w/2+6*z&&Math.abs(ship.y-o.y)*z<h/2+6*z){
  model(halo,X(ship.x),Y(ship.y),ship.a,z*2.08,w,h,.64)
  ctx.fillStyle='#ffdd9b';ctx.textAlign='center';ctx.font='bold 12px system-ui'
  ctx.fillText('HALO',X(ship.x),Y(ship.y)-2.9*z)
  const [u,v]=ship.berth
  ctx.strokeStyle='#ffda87';ctx.lineWidth=1.5
  ctx.beginPath();ctx.arc(X(u),Y(v),1.6*z,0,7);ctx.stroke()
 }
 if(course(o)&&!(o.goal===4&&rendezvous(o))){
  const [x,y]=course(o),a=Math.atan2(y-o.y,x-o.x)
  ctx.translate(w/2,h/2);ctx.rotate(a);ctx.fillStyle='#ffcb6e'
  ctx.beginPath();ctx.moveTo(z*3,0);ctx.lineTo(z*2.4,z*.28);ctx.lineTo(z*2.4,-z*.28);ctx.fill()
 }
 ctx.restore()
 if(!o.fall)model(hero,w*.5,h*.5,o.angle||0,z*.94,w,h,.32)
 else for(let j=0;j<shards.length;j++){
  const f=Math.min(1,(2.8-o.fall)*.55),a=j*2.4+t*4
  const spread=f*(1-f)*z*9
  model(shards[j],w/2+(singularity[0]-o.x)*z*f+spread*Math.cos(a),h/2+(singularity[1]-o.y)*z*f+spread*Math.sin(a),a,z*(1-f)*.82,w,h,.3)
 }
}

export const singularity=[34,31]
export function gravity(o,dt){
 const dx=singularity[0]-o.x,dy=singularity[1]-o.y,d=Math.hypot(dx,dy)
 if(d>=14)return
 const pull=dt*Math.min(.92,39/Math.max(1,d*d*d))
 o.x+=dx*pull;o.y+=dy*pull
 if(d<3.8&&!o.fall){
  o.fall=2.8;o.angle=Math.atan2(dy,dx)
 }
}
function accretion(c,x,y,r,t){
 c.save();c.translate(x,y);c.rotate(-.27)
 const aura=c.createRadialGradient(0,0,r*.5,0,0,4*r)
 aura.addColorStop(0,'#ffb641');aura.addColorStop(.24,'#ed662caa');aura.addColorStop(1,'#d9441300')
 c.fillStyle=aura;c.fillRect(-r*4,-r*4,r*8,r*8)
 c.fillStyle='#02030b';c.strokeStyle='#ffde9e';c.lineWidth=.04*r
 c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill();c.stroke()
 c.globalCompositeOperation='lighter'
 for(let i=0;i<80;i++){
  const radius=r*(1.09+1.62*i/80),a=t*3/(1+i/24)+i*2.41
  c.beginPath();c.ellipse(0,0,radius,radius*.32,0,a,a+3.1)
  c.strokeStyle=i%4?'#ff842840':'#ffe6b097';c.lineWidth=.022*r;c.stroke()
 }
 c.restore()
}
