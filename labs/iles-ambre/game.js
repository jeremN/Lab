const $=s=>document.querySelector(s),cv=$('#scene'),ctx=cv.getContext('2d')
let c=ctx,W,H,Y,base,seed=1
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const R=n=>Math.floor(rand()*n)
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.ceil(w),Math.ceil(h))}
function oval(x,y,a,b,col){for(let i=-b;i<=b;i++){let d=Math.round(a*Math.sqrt(1-i*i/b/b));rect(x-d,y+i,2*d+1,1,col)}}
function line(x,y,u,v,col,w=1){let n=Math.max(Math.abs(x-u),Math.abs(y-v),1);for(let i=0;i<=n;i++)rect(x+(u-x)*i/n,y+(v-y)*i/n,w,w,col)}
const atlas=new Image(), scenery=new Image(), sunset=new Image(), faces=[]
atlas.src='assets/idle.png'
scenery.src='assets/scenery.png'
sunset.src='assets/lake.png'
const sprites=[[0,10,502,472,30],[526,0,501,480,26],[1040,16,496,466,26],[0,545,480,441,27],[506,502,506,507,25],[985,502,551,487,28]]
function portraits(){
 for(const [x,y,a] of [[178,3,242],[660,32,237],[1136,26,262],[148,548,253],[625,485,270],[1137,501,288]]){
 let p=document.createElement('canvas');p.width=p.height=160
 p.getContext('2d').drawImage(atlas,x,y,a,a,0,0,160,160)
 faces.push(p)}
}
function prop(t){
 if(night)return hamlet(t)
 let [x,y]=pos(t),h=t.x+t.y
 const [sx,sy,sw,sh,w,b,offset]={
 tree:[20,0,602,615,h<2?61:51,h<2?58:49,0],
 column:[742,0,422,615,27,42,0],
 flag:[0,618,585,636,42,53,-12],
 gem:[710,720,420,401,27,25,0]
 }[t.prop]
 shadow(x,y,15)
 c.drawImage(scenery,sx,sy,sw,sh,x-w/2+offset,y-b+5,w,b)
}
function shadow(x,y,r){
 c.save();c.translate(x,y);c.scale(1,.35)
 let g=c.createRadialGradient(0,0,0,0,0,r)
 g.addColorStop(0,'#1b0e2cf5');g.addColorStop(1,'#29152d00')
 c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
}
function rhombus(x,y,a,fill,border,width=.55){
 c.beginPath();c.moveTo(x-a,y);c.lineTo(x,y-a*.48);c.lineTo(x+a,y);c.lineTo(x,y+a*.48);c.closePath()
 c.fillStyle=fill;c.fill()
 if(border){c.lineWidth=width;c.strokeStyle=border;c.stroke()}
}

function impact(){
 let [x,y]=pos(fx.v.t),[a,b]=pos(fx.u.t),p=1-timer/.72
 let color=fx.cyan?'#66faff':['#ffca50','#ff6327','#83ffb8','#d896ff','#cc53ff','#ff3658'][fx.u.id]
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=Math.max(0,1-p*1.35)
 c.translate(x,y-18)
 let g=c.createRadialGradient(0,0,0,0,0,34)
 g.addColorStop(0,'#fff');g.addColorStop(.35,color);g.addColorStop(1,color+'00')
 c.fillStyle=g;c.fillRect(-34,-34,68,68)
 c.strokeStyle=color;c.shadowColor=color;c.shadowBlur=8
 if(fx.cyan){
 c.beginPath();c.moveTo(a-x,b-y)
 for(let i=1;i<12;i++)c.lineTo((a-x)*(1-i/12),(b-y)*(1-i/12)+Math.sin(i*42+p*35)*4)
 c.lineTo(0,0);c.lineWidth=1.6;c.stroke()}
 for(let i=0;i<20;i++){c.rotate(2.4);let r=p*(32+i%7*6)
 c.fillStyle=i%3?color:'#fff';c.fillRect(r,0,3+i%6,1)}
 c.beginPath();c.arc(0,0,6+38*p,0,Math.PI*2);c.lineWidth=1;c.stroke()
 c.restore()
 c.save();c.font='bold 13px Georgia';c.textAlign='center';c.lineWidth=3;c.strokeStyle='#32162b';c.strokeText(fx.label,x,y-64+timer*26);c.fillStyle='#ffed94';c.fillText(fx.label,x,y-64+timer*26);c.restore()
}

