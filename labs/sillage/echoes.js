// Fixed-step countermeasures. A pair of echoes can each draw one seeker.
export function countermeasures(bank,ship,shots,dt,mode){
 bank.cool=Math.max(0,bank.cool-dt)
 for(let i=bank.echoes.length-1;i>=0;i--){
  const e=bank.echoes[i]
  e.x+=dt*e.vx;e.y+=dt*e.vy
  if((e.life-=dt)<=0)bank.echoes.splice(i,1)
 }
 bank.jamming=false
 if(!mode||mode==='off')return
 for(const m of shots){
  if(m.type!=='swarm'||m.target!==ship||m.reflected||m.dead||m.echo)continue
  const dx=m.x-ship.x,dy=m.y-ship.y,d=Math.hypot(dx,dy)
  if(d>10||d<2||dx*m.vx+dy*m.vy>=0)continue
  if(mode==='jam'){
   bank.jamming=true
   if(m.noise===undefined)m.noise=.32
   continue
  }
  if(!bank.cool){
   bank.cool=3
   for(const side of [-1,1]){
    const x=(dx*.25-side*dy*.97)/d,y=(dy*.25+side*dx*.97)/d
    bank.echoes.push({life:1.55,x:ship.x+x*1.6,y:ship.y+y*1.6,
     vx:ship.vx*.6+x*3,vy:ship.vy*.6+y*3})
   }
  }
  if(m.age>.25)continue
  const e=bank.echoes.find(e=>!e.used&&e.life>1)
  if(e){e.used=true;m.echo=e;m.bank=bank}
 }
}

export function paintEchoes(bank,p,time,ctx,X,Y,scale,glow,line,ring){
 if(!bank)return
 ctx.save()
 ctx.globalCompositeOperation='lighter'
 for(const e of bank.echoes){
  ctx.globalAlpha=Math.min(1,e.life*3)
  const x=X(e.x),y=Y(e.y)
  line(x,y,X(e.x-e.vx*.25),Y(e.y-e.vy*.25),'#ff4a99',2)
  glow(x,y,scale*.86,'#ff2890')
  ring(x,y,scale*.25,0,Math.PI*2,'#ffc1cd',1)
 }
 if(bank.jamming)for(let i=0;i<3;i++){
  const t=(time*1.3+i/3)%1
  ctx.globalAlpha=.72*(1-t)
  ring(X(p.x),Y(p.y),scale*(1.9*p.size+3*t),0,Math.PI*2,'#ac89ff',1.5)
 }
 ctx.restore()
}
