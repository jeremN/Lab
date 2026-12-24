const $=s=>document.querySelector(s), canvas=$('canvas'), room=document.createElement('canvas')
let ctx=canvas.getContext('2d')
const {sin,cos,PI,min,max,hypot}=Math
const clip=(x,a,b)=>max(a,min(x,b)), now=Date.now()
const key='lab.miso.1', colors=['#ef614c','#42b9a2','#9691ec','#ffb82f']
const defaults={name:'Miso',food:72,rest:84,play:56,love:64,born:now,time:now,xp:0,collar:0,sleep:false}
function read(){
 try{
  const v=JSON.parse(localStorage.getItem(key))
  if(v&&Object.keys(defaults).every(k=>typeof v[k]===typeof defaults[k])&&colors[v.collar])return v
 }catch{}
 return {...defaults}
}
let pet=read()
const level=()=>1+Math.floor(pet.xp/10)
const buttons=[...document.querySelectorAll('nav button')]
for(const [i,b] of buttons.entries()){
 const m=document.createElement('meter')
 m.max=100;m.setAttribute('aria-label',['Satiété','Jeu','Affection','Énergie'][i])
 m.style.setProperty('--tone',['#ed9859','#e98396','#54b99c','#9485db'][i])
 b.append(m)
}
let messageUntil=0
function say(text,seconds=3){
 $('#hint').textContent=text
 $('#hint').style.opacity=1
 messageUntil=Date.now()+seconds*1000
}
function refresh(){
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
const ink='#292331',fur='#272431'
function path(d,fill,stroke,width=2){
 const p=new Path2D(d)
 if(fill){ctx.fillStyle=fill;ctx.fill(p)}
 if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke(p)}
}
function oval(x,y,a,b,color,r=0){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,a,b,r,0,PI*2);ctx.fill()
}
function box(x,y,a,b,color){ctx.fillStyle=color;ctx.fillRect(x,y,a,b)}
function at(x,y,s,r=0){ctx.save();ctx.translate(x,y);ctx.scale(s,s);ctx.rotate(r)}
function end(){ctx.restore()}
function paintRoom(){
 ctx=room.getContext('2d')
 ctx.lineJoin=ctx.lineCap='round'
 const sill=h*.54
 let seed=73
 function random(){seed=seed*16807%2147483647;return seed/2147483647}
 const sun=w*.78
 oval(sun,h*.28,63*u,63*u,'#fff5ce')
 for(const [a,b,s] of [[.11,.26,.9],[.91,.32,.72],[.34,.4,.52],[.66,.15,.37]]){
  at(a*w,b*h,u*s)
  path('M-100 0 Q-95-13-60-12 C-55-41-14-36-10-24 Q14-66 46-22 Q75-24 79-10 Q115-10 118 0Z','#fff8dcaa')
  end()
 }
 for(let i=0;i<5;i++){
  at(w*.19+i*21*u,h*.32+sin(i)*10*u,u*.76)
  path('M-7 -3 Q-3 -4 0 1 Q2 -5 8 -5',null,'#ad6461',2)
  end()
 }
 for(let j=0;j<2;j++){
  for(let a=-40*u;a<w;){
   const b=(48+random()*76)*u,z=sill-(.06+.11*random()-.055*j)*h
   const c=j?'#cb786b':'#ec9c78'
   box(a,z,b,sill-z,c)
   box(a+b*.68,z-31*u,10*u,32*u,c)
   path('M'+a+' '+z+'l'+b*.48+' '+(-24*u)+'L'+(a+b)+' '+z+'Z',j?'#b76865':'#ec9c78')
   for(let q=9*u;q<b-11*u;q+=20*u)for(let k=z+8*u;k+14*u<sill;k+=24*u)
    box(a+q,k,9*u,14*u,random()>.5?'#ffcd88':'#b965603b')
   a+=b-1
  }
 }
 box(0,sill-13*u,w,14*u,'#b56350');box(0,sill-16*u,w,7*u,'#ffdea4')
 for(let i=-6;i<=6;i++)path('M'+(w/2+i*130*u)+' '+sill+'l'+(i*100*u)+' '+h*.46,null,'#ba695635',2)
 for(let i=0;i<4;i++)box(0,sill+h*(.064*i+.013*i*i),w,2,'#b66a5326')
 // Tapis tressé
 for(const [r,c] of [[1.02,'#ae544838'],[1,'#da7058'],[.968,'#ffcd91'],[.932,'#e47b62'],[.873,'#ffd397'],[.852,'#ee9373']])
  oval(w*.5,h*.675,min(w*.558,362*u)*r,h*.105*r,c)
 for(let i=0;i<76;i++){
  const a=i/38*PI
  oval(w*.5+min(w*.558,362*u)*.901*cos(a),h*.675+h*.0945*sin(a),3*u,1.6*u,'#ffe7ae',a)
 }
 // Plante et livres encadrent la fenêtre.
 at(w*.044,h*.575,u)
 oval(0,0,59,9,'#7c3e3438')
 for(let i=0;i<9;i++){
  const a=i*2.39,b=cos(a)*(42+i*3),c=-86-12*i
  path('M0 -40Q'+b+' -65 '+b+' '+c,null,'#536346',3)
  oval(b,c,16,36,['#57765a','#788a54','#345d52'][i%3],b*.016)
 }
 path('M-39-62H39L28-5Q0 3-28-5Z','#b85b42')
 box(-44,-69,88,16,'#e07851');box(-34,-37,68,6,'#faaf64')
 end()
 at(w*.976,h*.57,u)
 for(const [i,c] of ['#4c646b','#ba574c','#e4a449'].entries()){
  const a=-73+i*10
  box(a,-18*i-18,106,17,c);box(a+5,-18*i-15,99,10,'#ffe1a8')
 }
 at(-12,-54,1)
 oval(14,-21,16,13,'#fff1c8');oval(14,-21,10,8,'#de935d')
 path('M-28-39H11V-9Q10 0 0 0H-18Q-28 0-28-9Z','#fff1c8')
 oval(-8,-39,20,5,'#fff4d9');oval(-8,-39,16,3,'#905140')
 end();end()
 ctx=canvas.getContext('2d')
}
function resize(){
 const old=w
 w=canvas.clientWidth;h=canvas.clientHeight;u=min(w/395,h/775,1.35)
 const ratio=min(2,devicePixelRatio)
 for(const surface of [canvas,room]){
  surface.width=w*ratio;surface.height=h*ratio
  const g=surface.getContext('2d')
  g.scale(ratio,ratio);g.lineCap=g.lineJoin='round'
 }
 x=tx=old?clip(x/old*w,90*u,w-90*u):w/2
 y=ty=h*.659;lookX=x;lookY=y-103*u
 ball=drag=null;refresh();paintRoom()
}
function cat(){
 const sleeping=pet.sleep,blink=t%4.1<.14||t%7.5<.09||(pet.rest<25&&t%3<.8)
 const dx=clip((lookX-x)/(90*u),-1,1),dy=clip((lookY-y+109*u)/(90*u),-1,1)
 const bob=sin(t*3)*2+walk*5*Math.abs(sin(14*t))
 at(x,y,u)
 oval(0,0,81,13,'#813e4255')
 if(sleeping)ctx.scale(1.09,.61)
 // Queue articulée
 const tip=sin(t*2.2)*18
 path('M30 -13 C118 4 87 -78 110 -70 Q'+(128+tip)+' -62 '+(121+tip)+' -92',null,ink,18)
 oval(121+tip,-92,9,10,'#fff0cf')
 oval(0,-46,55,53+bob,fur)
 oval(0,-38,30,33,'#f9e6c6')
 for(const s of [-1,1]){
  const foot=walk*max(0,sin(t*14)*s)*12
  oval(34*s,-23-foot,21,30,fur)
  oval(32*s,-7-foot,20,13,'#fff0d4')
  for(const a of [-4,4])oval(32*s+a,-.5-foot,1,3,'#d7ad98')
 }
 at(0,-75+bob,1)
 path('M-42 0 Q0 25 42 0',null,colors[pet.collar],12)
 oval(0,17,11,11,'#cc733c');oval(0,15,10,10,'#ffc844')
 path('M-3 16h6M0 17v4',null,'#834938',2)
 end()
 at(dx*11,-115-bob+(sleeping?30:0)+(meal?11+sin(t*15)*6:0)+dy*5,1,dx*.093+(joy?.08*sin(t*8):0))
 for(const s of [-1,1]){
  at(0,0,1);ctx.scale(s,1)
  at(47,-32,1,joy?.28:pet.food<22||pet.love<20?.39:.05*sin(t*2+s))
  path('M-37 -11 Q-6 -54 12 -59 Q22 -64 23 -4 L22 24Z',ink)
  path('M-18 -14 Q-3 -38 11 -44 L15 0Z','#bd736f')
  end();end()
 }
 path('M-76 9 Q-76-52 -22-55 Q9-60 37-52 Q77-43 76 9 C76 52 38 59 0 59 C-40 59-76 49-76 9Z',fur)
 path('M-15 -54Q-12 -42 -7 -38L-2 -56M4 -56Q7 -42 10 -41L19 -55','#3e3746')
 for(const s of [-1,1]){
  at(s*32,3,1)
  if(sleeping||joy||blink){
   path('M-15 4 Q0 '+(sleeping?18:-12)+' 15 4',null,'#ffd56e',4)
  }else{
   oval(0,0,19,21,'#ffd05c');oval(dx*5,dy*4,11,16,'#1d1928')
   oval(dx*5-4,dy*4-7,4,4,'#fffdf3');oval(dx*5+4,dy*4+6,1.8,1.8,'#faf1e0')
  }
  oval(s*16,24,10,4,'#ea8987')
  for(let i=0;i<3;i++)path('M'+(s*27)+' '+(16+i*6)+'l'+(s*(31-i*3))+' '+(i*9-9),null,'#52404c',2)
  end()
 }
 at(dx*4,15+dy*3,1)
 path('M-6 0Q0-3 6 0 Q0 12-6 0','#fcaca3')
 path('M-11 9 Q-6 15 0 6 Q7 15 11 9',null,'#ffedcd',2.4)
 if(joy||meal)oval(0,14,5,4,'#f18787')
 end();end()
 if(meal){
  path('M-42 -15H42L34 7H-34Z','#bb5647')
  oval(0,-15,43,9,'#ffcc92')
  for(let i=0;i<meal*12;i++)oval((i%7-3)*10,-16-5*sin(i*7),6,4,'#995134')
 }
 end()
 if(sleeping){
  ctx.fillStyle=ink;ctx.font='bold '+24*u+'px Georgia'
  ctx.fillText('z Z',x+46*u,y-(106+sin(t*2)*6)*u)
 }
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
 tx=clip(a,87*u,w-87*u);ty=clip(b,h*.58,h*.697)
}
function action(k){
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
 const a=e.clientX,b=e.clientY
 canvas.setPointerCapture(e.pointerId)
 const kind=ball?'throw':hypot((a-x)*.86,b-y+108*u)<91*u?'stroke':'follow'
 drag={id:e.pointerId,x:a,y:b,stamp:e.timeStamp,kind}
 if(pet.sleep){action('rest');return}
 if(ball){Object.assign(ball,{x:a,y:b,vx:0,vy:0});lookX=a;lookY=b}
 else if(kind==='stroke')cuddle()
 else aim(a,b)
}
canvas.onpointermove=e=>{
 const a=e.clientX,b=e.clientY
 if(!drag){if(e.pointerType==='mouse'&&!ball){lookX=a;lookY=b}return}
 if(e.pointerId!==drag.id||pet.sleep)return
 if(ball){
  const dt=max(12,e.timeStamp-drag.stamp)
  Object.assign(ball,{x:a,y:b,vx:clip((a-drag.x)*1000/dt,-1000,1000),vy:clip((b-drag.y)*1000/dt,-1000,1000)})
  lookX=a;lookY=b
 }else if(drag.kind==='stroke'&&hypot(a-x,b-y+100*u)<110*u)cuddle()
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
  if(ball.y>h*.71){ball.y=h*.71;ball.vy*=-.58;ball.vx*=.88}
  if(t>catchTime)aim(ball.x,ball.y)
 }
 at(ball.x,ball.y,u,ball.x/28)
 oval(0,0,21,21,'#983c57');oval(0,-1,19,19,'#f47989')
 path('M-17-7Q5-3 7 16M-18-1Q-6 0 1 17M-9-11L-3-17M-3-9L5-16M3-6L13-12M8 0L17-6M12 6L18 2',null,'#a13e5d',2.5)
 end()
 if(!drag&&t>catchTime&&hypot(ball.x-x,ball.y-y+17*u)<91*u){
  ball=null;joy=.8;heart();say('Attrapée !')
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
 if(!drag&&!ball&&t%6<dt){
  lookX=x+sin(t*.72)*90*u
  lookY=y-(100+38*cos(t*.81))*u
 }
 joy=max(0,joy-dt);meal=max(0,meal-dt)
 const dist=hypot(tx-x,ty-y)
 walk=pet.sleep||meal?0:min(1,dist/(24*u))
 if(walk){
  const step=min(1,(ball?420:280)*u*dt*walk/dist)
  x+=(tx-x)*step;y+=(ty-y)*step
 }
 ctx.clearRect(0,0,w,h);ctx.drawImage(room,0,0,w,h)
 cat()
 if(ball)play(dt)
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
