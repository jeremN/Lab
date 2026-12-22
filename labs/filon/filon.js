'use strict'
const $=s=>document.querySelector(s), canvas=$('canvas'),c=canvas.getContext('2d'),dialog=$('dialog')
const {hypot,cos,sin,atan2,round,floor,abs,PI}=Math, tau=2*PI
const colors=['#ffc178','#6cf7ff','#db94ff','#b8ff91'], ores=['Cuivre','Glace','Prisme','Alliage']
const modulesList=['laser','tank','tractor','hangar','engine']
const plans={
 store:['Entrepôt',[3,1,0],'Stocke la production des foreuses reliées par panneaux'],
 mill:['Raffinerie',[5,3,0],'Relie un entrepôt · 2 cuivre + 1 glace → 1 alliage'],
 tractor:['Tracteur',[4,3,0,1],'Double le rayon de collecte à 10 cases'],
 hangar:['Hangar',[4,1,1,2],'Deux drones récupèrent les fragments à 24 cases'],
 engine:['Turbines',[5,2,1,3],'Vitesse maximale + 40 %'],
 panel:['Panneau',[1,0,0],'Prolonge une plateforme · +1 énergie'],
 belt:['Convoyeur',[1,1,0],'Relie une machine à l’entrepôt par convoyeurs pour deux passages par cycle'],
 cell:['Pile',[3,1,0],'Recharge à proximité · +4 énergie'],
 relay:['Relais',[6,3,0],'Recharge et étend le réseau'],
 drill:['Foreuse',[5,2,1],'Mine les blocs voisins, dans un rayon de 3 cases'],
 lamp:['Balise',[1,0,1],'Éclaire la roche'],
 laser:['Laser',[4,2,0],'Double la puissance de forage'],
 tank:['Batterie',[6,4,1],'Double l’autonomie'],
 gate:['Portail',[12,6,5],'Ouvre la ceinture suivante']
}
for(const [i,name] of ores.slice(0,3).entries())plans['ore'+i]=['Bloc · '+name,ores.map((_,j)=>Number(j===i)),'Pose un bloc que tu peux miner à nouveau']
const key='filon-v1'
let g={terrain:1,seed:Math.random()*1e6|0,x:0,y:0,bag:[0,0,0],blocks:{'0,2':'base'},gone:{},power:100,stage:1}
let saved=true,chargeSites
try{g=JSON.parse(localStorage.getItem(key))||g}catch{saved=false}
initWorld()
flightInit()
g.parts??={}
g.vx=g.vy=0
function save(){

 try{
  if(stale||auto)return
  localStorage.setItem(key,JSON.stringify(g));saved=true
 }catch{saved=false}
}
let stale=false
dialog.oncancel=e=>{if(stale)e.preventDefault()}
onstorage=e=>{
 if(e.key!==key||e.newValue===JSON.stringify(g))return
 stale=true
 if(dialog.open)dialog.close()
 menu('Session reprise ailleurs','<p>Une autre fenêtre a modifié la partie. Recharge pour reprendre la dernière sauvegarde.</p>',[['Recharger',()=>location.reload()]])
}

