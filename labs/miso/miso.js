import {miniature,layout,darkRoom} from './maison.js?v=50'
import {cycle,pawPosition,bend} from './gait.js?v=50'
import {makeVolume} from './volume.js?v=50'
import {interior,furniture} from './salon.js?v=50'
import {shoot,gallery} from './album.js?v=50'
import {bodyState,strokeAt,stepBody} from './touch.js?v=50'
const body=bodyState(),friend=bodyState()
let volume
if(new URLSearchParams(location.search).get('mode')!=='2d'){
 try{volume=makeVolume()}catch(error){console.warn(error)}
}
document.body.dataset.renderer=volume?'3d':'2d'
const $=s=>document.querySelector(s), canvas=$('canvas')
let ctx=canvas.getContext('2d')
const {sin,cos,PI,min,max,hypot}=Math
const clip=(x,a,b)=>max(a,min(x,b)), now=Date.now()
const key='lab.miso.1', colors=['#ef614c','#42b9a2','#9691ec','#ffb82f']
const defaults={name:'Miso',food:72,rest:84,play:56,love:64,born:now,time:now,xp:0,collar:0,sleep:false}
const extras={room:0,light:'auto',bed:0,coat:'black',trait:0,eyes:0,wear:3,duo:false,pal:'ginger',palName:'Sésame',bond:0,album:[]}
function restore(v){
 const data={...extras,...v}
 if(v!==defaults&&v.wear===undefined)data.wear=0
 for(const field of ['coat','pal'])if(!Object.hasOwn(furNames,data[field]))data[field]=extras[field]
 for(const [field,count] of Object.entries({room:3,bed:5,trait:3,eyes:4,wear:4}))
  if(!Number.isInteger(data[field])||data[field]<0||data[field]>=count)data[field]=0
 if(!['auto','night','day'].includes(data.light))data.light='auto'
 data.album=Array.isArray(v.album)?v.album.slice(0,20):[]
 data.bond=clip(Number(v.bond)||0,0,100)
 data.duo=v.duo===true
 // Old saves had no preference counters.
 for(const [key,n] of [['games',6],['strokes',4]]){
  data[key]=Array.from({length:n},(_,i)=>clip(Math.floor(Number(v[key]?.[i])||0),0,10000))
 }
 return data
}
function read(){
 try{
  const v=JSON.parse(localStorage.getItem(key))
  if(v&&Object.keys(defaults).every(k=>typeof v[k]===typeof defaults[k])&&colors[v.collar])return restore(v)
 }catch{}
 return restore(defaults)
}
const furNames={black:'Noir',ginger:'Roux',siam:'Siamois',tortie:'Écaille',snow:'Blanc',grey:'Gris'}
let pet=read()
const returning=now-pet.time>3600000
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
 if(!ball)$('#toys').hidden=true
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
 if(rename)$('#rename input').value=pet.name
 else{
  for(const field of ['trait','eyes','wear'])$('#'+field).selectedIndex=pet[field]
  tab(0)
  const days=max(1,1+Math.floor((Date.now()-pet.born)/86400000))
  $('#age').textContent=pet.name+' · Jour '+days
  $('#bond').textContent='♥ Niveau '+level()+' · '+pet.xp%10+' / 10'
  $('#colors').replaceChildren(...colors.map((color,i)=>{
   const b=document.createElement('button')
   b.style.background=color;b.disabled=i>=level()
   b.textContent=b.disabled?'N'+(i+1):''
   b.setAttribute('aria-label',['Corail','Menthe','Lilas','Miel'][i])
   b.setAttribute('aria-pressed',i===pet.collar)
   b.onclick=()=>{pet.collar=i;if(pet.wear===3)pet.wear=0;save();openBook(false)}
   return b
  }))
 }
 $('#render').textContent=volume?'Revenir à Miso 2.0 · 2D':'Essayer Miso 5.0 · 3D'
 $('#render').href=volume?'?mode=2d':'?mode=3d'
 if(!modal.open)modal.showModal()
 if(rename)$('#rename input').select()
}
$('#title').onclick=()=>openBook(true)
$('#diary').onclick=()=>openBook(false)
$('#rename').onsubmit=e=>{
 e.preventDefault()
 pet.name=$('#rename input').value.trim()||'Miso'
 refresh();save();modal.close()
}
let w,h,u,x,y,tx,ty,lookX,lookY,ball=null,drag=null,hearts=[],t=0,joy=0,meal=0,walk=0,catchTime=0
const ink='#070707',paper='#fffef9',gold='#ffb91e'
const pigments={black:ink,ginger:'#ff9637',siam:'#e8c89c',tortie:'#3a2b2c',snow:'#fffdf8',grey:'#9196a0'}
const moments={stroke:'Ronrons',wash:'Toilette',itch:'Grattage',yawn:'Bâillement',roll:'Roulade',chase:'Bond',box:'Cachette',zoom:'Folie',duet:'Copains',sleep:'Sieste',hello:'Retrouvailles',grab:'Attrapé !',loaf:'Pain de mie',lift:'En hauteur',spar:'Escrime',race:'Poursuite',nuzzle:'Coup de tête',stretch:'Étirement',belly:'Sur le dos',boop:'Museaux'}
function remember(id){
 if(!Object.hasOwn(moments,id)||pet.album.includes(id))return
 pet.album.push(id);save()
}
function memoryCard(id){
 const item=document.createElement('div')
 const found=pet.album.includes(id)
 if(found){
  item.append(portrait(pet.coat,id))
  item.append(moments[id])
 }else item.textContent='?'
 return item
}
function portrait(fur,id){
 const main=ctx,c=document.createElement('canvas')
 c.width=204;c.height=158
 ctx=c.getContext('2d');ctx.lineCap=ctx.lineJoin='round'
 at(101,143,.62,id==='roll'?-.59:0)
 kitten({fur,mini:true,phase:1.9,time:1,running:+['zoom','chase'].includes(id),happy:+['hello','stroke','duet'].includes(id),sleep:+(id==='sleep'),gesture:id,stretch:+(id==='stretch'),pulse:1})
 if(id==='box')crate()
 if(id==='duet'||id==='boop'){at(60,0,.68);kitten({pal:true,fur:pet.pal,mini:true,happy:1});end()}
 end();ctx=main
 return c
}
function choices(el,field){
 el.replaceChildren(...Object.entries(furNames).map(([k,label])=>{
  const b=document.createElement('button')
  b.append(portrait(k,''),label)
  b.setAttribute('aria-pressed',pet[field]===k)
  b.onclick=()=>{pet[field]=k;shown=null;refresh();save();choices(el,field)}
  return b
 }))
}
const tabs=[...document.querySelectorAll('#tabs button')]
function tab(i){
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 document.querySelectorAll('.page').forEach((page,j)=>page.hidden=i!==j)
 if(i===0){
  choices($('#looks'),'coat')
  const toy=favorite(pet.games),spot=favorite(pet.strokes)
  $('#habits').textContent=[toy>=0?'Jouet favori · '+toyNames[toy]:'',spot>=0?'Caresses · '+spots[spot]:''].filter(Boolean).join('   /   ')||'Les préférences se révèlent au fil des jeux et des caresses.'
  $('#poses').hidden=!volume
 }
 if(i===1){
  $('#duo').checked=pet.duo;$('#friend').hidden=!pet.duo
  $('#palName').value=pet.palName
  $('#relation').textContent='♥ Amitié · '+pet.bond+' / 100'
  choices($('#pals'),'pal')
 }
 if(i===3){
  $('#room').selectedIndex=pet.room
  $('#light').value=pet.light
  $('#light').disabled=!pet.room
  $('#bed').selectedIndex=pet.bed
  $('#houseHelp').hidden=pet.room!==2
 }
 if(i===2)gallery($('#gallery'))
 if(i===2)$('#memories').replaceChildren(...Object.keys(moments).map(memoryCard))
}
tabs.forEach((b,i)=>b.onclick=()=>tab(i))
let perch=false,perchLift=0,watchBird=0,visitEnd=0
function visit(place,auto=false){
 visitEnd=auto?t+9:0
 const house=layout(w,h,u)
 perch=place
 tx=lookX=place==='sofa'?house.x:clip(w*.26,90*u,w-90*u)
 ty=place==='sofa'?house.y:h*.57
 lookY=h*.325
 watchBird=place==='window'?7:0
}
function bedPosition(){
 return [Math.max(95*u,w*.255),h*.68-(pet.bed===4?91*u:0)]
}
for(const id of ['room','bed','light']){
 $('#'+id).onchange=e=>{
  pet[id]=id==='light'?e.target.value:e.target.selectedIndex
  if(id==='bed'||id==='room'){perch=false;watchBird=0}
  if(id==='room')resize()
  save();tab(3)
 }
}
function camera(open){
 if(open)modal.close()
 $('main').classList.toggle('shooting',open)
 $('#camera').hidden=!open
 lastInput=t
}
for(const b of document.querySelectorAll('.photo'))b.onclick=()=>camera(true)
$('#leave').onclick=()=>camera(false)
$('#photos').onclick=()=>{camera(false);openBook(false);tab(2)}
$('#snap').onclick=async()=>{
 const b=$('#snap')
 b.disabled=true;$('#photos').disabled=true
 try{
  await shoot(canvas);b.classList.add('saved')
  setTimeout(()=>b.classList.remove('saved'),550)
 }catch{camera(false);say('Enregistrement impossible')}
 finally{b.disabled=false;$('#photos').disabled=false}
}
for(const field of ['trait','eyes','wear']){
 const select=$('#'+field)
 select.onchange=()=>{pet[field]=select.selectedIndex;shown=null;refresh();save();tab(0)}
}
$('#more').onclick=()=>openBook(false)
$('#duo').onchange=()=>{
 lastInput=t;pose=''
 pet.duo=$('#duo').checked
 if(pet.duo&&pet.pal===pet.coat)pet.pal=pet.coat==='black'?'ginger':'black'
 resize();x=tx=pet.duo?w*.31:w*.5
 if(pet.duo)remember('duet')
 save();tab(1)
}
$('#palName').onchange=e=>{pet.palName=e.target.value.trim()||'Sésame';save()}
let promptInstall
addEventListener('beforeinstallprompt',e=>{
 e.preventDefault();promptInstall=e;$('#install').hidden=false
})
$('#install').onclick=()=>{promptInstall.prompt();$('#install').hidden=true}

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
 perch=false;perchLift=0;watchBird=0;trail.length=0;clearance=0
 Object.assign(body,bodyState());Object.assign(friend,bodyState())
 const old=w
 w=canvas.clientWidth;h=canvas.clientHeight;u=min(w/(pet.duo?496:pet.room===2?458:346),h/688,1.8)
 const ratio=min(2,devicePixelRatio)
 canvas.width=w*ratio;canvas.height=h*ratio
 ctx.scale(ratio,ratio);ctx.lineCap=ctx.lineJoin='round'
 x=tx=old?clip(x/old*w,88*u,w-88*u):pet.duo?w*.31:w/2
 y=ty=h*.629;palX=w*.74;palY=h*.58;lookX=x;lookY=y-120*u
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
let nap=pet.sleep?1:0,wake=0,palWake=0,roll=0,reach=0,side=1,lastInput=0,shown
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
const faceShape=new Path2D('M-46 1C-46-27-33-40 0-40S46-27 46 1C46 25 29 39 0 39S-46 25-46 1Z')
const earShape=new Path2D('M-35-11C-27-12-17-52-10-49C-2-48 11-2 11 29L-20 27Z')
const earPatch=new Path2D('M-20-13Q-16-26-10-36Q-5-26-3-10Z')
function ears(angle,paint,edge,orange,stripe){
 for(const s of [-1,1]){
  ctx.save()
  ctx.scale(s,1)
  at(35,-28,1,angle)
  if(edge){
   ctx.lineWidth=13;ctx.strokeStyle=paper;ctx.stroke(earShape)
  }
  ctx.fillStyle=paint;ctx.fill(earShape)
  if(orange&&!edge){ctx.save();ctx.globalAlpha=.22;ctx.fillStyle=stripe;ctx.fill(earPatch);ctx.restore()}
  end();end()
 }
}
let affection=0,bite=0,standing=0,settleAt=0
// Chaque pose déplace les mêmes points d'appui, de la sieste au galop.
function kitten({pal=false,fur=pet.coat,gesture='',pulse=0,sleep=0,running=0,happy=0,eat=0,blink=false,dx=0,dy=0,phase=0,time=0,mini=false,swat=0,stretch=0,curl=0,view=1,stance=running}){
 const orange=fur==='ginger'||fur==='grey',coat=pigments[fur],stripe=fur==='grey'?'#565766':'#d8621b'
 const eyes=[fur==='black'||fur==='tortie'?gold:fur==='siam'?'#357d9a':'#321c14','#168263','#358bd0','#d98900'][pet.eyes]
 if(!mini&&volume){
  ctx.save()
  const direction=pal?palFace:facing
  ctx.scale(direction,1)
  const rendered=volume(ctx,{pal,turn:pal?palTurn:turn,gaze:dx*direction,dy,coat,fur,
   eyes:orange&&!pet.eyes?'#fffef9':eyes,wear:pet.wear,collar:colors[pet.collar],side:gesture==='spar'?direction:side,
   progress:pal?1-palWake:1-wake,trait:pet.trait,duo:pet.duo,
   world:(pal?palX:x)/(u*(pal?.84:1))||0,physical:pal?friend:body,suspended:pal?0:body.weight,hunt:ball?clip((catchTime+.15-t)*4,0,1)*clip(1.7-(catchTime-t)*.45,.25,1):0,
   stalk:ball&&!drag?clip(1-Math.abs(t-catchTime+.28)*2.6,0,1):0,
   finger:!pal&&gesture==='grab'?heldPoint:null,
   time,phase,gesture,pulse,swat,happy,blink,pace:pal?0:pace,sleep,curl,stretch,eat,stance,running})
  ctx.restore()
  if(rendered)return
 }
 const groom=gesture==='wash'||gesture==='itch'
 const chin=gesture==='chin'?pulse:0
 const wash=groom?pulse:0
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
 const hipX=(24+20*r+12*crouch+3*rise)*view
 const hipY=mix(-43,-66,r)+motion*2*weight-27*stretch*(1-tuck)-6*rise
 const shoulder=(-21-17*r-20*crouch-4*rise)*view
 const chest=mix(-75+r*8-motion*2.4*weight+4*rise,-36,max(tuck,crouch))+breath*1.3
 const hx=mix(shoulder+(-5*seated-23*r-14*crouch)*view+dx*6,-34*view,tuck)
 const hy=wash*16-chin*9+mix(chest-58+dy*5+breath+r*21-motion*1.4*weight,
              -45+breath+eat*3*sin(time*12),max(tuck,crouch))+swat*7
 const tilt=(wash*.26*sin(time*9)-chin*.14+.038+happy*.13*sin(time*6)-eat*.22-tuck*.29)*view+dx*.115
 const flick=mini?0:max(0,cos(time*2.35+PI))**32
 const earAngle=.095*tuck+.115*happy+.075*flick+.036*r
 // Mêmes arcs cubiques en appui, en extension et au repos. Les tangentes
 // de la nuque et du flanc se rejoignent sans angle au niveau du bassin.
 const lengthen=max(r,crouch,tuck)
 const width=34+6*seated
 const rump=hipX+width,belly=hipY+32+10*seated
 const spineX=mix(hx+53,hipX-13,lengthen)
 const spineY=mix(hy+32,hipY-37-2*rise,lengthen)
 const slope=(1-lengthen)*31
 const neck=hx+mix(46,23,lengthen)
 const torso=new Path2D()
 torso.moveTo(hx-29,hy)
 torso.quadraticCurveTo(hx,hy-19,neck,hy)
 torso.bezierCurveTo(neck,mix(hy+18,chest-36,lengthen),spineX-22*lengthen-7*(1-lengthen),spineY-slope*.2,spineX,spineY)
 torso.bezierCurveTo(spineX+28*lengthen+21*(1-lengthen),spineY+slope*.6,rump,hipY-30,rump,hipY)
 torso.bezierCurveTo(rump,hipY+25,hipX+21,belly,hipX,belly)
 const low=mix(-1,chest+30,lengthen)
 torso.bezierCurveTo(hipX-17,belly,shoulder+21,low,shoulder,low)
 torso.bezierCurveTo(shoulder-39,low,shoulder-13,chest+7,hx-30,hy)
 torso.closePath()
 const legs=[]
 for(const front of [false,true])for(const s of [-1,1]){
  const gait=pawPosition(phase,front,s,sprint)
  const hit=front&&s===side?swat*(1-motion*.65):0
  const spread=s*(11-6*r*view)
  const rootX=(front?shoulder:hipX)+spread*.7
  const rootY=(front?chest:hipY)+s*rollHip+4
  const planted=front?shoulder+(4*rise-3)*view:hipX+(-17*(1-r)-3*rise)*view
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
 // Deux bords le long de la normale évitent les raccords entre segments.
 const tail=new Path2D(),trail=new Path2D(),lower=[]
 let ax=hipX+16*view,ay=hipY+21-31*r
 trail.moveTo(ax,ay)
 for(let i=0;i<=24;i++){
  const k=i/24
  const angle=mix(.48-.53*k,-.65-1.46*k,max(r,stretch))
    +.23*sin(time*2-3*k)*k+.15*motion*sin(phase-4*k)+.52*sprint*motion
  const radius=10-5.3*k
  if(i){
   ax+=4*cos(angle)*(1-tuck)*view
   ay+=4*sin(angle)*(1-tuck)*view
   trail.lineTo(ax,ay)
  }
  tail.lineTo(ax+radius*sin(angle),ay-radius*cos(angle))
  lower.push([ax-radius*sin(angle),ay+radius*cos(angle)])
  if(i===24)tail.arc(ax,ay,radius,angle-PI/2,angle+PI/2)
 }
 for(const p of lower.reverse())tail.lineTo(...p)
 tail.closePath()
 for(const edge of [true,false]){
  const paint=edge?(fur==='snow'?'#b4b1aa':paper):coat
  const shape=d=>path(d,paint,edge?paper:null,13)
  const line=(d,radius)=>path(d,null,paint,radius+(edge?13:0))
  shape(tail)
  if(orange&&!edge){
   ctx.save();ctx.clip(tail);ctx.setLineDash([5,14])
   path(trail,null,stripe,22);ctx.restore()
  }
  for(const leg of legs){
   if(edge||leg.s<0)line(leg.leg,22-3*r)
   if(!leg.front)line(leg.thigh,28-4*r)
  }
  shape(torso)
  if(!edge&&fur==='tortie'){
   ctx.save();ctx.clip(torso)
   oval(hipX+10,hipY-14,24,31,'#c9612d',-.5)
   oval(shoulder-15,chest,19,29,'#f8c083',.3)
   ctx.restore()
  }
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
     path('M10-15 C-8-16-19-2-17 16 Q-25 19-24 28',null,orange?'#d97124':'#292929',1.8)
     if(orange){
      ctx.globalAlpha*=.76
      path('M-16 1 Q-5 2 3 10 Q-11 8-16 1M-19 13 Q-7 14 0 22 Q-14 20-19 13',stripe)
     }
     end();ctx.restore()
    }
    if(!tuck&&(leg.front||r)){
     ctx.save()
     ctx.beginPath()
     ctx.rect(-180,leg.front?chest+27:hipY+24,360,180)
     ctx.clip()
     ctx.globalAlpha=leg.front?1:r
     path(leg.leg,null,orange?'#c06a25':'#333',24-3*r)
     ctx.restore()
    }
    line(leg.leg,22-3*r)
   }
   if(orange){
    ctx.save()
    ctx.globalAlpha=(1-tuck)*(leg.front?1:smooth(r))
    if(!leg.front&&leg.s>0&&r)path('M'+(leg.px-6)+' '+(leg.py-3)+'q6 4 14 2',null,stripe,3)
    ctx.restore()
   }
  }
  at(hx,hy,1,tilt)
  const yaw=clip(-.63*view+dx*.74,-1,1)
  const offset=yaw*16
  if(!edge&&!mini&&pet.wear!==3){
   ctx.save();ctx.globalAlpha=1-smooth(clip((tuck-.4)/.36,0,1))
   path('M-31 34Q-1 48 30 33',null,colors[pet.collar],4)
   if(pet.wear===1)path('M-29 34L-7 60L29 34Z',colors[pet.collar])
   else if(pet.wear===2)path('M-17 33L17 53V33L-17 53Z',colors[pet.collar])
   else oval(0,43,5,5,gold)
   ctx.restore()
  }
  shape(faceShape)
  ears(earAngle,paint,edge,orange,stripe)
  if(!edge){
   if(fur==='siam'||fur==='tortie'){
    ctx.save();ctx.clip(faceShape)
    if(fur==='siam')oval(0,9,47,29,'#745148')
    else{
     oval(-35,-12,37,35,'#d67539',.65)
     oval(38,30,22,18,'#ffb360')
    }
    ctx.restore()
   }
   if(orange){
    ctx.save();ctx.clip(faceShape)
    at(offset,-34,1)
    path('M-21-9Q-14 10-7 12L-11-7 M-5-7Q0 24 6-7 M13-8L9 11Q16 6 22-16',stripe)
    end();ctx.restore()
    for(const s of [-1,1]){
     if(s*yaw>.28)continue
     at(-6*s,5,1);ctx.scale(s,1)
     path('M49 -7L36 -4L49 0M48 4L34 7L46 11',stripe)
     end()
    }
   }
   for(const s of [-1,1]){
    const ex=s*(18-3*yaw*yaw)+offset,ey=6+dy*7
    if(tuck>.5||wash>.15||chin>.2||gesture==='yawn'&&pulse>.4||happy>.32||blink||stretch>.5){
     at(ex,ey,1)
     path(tuck>.5?'M-9 0Q0 7 9 0':'M-9 2Q0-8 9 2',null,eyes,mini?6:3.6)
     end()
    }else{
     const radius=11.6-4*max(0,s*yaw)
     if(fur==='tortie'||fur==='siam')oval(ex,ey,radius+2,16,ink)
     oval(ex,ey,radius,12,orange&&!pet.eyes?paper:eyes)
     oval(ex+dx*.65,ey+dy*.65,radius-(mini?4:2.5),mini?8:9.5,orange?'#321c14':fur==='siam'?'#302425':coat)
    }
   }
  }
  if(!edge&&gesture==='yawn'&&pulse>.05){
   oval(offset,21,10*pulse,13*pulse,'#5d2732')
   oval(offset,26,6*pulse,4*pulse,'#ff9391')
  }
  if(!edge&&gesture==='wash'&&pulse>.2)oval(-5,32,5,7+4*sin(12*time),'#ff969e')
  end()
  if(!edge&&pulse>.02&&(groom||gesture==='grab')){
   for(const s of gesture==='grab'?[-1,1]:[-1]){
    const px=gesture==='itch'?-51:gesture==='wash'?-19:s*18
    const py=gesture==='itch'?-105+10*sin(time*24):gesture==='wash'?-83+6*sin(12*time):-91
    const qx=mix(-20+s*12,px,pulse),qy=mix(-15,py,pulse)
    const d='M'+(-17+s*11)+' -49 Q'+(-23+s*39)+' -38 '+qx+' '+qy
    path(d,null,fur==='black'?'#292929':stripe,22)
    path(d,null,coat,19)
    oval(qx,qy,11,10,orange?'#ffe5be':coat)
   }
  }
  if(!edge&&tuck>.35){
   ctx.save();ctx.globalAlpha=smooth(clip((tuck-.35)/.5,0,1))
   line('M53 -29Q68 5 -19 -5',15)
   if(orange)path('M44-13l2 11M30-10l1 10M16-9v11',null,stripe,5)
   ctx.restore()
  }
 }
}
let palX=0,palY=0,palStep=0,palRun=0,palJoy=0,palFace=1,palTurn=1
let heldPoint=null
let pose='',since=0,duration=1,next=5,act=0,scene=0,exitSide=1
let duoSide=1,askAgain=0
const social=()=>pet.duo&&['duet','spar','boop'].includes(pose)
let palNap=0,contact=0,pairClock=0,clearance=0
const trail=[]
function pairPose(pal){
 if(!social()||!contact)return {move:'',amount:0,hit:0,bliss:0}
 const beat=sin(pairClock*3.8)*(pal?-1:1)
 if(pose==='duet')return {move:'lick',amount:contact*max(0,beat),hit:0,bliss:contact*max(0,-beat)}
 if(pose==='boop'){
  const press=contact*sin(PI*pairClock/2.25)**2
  return {move:'boop',amount:press,hit:0,bliss:press}
 }
 // One paw offers a target, the other meets it, alternating on each beat.
 const beatPhase=pairClock*3.35
 const lead=sin(beatPhase)*(pal?-1:1)
 const tap=sin(beatPhase)**4
 return {move:'spar',amount:0,hit:contact*mix(.24+.35*max(0,lead),1,tap),bliss:0}
}
function stopLift(){
 if(drag?.kind==='lift'){drag=null;lastInput=t}
}
let jump=0,skid=0,watch=0,tool=0,friendTime=-10,shared=0
const toyNames=['Pelote','Plume','Ficelle','Point','Carton','Souris']
const spots=['Menton','Joues','Oreilles','Dos']
function favorite(list){
 const score=max(...list)
 return score?list.indexOf(score):-1
}
function learn(list,index){
 list[index]=min(10000,list[index]+1)
 if(list[index]>=30)for(let i=0;i<list.length;i++)list[i]=Math.floor(list[i]/2)
 save()
}
for(const button of document.querySelectorAll('[data-pose]')){
 button.onclick=()=>{
  modal.close();lastInput=t;ball=null;pet.sleep=false;meal=joy=0
  tx=x;ty=y;pose='';wake=0
  if(button.dataset.pose==='stretch'){wake=1;remember('stretch')}
  else gesture(button.dataset.pose,4)
  refresh();save()
 }
}
function crate(){
 path('M-80 -71H80L71 5H-70Z','#c88d50',paper,5)
 path('M-80 -71H80L100 -43H-97Z','#edb675','#9e6839',3)
 path('M-10 -69H12L10 -44H-11Z','#ffe3aa')
 path('M-16 -23H18',null,'#8e532e',6)
}
function drawToy(a,b){
 at(a,b,u)
 if(tool===0)yarn(0,0,1,a/28)
 if(tool===1){
  ctx.rotate(.4*sin(t*4))
  path('M-16 20Q-34 -12 23 -49Q39 -6-16 20','#60b6ac',paper,5)
  path('M-27 34L14 -33M-9 5L-14 -8M-5 -3L10 -8',null,'#206363',3)
 }
 if(tool===2){
  path('M-58 -75 Q-67 '+(-8+20*sin(t*5))+' 0 0 T47 -23',null,paper,10)
  path('M-58 -75 Q-67 '+(-8+20*sin(t*5))+' 0 0 T47 -23',null,'#db5462',5)
  oval(0,0,9,9,'#db5462')
 }
 if(tool===3){
  oval(0,0,18+3*sin(t*8),18+3*sin(t*8),'#fc534632')
  oval(0,0,8,8,'#ff4533');oval(-2,-2,3,3,paper)
 }
 if(tool===4)crate()
 if(tool===5){
  ctx.scale(ball.vx<0?-1:1,1)
  path('M-16 -5 Q-40 -3 -34 -20',null,'#b67a79',3)
  for(const k of [-12,11])oval(k,0,5,5,ink)
  oval(0,-10,23,12,'#858699');oval(-6,-21,8,8,'#555568')
  oval(-6,-21,5,5,'#ffb5ad');oval(11,-12,2.7,2.7,ink);oval(22,-8,3,3,'#ff9999')
  path('M2 -19V-30',null,'#a5732a',3)
  oval(2,-30,3+6*Math.abs(sin(t*8)),4,'#ffbd27')
 }
 end()
}
$('#toys').replaceChildren(...toyNames.map((name,i)=>{
 const b=document.createElement('button')
 b.textContent=name
 b.onclick=()=>startToy(i)
 return b
}))
function startToy(i){
 perch=false;watchBird=0;tool=i;meal=0;lastInput=t;pose='';tx=x;ty=y
 ball={x:x>w/2?w*.21:w*.79,y:h*.65,vx:0,vy:0}
 lookX=ball.x;lookY=ball.y;catchTime=t+2.7
 $('#toys').hidden=false
 Array.from($('#toys').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
 $('#hint').style.opacity=0
 refresh()
}
function gesture(id,seconds){
 pose=id;since=t;duration=seconds
 if(social()||id==='race'){
  pairClock=contact=shared=0
  trail.length=0
  if(social()){tx=x;ty=y;settleAt=t}
 }
 if(id==='zoom')exitSide=x>w/2?-1:1
 if(!social())remember(id)
}
for(const button of document.querySelectorAll('[data-pair]')){
 button.onclick=()=>{
  modal.close();pet.sleep=false;meal=nap=wake=palWake=roll=jump=0
  ball=null;shared=0;lastInput=t;perch=false
  x=tx=clip(x,92*u,w-92*u)
  gesture(button.dataset.pair,5)
  refresh();save()
 }
}
function bond(){
 if(t-friendTime<4)return
 friendTime=t;pet.bond=min(100,pet.bond+2);save()
}
function companion(dt){
 // Let the smaller cat finish its nap while the other stretches.
 const waking=!ball&&!drag&&!social()&&!meal&&!walk&&(wake>0||palWake>0)
 const near=pet.sleep||nap>.1||social()||waking
 if(x>w*.64)duoSide=-1
 else if(x<w*.36)duoSide=1
 const dir=duoSide
 const gap=near?(pose==='spar'?131:pose==='duet'?125:pose==='boop'?137:148):178-min(25,pet.bond*.35)
 let goal=clip(x+dir*gap*u,79*u,w-79*u)
 if(pose==='race'){
  trail.push({time:t,x})
  while(trail.length>1&&trail[1].time<t-.54)trail.shift()
  goal=trail[0].x
 }
 if(ball&&!drag&&t>catchTime){
  goal=clip(ball.x+dir*(ball.passed?85:35)*u,72*u,w-72*u)
  // One pass per throw, then leave the catch to Miso.
  if(tool===0&&!ball.passed&&hypot(ball.x-palX,ball.y-palY)<80*u&&Math.abs(x-palX)>104*u){
   ball.passed=true;ball.vx=clip((x-ball.x)*2.8,-520*u,520*u)
   ball.vy=-310*u;palJoy=.42;bond()
  }
 }
 if(drag?.kind==='friend')goal=palX
 const d=goal-palX
 const crossing=Math.abs(x-palX)<158*u||(goal-x)*(palX-x)<0
 // Route the smaller cat behind the other one when changing sides.
 const detour=crossing&&(!near||dir*(palX-x)<72*u)?1:0
 clearance=mix(clearance,detour,1-Math.exp(-dt*12))
 const base=near?y-(nap>.1||waking?7:pose==='spar'?5:15)*u:h*(pet.room===2?.66:.555)
 const track=max(h*.37,min(base,y-150*u))
 const py=mix(base,track,clearance)
 const speed=pose==='race'?405:near?max(305,Math.abs(d)/(u*.9)):305
 const facingGoal=Math.abs(d)>21*u?goal:x
 palTurn+=clip(Math.sign(palX-facingGoal)-palTurn,-dt*5,dt*5)
 palFace=palTurn<0?-1:1
 const advance=Math.abs(d)<21*u?1:max(0,Math.sign(-d)*palTurn)
 const shift=clip(d,-speed*u*dt,speed*u*dt)*advance
 const rise=clip((py-palY)*(1-Math.exp(-dt*9)),-380*u*dt,380*u*dt)
 palX+=shift;palY+=rise
 const step=hypot(shift,rise)
 palStep+=step*2*PI/(cycle*u*.84)
 palRun+=(min(1,step/(240*u*dt))-palRun)*(1-Math.exp(-dt*14))
 if(palRun<.008)palRun=0
 const settled=Math.abs(goal-palX)<6*u&&Math.abs(py-palY)<8*u&&palRun<.17&&clearance<.12
 const doze=settled&&(nap>.14||waking&&wake>.25&&palNap>.65)
 if(!doze&&palNap>.75&&nap<=.14&&waking&&!palWake)palWake=1
 palNap=clip(palNap+dt*(doze?2:-3),0,1)
 palWake=max(0,palWake-dt*(social()||ball||palRun>.25?3:.61))
 palJoy=max(0,palJoy-dt)
 const ready=social()&&settled&&standing<.08&&dir*palTurn>.8&&dir*turn<-.8
 if(ready){
  pairClock+=dt
  if(!shared){
   shared=1;bond();remember(pose)
   hearts.push({x:(x+palX)/2,y:y-180*u,life:1})
  }
 }
 contact=social()?min(act,clip(contact+dt*(ready?3:-4),0,1)):0
 const pair=pairPose(true)
 at(palX,palY,.84*u)
 ctx.scale(palFace,1)
 oval(0,2,71,7,'#0001')
 kitten({pal:true,fur:pet.pal,time:t+.83,phase:palStep,running:palRun,view:Math.abs(palTurn),
  happy:max(palJoy,pair.bliss),sleep:smooth(palNap),blink:!volume&&t%5<.16,stretch:sin(PI*palWake)**2,dx:-.44,dy:.1,
  gesture:pair.move,pulse:pair.amount,swat:ball?max(0,sin(t*6)):pair.hit})
 end()
}
function life(dt){
 if(social()&&!shared&&t-since<3)duration=max(duration,t-since+2.7)
 if(t-since>duration)pose=''
 if(perch==='window'){
  if(!pet.sleep)watchBird-=dt
  lookX=w*.26+sin(t*1.6)*12*u;lookY=h*.325+38*u
  if(watchBird<=0){perch=false;tx=w*.55;ty=h*.66}
 }
 if(!pose&&!perch&&!pet.sleep&&!drag&&!meal&&!ball&&!walk&&!wake&&nap<.01&&t-lastInput>3&&t<next&&pet.love<40&&t>askAgain){
  askAgain=t+55;gesture('nuzzle',2);say('Une caresse ?',1.8)
 }
 if(visitEnd&&t>visitEnd&&perch==='sofa'&&!drag&&!pet.sleep){
  visitEnd=0;perch=false;tx=w*.58;ty=h*.665;lookX=tx;lookY=ty
 }
 if(!perch&&!pose&&!wake&&!drag&&!ball&&!meal&&!pet.sleep&&nap<.01&&t>next&&t-lastInput>4){
  const cycle=pet.duo?['duet','race','spar','loaf','boop','wash','itch','yawn','stretch','belly']:['wash','loaf','itch','zoom','yawn','stretch','belly']
  const hour=new Date().getHours()
  const ritual=scene%6===0
  let id=cycle[scene++%cycle.length]
  if(ritual){
   id=hour<7||hour>=21?'loaf':hour<11?'stretch':hour>=17?'knead':'wash'
   if(pet.room===2&&!darkRoom(pet.light)){
    if(scene%18===1)visit('window',true)
    else if(scene%18===7)visit('sofa',true)
    else{tx=w*.58;ty=h*.67;lookX=tx;lookY=ty}
    id=''
   }
  }else if(pet.duo&&pet.bond>=20&&scene%4===0)id='boop'
  else if(scene%5===0&&favorite(pet.strokes)>=0)id='nuzzle'
  if(id==='stretch'){wake=1;remember('stretch')}
  else if(id)gesture(id,id==='race'?4.5:id==='zoom'||id==='duet'||id==='spar'?3.6:2.7)
  shared=0
  next=t+[6,8,5][pet.trait]
 }
 const age=t-since
 act=pose?smooth(clip(min(age,duration-age)*3,0,1)):0
 if(pose==='race'){
  const dest=w/2+min(w*.32,155*u)*sin(4*PI*age/duration)
  tx=lookX=clip(dest,85*u,w-85*u);ty=h*.635
 }
 if(pose==='zoom'){
  const dest=exitSide&&age<1.6?(exitSide>0?w+160*u:-160*u):w*.5
  tx=dest;ty=h*.635;lookX=tx;lookY=ty-100*u
  if(exitSide&&age<1.6&&Math.abs(x-dest)<12*u){
   x=exitSide>0?-140*u:w+140*u
   exitSide=0;tx=w*.5
  }
  if(age>2.65&&age<3.3)$('#title').style.transform='rotate('+sin(age*22)*5+'deg)'
 }else $('#title').style.transform=''
 if(drag?.kind==='stroke'&&t-drag.started>.52&&t-drag.moved>.45&&!roll&&pose!=='grab'){
  if(!drag.held&&!pet.sleep&&!meal){gesture('grab',1.25);say('Je te tiens !',1);drag.held=true}
 }
 if(social()){lookX=palX;lookY=palY-110*u}
 const lifting=drag?.kind==='lift'
 const petting=drag?.kind==='stroke'&&!roll&&!meal&&!pet.sleep
 const again=drag?.kind==='friend'
 const held=lifting||body.height>0||Math.abs(body.vx)>.15
 const ceiling=max(0,(y-h*.12)/u-250)
 const grip=lifting?{
  dx:(clip(drag.x-drag.offset,71*u,w-71*u)-x)/u,
  up:clip((drag.origin-drag.y)/u+drag.base,0,ceiling)
 }:null
 const speed=drag?(drag.speed||0)*Math.exp(-14*(t-drag.moved)):0
 const touch=petting?strokeAt(body,(drag.x-x)/u,(y-drag.y)/u-perchLift,speed,drag.pressure):null
 if(touch){
  const values=[touch.chin,Math.abs(touch.cheek),touch.ear,touch.back]
  const spot=values.indexOf(max(...values))
  if(values[spot]>.42&&t-drag.started>.18&&!drag.learned){
   drag.learned=true;learn(pet.strokes,spot)
  }
  if(spot===favorite(pet.strokes)&&values[spot]>.45)touch.comfort*=1.22
 }
 if(petting&&pose==='grab')heldPoint={x:(drag.x-x)/u,y:(y-drag.y)/u-perchLift}
 else if(pose!=='grab')heldPoint=null
 const shift=stepBody(body,dt,touch,grip)
 if(touch&&Math.abs(body.cheek)>.55&&t-drag.started>.2&&!drag.rubbed){
  drag.rubbed=true;remember('nuzzle')
 }
 if(pet.duo)stepBody(friend,dt,again?strokeAt(friend,(drag.x-palX)/(.84*u),(palY-drag.y)/(.84*u),speed,drag.pressure):null,null)
 if(held){
  x=clip(x+shift*u,71*u,w-71*u)
  tx=x;ty=y
  if(body.height>ceiling){body.height=ceiling;body.vy=min(body.vy,0)}
 }
 if(ball&&!drag&&t>catchTime&&Math.abs(ball.x-x)<155*u&&!jump&&!ball.jumped){
  jump=1;ball.jumped=true;remember('chase')
 }
 jump=max(0,jump-dt*2.15)
 skid=max(0,skid-dt*3)
 if(nap>.95)remember('sleep')
}
function greet(){
 if(!pet.sleep){
  say('Te revoilà !');joy=1;jump=1;heart();remember('hello')
 }
}

function cat(){
 at(x,y-perchLift*u,u)
 ctx.scale(facing,1)
 const air=clip(body.height/155+sin(PI*clip(jump/.82,0,1))*.8,0,1)
 ctx.save();ctx.globalAlpha=1-.67*air
 for(let i=0;i<8;i++)oval(8,3,(88+standing*19-i*7)*(1-.28*air),12-i+air*2,'rgba(48,26,21,.021)')
 ctx.restore()
 const belly=pose==='belly'?act:0
 const spin=1-roll
 const curl=roll>0?smooth(min(1,sin(PI*spin)*1.6)):volume?0:belly
 const stretch=sin(PI*wake)**2
 const hop=sin(PI*clip(jump/.82,0,1))
 const nudge=pose==='nuzzle'?act:0
 if(volume&&jump>.82)ctx.scale(1+.06*sin((1-jump)*17),1-.1*sin((1-jump)*17))
 at(-10*sin(PI*skid)+nudge*gaze*facing*15,-62*curl-42*hop-body.height,1,
    -2*PI*smooth(spin)+(volume?0:belly)*(2.85+.11*sin(t*6))-.13*hop+.12*sin(PI*skid))
 // La prise reste au niveau du poitrail, les pattes suivent avec retard.
 const pivot=125*body.weight
 ctx.translate(0,-pivot);ctx.rotate(body.angle*facing);ctx.translate(0,pivot)
 if(!volume)ctx.scale(1+.045*body.impact,1-.115*body.impact)
 ctx.translate(0,43*curl)
 const pair=pairPose(false)
 kitten({gesture:social()?pair.move:pose,pulse:social()?pair.amount:act,sleep:smooth(nap),running:run,stance:smooth(standing),happy:max(affection,pair.bliss),eat:bite,
  blink:!volume&&t%4.1<.13||pet.rest<25&&t%3<.8,stretch,curl,
  view:Math.abs(turn),dx:gaze*facing,dy:gazeY,phase:stride,time:t,swat:social()?pair.hit:reach})
 end()
 if(pose==='box'){at(0,8*(1-act),1);crate();end()}
 if(meal){
  path('M-72-23H-1L-10 0H-63Z',gold,paper,5)
  for(let i=0;i<meal*9;i++)oval((i%7-3)*8-36,-24-5*sin(i*7),5,4,ink)
 }
 end()
 if(nap>.8){
  ctx.fillStyle=ink;ctx.font='bold '+19*u+'px system-ui'
  ctx.fillText('z Z',x+35*u,y-(95+perchLift+sin(t*2)*6)*u)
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
 const sign=x>w-112*u?-1:x<112*u?1:facing
 hearts.push({x:x+sign*(76+Math.random()*12)*u,y:y-(165+perchLift+body.height)*u,life:1})
}
function cuddle(){
 remember('stroke')
 if(joy>.45||drag?.rewarded)return
 if(drag?.kind==='stroke')drag.rewarded=true
 say('Ron ron ron…',1.6);joy=1
 heart();reward('love',9)
}
function aim(a,b){
 perch=false
 if(Math.abs(tx-x)<3*u&&Math.abs(a-x)>28*u)watch=t+.085
 lookX=a;lookY=b
 tx=clip(a,91*u,w-91*u);ty=clip(b,h*.49,h*.685)
}
function action(k){
 stopLift()
 if(pose==='zoom')tx=x=clip(x,91*u,w-91*u)
 pose='';lastInput=t
 update()
 if(k==='rest'){
  if(!pet.sleep&&pet.rest>=99)return say('Je suis en pleine forme !')
  pet.sleep=!pet.sleep;ball=null;meal=joy=0
  tx=x;ty=y
  say(pet.sleep?'Bonne sieste…':'Coucou !')
 }else{
  pet.sleep=false
  if(k==='play'){
   if(!ball)startToy(max(0,favorite(pet.games)))
   else{ball=null;tx=x;ty=y;say('Pause !')}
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
 if(pose==='zoom')tx=x=clip(x,91*u,w-91*u)
 lastInput=t;pose=''
 const a=e.clientX,b=e.clientY
 canvas.setPointerCapture(e.pointerId)
 const contact={id:e.pointerId,x:a,y:b,stamp:e.timeStamp,started:t,moved:t,pressure:e.pressure||.5}
 const ownHead=hypot((a-x)/u-body.hx,(y-b)/u-perchLift-body.height-body.hy)
 const palHead=hypot((a-palX)/(.84*u)-friend.hx,(palY-b)/(.84*u)-friend.hy)
 if(pet.duo&&!ball&&ownHead>53&&(palHead<68||hypot(a-palX,b-palY+60*u)<55*u)){
  drag={...contact,kind:'friend'};palJoy=1;bond();say(pet.palName+' ronronne…');return
 }
 if(pet.room===2&&!pet.sleep&&!ball&&ownHead>56){
  const sofa=layout(w,h,u)
  if(Math.abs(a-sofa.x)<112*sofa.scale&&b>sofa.y-104*sofa.scale&&b<sofa.y+15*sofa.scale&&perch!=='sofa'){
   visit('sofa');return
  }
  if(Math.abs(a-w*.26)<75*u&&Math.abs(b-h*.325)<90*u){
   visit('window');return
  }
 }
 const [bx,by]=bedPosition()
 if(!ball&&pet.bed&&!pet.sleep&&Math.abs(a-bx)<92*u&&b>by-30*u&&b<by+(pet.bed===4?99:30)*u){
  perch=true;watchBird=0;tx=lookX=bx;ty=h*.68;lookY=by-80*u
  return
 }
 if(!pet.sleep&&!ball&&hypot(a-w*.79,b-h*.736)<41*u){
  tool=0;ball={x:a,y:b,vx:0,vy:0};refresh()
 }
 const kind=ball?'throw':ownHead<72||hypot((a-x)*.86,b-y+(108+perchLift+body.height)*u)<108*u?'stroke':'follow'
 drag={...contact,kind,offset:a-x,origin:b,base:perchLift+body.height,turns:0,sign:0,travel:0}
 if(pet.sleep){action('rest');return}
 if(ball){Object.assign(ball,{x:a,y:b,vx:0,vy:0,passed:false,jumped:false});lookX=a;lookY=b}
 else if(kind==='stroke'){
  lookX=a;lookY=b
  cuddle()
  if(!volume&&b>y-110*u&&b<y-63*u)gesture('chin',1.4)
  tx=x;ty=y
 }
 else{paw();aim(a,b)}
}
canvas.onpointermove=e=>{
 const a=e.clientX,b=e.clientY
 lastInput=t
 if(!drag){
  if(social()||pose==='race')return
  if(e.pointerType==='mouse'&&!ball&&!pet.sleep&&!meal){
   lookX=a;lookY=b
   if(hypot(a-x,b-y+98*u)>130*u)aim(a,b)
  }
  return
 }
 if(e.pointerId!==drag.id||pet.sleep)return
 const elapsed=max(8,e.timeStamp-drag.stamp)
 const distance=hypot(a-drag.x,b-drag.y)/u
 drag.speed=distance*1000/elapsed
 drag.pressure=e.pressure||.5
 if(drag.kind==='friend'){
  if(distance>1)drag.moved=t
  Object.assign(drag,{x:a,y:b,stamp:e.timeStamp});return
 }
 // Le soulèvement se prépare par un appui immobile, jamais en pleine caresse.
 const held=max(t-drag.started,(e.timeStamp-drag.stamp)/1000)
 if(drag.kind==='stroke'&&!drag.armed&&drag.travel<10&&held>.18)drag.armed=true
 if(drag.armed&&drag.kind==='stroke'&&Math.abs(a-x-drag.offset)>24*u)drag.armed=false
 drag.travel+=distance
 if(drag.kind==='stroke'&&drag.armed&&drag.origin-b>30*u&&!roll){
  body.height=drag.base;perchLift=0;joy=0;swipe=0;wake=0
  perch=false;$('#hint').style.opacity=0;drag.kind='lift';pose='';meal=0;ty=y;tx=x;remember('lift')
 }
 if(drag.kind==='lift'){drag.x=a;drag.y=b;drag.stamp=e.timeStamp;return}
 if(ball){
  const dt=max(12,e.timeStamp-drag.stamp)
  Object.assign(ball,{x:a,y:b,vx:clip((a-drag.x)*1000/dt,-1000,1000),vy:clip((b-drag.y)*1000/dt,-1000,1000)})
  lookX=a;lookY=b
 }else if(drag.kind==='stroke'&&(hypot(a-x,b-y+(108+perchLift)*u)<125*u||hypot((a-x)/u-body.hx,(y-b)/u-perchLift-body.hy)<82)){
  lookX=a;lookY=b
  const shift=a-drag.x
  const speed=drag.speed/1000
  if(speed>.04)drag.moved=t
  if(speed>.9&&swipe<.04)paw()
  else if(!volume&&speed>.05&&pose!=='nuzzle'&&b<y-110*u)gesture('nuzzle',1.1)
  else if(!volume&&b>y-110*u&&b<y-63*u&&pose!=='chin')gesture('chin',1.35)
  if(Math.abs(shift)>.25*u){
   const sign=Math.sign(shift)
   if(drag.sign!==sign){
    if(drag.sign&&drag.sweep>33&&e.timeStamp-drag.reversed<320)drag.turns++
    else drag.turns=0
    drag.sweep=0;drag.reversed=e.timeStamp
   }
   drag.sweep=(drag.sweep||0)+Math.abs(shift)/u
   drag.sign=sign
   if(drag.turns>=3&&!roll&&!meal){roll=1;pose='';drag.turns=0;heart();remember('roll')}
  }
  cuddle()
 }
 else{drag.kind='follow';aim(a,b)}
 Object.assign(drag,{x:a,y:b,stamp:e.timeStamp})
}
canvas.onpointercancel=canvas.onpointerup=canvas.onlostpointercapture=e=>{
 if(e.pointerId===drag?.id){
  if(ball&&e.timeStamp-drag.stamp>120)ball.vx=ball.vy=0
  if(e.type==='pointercancel')body.vx=body.vy=0
  if(pose==='grab')since=min(since,t-duration+.24)
  drag=null;catchTime=t+.36
 }
}
function play(dt){
 if(!drag){
  if(ball.y<20*u){ball.y=20*u;ball.vy=Math.abs(ball.vy)*.38}
  if(tool===5){
   // Spring motor winds down to a stop before the catch.
   const motor=clip((catchTime+.6-t)*2,0,1)
   ball.vx=mix(ball.vx,(ball.vx?Math.sign(ball.vx):ball.x>w/2?-1:1)*motor*178*u,1-Math.exp(-dt*12))
   ball.vy=(h*.682-ball.y)*9
  }else if(tool===4){ball.vx=0;ball.vy=0;ball.y=h*.665}
  else if(tool===3){ball.vx*=.93;ball.vy*=.93;ball.y=mix(ball.y,h*.65,dt*6)}
  else{
   ball.vy+=(tool===1?260:1350)*u*dt
   if(tool===1){ball.vx=ball.vx*.92+sin(t*7)*10*u;ball.vy=min(190*u,ball.vy)}
  }
  ball.x+=ball.vx*dt;ball.y+=ball.vy*dt
  if(ball.x<22*u||ball.x>w-22*u){ball.x=clip(ball.x,22*u,w-22*u);ball.vx*=-.79}
  if(ball.y>h*.68){ball.y=h*.68;ball.vy*=-.58;ball.vx*=.88}
  if(t>catchTime)aim(ball.x,ball.y)
  else{
   lookX=ball.x;lookY=ball.y
   const gap=ball.x-x
   if(Math.abs(gap)>155*u&&t<catchTime-.5){
    tx=x+Math.sign(gap)*min(32*u,Math.abs(gap)-145*u);ty=h*.635
   }else{tx=x;ty=y}
  }
 }
 drawToy(ball.x,ball.y)
 if(!drag&&jump<.55&&t>catchTime&&hypot(ball.x-x,ball.y-y+17*u)<102*u){
  learn(pet.games,tool);paw();ball=null;joy=.8;skid=1;heart();say(tool===4?'Bien caché !':'Attrapé !')
  if(tool===4)gesture('box',4)
  if(pet.duo)bond()
  pet.rest=max(0,pet.rest-2);reward('play',18)
 }
}
let previous=0
function animate(ms){
 requestAnimationFrame(animate)
 const resting=body.height===0&&Math.abs(body.impact)<.01&&(!pet.duo||!palWake)&&hypot(tx-x,ty-y)<u&&volume&&!drag&&!ball&&!walk&&!standing&&!pose&&!joy&&!meal&&!wake&&!roll&&!jump&&(!pet.duo||palRun<.01)
 if(document.hidden||ms-previous<(resting?(nap>.98?48:31):1000/65)||modal.open)return
 const dt=min(.05,(ms-previous)*.001)
 previous=ms;t+=dt
 if(messageUntil&&Date.now()>messageUntil){
  $('#hint').style.opacity=0
  messageUntil=0
 }
 if(!perch&&!drag&&!ball&&t-lastInput>4&&t%6<dt){
  lookX=x+sin(t*.72)*90*u
  lookY=y-(100+38*cos(t*.81))*u
 }
 life(dt)
 const before=nap
 const idle=!drag&&!ball&&!meal&&(t-lastInput)%65>32&&(t-lastInput)%65<48&&!pose
 nap=clip(nap+(pet.sleep||idle?1:-1)*dt*1.65,0,1)
 if(before>.58&&nap<=.58&&!ball&&!meal&&!joy&&hypot(tx-x,ty-y)<u){
  wake=1;remember('stretch')
 }
 wake=max(0,wake-dt*(pet.sleep||meal||ball||drag||hypot(tx-x,ty-y)>u?3.5:.58))
 roll=max(0,roll-dt*1.12)
 swipe=max(0,swipe-dt)
 reach=sin(PI*swipe/.42)**2
 joy=max(0,joy-dt);meal=max(0,meal-dt)
 const dist=hypot(tx-x,ty-y)
 // Le chat présente son poitrail avant de repartir en sens inverse.
 const stretchIn= wake>.1&&min(x,w-x)<145*u
 const atWindow=perch==='window'&&Math.abs(tx-x)<12*u
 const target=atWindow?.43:stretchIn?(x>w/2?1:-1):social()||pet.duo&&nap>.15?-duoSide:Math.abs(tx-x)>15*u?Math.sign(x-tx):facing
 turn+=clip(target-turn,-dt*5.2,dt*5.2)
 facing=turn<0?-1:1
 pace+=((ball&&t>=catchTime||pose==='zoom'||pose==='race'?1:0)-pace)*(1-Math.exp(-dt*9))
 walk=body.weight>.05||body.height>0||jump>.82||pet.sleep||meal||nap>.12||roll||wake>.05?0:min(1,dist/(24*u))
 if(walk&&t>=watch){
  const speed=(ball&&t<catchTime?.27:1)*(pose==='zoom'?max(680,w/u):[225,175,300][pet.trait]+175*pace)*u*walk*max(0,target*turn)*smooth(standing)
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
 if(pet.room)interior(ctx,w,h,pet.light)
 else document.body.classList.remove('night')
 const [bx,by]=bedPosition()
 const sofa=layout(w,h,u)
 const liftTarget=perch==='sofa'&&hypot(x-sofa.x,y-sofa.y)<48*u?sofa.lift:
  perch===true&&pet.bed===4&&hypot(x-bx,y-h*.68)<34*u?91:0
 if(liftTarget>0&&perchLift===0&&!jump&&!pet.sleep)jump=.84
 perchLift+=clip(liftTarget-perchLift,-dt*350,dt*275)
 if(pet.room===2)miniature(ctx,w,h,u,darkRoom(pet.light),t)
 if(pet.bed)furniture(ctx,pet.bed,bx,by,u)
 if(pet.duo)companion(dt)
 cat()
 if(pet.bed)furniture(ctx,pet.bed,bx,by,u,true)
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
addEventListener('storage',e=>{if(e.key===key){const old=pet;pet=read();if(old.room!==pet.room||old.duo!==pet.duo)resize();refresh()}})
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){
  pet=read()
  if(Date.now()-pet.time>3600000)greet()
 }
 update()
 if(document.hidden){stopLift();drag=null;body.vx=body.vy=0;save()}
})
setInterval(()=>{if(!document.hidden){update();save()}},15000)
resize();update();save()
if(returning)greet()
else say(pet.sleep?'Encore cinq minutes…':pet.food<25?'Une petite bouchée ?':'Caresse-moi du bout du doigt',7)
requestAnimationFrame(animate)

if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='127.0.0.1'))navigator.serviceWorker.register('./sw.js').catch(()=>say('Mode hors ligne indisponible'))
