'use strict'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
let lineBattle=window.location?.hash==='#escadre'
const drill=lineBattle?new URLSearchParams(window.location.search):{get:()=>null}
const armada=[6,12,18].includes(+drill.get('ships'))?+drill.get('ships'):6
const commander=[0,1,2].includes(+drill.get('admiral'))?+drill.get('admiral'):0
const livery=[0,1,2].includes(+drill.get('cloth'))?+drill.get('cloth'):0
const ocean=lineBattle||window.location?.hash==='#large'
let ashore=null
const {sin,cos,hypot,floor,max,min,round}=Math,W=ocean?3456:2160,H=ocean?1344:800,bed=new Float32Array(W*H),trig=Float32Array.from({length:4096},(_,i)=>sin(i/652))
const p={x:164,y:213,a:.64,v:0,load:0},home=[111,202],crates=[[210,176],[342,185],[237,283],[387,280],[461,129],[654,271],[778,154],[953,330],[184,527],[550,608],[834,660],[1027,609]].map(([x,y])=>({x,y}))
let coin=0,level=1,t=0,last=0,full=true,goal=null,frame,ox=0,oy=0,trail=[],message='',until=0
const trade=[396,338]
const rigs={
 sloop:{draft:.04,turn:6.4,speed:49,capacity:0,length:.76,width:.78},
 brig:{draft:.15,turn:4.4,speed:42,capacity:1,length:1,width:1},
 galleon:{draft:.32,turn:2.86,speed:36,capacity:3,length:1.2,width:1.17}
}
let rig='brig',wind=.38,force=1,trim=0,efficiency=1
const draft=()=>rigs[rig].draft+p.load*.013+(trip.log.plan===1?.034:0)
const capacity=()=>level+rigs[rig].capacity+(trip.log.plan===3?2:0)
let delivery=false
const keys=new Set(),coastStart=window.location?.hash==='#corail',excursion=window.location?.hash==='#passe',saveKey=ocean?'havres-ocean-5':coastStart?'havres-corail':excursion?'havres-passe':'havres-1'
let snapshot={}
try{
 const s=window.LabSession?LabSession.read(saveKey,q=>Number.isSafeInteger(q.coin)&&q.coin>=0&&Number.isInteger(q.level)&&q.level>=1&&q.level<=5&&Number.isFinite(q.p?.x)&&Number.isFinite(q.p?.y)):JSON.parse(localStorage.getItem(saveKey))
 if(s&&Number.isInteger(s.coin)&&s.coin>=0&&s.level>=1&&s.level<=5){snapshot=s;coin=s.coin;level=s.level;if(Object.hasOwn(rigs,s.rig))rig=s.rig}
}catch{}
function state(){return {coin,level,rig,p:{...(ashore||p)},crates,t,full,delivery,...trip.log}}
function save(){
 if(lineBattle)return
 const raw=JSON.stringify(state())
 if(window.LabSession)return LabSession.write(saveKey,raw)
 else try{localStorage.setItem(saveKey,raw);return true}catch{return false}
}
const isles=[[46,188,47,80],[310,57,79,41],[501,338,95,52],[72,380,86,52],[570,36,49,74]]
if(excursion&&!snapshot.p){
 rig='sloop';snapshot={seed:8267,full:false,t:3,level:1,p:{x:1412,y:407,a:-1.47,load:0,v:0}}
}
if(coastStart&&!snapshot.p)snapshot={seed:8267,full:false,t:3,level:1,p:{x:1830,y:208,a:1.55,load:0,v:0}}
if(ocean){
 for(const [x,y] of [[2465,254],[2750,266],[3135,562]])crates.push({x,y})
 if(!snapshot.p){
  coin=26
  snapshot={full:false,t:3,crew:3,captured:[0,1],p:{x:2400,y:232,a:1.55,load:0,v:0}}
 }
}
const pending=ocean&&!lineBattle&&Number.isInteger(snapshot.sortie)&&snapshot.sortie>=3&&snapshot.sortie<13&&
 snapshot.owners?.length===13&&snapshot.renown?.length===3&&snapshot.owners[snapshot.sortie]!==snapshot.banner?snapshot:null
let campaign=null
if(lineBattle){
 snapshot={seed:8267,full:true,t:3,raids:true,p:{x:2828,y:180,a:.01,v:0,load:0}}
 rig='galleon';level=1;coin=0
}
const trip=voyage(snapshot,isles)
let filming=false,grounded=false,shoalPin=false
const gate=x=>1420+4*sin((x-335)*.046)
isles.push([1240,159,35,32],[1240,499,31,34],[1340,335,72,68],[1500,335,72,77],[1514,120,59,48],[1348,622,79,59],
 [1289,100,30,45],[1580,519,68,31],[1545,714,83,48],[1355,180,29,25],[1609,244,34,64],
 [1317,477,30,24],[1477,525,28,21],[1277,744,38,33],[1499,208,16,17],[1560,212,27,19])

isles.push([1830,135,58,43],[2040,543,59,45],[1783,413,73,81],[2054,181,64,76],
 [1977,344,43,36],[1837,704,46,62],[2078,723,68,31],[1767,578,31,37],[1938,80,40,39])
addEventListener('pagehide',save)
document.addEventListener('visibilitychange',()=>{if(document.hidden)save()})
$('sail').textContent=full?'Réduire la voile':'Hisser la voile'
// Rasterise only the bounding rectangle of each island, keeping the
// original soundings intact in the north-west quadrant.
for(let y=0;y<H;y++)for(let x=0;x<W;x++){
 const bank=.035-hypot((x-315)/42,(y-245+.36*(x-315))/10)*.28
 bed[y*W+x]=max(bank,-1.42+.18*sin(y*.07+x*.03)+.14*cos(x*.08))
}
for(const [a,b,r,s] of isles){
 for(let y=max(0,floor(b-3*s));y<min(H,b+3*s);y++){
  for(let x=max(0,floor(a-3*r));x<min(W,a+3*r);x++){
   const k=y*W+x
   bed[k]=max(bed[k],1.05-hypot((x-a)/r,(y-b)/s))
  }
 }
}
for(let y=0;y<H;y++)for(let x=0;x<W;x++)
 bed[y*W+x]+=.046*sin(x*.21+cos(y*.15))+.035*sin(y*.42+x*.16)
