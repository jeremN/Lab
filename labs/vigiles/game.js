import {league} from './league.js?v=51'
import {automate,sight,names} from './industry.mjs'
import {init,clans,colors,step,bot,command,resume} from './arena.mjs?v=5'
import {world} from './world.js?v=51'
const $=id=>document.getElementById(id),key='vigiles.v1'
let game=init(),paused=false,speed=1,last=0,acc=0,protectedSave=false
try{const raw=localStorage.getItem(key);if(raw)game=resume(raw)}catch{protectedSave=true}
function save(){
 if(protectedSave)return
 try{localStorage.setItem(key,JSON.stringify(game))}catch{protectedSave=true}
}
const scene=world($('scene'),game),orders=new Set()
const teams=clans.map((name,i)=>{
 const el=document.createElement('div');el.style.color=colors[i];$('scores').append(el)
 const label=document.createElement('label'),input=document.createElement('input'),status=document.createElement('small')
 label.style.color=colors[i];input.type='url';input.placeholder='IA locale';input.autocomplete='off'
 label.append(name,input,status);$('agents').append(label)
 return {el,input,status,url:'',pending:null,until:0}
})
function roster(){
 const el=$('force')
 while(el.options.length>game.units.length+1)el.remove(el.length-1)
 for(const u of game.units)if(el.length<=u.id+1)el.add(new Option(clans[u.team]+' '+(u.id+1)+' · '+names[u.kind],u.id))
}
roster()
const selected=()=>game.units[+$('force').value]
const leagueUI=league($,()=>game,selected,()=>teams.forEach(disconnect))
function pilot(stance,target){
 const u=selected();if(!u)return
 if(stance==='auto'){orders.delete(u.id);return}
 if(command(game,u.team,{id:u.id,target:target??u.target,stance}))orders.add(u.id)
}
const tags=game.nodes.map(n=>{
 const b=document.createElement('button');b.textContent=n.id+1;b.title='Relais '+(n.id+1)
 b.onclick=()=>{
  if(leagueUI.place(n.id))return
  if(!selected()){
   const u=game.units.filter(u=>u.hp).sort((a,b)=>Math.hypot(a.x-n.x,a.z-n.z)-Math.hypot(b.x-n.x,b.z-n.z))[0]
   if(u){$('force').value=u.id;$('force').onchange()}
   return
  }
  if(['auto','refit'].includes($('mode').value))$('mode').value='rush'
  pilot($('mode').value,n.id)
 }
 $('tags').append(b);return b
})
$('force').onchange=()=>{
 const u=selected();if(u)scene.focus();else scene.reset()
 $('mode').value=u&&orders.has(u.id)?u.stance:'auto'
}
$('mode').onchange=()=>pilot($('mode').value)
$('near').onclick=()=>scene.zoom(.69)
$('far').onclick=()=>scene.zoom(1.45)
$('reset').onclick=()=>scene.reset()
$('pause').onclick=()=>{paused=!paused;$('pause').textContent=paused?'Reprendre':'Pause'}
$('speed').onclick=()=>{speed=speed===4?1:speed*2;$('speed').textContent='×'+speed}
$('settings').onclick=()=>{leagueUI.report();$('panel').showModal()}
$('close').onclick=()=>$('panel').close()
$('theme').onchange=()=>scene.environment($('theme').selectedIndex===1)
$('tilt').onchange=()=>$('scene').classList.toggle('tilt',$('tilt').checked)
$('tilt').onchange()
function disconnect(t){
 t.pending?.abort();t.pending=null;t.until=0;t.status.textContent=''
}
$('restart').onclick=()=>{
 if(!confirm('Remplacer cette partie par une nouvelle bataille ?'))return
 leagueUI.begin();teams.forEach(disconnect);game=init();roster();orders.clear();protectedSave=false;save()
 $('force').value=-1;$('force').onchange();$('reset').click();if(paused)$('pause').click();$('panel').close()
}
$('apply').onclick=()=>{
 try{
  const urls=teams.map(t=>{
   const value=t.input.value.trim();if(!value)return ''
   const url=new URL(value)
   if(url.username||url.password||!(url.protocol==='https:'||url.protocol==='http:'&&['127.0.0.1','localhost','[::1]'].includes(url.hostname)))throw Error()
   return url.href
  })
  teams.forEach((t,i)=>{disconnect(t);t.url=urls[i]})
  $('err').textContent='';$('panel').close()
 }catch{$('err').textContent='Adresse HTTPS ou HTTP sur localhost requise, sans identifiants.'}
}
async function consult(t,i){
 if(!t.url||t.pending)return
 const token=new AbortController(),timer=setTimeout(()=>token.abort(),4500)
 t.pending=token
 try{
  const response=await fetch(t.url,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({team:i,state:sight(game,i)}),signal:token.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'})
  if(!response.ok)throw Error()
  const data=await response.json()
  if(t.pending!==token||token.signal.aborted)return
  if(!Array.isArray(data.orders)||data.orders.length>10)throw Error()
  let accepted=0
  for(const o of data.orders)if(!orders.has(o?.id)&&command(game,i,o))accepted++
  if(!accepted)throw Error()
  t.until=game.tick+45;t.status.textContent=accepted+' ordres reçus'
 }catch{if(t.pending===token){t.until=0;t.status.textContent='Relais local'}}
 finally{clearTimeout(timer);if(t.pending===token)t.pending=null}
}
function play(){
 if(game.tick%20===0){
  teams.forEach((t,i)=>{consult(t,i);if(!t.url&&!game.units.some(u=>u.team===i&&orders.has(u.id)))automate(game,i)})
  for(const u of game.units)if(!orders.has(u.id)&&teams[u.team].until<=game.tick)command(game,u.team,bot(sight(game,u.team),u))
 }
 const team=selected()?.team
 step(game,(a,b)=>{if(team==null||a.team===team||a.owner===team||b.team===team)scene.hit(a,b)})
 roster()
 if(leagueUI.capture(game)){
  teams.forEach(disconnect);orders.clear();leagueUI.reset()
  game=init();game.bias=Math.random()*12;roster();$('force').value=-1;scene.reset()
 }
 if(game.tick%50===0||game.winner!==-1)save()
}
function render(now){
 requestAnimationFrame(render)
 const dt=Math.min(.25,(now-last)/1000);last=now
 if(document.hidden||$('panel').open)return
 if(!paused&&!leagueUI.viewing)acc+=dt*speed
 while(acc>=.1&&game.winner<0){play();acc-=.1}
 if(game.winner!==-1)acc=0
 const view=leagueUI.display(),u=selected()
 scene.draw(view,dt,u?.id,tags)
 $('clock').textContent=Math.floor(view.tick/10)+' s'
 teams.forEach((t,i)=>{
  const txt=clans[i]+' '+view.teams[i].score+(t.url?(game.tick<t.until?' ●':' ○'):'')
  if(t.el.textContent!==txt)t.el.textContent=txt
 })
 const msg=game.winner>=0?clans[game.winner]+' remporte la vallée · Agents → Nouvelle partie':u?
 (u.hp?Math.ceil(u.hp)+' PV':'Renfort')+' · '+Math.floor(game.teams[u.team].ore)+' minerais · '+(orders.has(u.id)?'Manuel':'IA')+' → '+(u.target+1):
 'Choisis une escadre ou observe · 420 pts'
 $('hint').textContent=leagueUI.viewing?'Relecture · '+view.tick/10+' s':leagueUI.message||msg+(protectedSave?' · Sauvegarde indisponible':'')
}
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
requestAnimationFrame(render)
