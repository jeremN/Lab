import {cycle,pawPosition,bend} from './gait.js?v=13'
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
 const p=typeof d==='string'?new Path2D(d):d
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
}
function oval(x,y,a,b,color,r=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,PI*2);ctx.fill()
}
function at(x,y,s,r=0){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(r)}
function end(){ctx.restore()}
let turn=1,pace=0,swipe=0,stride=0,run=0,facing=1,gaze=0,gazeY=0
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
// Tracés en coordonnées locales. Le pavillon et son motif partagent le
// même pivot et la même matrice, y compris dans les quatre miniatures.
const faceShape=new Path2D('M-54 1C-54-35-33-38 0-38S54-35 54 1C54 53-54 53-54 1Z')
const earShape=new Path2D('M-29 1L6-45Q11-51 13-42Q20-13 18 19L-16 21Z')
const earPatch=new Path2D('M-8-12L7-34Q10-24 10-10Z')
function ears(angle,paint,edge,orange,stripe){
 for(const s of [-1,1]){
  ctx.save()
  ctx.scale(s,1)
  at(35,-28,1,angle)
  if(edge){
   ctx.lineWidth=13;ctx.strokeStyle=paper;ctx.stroke(earShape)
  }
  ctx.fillStyle=paint;ctx.fill(earShape)
  if(orange&&!edge){ctx.fillStyle=stripe;ctx.fill(earPatch)}
  end();end()
 }
}
let affection=0,bite=0,standing=0,settleAt=0
// Chaque pose déplace les mêmes points d'appui, de la sieste au galop.
function kitten({sleep=0,running=0,happy=0,eat=0,blink=false,dx=0,dy=0,phase=0,time=0,mini=false,swat=0,stretch=0,curl=0,view=1,stance=running}){
 const orange=pet.coat==='ginger',coat=orange?'#ff9637':ink,stripe='#d8621b'
 const eyes=orange?'#321c14':gold
 const tuck=max(sleep,curl)
 const crouch=(1-tuck)*max(stretch,eat)
 const r=stance*(1-tuck)*(1-crouch)
 const motion=min(r,running)
 const breath=sin(time*2.7),sprint=mini?0:pace
 const weight=cos(phase*2-.45),rollHip=motion*1.6*sin(phase)
 const rise=sin(phase-.61)*motion*sprint
 // Le bassin se lève avant que les pattes s'allongent. Le museau
 // s'avance avec le poitrail quand le chat se penche vers le bol.
 const seated=1-r
 const hipX=(15+29*r+12*crouch+3*rise)*view
 const hipY=mix(-34,-66,r)+motion*2*weight-27*stretch*(1-tuck)-6*rise
 const shoulder=(-16-22*r-20*crouch-4*rise)*view
 const chest=mix(-75+r*8-motion*2.4*weight+4*rise,-36,max(tuck,crouch))+breath*1.3
 const hx=mix(shoulder+(6*seated-23*r-14*crouch)*view+dx*6,-34*view,tuck)
 const hy=mix(chest-58+dy*5+breath+r*21-motion*1.4*weight,
              -45+breath+eat*3*sin(time*12),max(tuck,crouch))+swat*7
 const tilt=(.038+happy*.13*sin(time*6)-eat*.22-tuck*.29)*view+dx*.115
 const flick=mini?0:max(0,cos(time*2.35+PI))**32
 const earAngle=.095*tuck+.115*happy+.075*flick+.036*r
 // Mêmes arcs cubiques en appui, en extension et au repos. Les tangentes
 // de la nuque et du flanc se rejoignent sans angle au niveau du bassin.
 const lengthen=max(r,crouch,tuck)
 const width=34+3*seated
 const rump=hipX+width,belly=hipY+32
 const spineX=mix(hx+25,hipX-13,lengthen)
 const spineY=mix(hy+29,hipY-37-2*rise,lengthen)
 const slope=(1-lengthen)*31
 const torso=new Path2D()
 torso.moveTo(hx-29,hy)
 torso.quadraticCurveTo(hx,hy-19,hx+23,hy)
 torso.bezierCurveTo(hx+25,mix(hy+11,chest-36,lengthen),spineX-22*lengthen,spineY-slope*.46,spineX,spineY)
 torso.bezierCurveTo(spineX+28*lengthen,spineY+slope,rump,hipY-30,rump,hipY)
 torso.bezierCurveTo(rump,hipY+25,hipX+21,belly,hipX,belly)
 const low=mix(-13,chest+30,lengthen)
 torso.bezierCurveTo(hipX-24,belly,shoulder+21,low,shoulder,low)
 torso.bezierCurveTo(shoulder-32,low,shoulder-35,chest+7,hx-29,hy)
 torso.closePath()
 const legs=[]
 for(const front of [false,true])for(const s of [-1,1]){
  const gait=pawPosition(phase,front,s,sprint)
  const hit=front&&s===side?swat*(1-motion*.65):0
  const spread=s*(14-9*r*view)
  const rootX=(front?shoulder:hipX)+spread*.7
  const rootY=(front?chest:hipY)+s*rollHip+4
  const planted=front?shoulder+(4*rise-3)*view:hipX+(9*(1-r)-3*rise)*view
  const px=planted+spread+(gait.x*motion-52*hit-(front?43*stretch:0))*view
  const py=-8-gait.lift*motion-32*hit+(s-1)*2*r
  const ankleX=px+(front?2:7)*view*r
  const ankleY=py-(front?5:12)*r
  const [kx,ky]=bend(rootX,rootY,ankleX,ankleY,front)
  // En position assise les avant-bras restent droits et la cuisse
  // se replie le long du ventre, avec le jarret sous la hanche.
  const bent=front?max(r,stretch,hit):r
  const jointX=mix((rootX+ankleX)/2,kx,view*bent*(front?.46:.59))
  const jointY=clip(ky,rootY+(ankleY-rootY)*.35,rootY+(ankleY-rootY)*.65)
  const leg=new Path2D()
  leg.moveTo(rootX,rootY)
  leg.quadraticCurveTo(2*jointX-(rootX+ankleX)*.5,2*jointY-(rootY+ankleY)*.5,ankleX,ankleY)
  leg.quadraticCurveTo(px+3*view,py,px-3*view,py)
  const thigh=new Path2D()
  thigh.moveTo(rootX,rootY)
  thigh.quadraticCurveTo(jointX-4*view,jointY-6,jointX,jointY)
  legs.push({front,s,px,py,leg,thigh})
 }
 for(const edge of [true,false]){
  const paint=edge?paper:coat
  const shape=d=>path(d,paint,edge?paper:null,13)
  const line=(d,radius)=>path(d,null,paint,radius+(edge?13:0))
  const tail=new Path2D()
  let ax=hipX+21*view,ay=hipY+18-28*r
  tail.moveTo(ax,ay)
  for(let i=0;i<18;i++){
   const k=i/17
   const angle=mix(.37-.81*k,-.65-1.46*k,max(r,stretch))
     +.35*sin(time*2-3*k)*k+.15*motion*sin(phase-4*k)+.52*sprint*motion
   ax+=5.8*cos(angle)*(1-tuck)*view
   ay+=5.8*sin(angle)*(1-tuck)*view
   tail.lineTo(ax,ay)
  }
  line(tail,15)
  if(orange&&!edge){
   ctx.setLineDash([6,12]);path(tail,null,stripe,15);ctx.setLineDash([])
  }
  for(const leg of legs){
   if(edge||leg.s<0)line(leg.leg,19)
   if(!leg.front)line(leg.thigh,28-4*r)
  }
  shape(torso)
  if(orange&&!edge){
   ctx.save();ctx.clip(torso)
   at(hipX+6*seated,hipY-2*seated,1,.12*r+rollHip*.025)
   path('M-25-49Q-21-19-4-10Q-13-25-13-44 M-5-42Q0-17 17-11Q8-23 8-44 M14-42Q19-19 35-11L31-34Z',stripe)
   end();ctx.restore()
  }
  if(!edge)for(const leg of legs){
   if(leg.s>0){
    if(!leg.front&&!mini&&tuck<1){
     ctx.save();ctx.globalAlpha=(1-tuck)*seated
     at(hipX,hipY,1)
     path('M7-17 C-12-19-20-4-16 13 Q-28 15-24 27',null,orange?'#d97124':'#292929',1.8)
     end();ctx.restore()
    }
    if(!tuck){
     ctx.save()
     ctx.beginPath()
     ctx.rect(-180,leg.front?chest+27:hipY+24,360,180)
     ctx.clip()
     ctx.globalAlpha=leg.front?1:r
     path(leg.leg,null,orange?'#e98430':'#202020',21)
     ctx.restore()
    }
    line(leg.leg,19)
   }
   if(orange){
    ctx.save()
    ctx.globalAlpha=(1-tuck)*(leg.front?1:smooth(r))
    oval(leg.px-2*view,leg.py,10,8,'#ffe5be')
    ctx.restore()
   }
  }
  at(hx,hy,1,tilt)
  if(!edge&&!mini){
   ctx.save();ctx.globalAlpha=1-smooth(clip((tuck-.4)/.36,0,1))
   path('M-31 34Q-1 48 30 33',null,colors[pet.collar],4)
   oval(0,43,5,5,gold)
   ctx.restore()
  }
  shape(faceShape)
  ears(earAngle,paint,edge,orange,stripe)
  if(!edge){
   if(orange){
    ctx.save();ctx.clip(faceShape)
    at(dx*3,-35,1)
    path('M-21-9Q-14 10-7 12L-11-7 M-5-7Q0 24 6-7 M13-8L9 11Q16 6 22-16',stripe)
    end();ctx.restore()
    for(const s of [-1,1]){
     at(0,0,1);ctx.scale(s,1)
     path('M49 -7L36 -4L49 0M48 4L34 7L46 11',stripe)
     end()
    }
   }
   for(const s of [-1,1]){
    const ex=s*21+dx*12,ey=3+dy*9
    if(tuck>.5||happy>.32||blink||stretch>.5){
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
  if(!edge&&tuck>.35){
   ctx.save();ctx.globalAlpha=smooth(clip((tuck-.35)/.5,0,1))
   line('M53 -29Q68 5 -19 -5',15)
   if(orange)path('M44-13l2 11M30-10l1 10M16-9v11',null,stripe,5)
   ctx.restore()
  }
 }
}
function cat(){
 at(x,y,u)
 ctx.scale(facing,1)
 for(let i=0;i<8;i++)oval(8,3,95-i*7,11-i, 'rgba(0,0,0,.012)')
 const spin=1-roll
 const curl=roll>0?smooth(min(1,sin(PI*spin)*1.6)):0
 const stretch=sin(PI*wake)**2
 at(0,-62*curl,1,-2*PI*smooth(spin))
 ctx.translate(0,43*curl)
 kitten({sleep:smooth(nap),running:run,stance:smooth(standing),happy:affection,eat:bite,
  blink:t%4.1<.13||pet.rest<25&&t%3<.8,stretch,curl,
  view:Math.abs(turn),dx:gaze*facing,dy:gazeY,phase:stride,time:t,swat:reach})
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
 update()
 if(k==='rest'){
  if(!pet.sleep&&pet.rest>=99)return say('Je suis en pleine forme !')
  pet.sleep=!pet.sleep;ball=null;meal=joy=0
  tx=x;ty=y
  say(pet.sleep?'Bonne sieste…':'Coucou !')
 }else{
  pet.sleep=false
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
 if(ms-previous<1000/65||modal.open)return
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
 if(before>0&&nap===0&&!ball&&!meal&&!joy&&hypot(tx-x,ty-y)<u)wake=1
 wake=max(0,wake-dt*(pet.sleep||meal||ball||drag?2:.83))
 roll=max(0,roll-dt*1.12)
 swipe=max(0,swipe-dt)
 reach=sin(PI*swipe/.42)**2
 joy=max(0,joy-dt);meal=max(0,meal-dt)
 const dist=hypot(tx-x,ty-y)
 // Le chat présente son poitrail avant de repartir en sens inverse.
 const target=Math.abs(tx-x)>15*u?Math.sign(x-tx):facing
 turn+=clip(target-turn,-dt*9,dt*9)
 facing=turn<0?-1:1
 pace+=((ball?1:0)-pace)*(1-Math.exp(-dt*9))
 walk=pet.sleep||meal||nap>.12||roll||wake>.05?0:min(1,dist/(24*u))
 if(walk){
  const speed=(225+175*pace)*u*walk*max(0,target*turn)*smooth(standing)
  const step=min(1,speed*dt/dist)
  x+=(tx-x)*step;y+=(ty-y)*step
  stride=(stride+dist*step*2*PI/(cycle*u))%(2*PI)
 }
 ctx.clearRect(0,0,w,h)
 const lag=1-Math.exp(-dt*12)
 affection+=((joy>0?1:0)-affection)*lag
 bite+=((meal>0?1:0)-bite)*lag
 // Les pattes se posent d’abord, la croupe descend ensuite. Une courte
 // hésitation du doigt ne relance donc pas le cycle assis-debout.
 if(walk>.1)settleAt=t+.65
 const hold=!pet.sleep&&!meal&&!roll&&!nap&&!wake&&(walk>.1||t<settleAt)
 standing=clip(standing+dt*(hold?4.8:-2.75),0,1)
 run+=(walk*max(0,target*turn)-run)*lag
 if(run<.01)run=0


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
