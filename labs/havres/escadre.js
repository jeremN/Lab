'use strict'
// Port and training fights share physical mast slots. On the flagship the
// centre slot survives a change of class, while escorts use contiguous slots.
// Two concentric screens. Keep adjacent frigates outside the 24 m repulsion zone.
function screenPoint(flag,i,count){
 const outer=i>=8
 const n=outer?count-8:Math.min(count,8)
 const angle=flag.a+2*Math.PI*(outer?i-7.5:i)/n
 const radius=outer?66:36
 return {x:flag.x+radius*cos(angle),y:flag.y+radius*sin(angle)}
}
function mastSlots(o){
 if(o===p&&typeof rig!=='undefined')return rig==='sloop'?[1]:rig==='brig'?[1,2]:[0,1,2]
 return o.kind===0?[0]:o.kind===1?[0,1]:[0,1,2]
}
function dismast(o,x,y){
 if(o.fort||o.building)return false
 const slots=mastSlots(o)
 const along=(x-o.x)*cos(o.a)+(y-o.y)*sin(o.a)
 let slot=-1,best=Infinity
 for(const i of slots){
  if(o.lost?.[i]!=null)continue
  const distance=Math.abs(along-(o===p?(i-1)*11:(i-(slots.length-1)/2)*7))
  if(distance<best){slot=i;best=distance}
 }
 if(slot<0)return false
 o.lost??={}
 o.lost[slot]=t;o.rigHits=Object.keys(o.lost).length
 o.disabled=t+3
 return true
}
function rigFactor(o){
 return o.rigHits?1-.78*o.rigHits/mastSlots(o).length:1
}
function rigStatus(o){
 if(!o.rigHits)return ''
 const count=mastSlots(o).length
 return ' · Mâts '+(count-o.rigHits)+'/'+count
}
// Training uses the northern lane. A sortie uses the saved campaign coast.
// Sweep each travelled segment so a slow frame cannot skip a hull or a shoal.
function skipStep(f,ships,wet){
 const u=Math.min(1,(t-f.start)/f.duration)
 const dx=f.to[0]-f.from[0],dy=f.to[1]-f.from[1],length=hypot(dx,dy)
 const steps=Math.ceil((u-f.progress)*length/1.5)
 const prev=f.progress
 for(let i=1;i<=steps;i++){
  const v=i===steps?u:prev+(u-prev)*i/steps
  f.x=f.from[0]+v*dx;f.y=f.from[1]+v*dy
  const stop=!wet(f.x,f.y)
  if(!stop){
   if(f.progress<.34&&v>=.34||f.progress<.81&&v>=.81)f.spray={x:f.x,y:f.y,at:t}
   f.h=v<.34?5*(1-v/.34):v<.81?4*Math.sin(Math.PI*(v-.34)/.47):2*Math.sin(Math.PI*(v-.81)/.19)
   if(f.h<4.5)for(const o of ships){
    if(o.ally||o.hp<=0||f.struck.includes(o))continue
    const x=f.x-o.x,y=f.y-o.y
    if(((x*cos(o.a)+y*sin(o.a))/(9+o.kind))**2+((y*cos(o.a)-x*sin(o.a))/(4+o.kind))**2>1)continue
    o.hp-=f.struck.length?1:2
    f.struck.push(o)
    f.spray={x:f.x,y:f.y,at:t}
    break
   }
  }
  f.progress=v
  if(stop||f.struck.length===2||v>=1){
   f.to=[f.x,f.y];f.hit=true;f.duration=t-f.start
   return
  }
 }
}
// Fire control for escorts. Prefer targets crossing the broadside, and
// avoid wasting several volleys on a hull already under lethal fire.
function gunnery(o,foes,fx,range){
 let choice,rank=Infinity
 for(const q of foes){
  const d=range(o,q)
  if(d>118||!q.hp)continue
  let incoming=0
  for(const f of fx)if(f.q===q&&!f.hit&&f.type==='ball')incoming+=f.damage||1
  const side=Math.abs(sin(Math.atan2(q.y-o.y,q.x-o.x)-o.a))
  const score=d-18*side+(incoming>=q.hp?150:0)+(q.disabled>t?8:0)
  if(score<rank){rank=score;choice=q}
 }
 return choice
}
function squadron(campaign=null,count=6,admiral=-1){
 const ammo=$('ammo')
 if(ammo.add&&!ammo.querySelector('[value=skip]'))ammo.add(new Option('Ricochet','skip'))
 const ships=[],fx=[],centre=2880
 const names=['Aube','Noroît','Alizé','Sterne','Orage','Mistral']
 for(const side of [-1,1])for(let i=side<0?1:0;i<count;i++){
  const column=Math.floor(i/6),row=i%6
  const prize=campaign&&side<0&&!campaign.anchor?campaign.captured[i-1]:undefined
  const kind=prize??[2,1,1,0,0,2][row]
  const hp=5+(side<0&&admiral===2?2:0)+kind*2+(prize!=null?3:0)
  ships.push({ally:side<0,kind,flag:campaign?(side<0?campaign.banner:campaign.owners[campaign.sortie]):side<0?0:2,base:side>0?[centre,180]:null,
   x:centre+side*(52+12*(i%2)+column*34),y:180+[0,-28,28,-55,55,78][row]+column*5,a:side>0?Math.PI:0,
   name:names[row]+(column?" "+(column+1):""),hp,maxHp:hp,reload:t+i*.57+2,disabled:0,burning:0})
 }
 const hull=(admiral===2?2:0)+2*(campaign?.armor||0)+(campaign?({sloop:11,brig:13,galleon:15}[rig]+(trip.log.plan===1?2:0)):14)
 Object.assign(p,{lost:{},rigHits:0,ally:true,hp:hull,maxHp:hull,kind:2,disabled:0,burning:0,reload:0})
 const objective=campaign?deploy(campaign.sortie,ships,p,campaign.flank):{x:centre,y:180}
 const guns=campaign?garrison(campaign.sortie,trip.ports):[]
 for(const gun of guns)gun.reload+=t
 const buildings=campaign?waterfront(campaign.sortie,trip.ports):[]
 const sites=[...guns,...buildings]
 let party=null
 const units=[...ships,...guns]
 const range=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 const living=ally=>units.filter(o=>!!o.ally===ally&&o.hp>0)
 const closest=(o,list)=>list.reduce((best,q)=>!best||range(o,q)<range(o,best)?q:best,null)
 let target=closest(p,living(false)),dodge=0,repair=0,done=false
 const order=$('lineOrder')
 let captures=0
 const board=$('board')
 board.onclick=()=>{
  const prize=target
  if(!prize||prize.fort||prize.building||prize.hp<=0||range(p,prize)>37||prize.hp>prize.maxHp*.5)return
  boardingAction(prize.kind,prize.panic||0,win=>{
   if(win){
    prize.hp=0;prize.hidden=true;captures++
    if(campaign&&trip.log.captured.length<3)trip.log.captured.push(prize.kind)
    report('Prise réussie · '+prize.name)
   }else{p.hp-=2;report('Repli · coque −2')}
  })
 }
 $('battle').hidden=order.hidden=false
 $('tow').hidden=$('board').hidden=true
 $('harpoon').textContent='Cible ↻'
 $('harpoon').onclick=()=>{
  const foes=living(false).concat(buildings.filter(b=>b.hp>0))
  target=foes[(foes.indexOf(target)+1)%foes.length]
 }
 function volley(o,q){
  if(o.fort)return o.damage
  if(o!==p)return o.kind===2?2:1
  if(campaign)return 2+Math.round(2*broadsidePower(q))
  return Math.abs(sin(Math.atan2(q.y-o.y,q.x-o.x)-o.a))>.65?4:2
 }
 function launch(o,q){
  if(done||!q||t<o.reload||range(o,q)>(o.reach||118)||campaign&&!clearShot(o,q))return
  const d=range(o,q),skip=o===p&&$('ammo').value==='skip'
  if(skip&&(q.fort||q.building||d<30))return
  const duration=skip?d/125:.3+d/110
  if(o===p)p.fired=t
  const damage=volley(o,q)
  const chain=!o.ally&&!o.fort&&o.kind===1&&q===p&&(o.salvos||0)%3===1
  o.salvos=(o.salvos||0)+1
  const type=o===p?$('ammo').value:chain?'chain':'ball'
  const to=o===p&&typeof intercept==='function'?intercept(q,duration):[q.x,q.y]
  if(skip){
   fx.push({from:[o.x,o.y],to:[o.x+(to[0]-o.x)*1.65,o.y+(to[1]-o.y)*1.65],
    x:o.x,y:o.y,h:5,start:t,duration:duration*1.65,type,q,progress:0,struck:[]})
  }else if(o===p&&type==='ball'){
   const side=Math.sign((q.y-o.y)*cos(o.a)-(q.x-o.x)*sin(o.a))||1
   const mount=campaign&&trip.log.mount
   const salvo={scarred:false}
   for(let j=0;j<damage;j++){
    const offset=(j-(damage-1)/2)*5
    const along=mount?(mount===1?15:-15):offset,across=mount?offset*.42:side*6
    const x=o.x+along*cos(o.a)-across*sin(o.a),y=o.y+along*sin(o.a)+across*cos(o.a)
    fx.push({from:[x,y],to:[to[0]+offset*.56*(mount?-sin(o.a):cos(o.a)),to[1]+offset*.56*(mount?cos(o.a):sin(o.a))],
     x,y,h:5,start:t+j*.055,duration,damage:1,type,q,salvo})
   }
  }else fx.push({from:[o.x,o.y],to,x:o.x,y:o.y,h:o.fort?19:5,coastal:o.fort,start:t,duration,damage,type,q})
  const damageDelay=(o.scars?.port||0)+(o.scars?.starboard||0)
  const salvo=o===p?(typeof gunDelay==='function'?gunDelay(1.9):1.9):4.7+o.kind*.8
  o.reload=t+(o.delay||salvo+damageDelay*.45)*(o.ally&&admiral===1?.85:1)
  if(o===p)p.loading=o.reload-t
 }
 $('salvo').onclick=()=>launch(p,target)
 $('evade').onclick=()=>{if(t>=dodge){dodge=t+6;p.v=max(p.v,28)}}
 $('pump').onclick=()=>{if(t>=repair){p.mended=t;p.scars={};p.rigHits=0;p.lost={};p.disabled=0;p.burning=0;p.hp=min(hull,p.hp+3);repair=t+14}}
 if(campaign)$('landParty').onclick=()=>{
  if(party||living(false).some(o=>!o.fort)||landingWindow(guns,t)<7||range(p,objective)>85||!clearShot(p,objective))return
  party=landingParty(p,objective)
  goal=null;p.v=0
 }
 function settle(won){
  const result=campaignResult(campaign,won)
  if(!result)return
  result.t=t
  result.truce=t+25
  result.repairs=trip.log.repairs.slice()
  if(won){
   result.captured=trip.log.captured.slice()
   if(result.front?.port===campaign.sortie)liftSiege(result,t)
   result.repairs[campaign.sortie]=repairRecord(sites,t)
   result.p={...campaign.p,x:p.x,y:p.y,a:p.a,v:0}
   result.full=false
  }
  if(!LabSession.write(saveKey,JSON.stringify(result))){
   $('resultLine').textContent='Résultat non enregistré · vérifie la sauvegarde.'
   $('returnLine').textContent='Réessayer'
   $('returnLine').onclick=()=>settle(won)
   return
  }
  $('returnLine').onclick=()=>leaveSiege(result)
  $('returnLine').textContent='Reprendre la mer'
  if(!done)leaveSiege(result)
  else $('resultLine').textContent+=' · '+trip.names[campaign.sortie]+(won?' conquis · +'+(result.coin-campaign.coin)+' écus':' · perte de '+(campaign.coin-result.coin)+' écus')
 }
 function step(dt){
  if(done)return ''
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i],u=min(1,(t-f.start)/f.duration)
   if(u<0)continue
   if(f.type==='skip'){
    if(!f.hit)skipStep(f,ships,(x,y)=>depth(x,y)>.04)
    if(t-f.start>f.duration+.26)fx.splice(i,1)
    continue
   }
   f.x=f.from[0]+u*(f.to[0]-f.from[0]);f.y=f.from[1]+u*(f.to[1]-f.from[1]);f.h=5+(f.coastal?14*(1-u):0)+(f.q.fort||f.q.building?14*u:0)+16*u*(1-u)*4
   if(u===1&&!f.hit){
    f.hit=true
    const q=f.q
    if(campaign&&typeof damagePier==="function")damagePier(trip.log,f.x,f.y,13)
    if(q.hp>0&&range(f,q)<15&&(q!==p||t>dodge-4.8)){
     if(q.fort||q.building)q.smoke=t+12
     q.hp-=f.type==='ball'?f.damage:1
     if(f.type==='ball'&&!q.fort&&!q.building&&typeof scar==='function'&&!f.salvo?.scarred){
      scar(q,{x:f.from[0],y:f.from[1]})
      if(f.salvo)f.salvo.scarred=true
     }
     if(f.type==='chain'){
       if(q.fort)q.disabled=t+14
       else dismast(q,f.x,f.y)
     }
     if(f.type==='flame')q.burning=t+6
     if(f.type==='grape'){q.reload+=4;q.panic=2}
    }
   }
   if(t-f.start>f.duration+.26)fx.splice(i,1)
  }
  // Only ships already burning at the start of the tick can spread fire.
  const fires=[p,...ships].filter(o=>o.hp>0&&o.burning>t)
  for(const o of [p,...units,...buildings]){
   if(o.hp>0&&!o.fort&&!o.building&&!(o.burning>t)){
    const near=fires.some(q=>{
     const d=range(q,o)
     if(d<10)return true
     const a=typeof wind==='number'?wind:0
     const downwind=((o.x-q.x)*Math.cos(a)+(o.y-q.y)*Math.sin(a))/d
     return d<16+6*downwind
    })
    o.exposure=near?(o.exposure||0)+dt:0
    if(o.exposure>2){o.burning=t+4;o.exposure=0}
   }
   if(o.burning>t){
    o.hp-=dt*.58
    o.smoke=t+12
   }
   if(o===p){p.hp=max(0,p.hp);continue}
   if((o.building||o.fort)&&o.hp<=0&&!o.hidden){
    o.burning=t+9
    o.smoke=t+21
   }
   if(o.hp<=0&&!o.hidden&&!o.fort&&!o.building)o.sankAt=t
   o.hidden=o.hp<=0
  }
  const foes=living(false),allies=living(true)
  const towers=foes.filter(o=>o.fort).length,enemyShips=foes.length-towers
  const windowLeft=campaign?landingWindow(guns,t):0
  const landed=party&&advanceLanding(party,dt)
  const won=p.hp>0&&(!campaign?!foes.length:landed)
  if(won||p.hp<=0||range(p,objective)>290){
   done=true;$('resumeLine').hidden=true
   $('battle').hidden=true
   $('resultLine').textContent=(p.hp<=0?'Pavillon perdu':won?'Victoire':'Retraite')+ ' · '+(count-enemyShips-captures)+' coulés · '+captures+' capturés · '+allies.length+' alliés à flot'
   if(campaign)settle(!!won)
   $('afterLine').showModal()
   return ''
  }
  if(campaign&&!enemyShips){
   const landing=$('landParty'),close=range(p,objective)<=85
   const clear=close&&clearShot(p,objective)
   landing.hidden=!!party
   landing.disabled=!clear||windowLeft<7
   landing.textContent=!close?'Quai à '+round(range(p,objective))+' m':!clear?'Côte bloquée':
    windowLeft<7?'Neutralise les canons':'Débarquer'+(towers?' · '+floor(windowLeft)+' s':'')
  }
  if(campaign&&(!foes.length||party)){
   board.hidden=true
   const distance=round(range(p,objective)),button=$('landParty')
   button.hidden=!!party
   $('battleStatus').textContent=party?'Débarquement · '+floor(party.progress*100)+' %':
    'Quai à '+distance+' m · '+(distance>85?'Approche à 85 m':button.disabled?'Contourne la côte':'Rade sécurisée')
   for(const id of ['lineOrder','salvo','evade','ordnance'])$(id).hidden=true
   target=objective
   return ''
  }
  if(!target||target.hp<=0)target=closest(p,foes)
  board.hidden=!!(target.fort||target.building||target.hp>target.maxHp*.5)
  board.disabled=range(p,target)>37
  board.textContent=board.disabled?'Approche':'Aborder'
  for(const o of [...foes,...allies]){
   if(o.fort){
    if(t<o.disabled)continue
    const mark=closest(o,[p,...allies].filter(b=>range(o,b)<=o.reach&&clearShot(o,b)))
    if(mark){o.a=Math.atan2(mark.y-o.y,mark.x-o.x);launch(o,mark)}
    continue
   }
   const q=o.ally?(order.selectedIndex===1?target:(t>=o.reload&&gunnery(o,foes,fx,range))||closest(o,foes)):closest(o,[p,...allies])
   const escort=o.ally&&order.selectedIndex===2&&range(o,p)>52
   const station=o.ally&&order.selectedIndex>=3
   const goal=station&&order.selectedIndex===6?screenPoint(p,allies.indexOf(o),allies.length):station?stationPoint(p,allies.indexOf(o)+1,order.selectedIndex===4):escort?p:q,d=range(o,goal)
   let a=Math.atan2(goal.y-o.y,goal.x-o.x)+(d<45&&!escort&&!station?(o.ally?1:-1)*1.45:0)
   let dx=cos(a),dy=sin(a)
   for(const b of [p,...ships]){
    if(b===o||b.hidden)continue
    const gap=range(o,b)
    if(gap<24){dx+=(o.x-b.x)*.13;dy+=(o.y-b.y)*.13}
   }
   a=Math.atan2(dy,dx)
   if(campaign){
    for(const turn of [0,.6,-.6,1.3,-1.3,2,-2,Math.PI]){
     const heading=a+turn
     if(depth(o.x+14*cos(heading),o.y+14*sin(heading))>.22){a=heading;break}
    }
   }
   o.a+=Math.atan2(sin(a-o.a),cos(a-o.a))*dt*(1+rigFactor(o))/(1+(o.scars?.stern||0)*.4)
   const speed=(o.ally&&admiral===0?1.2:1)*(station?min(1,d/12):1)*(o.disabled>t?2:(13-o.kind*2)*rigFactor(o))*(1-.12*(o.scars?.bow||0))*dt,x=o.x+speed*cos(o.a),y=o.y+speed*sin(o.a)
   if(y>25&&y<H-25&&depth(x,y)>.1&&(!campaign||depth(x+7*cos(o.a),y+7*sin(o.a))>.12)){o.x=x;o.y=y}
   if(!o.ally||order.selectedIndex!==5)launch(o,q)
  }
  $('battleStatus').textContent=(p.burning>t?'Feu ! ':'')+'Coque '+Math.ceil(p.hp)+'/'+hull+rigStatus(p)+' · '+(allies.length+1)+' contre '+enemyShips+(guns.length?' · ⚑ '+towers:'')+' · '+target.name+' '+Math.ceil(target.hp)+' PV'+(target.fort?(target.disabled>t?' · Muet '+Math.ceil(target.disabled-t)+' s':range(p,target)<=target.reach&&clearShot(target,p)?' · Tir '+max(0,Math.ceil(target.reload-t))+' s':' · À couvert'):'')+rigStatus(target)+' · '+round(range(p,target))+' m'+($('ammo').value==='skip'?' · Ricochet 30–118 m':'')
  for(const [id,at,label] of [['pump',repair,'Réparer'],['evade',dodge,'Esquive'],['salvo',p.reload,'Salve']]){
   const b=$(id),far=id==='salvo'&&range(p,target)>118
   const blocked=campaign&&id==='salvo'&&!far&&!clearShot(p,target)
   const delay=id==='pump'?14:id==='evade'?6:p.loading||1.9
   const percent=round(100*max(0,min(1,1-(at-t)/delay)))
   if(b.style.getPropertyValue('--ready')!==percent+'%')b.style.setProperty('--ready',percent+'%')
   b.classList.toggle('loading',t<at)
   const invalid=id==='salvo'&&$('ammo').value==='skip'&&(target.fort||target.building||range(p,target)<30)
   b.disabled=t<at||far||!!blocked||!!invalid
   const count=id==='salvo'&&$('ammo').value==='ball'?' · '+volley(p,target):''
   const text=invalid?(range(p,target)<30?'Éloigne-toi':'Navires seuls'):blocked?'Masqué':far?'Approche':t<at?label+' '+Math.ceil(at-t)+' s':label+count
   if(b.textContent!==text)b.textContent=text
   b.classList.toggle('broadside',!b.disabled&&count!==''&&volley(p,target)===4)
  }
  if(range(p,target)>118)return 'À portée dans '+Math.ceil(range(p,target)-118)+' m'
  if(campaign&&!clearShot(p,target))return 'Ligne de tir bloquée · contourne la côte'
  if($('ammo').value==='skip')return 'Ricochet · aligne deux coques à 30–118 m'
  if($('ammo').value!=='ball')return {chain:target.fort?'Chaînes · neutraliser la batterie':rigFactor(target)<.3?'Cible démâtée':'Chaînes · briser un mât',grape:'Mitraille · retarder la riposte',flame:'Incendiaires · embraser le pont'}[$('ammo').value]
  if(campaign&&trip.log.mount)return (trip.log.mount===1?'Proue':'Poupe')+(firingArc(target)?' alignée':' à orienter vers la cible')
  return volley(p,target)===4?'Pleine bordée · 4 dégâts':campaign?'Présente le flanc le mieux armé':'Présente ton flanc · jusqu’à 4 dégâts'
 }
 const battle={get target(){return target},get wear(){return 1-max(0,p.hp)/hull},flood:0,get flames(){return p.burning>t?1:0},fx,haul(){}}
 function mark([x,y]){
  const choices=living(false).concat(buildings.filter(b=>b.hp>0))
  const q=closest({x,y},choices)
  if(!q||hypot(q.x-x,q.y-y)>16)return false
  target=q;report('Cible · '+q.name);return true
 }
 return {ships,guns,buildings,sites,mark,get party(){return party},objective,battle,step,settle,freePorts:()=>[],admiralty(){},place:()=>false,chart:()=>'',escorts:[],guard:{hidden:true,kind:0,flag:0}}
}

