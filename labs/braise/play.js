const budget=canvasBudget()
const $=q=>document.querySelector(q),dialog=$('dialog'),saveKey='braise-1'
let game=LabSession.read(saveKey,s=>Array.isArray(s.units)&&Array.isArray(s.shots)&&Array.isArray(s.money))||start()
game.locks=locks(game.locks)
game.mission??=0
game.held??=0
let tactical=false,zoom=null
function magnify(enabled){
 const unit=selected()[0]||game.units.find(u=>!u.team)
 zoom=enabled&&unit?{x:Math.min(W*.75,Math.max(W*.25,unit.x)),y:Math.min(H*.75,Math.max(H*.25,unit.y))}:null
 $('#zoom').textContent=zoom?'1×':'2×'
 $('#zoom').setAttribute('aria-pressed',String(!!zoom))
}
$('#zoom').onclick=()=>magnify(!zoom)
if(game.rally&&!(Number.isFinite(game.rally.x)&&game.rally.x>=0&&game.rally.x<=W&&
 Number.isFinite(game.rally.y)&&game.rally.y>=0&&game.rally.y<=H))delete game.rally
let ids=[],action='',fx=[],note='',until=0,last=0,dirty=false
let drag=null,tilt=null,perspective=0
try{
 const setting=localStorage.getItem('braise-diorama')
 if(setting==='1'||setting==='0')tilt=setting==='1'
}catch{}
function resize(){
 const box=$('main'),w=box.clientWidth-parseFloat(getComputedStyle(box).paddingLeft)-12,h=box.clientHeight-36
 portrait=h>w
 $('#table').classList.toggle('vertical',portrait)
 const x=portrait?H:W,y=portrait?W:H
 const inclined=tilt??!portrait
 const pitch=inclined?.49:0
 // CSS projects the table around its centre. Reserve room for the wide near edge.
 perspective=Math.sin(pitch)/3.2
 const k=Math.min(w*(1-perspective*.5)/x,h*(1-(perspective*.5)**2)/(y*Math.cos(pitch)))
 const table=$('#table')
 table.style.transform=inclined?'perspective('+y*k*3.2+'px) rotateX('+pitch+'rad)':'none'
 table.style.height=y*k+'px'
 table.style.width=x*k+'px'
 table.style.marginBottom=(inclined?23+y*k*perspective*.5:23)+'px'
 table.classList.toggle('inclined',inclined)
 canvas.style.width=x*k+'px';canvas.style.height=y*k+'px'
 const scale=k*budget.ratio(x*k,y*k)
 canvas.width=x*scale;canvas.height=y*scale
 ctx.setTransform(scale,0,0,scale,0,0)
 paint(game,ids,action,fx)
}
onresize=()=>{drag=null;resize()}
function save(){
 if(dirty&&LabSession.write(saveKey,JSON.stringify(game)))dirty=false
}
function tell(msg){note=msg;until=game.time+3}
function all(){ids=game.units.filter(u=>!u.team&&stats[u.type].speed).map(u=>u.id)}
function selected(){return game.units.filter(u=>ids.includes(u.id))}
function command(kind){
 drag=null
 action=''
 if(kind==='all'){all();tell('Escadre sélectionnée · touche une destination')}
 else if(kind==='hold'){
  for(const u of selected()){u.hold=true;delete u.to;delete u.priority}
  tell('Position tenue · tir automatique')
 }else if(stats[kind].speed){
  const u=train(game,kind,0)
  if(u){ids=[u.id];tell(game.rally?'Renfort en route vers le drapeau':'Renfort prêt · touche sa destination')}
  else tell('Fonds insuffisants ou effectif complet')
 }else if(game.money[0]>=stats[kind].cost){
  action=kind;tell(kind==='mine'?'Vise un anneau turquoise':'Les points turquoise indiquent les sites libres')
 }else tell('Engrenages insuffisants')
 dirty=true
}
for(const b of document.querySelectorAll('footer button'))b.onclick=()=>command(b.dataset.action)
function position(e){
 const box=canvas.getBoundingClientRect()
 const py=(e.clientY-box.top)/box.height,px=(e.clientX-box.left)/box.width
 // Undo perspective division before converting to landscape/portrait map coordinates.
 const b=py*(1+perspective*.5)/(1+perspective*(py-.5))
 const a=.5+(px-.5)*(1-perspective*(b-.5))/(1-perspective*.5)
 const x=(portrait?1-b:a)*W,y=(portrait?a:b)*H
 return zoom?{x:zoom.x+(x-W/2)/2,y:zoom.y+(y-H/2)/2}:{x,y}
}
canvas.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0||drag||dialog.open)return
 canvas.setPointerCapture(e.pointerId)
 drag={a:position(e),sx:e.clientX,sy:e.clientY,id:e.pointerId}
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId||action)return
 if(drag.b||Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)>9)drag.b=position(e)
}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const box=drag
 drag=null
 if(box.b){
  const group=inBox(game,{a:box.a,b:position(e)})
  if(!group.length)return tell('Aucune troupe alliée ici · sélection conservée')
  ids=group
  return tell(group.length+' en sélection · touche la destination')
 }
 const {x,y}=position(e)
 if(x<0||y<0||x>W||y>H)return
 dirty=true
 const base=game.units.find(u=>!u.team&&u.type==='hq')
 if(action==='rally'){
  action=''
  if(base&&dist(base,{x,y})<30){
   delete game.rally
   return tell('Ralliement annulé')
  }
  game.rally={x:Math.max(14,Math.min(W-14,x)),y:Math.max(14,Math.min(H-14,y))}
  return tell('Drapeau posé · les renforts le rejoindront')
 }
 if(action){
  const problem=build(game,action,x,y)
  if(problem)return tell(problem)
  action='';return tell('Installation en service')
 }
 if(base&&dist(base,{x,y})<26){
  action='rally'
  return tell('Touche le terrain ou la citadelle pour annuler')
 }
 const lockIndex=bridges.findIndex(y0=>Math.hypot(x-320,y-y0-36)<23)
 if(lockIndex>=0){
  if(!selected().length)all()
  const tanks=selected().filter(u=>u.type==='tank')
  if(!tanks.length)return tell('Sélectionne un blindé pour prendre le pont')
  tanks.forEach((u,i)=>order(u,320+[0,-26,26][i%3],bridges[lockIndex]))
  return tell('Pont · tenir 4 s sans blindé adverse')
 }
 const enemy=game.units.find(u=>u.team&&dist(u,{x,y})<21)
 if(enemy){
  if(!selected().length)all()
  for(const u of selected()){order(u,enemy.x,enemy.y);u.priority=enemy.id}
  return tell('Cible prioritaire · feu concentré')
 }
 const unit=game.units.find(u=>!u.team&&stats[u.type].speed&&dist(u,{x,y})<21)
 if(unit){ids=[unit.id];return tell('Unité sélectionnée · touche la destination')}
 if(!selected().length)all()
 selected().forEach((u,i)=>order(u,Math.max(14,Math.min(W-14,x+(i%3-1)*14)),Math.max(14,Math.min(H-14,y+Math.floor(i/3)*14))))
 tell('Ordre reçu · tir automatique')
}
$('#steam').onclick=()=>{
 if(game.steam<50||game.boost)return tell('Attends la recharge à 50 %')
 game.steam-=50;game.boost=7;dirty=true;tell('Cadence doublée pendant 7 s')
}
function guide(){
 drag=null
 save()
 dialog.innerHTML='<h2>'+(game.end||'Les deux écluses')+'</h2><p>Tu diriges la flotte turquoise. Détruis la citadelle rouge. Glisse un cadre autour des troupes à regrouper. Touche un blindé ou Escadre, puis le terrain. Les unités tirent seules. Tenir interrompt la marche. Touche la citadelle turquoise puis le terrain pour fixer le ralliement des futurs renforts. Touche deux fois la citadelle pour le retirer.</p><p>Touche la roue de cuivre près d’un pont pour y envoyer les blindés sélectionnés. Tiens quatre secondes sans blindé adverse pour gagner un engrenage par seconde, même après ton départ. Une contestation ou une prise adverse suspend le revenu.</p><p>Les aéronefs ignorent la rivière. Dépense 50 % de vapeur pour doubler les tirs pendant 7 secondes. Un extracteur sur une veine dorée rapporte 2 engrenages par seconde. Construis à portée de tes unités.</p><button id="restart">Nouvelle bataille</button> '+(game.end?'':'<button id="resume">Reprendre</button>')
 const panel=document.createElement('div')
 panel.id='campaign'
 const [title,goal]=missions[game.mission]
 dialog.querySelector('h2').textContent=game.end||title
 panel.innerHTML='<img src="atelier.webp" alt="Maquette Blender des écluses"><strong>'+goal+'</strong>'
 const button=(label,fn)=>{
  const b=document.createElement('button')
  b.textContent=label;b.onclick=fn;panel.append(b)
 }
 if(!game.end)button(tactical?'Relancer le temps':'Pause tactique · donner des ordres',()=>{
  tactical=!tactical;dialog.close()
 })
 missions.forEach(([name],i)=>{
  if(i===game.mission)return
  button((i+1)+' · '+name,()=>{
   if(!game.end&&!confirm('Remplacer la bataille par « '+name+' » ?'))return
   resetBattle(i)
  })
 })
 function resetBattle(i){
  game=start(i);all();action='';fx=[];until=0;tactical=false;magnify(false)
  dirty=true;save();dialog.close();tell(missions[i][1])
 }
 dialog.querySelector('h2').after(panel)
 const angle=document.createElement('button')
 angle.id='incline'
 const label=()=>{angle.textContent=perspective?'Vue de dessus':'Incliner le diorama'}
 angle.onclick=()=>{
  tilt=!perspective
  try{localStorage.setItem('braise-diorama',tilt?'1':'0')}catch{}
  resize();label()
 }
 label();dialog.querySelector('h2').after(angle)
 budget.panel(dialog,canvas,resize)
 $('#restart').onclick=()=>{
  if(!game.end&&!confirm('Remplacer cette bataille ?'))return
  resetBattle(game.mission)
 }
 if(!game.end)$('#resume').onclick=()=>dialog.close()
 dialog.showModal()
}
dialog.oncancel=e=>{if(game.end)e.preventDefault()}
$('#pause').onclick=()=>{if(tactical)tactical=false;else guide()}
document.onvisibilitychange=()=>{if(document.hidden){save();if(!dialog.open)guide()}}
onpagehide=save
function burst(x,y,n){
 const heavy=n>10,amount=Math.ceil(n*[.5,1,1.3,1.8][budget.detail])
 fx.push({kind:'flash',x,y,vx:0,vy:0,r:heavy?49:23,life:1,rate:heavy?2.3:4})
 for(let j=0;j<amount;j++){
  const a=j*2.4+Math.random(),smoke=j%3===0,speed=(smoke?21:110)*(.45+Math.random())
  fx.push({kind:smoke?'smoke':'spark',x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,
   r:Math.random()*7+(heavy?8:4),life:1,rate:smoke?.7:1.9+Math.random()})
 }
 if(fx.length>440)fx.splice(0,fx.length-440)
}
function frame(now){
 const elapsed=(now-last)/1000,dt=Math.min(.05,elapsed);last=now
 if(!dialog.open&&!document.hidden){
  budget.sample(elapsed,resize)
  dirty=true;if(!tactical)advance(game,dt,burst)
  fx=fx.filter(p=>{
   p.life-=dt*p.rate
   const drift=p.kind==='smoke'?-32:p.kind==='spark'?56:0
   p.x+=(p.vx*p.life-(portrait?drift:0))*dt
   p.y+=(p.vy*p.life+(portrait?0:drift))*dt
   return p.life>0
  })
  const selection=drag?.b?inBox(game,drag):null
  paint(game,selection??ids,action,fx,selection?drag:null)
  if(Math.floor(game.time/4)!==Math.floor((game.time-dt)/4))save()
  const held=game.locks.filter(q=>q.owner===0&&!q.contested&&!q.progress).length
  $('header span').textContent=Math.floor(game.money[0])+' ⚙'+(held?' +'+held+'/s':'')
  $('#steam').textContent=game.boost?'×2 · '+Math.ceil(game.boost)+' s':'Vapeur '+Math.floor(game.steam)+'%'
  $('#steam').className=game.steam>=50||game.boost?'on':''
  for(const b of document.querySelectorAll('footer button'))b.classList.toggle('on',b.dataset.action===action)
  $('#hint').textContent=selection?selection.length+' dans le cadre · relâche pour sélectionner':until>game.time?note:action==='rally'?'Ralliement · touche la destination':action?'Choisis un emplacement · Escadre pour annuler':selected().length+' en ordre · touche une roue pour prendre le pont'
  $('#pause').textContent=tactical?'▶':'II'
  $('#pause').setAttribute('aria-label',tactical?'Relancer le temps':'Pause et guide')
  if(tactical)$('#hint').textContent='Temps arrêté · donne tes ordres puis touche ▶'
  else if(until<=game.time&&!action&&!selection&&game.mission){
   $('#hint').textContent=game.mission===1?'Deux ponts à tenir · '+Math.floor(game.held)+' / 20 s':'Défends la base · '+Math.ceil(120-game.time)+' s'
  }
  if(game.end)guide()
 }
 requestAnimationFrame(frame)
}
all();resize();requestAnimationFrame(frame)
