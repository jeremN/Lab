import {landscape,use,road,rect,line,oval,glow,rand} from './paysage.js'
const $=s=>document.querySelector(s),screen=$('canvas'),c=screen.getContext('2d')
const {sin,cos,PI,min,max,round,abs,floor}=Math
const layers=landscape(),ink='#2e2131',ivory='#fff4c2'
let w,h,zoom
function resize(){
 zoom=max(1.3,min(innerHeight/320,innerWidth/225))
 screen.width=w=round(innerWidth/zoom);screen.height=h=round(innerHeight/zoom);use(c)
}
resize();addEventListener('resize',resize)
const saveKey='valbrume.gue.1'
let stage=0
try{stage=Number(localStorage.getItem(saveKey))}catch{}
if(![0,1,2,3,4].includes(stage))stage=0
const stops=[254,507,782,1030,254]
let x=[177,270,526,796,1000][stage],to=x,face=stage===4?-1:1,cam=x,walking=false,t=0,last=0
let battle=false,hp,enemy,focus,turn,impact=0,block=false,lock=0,mode='roam'
function save(n){stage=n;try{localStorage.setItem(saveKey,n)}catch{}}
function panel(message,buttons=[]){
 $('#message').textContent=message
 $('#actions').replaceChildren()
 for(const [label,action,gold,disabled] of buttons){
  const button=document.createElement('button')
  button.textContent=label;button.onclick=action;button.disabled=!!disabled
  if(gold)button.className='gold'
  $('#actions').append(button)
 }
}
function roam(){
 mode='roam';battle=false;$('#bars').replaceChildren()
 const near=abs(stops[stage]-x)<24
 $('#task').textContent=['Le vieux moulin','Le pont des eaux','La maison bleue','Le bois roux','Retour au moulin'][stage]
 const titles=['Parler à Lise','Recueillir la rosée','Accorder la cloche','Affronter le Grand-Duc','Rendre la cloche']
 const target=stops[stage]
 const hint=['Touche le chemin pour rejoindre Lise, la meunière.','Recueille la rosée au pied de la cascade.','Porte la rosée au sonneur de la maison bleue.','Le gardien attend sous les érables.','Le passage est libre. Lise attend la cloche.'][stage]
 panel(hint,[[near?titles[stage]:(target>x?'Aller à droite →':'← Aller à gauche'),()=>{if(near)interact();else to=target},true]])
}
function interact(){
 to=x;mode='dialogue'
 if(stage===3)return fight()
 const texts=[
 'Lise  ·  Le moulin tourne à vide. Le Grand-Duc retient le vent. Prends ma cloche et baigne-la dans la rosée du pont.',
 'Sur la rambarde, une goutte vibre au son de la cascade. La cloche retrouve sa première note.',
 'Nol  ·  Ta cloche est prête. Quand le Grand-Duc ouvre les ailes, protège-toi. Deux notes suffiront pour faire sonner la cloche.',
 '',
 'Lise  ·  Écoute les ailes du moulin ! Le vent est revenu à Valbrume. Merci, petite messagère.'
 ]
 panel(texts[stage],[[['Prendre la cloche','Garder la rosée','Vers le bois roux','','Rejouer'][stage],()=>{save((stage+1)%5);roam()},true]])
}
function fight(){
 battle=true;mode='fight';hp=25;enemy=39;focus=0;turn=0;impact=0;lock=0
 $('#task').textContent='Le gardien du gué'
 combatUI()
}
function combatUI(result=''){
 $('#bars').innerHTML='<div>Iris · '+hp+'/25<i style="width:'+100*hp/25+'%"></i></div><div>Grand-Duc · '+enemy+'/39<i style="width:'+100*enemy/39+'%"></i></div>'
 if(!enemy||!hp){
  mode='end'
  panel(enemy?'Iris reprend son souffle sous les érables.':'Le Grand-Duc replie ses ailes. Le vent se lève !',enemy?[['Réessayer',fight,true],['Reculer',roam]]:[['Revenir au village',()=>{save(4);roam()},true]])
  return
 }
 const power=[4,12,5][turn%3]
 panel(result+' '+(power===12?'Ailes ouvertes · rafale':'Coup de bec')+' (−'+power+') · Notes '+focus+'/2',
 [['Frapper',()=>move('hit')],['Parer',()=>move('guard'),power===12],['Cloche',()=>move('bell'),focus===2,focus<2]])
}
function move(id){
 if(t<lock||mode!=='fight'||(id==='bell'&&focus<2))return
 lock=t+.48;impact=t;block=id==='guard'
 const dmg=id==='bell'?18:block?0:6
 enemy=max(0,enemy-dmg)
 const loss=enemy&&!block?[4,12,5][turn%3]:0
 hp=max(0,hp-loss);turn++;focus=id==='bell'?0:min(2,focus+1)
 combatUI(block?'Parade !':'−'+dmg+' au gardien.')
}
roam()
function aim(e){
 if(mode!=='roam')return
 to=max(70,min(1140,cam+(e.clientX/innerWidth-.5)*w))
}
screen.onpointerdown=e=>{screen.setPointerCapture(e.pointerId);aim(e)}
screen.onpointermove=e=>{if(screen.hasPointerCapture(e.pointerId))aim(e)}
addEventListener('keydown',e=>{
 if(mode==='roam'&&['ArrowLeft','ArrowRight'].includes(e.key))to=max(70,min(1140,x+(e.key==='ArrowLeft'?-55:55)))
 if(e.key==='Enter'&&document.activeElement.tagName!=='BUTTON')$('#actions button')?.click()
})
function person(X,Y,dir,hero){
 c.save();c.translate(round(X),round(Y));c.scale(dir,1)
 const step=hero&&walking?sin(t*16):0
 oval(0,0,10,2,'#17223966')
 for(const d of [-1,1])rect(-2+d*(3+step*3),-8,5,8-max(0,d*step*4),ink)
 c.translate(0,-round(abs(step)*2+sin(t*3)*.65))
 const coat=hero?'#c73b32':'#315782'
 oval(0,-12,7,7,ink);rect(-5,-17,10,10,coat)
 rect(0,-15,4,8,'#ffd989');rect(3,-14,3,8,ink)
 oval(0,-23,9,9,ink);oval(2,-22,6,6,'#ffca85')
 rect(5,-24,2,4,ink);rect(2,-21,2,1,'#e37759')
 oval(-5,-25,4,7,hero?'#592f36':'#d99b59')
 for(let j=0;j<7;j++)rect(-5-j,-37+j*1.6,4+j*2,2,j<6?coat:ink)
 rect(-11,-28,22,2,hero?'#ff8b39':ivory)
 rect(-6,-18,12,3,hero?'#f46331':ivory)
 if(hero){
  for(let j=0;j<13;j++)rect(-6-j,-18+sin(j*.37+t*6)*2,2,3,j<10?'#d82d29':'#ffb433')
  line(-4,-30,-9,-40,ivory,2);rect(-9,-40,4,5,'#ffda78')
  rect(-9,-15,6,9,ink);rect(-8,-14,4,6,light)
 }
 c.restore()
}
const light='#ae703c'
function owl(X,Y,scale){
 c.save();c.translate(round(X),round(Y));c.scale(scale,scale)
 oval(0,0,36,5,'#10263277')
 for(const s of [-1,1]){
  rect(s*11-6,-10,13,9,ink);rect(s*11-8,-4,14,4,'#e69b36')
 }
 c.translate(0,round(sin(t*2)*2))
 oval(0,-30,29,30,ink);oval(0,-30,24,28,'#895135')
 for(let i=0;i<5;i++)for(let j=-2;j<=2;j++)oval(j*7,-35+i*5,4,3,(i+j)%2?'#bd7541':'#e4ad55')
 for(const s of [-1,1]){
  c.save();c.scale(s,1)
  c.save();c.translate(21,-47);c.rotate(battle&&turn%3===1?-1.17+.08*sin(t*5):-.2)
  for(let j=0;j<5;j++){
   oval(j*4,11-j,8,28-j*2,ink);oval(j*4,10-j,6,25-j*2,j%2?'#42625d':'#31544e')
   oval(j*4,28-3*j,3,4,'#91a259')
  }c.restore()
  for(let j=0;j<3;j++){
   line(12,-54,17+j*6,-86+j*6,ink,4)
   line(13,-55,18+j*6,-85+j*6,'#b67b49',2)
   oval(18+j*6,-85+j*6,4,2,'#b6cb4a')
  }
  c.restore()
 }
 oval(0,-55,30,20,ink)
 for(const s of [-1,1]){
  oval(13*s,-55,14,15,'#edc78d');oval(12*s,-54,10,11,ink)
  oval(12*s-2,-53,6,7,'#ffab25');oval(12*s-3,-53,3,6,ink);rect(12*s-5,-58,3,3,ivory)
  line(0,-59,s*27,-73,'#234144',5);line(0,-60,s*28,-74,'#6d8957',2)
 }
 for(let j=0;j<7;j++)rect(j-6,-51+2*j,13-2*j,2,'#ff962d')
 c.restore()
}
const sparks=Array.from({length:92},()=>[rand()*1500,rand()*150,rand()*7])
function animate(now){
 const dt=min(.05,(now-last)/1000);last=now;t+=dt
 const old=x
 if(mode==='roam')x+=Math.sign(to-x)*min(abs(to-x),dt*95)
 walking=x!==old
 if(walking&&(x===to||(abs(x-stops[stage])<24)!==(abs(old-stops[stage])<24)))roam()
 cam+=((battle?1030:x)-cam)*(1-Math.exp(-dt*9))
 const cx=round(w/2-cam),cy=round(h*.56)
 rect(0,0,w,h,'#122c30')
 function layer(i){
  const [img,z]=layers[i]
  c.drawImage(img,round(w/2-500-cam*z),cy-420)
 }
 for(let i=0;i<4;i++)layer(i)
 c.save();c.translate(cx,cy)
 for(let i=0;i<38;i++){
  const y=-98+((t*64+i*19)%88)
  rect(484+i*13%41,y,2,6+i%7,i%3?'#eeffffb0':'#6cbec3')
  oval(485+i*17%44,-9+sin(t*5+i)*2,3,2,'#ddffffb0')
 }
 for(let i=0;i<28;i++)rect(464+(i*17)%75,49+(t*22+i*29)%110,7,1,'#cbf9ddad')
 // Waterwheel and lanterns
 const a=t*(stage===4?.85:.22)
 for(let i=0;i<12;i++){
  const b=a+i*PI/6
  line(331,-20,331+cos(b)*22,-20+sin(b)*22,ink,3)
  line(331+cos(b)*21,-20+sin(b)*21,331+cos(b+PI/6)*21,-20+sin(b+PI/6)*21,light,4)
 }
 oval(332,-19,5,5,ink);oval(332,-19,3,3,'#ecad52')
 person(254,road(254)-4,-1,false);person(782,road(782)-3,-1,false)
 if(!battle){
  if(stage<4)owl(1086,road(1056),1)
  person(x,road(x)+5,face=walking?Math.sign(x-old):face,true)
  const tx=stops[stage]+(stage===3?26:0),ty=road(tx)-58+sin(t*4)*3
  glow(tx,ty,21,'#ffd55dcc')
  for(let j=-6;j<=6;j++)rect(tx-5+abs(j)*.7,ty+j,11-abs(j)*1.4,1,ivory)
  rect(tx-1,ty-4,2,5,ink);rect(tx-1,ty+2,2,2,ink)
 }
 c.restore()
 layer(4)
 glow(w*.2,h*.2,w*.56,'#ffb34224')
 const vignette=c.createRadialGradient(w/2,h*.51,min(w,h)*.34,w*.5,h*.51,Math.hypot(w,h)*.55)
 vignette.addColorStop(0,'transparent');vignette.addColorStop(1,'#1015347a')
 rect(0,0,w,h,vignette)
 for(const [px,py,u] of sparks){
  const sx=px+cx+sin(t+u)*12,sy=cy+52-py+8*cos(t+u)
  if(sx<0||sx>w)continue
  glow(sx,sy,7,'#ffd34570');rect(sx,sy,2,2,ivory)
 }
 if(battle){
  rect(0,0,w,h,'#11193669')
  const s=min(w/240,h/295,1.55),pulse=impact?max(0,1-(t-impact)*2.5):0
  const base=h*.59
  const hero=w*.28+s*(block?0:24)*sin(PI*pulse)
  c.save();c.translate(round(hero),round(base));c.scale(s*1.48,s*1.48);person(0,0,1,true);c.restore()
  owl(w*.68+pulse*6,base,s)
  if(pulse)glow(block?hero:w*.68,base-39*s,60*pulse,block?'#8ff5ff':'#ffeeb1')
 }
 requestAnimationFrame(animate)
}
requestAnimationFrame(animate)