// Resolve against the moored campaign snapshot, never the temporary arena.
function campaignResult(s,won){
 const port=s.sortie
 if(!Number.isInteger(port)||port<3||port>=s.owners.length||s.owners[port]===s.banner)return null
 const reward=won?15+port:-Math.min(5,s.coin)
 const result={...s,coin:s.coin+reward,owners:s.owners.slice(),renown:s.renown.slice(),sortie:null}
 if(won){
  result.owners[port]=s.banner
  result.renown[s.banner]=Math.min(99,s.renown[s.banner]+5)
  result.wins++
 }
 return result
}
function campaignPanel(){
 const panel=$('campaignFleet'),list=$('objective'),log=trip.log
 panel.hidden=!ocean||lineBattle
 if(panel.hidden)return
 const work=trip.log.repairs.map((record,i)=>{
  if(!record||!Array.isArray(record.damage))return ''
  const progress=record.damage.map((_,j)=>restoration(record,j,t))
  return progress.some(n=>n<1)?trip.names[i]+' '+floor(100*progress.reduce((a,b)=>a+b,0)/progress.length)+' %':''
 }).filter(Boolean)
 $('rebuilding').textContent=work.length?'Reconstruction · '+work.join(' · '):''
 const selected=list.value
 list.replaceChildren()
 trip.names.forEach((name,i)=>{
  if(i>=3&&log.owners[i]!==log.banner&&!protectedFlag(log.owners[i]))list.add(new Option(name+' · '+(15+i)+' écus',i))
 })
 if([...list.options].some(o=>o.value===selected))list.value=selected
 $('dispatch').disabled=!list.length||!!fleet.battle.target||ashore!==null
 list.onchange=()=>{
  $('raidPlan').hidden=!list.length
  if(!list.length){$('fleetInfo').textContent='Tous les ports sont alliés.';return}
  const [name,,guns]=harbours[list.value]
  raidPlan(Number(list.value),Number($('flank').value))
  $('fleetInfo').textContent=name+' · '+guns.map(([,type])=>coastGuns[type].name+' '+coastGuns[type].reach+' m').join(' · ')+
   '. Élimine les six navires. Détruis les canons ou neutralise-les avec les chaînes. Il faut 7 s sans tir côtier pour débarquer. Repli à 290 m · perte de 5 écus maximum.'
 }
 $('flank').onchange=list.onchange
 list.onchange()
 $('dispatch').onclick=()=>{
  if(!list.value||fleet.battle.target||ashore)return
  log.flank=Number($('flank').value)
  log.sortie=Number(list.value)
  if(save())enterSiege(state())
  else delete log.sortie
 }
}
