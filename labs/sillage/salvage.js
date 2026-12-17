const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const length=Math.hypot
export const districts=['Serres','Atelier','Observatoire']
export function rescue(stage=0,escort=false,progress=stage){
 const craft=(x,y)=>({x,y,vx:0,vy:0,a:-Math.PI/2,turn:0})
 const tug=craft(0,7),pilot=escort?craft(-3,6):tug
 const end=-20-stage*6, cargo={x:0,y:2},dock={x:0,y:end}
 const gates=Array.from({length:stage+2},(_,i)=>({x:(i%2?-1:1)*(2+stage*.45),y:-4-i*5.7,gap:3.85-stage*.34}))
 const debris=Array.from({length:5+stage*2},(_,i)=>({x:i%2?7:-7,y:-3-i*2.7,vx:(i%2?-1:1)*(.57+.11*i),r:.48+(i%3)*.17}))
 const g={pilot,tug,cargo,dock,gates,debris,stage,escort,time:0,hp:(escort?1:3)+(progress>=1),pulse:0,cool:0,hit:0,attached:false,done:false,step}
 function steer(p,x,y,brake,loaded,dt){
  const limit=loaded?4.7:8,speed=length(p.vx,p.vy)
  if(brake&&speed){
   const f=Math.min(1,limit*dt/speed)
   p.vx*=1-f;p.vy*=1-f
  }else{
   const a=limit*dt/Math.max(1,length(x,y))
   p.vx+=x*a;p.vy+=y*a
  }
  if(length(x,y)>.06){
   const gap=Math.atan2(y,x)-p.a
   p.turn=clamp(Math.atan2(Math.sin(gap),Math.cos(gap))*3,-1,1)
  }else p.turn=0
  p.a+=dt*p.turn*(loaded?1.64:3.2)
  p.x+=dt*p.vx;p.y+=dt*p.vy
 }
 function strike(p){
  if(g.hit>0)return
  g.hit=.95;g.hp--;p.vx*=.25;p.vy*=.25
 }
 function step(dt,{x=0,y=0,brake=false,pulse=false,guide=false}={}){
  if(g.done||g.hp<=0)return
  g.time+=dt;g.hit=Math.max(0,g.hit-dt);g.cool=Math.max(0,g.cool-dt);g.pulse=Math.max(0,g.pulse-dt)
  if(pulse&&!g.cool){g.pulse=.55;g.cool=progress>=2?1.45:2.2}
  const actors=escort?[tug,pilot]:[tug]
  for(const p of actors){
   const loaded=p===tug&&g.attached
   if((escort&&p===tug)||guide){
    const target=escort&&p===pilot?{x:tug.x,y:tug.y-2.2}:!loaded?{x:0,y:3.2}:gates.find(q=>q.y<p.y-1.6)||dock
    const cap=escort&&p===tug?1.95:2.75
    const vx=clamp((target.x-p.x)*1.7,-cap,cap)
    const vy=clamp((target.y-p.y)*1.36,-cap,cap)
    steer(p,(vx-p.vx)*.9,(vy-p.vy)*.9,false,loaded,dt)
   }else steer(p,x,y,brake,loaded,dt)
   for(const q of gates){
    const dy=p.y-q.y
    if(Math.abs(dy)<.92&&Math.abs(p.x-q.x)>q.gap-(loaded?1.12:.72)){
     if(Math.abs(p.vy)>3.1)strike(p)
     p.y=q.y+(dy>=0?.93:-.93);p.vy*=-.23
    }
    if(dy>1&&dy<3.6)p.vx-=Math.sign(q.x)*dt*1.35
   }
   if(Math.abs(p.x)>8){p.x=Math.sign(p.x)*8;p.vx*=-.45}
   if(p.y<end-3||p.y>9){p.y=clamp(p.y,end-3,9);p.vy*=-.45}
  }
  if(!g.attached&&length(tug.x,tug.y-3.2)<1.55&&length(tug.vx,tug.vy)<1.45){
   g.attached=true;tug.vx*=.58;tug.vy*=.58
  }
  if(g.attached){
   cargo.x=tug.x+1.23*Math.cos(tug.a);cargo.y=tug.y+1.23*Math.sin(tug.a)
  }
  for(const b of debris){
   b.x+=b.vx*dt
   if(Math.abs(b.x)>9){b.x=clamp(b.x,-9,9);b.vx*=-1}
   if(g.pulse&&length(b.x-pilot.x,b.y-pilot.y)<(.55-g.pulse)*9){b.gone=true;continue}
   for(const p of actors)if(length(p.x-b.x,p.y-b.y)<b.r+.83){strike(p);b.gone=true;break}
  }
  for(let i=debris.length-1;i>=0;i--)if(debris[i].gone)debris.splice(i,1)
  g.done=g.hp>0&&g.attached&&length(tug.x,tug.y-end)<1.7&&length(tug.vx,tug.vy)<1.45
 }
 return g
}
