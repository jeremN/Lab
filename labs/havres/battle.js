'use strict'
// Arcade encounters run on simulation time. Only one crew can challenge the player.
function seaBattle(ships,safe,log,escorts=[]){
 let tower=0,battery=0,nextGun=0
 let breach=0,ingress=0,flood=0,flames=0,rigDamage=0,panic=0,enemyFire=0,last=t,supply=0,assist=0
 const ammo=$('ammo'),pump=$('pump')
 pump.onclick=()=>{
  if(!target||t<supply)return
  p.mended=t;flames=max(0,flames-.7);flood=max(0,flood-.48);supply=t+3
 }
 const box=$('battle'),act=$('salvo'),dodge=$('evade')
 const fx=[]
 let boarding=null
 const strength=()=>2*(log.armor||0)+({sloop:4,brig:5,galleon:7})[rig]+(log.plan===1?2:log.plan===2?-1:0)
 const visible=o=>{
  const n=Math.ceil(distance(o)/4)
  for(let i=1;i<n;i++)if(depth(p.x+(o.x-p.x)*i/n,p.y+(o.y-p.y)*i/n)<.02)return false
  return true
 }
 let support=0,helper=0,target=null,ready=0,reply=0,guard=0,escape=0,hp=0,rival=0,limit=0
 const distance=o=>hypot(p.x-o.x,p.y-o.y)
 const active=o=>o.base&&!protectedFlag(o.flag)&&!(o.away>t)
 const broadside=()=>Math.abs(sin(Math.atan2(target.y-p.y,target.x-p.x)-p.a))
 let incoming=null,outgoing=null
 function burst(a,b,duration=.4){
  for(let i=-1;i<=1;i++)fx.push({x:a.x,y:a.y,from:[a.x,a.y],to:[b.x,b.y+i*4],duration,start:t+.045*i})
 }
 // A unilateral spring only resists separation. Keep the transverse velocity
 // after releasing the chain, then let water drag dissipate it.
 const hook=$('harpoon'),tow=$('tow')
 let link=null,length=0,tension=0,dx=0,dy=0,ramAt=0
 function release(){
  link=null;tension=0;hook.textContent='Harpon';tow.hidden=true
 }
 function attach(o){
  if(link){release();return}
  if(!o||distance(o)>78||!visible(o))return
  link=o;length=distance(o);goal=null
  report('Chaîne fixée · Treuil actif')
 }
 hook.onclick=()=>attach(target)
 function nearest(){
  return log.wrecks.filter(o=>distance(o)<=78&&t-o.born>3&&visible(o))
   .sort((a,b)=>distance(a)-distance(b))[0]
 }
 tow.onclick=()=>attach(nearest())
 function haul(dt,drift){
  if(link&&link!==target&&!log.wrecks.includes(link))release()
  tow.hidden=!!target||(!link&&!nearest())
  tow.textContent=link?'Larguer':'Remorquer'
  if(target)hook.disabled=!link&&distance(target)>78
  if(link){
   const d=distance(link)||.001,ux=(link.x-p.x)/d,uy=(link.y-p.y)/d
   const mass=({sloop:1,brig:1.6,galleon:2.7})[rig]+p.load*.15
   const other=link===target?[1,1.65,2.7][link.kind]:.48
   length=max(link===target?23:12,length-dt*(log.bowKit===2?19.5:13))
   const stretch=max(0,d-length)
   tension=min(1,stretch/21)
   if(tension>=1||!visible(link)){release();report('Chaîne rompue')}
   else{
    const pull=min(86,stretch*8)*dt
    dx+=ux*pull/mass;dy+=uy*pull/mass
    const haul=min(stretch,dt*min(28,stretch*3/other))
    drift(link,-ux*haul,-uy*haul)
    hook.textContent='Larguer '+round(tension*100)+' %'
    if(link===target&&d<25&&p.v*(cos(p.a)*ux+sin(p.a)*uy)>18&&t>=ramAt){
     ramAt=t+3;p.v*=.27;rival-=(mass>other?2:1)+(log.bowKit===1?1:0)
     burst(p,target);report('Éperonnage')
     if(rival<=0)finish(true)
    }
   }
  }
  const drag=Math.exp(-dt*2.35)
  dx*=drag;dy*=drag
  if(hypot(dx,dy)>.02)drift(p,dx*dt,dy*dt)
 }
 function end(){
  delete p.scars;release();dx=dy=0
  if(target?.fort)target.away=Infinity
  incoming=outgoing=null
  breach=ingress=flood=flames=rigDamage=enemyFire=0;target=null;boarding=null;box.hidden=true;$('board').hidden=true
 }
 function finish(won,captured=false){
  if(won){
   const fort=target.fort
   if(fort)log.owners[fort]=log.banner
   if(target.blockade||fort&&fort===log.front?.port)liftSiege(log,t)
   if(captured&&log.captured.length<3)log.captured.push(target.kind)
   log.renown[log.banner]=min(99,log.renown[log.banner]+(fort?4:1))
   const reward=(fort?16:6)+floor(log.renown[log.banner]/5)+target.kind*4+(captured?5:0)
   if(!captured){
    log.wrecks.push({x:target.x,y:target.y,a:target.a,born:t})
    if(log.wrecks.length>6)log.wrecks.shift()
   }
   coin+=reward;target.away=t+75
   log.wins++;report((fort?trip.names[fort]+' conquis':target.name)+(captured?' capturé · +':' coulé · +')+reward+' écus')
  }else{
   if(p.load){p.load--;report('Repli · Un lot perdu')}
   else report('Repli · Équipage à l’abri')
   if(!p.load){log.cargo=0;log.pin=-1;delivery=false}
  }
  log.truce=t+(won?10:32);end();save()
 }
 function engage(o){
  release();ramAt=t;p.scars={};o.scars={}
  panic=0;last=t;assist=t+3;supply=0;target=o;support=t+6;helper=t+3;ready=t;reply=t+4;guard=escape=0
  hp=strength()
  limit=rival=3+o.kind*2
  box.hidden=false
 }
 $('board').onclick=()=>{
  if(target&&!target.fort&&rival<=Math.ceil(limit/2)+panic&&distance(target)<37&&boarding===null){
   boarding=t;p.v*=.42;goal=null;guard=t+1.1
  }
 }
 act.onclick=()=>{
  if(!target||boarding!==null||t<ready||distance(target)>84||!visible(target))return
  const side=log.mount?Number(firingArc(target)):broadside()
  const duration=.15+distance(target)/140
  const [x,y]=intercept(target,duration)
  p.fired=t;burst(p,{x,y},duration)
  outgoing={x,y,at:t+duration,ammo:ammo.value,side}
  const zone=hitZone(p,target)
  ready=t+gunDelay(({sloop:1.55,brig:1.9,galleon:2.2})[rig])+.35*(p.scars?.[zone]||0)
 }
 function impact({x,y,ammo:type,side}){
  if(hypot(target.x-x,target.y-y)>12){report('Bordée manquée');return}
  if(type==='chain'){rigDamage=min(1,rigDamage+.6);rival--;report('Gréement sectionné')}
  else if(type==='grape'){panic=min(3,panic+2);rival--;reply+=1.3}
  else if(type==='flame'){enemyFire=.01;rival--}
  else {
   if(!target.fort)scar(target,p)
   rival-=side>.72?2:1
   if(side>.72&&!target.fort){breach=min(1,breach+.4);report('Coque percée · voie d’eau')}
  }

 }
 dodge.onclick=()=>{
  if(!target||t<escape)return
  guard=t+1.35;escape=t+5.4
  p.v=max(p.v,rigs[rig].speed*.78)
 }
 addEventListener('keydown',e=>{
  if(!target||e.repeat||document.querySelector('dialog[open]'))return
  if(e.code==='Space'||e.code==='KeyE'){
   e.preventDefault();(e.code==='Space'?act:dodge).click()
  }
 })
 function update(){
  for(let i=fx.length-1;i>=0;i--){
   const q=fx[i],f=min(1,max(0,(t-q.start)/q.duration))
   if(t-q.start>q.duration+.32){fx.splice(i,1);continue}
   q.x=q.from[0]+(q.to[0]-q.from[0])*f;q.y=q.from[1]+(q.to[1]-q.from[1])*f
   q.h=6+12*sin(f*Math.PI);q.hit=f===1
  }
  if(!log.raids||(!target?.fort&&(safe()||t<log.truce))){if(target)end();return}
  if(target&&(distance(target)>110||!visible(target))){
   log.truce=t+8;report('Poursuite semée');end();return
  }
  if(!target){
   const o=ships.filter(o=>active(o)&&distance(o)<=68&&visible(o)).sort((a,b)=>distance(a)-distance(b))[0]
   if(!o||distance(o)>68)return
   engage(o)
  }
  const dt=min(.25,max(0,t-last));last=t
  const d=distance(target)
  if(outgoing&&t>=outgoing.at){impact(outgoing);outgoing=null}
  if(incoming&&t>=incoming.at){
   if(t>=guard&&hypot(p.x-incoming.x,p.y-incoming.y)<13){
    scar(p,target)
    hp-=target.kind===2?2:1;flood=min(1,flood+.12)
    if(hp<=strength()*.68)flames=max(flames,.18)
   }else report('Esquive réussie')
   incoming=null
  }
  const allies=escorts.filter(a=>!a.hidden&&hypot(target.x-a.x,target.y-a.y)<88)
  if(allies.length&&t>=assist){
   const ally=allies[floor(t)%allies.length]
   burst(ally,target);assist=t+5-allies.length*.6;rival--
  }
  if(enemyFire)enemyFire=min(1,enemyFire+dt*.29)
  // The crew pumps while it can. Grape disrupts repairs, fire ties up hands.
  const hands=max(0,1-panic*.25-enemyFire)
  breach=max(0,breach-dt*.017*hands)
  ingress=min(1,max(0,ingress+dt*(breach*.095-hands*.012)))
  if(ingress>=1){finish(true);return}
  rival-=enemyFire*dt*.61
  if(rival<=0){finish(true);return}
  if(flames)flames=min(1,flames+dt*.125)
  flood=min(1,flood+dt*(max(0,.62-hp/strength())*.16+flames*.062))
  if(flood>=1){finish(false);return}
  pump.disabled=t<supply||(!flood&&!flames)
  pump.textContent=flames?'Éteindre':'Pomper'

  if(d>=37)boarding=null
  $('board').hidden=!!target.fort||rival>Math.ceil(limit/2)+panic
  $('board').disabled=d>=37||boarding!==null
  $('board').textContent=d>=37?'Approche':boarding===null?'Aborder':Math.ceil(2-(t-boarding))+' s'
  if(boarding!==null&&t-boarding>=2){
   boardingAction(target.kind,panic,won=>{boarding=null;finish(won,won)})
   return
  }
  if(t>=reply&&boarding===null){
   if(d<80){
    const duration=.15+d/140
    burst(target,p,duration)
    incoming={x:p.x,y:p.y,at:t+duration}
   }
   reply=t+3.6+target.kind*.55+(target.scars?.port||0)*.4+(target.scars?.starboard||0)*.4
  }
  if(ocean){
   const emplacement=log.docks.find(q=>q.kind===3&&hypot(q.x-target.x,q.y-target.y)<93)
   if(emplacement&&t>=battery){
    burst(emplacement,target);battery=t+5
    if(--rival<=0){finish(true);return}
   }
   if(target.fort&&t>=tower){
    // In a duel, rotate through the port's available firing positions.
    const guns=garrison(target.fort,trip.ports).filter(g=>distance(g)<=g.reach&&clearShot(g,p))
    tower=t+.25
    if(guns.length){
     const gun=guns[nextGun++%guns.length]
     burst(gun,p);tower=t+gun.delay
     if(t>=guard)hp-=gun.damage
     report('Tir de la garnison · '+gun.name)
    }
   }
  }
  // The escort's second ship can intervene, and eastern patrols can join a pursuit.
  if(p.x>1160){
   const ally=ships.find(o=>o.convoy&&o.kind===1&&distance(o)<67&&visible(o))
   if(ally&&t>=helper&&hypot(ally.x-target.x,ally.y-target.y)<85){
    burst(ally,target);helper=t+4.5
    if(--rival<=0){finish(true);return}
   }
   const other=ships.find(o=>o!==target&&active(o)&&distance(o)<74&&visible(o))
   if(other&&t>=support){burst(other,p);support=t+6;if(t>=guard)hp--;report('Renfort pirate')}
  }
  if(hp<=0){finish(false);return}
  $('battleStatus').textContent=target.name+' '+Math.ceil(rival)+'/'+limit+(ingress?' · Cale adverse '+round(ingress*100)+' %':'')+' · Eau '+round(flood*100)+' %'+' · Toi '+hp+' · '+(t<guard?'Esquive':d>=80?'Hors de portée':'Riposte '+Math.ceil(reply-t)+' s')
  act.disabled=boarding!==null||ready>t||d>84
  act.textContent=d>84?'Trop loin':ready>t?'Salve · '+Math.ceil(ready-t)+' s':broadside()>.72?'Salve ×2':'Salve'
  dodge.disabled=escape>t
  dodge.textContent=escape>t?'Esquive · '+Math.ceil(escape-t)+' s':'Esquive'
 }
 return {haul,get link(){return link},get tension(){return tension},assault:engage,get ingress(){return ingress},get flood(){return flood},get flames(){return flames},get enemyFire(){return enemyFire},get rigDamage(){return rigDamage},get wear(){return target?1-hp/strength():0},get damage(){return target?1-rival/limit:0},get boarding(){return boarding!==null},get target(){return target},fx,update,end}
}
