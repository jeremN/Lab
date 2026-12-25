'use strict'
// Time is measured in sailing seconds. Pausing, disembarking and fighting a
// campaign battle suspend the strategic simulation.
function restoreFront(log,s,ports,now){
 log.deck=[0,1,2].includes(s.deck)?s.deck:0
 log.decks=(Number.isInteger(s.decks)?s.decks&7:0)|1
 if(!(log.decks&1<<log.deck))log.deck=0
 for(const key of ['mount','canvasRig','formation'])log[key]=[1,2].includes(s[key])?s[key]:0
 log.guns=Number.isInteger(s.guns)&&s.guns>=0&&s.guns<=63?s.guns:63
 log.armor=Number(s.armor===1)
 log.yards=ports.map((_,i)=>i>=3&&s.yards?.[i]===true)
 log.partner=[0,1,2].includes(s.partner)&&s.partner!==log.banner?s.partner:-1
 log.expiry=Number.isFinite(s.expiry)?min(now+180,s.expiry):0
 const f=s.front
 const valid=i=>Number.isInteger(i)&&i>=3&&i<ports.length
 log.front={
  next:Number.isFinite(f?.next)?min(now+120,max(now,f.next)):now+65,
  port:valid(f?.port)?f.port:-1,
  side:[0,1,2].includes(f?.side)?f.side:0,
  pressure:Number.isFinite(f?.pressure)?max(0,min(100,f.pressure)):0,
  since:Number.isFinite(f?.since)?min(now,f.since):now,
  round:Number.isSafeInteger(f?.round)&&f.round>=0?f.round:0
 }
}
const flags=['Opale','Sirocco','Ébène']
function embargo(i){return ocean&&trip.log.raids&&i>=3&&trip.log.front.port===i}
function liftSiege(log,now){
 Object.assign(log.front,{port:-1,pressure:0,next:now+80})
}
function frontTick(dt){
 const log=trip.log,f=log.front
 if(!ocean||!log.raids||lineBattle)return
 if(f.port<0){
  if(t<f.next)return
  const choices=log.owners.map((owner,i)=>({owner,i})).slice(3)
   .filter(q=>[0,1,2].some(v=>v!==q.owner&&v!==log.banner&&!protectedFlag(v)))
  if(!choices.length){f.next=t+10;return}
  const friendly=choices.filter(q=>q.owner===log.banner)
  const pool=f.round%2===0&&friendly.length?friendly:choices
  const {i,owner}=pool[(log.seed+f.round*7)%pool.length]
  const rivals=[0,1,2].filter(v=>v!==owner&&v!==log.banner&&!protectedFlag(v))
  Object.assign(f,{port:i,side:rivals[f.round%rivals.length],since:t,pressure:0})
  f.round++
  report('Blocus de '+trip.names[i]+' · rejoins la rade')
 }
 const i=f.port,[x,y]=trip.ports[i]
 const nearby=hypot(x-p.x,y-p.y)<100
 const guard=nearby?(log.anchor?0:log.captured.length):0
 const batteries=log.docks.filter(o=>o.kind===3&&o.loss!==3&&hypot(o.x-x,o.y-y)<100).length
 const defence=nearby&&!fleet.battle.target?4+guard:0
 const held=log.owners[i]===log.banner
 const previous=f.pressure
 f.pressure+=dt*(1.15-(held?min(.75,batteries*.4):0)-defence)
 if(f.pressure<=0){
  if(held){coin+=8;log.renown[log.banner]=min(99,log.renown[log.banner]+2)}
  report('Blocus repoussé · '+trip.names[i]+(held?' · +8 écus':''))
  liftSiege(log,t);save()
 }else if(f.pressure>=100){
  log.owners[i]=f.side;log.goods[i]=floor(log.goods[i]/2)
  report(trip.names[i]+' passe sous pavillon '+flags[f.side])
  liftSiege(log,t);save()
 }else if(floor(previous/20)!==floor(f.pressure/20)&&f.pressure>previous){
  log.goods[i]=max(0,log.goods[i]-1)
  if(typeof damagePier==="function")damagePier(log,x,y,70)
 }
}
function frontPanel(){
 const log=trip.log,f=log.front
 $('front').hidden=!ocean
 if(!ocean)return
 diplomacy()
 const i=f.port
 $('news').textContent=!log.raids?'Active les équipages ennemis pour lancer les conflits entre pavillons.':i<0?
  'Routes ouvertes · prochaine offensive dans '+Math.ceil(f.next-t)+' s':
  flags[f.side]+' bloque '+trip.names[i]+' · '+round(f.pressure)+' %. Neutralise l’intercepteur ou reste à moins de 100 m hors combat.'
 $('relieve').hidden=i<0||!log.raids
 $('relieve').onclick=()=>{log.pin=i;save();$('port').close();report('Cap sur '+trip.names[i])}
}
// A warning precedes a moving crest. Its position also drives the water shader.
const seaRisk={x:0,y:0,dx:1,dy:0,age:99,hit:false,whirl:0,wx:0,wy:0}
function hazards(dt,storm){
 const r=seaRisk
 r.age+=dt
 if(!ocean||lineBattle||ashore){r.whirl=0;r.age=99;return [0,0]}
 if(storm>.6&&r.age>24){
  Object.assign(r,{x:p.x,y:p.y,dx:cos(wind),dy:sin(wind),age:0,hit:false})
  report('Vague scélérate · réduis la voile et présente la proue')
 }
 let vx=0,vy=0
 if(r.age<13){
  const front=(p.x-r.x)*r.dx+(p.y-r.y)*r.dy-(r.age-6)*38
  if(!r.hit&&Math.abs(front)<10){
   r.hit=true
   const exposure=(full?1:.4)*(.3+.7*Math.abs(sin(p.a-Math.atan2(r.dy,r.dx))))
   p.v*=1-.75*exposure;p.rollRate+=exposure*2.6
   if(exposure>.8&&p.load){p.load--;if(!p.load){trip.log.cargo=0;delivery=false}report('Déferlante · une caisse perdue')}
   else report('Crête franchie')
  }
  const push=32*Math.exp(-front*front/220)
  vx+=push*r.dx;vy+=push*r.dy
 }
 const pools=[[2710,269],[3260,630],[1880,405]]
 const [x,y]=pools.reduce((best,q)=>hypot(q[0]-p.x,q[1]-p.y)<hypot(best[0]-p.x,best[1]-p.y)?q:best)
 r.wx=x;r.wy=y;r.whirl=.65+.35*sin(t*.17)
 const a=x-p.x,b=y-p.y,d=hypot(a,b),k=r.whirl*max(0,1-d/63)*min(1,d/13)/max(1,d)
 if(d<48&&floor(t/5)!==floor((t-dt)/5))report('Tourbillon · sors par la tangente')
 return [vx+(a*4-b*18)*k,vy+(b*4+a*18)*k]
}
function surge(x,y){
 const r=seaRisk
 if(r.age>=13)return 0
 const f=(x-r.x)*r.dx+(y-r.y)*r.dy-(r.age-6)*38
 return 9*Math.exp(-f*f/110)
}
function hitZone(q,from){
 const a=Math.atan2(from.y-q.y,from.x-q.x)-(q.a||0)
 return cos(a)<-.7?'stern':cos(a)>.7?'bow':sin(a)<0?'port':'starboard'
}
function scar(q,from){
 const key=hitZone(q,from),parts=q.scars??={}
 parts[key]=min(3,(parts[key]||0)+1)
 return key
}
function gunDelay(base){return base*(trip.log.deck===1?.79:1)*(trip.log.mount?1.12:1)}
function broadsidePower(q){
 const l=trip.log
 if(l.mount)return Number(firingArc(q))
 const side=hitZone(p,q)
 if(side!=='port'&&side!=='starboard')return 0
 return gunCount((l.guns??63)>>(side==='port'?0:3)&7)/3
}
function gunCount(mask){
 let n=0
 for(let k=mask;k>0;k>>=1)n+=k&1
 return n
}
function firingArc(q){
 const zone=hitZone(p,q),mount=trip.log.mount
 return mount?zone===(mount===1?'bow':'stern'):broadsidePower(q)>0
}
function autoGuns(){
 const b=fleet.battle,q=b.target
 if(lineBattle&&$('lineOrder').selectedIndex===5)return
 if(!q||b.boarding||q.building||q===fleet.objective||!$('autoGuns').checked)return
 if(firingArc(q))$('salvo').onclick()
}
// Deck combat is a short, paused tactical encounter. Defenders telegraph
// their next action. The fight ends at the quarterdeck or on retreat.
function boardingAction(kind,panic,complete,rescue=false){
 const modal=$('deckFight')
 if(modal.open)return
 releaseHelm();keys.clear();goal=null;p.v=0
 let freed=false
 const release=$('freeCrew')
 release.onclick=()=>{
  if(!rescue||freed||!position||men<=2)return
  men-=2;freed=true;draw()
 }
 let men=4+Number(!!(trip.log.crew&1))+Number(!!(trip.log.crew&2))+(trip.log.deck===2?2:0)
 let foes=max(2,4+kind*2-panic),turn=0,position=0
 const actions=['Feu de mousquets','Contre-charge','Repli derrière les caisses']
 function draw(){
  release.hidden=!rescue||freed||!position
  release.disabled=men<=2
  const threat=(turn+kind)%3
  $('deckStatus').textContent='Marins '+men+' · Défenseurs '+foes+' · '+actions[threat]+(freed?' · Captifs à l’abri':'')
  modal.classList.toggle('closeup',!!voxel)
  if(voxel){deckScene={men,foes,position,threat};voxel.board(deckScene)}
  $('deckMap').replaceChildren()
  for(let i=0;i<men+foes;i++){
   const dot=document.createElement('i'),ally=i<men,j=ally?i:i-men
   dot.style.left=(ally?9+position*13+j%2*8:84-j%2*8-position*5)+'%'
   dot.style.top=(16+floor(j/2)*19)+'%'
   if(!ally)dot.className='red'
   $('deckMap').append(dot)
  }
  $('deckOrder').textContent=['Abrite tes hommes avant la salve.','Brise la charge avec les mousquets.','Avance avant que la défense se reforme.'][threat]
 }
 function finish(win){deckScene=null;modal.close();complete(win,freed)}
 $('deckFight').oncancel=e=>{e.preventDefault();finish(false)}
 $('retreatDeck').onclick=()=>finish(false)
 ;['shelter','volley','push'].forEach((id,i)=>$(id).onclick=()=>{
  const counter=i===(turn+kind)%3
  if(!counter)men-=2
  foes-=counter?2:1
  if(counter)position++
  if(men<=0||foes<=0)return finish(men>0)
  turn++;draw()
 })
 draw();modal.showModal()
}
// Estimate velocity from successive simulation positions. Avoid extrapolating
// a teleport or a respawn into a shot aimed beyond the chart.
const tracks=new WeakMap()
function observe(o,dt){
 const a=tracks.get(o)
 const vx=a&&dt?(o.x-a.x)/dt:0,vy=a&&dt?(o.y-a.y)/dt:0
 tracks.set(o,{x:o.x,y:o.y,vx:Math.abs(vx)<55?vx:0,vy:Math.abs(vy)<55?vy:0})
}
function intercept(q,duration){
 const v=tracks.get(q)
 if(!v||!$('aimHelp').checked||q.fort||q.building)return [q.x,q.y]
 const x=q.x+v.vx*duration,y=q.y+v.vy*duration
 return depth(x,y)>.04&&clearShot(p,{x,y})?[x,y]:[q.x,q.y]
}

