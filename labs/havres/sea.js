'use strict'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas')
const {sin,cos,hypot,floor,max,min,round}=Math,W=1200,H=800,bed=new Float32Array(W*H),trig=Float32Array.from({length:4096},(_,i)=>sin(i/652))
const p={x:164,y:213,a:.64,v:0,load:0},home=[111,202],crates=[[210,176],[342,185],[237,283],[387,280],[461,129],[654,271],[778,154],[953,330],[184,527],[550,608],[834,660],[1027,609]].map(([x,y])=>({x,y}))
let coin=0,level=1,t=0,last=0,full=true,goal=null,frame,ox=0,oy=0,trail=[],message='',until=0
const trade=[396,338]
const rigs={
 sloop:{turn:6.4,speed:49,capacity:0,length:.76,width:.78},
 brig:{turn:4.4,speed:42,capacity:1,length:1,width:1},
 galleon:{turn:2.86,speed:36,capacity:3,length:1.2,width:1.17}
}
let rig='brig',wind=.38,force=1,trim=0,efficiency=1
const capacity=()=>level+rigs[rig].capacity
let delivery=false
const keys=new Set(),saveKey='havres-1'
let snapshot={}
try{
 const s=JSON.parse(localStorage.getItem(saveKey))
 if(s&&Number.isInteger(s.coin)&&s.coin>=0&&s.level>=1&&s.level<=5){snapshot=s;coin=s.coin;level=s.level;if(Object.hasOwn(rigs,s.rig))rig=s.rig}
}catch{}
function save(){try{localStorage.setItem(saveKey,JSON.stringify({coin,level,rig,p,crates,t,full,delivery,...trip.log}))}catch{}}
const isles=[[46,188,47,80],[310,57,79,41],[501,338,95,52],[72,380,86,52],[570,36,49,74]]
const trip=voyage(snapshot,isles)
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
const idx=(x,y)=>min(H-1,max(0,floor(y)))*W+min(W-1,max(0,floor(x)))
const tide=()=>sin(t*.19)*.16
const depth=(x,y)=>tide()-bed[idx(x,y)]
// Shallow water delays each incoming crest. Navigation and spray share its height.
function wave(x,y){
 const shallow=max(0,1-depth(x,y))
 return max(0,cos(x*.085+y*.04+sin(y*.09)*.56-t*1.52-shallow*1.46))**10
}
const fleet=fleetAtSea(snapshot)
const voxel=window.THREE&&canvas.getContext('webgl2',{alpha:false,antialias:false})?createArchipelago(canvas):null
const ctx=voxel?null:canvas.getContext('2d')
function seaSurface(x,y){
 const d=min(1,max(0,depth(x,y)/.48))
 return tide()*6.5+d*d*(3-2*d)*((1+.64*trip.storm())*2.65*wave(x,y)+.48*sin(y*.26+x*.14-t*1.63)+.32*sin(x*.31-y*.18+t*1.9))
}
function resize(){
 if(voxel)return voxel.resize()
 const k=max(2,min(innerWidth/255,innerHeight/185))
 canvas.width=round(innerWidth/k);canvas.height=round(innerHeight/k)
 frame=ctx.createImageData(canvas.width,canvas.height)
}
onresize=resize;resize()
function aim(e){const q=voxel?voxel.point(e):[ox+e.clientX*canvas.width/innerWidth,oy+e.clientY*canvas.height/innerHeight];if(!fleet.place(q))goal=q;else canvas.releasePointerCapture(e.pointerId)}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);aim(e)}
canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId))aim(e)}
onkeydown=e=>{keys.add(e.key);if(e.key.startsWith('Arrow'))goal=null}
onkeyup=e=>keys.delete(e.key);onblur=()=>keys.clear()
$('sail').onclick=()=>{full=!full;$('sail').textContent=full?'Réduire la voile':'Hisser la voile'}
function report(text){message=text;until=t+3}
$('breeze').onclick=()=>$('quay').click()
$('boat').value=rig
$('boat').onchange=e=>{
 if(p.load>level+rigs[e.target.value].capacity){e.target.value=rig;$('balance').textContent='Livre les caisses avant de choisir une cale plus petite.';return}
 rig=e.target.value;save();balance()
}
$('autoTrim').onchange=()=>{$('trimBar').hidden=$('autoTrim').checked}
function balance(){
 $('balance').textContent='Quai niveau '+level+' · '+coin+' écus · Capacité '+capacity()+' caisses'
}
$('quay').onclick=()=>{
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
 const steering=x||y?[x,y]:goal&&[goal[0]-p.x,goal[1]-p.y]
 if(steering){
  const turn=Math.atan2(steering[1],steering[0])-p.a
  p.a+=Math.atan2(sin(turn),cos(turn))*min(1,dt*rigs[rig].turn*(trip.log.crew&1?1.32:1))
 }
 const crest=wave(p.x,p.y),d=depth(p.x,p.y)
 const storm=trip.storm()
 $('squall').style.opacity=storm
 if(storm)$('squall').style.backgroundPosition='0 0,'+round(t*185)+'px 0'
 wind=storm*.64*sin(t*1.3)+.38+sin(t*.084)*1.58+.35*sin(t*.23)
 force=storm*(.35+.23*sin(t*3))+.91+.16*sin(.36*t)+.06*cos(.94*t)
 const relative=wind-p.a,ideal=.95*sin(relative)
 trim+=(( $('autoTrim').checked?ideal:Number($('trim').value)*Math.PI/180)-trim)*min(1,dt*4)
 efficiency=(.37+.63*(.5+.5*cos(relative))**.45)*(.33+.67*max(0,cos(trim-ideal)))*force
 $('breeze').firstElementChild.style.transform='rotate('+wind+'rad)'
 $('breeze').lastElementChild.textContent=round(force*17)+' nd · '+round(efficiency*100)+' %'
 const drive=steering&&(x||y||hypot(...steering)>5)?rigs[rig].speed*efficiency*(full?1:.48):0
 const mass=1+p.load*.07+(rig==='galleon'?.28:0)
 p.v+=(drive*(1-.38*crest)-p.v)*dt*(drive?2.85:1.55)/mass
 const currentX=1.6*cos(p.y*.026+t*.08),currentY=1.3*sin(p.x*.031-t*.06)
 const slip=.09*force*p.v*sin(relative)
 const warning=fleet.step(dt)
 function drift(o,dx,dy){
  const a=min(W-14,max(14,o.x+dx)),b=min(H-14,max(14,o.y+dy))
  if(depth(a,b)>.08||depth(a,b)>depth(o.x,o.y)){o.x=a;o.y=b}
  else if(o===p&&drive){report('Haut-fond · Change de cap');p.v*=.62}
 }
 const leeway=storm*(trip.log.crew&2?3:9)*(full?1:.4)
 drift(p,dt*(p.v*cos(p.a)+currentX-slip*sin(p.a)+crest*6+leeway*cos(wind)),dt*(p.v*sin(p.a)+currentY+slip*cos(p.a)+crest*2+leeway*sin(wind)))
 trip.step(dt)
 for(const o of crates){
  const k=wave(o.x,o.y)
  drift(o,(currentX+k*9-1.6)*dt,(currentY+sin(t*.84+o.x)*2+k)*dt)
  if(!trip.log.cargo&&hypot(p.x-o.x,p.y-o.y)<15&&p.load<capacity()){
   p.load++;report('Caisse récupérée · Retour au quai')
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
 if(!trip.log.cargo&&!delivery&&p.load&&(hypot(p.x-home[0],p.y-home[1])<21||trip.log.docks.some(o=>!o.kind&&hypot(p.x-o.x,p.y-o.y)<18))){
  coin+=p.load*2;report('Livraison · +'+(p.load*2)+' écus');p.load=0;save()
 }
 if(p.v>4)for(const s of [-1,1])trail.push({x:p.x-12*rigs[rig].length*cos(p.a),y:p.y-12*rigs[rig].length*sin(p.a),a:p.a+s*1.85,t})
 trail=trail.filter(q=>t-q.t<3.6)
 $('stock').textContent=p.load+'/'+capacity()+[' caisses',' sel',' salaisons'][trip.log.cargo]+' · '+coin+' écus'
 $('guide').textContent=t<until?message:warning?warning:storm>.26?'Grain · Réduis la voile':trip.log.cargo===1?'Sel → Alizés':trip.log.cargo===2?'Salaisons → Crique':trip.log.pin>=0?'Cap sur '+trip.names[trip.log.pin]:!goal&&!x&&!y?'Touche la mer pour naviguer':(d<.22?'Petits fonds':cos(t*.19)>0?'Marée montante':'Marée descendante')+' · '+(p.load?delivery?'Rejoins la Crique':'Rejoins le quai':'Cherche une caisse dorée')
}
function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(round(x),round(y),round(w),round(h))}
function paint(){
 const opponent=fleet.battle.target
 const target=p.load?(delivery?trade:home):crates.reduce((a,b)=>hypot(a.x-p.x,a.y-p.y)<hypot(b.x-p.x,b.y-p.y)?a:b)
 const pin=opponent?[opponent.x,opponent.y]:trip.ports[trip.log.pin]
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
   a[i]=(green?69:246)+noise;a[i+1]=(green?140:206)+noise;a[i+2]=(green?82:125)+noise
  }else{
   const b=min(1,d*.82),phase=x*.085+y*.04+trig[(y*59)&4095]*.56-t*1.52-max(0,1-d)*1.46
   const c=max(0,trig[((phase+1.57)*652)&4095]),c2=c*c,c4=c2*c2,q=c4*c4*c2
   const spark=trig[((y*.56+x*.17+t*2+trig[(x*463)&4095])*652)&4095]
   const glow=(d<.06||q>.92&&spark>.36?125:0)+q*38+spark*5+noise*.33
   a[i]=12+glow+102*(1-b)**3;a[i+1]=111+99*(1-b)+glow;a[i+2]=148+37*(1-b)+glow
  }
  a[i+3]=255
 }
 ctx.putImageData(frame,0,0)
 ctx.save();ctx.translate(-ox,-oy)
 for(const [u,v,r] of isles)for(let i=0;i<min(19,r*.55);i++){
  const x=u+cos(i*4.7)*i*1.4,y=v+sin(i*4.7)*i
  rect('#155745',x-4,y,8,3);rect('#603528',x,y-6,2,8)
  for(let k=0;k<6;k++)for(let j=0;j<7;j++){
   const a=k*1.04+i
   rect(j<3?'#a0bd43':j<5?'#4c9933':'#176344',x+j*cos(a),y-6+j*sin(a)*.67+(j-3)**2*.27,3,2)
  }
 }
 for(const o of fleet.ships)if(!o.base||trip.log.raids&&!(o.away>t)){
  rect('#5b3727',o.x-8,o.y-2,16,5);rect(o.base?'#d12c35':'#fff4bf',o.x-4,o.y-12,9,10)
 }
 for(const o of trip.log.docks)rect(['#9b5424','#d9974a','#fff2c6'][o.kind],o.x-5,o.y-6,10,12)
 for(const [x,y] of trip.ports.slice(3)){
  rect('#925534',x-6,y-38,12,39);rect('#fcd283',x-10,y-49,20,16);rect('#b14130',x-11,y-53,22,6)
 }
 for(const q of fleet.battle.fx)rect('#fff4be',q.x-2,q.y-2,5,5)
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
  const f=t-q.t;ctx.globalAlpha=(1-f/3.6)*.72
  rect('#daffff',q.x+cos(q.a)*f*9,q.y+sin(q.a)*f*9,2,2)
 }
 ctx.globalAlpha=1
 if(goal){ctx.strokeStyle='#ffffffaa';ctx.beginPath();ctx.arc(...goal,5,0,6.29);ctx.stroke()}
 ctx.translate(round(p.x),round(p.y-3*wave(p.x,p.y)));ctx.rotate(p.a);ctx.scale(rigs[rig].length,rigs[rig].width)
 for(let i=-19;i<=21;i++){
  const r=min(10,12-Math.abs(i)*.27,21-i)
  rect('#07324788',i+4,4-r,1,2*r)
  if(i>10)for(const d of [-1,1])rect('#a6fff5',i,d*r,2,2)
 }

 for(let i=-16;i<20;i++){
  const r=min(8,10-Math.abs(i)*.27,20-i)
  rect('#4e3130',i,-r,1,2*r);rect('#d88434',i,-r+2,1,2*r-4)
 }
 rect('#603730',-19,-1,41,2)
 for(const d of [-1,1]){
  rect('#fcd67d',-13,d*7,23,1)
  for(let i=-12;i<12;i+=4)rect('#492628',i,d*6,2,2)
 }
 for(const x of rig==='sloop'?[2]:rig==='brig'?[2,12]:[-10,2,12]){
  ctx.save();ctx.translate(x,0);ctx.rotate(trim);ctx.translate(-x,0)
  const r=x===2?14:9
  for(let j=-r;j<=r;j++){
   const k=x+2-(j/r)**2*3
   rect('#593730',x-2,j,2,1);rect('#733525',k-4,j,9,1);rect('#cf8e54',k-3,j,8,1);rect(j%5?'#fff4cb':'#edd7a5',k-2,j,full?6:3,1)
  }
  rect('#743932',x,-r-1,2,2*r+2);ctx.restore()
 }
 rect('#583325',-22,-1,45,2)
 for(let j=0;j<10;j++)rect(j<6?'#b81f23':'#ff5332',j-24,-4+sin(t*6+j*.61)*1.5,1,5)
 rect('#ffa23d',-2,-2,4,4)
 ctx.restore()
 ctx.save();ctx.translate(w/2+cos(dir)*34,h/2+sin(dir)*34);ctx.rotate(dir)
 for(let i=0;i<6;i++)rect('#ffe589',i,i-5,1,11-i*2)
 ctx.restore()
}

function loop(now){
 requestAnimationFrame(loop)
 if(now-last<32||document.hidden)return
 const dt=min(.08,(now-last)/1000);last=now
 if(!$('port').open&&!$('atlas').open){simulate(dt);paint()}
}
requestAnimationFrame(loop)

$('keepPhoto').onclick=e=>{paint();labAlbum(e.currentTarget,canvas,'Havres')}
