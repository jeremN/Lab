'use strict'
// An isolated action on the northern trade lane. No campaign inventory.
function squadron(campaign=null){
 const ships=[],fx=[],centre=2880
 const names=['Aube','Noroît','Alizé','Sterne','Orage','Mistral']
 for(const side of [-1,1])for(let i=side<0?1:0;i<6;i++){
  const prize=campaign&&side<0&&!campaign.anchor?campaign.captured[i-1]:undefined
  const kind=prize??[2,1,1,0,0,2][i]
  const hp=5+kind*2+(prize!=null?3:0)
  ships.push({ally:side<0,kind,flag:campaign?(side<0?campaign.banner:campaign.owners[campaign.sortie]):side<0?0:2,base:side>0?[centre,180]:null,
   x:centre+side*(52+12*(i%2)),y:180+[0,-28,28,-55,55,78][i],a:side>0?Math.PI:0,
   name:names[i],hp,maxHp:hp,reload:t+i*.57+2,disabled:0,burning:0})
 }
 const hull=campaign?({sloop:11,brig:13,galleon:15}[rig]+(trip.log.plan===1?2:0)):14
 Object.assign(p,{ally:true,hp:hull,maxHp:hull,kind:2,disabled:0,burning:0,reload:0})
 const range=(a,b)=>hypot(a.x-b.x,a.y-b.y)
 const living=ally=>ships.filter(o=>o.ally===ally&&o.hp>0)
 const closest=(o,list)=>list.reduce((best,q)=>!best||range(o,q)<range(o,best)?q:best,null)
 let target=closest(p,living(false)),dodge=0,repair=0,done=false
 const order=$('lineOrder')
 $('battle').hidden=order.hidden=false
 $('tow').hidden=$('board').hidden=true
 $('harpoon').textContent='Cible ↻'
 $('harpoon').onclick=()=>{
  const foes=living(false)
  target=foes[(foes.indexOf(target)+1)%foes.length]
 }
 function launch(o,q){
  if(done||!q||t<o.reload||range(o,q)>118)return
  const d=range(o,q),duration=.3+d/110
  const flank=Math.abs(sin(Math.atan2(q.y-o.y,q.x-o.x)-o.a))
  const damage=o===p?flank>.65?4:2:o.kind===2?2:1
  const type=o===p?$('ammo').value:'ball'
  fx.push({from:[o.x,o.y],to:[q.x,q.y],x:o.x,y:o.y,h:5,start:t,duration,damage,type,q})
  o.reload=t+(o===p?1.9:4.7+o.kind*.8)
 }
 $('salvo').onclick=()=>launch(p,target)
 $('evade').onclick=()=>{if(t>=dodge){dodge=t+6;p.v=max(p.v,28)}}
 $('pump').onclick=()=>{if(t>=repair){p.hp=min(hull,p.hp+3);repair=t+14}}
 function settle(won){
  const result=campaignResult(campaign,won)
  if(!result)return
  if(!LabSession.write(saveKey,JSON.stringify(result))){
   $('resultLine').textContent='Résultat non enregistré · vérifie la sauvegarde.'
   $('returnLine').textContent='Réessayer'
   $('returnLine').onclick=()=>settle(won)
   return
  }
  $('returnLine').onclick=()=>location.reload()
  $('returnLine').textContent='Retour au Grand Large'
  if(!done)location.reload()
  else $('resultLine').textContent+=' · '+trip.names[campaign.sortie]+(won?' conquis · +'+(result.coin-campaign.coin)+' écus':' · perte de '+(campaign.coin-result.coin)+' écus')
 }
 function step(dt){
  if(done)return ''
  for(let i=fx.length-1;i>=0;i--){
   const f=fx[i],u=min(1,(t-f.start)/f.duration)
   f.x=f.from[0]+u*(f.to[0]-f.from[0]);f.y=f.from[1]+u*(f.to[1]-f.from[1]);f.h=5+16*u*(1-u)*4
   if(u===1&&!f.hit){
    f.hit=true
    const q=f.q
    if(q.hp>0&&range(f,q)<15&&(q!==p||t>dodge-4.8)){
     q.hp-=f.type==='ball'?f.damage:1
     if(f.type==='chain')q.disabled=t+10
     if(f.type==='flame')q.burning=t+6
     if(f.type==='grape')q.reload+=4
    }
   }
   if(t-f.start>f.duration+.26)fx.splice(i,1)
  }
  for(const o of ships){
   if(o.burning>t)o.hp-=dt*.58
   o.hidden=o.hp<=0
  }
  const foes=living(false),allies=living(true)
  if(!foes.length||p.hp<=0||range(p,{x:centre,y:180})>290){
   done=true;$('resumeLine').hidden=true
   $('battle').hidden=true
   $('resultLine').textContent=(p.hp<=0?'Pavillon perdu':foes.length?'Retraite':'Victoire')+' · '+(6-foes.length)+' navires coulés · '+allies.length+' alliés à flot'
   if(campaign)settle(!foes.length&&p.hp>0)
   $('afterLine').showModal()
   return ''
  }
  if(target.hp<=0)target=closest(p,foes)
  for(const o of [...foes,...allies]){
   const q=o.ally?(order.selectedIndex===1?target:closest(o,foes)):closest(o,[p,...allies])
   const escort=o.ally&&order.selectedIndex===2&&range(o,p)>52
   const goal=escort?p:q,d=range(o,goal)
   let a=Math.atan2(goal.y-o.y,goal.x-o.x)+(d<45&&!escort?(o.ally?1:-1)*1.45:0)
   let dx=cos(a),dy=sin(a)
   for(const b of [p,...ships]){
    if(b===o||b.hidden)continue
    const gap=range(o,b)
    if(gap<24){dx+=(o.x-b.x)*.13;dy+=(o.y-b.y)*.13}
   }
   a=Math.atan2(dy,dx)
   o.a+=Math.atan2(sin(a-o.a),cos(a-o.a))*dt*2
   const speed=(o.disabled>t?2:13-o.kind*2)*dt,x=o.x+speed*cos(o.a),y=o.y+speed*sin(o.a)
   if(y>25&&y<H-25&&depth(x,y)>.1){o.x=x;o.y=y}
   launch(o,q)
  }
  $('battleStatus').textContent='Coque '+p.hp+'/'+hull+' · '+(allies.length+1)+' contre '+foes.length+' · '+target.name+' '+Math.ceil(target.hp)+' PV · '+round(range(p,target))+' m'
  for(const [id,at,label] of [['pump',repair,'Réparer'],['evade',dodge,'Esquive'],['salvo',p.reload,'Salve']]){
   const b=$(id),far=id==='salvo'&&range(p,target)>118
   b.disabled=t<at||far;b.textContent=far?'Approche':t<at?Math.ceil(at-t)+' s':label
  }
  return 'Cible ↻ pour changer de navire · Présente ton flanc'
 }
 const battle={get target(){return target},get wear(){return 1-max(0,p.hp)/hull},flood:0,flames:0,fx,haul(){}}
 return {ships,battle,step,settle,freePorts:()=>[],admiralty(){},place:()=>false,chart:()=>'',escorts:[],guard:{hidden:true,kind:0,flag:0}}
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
 const selected=list.value
 list.replaceChildren()
 trip.names.forEach((name,i)=>{
  if(i>=3&&log.owners[i]!==log.banner)list.add(new Option(name+' · '+(15+i)+' écus',i))
 })
 if([...list.options].some(o=>o.value===selected))list.value=selected
 $('dispatch').disabled=!list.length||!!fleet.battle.target||ashore!==null
 $('fleetInfo').textContent=!list.length?'Tous les ports sont alliés.':
  'Tes prises en escorte renforcent la ligne. Victoire · port conquis et +5 de renom. Repli · jusqu’à 5 écus perdus.'
 $('dispatch').onclick=()=>{
  if(!list.value||fleet.battle.target||ashore)return
  log.sortie=Number(list.value)
  if(save())location.reload()
  else delete log.sortie
 }
}
