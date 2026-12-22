let globe,globeSeed
function sky(){
 const {color,hue}=planet()
 glow(w*.2,h*.45,w*.72,'#0c405333')
 if(budget.detail){
  // A distant belt drifts more slowly than the playable mining grid.
  const span=w+180
  for(let i=0;i<55;i++){
   const x=((hash(i,337)*span-g.x*u*.085)%span+span)%span-90
   const y=h*.68-x*.31+(hash(i,338)-.5)*h*.29-g.y*u*.06
   const r=1+hash(i,339)**4*13
   poly('#14243299',x-r,y,x-r*.35,y-r*.7,x+r*.67,y-r*.5,x+r,y+r*.3,x,y+r*.56)
   line(x-r,y,x-r*.35,y-r*.7,'#49758480',.55)
  }
 }
 const R=Math.min(w*.37,h*.23),x=w*.88-g.x*u*.025,y=h*.23-g.y*u*.025
 glow(x,y,R*1.65,color+'36')
 if(!globe||globeSeed!==g.seed){
  globeSeed=g.seed
  globe=document.createElement('canvas');globe.width=globe.height=budget.detail>=2?1024:512
  const p=globe.getContext('2d')
  p.scale(globe.width/512,globe.width/512)
  p.translate(256,256);p.beginPath();p.arc(0,0,254,0,tau);p.clip();p.rotate(-.43)
  p.fillStyle='hsl('+hue+',65%,34%)';p.fillRect(-256,-256,512,512)
  for(let i=0;i<3200;i++){
   const a=hash(i,6)*512-256,b=hash(i,7)*512-256
   p.fillStyle=hash(i,12)>.45?'#f8eaca22':'#160d272a'
   p.beginPath();p.ellipse(a,b+sin(a*.027+b*.036)*14,hash(i,36)*48,hash(i,13)*6,0,0,tau);p.fill()
  }
  const shade=p.createRadialGradient(98,81,120,98,81,376)
  shade.addColorStop(0,'#030810');shade.addColorStop(.76,'#050918e8');shade.addColorStop(.97,'#130d2855');shade.addColorStop(1,'#ffefeabb')
  p.fillStyle=shade;p.fillRect(-380,-380,760,760)
  p.strokeStyle=color+'88';p.lineWidth=4
  p.beginPath();p.arc(0,0,254,0,tau);p.stroke()
 }
 function rings(start){
  c.save();c.translate(x,y);c.rotate(-.43)
  for(let j=0;j<24;j++){
   const r=R*(1.17+j*.028)
   c.strokeStyle=color+(j<4||j===16?'62':j===12||j===13?'08':'27')
   c.lineWidth=R*(.002+.008*hash(j,52))
   c.beginPath();c.ellipse(0,0,r,r*.19,0,start,start+Math.PI);c.stroke()
  }
  c.restore()
 }
 if(budget.detail>=2)rings(Math.PI)
 c.drawImage(globe,x-R,y-R,2*R,2*R)
 if(budget.detail>=2)rings(0)
}
function shadows(X,Y){
 glow(0,0,9,'#2083ac48')
 if(beam)glow(beam[0]-g.x,beam[1]-g.y,6,'#ff612b63')
 glow(-cos(angle),-sin(angle),drag?.moved?5:3,'#ff691951')
 c.beginPath()
 for(let x=floor(g.x-X);x<=g.x+X;x++)for(let y=floor(g.y-Y);y<=g.y+Y;y++){
  const a=x-g.x,b=y-g.y,d=hypot(a,b)
  if(d>8||d<.5||rock(x,y)<0)continue
  const dx=a/d,dy=b/d,l=1+4/d
  if(rock(round(x-dx),round(y-dy))>=0)continue
  c.moveTo(a-.54*dy,b+.54*dx);c.lineTo(a+.54*dy,b-.54*dx)
  c.lineTo((a+.54*dy)*l,(b-.54*dx)*l);c.lineTo((a-.54*dy)*l,(b+.54*dx)*l);c.closePath()
 }
 const shade=c.createRadialGradient(0,0,1,0,0,12)
 shade.addColorStop(0,'#00020af0');shade.addColorStop(1,'#01030a00')
 c.fillStyle=shade;c.fill()
}
function lighting(a,b,r,x,y){
 const d=hypot(a,b)
 if(d>5)return
 if(d<.1)return
 const dx=a/d,dy=b/d
 if(rock(round(x-dx),round(y-dy))>=0)return
 const col=dx*cos(angle)+dy*sin(angle)<-.45?'#ff8b38':'#7cfaff'
 glow(a-.45*dx,b-.45*dy,1.35,col+(d<3?'70':'38'))
 line(a-.4*dx-.28*dy,b-.4*dy+.28*dx,a-.45*dx+.26*dy,b-.45*dy-.26*dx,colors[r],.048)
}
function chassis(a,b,k,p){
 c.save();c.translate(a,b)
 const [x,y]=k.split(',').map(Number)
 for(const [i,j] of [[1,0],[0,1]]){
  const next=g.blocks[[x+i,y+j]]
  if(next&&!next.startsWith('ore')){
   line(0,0,i,j,'#647586',.53);line(0,0,i,j,'#ff963f',.09)
  }
 }
 if(p==='base'||p==='gate'){
  for(const s of [-1,1]){
   line(0,0,s,0,'#596a82',.25)
   for(let i=-1;i<=1;i++){
    line(.65*s,i*.37,1.35*s,i*.37,'#182539',.34)
    line(.67*s,i*.37,1.31*s,i*.37,'#42668a',.26)
    line(.74*s,i*.37,1.2*s,i*.37,'#76bddd',.035)
   }
  }
  circle(0,0,.7,'#192a3a');circle(0,0,.62,'#fe9039',.09)
 }
 c.restore()
}
function derelict(a,b){
 c.save();c.translate(a,b);c.rotate(-.6)
 glow(0,0,2.4,'#ff632b50')
 poly('#465466',-1,-.4,.48,-.4,.82,-.1,.23,.03,.5,.37,-1,.37)
 line(-.83,-.27,.45,-.27,'#f96d30',.14)
 for(let i=0;i<4;i++)line(-.86+i*.23,0,-.86+i*.23,.47,'#152131',.11)
 poly('#a95b37',.91,-.25,1.4,.08,.77,.34)
 circle(0,0,1.52+.08*sin(t*3),'#ffb068aa',.04)
 c.restore()
}
function cargo(){
 for(const f of g.loot){
  const x=f.x-g.x,y=f.y-g.y,col=colors[f.type]
  if(abs(x)>w/u||abs(y)>h/u)continue
  if(f.pulled)line(0,0,x,y,col+'66',.03)
  glow(x,y,.58,col+'88');poly(col,x-.17,y,x,y-.22,x+.18,y,x,y+.17)
 }
 for(const d of g.drones){
  const x=d.x-g.x,y=d.y-g.y
  glow(x,y,.64,'#64fffdaa');circle(x,y,.26,'#112334');line(x-.24,y,x+.24,y,'#cedee7',.18)
  circle(x,y,.12,colors[d.load]||'#ff9249')
 }
}
function equipment(){
 for(const side of [-1,1]){
  c.save();c.scale(side,1)
  for(const p of modulesList){
   if(!g[p])continue
   const [x,y]=mount(p)
   line(x*.56,y*.72,x,y,'#718697',.115)
   c.fillStyle='#192832';c.fillRect(x-.126,y-.184,.252,.368)
   if(p==='tank')line(x,y-.13,x,y+.13,'#c7ddd5',.16)
   if(p==='hangar')for(const f of [-1,1])line(x-.09,y+f*.08,x+.09,y+f*.08,'#ffb25d',.077)
   if(p==='tractor')circle(x,y,.115,'#54fcff',.065)
   if(p==='laser'){line(x,y+.08,x,y-.34,'#afc1cb',.12);circle(x,y-.34,.075,'#ff8b30')}
   if(p==='engine'){line(x,y-.1,x,y+.15,'#ff8028',.16);glow(x,y+.24,.45,'#ffbb51ce')}
  }
  c.restore()
 }
}