const hash=(x,y,n=0)=>{let a=Math.imul(x,73856093)^Math.imul(y,19349663)^g.seed^n;a=Math.imul(a^(a>>>16),0x45d9f3b);a=Math.imul(a^(a>>>16),0x45d9f3b);return ((a^(a>>>16))>>>0)/4294967296}
const cache=new Map()
function rock(x,y){
 const k=x+','+y
 if(g.blocks[k]?.startsWith('ore'))return +g.blocks[k][3]
 if(g.gone[k]||g.blocks[k])return -1
 if(cache.has(k))return cache.get(k)
 const i=round(x/16),j=round(y/16),a=x-16*i,b=y-16*j
 let d=i||j?hypot(a-4*hash(i,j)+2,b-4*hash(i,j,7)+2)-3-3*hash(i,j,97):Math.min(hypot(a+5,b+3)-3.5,hypot(a-6,b+1)-3,hypot(a-1,b+7)-2.4)
 let result=-1
 if(g.terrain)result=geology(i,j,a,b,x,y,d)
 else if(d<hash(x,y)*1.45-.7){
  const r=hash(floor(x/2),floor(y/2),34)*.65+hash(x,y,9)*.35
  result=(i||j)&&r>.7?2:r>.48?1:0
 }
 if(cache.size>18000)cache.clear()
 cache.set(k,result);return result
}
function travel(stage){
 g.berthed=null;g.vx=g.vy=0
 const worlds=g.worlds??={}
 worlds[g.stage]={blocks:g.blocks,gone:g.gone,seed:g.seed,terrain:g.terrain||0,stock:g.stock,rules:g.rules,loot:g.loot,salvaged:g.salvaged}
 const dest=worlds[stage]||{blocks:{'0,2':'base'},gone:{},seed:g.seed+78931}
 patches.clear();signals.clear()
 Object.assign(g,{stock:{},rules:{},loot:[],salvaged:{},terrain:worlds[stage]?0:1},dest,{stage,x:0,y:0,power:100})
 delete worlds[stage]
 initWorld();for(const drone of g.drones)drone.x=drone.y=0
 beacon=null;wake.length=0;transfers.length=0;chargeSites=null;cache.clear();particles=[];select();beam=null;save()
}
function portals(unlocked){
 const options=Object.keys(g.worlds||{}).map(i=>['Revenir · ceinture '+i,()=>travel(+i)])
 if(unlocked&&!g.worlds?.[g.stage+1])options.push(['Explorer '+biomes[1+(g.stage-1)%3].name+' · ceinture '+(g.stage+1),()=>travel(g.stage+1)])
 options.push(['Réseau local',network])
 menu('Navigation','<p>Chaque ceinture conserve ses galeries et ses constructions. Touche la base pour revenir dans une ceinture connue.</p>',options)
}
let w,h,u,t=0,mode='mine',plan,drag,target,beam,work=0,angle=-1.57,auto=false,particles=[],notice='',until=0
const budget=canvasBudget()
function resize(){
 w=innerWidth;h=innerHeight;u=Math.max(22,Math.min(w/14,h/18,54))
 const r=budget.ratio(w,h);canvas.width=w*r;canvas.height=h*r;canvas.style.width=w+'px';canvas.style.height=h+'px';c.setTransform(r,0,0,r,0,0);drag=null
}
onresize=resize;resize()
function say(msg){notice=msg;until=t+2.6}
function near(x,y){return hypot(x-g.x,y-g.y)}
const cost=p=>plans[p][1].map((n,i)=>n?n+' '+ores[i]:'').filter(Boolean).join(' · ')
const afford=p=>plans[p][1].every((n,i)=>g.bag[i]>=n)
function pay(p,s=1){plans[p][1].forEach((n,i)=>g.bag[i]-=n*s)}
function select(p){
 if(auto)return
 cut=[];$('#cut').className=''
 mode=p?'build':'mine';plan=p;target=null;auto=false
 $('#mine').className=p?'':'on';$('#build').className=p?'on':''
}
function menu(title,html,options){
 drag=null;dialog.innerHTML='<h2>'+title+'</h2>'+html
 for(const [label,action] of options.concat(stale?[]:[['Reprendre',()=>{}]])){
  const b=document.createElement('button');b.innerHTML=label;b.onclick=()=>{dialog.close();action()};dialog.append(b)
 }
 dialog.showModal();dialog.scrollTop=0
}
function shop(craft){
 if(auto)return say('Retour en cours')

 const list=craft?modulesList.filter(p=>!g[p]):Object.keys(plans).filter(p=>!modulesList.includes(p))
 const installed=modulesList.filter(p=>g[p]).map(p=>plans[p][0])
 menu(craft?'Atelier de bord':'Construction','<p>'+ (craft?'À bord · '+(installed.join(' · ')||'Foreuse standard')+'<br>Alliage vert disponible dans les épaves ou en raffinerie.':'Touche une case ou glisse dans les deux tiers supérieurs pour viser. Démonter restitue les matériaux.')+'</p>',list.map(p=>[
 '<span style="color:'+(afford(p)?'#88f5cb':'#cfbda5')+'">'+plans[p][0]+' · '+cost(p)+'</span><small>'+plans[p][2]+'</small>',()=>{
 if(!afford(p)){say('Il manque des matériaux');return}
 if(craft){pay(p);g[p]=true;say(plans[p][0]+' installé');save()}else select(p)
 }]).concat(craft?(installed.length?[['Réorganiser les modules',()=>refit()]]:[]):[['Démonter',()=>select('remove')]]).concat(craft?[
 ['Châssis libre · '+Object.keys(g.parts).length+' pièces',()=>hullMenu()],
 ['Inertie · '+(g.gravity?'liée à la gravité':g.inertial?'active':'inactive')+'<small>Miner freine le vaisseau</small>',()=>{if(g.gravity)return flightMenu();g.inertial=!g.inertial;g.vx=g.vy=0;save()}],
 ['Atterrir sur une plateforme<small>Charge et collecte les stocks reliés</small>',landing]
 ]:[]))
}
$('#flight').onclick=flightMenu
$('#info').onclick=()=>{menu('Filon · Ceinture '+g.stage,'<p>Glisse pour piloter. Touche les épaves orange (la première est au nord-est de la base) pour récupérer un alliage vert. Épaves fouillées · '+g.discovered+'. En vol assisté, relâche pour freiner et miner. Vol permet de régler gravité et survie séparément. Touche un bloc pour le viser. Tracé immobilise le vaisseau. Dessine une galerie dans le cercle, relâche pour creuser et touche Miner pour reprendre le vol. Les prismes violets se trouvent sur les autres astéroïdes.</p><p>Relie foreuse, entrepôt et raffinerie par leurs côtés ou par des panneaux. Touche une machine pour transférer le stock. Recharge près de la base, des piles ou des relais. À sec, le remorquage coûte un minerai. Bâtis un portail puis touche-le pour changer de ceinture.</p><p>'+(saved?'Sauvegarde locale automatique.':'Stockage indisponible.')+'</p>',[])
 budget.panel(dialog,canvas,()=>{globe=null;sprites.length=0;resize();draw(0)})
}
$('#build').onclick=()=>shop(false);$('#craft').onclick=()=>shop(true)
$('#cut').onclick=()=>{
 if(auto||stale)return
 g.vx=g.vy=0
 const cancel=mode==='cut'
 select()
 if(cancel)return
 mode='cut';$('#cut').className='on';$('#mine').className=''
 beam=null;work=0;until=0
}
$('#mine').onclick=()=>{g.vx=g.vy=0;select()};$('#home').onclick=()=>{if(auto&&near(0,2)>3)return;select();auto=true}
function network(){
 const list=Object.keys(g.blocks).filter(k=>['base','relay'].includes(g.blocks[k]))
 menu('Réseau local','<p>Rejoins instantanément une station de recharge.</p>',list.map(k=>{
  const [x,y]=k.split(',').map(Number)
  return [(g.blocks[k]==='base'?'Base':'Relais')+' · '+k+' · '+round(near(x,y))+' blocs',()=>{
   g.berthed=null;g.vx=g.vy=0;g.x=x;g.y=y;target=beam=null;g.power=100;save()
  }]
 }))
}
let beacon=null
$('#bag').onclick=()=>{
 const cells=[],nearest=[null,null,null],radius=18
 for(let i=-radius;i<=radius;i++)for(let j=-radius;j<=radius;j++){
  const x=round(g.x)+i,y=round(g.y)+j,d=near(x,y)
  if(d>radius||g.blocks[x+','+y])continue
  const r=rock(x,y)
  if(r<0)continue
  const cell={x,y,r,d}
  cells.push(cell)
  if(!nearest[r]||nearest[r].d>d)nearest[r]=cell
 }
 const choices=nearest.map((q,i)=>q&&['<span style="color:'+colors[i]+'">◆ '+ores[i]+'</span> · '+Math.ceil(q.d)+' blocs',()=>{beacon=q;say('Balise · '+ores[i])}]).filter(Boolean)
 if(!choices.length)say('Aucun filon à proximité')
 if(beacon)choices.push(['Retirer la balise',()=>beacon=null])
 menu('Prospection','<canvas id="sweep" width="380" height="380" aria-label="Gisements dans un rayon de 18 blocs"></canvas><p>'+(cells.length?'Choisis un minerai pour baliser son bloc naturel le plus proche.':'Aucun minerai naturel détecté.')+' Rayon de 18 blocs.</p>',choices)
 const radar=$('#sweep').getContext('2d')
 radar.translate(190,190)
 radar.strokeStyle='#326078'
 for(const r of [60,120,180]){
  radar.beginPath();radar.arc(0,0,r,0,tau);radar.stroke()
 }
 for(const q of cells){
  const x=(q.x-g.x)*10,y=(q.y-g.y)*10
  radar.fillStyle=colors[q.r];radar.fillRect(x-4,y-4,8,8)
 }
 radar.strokeStyle='white';radar.lineWidth=2
 for(const q of nearest)if(q)radar.strokeRect((q.x-g.x)*10-7,(q.y-g.y)*10-7,14,14)
 radar.rotate(angle);radar.fillStyle='white';radar.beginPath()
 radar.moveTo(9,0);radar.lineTo(-6,-6);radar.lineTo(-6,6);radar.fill()
}
function buildIssue(x,y){
 const p=g.blocks[x+','+y]
 if(near(x,y)>6)return 'Hors de portée'
 if(plan==='remove')return !p||p==='base'?'Indémontable':''
 if(p||wreck(x,y)||rock(x,y)>=0||near(x,y)<.85||x===0&&y===0)return 'Case occupée'
 return afford(plan)?'':'Réserves insuffisantes'
}
function tap(x,y){
 const k=x+','+y,p=g.blocks[k]
 if(near(x,y)>6)return say('Approche-toi de cette case')
 if(mode==='mine'){
  if(['store','mill','drill','belt','cell'].includes(p))return station(k)
  if(wreck(x,y)&&!p)return salvage(x,y)
  if(p==='relay')return network()
  if(p==='gate'||p==='base'&&Object.keys(g.worlds||{}).length)return portals(p==='gate')
  if(p==='base'&&Object.values(g.blocks).includes('relay'))return network()
  if(p==='base')return say('Base · recharge à moins de 3 blocs')
  target=rock(x,y)>=0?[x,y]:null;return
 }
 const issue=buildIssue(x,y)
 if(issue)return say(issue)
 if(plan==='remove'){
  emptyBin(k);delete g.rules[k];pay(p,-1);delete g.blocks[k]
 }else{
  pay(plan);g.blocks[k]=plan
  if(!afford(plan)||plan!=='panel'&&plan!=='belt'&&!plan.startsWith('ore'))select()
 }
 disturb(x,y);signals.clear();transfers.length=0;chargeSites=null;save()
}
// The pointer-up action may open a dialog under the finger. Suppress the
// compatibility click that would otherwise activate a freshly added button.
canvas.addEventListener('touchend',e=>e.preventDefault(),{passive:false})
canvas.onpointerdown=e=>{
 if(drag||auto||stale)return
 canvas.setPointerCapture(e.pointerId);auto=false;target=null
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
 if(mode==='cut'){drag.path=[];plotCut(e)}
}
canvas.onpointermove=e=>{if(drag?.id===e.pointerId){
 if(drag.path)return plotCut(e)
 if(mode==='build'&&drag.y<h*.72&&(drag.preview||hypot(e.clientX-drag.x,e.clientY-drag.y)>6)){drag.preview=[round((e.clientX-w/2)/u+g.x),round((e.clientY-h/2)/u+g.y-2)];return}
 drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;if(hypot(drag.dx,drag.dy)>8)drag.moved=true
}}
canvas.onpointerup=e=>{if(drag?.id===e.pointerId){
 if(drag.path){
  plotCut(e);cut=drag.path;drag=null
  if(!cut.length)say('Aucune roche à portée')
  return
 }
 if(drag.preview)tap(...drag.preview);else if(!drag.moved)tap(round((e.clientX-w/2)/u+g.x),round((e.clientY-h/2)/u+g.y));drag=null
}}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
document.onvisibilitychange=()=>{drag=null;if(document.hidden)save()}
function closest(x,y,r,natural=false){
 let hit
 for(let i=floor(x-r);i<=x+r;i++)for(let j=floor(y-r);j<=y+r;j++){
  const d=hypot(i-x,j-y)
  if(d<=r&&(!natural||!g.blocks[i+','+j])&&rock(i,j)>=0){r=d;hit=[i,j]}
 }
 return hit
}
function extract(x,y,bin){
 const type=rock(x,y);if(type<0)return
 disturb(x,y);delete g.blocks[x+','+y];g.gone[x+','+y]=1
 if(bin===undefined)scatter(x,y,type)
 else if(bin)bin[type]++
 for(let i=0;i<14;i++)particles.push({x,y,a:Math.random()*tau,l:1,color:colors[type],chip:i%3===0})
}
function step(dt){
 const moving=drag?.moved||auto
 if(moving)g.berthed=null
 if(!auto)advanceShip(dt,drag?.moved)
 else{
  g.vx=g.vy=0
  let dx=-g.x,dy=-g.y,d=hypot(dx,dy)
  angle=atan2(dy,dx)
  const speed=Math.min(d,dt*8)
  if(auto&&d<.2){auto=false;g.x=g.y=0;save();return}
  const x=g.x+speed*cos(angle),y=g.y+speed*sin(angle)
  if(auto||!closest(x,g.y,.83))g.x=x
  if(auto||!closest(g.x,y,.83))g.y=y
 }

 const tick=floor(t/3)!==floor((t-dt)/3)
 collect(dt)
 if(tick)produce()
 if(g.berthed&&!g.blocks[g.berthed])g.berthed=null
 if(tick&&g.berthed){
  const net=components().find(n=>n.keys.includes(g.berthed))
  if(net)net.keys.forEach(emptyBin)
 }
 let charge=false
 if(tick||!chargeSites)chargeSites=Object.keys(g.blocks)
  .filter(k=>['base','cell','relay'].includes(g.blocks[k]))
  .map(k=>[...k.split(',').map(Number),g.blocks[k]==='relay'?6:3])
 charge=g.berthed||chargeSites.some(([x,y,r])=>near(x,y)<r)
 if(target&&(rock(...target)<0||near(...target)>6))target=null
 while(cut.length&&rock(...cut[0])<0)cut.shift()
 let hit=mode==='cut'&&!auto&&!drag?cut[0]:mode==='mine'&&!auto&&(target||closest(g.x,g.y,moving?2:4.7,true))
 if(hit){
  const n=Math.ceil(near(...hit)*4)
  for(let i=1;i<n;i++){
   const x=round(g.x+(hit[0]-g.x)*i/n),y=round(g.y+(hit[1]-g.y)*i/n)
   if(rock(x,y)>=0){hit=g.blocks[x+','+y]&&!target&&mode!=='cut'?null:[x,y];break}
  }
 }
 if(String(hit)!==String(beam))work=0
 beam=hit
 if(hit){
  if(!moving)angle=atan2(hit[1]-g.y,hit[0]-g.x)
  work+=dt*(g.laser?2:1)/(rock(...hit)===2?1.35:.72)
  if(work>=1){extract(...hit);beam=null;work=0}
 }
 g.power=Math.min(100,g.power+dt*(Object.values(g.parts).filter(q=>q==='solar').length*.18)+dt*(charge?32:auto?0:-(moving?2:hit?1:.15)/(g.tank?2:1)))
 lifeSupport(dt)
 if(g.power<=0){
  const i=g.bag.indexOf(Math.max(...g.bag));if(g.bag[i])g.bag[i]--
  if(mode==='cut')select()
  g.power=20;auto=true;drag=null;say('Batterie vide · remorquage')
 }
 if(tick)save()
}
function glow(x,y,r,color){
 const f=c.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,color);f.addColorStop(1,color.slice(0,7)+'00');c.fillStyle=f;c.fillRect(x-r,y-r,2*r,2*r)
}
function poly(color,...pts){
 c.fillStyle=color;c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);c.closePath();c.fill()
}
function line(x,y,a,b,color,width){
 c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()
}
function circle(x,y,r,color,width=0){
 c.beginPath();c.arc(x,y,r,0,tau)
 if(width){c.strokeStyle=color;c.lineWidth=width;c.stroke()}else{c.fillStyle=color;c.fill()}
}
const sprites=[]
const atlas=new Image()
let rendered=false
atlas.onload=()=>{rendered=atlas.naturalWidth===2048&&atlas.naturalHeight===1024}
atlas.src='miniatures.webp'
function miniature(index,x,y,size){
 c.drawImage(atlas,index%8*256,floor(index/8)*256,256,256,x-size/2,y-size/2,size,size)
}
function asteroid(type,n){
 const s=document.createElement('canvas');s.width=s.height=budget.detail>=2?224:112
 const ctx=s.getContext('2d');ctx.scale(s.width/112,s.width/112);ctx.translate(56,56)
 const hue=[26,191,276][type],rand=i=>hash(n,i,512)
 // Split a tilted outcrop into irregular planes. The key light grazes its upper left.
 for(let j=0;j<9;j++){
  const x=j?rand(13*j)*74-37:0,y=j?rand(13*j+1)*74-37:0,r=j?10+rand(13*j+2)*16:57
  const ridge=[x-r*.28,y-r*.33],points=[]
  for(let i=0;i<8;i++){
   const a=i*tau/8+n,l=r*(.78+rand(13*j+3+i)*.37)/Math.pow(Math.max(abs(cos(a)),abs(sin(a))),j?0:.48)
   points.push([x+cos(a)*l,y+sin(a)*l])
  }
  for(let i=0;i<8;i++){
   const p=points[i],q=points[(i+1)%8],light=Math.max(0,cos((i+.5)*tau/8+n+2.35))
   const b=rand(j*79+i+235),ore=j&&b>.78
   ctx.beginPath();ctx.moveTo(...ridge);ctx.lineTo(...p);ctx.lineTo(...q);ctx.closePath()
   const face=ctx.createLinearGradient(...ridge,...q)
   const value=5+light*34+b*6
   face.addColorStop(0,ore?colors[type]:'hsl(205,19%,'+value+'%)')
   face.addColorStop(1,ore?'hsl('+hue+',80%,21%)':'hsl(229,24%,'+value*.48+'%)')
   ctx.fillStyle=face;ctx.fill()
   ctx.strokeStyle='#050910a1';ctx.lineWidth=.85;ctx.stroke()
   if(light>.41||ore){
    ctx.beginPath();ctx.moveTo(...p);ctx.lineTo(...q)
    ctx.strokeStyle=ore?colors[type]:light>.86?'#d4ecedac':'#82afba68'
    ctx.lineWidth=ore?2.45:1.55;ctx.stroke()
   }
  }
 }
 if(budget.detail>=2){
  // Baked mineral seams stay inside the silhouette, including at the tile edges.
  ctx.globalCompositeOperation='source-atop'
  const rim=ctx.createRadialGradient(14,15,28,14,15,85)
  rim.addColorStop(0,'#00021866');rim.addColorStop(.8,'#fc913000');rim.addColorStop(1,'#ffd7a484')
  ctx.fillStyle=rim;ctx.fillRect(-56,-56,112,112)
  for(let i=0;i<450;i++){
   ctx.fillStyle=i%2?'#ffffff30':'#08091988'
   ctx.fillRect(rand(600+i)*112-56,rand(1100+i)*112-56,rand(1600+i)*2,.65)
  }
  if(budget.detail===3)for(let i=0;i<3;i++){
   let x=rand(2300+i)*56-28,y=rand(2310+i)*56-28
   ctx.beginPath();ctx.moveTo(x,y)
   for(let j=0;j<9;j++){
    x+=rand(2400+i*10+j)*14-7;y+=i%2?4:-4
    ctx.lineTo(x,y)
   }
   for(const [width,alpha] of [[7,'24'],[3,'60'],[1,'e8']]){
    ctx.lineWidth=width;ctx.strokeStyle=colors[type]+alpha;ctx.stroke()
   }
  }
 }
 return s
}
function ship(){
 c.save();c.rotate(angle+PI/2);c.scale(1.05,1.05)
 extensions();equipment()
 if(Object.keys(g.parts).length)c.scale(.55,.65)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const l=.8+power()*(1.9+.3*sin(t*53))
  if(budget.detail>=2){
   glow(.41,l*.7,.6,'#ff55054d')
   for(let j=0;j<5;j++){
    const y=.53+(l-.53)*j*.17
    poly('#ffeba5aa',.41,y,.47-j*.01,y+.065,.41,y+.14,.35+j*.01,y+.065)
   }
  }
  glow(.41,.6,1.2,'#ff630599')
  poly('#ff8038',.29,.48,.41,l,.53,.48);poly('#fff4bb',.33,.48,.41,l*.78,.49,.48)
  line(.33,.51,.41,l*.89,'#ffda79',.062)
  line(.48,.51,.41,l*.89,'#ffe9a8',.062)
  if(rendered){
   glow(.74,.52,.33,'#ff8b38a0')
   c.restore()
   continue
  }
  // Wing spars, steering jets and a recessed engine bell.
  poly('#233744',.3,-.25,.84,-.06,.96,.29,.88,.49,.59,.31)
  poly('#91aebe',.34,-.24,.81,-.045,.92,.19,.82,.22)
  poly('#536b81',.59,.18,.94,.13,.86,.51,.73,.49)
  line(.82,.05,.79,.32,'#172337',.065)
  line(.77,.39,.87,.41,'#ffae43',.087)
  glow(.82,.46,.31,'#ff641599')
  poly('#334f63',0,-.8,.26,-.33,.67,.22,.71,.51,0,.39)
  poly('#a0d4df',.06,-.73,.24,-.35,.58,.13,.16,.29)
  poly('#f7fcff',.37,-.36,.52,-.21,.57,.29,.26,.29)
  poly('#497593',.37,-.36,.37,.25,.26,.29)
  c.fillStyle='#192e43';c.fillRect(.26,.26,.3,.25);c.fillStyle='#ffae52';c.fillRect(.26,.31,.3,.09)
  for(let j=0;j<4;j++)line(.39,-.17+j*.07,.51,-.14+j*.07,'#364c64',.034)
  // Swept titanium outriggers, recessed conduits and ceramic armour.
  poly('#172836',.18,-.54,.34,-.32,.36,.25,.19,.32)
  poly('#648da3',.21,-.5,.28,-.35,.27,.15,.22,.23)
  line(.23,-.27,.23,.05,'#fdb054',.038)
  poly('#223847',.53,-.25,.78,.09,.75,.41,.57,.45)
  poly('#e3d5b1',.55,-.19,.73,.11,.61,.18)
  line(.71,.14,.68,.33,'#f88b43',.062)
  for(let k=0;k<3;k++)line(.31,.41+k*.047,.53,.41+k*.047,'#668098',.022)
  line(.54,.24,.63,.36,'#ff7445',.065)
  if(budget.detail){
   for(let j=0;j<4;j++)line(.59,.005+j*.046,.68,.04+j*.046,'#273444',.02)
   line(.24,-.34,.4,-.54,'#587589',.064)
   line(.4,-.54,.4,-.7,'#d7e4eb',.035)
   circle(.4,-.72,.036,side>0?'#64fdde':'#ff6238')
   line(.32,.54,.51,.54,'#ffb231',.074)
   for(let j=0;j<3;j++)circle(.16,-.21+j*.14,.021,'#435366')
  }
  circle(.41,.03,.14,'#83949f');circle(.41,.03,.117,'#0e1e2d')
  circle(.41,.03,.084,'#366485',.022);circle(.41,.03,.033,'#7cffff')
  if(budget.detail>=2)for(let j=0;j<6;j++){
   const a=t*3+j*PI/3
   line(.41+.04*cos(a),.03+.04*sin(a),.41+.09*cos(a+.5),.03+.09*sin(a+.5),'#84aebe',.018)
  }
  c.restore()
 }
 if(rendered){
  miniature(0,0,0,2.19)
  glow(0,-.94,.5,'#24deff94')
  for(const s of [-1,1])glow(s*.42,.54,.27,'#ffb527d9')
 }else{
 poly('#dae6df',0,-.94,.2,-.4,.15,.4,-.15,.4,-.2,-.4)
 poly('#11425a',0,-.68,.125,-.33,0,-.17,-.125,-.33)
 poly('#269bb3',0,-.61,.086,-.36,-.045,-.26,-.1,-.38)
 line(-.06,-.4,0,-.56,'#a8fdff',.033)
 line(0,-.12,0,.35,'#698494',.025)
 line(-.13,.14,.13,.14,'#ed662f',.1)
 for(let j=0;j<3;j++)line(-.09,.24+j*.05,.09,.24+j*.05,'#34485b',.024)
 glow(0,-.78,.6,'#12faffad')
 }
 if(beam){
  line(0,-.84,0,-1.08,'#a5ffff',.12)
  glow(0,-1.03,.82,'#10eaffaa')
 }
 c.restore()
}
const glyph={store:'▤',mill:'♨',base:'⌂',panel:'+',cell:'ϟ',relay:'◎',drill:'✣',lamp:'✦',gate:'◈'}
function draw(dt){
 c.fillStyle='#040810';c.fillRect(0,0,w,h)
 sky()
 for(let i=0;i<240;i++){
  const x=hash(i,8)*w-g.x*u*.14,y=hash(i,3)*h-g.y*u*.14
  c.fillStyle=i%8?'#7aa8be77':'#daecff';c.fillRect((x%w+w)%w,(y%h+h)%h,i%8?1:1.6,1.35)
 }
 c.save();c.translate(w/2,h/2);c.scale(u,u)
 const X=w/(2*u)+1,Y=h/(2*u)+1
 exhaust(dt)
 shadows(X,Y)
 for(let x=floor(g.x-X);x<=g.x+X;x++)for(let y=floor(g.y-Y);y<=g.y+Y;y++){
  const a=x-g.x,b=y-g.y,k=x+','+y,p=g.blocks[k],r=rock(x,y)
  if(r>=0){
   const n=floor(hash(x,y,83)*12),idx=r*12+n
   // Together the blocks form a single dark mass. Exposed seams catch light
   // as the player removes their neighbours, without caching stale edges.
   const size=1.08+.12*hash(x,y,212)
   if(rendered&&r<3)miniature(8+r*8+n%8,a,b,size*1.19)
   else c.drawImage(sprites[idx]??=asteroid(r,n),a-size*.5,b-size*.5,size,size)
   if(budget.detail&&rock(x,y-1)<0){
    const edge=b-.37-.08*hash(x,y,921)
    line(a-.33,edge+.07,a+.09,edge,colors[r]+'ce',.045)
    line(a+.09,edge,a+.31,edge+.035,'#fff3ca85',.024)
   }
   lighting(a,b,r,x,y)
  }else if(p){
   chassis(a,b,k,p)
   const col=p==='gate'?'#dca3ff':'#8affec'
   if(p!=='panel')glow(a,b,p==='lamp'?4:2,col+'50')
   deck(a,b,k,p)
   const lamp=signals.get(k)
   if(lamp){
    circle(a+.33,b-.33,.139,'#0b1528')
    circle(a+.33,b-.33,.092,lamp.runs?'#86ffaf':lamp.reason==='Pause'?'#abc0c8':'#ff995c')
   }
  }
  else if(wreck(x,y))derelict(a,b)
  if(mode==='build'&&near(x,y)<=6&&!buildIssue(x,y)){
   c.strokeStyle='#77ffe577';c.lineWidth=.025;c.strokeRect(a-.47,b-.47,.94,.94)
  }
 }
 if(mode==='cut')drawCut()
 if(transfers.length)drawTransfers()
 if(beam){
  const [x,y]=beam,a=x-g.x,b=y-g.y
  fissures(a,b,x,y)
  if(g.laser){
   const [x,y]=mount('laser')
   for(const side of [-1,1])line(-side*sin(angle)*x-(y-.34)*cos(angle),side*cos(angle)*x-(y-.34)*sin(angle),a,b,'#ff9944',.055)
  }
  line(0,0,a,b,'#fe203623',.53);line(0,0,a,b,'#ff163dbb',.17);line(0,0,a,b,'#ffe9df',.045)
  if(budget.detail){
   // Scatter hot chips away from the contact while the cutter is engaged.
   for(let j=0;j<6+budget.detail*4;j++){
    const f=(t*2.9+j*.618)%1,theta=j*2.4+floor(t*2.9+j*.618)*.77
    const l=f*(.48+hash(j,93)*.94),dx=cos(theta)*l,dy=sin(theta)*l
    line(a+dx*.83,b+dy*.83,a+dx,b+dy,f<.43?'#fffad4':'#ff9b40a8',.054*(1-f))
   }
   line(a-1,b,a+1,b,'#ffb14877',.034)
  }
  glow(a,b,.72,'#ff8b23cd');circle(a,b,.12+Math.random()*.09,'#fff')
  c.beginPath();c.arc(a,b,.56,-PI/2,tau*work-PI/2);c.strokeStyle='#fff';c.lineWidth=.065;c.stroke()
 }
 particles=particles.filter(p=>{
  p.l-=dt*1.6;const d=1-p.l,x=p.x-g.x+cos(p.a)*d*1.6,y=p.y-g.y+sin(p.a)*d*1.6
  if(budget.detail&&p.chip){
   c.save();c.translate(x,y);c.rotate(p.a+d*5)
   const q=.095*p.l+.035
   c.scale(q,q)
   poly('#192431',-1,-1,.8,-1,1,.6,-.6,1)
   poly(p.color,-1,-1,.8,-1,.4,-.46,-.75,-.16)
   line(-1,-1,-.6,1,'#e1e2d0',.18)
   c.restore()
  }else circle(x,y,.066,p.color)
  return p.l>0
 })
 if(beacon){
  const {x,y,r}=beacon,d=near(x,y)
  if(rock(x,y)!==r||g.blocks[x+','+y])beacon=null
  else if(d<Math.min(w,h)/u*.32)circle(x-g.x,y-g.y,.69+.08*sin(5*t),colors[r],.08)
  else{
   c.save();c.rotate(atan2(y-g.y,x-g.x))
   poly(colors[r],4.4,0,3.83,.3,3.94,0,3.83,-.3);c.restore()
  }
 }
 if(!g.discovered&&near(8,-8)>5){
  c.save();c.rotate(atan2(-8-g.y,8-g.x));poly('#ff9b43',3.6,0,3.2,.18,3.28,0,3.2,-.18);c.restore()
 }
 if(near(0,2)>5){
  c.save();c.rotate(atan2(2-g.y,-g.x));poly('#7bffe1',3,0,2.6,.18,2.68,0,2.6,-.18);c.restore()
 }
 if(t<until&&notice.startsWith('Batterie'))circle(0,0,1.15,'#ff815e',.05)
 if(drag?.preview){
  const [x,y]=drag.preview,a=x-g.x,b=y-g.y,issue=buildIssue(x,y)
  if(!issue&&plan!=='remove'&&!plan.startsWith('ore'))deck(a,b,x+','+y,plan)
  if(!issue&&plan==='drill'){
   const vein=closest(x,y,3,true)
   circle(a,b,3,vein?'#89ffe5':'#ffb352',.045)
   if(vein){
    line(a,b,vein[0]-g.x,vein[1]-g.y,'#89ffe5',.06)
    circle(vein[0]-g.x,vein[1]-g.y,.62,'#fff',.055)
   }
  }
  c.strokeStyle=issue?'#ff684c':'#fff';c.lineWidth=.09;c.strokeRect(a-.5,b-.5,1,1)
 }
 orbitGuide();cargo();ship();c.restore()
 if(drag?.moved){
  const d=Math.max(1,hypot(drag.dx,drag.dy)/42)
  circle(drag.x,drag.y,43,'#a5eaff77',1.5);circle(drag.x+drag.dx/d,drag.y+drag.dy/d,17,'#a5eaff77')
 }
}
function hud(){
 instruments()
 const blocks=Object.values(g.blocks)
 const objective=blocks.includes('gate')?'Touche le portail':
  !blocks.includes('relay')?'Relais · '+cost('relay'):
  !g.discovered?'Épave ↗ · case 8, −8':
  !blocks.includes('store')?'Entrepôt · '+cost('store'):
  !blocks.includes('mill')?'Raffinerie · '+cost('mill'):'Portail · '+cost('gate')
 $('#bag').innerHTML=g.bag.map((n,i)=>'<span style="color:'+colors[i]+'">◆'+n+'</span>').join('')
 $('progress').value=g.power
 $('#goal').textContent=planet().name+' '+g.stage+'   /   '+objective
 const preview=drag?.preview
 const remaining=drag?.path||cut
 const guide=mode==='cut'?(remaining.length?(drag?'Relâche pour forer':'Forage')+' · '+remaining.length+' blocs':t<until?notice:'Trace dans le cercle · Miner pour voler'):preview&&(buildIssue(...preview)||(plan==='drill'?(closest(...preview,3,true)?'Minerai accessible':'Aucun minerai à trois blocs'):'Relâche pour confirmer'))
 $('#tip').textContent=guide|| (t<until?notice:g.berthed?'Au sol · collecte automatique':auto?'Retour à la base':(g.inertial||g.gravity)&&mode==='mine'?hypot(g.vx,g.vy).toFixed(1)+' blocs/s · Miner pour freiner':mode==='build'?(plans[plan]?.[0]||'Démonter')+' · glisse pour viser':g.power<20?'Batterie faible · rejoins la base':beacon?ores[beacon.r]+' · '+Math.ceil(near(beacon.x,beacon.y))+' blocs':t<9?'Glisse pour voler · touche un bloc pour miner':beam?ores[rock(...beam)]+' · extraction':near(0,2)<3?'Base · recharge':'X '+round(g.x)+'   Y '+round(g.y)+'  /  Base à '+round(near(0,2))+' blocs')
}
let last=0
function frame(now){
 const elapsed=(now-last)/1000,dt=Math.min(.05,elapsed);last=now
 if(!dialog.open&&!document.hidden&&!stale){
  if(!drag)budget.sample(elapsed,resize)
  t+=dt;step(dt);draw(dt);if(floor(t*8)!==floor((t-dt)*8))hud()
 }
 requestAnimationFrame(frame)
}
select();hud();frame(0)
