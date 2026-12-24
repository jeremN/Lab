const $=s=>document.querySelector(s)
const garden=$('main'),set=$('#set'),canvas=$('canvas'),ctx=canvas.getContext('2d')
const enter=$('#enter'),hint=$('#hint'),stick=$('#stick'),clock=$('#clock')
const stops=[...document.querySelectorAll('nav a')].map((link,i)=>({link,x:6*(i-1),name:link.textContent}))
const {sin,cos,abs,min,max,hypot,PI}=Math
const clamp=(x,a,b)=>max(a,min(x,b))
const path=x=>-2.05+.31*cos(.96*x)+.27*sin(x*1.18)
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
let x=0,y=path(0),cx=0,cy=0,scale,w,h,dpr,route=[],near=null,drag=null,dx=0,dy=0
let dark=false,moving=false,step=0,face=0,started=false
const keys=new Set()
function resize(){
 w=innerWidth;h=innerHeight;dpr=min(devicePixelRatio,2,Math.sqrt(3200000/(w*h)))
 canvas.width=w*dpr;canvas.height=h*dpr
 ctx.setTransform(dpr,0,0,dpr,0,0)
 scale=max(w/19.95,h/11.9)
 set.style.width=21*scale+'px';set.style.height=13.125*scale+'px'
 camera()
}
// Orthographic projection shared with quartier.py. Y is ground depth, Z altitude.
function camera(){
 cx=clamp(w/2-scale*x,w-10.5*scale,10.5*scale)
 cy=clamp(h*.61+scale*.54*y,h-(6.5625-.744)*scale,(6.5625+.744)*scale)
 set.style.transform='translate3d('+(cx-10.5*scale)+'px,'+(cy-7.3065*scale)+'px,0)'
}
function project(a,b,z=0){return [cx+a*scale,cy-(.54*b+.84167*z)*scale]}
addEventListener('resize',resize)
resize()
function select(stop){
 started=true
 keys.clear()
 route=[{x,y:path(x)}]
 const n=Math.ceil(abs(x-stop.x)*3)
 for(let i=1;i<=n;i++){
  const u=x+(stop.x-x)*i/n
  route.push({x:u,y:path(u)})
 }
 route.push({x:stop.x,y:-.18})
}
for(const stop of stops){
 stop.link.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!$('#day').naturalWidth)return
  e.preventDefault()
  if(stop===near&&!route.length)enter.click()
  else select(stop)
 }
}
function arrive(){
 const target=stops.find(s=>abs(x-s.x)<.91&&y>-.98)
 if(target!==near){
  near=target
  enter.hidden=!near
  if(near){
   enter.href=near.link.href
   enter.textContent='Entrer dans '+near.name+'  →'
  }
 }
 const active=route.length?route.at(-1).x:near?.x
 if(arrive.active===active&&arrive.started===started)return
 arrive.active=active;arrive.started=started
 for(const s of stops){
  if(active===s.x)s.link.setAttribute('aria-current','location')
  else s.link.removeAttribute('aria-current')
 }
 hint.hidden=started||!!near
}
function remember(){
 try{sessionStorage.setItem('alcove-place',JSON.stringify({x,y,dark}))}catch{}
}
addEventListener('pagehide',remember)
function light(n){
 dark=n
 document.body.classList.toggle('dusk',n)
 clock.title=n?'Revenir au jour':'Passer à la nuit'
 clock.setAttribute('aria-label',clock.title)
}
clock.onclick=()=>{light(!dark);remember()}
$('#night').onerror=()=>{light(false);clock.hidden=true}
$('#night').src='veille.webp'
try{
 const p=JSON.parse(sessionStorage.getItem('alcove-place'))
 if(p&&Number.isFinite(p.x)&&Number.isFinite(p.y)){
  x=clamp(p.x,-7.42,8.15);y=clamp(p.y,-5.22,-.12)
  light(!!p.dark);camera()
 }
}catch{}
const controls={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,-1],ArrowUp:[0,1],q:[-1,0],a:[-1,0],d:[1,0],z:[0,1],w:[0,1],s:[0,-1]}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey)return
 if(e.key==='Enter'&&near&&document.activeElement===document.body)enter.click()
 if(!Object.hasOwn(controls,e.key))return
 e.preventDefault();route=[];started=true;keys.add(e.key)
})
addEventListener('keyup',e=>keys.delete(e.key))
function release(){drag=null;dx=dy=0;stick.hidden=true}
addEventListener('blur',()=>{keys.clear();release()})
addEventListener('pageshow',()=>{release();keys.clear();resize()})
garden.onpointerdown=e=>{
 if(drag||e.button!==0)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY}
 garden.setPointerCapture(e.pointerId)
 keys.clear();route=[]
}
garden.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return
 const a=e.clientX-drag.x,b=e.clientY-drag.y,r=hypot(a,b)
 if(r<6&&!drag.walk)return
 started=drag.walk=true
 dx=a/max(36,r);dy=-b/max(36,r)
 stick.hidden=false;stick.style.left=drag.x+'px';stick.style.top=drag.y+'px'
 stick.firstElementChild.style.transform='translate('+dx*35+'px,'+dy*35+'px)'
}
garden.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(!drag.walk){
  const u=(e.clientX-cx)/scale,v=(cy-e.clientY)/scale
  const stop=stops.find(s=>abs(s.x-u)<2.13&&v>-.3&&v<5.5)
  if(stop&&stop===near&&!route.length)enter.click()
  else if(stop)select(stop)
  else{
   started=true
   route=y>-1.29?[{x,y:-1.45}]:[]
   route.push({x:clamp(u,-7.42,8.15),y:clamp(v/.54,-5.22,-1.34)})
  }
 }
 release()
}
garden.onlostpointercapture=garden.onpointercancel=release
function walk(dt){
 let u=dx,v=dy
 for(const k of keys){u+=controls[k][0];v+=controls[k][1]}
 const speed=dt*4.24
 let norm=max(1,hypot(u,v))
 if(route.length){
  const target=route[0];u=target.x-x;v=target.y-y
  norm=max(speed,hypot(u,v),.0001)
  if(norm<=speed)route.shift()
 }
 const old=x,prev=y
 x=clamp(x+speed*u/norm,-7.42,8.15)
 const lane=stops.some(s=>abs(s.x-x)<.86)
 if(!lane&&y>-1.29){x=old;v=min(v,-.72*norm)}
 y=clamp(y+speed*v/norm,-5.22,lane?-.12:-1.29)
 if(route.length&&x===old&&prev===y&&norm>speed)route=[]
 moving=hypot(old-x,prev-y)>.0001
 if(moving){step+=dt*13;face=clamp(u/norm,-1,1);camera()}
 arrive()
}
function oval(a,b,r,s,color,angle=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(a,b,r,s,angle,0,PI*2);ctx.fill()
}
function glow(a,b,r,color){
 const g=ctx.createRadialGradient(a,b,0,a,b,r)
 g.addColorStop(0,color);g.addColorStop(1,'transparent')
 oval(a,b,r,r,g)
}
function pilgrim(t){
 const [a,b]=project(x,y)
 ctx.save();ctx.translate(a,b);ctx.scale(scale/100,scale/100)
 const stride=moving?sin(step):0
 oval(6,1,39,12,'#46220b36');oval(0,0,23,7,'#3b1a0a54')
 ctx.translate(0,-abs(stride)*6)
 ctx.rotate(stride*.062)
 for(const s of [-1,1])oval(s*12,-6-s*stride*6,10,7,'#683a24')
 oval(-face*27,-32,7,18,'#b33a20',face*.6)
 const body=ctx.createRadialGradient(-13,-49,3,3,-33,39)
 body.addColorStop(0,'#fffcef');body.addColorStop(.71,'#ffe6ad');body.addColorStop(1,'#c48551')
 oval(0,-34,29,32,body)
 oval(0,-27,30,7,'#b82f16');oval(0,-30,30,6,'#f95826')
 for(const s of [-1,1]){
  oval(s*26,-19+stride*s*5,7,10,'#ffe0ab',s*.34)
  oval(s*10+face*9,-42,2.4,sin(t*1.77)>.989?.6:4,'#352118')
  oval(s*16+face*7,-36,4,2.4,'#ffb27b')
 }
 oval(0,-57,32,7,'#725423')
 oval(0,-60,32,7,'#aac63c')
 oval(0,-62,21,12,'#7fa133')
 oval(-6,-68,12,4,'#adc94c')
 oval(8,-79,12,5,'#608c30',-.62)
 oval(-6,-78,9,4,'#a4ca45',.57)
 if(dark){ctx.globalCompositeOperation='source-atop';oval(0,-43,45,56,'#16285e50')}
 ctx.restore()
}
function animate(t){
 ctx.clearRect(0,0,w,h)
 if(!reduced){
  // Glints on the water follow the same shore as the Blender model.
  for(let i=0;i<40;i++){
   const k=i*1.482%14-7
   const [u,v]=project(-9.57+.55*cos(k*1.35)+.14*sin(k*3)+.68*sin(i*12.7+t*.54),k)
   const f=max(0,sin(i*3.4+t*2))
   oval(u,v,scale*f*.12,1.3*f,dark?'#6caddc':'#ffffe8')
  }
  for(const [a,b] of [[-2.7,-.72],[2.5,-2.6],[5,-3.6]]){
   const [u,v]=project(a+.64*sin(t*.71+a),b+.25*sin(t*1.25),.8+.28*cos(t*1.59+b))
   const r=scale*.06
   for(const s of [-1,1])oval(u+s*r*.69,v,r,r*(.24+.66*abs(cos(t*10))),dark?'#f7d556':'#ffe6a1',s*.69)
  }
  const [a,b]=project(1.122,3.17,4.76)
  for(let i=0;i<6;i++){
   const k=(t*.28+i/6)%1,r=scale*(.065+k*.149)
   oval(a+(k*.85+.091*sin(k*11))*scale,b-k*scale*1.52,r,r,'rgba(255,251,222,'+(.61*(1-k))+')')
  }
  for(let i=0;i<46;i++){
   const [u,v]=project(8*sin(i*27)+.35*sin(t*.71+i),5*cos(i*15)+.36*sin(t+i),.63+.5*cos(t+i))
   const f=.5+.5*sin(t*1.6+i)
   if(dark)glow(u,v,10*f+.1,'#ffe634a8')
   oval(u,v,2*f,2*f,dark?'#fffb86':'#fffad3ab')
  }
 }
 if(dark){
  for(const a of [-3.34,-1.93,1.979,3.97,7.948]){
   const [u,v]=project(a,path(a)+.892,1.34)
   glow(u,v,scale*(.58+.04*sin(t*4+a)),'#ffbd3977')
  }
 }
 if(route.length){
  const goal=route.at(-1),[u,v]=project(goal.x,goal.y)
  ctx.strokeStyle='#fff9ce';ctx.lineWidth=2;ctx.beginPath()
  ctx.ellipse(u,v,scale*.37,scale*.18,0,0,PI*2);ctx.stroke()
 }
 pilgrim(t)
}
let last=0
function frame(ms){
 requestAnimationFrame(frame)
 if(document.hidden||ms-last<1000/(moving||route.length||keys.size||drag?60:25)-1)return
 const dt=min(.055,(ms-last)/1000);last=ms
 walk(dt);animate(reduced?0:ms/1000)
}
requestAnimationFrame(frame)