// Short-lived embers stay in belt coordinates when the pilot turns.
const wake=[]
let plumeClock=0
function power(){
 return auto?1:drag?.moved?Math.min(1,hypot(drag.dx,drag.dy)/48):0
}
function exhaust(dt){
 const thrust=power(),x=cos(angle),y=sin(angle)
 const modular=Object.keys(g.parts).length>0
 const span=modular?.24:.44,back=modular?.36:.56
 c.save();c.globalCompositeOperation='lighter'
 glow(-1.6*x,-1.6*y,thrust?6:3,thrust?'#ff76146e':'#f964182f')
 // Fixed emission rate in world coordinates keeps the two wakes continuous in turns.
 plumeClock=thrust?plumeClock+dt*[22,46,74,108][budget.detail]:0
 const count=floor(plumeClock)
 plumeClock-=count
 for(let j=0;j<count&&wake.length<[38,90,140,200][budget.detail];j++){
  for(const s of [-1,1]){
   const m=span*s,v=(4+Math.random()*6)*(.35+.65*thrust),lateral=m*(.5+Math.random()*2)
   const age=dt*j/count,vx=-v*x-y*lateral,vy=-v*y+x*lateral
   const life=.32+Math.random()*.54
   wake.push({x:g.x-back*x-y*m+(vx-g.vx)*age,y:g.y-back*y+x*m+(vy-g.vy)*age,vx,vy,life,max:life})
  }
 }
 for(let i=wake.length-1;i>=0;i--){
  const q=wake[i];q.life-=dt
  if(q.life<=0){wake.splice(i,1);continue}
  q.x+=q.vx*dt;q.y+=q.vy*dt
  const a=q.x-g.x,b=q.y-g.y,f=q.life/q.max
  c.globalAlpha=f
  line(a,b,a-q.vx*.028,b-q.vy*.028,f>.72?'#fffbd0':f>.36?'#ffb32a':'#fe5518',.027+.044*f)
  if(i%5===0&&budget.detail)glow(a,b,.72,'#ff63053f')
 }
 c.restore()
}
function fissures(a,b,x,y){
 const heat=Math.min(1,work)
 c.save();c.translate(a,b);c.globalCompositeOperation='lighter'
 glow(0,0,2.4,'#ff421c55')
 for(let j=0;j<7;j++){
  const phi=hash(x+j,y,43)*tau
  let px=0,py=0
  for(let n=1;n<5;n++){
   const k=phi+(hash(n,j,91)-.5)*.8,r=n*.14*(.35+heat*.65)
   const dx=r*cos(k),dy=r*sin(k)
   line(px,py,dx,dy,'#ff501b88',.075)
   line(px,py,dx,dy,'#ffce60',.023)
   px=dx;py=dy
  }
  const f=(t*2+j*.37)%1
  line(px+f*cos(phi),py+f*sin(phi),px+(f+.1)*cos(phi),py+(f+.1)*sin(phi),'#ffbd47',.03)
 }
 c.restore()
}