const tiles=[]
for(let s=0;s<15;s++)for(let x=0;x<8;x++){
let y=s-x;if(y<0||y>7)continue
let z=(x<3&&y<3||x>4&&y>4)?1:(x>=5&&y<=2?1:0)
let prop=({ '0,0':'tree','0,1':'gem','1,0':'column','2,0':'flag','0,2':'column','7,5':'tree','7,6':'column','6,7':'gem','7,7':'gem','5,7':'column','6,0':'column','7,0':'tree','0,7':'tree','1,7':'gem'})[x+','+y]
tiles.push({x,y,z,prop})
}
function pos(t){return [Math.floor(W/2)+(t.x-t.y)*25,Y+(t.x+t.y-7)*12-t.z*10]}
function diamond(x,y,col,a=25){for(let i=-11;i<12;i++){let d=Math.round(a*(1-Math.abs(i)/12));rect(x-d,y+i,d*2,1,col)}}
const stone=new Image()
stone.src='assets/stone.png'
let frames,light
function prepare(){
 frames=poses.map((row,p)=>row.map(([x,y,w,h,size])=>{
 let pic=document.createElement('canvas')
 pic.height=Math.round(size*1.24);pic.width=Math.round(pic.height*w/h)
 let g=pic.getContext('2d');g.imageSmoothingQuality='high'
 g.filter='contrast(1.19) saturate(.92) brightness(1.09)'
 g.drawImage(sheets[p],x,y,w,h,0,0,pic.width,pic.height)
 return pic
 }))
}
function flare(x,y,r,col,power=1){
 c.save();c.globalAlpha=power;c.globalCompositeOperation='screen'
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,col);g.addColorStop(.24,col+'75');g.addColorStop(1,col+'00')
 c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);c.restore()
}
function terrain(){
 const mid=Math.floor(W/2)
 c.save()
 c.translate(mid,Y+17);c.scale(1,.48)
 let g=c.createRadialGradient(0,0,90,0,0,228)
 g.addColorStop(0,'#02151a');g.addColorStop(1,'#02151a00')
 c.fillStyle=g;c.fillRect(-228,-228,456,456);c.restore()
 // Draw each exposed wall down to the adjacent terrace or the water line.
 for(let t of tiles){
 let [x,y]=pos(t)
 for(let side of [-1,1]){
 let n=side===1?tile(t.x+1,t.y):tile(t.x,t.y+1)
 let height=n?(t.z-n.z)*10:17+t.z*10
 if(height<=0)continue
 c.save();c.translate(x,y+12);c.transform(side,-.48,0,1,0,0)
 c.drawImage(stone,32+R(850),R(800),260,height*10,-.3,-1,25.6,height+1)
 let g=c.createLinearGradient(0,0,0,height)
 g.addColorStop(0,side>0?'#14212197':'#5227085a')
 g.addColorStop(.15,side>0?'#131a21ca':'#37190496')
 g.addColorStop(1,n?'#141816cc':'#041e20ee')
 c.fillStyle=g;c.fillRect(-.3,-1,25.6,height+1)
 rect(0,0,25,1,'#f5d48575')
 for(let j=0;j<14;j++){
 let a=R(25)
 for(let i=0,l=R(height*.6);i<l;i++){
 c.fillStyle=['#687231','#424921','#22351f','#2b3b22'][R(4)]
 c.fillRect(a+rand()*2,i,1.3,1.4)}
 }
 c.restore()
 if(!n)for(let j=0;j<24;j++){
 let a=rand()*25
 rect(x+side*a-3,y+height-a*.48+R(6),R(7)+1,.5,R(3)?'#031d20aa':'#f6df912d')}
 }
 c.save();c.translate(x,y-12);c.transform(25,12,-25,12,0,0)
 let d=stone.width/8
 c.drawImage(stone,t.x*d,t.y*d,d,d,-.009,-.009,1.018,1.018)
 c.restore()
 let glint=(Math.sin((x-y)*.058)+1)/2
 rhombus(x,y,25,'rgba(9,28,30,'+(.14+.24*glint)+')','#211b14a0',.6)
 rhombus(x,y-.4,24.3,'transparent','#ffe9b657',.45)
 if(t.z)rhombus(x,y,24,'#edc16e25')
 }
 // Project silhouettes away from the late afternoon sun.
 for(let t of tiles)if(t.prop){
 let [x,y]=pos(t)
 c.save();c.globalAlpha=.46;c.translate(x,y);c.transform(1,0,-.8,-.34,0,0)
 c.translate(-x,-y);c.filter='brightness(.08) blur(2px)';prop(t);c.restore()
 }
 light=document.createElement('canvas');light.width=cv.width;light.height=cv.height
 let before=c;c=light.getContext('2d');c.scale(cv.width/W,cv.height/H)
 let source=mid-147,top=Y-175
 for(let i=0;i<32;i++){
 let a=source+R(95)-45,d=R(32)+3
 let g=c.createLinearGradient(a,top,a+190,top+245)
 g.addColorStop(0,'#ffd67800');g.addColorStop(.28,'#ffd67820');g.addColorStop(.55,'#ffcb6b12');g.addColorStop(1,'#ffbd6500')
 c.fillStyle=g;c.beginPath();c.moveTo(a,top);c.lineTo(a+d,top);c.lineTo(a+d*2+220,top+255);c.lineTo(a+220,top+255);c.fill()
 }
 flare(source,top+36,118,'#ffbd51',.63)
 c=before
}
function atmosphere(now){
 c.save();c.globalCompositeOperation='screen';c.globalAlpha=.54+.08*Math.sin(now*.001)
 c.drawImage(light,Math.sin(now*.0003)*4,0,W,H);c.restore()
 for(let t of tiles)if(t.prop==='gem'){
 let [x,y]=pos(t);flare(x,y-8,20,'#43e7ff',.38+.14*Math.sin(now*.003+x))}
 for(let i=0;i<92;i++){
 let x=(i*173+now*.004)%W,y=(i*281+H-now*.004%H)%H+Math.sin(now*.002+i)*4
 let strength=.5+.5*Math.sin(i+now*.0019)
 if(i%4===0)flare(x,y,5,'#ffbf35',strength*.66)
 c.fillStyle='rgba(255,235,152,'+strength+')';c.fillRect(x,y,1,1)
 }
}