// Carve the bend after adding beach noise. The sill floods for part of each tide.
for(let y=246;y<425;y++)for(let x=1380;x<1460;x++){
 const d=Math.abs(x-gate(y)),v=(y-335)/42
 const blend=min(1,max(0,(22-d)/10))*min(1,max(0,(2-Math.abs(v))*2))
 const sill=-.143-.32*v*v+max(0,d-6)*.033
 bed[y*W+x]+=(sill-bed[y*W+x])*blend
}
const idx=(x,y)=>min(H-1,max(0,floor(y)))*W+min(W-1,max(0,floor(x)))
const tide=()=>sin(t*.19)*.16
const depth=(x,y)=>tide()-bed[idx(x,y)]
// Shallow water delays each incoming crest. Navigation and spray share its height.
// Incoming long swell is set by the offshore fetch, not the instantaneous
// heading of the boat or gusts. The same constants are used by the GPU.
const fetchBearing=Math.atan2(.04,.085)
function wave(x,y){
 const shallow=LabSwell.shoal(depth(x,y)*.5)
 const ridge=max(0,cos(x*.085+y*.04+sin(y*.09)*.56-t*1.52-shallow*(1.46+.47*shallow)))**10
 return LabSwell.propagate(ridge,shallow,.17)
}
function clearance(x,y){
 const l=8*rigs[rig].length
 let h=min(depth(x,y),depth(x+l*cos(p.a),y+l*sin(p.a)),depth(x-l*cos(p.a),y-l*sin(p.a)))
 for(const side of [-1,1]){
  const w=side*4.8*rigs[rig].width
  h=min(h,depth(x-w*sin(p.a),y+w*cos(p.a)))
 }
 return h-draft()-fleet.battle.flood*.07
}
const cruising=fleetAtSea(snapshot)
restoreFront(trip.log,snapshot,trip.ports,t)
let fleet=cruising
trip.log.repairs=trip.ports.map((_,i)=>snapshot.repairs?.[i]||null)
if(lineBattle){
 fleet=squadron(null,armada,commander)
 $('quay').textContent='Pause'
 $('chart').hidden=true
}
$('shipsCount').onchange=()=>{
 const n=$('shipsCount').value
 $('lineStart').textContent='Bataille immédiate · '+n+' contre '+n
}
$('lineStart').onclick=()=>{
 save()
 const url=new URL(location.href)
 url.hash='escadre'
 url.searchParams.set('ships',$('shipsCount').value)
 url.searchParams.set('admiral',$('admiral').value)
 url.searchParams.set('cloth',$('canvasColor').selectedIndex)
 location.assign(url)
}
$('afterLine').oncancel=e=>e.preventDefault()
const settings={hour:'auto',quality:'auto'}
for(const id in settings){
 const input=$(id)
 try{
  const v=localStorage.getItem('havres-'+id)
  if(Array.from(input.options).some(o=>o.value===v))settings[id]=v
 }catch{}
 input.value=settings[id]
 input.onchange=()=>{
  settings[id]=input.value
  try{localStorage.setItem('havres-'+id,input.value)}catch{}
  if(id==='quality')resize()
 }
}
const skyHour=()=>settings.hour==='brume'?23:settings.hour==='auto'?(10+t/20)%24:Number(settings.hour)
// Old display links keep their destination and campaign.
const params=new URLSearchParams(location.search)
if(params.has('brume'))settings.hour=$('hour').value='brume'
if(params.has('pixel')){
 params.delete('pixel')
 history.replaceState(history.state,'',location.pathname+(params.size?'?'+params:'')+location.hash)
}
for(const id of ['stick','aimHelp','autoGuns','hands']){
 const el=$(id)
 try{el.checked=localStorage.getItem('havres-'+id)==='1'}catch{}
 el.onchange=()=>{try{localStorage.setItem('havres-'+id,el.checked?'1':'0')}catch{}}
}
const voxel=window.THREE&&canvas.getContext('webgl2',{alpha:false,antialias:false})?createArchipelago(canvas):null
const ctx=voxel?null:canvas.getContext('2d')
const shelfLoss=voxel?null:Float32Array.from({length:257},(_,i)=>LabSwell.propagate(1,i/256,.17))
function seaSurface(x,y){
 const d=min(1,max(0,depth(x,y)/.48))
 const gain=(ocean?1.38:1)+1.26*trip.storm()
 const chop=LabSwell.level(x*.11,y*.11,t,3.8+.7*gain,0,fetchBearing)
 return tide()*6.5+surge(x,y)+d*d*(3-2*d)*(gain*2.65*wave(x,y)+chop)
}
let pixelZoom=1
if(!voxel){
 $('view').hidden=false
 for(const [id,k] of [['plus',1.22],['minus',1/1.22]])$(id).onclick=()=>{pixelZoom=min(1.7,max(.78,pixelZoom*k));resize()}
}
function resize(){
 if(voxel)return voxel.resize()
 const k=max(1,min(innerWidth/(lineBattle?330:215),innerHeight/206),Math.sqrt(innerWidth*innerHeight/230000))*pixelZoom
 canvas.width=round(innerWidth/k);canvas.height=round(innerHeight/k)
 frame=ctx.createImageData(canvas.width,canvas.height)
}
onresize=resize;resize()
function film(on){
 filming=on
 document.body.classList.toggle('film',on)
 $('film').setAttribute('aria-pressed',String(on))
 $('film').title=on?'Afficher les commandes':'Vue cinéma'
}
if(excursion||coastStart){$('excursion').href='index.html';$('excursion').textContent='Retour à ma partie'}
if(coastStart)$('corail').hidden=true
$('film').onclick=()=>film(!filming)
$('passage').onclick=()=>{shoalPin=!shoalPin;trip.log.pin=-1;$('atlas').close();report(shoalPin?'Cap sur la passe des Brumes':'Compas automatique')}
$('free').onclick=()=>{
 if(!grounded)return
 let best=null
 for(let r=3;r<130&&!best;r+=3)for(let k=0;k<32;k++){
  const x=p.x+r*cos(k*.19635),y=p.y+r*sin(k*.19635)
  if(x>14&&x<W-14&&y>14&&y<H-14&&clearance(x,y)>.09){best=[x,y];break}
 }
 if(best){[p.x,p.y]=best;p.v=0;goal=null;trail=[];report('Remorquage en eau libre')}
}
// A tap sets a waypoint. A held pointer steers relative to the moving boat.
let helm=null
function pointAt(e){
 return voxel?voxel.point(e):[ox+e.clientX*canvas.width/innerWidth,oy+e.clientY*canvas.height/innerHeight]
}
canvas.onpointerdown=e=>{
 if(helm||!e.isPrimary||e.button!==0)return
 const q=pointAt(e)
 if(!ashore&&fleet.place(q))return
 if(lineBattle&&$('aimHelp').checked&&fleet.mark(q))return
 canvas.setPointerCapture(e.pointerId)
 helm={id:e.pointerId,startX:e.clientX,startY:e.clientY,x:e.clientX,y:e.clientY,start:e.timeStamp,drag:false}
 goal=q
}
canvas.onpointermove=e=>{
 if(e.pointerId!==helm?.id)return
 if(hypot(e.clientX-helm.startX,e.clientY-helm.startY)>7)helm.drag=true
 helm.x=e.clientX;helm.y=e.clientY
 goal=pointAt(e)
}
function releaseHelm(e){
 if(!helm||e&&e.pointerId!==helm.id)return
 if(!e||e.type!=='pointerup'||!ashore&&(helm.drag||e.timeStamp-helm.start>260))goal=null
 $('joystick').hidden=true
 helm=null
}
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=releaseHelm
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseHelm()})
onkeydown=e=>{if(e.key==="Escape"&&filming)film(false);keys.add(e.key);if(e.key.startsWith('Arrow')){releaseHelm();goal=null}}
onkeyup=e=>keys.delete(e.key);onblur=()=>{releaseHelm();keys.clear()}
$('sail').onclick=()=>{full=!full;$('sail').textContent=full?'Réduire la voile':'Hisser la voile'}
function report(text){message=text;until=t+3}
$('breeze').onclick=()=>$('quay').click()
$('boat').value=rig
$('boat').onchange=e=>{
 if(fleet.battle.target||p.load>level+rigs[e.target.value].capacity+(trip.log.plan===3?2:0)){e.target.value=rig;$('balance').textContent='Livre les caisses avant de choisir une cale plus petite.';return}
 rig=e.target.value;save();balance()
}
$('autoTrim').onchange=()=>{$('trimBar').hidden=$('autoTrim').checked}
const blueprints=['Gréement d’origine','+2 points de coque · tirant +3,4 cm','Vitesse +15 % · coque −1','+2 caisses · vitesse −9 %']
const batteries=[...$('portsGun').querySelectorAll('input')]
const gunMask=()=>batteries.reduce((mask,b,i)=>mask|(Number(b.checked)<<i),0)
batteries.forEach(b=>b.onchange=quote)
function quote(){
 $('portsGun').hidden=!!$('mount').selectedIndex
 const id=$('plan').selectedIndex,deck=$('deck').selectedIndex,cost=(trip.log.plans&1<<id?0:6)+(trip.log.decks&1<<deck?0:5)
 const fit=outfit($('armor').selectedIndex,$('canvasRig').selectedIndex)
 if(!$('mount').selectedIndex)fit.speed*=1+.018*(6-gunCount(gunMask()))
 $('fit').textContent=['Bordées renforcées','Double tir vers la proue','Double tir vers la poupe'][$('mount').selectedIndex]+' · vitesse '+round(fit.speed*100)+' % · gîte '+round(fit.heel*100)+' % · inertie '+round(fit.mass*100)+' %'
 $('effect').textContent=blueprints[id]+[' · Proue légère',' · Choc +1, vitesse −6 %',' · Treuil +50 %, vitesse −3 %'][$('bowKit').selectedIndex]+['',' · Recharge −21 %, vitesse −6 %',' · Deux fusiliers à l’abordage'][deck]
 $('assemble').textContent=fleet.battle.target?'Combat en cours':p.load>level+rigs[rig].capacity+(id===3?2:0)?'Livre le surplus':cost?'Construire · '+cost+' écus':'Installer'
 $('assemble').disabled=!!fleet.battle.target||coin<cost||p.load>level+rigs[rig].capacity+(id===3?2:0)
 return cost
}
$('armor').onchange=$('canvasRig').onchange=$('mount').onchange=$('deck').onchange=$('bowKit').onchange=$('plan').onchange=quote
$('assemble').onclick=()=>{
 const cost=quote()
 if($('assemble').disabled)return
 coin-=cost
 trip.log.guns=gunMask()
 for(const key of ['fabric','timber','plan','bowKit','deck','mount','armor','canvasRig'])trip.log[key]=$(key).selectedIndex
 trip.log.plans|=1<<trip.log.plan;trip.log.decks|=1<<trip.log.deck
 save();balance();quote();$('port').close();report('Navire équipé · '+blueprints[trip.log.plan])
}
function balance(){
 $('balance').textContent='Quai niveau '+level+' · '+coin+' écus · Tirant '+round(draft()*100)+' cm · Capacité '+capacity()+' caisses'
}
$('battles').onclick=()=>{
 $('port').classList.add('quick')
 openPort()
 $('port').scrollTop=0
 $('lineStart').focus({preventScroll:true})
}
$('quay').onclick=()=>{$('port').classList.remove('quick');openPort()}
function openPort(){
 cruising.company.panel()
 cruising.firm?.panel()
 releaseHelm();keys.clear()
 if(lineBattle){$('linePrefs').append($('sailingPrefs'));$('resultLine').textContent='Bataille suspendue';$('afterLine').showModal();return}
 for(const key of ['fabric','timber','plan','bowKit','deck','mount','armor','canvasRig'])$(key).selectedIndex=trip.log[key]
 batteries.forEach((b,i)=>b.checked=!!(trip.log.guns&1<<i))
 $('boat').disabled=!!fleet.battle.target
 $('port').querySelector('h2').after($('sailingPrefs'))
 frontPanel()
 quote()
 fleet.admiralty();campaignPanel()
 if(ocean)market()
 balance()
 $('build').textContent=level===5?'Port achevé':'Agrandir · '+level*4+' écus'
 $('build').disabled=level===5||coin<level*4
 $('trade').disabled=level<2||!!trip.log.cargo
 $('trade').textContent=delivery?'Revenir au quai des Alizés':level<2?'Commerce au niveau 2':'Livrer à la Crique · 5 écus par caisse'
 $('port').showModal()
}
$('trade').onclick=()=>{delivery=!delivery;$('port').close();report(delivery?'Cap sur la Crique au sud-est':'Retour aux Alizés')}
$('back').onclick=()=>$('port').close()
$('build').onclick=()=>{if(level<5&&coin>=level*4){coin-=level*4;level++;save();$('port').close()}}
function simulate(dt){
 t+=dt
 const x=+keys.has('ArrowRight')-keys.has('ArrowLeft'),y=+keys.has('ArrowDown')-keys.has('ArrowUp')
 if(helm&&!ashore){
  if($('stick').checked&&helm.drag){
   const dx=helm.x-helm.startX,dy=helm.y-helm.startY
   const pad=$('joystick'),scale=min(1,38/max(1,hypot(dx,dy)))
   pad.hidden=false;pad.style.left=helm.startX+'px';pad.style.top=helm.startY+'px'
   pad.firstElementChild.style.transform='translate('+dx*scale+'px,'+dy*scale+'px)'
   goal=hypot(dx,dy)>8?[p.x+dx,p.y+dy]:null
  }else goal=pointAt({clientX:helm.x,clientY:helm.y})
 }
 // Retire the waypoint before inertia and currents carry the ship past it.
 if(goal&&!ashore&&hypot(goal[0]-p.x,goal[1]-p.y)<=5)goal=null
 const steering=x||y?[x,y]:goal&&[goal[0]-p.x,goal[1]-p.y]
 if(ashore)return walk(dt,steering)
 if(steering){
  const turn=Math.atan2(steering[1],steering[0])-p.a
  p.a+=Math.atan2(sin(turn),cos(turn))*min(1,dt*rigs[rig].turn*(lineBattle?.5+.5*rigFactor(p):1)/(1+(p.scars?.stern||0)*.35)/(1+p.load*.1+fleet.battle.flood*.48)*(trip.log.crew&1?1.32:1))
 }
 const crest=wave(p.x,p.y),d=depth(p.x,p.y)
 const storm=trip.storm()
 const [surgeX,surgeY]=hazards(dt,storm)
 frontTick(dt)
 if($('hands').checked&&trip.log.crew&&fleet.battle.target){
  const b=fleet.battle
  if(lineBattle?b.wear>=.24||p.rigHits:b.flood>.23||b.flames>.15)$('pump').onclick()
 }
 const stroke=t%7.68
 $('lightning').style.opacity=storm>.62?.65*storm*max(0,1-stroke*2.7):0
 $('lightning').style.transform=floor(t/7.68)%2?'scaleX(-1)':'none'
 $('squall').style.opacity=storm
 if(storm)$('squall').style.backgroundPosition='0 0,'+round(t*185)+'px 0'
 wind=storm*.64*sin(t*1.3)+.38+sin(t*.084)*1.58+.35*sin(t*.23)
 force=storm*(.35+.23*sin(t*3))+.91+.16*sin(.36*t)+.06*cos(.94*t)
 // Resolve the apparent wind in the vessel frame before trimming the yards.
 const relative=wind-p.a
 const apparent=Math.atan2(force*sin(relative),force*cos(relative)-p.v/92)
 const ideal=.98*sin(apparent)
 trim+=(( $('autoTrim').checked?ideal:Number($('trim').value)*Math.PI/180)-trim)*min(1,dt*4)
 efficiency=(.24+.76*(.5+.5*cos(apparent))**.46)*(.24+.76*max(0,cos(trim-ideal))**2)*force
 // Automatic tacking keeps a reduced sail manoeuvrable against headwinds.
 if($('autoTrim').checked)efficiency=max(efficiency,.72*min(1,force+.23))
 efficiency*=(trip.log.plan===2?1.15:trip.log.plan===3?.91:1)*(1-.24*fleet.battle.wear)*(1-.42*fleet.battle.flood)
 efficiency*=trip.log.bowKit===1?.94:trip.log.bowKit===2?.97:1
 efficiency*=(trip.log.deck===1?.94:1)*(1-.09*(p.scars?.bow||0))*(lineBattle?rigFactor(p)*(p.disabled>t?.58:1):1)
 const fit=outfit(trip.log.armor,trip.log.canvasRig)
 efficiency*=fit.speed*(trip.log.mount?1:1+.018*(6-gunCount(trip.log.guns)))
 if(full)efficiency*=1-.39*storm*storm
 $('breeze').firstElementChild.style.transform='rotate('+wind+'rad)'
 $('breeze').lastElementChild.textContent=round(force*17)+' nd · '+round(efficiency*100)+' %'
 const cruiseSpeed=rigs[rig].speed*efficiency*(full?1:.48)
 // Ease off on the final approach to a tap, especially with a fast following wind.
 const drive=!steering?0:helm||x||y?cruiseSpeed:min(cruiseSpeed,1.3*hypot(...steering))
 const mass=fit.mass+p.load*.07+(trip.log.bowKit===1?.22:trip.log.bowKit===2?.1:0)+(rig==='galleon'?.28:0)
 p.v+=(drive*(1-.38*crest)-p.v)*dt*(drive?2.85:1.55)/mass
 const pressure=force*sin(apparent)*(full?1:.36)
 // A beam sea heels the hull even with furled sails.
 const rx=sin(p.a)*6,ry=cos(p.a)*6
 const portWave=wave(p.x+rx,p.y-ry),starWave=wave(p.x-rx,p.y+ry)
 const lift=Math.sign(portWave-starWave)*LabSwell.shear(portWave,starWave)*(.08+.17*storm)
 const equilibrium=lift/mass+.14*fit.heel*pressure*Math.abs(pressure)/mass+fleet.battle.flood*.38
 p.rollRate=((p.rollRate||0)+(equilibrium-(p.heel||0))*dt*12/mass)*Math.exp(-dt*4)
 p.heel=(p.heel||0)+p.rollRate*dt
 const [currentX,currentY]=LabSwell.coastal(1.6*cos(p.y*.026+t*.08),1.3*sin(p.x*.031-t*.06),
  depth(p.x+3,p.y)-depth(p.x-3,p.y),depth(p.x,p.y+3)-depth(p.x,p.y-3),d)
 const slip=.11*force*p.v*sin(apparent)*(full?1:.52)
 for(const ship of fleet.ships)observe(ship,dt)
 const warning=fleet.step(dt)
 if(!$('afterLine').open)autoGuns()
 for(let i=lineBattle?-1:trip.log.wrecks.length-1;i>=0;i--){
  const o=trip.log.wrecks[i],age=t-o.born
  if(age>90){trip.log.wrecks.splice(i,1);continue}
  const x=o.x+currentX*dt,y=o.y+currentY*dt
  if(x>5&&x<W-5&&y>5&&y<H-5&&depth(x,y)>.09){o.x=x;o.y=y}
  if(age>3&&hypot(p.x-o.x,p.y-o.y)<19){
   trip.log.wrecks.splice(i,1);coin+=3;report('Bois de l’épave · +3 écus');save()
  }
 }
 if(filming&&fleet.battle.target)film(false)
 grounded=clearance(p.x,p.y)<=0
 $('free').hidden=!grounded
 if(grounded&&filming)film(false)
 if(shoalPin&&hypot(p.x-1420,p.y-335)<18)shoalPin=false
 function drift(o,dx,dy){
  const a=min(W-14,max(14,o.x+dx)),b=min(H-14,max(14,o.y+dy))
  const next=o===p?clearance(a,b):depth(a,b)-.08
  if(next>0||next>(o===p?clearance(o.x,o.y):depth(o.x,o.y)-.08)){o.x=a;o.y=b}
  else if(o===p&&drive){report('Haut-fond · Change de cap');p.v*=.62}
 }
 fleet.battle.haul(dt,drift)
 const leeway=storm*(trip.log.crew&2?3:9)*(full?1:.4)
 drift(p,dt*(p.v*cos(p.a)+currentX+surgeX-slip*sin(p.a)+crest*6+leeway*cos(wind)),dt*(p.v*sin(p.a)+currentY+surgeY+slip*cos(p.a)+crest*2+leeway*sin(wind)))
 if(!lineBattle){
  if(ocean)nearbyAssault()
  trip.step(dt)
  for(const o of crates){
   const k=wave(o.x,o.y)
   drift(o,(currentX+k*9-1.6)*dt,(currentY+sin(t*.84+o.x)*2+k)*dt)
   if(!trip.log.cargo&&hypot(p.x-o.x,p.y-o.y)<15&&p.load<capacity()){
    p.load++;report('Caisse récupérée · Retour au quai')
    if(ocean&&crates.indexOf(o)>=12){o.x=2500+Math.random()*580;o.y=255;continue}
    const sector=crates.indexOf(o)<5?0:crates.indexOf(o)%3+1
    for(let j=0;j<20;j++){
     const u=sector?80+440*Math.random()+600*(sector%2):200+Math.random()*230
     const v=sector?80+240*Math.random()+400*floor(sector/2):148+Math.random()*62
     if(depth(u,v)>.4&&hypot(u-p.x,v-p.y)>42){o.x=u;o.y=v;break}
    }
   }
  }
  if(!trip.log.cargo&&delivery&&p.load&&hypot(p.x-trade[0],p.y-trade[1])<22){
   coin+=p.load*5;report('La Crique · +'+(p.load*5)+' écus');p.load=0;delivery=false;save()
  }
  if(!trip.log.cargo&&!delivery&&p.load&&(hypot(p.x-home[0],p.y-home[1])<21||trip.log.docks.some(o=>o.loss!==3&&!o.kind&&hypot(p.x-o.x,p.y-o.y)<18))){
   coin+=p.load*2;report('Livraison · +'+(p.load*2)+' écus');p.load=0;save()
  }
 }
 if(p.v>4&&(!trail.length||t-trail.at(-1).t>.06))for(const s of [-1,1])trail.push({x:p.x-12*rigs[rig].length*cos(p.a),y:p.y-12*rigs[rig].length*sin(p.a),a:p.a+s*1.85,t,v:p.v})
 trail=trail.filter(q=>t-q.t<6)
 $('stock').textContent=lineBattle?(campaign?trip.names[campaign.sortie]:'Escadres'):p.load+'/'+capacity()+[' caisses',' sel',' salaisons'][trip.log.cargo]+' · '+coin+' écus'
 const inGate=Math.abs(p.x-1420)<68&&Math.abs(p.y-335)<115
 $('guide').textContent=grounded?'Échoué · Attends le flot ou dégage la coque':t<until?message:warning?warning:!lineBattle&&embargo(trip.log.front.port)?'Blocus · '+trip.names[trip.log.front.port]+' '+round(trip.log.front.pressure)+' %':inGate?'Passe · '+(draft()>.303?'Contourne les îles':draft()>tide()+.143?'Attends la marée':'Chenal ouvert')+' · '+round(100*clearance(p.x,p.y))+' cm sous la quille':storm>.26?'Grain · Réduis la voile':trip.log.cargo===1?'Sel → Alizés':trip.log.cargo===2?'Salaisons → Crique':trip.log.pin>=0?'Cap sur '+trip.names[trip.log.pin]:!goal&&!x&&!y?'Touche pour viser · Maintiens pour barrer':(d<.22?'Petits fonds':cos(t*.19)>0?'Marée montante':'Marée descendante')+' · '+(p.load?delivery?'Rejoins la Crique':'Rejoins le quai':'Cherche une caisse dorée')
}
function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))}
function paint(){
 const opponent=fleet.battle.target
 const target=p.load?(delivery?trade:home):crates.reduce((a,b)=>hypot(a.x-p.x,a.y-p.y)<hypot(b.x-p.x,b.y-p.y)?a:b)
 const mail=fleet.mail?.mark
 const pin=opponent?[opponent.x,opponent.y]:mail?[mail.x,mail.y]:trip.ports[trip.log.pin]||(shoalPin?[1420,335]:null)
 const dir=pin?Math.atan2(pin[1]-p.y,pin[0]-p.x):Math.atan2((p.load?target[1]:target.y)-p.y,(p.load?target[0]:target.x)-p.x)
 if(voxel)return voxel.draw(dir)
 const w=canvas.width,h=canvas.height
 ox=round(p.x-w/2);oy=round(p.y-h/2)
 const a=frame.data,sea=tide()
 for(let j=0,i=0;j<h;j++)for(let k=0;k<w;k++,i+=4){
  const x=k+ox,y=j+oy,z=bed[idx(x,y)],d=sea-z
  const noise=trig[(x*9960+y*11475)&4095]*7
  if(d<0){
   const green=d<-.22
   const relief=trig[(x*132+y*74)&4095]*12+trig[(y*48-x*62)&4095]*13+noise
   a[i]=green?57+relief:244+noise;a[i+1]=green?130+relief:204+noise;a[i+2]=green?63+noise:118+noise
  }else{
   const b=min(1,d*.82),phase=x*.085+y*.04+trig[(y*59)&4095]*.56-t*1.52-max(0,1-d)*1.46
   const c=max(0,trig[((phase+1.57)*652)&4095]),c2=c*c,c4=c2*c2,q=c4*c4*c2*shelfLoss[round(256*max(0,1-d))]
   const spark=trig[((y*.56+x*.17+t*2+trig[(x*463)&4095])*652)&4095]
   const glow=(d<.055||q>.94&&spark>.68?92:0)+q*27+spark*4+noise*.36
   const lace=trig[(x*122+y*71+t*365)&4095]+trig[(x*141-y*43-t*242)&4095]+spark*.15
   const glimmer=Math.abs(lace)<.074?18*(1-b*.73):0
   const reef=d>.1&&d<.72?max(0,trig[(x*71+y*92)&4095]+trig[(x*89-y*65)&4095]+noise*.04-1)*32:0
   a[i]=6+glow+112*(1-b)**3+glimmer;a[i+1]=96+134*(1-b)+glow+glimmer-reef;a[i+2]=163+48*(1-b)+glow+glimmer-reef*2
  }
  a[i+3]=255
 }
 ctx.putImageData(frame,0,0)
 ctx.save();ctx.translate(-ox,-oy)
 seaPixels(w,h)
 for(const [u,v,r] of isles)for(let i=0;i<min(19,r*.55);i++){
  const x=u+cos(i*4.7)*i*1.4,y=v+sin(i*4.7)*i
  rect('#155745',x-4,y,8,3);rect('#603528',x,y-6,2,8)
  for(let k=0;k<6;k++)for(let j=0;j<7;j++){
   const a=k*1.04+i
   rect(j<3?'#a0bd43':j<5?'#4c9933':'#176344',x+j*cos(a),y-6+j*sin(a)*.67+(j-3)**2*.27,3,2)
  }
 }
 for(const o of [...fleet.ships,...fleet.escorts,fleet.guard])if(!o.hidden&&(!o.base||lineBattle||trip.log.raids&&!(o.away>t))){
  if(Math.abs(o.x-p.x)<w/2+55&&Math.abs(o.y-p.y)<h/2+55)pixelVessel(o)
 }
 for(const o of trip.log.docks)rect(['#9b5424','#d9974a','#fff2c6','#972d37'][o.kind],o.x-5,o.y-6,10,12)
 for(const [i,[x,y]] of trip.ports.slice(3).entries()){
  if(Math.abs(x-p.x)>w+60||Math.abs(y-p.y)>h+60)continue
  rect('#3d3141',x-6,y-39,13,41)
  for(let k=0;k<19;k++){
   rect(k%2?'#bd7341':'#d29256',x-5,y-2*k,11,2)
   if(k%4===0)for(const side of [-1,1]){
    rect('#4e3130',x+side*6-1,y-2*k-1,3,4)
    rect('#ffce72',x+side*6-1,y-2*k-1,3,1)
   }
  }
  const port=i+3,active=campaign?.sortie===port
  const sites=active?fleet.sites:[...garrison(port,trip.ports),...waterfront(port,trip.ports)]
  sites.map((g,j)=>[g,j]).sort(([a],[b])=>a.y-b.y).forEach(([g,j])=>{
   const hp=active?max(0,g.hp/g.maxHp):restoration(trip.log.repairs[port],j,t)
   pixelHarbour(g,hp,trip.log.owners[port])
   if(g.smoke>t)for(let k=0;k<6;k++){
    const u=(t+k*.31)%1
    rect(g.burning>t&&k<3?'#ff8b24':'#625356',g.x+u*7,g.y-u*18,5,6)
   }
   if(g===opponent){ctx.beginPath();ctx.arc(g.x,g.y,12,0,Math.PI*2);ctx.strokeStyle='#ffae52';ctx.stroke()}
  })
 }
 if(fleet.party)for(let i=0;i<6;i++){
  const [x,y]=troopPosition(fleet.party,i)
  rect('#29dfce',x-1,y-1,3,3)
 }
 for(const o of trip.log.wrecks)rect('#714929',o.x-9,o.y-3,18,6)
 const end=fleet.battle.link
 if(end){
  ctx.strokeStyle=fleet.battle.tension>.7?'#ff7850':'#fff4be'
  ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(end.x,end.y);ctx.stroke()
 }
 for(const q of fleet.battle.fx){
  const age=t-q.start
  if(age<0)continue
  if(age<q.duration){
   rect('#08273c99',q.x,q.y,3,2);rect('#ffac28',q.x-1,q.y-q.h,4,4);rect('#fff4be',q.x,q.y-q.h,2,2)
  }else for(let i=0;i<19;i++){
   const h=(age-q.duration)*43,angle=i*4.4
   rect(i%3?'#ffd55b':'#fffdf3',q.x+cos(angle)*h,q.y+sin(angle)*h-h,2,2)
  }
 }
 const [sx,sy]=trip.ports[1]
 rect('#a96138',sx-5,sy-31,10,32)
 for(const [i,[x,y]] of trip.ports.entries())if(trip.log.built&1<<i){
  rect('#ffe592',x-8,y-18,16,10);rect('#bc5637',x-10,y-21,20,5)
 }
 for(let j=0;j<150;j++){
  const x=88+cos(j*54)*25,y=186+sin(j*3.1)*90
  if(depth(x,y)>.04&&depth(x,y)<.7)rect('#316e6544',x,y,j%4+1,2)
 }
 for(let i=0;i<20;i++)rect(i%2?'#864636':'#a96138',395+i*3,331,3,13)
 for(let i=0;i<3;i++){rect('#f9c177',442+i*18,316,16,19);rect('#882e31',440+i*18,311,19,8)}
 for(let i=0;i<17;i++)rect(i%2?'#aa6441':'#c48153',63+i*3,194,3,15)
 for(let i=0;i<5;i++)for(const y of [194,207]){
  rect('#613326',70+i*10,y,3,5);rect('#f2b569',70+i*10,y,3,2)
 }
 for(let i=0;i<level;i++){
  const x=58-i%2*22,y=175+floor(i/2)*26
  rect('#ffe1a3',x,y,19,15);rect('#603542',x+6,y+6,6,9)
  for(let j=0;j<7;j++)rect(j<2?'#833335':'#ce5336',x+j-2,y-j,23-j*2,2)
 }
 for(const o of crates){
  const y=o.y-wave(o.x,o.y)*4
  rect('#0b7278',o.x-5,y,13,7);rect('#83451e',o.x-5,y-6,10,10)
  rect('#ffba37',o.x-4,y-5,8,7);rect('#fff4ab',o.x-4,y-6,8,3);rect('#994523',o.x-1,y-6,2,9)
 }
 for(const q of trail){
  const f=t-q.t;ctx.globalAlpha=(1-f/6)*.72
  rect(['#daffff','#ffcd68','#73fff3','#f69dde'][trip.log.fabric],q.x+cos(q.a)*f*9,q.y+sin(q.a)*f*9,2,2)
 }
 ctx.globalAlpha=1
 if(ashore){
  pixelVessel({...ashore,kind:['sloop','brig','galleon'].indexOf(rig),ally:true})
  rect('#c83320',p.x-2,p.y-2,5,5);rect('#fff4ab',p.x-2,p.y-5,5,3)
  ctx.restore();return
 }
 if(goal){ctx.strokeStyle='#ffffffaa';ctx.beginPath();ctx.arc(...goal,5,0,6.29);ctx.stroke()}
 pixelVessel(p)
 ctx.restore()
 ctx.save();ctx.translate(w/2+cos(dir)*34,h/2+sin(dir)*34);ctx.rotate(dir)
 for(let i=0;i<6;i++)rect('#ffe589',i,i-5,1,11-i*2)
 ctx.restore()
 const elev=sin((skyHour()-6)*Math.PI/12)
 ctx.fillStyle='rgba(7,15,51,'+(.63*min(1,max(0,.35-elev)))+')'
 ctx.fillRect(0,0,w,h)
}