// Industrial decks use the same one-cell footprint as the construction grid.
function deck(a,b,k,p){
 c.save();c.translate(a,b)
 const steel='#94adbd',dark='#102032',amber='#ffb853',lit='#91fff5'
 if(p==='belt'){
  const [x,y]=k.split(',').map(Number)
  c.fillStyle=dark;c.fillRect(-.44,-.44,.88,.88)
  for(const [i,j] of [[1,0],[0,1],[-1,0],[0,-1]]){
   const next=g.blocks[[x+i,y+j]]
   if(!next||next.startsWith('ore'))continue
   c.save();c.rotate(atan2(j,i))
   for(const side of [-1,1]){
    line(0,side*.35,.51,side*.35,steel,.09)
    line(.12,side*.35,.32,side*.35,amber,.06)
   }
   for(let n=0;n<3;n++)line(.15+n*.15,-.29,.15+n*.15,.29,'#536a79',.08)
   c.restore()
  }
  circle(0,0,.24,'#0e1a2c')
  circle(0,0,.15,amber,.048)
  c.restore();return
 }
 if(rendered&&(p==='base'||p==='drill'||p==='mill'||p==='cell'||p==='panel')){
  if(p==='drill'&&(!signals.has(k)||signals.get(k).runs))c.rotate(t*2.4)
  miniature({base:4,drill:5,mill:6,cell:7,panel:1}[p],0,0,p==='base'?1.43:1.04)
  if(p==='base'){
   c.rotate(t*.55)
   for(const s of [-1,1]){
    circle(0,s*.65,.063,lit);glow(0,s*.65,.32,'#71ecffbb')
   }
  }else if(p==='mill'||p==='cell'){
   for(const x of [-.21,.21])glow(x,.18*sin(t*4),.37,p==='mill'?'#ff8b2da0':'#65fffba0')
  }
  c.restore()
  return
 }
 const slab=(x,y,w,h,tint)=>{c.fillStyle=tint;c.fillRect(x,y,w,h)}
 slab(-.47,-.46,.94,.94,dark)
 slab(-.43,-.43,.86,.08,steel);slab(-.43,.36,.86,.06,'#587386')
 for(const s of [-1,1]){
  slab(.37*s-.04,-.31,.08,.62,'#405973')
  slab(.37*s-.04,-.27,.08,.12,amber)
 }
 if(p==='base'){
  circle(0,0,.61,dark);circle(0,0,.57,steel,.06)
  for(let j=0;j<8;j++){
   c.rotate(PI/4)
   slab(-.12,-.59,.24,.14,j%2?'#6289a3':'#d6e0d9')
   slab(-.07,-.56,.14,.045,amber)
  }
  circle(0,0,.4,'#203c55')
  circle(0,0,.36,lit,.035)
  line(-.19,-.19,-.19,.19,'#eef4db',.07)
  line(.19,-.19,.19,.19,'#eef4db',.07)
  line(-.19,0,.19,0,'#eef4db',.07)
  c.rotate(t*.55)
  for(const s of [-1,1]){
   circle(0,s*.65,.063,lit);glow(0,s*.65,.32,'#71ecffbb')
  }
 }else if(p==='store'){
  const load=g.stock[k]?.reduce((sum,n)=>sum+n,0)||0
  for(let i=0;i<3;i++){
   slab(-.28,-.3+i*.21,.56,.18,i<load?amber:'#485970')
   slab(-.24,-.27+i*.21,.48,.04,i<load?'#fff09c':steel)
  }
 }else if(p==='drill'){
  circle(0,0,.35,steel,.06)
  c.rotate(t*2.4)
  for(let i=0;i<6;i++){
   c.rotate(PI/3);slab(.11,-.06,.22,.12,amber)
  }
  circle(0,0,.135,dark);circle(0,0,.07,lit)
 }else if(p==='mill'){
  for(const x of [-.16,.16]){
   slab(x-.105,-.34,.21,.64,'#b76b35')
   for(let j=0;j<4;j++)slab(x-.105,-.26+.14*j,.21,.06,steel)
   glow(x,.15,.38,'#ff6912bb')
   circle(x,.15,.072,'#ffe0a2')
  }
 }else if(p==='panel'){
  for(let i=0;i<3;i++)for(let j=0;j<4;j++){
   slab(-.32+i*.22,-.31+j*.16,.19,.13,'#3b68b6')
   slab(-.32+i*.22,-.31+j*.16,.19,.025,'#8ba9ff')
  }
 }else if(p==='gate'||p==='relay'){
  const color=p==='gate'?'#d099ff':lit
  circle(0,0,.32,color,.06);circle(0,0,.19+.05*sin(t*4),color,.032)
  c.rotate(t);slab(-.055,-.39,.11,.16,'white');slab(-.055,.23,.11,.16,'white')
 }else{
  c.fillStyle=lit;c.font='bold .62px sans-serif';c.textAlign='center';c.fillText(glyph[p],0,.21)
 }
 c.restore()
}

