const $=s=>document.querySelector(s), canvas=$('canvas')
let ctx=canvas.getContext('2d')
const {sin,cos,PI,min,max,hypot}=Math
const clip=(x,a,b)=>max(a,min(x,b)), now=Date.now()
const key='lab.miso.1', colors=['#ef614c','#42b9a2','#9691ec','#ffb82f']
const defaults={name:'Miso',food:72,rest:84,play:56,love:64,born:now,time:now,xp:0,collar:0,sleep:false}
function read(){
 try{
  const v=JSON.parse(localStorage.getItem(key))
  if(v&&Object.keys(defaults).every(k=>typeof v[k]===typeof defaults[k])&&colors[v.collar])return {...v,coat:v.coat==='ginger'?'ginger':'black'}
 }catch{}
 return {...defaults,coat:'black'}
}
let pet=read()
const level=()=>1+Math.floor(pet.xp/10)
const buttons=[...document.querySelectorAll('nav button')]
for(const [i,b] of buttons.entries()){
 const m=document.createElement('meter')
 m.max=100;m.setAttribute('aria-label',['Satiété','Jeu','Affection','Énergie'][i])
 b.append(m)
}
let messageUntil=0
function say(text,seconds=3){
 $('#hint').textContent=text
 $('#hint').style.opacity=1
 messageUntil=Date.now()+seconds*1000
}
function refresh(){
 showCoat()
 for(const b of buttons)b.querySelector('meter').value=pet[b.dataset.key]
 $('#title strong').textContent=pet.name
 $('#diary b').textContent=level()
 $('[data-key=rest] span').textContent=pet.sleep?'Réveil':'Dodo'
 $('[data-key=rest]').setAttribute('aria-pressed',pet.sleep)
 $('[data-key=play]').setAttribute('aria-pressed',!!ball)
}
function update(){
 const t=Date.now(),h=clip((t-pet.time)/3600000,0,48)
 const nap=pet.sleep?min(h,(100-pet.rest)/180):0
 pet.rest=clip(pet.rest+nap*180-(h-nap)*5,0,100)
 if(nap<h)pet.sleep=false
 for(const [k,rate] of Object.entries({food:7,play:5,love:4}))pet[k]=clip(pet[k]-rate*h,0,100)
 pet.time=t
 refresh()
}
function save(){
 try{localStorage.setItem(key,JSON.stringify(pet))}
 catch{$('small').textContent='Stockage indisponible. Partie temporaire.'}
}
function reward(k,n){
 const old=level()
 if(pet[k]<99)pet.xp++
 pet[k]=min(100,pet[k]+n)
 if(old!==level())say(level()<=4?'Un nouveau collier dans le carnet !':'Complicité · niveau '+level())
 refresh();save()
}
const modal=$('dialog')
function openBook(rename){
 update()
 $('#book').hidden=rename;$('#rename').hidden=!rename
 if(rename)$('input').value=pet.name
 else{
  const days=max(1,1+Math.floor((Date.now()-pet.born)/86400000))
  $('#age').textContent=pet.name+' · Jour '+days
  $('#bond').textContent='♥ Niveau '+level()+' · '+pet.xp%10+' / 10'
  $('#colors').replaceChildren(...colors.map((color,i)=>{
   const b=document.createElement('button')
   b.style.background=color;b.disabled=i>=level()
   b.textContent=b.disabled?'N'+(i+1):''
   b.setAttribute('aria-label',['Corail','Menthe','Lilas','Miel'][i])
   b.setAttribute('aria-pressed',i===pet.collar)
   b.onclick=()=>{pet.collar=i;save();openBook(false)}
   return b
  }))
 }
 if(!modal.open)modal.showModal()
 if(rename)$('input').select()
}
$('#title').onclick=()=>openBook(true)
$('#diary').onclick=()=>openBook(false)
$('#rename').onsubmit=e=>{
 e.preventDefault()
 pet.name=$('input').value.trim()||'Miso'
 refresh();save();modal.close()
}
let w,h,u,x,y,tx,ty,lookX,lookY,ball=null,drag=null,hearts=[],t=0,joy=0,meal=0,walk=0,catchTime=0
const ink='#070707',paper='#fffef9',gold='#ffb91e'
function path(d,fill,stroke,width=2){
 const p=new Path2D(d)
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
}
function oval(x,y,a,b,color,r=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,PI*2);ctx.fill()
}
function at(x,y,s,r=0){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(r)}
function end(){ctx.restore()}
let swipe=0,stride=0,run=0,facing=1,gaze=0,gazeY=0
function resize(){
 const old=w
 w=canvas.clientWidth;h=canvas.clientHeight;u=min(w/346,h/688,1.8)
 const ratio=min(2,devicePixelRatio)
 canvas.width=w*ratio;canvas.height=h*ratio
 ctx.scale(ratio,ratio);ctx.lineCap=ctx.lineJoin='round'
 x=tx=old?clip(x/old*w,88*u,w-88*u):w/2
 y=ty=h*.629;lookX=x;lookY=y-120*u
 ball=drag=null;refresh()
}
function yarn(a,b,size,angle){
 at(a,b,size)
 path('M7 11Q26 26 40 14T62 12',null,paper,8)
 path('M7 11Q26 26 40 14T62 12',null,'#d49109',3)
 ctx.rotate(angle)
 oval(0,0,24,24,paper);oval(0,0,21,21,gold)
 path('M-16 -12Q6-10 14 13M-18 -6Q2-5 9 17M-19 0Q-3 0 3 19M-17 6Q-10 6-4 18M-7-13L-1-19M0-10L8-17M6-6L14-13M11-1L18-8M15 5L19 0',null,'#ac7006',1.8)
 end()
}
const mix=(a,b,f)=>a+(b-a)*f
const smooth=x=>x*x*(3-2*x)
let nap=pet.sleep?1:0,wake=0,roll=0,reach=0,side=1,lastInput=0,shown
const coats=[...document.querySelectorAll('[data-coat]')]
function showCoat(){
 if(shown===pet.coat)return
 shown=pet.coat
 for(const b of coats)b.setAttribute('aria-pressed',b.dataset.coat===shown)
 document.body.classList.toggle('ginger',shown==='ginger')
 icons()
}
for(const b of coats)b.onclick=()=>{
 pet.coat=b.dataset.coat
 showCoat();save()
 say(pet.coat==='ginger'?'Roux tigré':'Noir de jais',1.5)
}
function paw(){
 side=-side
 swipe=.42
}
// Chaque pose déplace les mêmes points d'appui, de la sieste au galop.
function kitten({sleep=0,running=0,happy=false,eat=0,blink=false,dx=0,dy=0,phase=0,time=0,mini=false,swat=0,stretch=0,curl=0}){
 const orange=pet.coat==='ginger',coat=orange?'#ff9637':ink,stripe='#d8621b'
 const eyes=orange?'#321c14':gold
 const tuck=max(sleep,curl),r=running*(1-tuck),step=sin(phase)
 const breath=sin(time*2.7),gallop=ball&&!mini?r:0
 const bounce=r*5*Math.abs(step)+gallop*8*max(0,step)
 const hipX=18+23*r,hipY=-40-bounce-21*r-32*stretch+7*tuck
 const shoulder=-17-21*r-20*stretch
 const chest=mix(-76-bounce+10*r,-34,max(stretch,tuck))
 const hx=mix(shoulder+dx*11-r*23,-34,tuck)
 const hy=mix(-132+dy*7+breath*2+r*41-bounce,-39+2*breath,tuck)
         +stretch*69+eat*(65+sin(time*12)*5)+swat*14
 const tilt=.095+dx*.17+(happy?.2*sin(time*7):0)-eat*.35-tuck*.35
 const flick=max(0,cos(time*3))**20
 for(const edge of [true,false]){
  const paint=edge?paper:coat
  const shape=d=>path(d,paint,edge?paper:null,13)
  const line=(d,radius)=>path(d,null,paint,radius+(edge?13:0))
  // La pointe de la queue suit le bassin avec un déphasage progressif.
  const tail=new Path2D()
  let ax=hipX+14,ay=hipY+16
  tail.moveTo(ax,ay)
  for(let i=0;i<14;i++){
   const k=i/13
   const angle=mix(.56-1.09*k,-.22-2*k,max(r,stretch))
     +.34*sin(time*2-3*k)*k+.17*r*sin(phase-4*k)
   const bx=ax+7*cos(angle)*(1-tuck),by=ay+7*sin(angle)*(1-tuck)
   tail.lineTo(bx,by)
   ax=bx;ay=by
  }
  line(tail,15)
  if(orange&&!edge){
   ctx.setLineDash([6,12]);path(tail,null,stripe,15);ctx.setLineDash([])
  }
  for(const s of [-1,1]){
   const beat=phase+(s<0?PI:0)+.53
   const foot=hipX+s*10-8+r*26*sin(beat)
   const lift=max(0,cos(beat))*r*24
   line('M'+hipX+' '+hipY+'Q'+(foot+17)+' -33 '+foot+' '+(-8-lift),20)
  }
  // Dos et poitrail, la largeur se réduit pendant la course.
  line('M'+hipX+' '+hipY+' Q0 '+(hipY-14)+' '+shoulder+' '+chest,73-8*r)
  oval(hipX,hipY,42+(edge?6:0),39+(edge?6:0),paint)
  line('M'+shoulder+' '+chest+'L'+hx+' '+hy,61)
  if(orange&&!edge){
   at(hipX,hipY,1,r*.48)
   path('M-16-30Q-15-9 5-7Q-5-16-6-35 M4-36Q5-15 26-11Q17-20 14-34 M17 0Q25 12 39 10L40 2Z',stripe)
   end()
  }
  for(const s of [-1,1]){
   const beat=phase+(s>0?PI:0)
   const hit=s===side?swat:0
   const px=shoulder+s*13+sin(beat)*r*26-51*hit-44*stretch
   const py=-8-24*r*max(0,cos(beat))-hit*31
   line('M'+(shoulder+s*12)+' '+chest+'Q'+(px-11*hit)+' '+(py-15)+' '+px+' '+py,21)
   if(orange&&!edge&&!tuck)oval(px,py,10.5,8,'#ffe5be')
  }
  at(hx,hy,1-.225*tuck-.14*r,tilt)
  if(!edge&&!mini&&tuck<.65){
   path('M-31 34Q-1 48 30 33',null,colors[pet.collar],4)
   oval(0,43,5,5,gold)
  }
  const ear=(happy?12:pet.love<20&&!mini?8:0)+tuck*8
  shape('M-53 2 Q-56 -38 '+(-48-ear-flick*7)+' '+(-71+flick*8)+' Q'+(-47-ear)+' -79 -40 -72 L-13 -40 Q-8 -35 7 -39 L39 -75 Q45 -82 '+(48+ear)+' -72 Q58 -26 55 5 C53 54 -52 55 -53 2')
  if(!edge){
   if(orange){
    at(dx*5,-35,1)
    path('M-20-7Q-12 11-7 12L-11-3 M-4-3Q0 24 6-4 M13-8L9 11Q16 6 22-16',stripe)
    end()
    for(const s of [-1,1]){
     at(0,0,1);ctx.scale(s,1)
     path('M49 -7L36 -4L49 0M48 4L34 7L46 11M29-44L43-62L45-34Z',stripe)
     end()
    }
   }
   for(const s of [-1,1]){
    const ex=s*21+dx*12,ey=3+dy*9
    if(tuck>.5||happy||blink||stretch>.5){
     at(ex,ey,1)
     path(tuck>.5?'M-9 0Q0 7 9 0':'M-9 2Q0-8 9 2',null,eyes,mini?6:3.6)
     end()
    }else{
     const radius=13-3*max(0,s*dx)
     oval(ex,ey,radius,14,eyes)
     oval(ex+dx*1.6,ey+dy*1.5,radius-(mini?6:4),mini?8:10,coat)
    }
   }
  }
  end()
  if(!edge&&!tuck&&!running&&!stretch&&!swat){
   path('M-16 -46 Q-17 -22 -16 -7 M2 -18 Q6 -40 17 -38',null,orange?'#d56d23':'#292929',1.45)
  }
  if(!edge&&tuck>.55){
   line('M53 -29Q68 5 -19 -5',15)
   if(orange)path('M44-13l2 11M30-10l1 10M16-9v11',null,stripe,5)
  }
 }
}
function cat(){
 at(x,y,u)
 ctx.scale(facing,1)
 for(let i=0;i<8;i++)oval(8,3,95-i*7,11-i, 'rgba(0,0,0,.012)')
 const spin=1-roll
 const curl=roll>0?sin(PI*spin)**.55:0
 const stretch=sin(PI*wake)**2
 at(0,-62*curl,1,-2*PI*smooth(spin))
 ctx.translate(0,43*curl)
 kitten({sleep:smooth(nap),running:run,happy:joy>0,eat:clip(min(meal,1.55-meal)*6,0,1),
  blink:t%4.1<.13||pet.rest<25&&t%3<.8,stretch,curl,
  dx:gaze*facing,dy:gazeY,phase:stride,time:t,swat:reach})
 end()
 if(meal){
  path('M-72-23H-1L-10 0H-63Z',gold,paper,5)
  for(let i=0;i<meal*9;i++)oval((i%7-3)*8-36,-24-5*sin(i*7),5,4,ink)
 }
 end()
 if(nap>.8){
  ctx.fillStyle=ink;ctx.font='bold '+19*u+'px system-ui'
  ctx.fillText('z Z',x+35*u,y-(95+sin(t*2)*6)*u)
 }
}
function icons(){
 const main=ctx
 for(const b of buttons){
  const c=b.querySelector('canvas'),k=b.dataset.key
  c.width=320;c.height=276;ctx=c.getContext('2d')
  ctx.lineCap=ctx.lineJoin='round'
  at(158,225,.93)
  kitten({mini:true,sleep:k==='rest'?1:0,running:k==='play'?1:0,phase:1.04,eat:k==='food',happy:k==='love',swat:k==='play'?1:0})
  if(k==='play')yarn(-120,-27,1.4,0)
  if(k==='food')path('M-107 -29H-15L-27 4H-94Z',gold,paper,6)
  if(k==='love')path('M67-148C-10-194 52-240 67-198C86-239 143-190 67-148',gold,paper,6)
  if(k==='rest'){ctx.font='bold 54px system-ui';ctx.fillStyle=ink;ctx.fillText('z Z',2,-117)}
  end()
 }
 ctx=main
}
function heart(){
 hearts.push({x:x+(Math.random()-.5)*95*u,y:y-171*u,life:1})
}
function cuddle(){
 if(joy>.45)return
 say('Ron ron ron…',1.6);joy=1
 heart();reward('love',9)
}
function aim(a,b){
 lookX=a;lookY=b
 tx=clip(a,91*u,w-91*u);ty=clip(b,h*.49,h*.685)
}
function action(k){
 lastInput=t
 roll=wake=0
 update()
 if(k==='rest'){
  if(!pet.sleep&&pet.rest>=99)return say('Je suis en pleine forme !')
  pet.sleep=!pet.sleep;ball=null;meal=joy=0
  tx=x;ty=y
  say(pet.sleep?'Bonne sieste…':'Coucou !')
 }else{
  pet.sleep=false;nap=0
  if(k==='play'){
   meal=0
   ball=ball?null:{x:x>w/2?w*.18:w*.82,y:h*.66,vx:0,vy:0}
   if(ball){lookX=ball.x;lookY=ball.y;catchTime=t+1.6;say('Lance la pelote !')}
   else{tx=x;ty=y;say('Pause !')}
  }else{
   ball=null;tx=x;ty=y
   if(k==='food'){
    if(pet.food>97)say('J’ai le ventre plein !')
    else if(!meal){meal=1.55;say('Miam !',1.6);reward('food',28)}
   }else cuddle()
  }
 }
 refresh();save()
}
buttons.forEach(b=>b.onclick=()=>action(b.dataset.key))
canvas.onpointerdown=e=>{
 if(drag)return
 lastInput=t
 const a=e.clientX,b=e.clientY
 canvas.setPointerCapture(e.pointerId)
 if(!pet.sleep&&!ball&&hypot(a-w*.79,b-h*.736)<41*u){
  ball={x:a,y:b,vx:0,vy:0};refresh()
 }
 const kind=ball?'throw':hypot((a-x)*.86,b-y+108*u)<108*u?'stroke':'follow'
 drag={id:e.pointerId,x:a,y:b,stamp:e.timeStamp,kind,turns:0,sign:0}
 if(pet.sleep){action('rest');return}
 if(ball){Object.assign(ball,{x:a,y:b,vx:0,vy:0});lookX=a;lookY=b}
 else if(kind==='stroke')cuddle()
 else{paw();aim(a,b)}
}
canvas.onpointermove=e=>{
 const a=e.clientX,b=e.clientY
 lastInput=t
 if(!drag){
  if(e.pointerType==='mouse'&&!ball&&!pet.sleep&&!meal){
   lookX=a;lookY=b
   if(hypot(a-x,b-y+98*u)>130*u)aim(a,b)
  }
  return
 }
 if(e.pointerId!==drag.id||pet.sleep)return
 if(ball){
  const dt=max(12,e.timeStamp-drag.stamp)
  Object.assign(ball,{x:a,y:b,vx:clip((a-drag.x)*1000/dt,-1000,1000),vy:clip((b-drag.y)*1000/dt,-1000,1000)})
  lookX=a;lookY=b
 }else if(drag.kind==='stroke'&&hypot(a-x,b-y+100*u)<110*u){
  const shift=a-drag.x
  if(Math.abs(shift)>2*u){
   const sign=Math.sign(shift)
   if(drag.sign&&drag.sign!==sign&&e.timeStamp-drag.stamp<210)drag.turns++
   drag.sign=sign
   if(drag.turns>=3&&!roll&&!meal){roll=1;drag.turns=0;heart()}
  }
  cuddle()
 }
 else{drag.kind='follow';aim(a,b)}
 Object.assign(drag,{x:a,y:b,stamp:e.timeStamp})
}
canvas.onlostpointercapture=e=>{
 if(e.pointerId===drag?.id){
  if(ball&&e.timeStamp-drag.stamp>120)ball.vx=ball.vy=0
  drag=null;catchTime=t+.36
 }
}
function play(dt){
 if(!drag){
  if(ball.y<20*u){ball.y=20*u;ball.vy=Math.abs(ball.vy)*.38}
  ball.vy+=1350*u*dt
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt
  if(ball.x<22*u||ball.x>w-22*u){ball.x=clip(ball.x,22*u,w-22*u);ball.vx*=-.79}
  if(ball.y>h*.68){ball.y=h*.68;ball.vy*=-.58;ball.vx*=.88}
  if(t>catchTime)aim(ball.x,ball.y)
 }
 yarn(ball.x,ball.y,u,ball.x/28)
 if(!drag&&t>catchTime&&hypot(ball.x-x,ball.y-y+17*u)<102*u){
  paw();ball=null;joy=.8;heart();say('Attrapée !')
  pet.rest=max(0,pet.rest-2);reward('play',18)
 }
}
let previous=0
function animate(ms){
 requestAnimationFrame(animate)
 if(ms-previous<1000/45||modal.open)return
 const dt=min(.05,(ms-previous)*.001)
 previous=ms;t+=dt
 if(messageUntil&&Date.now()>messageUntil){
  $('#hint').style.opacity=0
  messageUntil=0
 }
 if(!drag&&!ball&&t-lastInput>4&&t%6<dt){
  lookX=x+sin(t*.72)*90*u
  lookY=y-(100+38*cos(t*.81))*u
 }
 const before=nap
 const idle=!drag&&!ball&&!meal&&t-lastInput>32
 nap=clip(nap+(pet.sleep||idle?1:-1)*dt*1.65,0,1)
 if(before>.01&&nap<=.01&&!ball&&!meal)wake=1
 wake=max(0,wake-dt*.83)
 roll=max(0,roll-dt*1.12)
 swipe=max(0,swipe-dt)
 reach=sin(PI*swipe/.42)**2
 joy=max(0,joy-dt);meal=max(0,meal-dt)
 const dist=hypot(tx-x,ty-y)
 walk=pet.sleep||meal||nap>.12||roll?0:min(1,dist/(24*u))
 if(walk){
  const step=min(1,(ball?420:280)*u*dt*walk/dist)
  x+=(tx-x)*step;y+=(ty-y)*step
  stride+=dist*step/(20*u)
  wake=0
 }
 ctx.clearRect(0,0,w,h)
 const lag=1-Math.exp(-dt*12)
 run+=(walk-run)*lag
 if(run<.01)run=0

 if(Math.abs(tx-x)>20*u)facing=tx<x?1:-1
 gaze+=(clip((lookX-x)/(90*u),-1,1)-gaze)*lag
 gazeY+=(clip((lookY-y+126*u)/(90*u),-1,1)-gazeY)*lag
 cat()
 if(ball)play(dt)
 else if(!pet.sleep)yarn(w*.79,h*.736,u*.87,-.16)
 hearts=hearts.filter(o=>o.life>0)
 for(const o of hearts){
  o.life-=dt;o.y-=60*dt*u
  at(o.x+sin(t*5)*5,o.y,u*min(1,max(.001,o.life*3)))
  path('M0 10 C-28-7-8-19 0-9 C9-19 28-7 0 10','#e45162','#fff4d9',2)
  end()
 }
}
addEventListener('resize',resize)
addEventListener('storage',e=>{if(e.key===key){pet=read();refresh()}})
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden)pet=read()
 update()
 if(document.hidden){drag=null;save()}
})
setInterval(()=>{if(!document.hidden){update();save()}},15000)
resize();update();save()
say(pet.sleep?'Encore cinq minutes…':pet.food<25?'Une petite bouchée ?':'Caresse-moi du bout du doigt',7)
requestAnimationFrame(animate)