const mobileSea=matchMedia('(pointer:coarse)').matches
function restingAtSea(){
 return mobileSea&&settings.quality==='auto'&&!helm&&!goal&&!keys.size&&!filming&&!fleet.battle.target&&p.v<.5
}
function loop(now){
 requestAnimationFrame(loop)
 if(deckScene&&voxel&&!document.hidden&&now-last>45){voxel.board(deckScene);last=now}
 if($('deckFight').open)return
 if($('afterLine').open||$('port').open||$('atlas').open||document.hidden){last=now;return}
 if(now-last<(settings.quality==='eco'||restingAtSea()?31:15))return
 const dt=min(.08,(now-last)/1000);last=now
 simulate(dt);if(!deckScene)paint()
}
requestAnimationFrame(loop)

$('keepPhoto').onclick=e=>{paint();labAlbum(e.currentTarget,canvas,'Havres')}

$('large').textContent=ocean?'Retour à ma partie classique':'Grand Large · partie séparée'
$('large').onclick=()=>{save();location.hash=ocean?'':'large';location.reload()}
// A shore visit is temporary. Save the moored ship so reloading is always safe.
if(ocean){
 $('port').querySelector('h2').textContent='Grand Large'
 $('ashore').hidden=lineBattle
 $('ashore').onclick=()=>{
  if(fleet.battle.target||!$('cancelBuild').hidden)return report('Termine la manœuvre avant de débarquer')
  if(ashore){
   Object.assign(p,ashore);ashore=null
  }else{
   for(let r=1;r<70&&!ashore;r+=2)for(let k=0;k<48;k++){
    const x=p.x+r*cos(k*Math.PI/24),y=p.y+r*sin(k*Math.PI/24)
    if(x<2||y<2||x>=W-2||y>=H-2||bed[idx(x,y)]<.24)continue
    ashore={...p,v:0}
    Object.assign(p,{x,y,v:0});break
   }
   if(!ashore)return report('Approche à moins de 70 m du rivage')
  }
  releaseHelm();goal=null;trail=[]
  $('ashore').textContent=ashore?'Remonter à bord':'Débarquer'
  $('approach').hidden=true
  $('sail').hidden=!!ashore;$('free').hidden=!!ashore||!grounded
  $('quay').disabled=$('breeze').disabled=$('chart').disabled=!!ashore
  save()
 }
}
function walk(dt,steering){
 const d=steering&&hypot(...steering)
 if(d&&(keys.size||d>1)){
  p.a=Math.atan2(steering[1],steering[0])
  const x=p.x+dt*13*cos(p.a),y=p.y+dt*13*sin(p.a)
  if(x>=2&&y>=2&&x<W-2&&y<H-2&&bed[idx(x,y)]>.18){p.x=x;p.y=y}
 }
 const log=trip.log
 if(bed[idx(p.x,p.y)]>.56){
  const i=isles.findIndex(([a,b,r,s])=>hypot((p.x-a)/r,(p.y-b)/s)<.6)
  if(i>=0&&!log.visits.includes(i)){
   log.visits.push(i);coin+=3;report('Île cartographiée · +3 écus');save()
  }
 }
 $('guide').textContent=t<until?message:'Touche la terre pour marcher · '+log.visits.length+' îles explorées'
}
function market(){
 const log=trip.log,i=trip.ports.findIndex(([x,y])=>hypot(x-p.x,y-p.y)<35)
 const selling=log.lot>=0,button=$('barter')
 $('market5').hidden=false
 $('marketInfo').textContent=(selling?'En cale · étoffes de '+trip.names[log.lot]+' · ':'')+(i<0?'Approche à 35 m d’un port':trip.names[i]+' · '+log.goods[i]+'/16 lots')
 button.hidden=i<0
 if(i<0){
  const pier=fleet.freePorts().find(q=>hypot(p.x-q.x,p.y-q.y)<35)
  if(!pier)return
  $('marketInfo').textContent='Port franc · '+(selling?'Étoffes de '+trip.names[log.lot]:'Apporte des étoffes depuis un autre port')
  button.hidden=!selling
  if(!selling)return
  const [x,y]=trip.ports[log.lot]
  const reward=10+min(8,floor(hypot(pier.x-x,pier.y-y)/150))
  button.textContent='Livrer · '+reward+' écus'
  button.disabled=!!fleet.battle.target
  button.onclick=()=>{coin+=reward;log.lot=-1;save();balance();market()}
  return
 }
 if(embargo(i)){button.hidden=true;$('marketInfo').textContent+=' · Blocus en cours';return}
 const owner=log.owners[i],price=4+floor((16-log.goods[i])/3)+(selling?min(7,round(hypot(p.x-trip.ports[log.lot][0],p.y-trip.ports[log.lot][1])/180))+floor(log.fame[owner]/8):Number(owner!==log.banner&&!protectedFlag(owner)))
 button.textContent=(selling?'Vendre':'Acheter')+' · '+price+' écus'
 button.disabled=!!fleet.battle.target||(selling?log.lot===i||log.goods[i]===16:coin<price||!log.goods[i])
 button.onclick=()=>{
  log.goods[i]+=selling?1:-1;coin+=selling?price:-price
  log.lot=selling?-1:i
  if(selling)log.fame[owner]=min(30,log.fame[owner]+1)
  save();balance();market()
 }
}