let deckScene=null
function outfit(armor,rigging){
 return {
  speed:(armor?.88:1)*[1,1.14,.91][rigging],
  heel:[1,1.65,.53][rigging],
  mass:1+.38*armor+.07*Number(rigging===1)
 }
}
function stationPoint(p,i,wedge){
 const back=wedge?Math.ceil(i/2)*25:i*30
 const side=wedge?Math.ceil(i/2)*23*(i%2?1:-1):0
 return {x:p.x-back*cos(p.a)-side*sin(p.a),y:p.y-back*sin(p.a)+side*cos(p.a)}
}
function protectedFlag(flag){return flag>=0&&trip.log.partner===flag&&trip.log.expiry>t}
function diplomacy(){
 const l=trip.log,list=$('partner'),active=protectedFlag(l.partner)
 list.replaceChildren()
 flags.forEach((v,i)=>{if(i!==l.banner)list.add(new Option(v,i))})
 if(active)list.value=l.partner
 list.disabled=active
 $('treaty').textContent=active?'Libre passage et franchise · '+Math.ceil(l.expiry-t)+' s':'Un pacte suspend les attaques mutuelles et les droits de douane pendant 180 s.'
 const sign=$('sign')
 sign.disabled=!!fleet.battle.target||(!active&&coin<8)
 sign.textContent=active?'Rompre le pacte':'Signer · 8 écus'
 function refresh(){save();frontPanel();fleet.admiralty();campaignPanel();market();balance()}
 sign.onclick=()=>{
  if(active)l.partner=-1
  else{
   coin-=8;l.partner=Number(list.value);l.expiry=t+180
   if(l.front.side===l.partner&&l.front.port>=0)liftSiege(l,t)
  }
  refresh()
 }
 const i=trip.ports.findIndex(([x,y],j)=>j>=3&&hypot(x-p.x,y-p.y)<44)
 const yard=$('portYard')
 yard.disabled=i<0||l.owners[i]!==l.banner||l.yards[i]||embargo(i)||coin<6||!!fleet.battle.target
 yard.textContent=i<0?'Chantier · rejoins un port extérieur':l.owners[i]!==l.banner?'Chantier · port allié requis':l.yards[i]?'Atelier actif · +1 lot par cycle':'Fonder un atelier · 6 écus'
 yard.onclick=()=>{coin-=6;l.yards[i]=true;refresh()}
}
