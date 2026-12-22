// Coordinates are always west → east. Portrait maps the west bank to the bottom.
const W=640,H=440,bridges=[125,315],wells=[[95,80],[165,345],[545,360],[475,95]]
const stats={
 hq:{hp:580,range:105,hit:10,delay:1.6},
 gun:{hp:210,range:134,hit:17,delay:1.45,cost:65},
 mine:{hp:140,cost:50},
 tank:{hp:105,range:91,hit:12,delay:1.25,speed:30,cost:45},
 air:{hp:80,range:108,hit:9,delay:.95,speed:45,cost:80}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
function spawn(s,type,team,x,y){
 const unit={id:++s.uid,x,y,type,team,hp:stats[type].hp,cool:0,angle:team?Math.PI:0}
 s.units.push(unit)
 return unit
}
function locks(saved){
 return bridges.map((_,i)=>{
  const q=saved?.[i]
  return {owner:q?.owner===0||q?.owner===1?q.owner:null,
   progress:Number.isFinite(q?.progress)?Math.max(-4,Math.min(4,q.progress)):0,contested:false}
 })
}
function control(s,dt){
 for(const [i,y] of bridges.entries()){
  const lock=s.locks[i]
  let mask=0
  for(const u of s.units)if(u.type==='tank'&&u.hp>0&&Math.abs(u.x-320)<=41&&Math.abs(u.y-y)<18)mask|=1<<u.team
  lock.contested=mask===3
  if(lock.contested)continue
  const team=mask===1?0:mask===2?1:null
  if(team!==null&&team!==lock.owner){
   const sign=team===0?1:-1
   lock.progress=(Math.max(0,lock.progress*sign)+dt)*sign
   if(Math.abs(lock.progress)>=4-1e-8){lock.owner=team;lock.progress=0}
   else continue
  }else lock.progress=0
  if(lock.owner!==null)s.money[lock.owner]+=dt
 }
}
const missions=[
 ['Les deux écluses','Détruis la citadelle rouge.'],
 ['Le blocus','Contrôle les deux ponts sans interruption pendant 20 secondes ou détruis la citadelle rouge.'],
 ['Convoi de nuit','Défends la citadelle pendant 120 secondes ou détruis la citadelle rouge.']
]
function start(mission=0){
 const s={mission,held:0,uid:0,locks:locks(),time:0,units:[],money:[115,40],steam:45,boost:0,shots:[],next:13}
 for(let i=0;i<2;i++){
  const x=i?560:80
  spawn(s,'hq',i,x,220)
  spawn(s,'mine',i,...wells[i*2])
  spawn(s,'gun',i,i?460:180,i?315:125)
  for(const y of [170,265])spawn(s,'tank',i,i?510:130,y)
 }
 if(mission===1){
  s.money[0]+=65
  spawn(s,'gun',1,457,125)
 }else if(mission===2){
  s.money[0]+=100
  s.next=5
  spawn(s,'air',1,490,180)
 }
 return s
}
function inBox(s,box){
 const {a,b}=box
 return s.units.filter(u=>!u.team&&stats[u.type].speed&&u.hp>0&&
  u.x>=Math.min(a.x,b.x)&&u.x<=Math.max(a.x,b.x)&&
  u.y>=Math.min(a.y,b.y)&&u.y<=Math.max(a.y,b.y)).map(u=>u.id)
}
function order(u,x,y){
 u.hold=false;delete u.priority
 u.to={x,y}
 // Ground vehicles must finish an ongoing crossing before changing bridges.
 if(u.type==='tank'&&x>276&&x<364){
  u.to.y=y<220?125:315
 }
}
function waypoint(u){
 const to=u.to
 if(!to)return
 let p=to
 if(u.type==='tank'){
  const side=u.x<320?-1:1
  const inside=Math.abs(u.x-320)<44
  if(inside){
   const lane=u.y<220?125:315
   if(Math.abs(to.x-320)>=44||to.y!==lane)p={x:to.x<320?276:364,y:lane}
  }else if((to.x-320)*side<44){
   const score=y=>Math.abs(u.y-y)+Math.abs(to.y-y)
   const y=Math.abs(to.x-320)<44?to.y:score(125)<=score(315)?125:315
   p=Math.abs(u.y-y)>.01?{x:320+side*44,y}:Math.abs(to.x-320)<44?to:{x:320-side*44,y}
  }
 }
 return p
}
// Reuse the movement rules for the preview, including a tank already on a bridge.
function route(u){
 const points=[[u.x,u.y]],cursor={...u}
 for(let i=0;i<5&&cursor.to;i++){
  const next=waypoint(cursor)
  points.push([next.x,next.y])
  if(next===cursor.to)break
  cursor.x=next.x;cursor.y=next.y
 }
 return points
}
function steer(u,dt){
 const p=waypoint(u)
 if(!p)return
 const d=dist(u,p)
 if(d<.01){if(p===u.to)delete u.to;return}
 u.angle=Math.atan2(p.y-u.y,p.x-u.x)
 u.hull=u.angle
 const k=Math.min(1,stats[u.type].speed*dt/d)
 u.x+=(p.x-u.x)*k;u.y+=(p.y-u.y)*k
}
function train(s,type,side){
 const h=s.units.find(u=>u.type==='hq'&&u.team===side)
 const cost=stats[type].cost
 if(!h||s.money[side]<cost||s.units.filter(u=>u.team===side).length>=30)return
 s.money[side]-=cost
 const u=spawn(s,type,side,h.x+(side?-30:30),h.y)
 if(!side&&s.rally)order(u,s.rally.x,s.rally.y)
 else order(u,side?490:150,100+(s.uid*47)%240)
 return u
}
function site(s,type,x,y){
 const cost=stats[type].cost
 if(s.money[0]<cost)return 'Engrenages insuffisants'
 if(type==='mine'){
  const well=wells.find(([a,b])=>Math.hypot(x-a,y-b)<36)
  if(!well)return 'Vise un gisement doré'
  ;[x,y]=well
 }
 if(Math.abs(x-320)<50||!s.units.some(u=>!u.team&&dist(u,{x,y})<152))return 'Approche une unité du site'
 if(s.units.some(u=>!stats[u.type].speed&&dist(u,{x,y})<48))return 'Emplacement occupé'
 return {x,y}
}
function build(s,type,x,y){
 const point=site(s,type,x,y)
 if(typeof point==='string')return point
 spawn(s,type,0,point.x,point.y);s.money[0]-=stats[type].cost
}
function advance(s,dt,burst){
 if(s.end)return
 control(s,dt)
 s.time+=dt;s.boost=Math.max(0,s.boost-dt)
 s.steam=Math.min(100,s.steam+dt*2.7)
 for(let i=0;i<2;i++)s.money[i]+=dt*(.65+s.units.filter(u=>u.type==='mine'&&u.team===i).length*2)
 if(s.time>=s.next){
  s.next+=s.mission===2?10:17
  if(s.mission===2){
   s.money[1]+=60
   train(s,'tank',1)
  }
  train(s,s.money[1]>=80?'air':'tank',1)
  const objective=s.mission===2?-1:s.locks.findIndex(q=>q.owner!==1)
  let sent=false
  for(const u of s.units)if(u.team&&stats[u.type].speed){
   if(!sent&&objective>=0&&u.type==='tank'){
    sent=true;u.objective=objective;order(u,320,bridges[objective])
   }else if(s.mission===1&&u.type==='tank'&&objective>=0){
    u.objective=objective;order(u,320,bridges[objective])
   }else{delete u.objective;order(u,80,u.id%2?175:265)}
  }
 }
 for(const u of s.units){
  const a=stats[u.type]
  if(!a.range)continue
  if(u.team&&u.objective!=null&&s.locks[u.objective]?.owner===1){
   delete u.objective;order(u,80,u.id%2?175:265)
  }
  u.hull??=u.angle
  let enemy,range=a.range
  for(const v of s.units)if(v.team!==u.team&&dist(u,v)<range){enemy=v;range=dist(u,v)}
  if(u.priority){
   const mark=s.units.find(v=>v.team!==u.team&&v.id===u.priority)
   if(!mark){delete u.priority;delete u.to}
   else if(dist(u,mark)<=a.range){enemy=mark;delete u.to}
   else u.to={x:mark.x,y:mark.y}
  }
  u.cool-=dt*(!u.team&&s.boost?2:1)
  if(enemy&&u.cool<=0){
   u.cool=a.delay
   s.shots.push({x:u.x,y:u.y,id:enemy.id,damage:a.hit,team:u.team})
  }
  if(enemy)u.angle=Math.atan2(enemy.y-u.y,enemy.x-u.x)
  if(a.speed&&!u.hold&&(!enemy||u.objective!=null||(!u.team&&u.to&&dist(u,u.to)>30)))steer(u,dt)
  u.aim=enemy?Math.atan2(enemy.y-u.y,enemy.x-u.x):u.angle
 }
 s.shots=s.shots.filter(p=>{
  const v=s.units.find(u=>u.id===p.id)
  if(!v)return false
  const d=dist(p,v)
  if(d<dt*250+2){v.hp-=p.damage;burst(v.x,v.y,4);return false}
  p.x+=(v.x-p.x)*dt*250/d;p.y+=(v.y-p.y)*dt*250/d
  return true
 })
 s.units=s.units.filter(u=>{
  if(u.hp>0)return true
  burst(u.x,u.y,22)
  s.scars??=[]
  if(s.scars.length>=32)s.scars.shift()
  s.scars.push({x:u.x,y:u.y,r:stats[u.type].speed?9:18})
  if(u.type==='hq')s.end=u.team?'Victoire':'Défaite'
  return false
 })
 if(s.end)return
 if(s.mission===1){
  s.held=s.locks.every(q=>q.owner===0&&!q.contested&&!q.progress)?s.held+dt:0
  if(s.held>=20-1e-8)s.end='Victoire'
 }
 if(s.mission===2&&s.time>=120-1e-8)s.end='Victoire'
}