// Keep the world, renderer and ordinary encounter handlers alive during a sortie.
function nearbyAssault(){
 const button=$('approach'),log=trip.log
 const port=ashore||fleet.battle.target||grounded||!$('cancelBuild').hidden?-1:
  trip.ports.findIndex(([x,y],i)=>i>=3&&log.owners[i]!==log.banner&&!protectedFlag(log.owners[i])&&hypot(p.x-x,p.y-y)<=190&&depth(p.x,p.y)>.36)
 button.hidden=port<0
 if(port<0||button.dataset.port===String(port))return
 button.dataset.port=port
 button.textContent='Assaut · '+trip.names[port]
 button.onclick=()=>{
  $('quay').click()
  $('objective').value=port
  $('objective').onchange()
  $('campaignFleet').scrollIntoView({block:'center'})
 }
}
let controlsBefore
function enterSiege(s){
 campaign={...s,captured:trip.log.captured.slice(),front:{...trip.log.front}}
 lineBattle=true
 controlsBefore=['pump','salvo','evade','harpoon','board','tow','quay','chart','ashore','sail','lineOrder','ordnance','battle'].map(id=>{
  const el=$(id),{hidden,onclick,disabled,textContent}=el
  return ()=>{
   Object.assign(el,{hidden,onclick,disabled})
   if(el.tagName==='BUTTON')el.textContent=textContent
  }
 })
 $('port').close()
 $('approach').hidden=true
 $('cancelBuild').click()
 cruising.battle.end()
 goal=helm=null;trail=[];full=false;p.v=0;p.scars={}
 $('sail').textContent='Hisser la voile'
 fleet=squadron(campaign)
 $('resumeLine').hidden=false
 $('replayLine').hidden=$('ashore').hidden=$('chart').hidden=true
 $('returnLine').textContent='Battre en retraite'
 $('returnLine').onclick=()=>fleet.settle(false)
 $('quay').textContent='Pause'
 resize()
}
function leaveSiege(result){
 const {owners,renown,wins,repairs,truce}=result
 trip.log.captured=result.captured.slice()
 if(result.front)trip.log.front=result.front
 Object.assign(trip.log,{owners,renown,wins,repairs,truce,sortie:null})
 for(const k of Object.keys(p))delete p[k]
 Object.assign(p,result.p)
 coin=result.coin;full=result.full
 fleet=cruising;campaign=null;lineBattle=false
 goal=helm=null;trail=[]
 for(const restore of controlsBefore)restore()
 const skip=$('ammo').querySelector('[value=skip]')
 if(skip){if($('ammo').value==='skip')$('ammo').value='ball';skip.remove()}
 $('landParty').hidden=true
 $('afterLine').close()
 $('sail').textContent=full?'Réduire la voile':'Hisser la voile'
 resize()
}
if(pending)enterSiege(pending)
