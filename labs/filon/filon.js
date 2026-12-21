'use strict'
const $=s=>document.querySelector(s), canvas=$('canvas'),c=canvas.getContext('2d'),dialog=$('dialog')
const {hypot,cos,sin,atan2,round,floor,abs,PI}=Math, tau=2*PI
const colors=['#ffc178','#6cf7ff','#db94ff'], ores=['Cuivre','Glace','Prisme']
const plans={
 panel:['Panneau',[1,0,0],'Prolonge une plateforme'],
 cell:['Pile',[3,1,0],'Recharge à proximité'],
 relay:['Relais',[6,3,0],'Recharge et étend le réseau'],
 drill:['Foreuse',[5,2,1],'Mine les blocs voisins, dans un rayon de 3 cases'],
 lamp:['Balise',[1,0,1],'Éclaire la roche'],
 laser:['Laser',[4,2,0],'Double la puissance de forage'],
 tank:['Batterie',[6,4,1],'Double l’autonomie'],
 gate:['Portail',[12,6,5],'Ouvre la ceinture suivante']
}
for(const [i,name] of ores.entries())plans['ore'+i]=['Bloc · '+name,ores.map((_,j)=>Number(j===i)),'Pose un bloc que tu peux miner à nouveau']
const key='filon-v1'
let g={seed:Math.random()*1e6|0,x:0,y:0,bag:[0,0,0],blocks:{'0,2':'base'},gone:{},power:100,stage:1}
let saved=true
try{g=JSON.parse(localStorage.getItem(key))||g}catch{saved=false}
function save(){

 try{
  if(stale||auto)return
  localStorage.setItem(key,JSON.stringify(g));saved=true
 }catch{saved=false}
}
let stale=false
dialog.oncancel=e=>{if(stale)e.preventDefault()}
onstorage=e=>{
 if(e.key!==key)return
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
 if(d<hash(x,y)*1.45-.7){
  const r=hash(floor(x/2),floor(y/2),34)*.65+hash(x,y,9)*.35
  result=(i||j)&&r>.7?2:r>.48?1:0
 }
 if(cache.size>18000)cache.clear()
 cache.set(k,result);return result
}
function travel(stage){
 const worlds=g.worlds??={}
 worlds[g.stage]={blocks:g.blocks,gone:g.gone,seed:g.seed}
 const dest=worlds[stage]||{blocks:{'0,2':'base'},gone:{},seed:g.seed+78931}
 Object.assign(g,dest,{stage,x:0,y:0,power:100})
 delete worlds[stage]
 cache.clear();particles=[];select();beam=null;save()
}
function portals(unlocked){
 const options=Object.keys(g.worlds||{}).map(i=>['Revenir · ceinture '+i,()=>travel(+i)])
 if(unlocked&&!g.worlds?.[g.stage+1])options.push(['Explorer la ceinture '+(g.stage+1),()=>travel(g.stage+1)])
 options.push(['Réseau local',network])
 menu('Navigation','<p>Chaque ceinture conserve ses galeries et ses constructions. Touche la base pour revenir dans une ceinture connue.</p>',options)
}
let w,h,u,t=0,mode='mine',plan,drag,target,beam,work=0,angle=-1.57,auto=false,particles=[],notice='',until=0
function resize(){
 w=innerWidth;h=innerHeight;u=Math.max(22,Math.min(w/14,h/18,54))
 const r=Math.min(devicePixelRatio,2);canvas.width=w*r;canvas.height=h*r;canvas.style.width=w+'px';canvas.style.height=h+'px';c.setTransform(r,0,0,r,0,0);drag=null
}
onresize=resize;resize()
function say(msg){notice=msg;until=t+2.6}
function near(x,y){return hypot(x-g.x,y-g.y)}
const cost=p=>plans[p][1].map((n,i)=>n?n+' '+ores[i]:'').filter(Boolean).join(' · ')
const afford=p=>plans[p][1].every((n,i)=>g.bag[i]>=n)
function pay(p,s=1){plans[p][1].forEach((n,i)=>g.bag[i]-=n*s)}
function select(p){
 if(auto)return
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

 const list=Object.keys(plans).filter(p=>['laser','tank'].includes(p)===craft&&!g[p])
 menu(craft?'Atelier de bord':'Construction','<p>'+ (craft?'Les améliorations restent acquises.':'Touche une case ou glisse dans les deux tiers supérieurs pour viser. Démonter restitue les matériaux.')+'</p>',list.map(p=>[
 '<span style="color:'+(afford(p)?'#88f5cb':'#cfbda5')+'">'+plans[p][0]+' · '+cost(p)+'</span><small>'+plans[p][2]+'</small>',()=>{
 if(!afford(p)){say('Il manque des matériaux');return}
 if(craft){pay(p);g[p]=true;say(plans[p][0]+' installé');save()}else select(p)
 }]).concat(craft?[]:[['Démonter',()=>select('remove')]]))
}
$('#info').onclick=()=>menu('Filon · Ceinture '+g.stage,'<p>Glisse pour piloter. Relâche pour freiner et miner. Touche un bloc pour le viser. Les prismes violets se trouvent sur les autres astéroïdes.</p><p>Recharge près de la base, des piles ou des relais. À sec, le remorquage coûte un minerai. Bâtis un portail puis touche-le pour changer de ceinture.</p><p>'+(saved?'Sauvegarde locale automatique.':'Stockage indisponible.')+'</p>',[])
$('#build').onclick=()=>shop(false);$('#craft').onclick=()=>shop(true)
$('#mine').onclick=()=>select();$('#home').onclick=()=>{if(auto&&near(0,2)>3)return;select();auto=true}
function network(){
 const list=Object.keys(g.blocks).filter(k=>['base','relay'].includes(g.blocks[k]))
 menu('Réseau local','<p>Rejoins instantanément une station de recharge.</p>',list.map(k=>{
  const [x,y]=k.split(',').map(Number)
  return [(g.blocks[k]==='base'?'Base':'Relais')+' · '+k+' · '+round(near(x,y))+' blocs',()=>{
   g.x=x;g.y=y;target=beam=null;g.power=100;save()
  }]
 }))
}
function tap(x,y){
 const k=x+','+y,p=g.blocks[k]
 if(near(x,y)>6)return say('Approche-toi de cette case')
 if(mode==='mine'){
  if(p==='relay')return network()
  if(p==='gate'||p==='base'&&Object.keys(g.worlds||{}).length)return portals(p==='gate')
  if(p==='base'&&Object.values(g.blocks).includes('relay'))return network()
  if(p==='base')return say('Base · recharge à moins de 3 blocs')
  target=rock(x,y)>=0?[x,y]:null;return
 }
 if(plan==='remove'){
  if(p&&p!=='base'){pay(p,-1);delete g.blocks[k]}
 }else{
  if(p||rock(x,y)>=0||near(x,y)<.85||x===0&&y===0)return say('Case occupée')
  if(!afford(plan))return say('Réserves insuffisantes')
  pay(plan);g.blocks[k]=plan
  if(!afford(plan)||plan!=='panel'&&!plan.startsWith('ore'))select()
 }
 save()
}
canvas.onpointerdown=e=>{
 if(drag||auto||stale)return
 canvas.setPointerCapture(e.pointerId);auto=false;target=null
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0}
}
canvas.onpointermove=e=>{if(drag?.id===e.pointerId){
 if(mode==='build'&&drag.y<h*.72){drag.preview=[round((e.clientX-w/2)/u+g.x),round((e.clientY-h/2)/u+g.y-2)];return}
 drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y;if(hypot(drag.dx,drag.dy)>8)drag.moved=true
}}
canvas.onpointerup=e=>{if(drag?.id===e.pointerId){
 if(drag.preview)tap(...drag.preview);else if(!drag.moved)tap(round((e.clientX-w/2)/u+g.x),round((e.clientY-h/2)/u+g.y));drag=null
}}
canvas.onpointercancel=()=>drag=null
document.onvisibilitychange=()=>{drag=null;save()}
function closest(x,y,r,natural=false){
 let hit
 for(let i=floor(x-r);i<=x+r;i++)for(let j=floor(y-r);j<=y+r;j++){
  const d=hypot(i-x,j-y)
  if(d<=r&&(!natural||!g.blocks[i+','+j])&&rock(i,j)>=0){r=d;hit=[i,j]}
 }
 return hit
}
function extract(x,y){
 const type=rock(x,y);if(type<0)return
 delete g.blocks[x+','+y];g.gone[x+','+y]=1;g.bag[type]++
 for(let i=0;i<14;i++)particles.push({x,y,a:Math.random()*tau,l:1,color:colors[type]})
}
function step(dt){
 const moving=drag?.moved||auto
 if(moving){
  let dx=auto?-g.x:drag.dx,dy=auto?-g.y:drag.dy,d=hypot(dx,dy)
  angle=atan2(dy,dx)
  const speed=auto?Math.min(d,dt*8):dt*Math.min(d/8,6)
  if(auto&&d<.2){auto=false;g.x=g.y=0;save();return}
  const x=g.x+speed*cos(angle),y=g.y+speed*sin(angle)
  if(auto||!closest(x,g.y,.83))g.x=x
  if(auto||!closest(g.x,y,.83))g.y=y
 }

 const tick=floor(t/3)!==floor((t-dt)/3)
 let charge=false
 for(const k in g.blocks){
  const p=g.blocks[k]
  if(p!=='base'&&p!=='cell'&&p!=='relay'&&!(tick&&p==='drill'))continue
  const [x,y]=k.split(',').map(Number)
  if(['base','cell','relay'].includes(p)&&near(x,y)<(p==='relay'?6:3))charge=true
  if(tick&&p==='drill'&&near(x,y)<36){
   const v=closest(x,y,3,true)
   if(v)extract(...v)
  }
 }
 if(target&&rock(...target)<0)target=null
 let hit=mode==='mine'&&!auto&&(target||closest(g.x,g.y,moving?2:4.7,true))
 if(hit){
  const n=Math.ceil(near(...hit)*4)
  for(let i=1;i<n;i++){
   const x=round(g.x+(hit[0]-g.x)*i/n),y=round(g.y+(hit[1]-g.y)*i/n)
   if(rock(x,y)>=0){hit=g.blocks[x+','+y]&&!target?null:[x,y];break}
  }
 }
 if(String(hit)!==String(beam))work=0
 beam=hit
 if(hit){
  if(!moving)angle=atan2(hit[1]-g.y,hit[0]-g.x)
  work+=dt*(g.laser?2:1)/(rock(...hit)===2?1.35:.72)
  if(work>=1){extract(...hit);beam=null;work=0}
 }
 g.power=Math.min(100,g.power+dt*(charge?32:auto?0:-(moving?2:hit?1:.15)/(g.tank?2:1)))
 if(g.power<=0){
  const i=g.bag.indexOf(Math.max(...g.bag));if(g.bag[i])g.bag[i]--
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
function asteroid(type,n){
 const s=document.createElement('canvas');s.width=s.height=112
 const ctx=s.getContext('2d');ctx.translate(56,56)
 const hue=[26,191,276][type],rand=i=>hash(n,i,512)
 for(let j=0;j<13;j++){
  const x=j?rand(13*j)*78-39:0,y=j?rand(13*j+1)*78-39:0,r=j?8+rand(13*j+2)*16:54
  let last
  for(let i=0;i<=7;i++){
   const a=(i%7)*tau/7+n,l=r*(.76+rand(13*j+3+i%7)*.4),p=[x+cos(a)*l,y+sin(a)*l]
   if(i){
    const light=Math.max(0,cos(a+1.6)),b=rand(313*j+i)
    ctx.beginPath();ctx.moveTo(x+r*.16,y-r*.25);ctx.lineTo(...last);ctx.lineTo(...p);ctx.closePath()
    ctx.fillStyle='hsl('+hue+', '+(j?66:34)+'%, '+(6+light*(j?48:19)+b*b*23)+'%)';ctx.fill()
    ctx.strokeStyle=b>.72?colors[type]+'bb':'#10172555';ctx.lineWidth=1.5;ctx.stroke()
   }
   last=p
  }
 }
 return s
}
function ship(){
 c.save();c.rotate(angle+PI/2);c.scale(1.05,1.05)
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  const l=drag?.moved||auto?1.8+Math.random()*.55:.85
  glow(.41,.6,1.2,'#ff630599')
  poly('#ff8038',.29,.48,.41,l,.53,.48);poly('#fff4bb',.33,.48,.41,l*.78,.49,.48)
  poly('#334f63',0,-.8,.26,-.33,.67,.22,.71,.51,0,.39)
  poly('#a0d4df',.06,-.73,.24,-.35,.58,.13,.16,.29)
  poly('#f7fcff',.37,-.36,.52,-.21,.57,.29,.26,.29)
  poly('#497593',.37,-.36,.37,.25,.26,.29)
  c.fillStyle='#192e43';c.fillRect(.26,.26,.3,.25);c.fillStyle='#ffae52';c.fillRect(.26,.31,.3,.09)
  circle(.41,.03,.095,'#182c3f');circle(.41,.03,.046,'#7cffff')
  c.restore()
 }
 poly('#dae6df',0,-.94,.2,-.4,.15,.4,-.15,.4,-.2,-.4)
 poly('#11425a',0,-.68,.125,-.33,0,-.17,-.125,-.33)
 line(-.13,.14,.13,.14,'#ed662f',.1);glow(0,-.78,.6,'#12faffad');c.restore()
}
const glyph={base:'⌂',panel:'+',cell:'ϟ',relay:'◎',drill:'✣',lamp:'✦',gate:'◈'}
function draw(dt){
 c.fillStyle='#040810';c.fillRect(0,0,w,h)
 glow(w*.2,h*.45,w*.72,'#0c496355');glow(w*.85,h*.72,w*.48,'#69295f38')
 for(let i=0;i<240;i++){
  const x=hash(i,8)*w-g.x*u*.14,y=hash(i,3)*h-g.y*u*.14
  c.fillStyle=i%8?'#7aa8be77':'#daecff';c.fillRect((x%w+w)%w,(y%h+h)%h,i%8?1:1.6,1.35)
 }
 c.save();c.translate(w/2,h/2);c.scale(u,u)
 const X=w/(2*u)+1,Y=h/(2*u)+1
 for(let x=floor(g.x-X);x<=g.x+X;x++)for(let y=floor(g.y-Y);y<=g.y+Y;y++){
  const a=x-g.x,b=y-g.y,k=x+','+y,p=g.blocks[k],r=rock(x,y)
  if(r>=0){
   const n=floor(hash(x,y,83)*12),idx=r*12+n
   c.drawImage(sprites[idx]??=asteroid(r,n),a-.55,b-.55,1.1,1.1)
   if(hash(x,y)>.55)glow(a,b,1.1,colors[r]+'38')
  }else if(p){
   const col=p==='gate'?'#dca3ff':'#8affec'
   if(p!=='panel')glow(a,b,p==='lamp'?4:2,col+'50')
   c.fillStyle='#1f4052';c.fillRect(a-.47,b-.47,.94,.94);c.strokeStyle=col;c.lineWidth=.035;c.strokeRect(a-.42,b-.42,.84,.84)
   c.fillStyle=col;c.font='bold .67px sans-serif';c.textAlign='center';c.fillText(glyph[p],a,b+.23)
  }
  if(mode==='build'&&near(x,y)<=6&&(plan==='remove'?p:r<0&&!p&&near(x,y)>.85&&(x!==0||y!==0))){
   c.strokeStyle='#77ffe577';c.lineWidth=.025;c.strokeRect(a-.47,b-.47,.94,.94)
  }
 }
 if(beam){
  const [x,y]=beam,a=x-g.x,b=y-g.y
  line(0,0,a,b,'#1ad9ff66',.18);line(0,0,a,b,'#cfffff',.043)
  glow(a,b,1.25,'#4defffbd');circle(a,b,.12+Math.random()*.09,'#fff')
  c.beginPath();c.arc(a,b,.56,-PI/2,tau*work-PI/2);c.strokeStyle='#fff';c.lineWidth=.065;c.stroke()
 }
 particles=particles.filter(p=>{
  p.l-=dt*1.6;const d=1-p.l,x=(p.x-g.x+cos(p.a)*d*4)*p.l,y=(p.y-g.y+sin(p.a)*d*4)*p.l
  circle(x,y,.066,p.color);return p.l>0
 })
 if(near(0,2)>5){
  c.save();c.rotate(atan2(2-g.y,-g.x));poly('#7bffe1',3,0,2.6,.18,2.68,0,2.6,-.18);c.restore()
 }
 if(t<until&&notice.startsWith('Batterie'))circle(0,0,1.15,'#ff815e',.05)
 if(drag?.preview){
  c.strokeStyle='#fff';c.lineWidth=.09;c.strokeRect(drag.preview[0]-g.x-.5,drag.preview[1]-g.y-.5,1,1)
 }
 ship();c.restore()
 if(drag?.moved){
  const d=Math.max(1,hypot(drag.dx,drag.dy)/42)
  circle(drag.x,drag.y,43,'#a5eaff77',1.5);circle(drag.x+drag.dx/d,drag.y+drag.dy/d,17,'#a5eaff77')
 }
}
function hud(){
 const blocks=Object.values(g.blocks)
 $('#bag').innerHTML=g.bag.map((n,i)=>'<span style="color:'+colors[i]+'">◆'+n+'</span>').join('')
 $('progress').value=g.power
 $('#goal').textContent='Ceinture '+g.stage+'   /   '+(blocks.includes('gate')?'Touche le portail':blocks.includes('relay')?'Portail · '+cost('gate'):'Relais · '+cost('relay'))
 $('#tip').textContent=t<until?notice:auto?'Retour à la base':mode==='build'?(plans[plan]?.[0]||'Démonter')+' · touche une case':g.power<20?'Batterie faible · rejoins la base':t<9?'Glisse pour voler · touche un bloc pour miner':beam?ores[rock(...beam)]+' · extraction':near(0,2)<3?'Base · recharge':'Base à '+round(near(0,2))+' blocs'
}
let last=0
function frame(now){
 const dt=Math.min(.05,(now-last)/1000);last=now
 if(!dialog.open&&!document.hidden&&!stale){
  t+=dt;step(dt);draw(dt);if(floor(t*8)!==floor((t-dt)*8))hud()
 }
 requestAnimationFrame(frame)
}
select();hud();frame(0)