function pixels(map,x,y,p){map.split('\n').forEach((row,j)=>[...row].forEach((a,i)=>{if(p[a])rect(x+i,y+j,1,1,p[a])}))}

const icons=[
`.......ww.......
......wccw......
.....wccccw.....
......kcck......
..w....cc....w..
.wck...cc...kcw.
wccccccccccccccw
wccccccccccccccw
.wck...cc...kcw.
..w....cc....w..
......kcck......
.....wccccw.....
......wccw......
.......ww.......`,
`............wwk.
...........wwsk.
..........wwssk.
.........wwssk..
........wwssk...
..dd...wwssk....
..kdd.wwssk.....
...kddwssk......
....kddsk.......
....bkdd........
...bbkkdd.......
..bbk..kk.......
.ddk............
.kk.............`,
`........ccwcc...
.......ccccc....
......ccccc.....
.....ccccc......
....cccc........
...cccccccccc...
..ccccwwwccc....
.......wccc.....
......wccc......
.....wccc.......
....wcc.........
...wc...........
..c.............`,
`.......dd.......
....dddwwddd....
.dddwwwwwwwwddd.
.dwwbbbbbbbbwwd.
.dwbbccwwccbbwd.
.dwbbccwwccbbwd.
.dwbbccwwccbbwd.
..dwbbcwwcbbwd..
..dwbbcwwcbbwd..
...dwbbwwbbwd...
....dwbbbbwd....
.....dwwwwd.....
......kddk......`].map((m,i)=>{let b=document.createElement('canvas');b.width=b.height=16;c=b.getContext('2d');pixels(m,0,1,{k:'#1b172d',w:'#fff9d6',s:'#92abce',c:['#6edbba','','#ffc74f','#649ff0'][i],d:'#f3b354',b:i===3?'#3b5ea3':'#38778c'});c=ctx;return b.toDataURL()})
let units,active,mode,moved,hover,fx,end,timer=0,muted=true,audio
const tile=(x,y)=>tiles.find(t=>t.x==x&&t.y==y),dist=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)
const living=()=>units.filter(u=>u.hp>0),at=t=>units.find(u=>u.hp>0&&u.t===t)
function beep(n){if(muted)return;audio??=new AudioContext();let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=n;o.type='triangle';o.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.17,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.25);o.start();o.stop(audio.currentTime+.26)}
const slot='ambre-combat-1'
function checkpoint(){
 // Snapshot decisions, never a partially resolved strike or walking animation.
 if(!active||end)return
 LabSession.write(slot,JSON.stringify({
  active:active.id,mode,moved:tiles.indexOf(moved),
  team:units.map(u=>({t:tiles.indexOf(u.t),hp:u.hp,p:u.p,guard:!!u.guard,
   target:u.cast?.target.id??-1,m:u.cast?.m??0}))
 }))
}
function resume(){
 const validIndex=(i,n)=>Number.isInteger(i)&&i>=0&&i<n
 const saved=LabSession.read(slot,s=>validIndex(s.active,3)&&validIndex(s.mode,3)&&
  (s.moved===-1||validIndex(s.moved,64)&&!tiles[s.moved].prop)&&
  Array.isArray(s.team)&&s.team.length===6&&s.team[s.active]?.hp>0&&
  s.team.every((u,i)=>validIndex(u.t,64)&&!tiles[u.t].prop&&validIndex(u.hp,units[i].max+1)&&
   Number.isFinite(u.p)&&u.p>=0&&u.p<=100&&
   (u.target===-1||validIndex(u.target,6)&&[1,2].includes(u.m)&&i!==s.active&&(i<3)!==(u.target<3))))
 if(!saved)return
 saved.team.forEach(({t,hp,p,guard,target,m},i)=>{
  Object.assign(units[i],{t:tiles[t],hp,p,guard:!!guard,cast:target<0?null:{target:units[target],m}})
 })
 active=units[saved.active];mode=saved.mode;moved=tiles[saved.moved]||null
 update()
}
function start(){
lanterns.length=0
attack=walk=null;units=[[2,5,100,70,19,'Kaël','Chevalier'],[0,5,68,42,18,'Lyra','Mage'],[3,7,76,15,22,'Syl','Archère'],[4,4,72,57,15,'Griffe',''],[4,2,60,78,14,'Oracle',''],[6,1,82,29,17,'Ronce','']].map(([x,y,hp,p,s,name,job],id)=>({id,t:tile(x,y),hp,max:hp,p,s,name,job,bad:id>2}))
units[4].cast={target:units[0],m:1}
active=units[0];mode=0;moved=end=fx=hover=null;timer=0;update()}
function reach(u){
let a=[u.t]
for(let i=0;i<3;i++)a.push(...tiles.filter(t=>!t.prop&&!at(t)&&!a.includes(t)&&a.some(v=>dist(v,t)==1)))
return a}
function range(u,m){return m==2?5:[2,5,5,1,5,2][u.id]}
let reachable=new Set()
function valid(t){if(walk||!active||!t)return false
if(!mode)return !at(t)&&reachable.has(t)
return at(t)?.bad&&dist(active.t,t)<=range(active,mode)}
function dmg(u,v,m){return (m==2?14:[36,30,26,22,26,25][u.id])+(u.t.z>v.t.z?8:0)}
function hint(){
let s='Le temps avance…'
if(walk)s=walk.u.name+' se déplace…'
else if(active){
s=['Choisis une case bleue ou une action','Cible un ennemi à portée','Brise une charge à 5 cases ou moins'][mode]
if(hover&&at(hover)){let a=at(hover)
s=a.name+' · '+a.hp+' PV'+(a.cast?' → '+a.cast.target.name:'')+(mode&&a.bad?(valid(hover)?' · −'+dmg(active,a,mode)+' PV':' · Hors de portée'):'')}
else if(hover&&valid(hover))s=hover.z?'Hauteur · +8 dégâts vers le bas':'Se déplacer ici'
}
$('#tip').textContent=s}
function track(){
let box=$('#track')
for(let u of units){let img=$('#p'+u.id)
if(!img){img=faces[u.id];img.id='p'+u.id;box.append(img)}
img.hidden=u.hp<=0;img.className=(u.bad?'bad ':'')+(u===active?'now':'');img.title=u.name+(u.cast?' → '+u.cast.target.name:'');img.style.left=u.p+'%'}}
function update(){
reachable=new Set(active&&!mode?reach(active):[])
let u=active||units.find(u=>!u.bad&&u.hp>0)||units[0]
$('#score').textContent=(6-3-living().filter(v=>v.bad).length)+' / 3'
$('#hero').innerHTML='<canvas width="160" height="160"></canvas><div id="stats"><strong>'+u.name+'</strong> <small>'+u.job+'</small><div id="hp"><b style="width:'+u.hp/u.max*100+'%"></b></div><small>'+u.hp+' / '+u.max+' PV</small></div>'
$('#hero canvas').getContext('2d').drawImage(faces[u.id],0,0)
$('#actions').replaceChildren()
;[moved?'Retour':'Déplacer',['Attaquer','Brasier','Tirer'][u.id],'Rupture','Garde'].forEach((label,i)=>{
let b=document.createElement('button');b.innerHTML='<kbd>'+(i+1)+'</kbd><img src="'+icons[i]+'">'+label
b.className=active&&i===mode?'sel':'';b.disabled=!!walk||!active
b.title=['Déplacement gratuit de 3 cases, annulable','Portée '+range(u,1)+' · Charge normale','Frappe rapide · Annule une charge','Réduit les dégâts de moitié, accélère le prochain tour'][i]
b.onclick=()=>choose(i);$('#actions').append(b)})
track();hint()}
function choose(i){if(walk||!active)return
beep(540)
if(i===3){active.guard=true;active.p=32;active=null}
else{if(i===0&&moved){travel(active,moved);moved=null}mode=i}
hover=null;update();checkpoint()}
function click(t){if(!valid(t))return
beep(780)
if(!mode){moved=active.t;travel(active,t);mode=1}
else{active.cast={target:at(t),m:mode};active=null}
hover=null;update();checkpoint()}
function hit(u){
let {target:v,m}=u.cast;u.cast=null;u.p=0
if(v.hp<=0){u.p=55;return}
let amount=Math.ceil(dmg(u,v,m)/(v.guard?2:1)),cancel=m===2&&v.cast
v.hp=Math.max(0,v.hp-amount)
if(night&&v.bad&&!v.hp&&!reduceMotion.matches)lanterns.push({tile:v.t,born:clock})
if(cancel){v.cast=null;v.p=20}
fx={u,v,cancel,label:(cancel?'Rupture !  ':'')+'−'+amount};timer=.72;beep(cancel?980:155);update();$('#tip').textContent=u.name+' frappe '+v.name+'  ·  '+fx.label
}
function tick(dt){
if(end||$('#modal').open)return
clock+=dt*1000
if(walk){
 walk.p+=dt/.165
 if(walk.p>=walk.route.length-1){walk=null;update()}
 return
}
if(active)return
if(attack){
 attack.p+=dt/attack.duration
 if(attack.p>=1){let done=attack;attack=null;hit(done.u);Object.assign(fx,{melee:done.melee,cyan:done.cyan})}
 return
}
if(timer>0){timer-=dt;return}
fx=null
if(!living().some(u=>u.bad)||!living().some(u=>!u.bad)){end=true;popup(living().some(u=>!u.bad)?'Victoire !':'Défaite',living().some(u=>!u.bad)?'Les îles sont libérées des ombres.':'Les ombres ont pris le sanctuaire.',true);return}
for(let u of living()){
u.p=Math.min(u.cast?100:70,u.p+dt*(u.cast?(u.cast.m==2?70:u.bad?14:28):u.s))
if(u.p>=100){launch(u);break}
if(u.p>=70&&!u.cast){
u.guard=false
if(!u.bad){active=u;moved=hover=null;mode=0;beep(660);update();checkpoint();break}
let v=living().filter(a=>!a.bad).sort((a,b)=>dist(a.t,u.t)-dist(b.t,u.t))[0]
if(dist(u.t,v.t)>range(u,1))travel(u,reach(u).sort((a,b)=>dist(a,v.t)-dist(b,v.t))[0])
if(dist(u.t,v.t)<=range(u,1)){u.cast={target:v,m:1};$('#tip').textContent=u.name+' vise '+v.name}
else u.p=0
if(walk)break
}}
track()}
function resize(){
let bottom=$('footer').getBoundingClientRect().top-42
let scale=Math.max(.24,Math.min(innerWidth/424,(bottom-26)/248))
W=Math.ceil(innerWidth/scale);H=Math.ceil(innerHeight/scale);Y=Math.round((bottom+79)/2/scale)
let d=Math.min(4,Math.sqrt(2200000/(W*H)),Math.max(1,scale*devicePixelRatio))
cv.width=W*d;cv.height=H*d
base=document.createElement('canvas');base.width=cv.width;base.height=cv.height;c=base.getContext('2d')
c.setTransform(cv.width/W,0,0,cv.height/H,0,0)
c.imageSmoothingQuality='high'
if(night){seed=345;nightIsland()}else{
let w=Math.max(W,H*1.35)
c.save();c.filter='blur(2px) brightness(.84)';let lake=Math.min(H,Y*1.93)
c.drawImage(sunset,(W-w)*.5-4,-3,w+8,lake+6)
if(lake<H){c.save();c.translate(0,2*lake-3);c.scale(1,-1);c.drawImage(sunset,(W-w)*.5-4,0,w+8,lake);c.restore()};c.restore()
seed=345;terrain()}c=ctx;c.setTransform(cv.width/W,0,0,cv.height/H,0,0);c.imageSmoothingQuality='high'}
function draw(now){
c.save()
if((attack||fx)&&!reduceMotion.matches){
 let act=attack||fx,[x,y]=pos(act.v.t),z=1+.13*(attack?attack.p**2:clamp(timer/.55)**2)
 c.translate(x,y);c.scale(z,z);c.translate(-x,-y)
}
c.drawImage(base,0,0,W,H)
for(let t of tiles){let [x,y]=pos(t)
if(valid(t)){
 let color=mode?'#ff5256':'#16bccc'
 rhombus(x,y,24.6,hover===t?'#fff5babb':color+'69',mode?'#ffb888':'#adfff7',.85)
 if(hover===t)rhombus(x,y,22,'#fff5ad44','#fff',1.25)
}
if(!walk&&t===active?.t){
 c.save();c.shadowColor='#ffbe25';c.shadowBlur=14
 rhombus(x,y,25,'#ffc01bba','#fff8a0',1.7)
 rhombus(x,y,21,'#ffda4466','#fffdd1',.65);c.restore()}
}
for(let t of tiles){if(t.prop){c.globalAlpha=living().some(v=>{let [a,b]=pos(v.t),[x,y]=pos(t);return Math.abs(a-x)<25&&y>b&&y-b<52})?.38:1;seed=t.x*42+t.y+8;prop(t);c.globalAlpha=1}
let u=at(t)
if(u&&u!==walk?.u&&u!==attack?.u&&u!==fx?.u)fighter(u,now)
if(!u&&fx?.v.t===t&&!fx.v.hp)fighter(fx.v,now)
}
if(walk)fighter(walk.u,now)
if(attack){fighter(attack.u,now);trail()}
if(fx)fighter(fx.u,now)
if(fx)impact()
if(night)festival(now);else atmosphere(now);c.restore()
}
const sheets=[atlas,...['assets/charge.png','assets/strike.png','assets/run.png'].map(src=>{let img=new Image();img.src=src;return img})]
// Source bounds, baseline height and horizontal pivot for each pose
const poses=[sprites.map(([x,y,w,h,a],i)=>[x,y,w,h,i===4?45:42,a]),
[[15,10,395,475,48,25],[524,0,400,485,48,25],[1028,39,465,446,42,22],[69,494,367,512,49,17],[537,495,430,515,48,20],[1078,504,426,505,48,17]],
[[4,66,528,384,36,26],[479,35,604,410,40,28],[1048,35,477,414,39,22],[0,586,560,392,36,30],[501,446,503,518,46,23],[931,555,605,408,37,32]],
[[30,70,410,352,38,26],[532,68,450,358,38,27],[1037,70,450,362,38,25],[21,582,418,350,38,22],[538,560,475,378,41,20],[1064,559,465,380,39,21]]]
let walk=null,attack=null,clock=0
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(x,1))
function travel(u,to){
 if(u.t===to)return
 let q=[[u.t]],seen=new Set(q[0])
 for(let route of q){
 let here=route.at(-1)
 if(here===to){walk={u,route,p:0};u.t=to;return}
 for(let next of tiles)if(!next.prop&&!at(next)&&!seen.has(next)&&dist(here,next)===1){
 seen.add(next);q.push([...route,next])}
 }}
