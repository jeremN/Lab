'use strict'
// Arcade encounters run on simulation time. Only one crew can challenge the player.
function seaBattle(ships,safe,log){
 const box=$('battle'),act=$('salvo'),dodge=$('evade')
 const fx=[]
 let boarding=null
 const strength=()=>({sloop:4,brig:5,galleon:7})[rig]+(log.plan===1?2:log.plan===2?-1:0)
 const visible=o=>{
  const n=Math.ceil(distance(o)/4)
  for(let i=1;i<n;i++)if(depth(p.x+(o.x-p.x)*i/n,p.y+(o.y-p.y)*i/n)<.02)return false
  return true
 }
 let support=0,helper=0,target=null,ready=0,reply=0,guard=0,escape=0,hp=0,rival=0,limit=0
 const distance=o=>hypot(p.x-o.x,p.y-o.y)
 const active=o=>o.base&&!(o.away>t)
 const broadside=()=>Math.abs(sin(Math.atan2(target.y-p.y,target.x-p.x)-p.a))
 function burst(a,b){
  for(let i=-1;i<=1;i++)fx.push({x:a.x,y:a.y,from:[a.x,a.y],to:[b.x,b.y+i*4],start:t+.045*i})
 }
 function end(){
  target=null;boarding=null;box.hidden=true;$('board').hidden=true
 }
 function finish(won,captured=false){
  if(won){
   const reward=6+target.kind*4+(captured?5:0)
   if(!captured){
    log.wrecks.push({x:target.x,y:target.y,a:target.a,born:t})
    if(log.wrecks.length>6)log.wrecks.shift()
   }
   coin+=reward;target.away=t+75
   log.wins++;report(target.name+(captured?' capturé · +':' coulé · +')+reward+' écus')
  }else{
   if(p.load){p.load--;report('Repli · Un lot perdu')}
   else report('Repli · Équipage à l’abri')
   if(!p.load){log.cargo=0;log.pin=-1;delivery=false}
  }
  log.truce=t+(won?10:32);end();save()
 }
 function engage(o){
  target=o;support=t+6;helper=t+3;ready=t;reply=t+4;guard=escape=0
  hp=strength()
  limit=rival=3+o.kind*2
  box.hidden=false
 }
 $('board').onclick=()=>{
  if(target&&rival<=Math.ceil(limit/2)&&distance(target)<37&&boarding===null){
   boarding=t;p.v*=.42;goal=null;guard=t+1.1
  }
 }
 act.onclick=()=>{
  if(!target||boarding!==null||t<ready||distance(target)>84||!visible(target))return
  const side=broadside()
  burst(p,target)
  rival-=side>.72?2:1
  ready=t+({sloop:1.55,brig:1.9,galleon:2.2})[rig]
  if(rival<=0)finish(true)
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
   const q=fx[i],f=min(1,max(0,(t-q.start)*2.5))
   if(t-q.start>.77){fx.splice(i,1);continue}
   q.x=q.from[0]+(q.to[0]-q.from[0])*f;q.y=q.from[1]+(q.to[1]-q.from[1])*f
   q.h=6+12*sin(f*Math.PI);q.hit=f===1
  }
  if(!log.raids||safe()||t<log.truce){if(target)end();return}
  if(target&&(distance(target)>110||!visible(target))){
   log.truce=t+8;report('Poursuite semée');end();return
  }
  if(!target){
   const o=ships.filter(o=>active(o)&&distance(o)<=68&&visible(o)).sort((a,b)=>distance(a)-distance(b))[0]
   if(!o||distance(o)>68)return
   engage(o)
  }
  const d=distance(target)
  if(d>=37)boarding=null
  $('board').hidden=rival>Math.ceil(limit/2)
  $('board').disabled=d>=37||boarding!==null
  $('board').textContent=d>=37?'Approche':boarding===null?'Aborder':Math.ceil(2-(t-boarding))+' s'
  if(boarding!==null&&t-boarding>=2){finish(true,true);return}
  if(t>=reply){
   if(d<80){
    burst(target,p)
    if(t>=guard)hp-=target.kind===2?2:1
    else report('Esquive réussie')
   }
   reply=t+3.6+target.kind*.55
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
  $('battleStatus').textContent=target.name+' '+rival+'/'+limit+' · Toi '+hp+' · '+(t<guard?'Esquive':d>=80?'Hors de portée':'Riposte '+Math.ceil(reply-t)+' s')
  act.disabled=boarding!==null||ready>t||d>84
  act.textContent=d>84?'Trop loin':ready>t?'Salve · '+Math.ceil(ready-t)+' s':broadside()>.72?'Salve ×2':'Salve'
  dodge.disabled=escape>t
  dodge.textContent=escape>t?'Esquive · '+Math.ceil(escape-t)+' s':'Esquive'
 }
 return {get wear(){return target?1-hp/strength():0},get damage(){return target?1-rival/limit:0},get boarding(){return boarding!==null},get target(){return target},fx,update,end}
}
