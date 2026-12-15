import {random} from './render.js'
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const pilot=(s)=>({x:-s*8,y:s*4,vx:0,vy:0,a:s>0?-.46:Math.PI-.46,hp:5,charge:1,cd:0,guard:0,flash:0})
export function duel(seed,level,event){
  const rand=random(seed),player=pilot(1),bot=pilot(-1)
  const rocks=[[-14,-5,2.7],[15,5,3],[-1,-10,2],[3,11,1.8]].map(([x,y,r])=>({x,y,r}))
  for(let i=0;i<140&&rocks.length<22;i++){
    const a=rand()*Math.PI*2,l=14+rand()*12
    const p={x:l*Math.cos(a),y:l*Math.sin(a),r:.55+rand()*2.2}
    if(rocks.every(o=>dist(o,p)>o.r+p.r+1.6)&&dist(player,p)>6&&dist(bot,p)>6)rocks.push(p)
  }
  const state={player,bot,rocks,pulses:[],time:0,slow:0,step}
  bot.cd=1.2
  function move(p,other,x,y,fire,dash,angle,dt){
    const d=Math.max(1,Math.hypot(x,y))
    x/=d;y/=d
    const delta=angle-p.a
    p.a+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*12)
    p.guard=Math.max(0,p.guard-dt);p.flash=Math.max(0,p.flash-dt)
    p.charge=Math.min(1,p.charge+dt*.49);p.cd-=dt
    if(dash&&p.charge>=1){
      if(!x&&!y){x=-Math.sin(p.a);y=Math.cos(p.a)}
      p.vx=x*21;p.vy=y*21;p.guard=.27;p.charge=0
      event('dash',p)
    }
    const drag=Math.exp(-dt*3.1)
    p.vx=p.vx*drag+x*dt*22;p.vy=p.vy*drag+y*dt*22
    p.x+=p.vx*dt;p.y+=p.vy*dt
    for(const o of [...rocks,other,{x:0,y:0,r:-26}]){
      const l=dist(p,o)||.001,dx=(p.x-o.x)/l,dy=(p.y-o.y)/l
      const overlap=o.r<0?25-l:(o.r||1.1)+1.08-l
      if(o.r<0?overlap>=0:overlap<=0)continue
      p.x+=dx*overlap;p.y+=dy*overlap
      const speed=p.vx*dx+p.vy*dy
      if(speed*overlap<0){p.vx-=1.4*speed*dx;p.vy-=1.4*speed*dy}
    }
    if(fire&&p.cd<=0){
      p.cd=p===player?.54:1.55-level*.28+rand()*.32
      const speed=p===player?24:15+level*2
      state.pulses.push({x:p.x,y:p.y,vx:Math.cos(p.a)*speed,vy:Math.sin(p.a)*speed,owner:p})
      event('pulse',p)
    }
  }
  function step(input,dt){
    if(!player.hp||!bot.hp)return
    state.time+=dt
    const dx=player.x-bot.x,dy=player.y-bot.y,d=dist(bot,player)||1
    const orbit=Math.sin(state.time*.98)*(.22+level*.17),approach=Math.max(-1,Math.min(1,(d-14)*.19))
    const evasive=level>0&&state.pulses.some(b=>b.owner===player&&dist(b,bot)<3.3)&&rand()<level*.043
    move(bot,player,(dx*approach-dy*orbit)/d,(dy*approach+dx*orbit)/d,true,evasive,Math.atan2(dy,dx)+Math.sin(state.time*4)*(.12-level*.055),dt)
    move(player,bot,input.x,input.y,input.fire,input.dash,input.angle??Math.atan2(-dy,-dx),dt)
    state.pulses=state.pulses.filter(b=>{
      b.x+=b.vx*dt;b.y+=b.vy*dt
      if(Math.hypot(b.x,b.y)>28)return false
      if(rocks.some(o=>dist(b,o)<o.r)){event('spark',b);return false}
      const target=b.owner===player?bot:player
      if(dist(b,target)>(target.guard?2.45:1.12))return true
      if(target.guard){
        const l=dist(b,b.owner)||1
        b.vx=(b.owner.x-b.x)*30/l;b.vy=(b.owner.y-b.y)*30/l
        b.owner=target;state.slow=.24;event('parry',b);return true
      }
      target.hp=Math.max(0,target.hp-1);target.flash=.24;event('hit',target)
      return false
    })
  }
  return state
}
