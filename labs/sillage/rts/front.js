import {colors,zones,first,chooseRoute,objective,owned,titles,factions} from './campagne.mjs'
const $=id=>document.getElementById(id)
const key='sillage.nacre.campaign.v1'
export const campaign=new URLSearchParams(location.search).has('campagne')
export function restore(){
 if(!campaign)return null
 try{
  const g=JSON.parse(localStorage.getItem(key))
  const c=g?.front
  if(![0,1,2].includes(c?.stage)||!Number.isFinite(g.time)||!Array.isArray(c.log))return null
  if(![c.reserve,c.next,c.invasion].every(a=>Array.isArray(a)&&a.length===3&&a.every(Number.isFinite)))return null
  if(!Array.isArray(c.posts)||c.posts.length!==5||!c.posts.every(p=>[-1,0,1,2].includes(p.owner)&&Number.isFinite(p.progress)))return null
  if(g.ships.length>=7&&g.ships.every((q,i)=>q.id===i&&[q.x,q.y,q.z,q.vx,q.vy,q.vz,q.hp].every(Number.isFinite)&&q.order&&Array.isArray(q.queue))&&g.yard?.stock&&Array.isArray(g.shots))return g
 }catch{}
 return null
}
export function commandPanel({state,send,pause,restart,selectFleet}){
 let last=-1,log='',lastPhase=-1,ended=false
 const link=$('scenario')
 link.href=campaign?'./':'?campagne=1'
 link.textContent=campaign?'Vol libre':'Campagne'
 if(!campaign)return {frame(){},save(){},reset:restart}
 document.body.classList.add('campaign')
 const ribbon=$('campaign'),report=$('report')
 ribbon.hidden=false
 const controls=zones.map(([name],i)=>{
  const btn=document.createElement('button')
  btn.textContent=(i+1)+' '+name
  btn.onclick=()=>deploy(i)
  $('sectors').append(btn)
  const row=document.createElement('button')
  row.onclick=()=>{report.close();deploy(i)}
  $('situation').append(row)
  return {btn,row}
 })
 function deploy(i){
  if(state().front.result)return
  send({mode:'sector',target:-(first+i)})
  $('guide').textContent=zones[i][0]+' · Maintenir une unité de combat sur place 90 s'
 }
 function save(){
  try{
   localStorage.setItem(key,JSON.stringify(state()))
   $('saved').textContent='Sauvegarde locale · T+'+state().time+' s'
  }catch{$('saved').textContent='Sauvegarde indisponible sur cet appareil'}
 }
 function reset(){
  if(!confirm('Recommencer et remplacer la campagne enregistrée ?'))return
  report.close();restart();lastPhase=-1;ended=false;last=-1;log='';save()
 }
 function open(){
  pause();save()
  $('dock').close()
  if(!report.open)report.showModal()
 }
 $('mission').onclick=open
 $('dismiss').onclick=()=>report.close()
 $('restartFront').onclick=reset
 $('sendAll').onclick=()=>{selectFleet();report.close()}
 for(const route of ['forge','raid'])$(route).onclick=()=>{
  if(chooseRoute(state(),route)){save();report.close()}
 }
 window.addEventListener('pagehide',save)
 document.addEventListener('visibilitychange',()=>{if(document.hidden){pause();save()}})
 function frame(){
  const g=state(),c=g.front
  const choice=c.stage===1&&!c.route
  const changed=c.stage!==lastPhase
  if(changed||last<0||g.time-last>=30){save();last=g.time}
  if((choice&&changed)||(c.result&&!ended)){open();ended=!!c.result}
  lastPhase=c.stage
  const danger=c.invasion.findIndex(n=>n>0)
  const objectiveText=objective(c)
  $('mission').textContent='0'+(c.stage+1)+'　'+objectiveText+'　›'
  $('mission').classList.toggle('danger',!c.result&&(danger>=0||c.cut>0))
  $('chapter').textContent=titles[c.stage]
  $('directive').textContent=objectiveText
  $('routes').hidden=!choice
  $('warning').textContent=danger>=0&&!c.result?factions[danger]+' menace de gagner dans '+Math.ceil(900-c.invasion[danger])+' s':''
  $('balance').textContent=factions.map((name,i)=>name+' '+owned(c,i)).join('  ·  ')
  const shipments=c.posts.reduce((rate,p,i)=>rate+(!p.contested&&p.owner===0?(i===1?9:5):0),0)
  $('income').textContent='Ligue · +'+shipments+' t/s'
  controls.forEach(({btn,row},i)=>{
   const p=c.posts[i],color=colors[p.owner]||'#ffe4aa',name=zones[i][0]
   const status=p.contested?'Contesté':p.progress?factions[p.claim]+' '+Math.floor(p.progress/90*100)+'%':factions[p.owner]||'Libre'
   for(const el of [btn,row]){
    el.disabled=!!c.result
    el.style.setProperty('--flag',color)
    el.style.setProperty('--gain',p.progress/90*100+'%')
    el.style.setProperty('--claim',colors[p.claim]||color)
    el.title=name+' · '+status
   }
   btn.classList.toggle('clash',p.contested)
   row.textContent=(i+1)+'　'+name+'　·　'+status
  })
  const history=c.log.slice(0,4).map(n=>'T+'+n.time+'　'+n.text).join('\n')
  if(history!==log){
   $('history').textContent=history
   if(log)$('guide').textContent=c.log[0].text
   log=history
  }
  if(c.result)pause()
 }
 return {frame,save,reset}
}