function drawTransfers(){
 c.save()
 c.globalCompositeOperation='lighter'
 for(const {path,type,source,start,belt} of transfers){
  const elapsed=t-start,col=colors[type]
  const duration=belt?1.95:2.7
  if(elapsed<0||elapsed>=duration)continue
  const [x,y]=path[0]
  if(source&&elapsed<.64){
   c.globalAlpha=1-elapsed/.64
   line(x-g.x,y-g.y,source[0]-g.x,source[1]-g.y,col,.085)
   glow(source[0]-g.x,source[1]-g.y,1,col+'bd')
  }
  if(path.length<2)continue
  c.globalAlpha=Math.min(1,(duration-elapsed)*3)
  const phase=elapsed/duration*(path.length-1)
  c.globalCompositeOperation='source-over'
  // Bound the drawing cost even for long chains of panels.
  for(let i=Math.max(1,Math.floor(phase)-6);i<Math.min(path.length,phase+8);i++){
   const [a,b]=path[i-1],[u,v]=path[i]
   line(a-g.x,b-g.y,u-g.x,v-g.y,'#08121ee6',.18)
   line(a-g.x,b-g.y,u-g.x,v-g.y,col,.063)
  }
  const j=Math.floor(phase),f=phase-j
  const X=path[j][0]*(1-f)+path[j+1][0]*f-g.x
  const Y=path[j][1]*(1-f)+path[j+1][1]*f-g.y
  circle(X,Y,.208,'#07111e')
  poly(col,X,Y-.172,X+.172,Y,X,Y+.172,X-.172,Y)
  circle(X,Y,.064,'#fff')
  c.globalCompositeOperation='lighter'
 }
 c.restore()
}