function launch(u){
 let v=u.cast.target
 if(!v.hp){hit(u);return}
 let melee=[0,3,5].includes(u.id)&&u.cast.m!==2
 attack={u,v,melee,p:0,duration:melee?.29:.38,cyan:u.cast.m===2}
 beep(melee?225:480)
}
function movement(u){
 let [x,y]=pos(u.t),air=0,pose=u.cast?1:0,dir=u.bad?-1:1,face=dir
 if(walk?.u===u){
 let i=Math.floor(walk.p),p=walk.p-i,[a,b]=pos(walk.route[i]),[d,e]=pos(walk.route[i+1])
 x=mix(a,d,p);y=mix(b,e,p);face=Math.sign(d-a)
 air=Math.sin(Math.PI*p)*(3+Math.max(0,Math.abs(b-e)-12)*.55)
 pose=p<.09||p>.91?0:3
 }else if(attack?.u===u||fx?.u===u||u.cast){
 let act=attack||fx
 if(act?.u!==u)act=null
 let [a,b]=pos((act?.v||u.cast.target).t)
 face=Math.sign(a-x)||dir
 if(act){
 let p=attack?act.p:1,back=attack?0:clamp((.55-timer)/.32),dash=clamp((p-.14)/.74)*(1-back)
 pose=back>.8?0:p>(act.melee?.74:.18)?2:1
 let reach=act.melee?Math.max(0,1-18/Math.max(1,Math.hypot(a-x,b-y))):0
 x+=((a-x)*reach+face*3)*dash;y+=(b-y)*reach*dash
 air=act.melee?Math.sin(dash*Math.PI)*6:0
 }}
 if(fx?.v===u){let p=1-timer/.72
 x+=Math.sin(Math.PI*clamp(p*2.7))*(Math.sign(x-pos(fx.u.t)[0])||-dir)*7
 air=Math.sin(Math.PI*clamp(p*3))*3;pose=0}
 return {x,y,air,pose,flip:face*dir}
}
function charge(u,x,y,now){
 let col=u.guard?'#95ffed':u.cast.m===2?'#68ffff':u.bad?'#ef7dff':'#ffe582'
 c.save();c.translate(x,y);c.strokeStyle=col;c.lineWidth=.8;c.shadowColor=col;c.shadowBlur=6
 if(u.guard){
 c.fillStyle='#73deff33';c.beginPath();c.ellipse(0,-18,18,23,0,0,Math.PI*2);c.fill();c.stroke()
 }else{
 c.scale(1,.4);c.rotate(now*.002)
 for(let i=0;i<6;i++){c.rotate(Math.PI/3);c.beginPath();c.arc(0,0,17,0,.88);c.stroke();rect(14,0,2,2,col)}
 }
 c.restore()
 if(!u.guard)for(let i=0;i<8;i++){
 let t=(now*.0015+i*.125)%1
 rect(x+Math.cos(i*13+t*3)*16,y-t*34,1,1,col)}
}
function fighter(u,now){
 let {x,y,air,pose,flip}=movement(u)
 let [sx,sy,sw,sh,h,anchor]=poses[pose][u.id],w=h*sw/sh
 let b=Math.sin(now*.004+u.id)*(u.id===4?2:.65)
 c.save();c.translate(x,y);c.transform(1,0,-.7,-.3,0,0);c.globalAlpha=.48;c.filter='brightness(.08)';c.drawImage(frames[pose][u.id],-anchor,-h,w,h);c.restore()
 shadow(x,y,18)
 if((u.cast||u.guard)&&attack?.u!==u&&!walk)charge(u,x,y,now)
 c.save();c.translate(x,y-air+b);c.scale(flip,1)
 if(u.cast||u===active){
 c.shadowColor=u===active?'#ffdc62':'#ed62ff';c.shadowBlur=8+Math.sin(now*.006)*4}
 if(!u.hp)c.globalAlpha=clamp((timer-.12)/.5)
 if(fx?.v===u&&timer>.56)c.filter='brightness(2.2)'
 // Clip tightly spaced parts of the sprite sheets.
 if(!pose&&u.id===5){c.beginPath();c.rect(-27,-43,58,45);c.clip()}
 if(!pose&&u.id===4){
 c.beginPath();c.moveTo(-26,-46);c.lineTo(17,-46);c.lineTo(17,-17);c.lineTo(23,-13);c.lineTo(23,5);c.lineTo(-26,5);c.closePath();c.clip()}
 if(pose===2){
 let mask=[[[0,0],[460,0],[460,330],[540,430],[540,455],[0,455]],[[480,0],[1080,0],[1080,277],[1000,310],[1000,445],[535,445],[480,300]],[[1083,30],[1536,30],[1536,450],[1047,450],[1047,300],[1072,270],[1084,211]],[[0,580],[480,580],[480,861],[560,929],[560,990],[0,990]],[[500,446],[1010,446],[1010,870],[920,960],[570,963],[500,863]],[[930,972],[1020,861],[1020,550],[1536,550],[1536,990]]][u.id]
 c.beginPath();for(let [a,d] of mask)c.lineTo((a-sx)*w/sw-anchor,(d-sy)*h/sh-h+2);c.closePath();c.clip()}
 c.imageSmoothingEnabled=false;c.drawImage(frames[pose][u.id],-anchor,-h+2,w,h);c.restore()
 if(attack?.u===u||fx?.u===u||!u.hp)return
 let yy=y-h-4-air
rect(x-13,yy,26,4,'#241831');rect(x-12,yy+1,24*u.hp/u.max,2,u.bad?'#ff7960':'#74f5d6')
if(u===active){
 c.save();c.translate(x,yy-8+b);c.shadowBlur=6;c.shadowColor='#ffb201'
 c.beginPath();c.moveTo(-7,-3);c.lineTo(0,5);c.lineTo(7,-3);c.lineTo(0,-1);c.closePath()
 c.fillStyle='#ffde48';c.fill();c.strokeStyle='#7d3509';c.lineWidth=.9;c.stroke();c.restore()}
if(u.cast||u.guard){rect(x+15,yy-3,8,10,u.guard?'#416fcc':'#6d2840');rect(x+18,yy-2,2,5,'#ffdc62');rect(x+18,yy+4,2,2,'#ffdc62')}
}
function trail(){
 let {u,v,melee,p,cyan}=attack
 let [a,b]=pos(u.t),[x,y]=pos(v.t),dir=Math.sign(x-a)||(u.bad?-1:1)
 let color=cyan?'#59eeff':['#ffdd69','#ff8535','#7bffc7','#edacff','#d15cff','#ff5142'][u.id]
 c.save();c.shadowBlur=10;c.shadowColor=color;c.strokeStyle=color;c.fillStyle='#fff9ca';c.lineCap='round'
 if(melee&&p>.57){
 c.translate(x,y-18);c.scale(dir,1)
 let t=(p-.57)/.43
 c.beginPath();c.arc(-16,0,22,-1.7,-1.7+t*2.7);c.lineWidth=5;c.stroke()
 c.strokeStyle='#fffde0';c.lineWidth=1.6;c.stroke()
 }else if(!melee&&p>.18){
 let t=(p-.18)/.82
 a+=dir*Math.min(17,Math.abs(a-x)*.5);b-=u.id===4?36:20;y-=18
 let arc=cyan?0:u.id===2?9:15
 for(let j=12;j>=0;j--){
 let k=Math.max(0,t-j*.024),r=(1-j/13)*(u.id===2?1.7:5)
 let X=mix(a,x,k),Y=mix(b,y,k)-4*k*(1-k)*arc
 c.fillStyle=j?color:'#fff';c.globalAlpha=1-j/13
 c.beginPath();c.arc(X,Y,r,0,Math.PI*2);c.fill()
 if(j===0&&u.id===2){
 c.translate(X,Y);c.rotate(Math.atan2(y-b-4*arc*(1-2*k),x-a))
 c.fillRect(-15,-.6,15,1.2);c.beginPath();c.moveTo(3,0);c.lineTo(-3,-2.5);c.lineTo(-3,2.5);c.fill()}
 }}
 c.restore()
}
function pick(e){
let x=e.clientX*W/innerWidth,y=e.clientY*H/innerHeight
return tiles.findLast(t=>{let [a,b]=pos(t);return Math.abs(x-a)/25+Math.abs(y-b)/12<=1})||living().findLast(u=>{let [a,b]=pos(u.t);return Math.abs(x-a)<15&&y<b&&y>b-42})?.t}
function target(e){let x=e.clientX*W/innerWidth,y=e.clientY*H/innerHeight
return (mode&&living().findLast(u=>{let [a,b]=pos(u.t);return u.bad&&Math.abs(x-a)<14&&y<b&&y>b-40})?.t)||pick(e)}
cv.onpointermove=e=>{hover=target(e);cv.style.cursor=valid(hover)?'pointer':'default';if(active)hint()}
cv.onpointerleave=()=>{hover=null;if(active)hint()}
cv.onclick=e=>click(target(e))
function popup(title,body,restart=false){
let d=$('#modal');d.innerHTML='<h2>'+title+'</h2>'+body+'<p></p><button>'+(restart?'Rejouer':'Au combat')+'</button>'+(restart&&!end?'<button>Annuler</button>':'')
d.querySelector('button').onclick=()=>{d.close();if(restart){start();checkpoint()}}
if(restart&&!end)d.lastChild.onclick=()=>d.close()
d.oncancel=e=>{if(end)e.preventDefault()};d.showModal()}
$('#reset').onclick=()=>popup('Recommencer ?','La bataille en cours sera perdue.',true)
$('#help').onclick=()=>popup('Guide du combat',`<p><b>Déplacement</b> · Clique sur une case bleue pour avancer de 3 cases maximum, puis choisis une action et clique sur une cible rouge. Retour annule le déplacement. Frapper depuis une hauteur ajoute 8 dégâts.</p><p><b>Temps</b> · Les portraits avancent vers la droite. À la zone orange, le temps se fige pour ton choix. L’attaque touche au bout de la barre, même si sa cible se déplace.</p><p><b>Rupture</b> · Inflige 14 dégâts à 5 cases. Si l’ennemi charge encore (!) à l’impact, son attaque est annulée et son portrait recule.</p><p><b>Garde</b> · Divise les dégâts reçus par deux jusqu’au prochain tour et réduit l’attente.</p>`)
$('#sound').onclick=function(){muted=!muted;this.title=muted?'Activer le son':'Couper le son';this.classList.toggle('sel',!muted);beep(490)}
onkeydown=e=>{if(!$('#voyage').open&&!$('#modal').open&&['1','2','3','4'].includes(e.key))choose(+e.key-1)}
Promise.all([...sheets,scenery,sunset,stone].map(i=>i.decode())).then(()=>{
 styleUI();$("#style").disabled=false;$("#style").onclick=changeStyle;prepare();portraits();onresize=resize;start();resume();resize();requestAnimationFrame(frame)
})
let last=0
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')
const coarse=matchMedia('(pointer:coarse)').matches
function frame(now){
 requestAnimationFrame(frame)
 if(document.hidden||$('#modal').open||$('#voyage').open){last=now;return}
 if(now-last<(active&&!walk?40:coarse?31:15))return
 tick(Math.min(.06,(now-last)/1000));last=now;draw(clock)
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){checkpoint();audio?.suspend()}
 else{last=performance.now();if(!muted)audio?.resume()}
})
