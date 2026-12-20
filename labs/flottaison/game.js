import {harbour} from "./harbour.js"
import {mass,modules,amount,install,names,tide,initial,count,load,heel,margin,move,brace,voyage} from './flot.js'
const $=s=>document.querySelector(s)
let canvas=$('canvas'),ctx,view
const seaMarks=Array.from({length:500},(_,i)=>[
 (Math.sin(i*157.9)*4987.1%1+1)%1,(Math.cos(i*17.3)*375.2%1+1)%1
])
const goods=['Bois','Métal','Vivres'],colors=['#e69749','#a7c7c7','#bfd877']
let g=initial(),port=0,item=0,busy=false,start=0
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
function button(parent,label,active,action){
 const el=document.createElement('button')
 el.innerHTML=label
 el.setAttribute('aria-pressed',String(active))
 el.disabled=busy
 el.onclick=action
 $(parent).append(el)
 return el
}
const signed=v=>(v>0?'+':'')+String(v).replace('.',',')
function update(){
 view?.refresh()
 const module=g.modules[port]
 $('#module').disabled=busy||!g.braced[port]||!!module
 $('#module').textContent=module?modules[module][0]:'Équiper'

 $('#weather').textContent='Relève '+Math.min(g.turn+1,10)+'/10 · Houle '+(tide[g.turn]||0)
 $('#piers').replaceChildren()
 $('#supply').replaceChildren()
 for(let i=0;i<3;i++){
  const m=margin(g,i)
  const el=button('#piers',(g.braced[i]?'✓ ':'')+names[i]+'<br>'+ (g.modules[i]?modules[g.modules[i]][0]+' · ':'Marge ')+signed(m),i===port,()=>{port=i;update()})
  el.classList.toggle('bad',m<0)
  button('#supply',goods[i]+' <b>'+count(g,i)+'</b><br>Collecte +'+amount(g,port,i),item===i,()=>{item=i;update()})
 }
 $('#build').disabled=busy||g.braced[port]||count(g,0)<2||!count(g,1)
 $('#build').innerHTML=g.braced[port]?'Renforcé ✓':'Renforcer<br>2 bois · 1 métal'
 $('#send').disabled=busy||!g.stock[port][item]
 $('#send').innerHTML='Transférer<br>'+goods[item]+' × '+g.stock[port][item]
 $('#sail').disabled=busy
 $('#sail').textContent=busy?'En mer…':'Collecter +'+amount(g,port,item)
 const forecast=structuredClone(g)
 voyage(forecast,port,item)
 const margins=names.map((n,i)=>margin({...forecast,turn:g.turn},i))
 const overloaded=margins.findIndex(m=>m<0)
 const weight=amount(g,port,item)*mass[item]
 const risk=overloaded>=0?('Surcharge · '+names[overloaded]+' '+signed(margins[overloaded])+' · Transfère du stock avant le départ.'):forecast.lost.startsWith('Les réserves')?'Vivres insuffisants pour la relève':'Renfort manquant avant la dernière relève'
 $('#log').textContent=busy?'La navette revient vers le ponton « '+names[port]+' ».':forecast.lost?'⚠ '+risk:'Charge +'+weight+' · Marges '+margins.map(signed).join(' / ')+' · Vivres '+count(forecast,2)
 $('#log').style.color=forecast.lost&&!busy?'#ff9b78':''
}
$('#module').onclick=()=>{
 $('#choices').replaceChildren()
 for(const [key,[title,desc]] of Object.entries(modules)){
  const el=button('#choices',title+'<br>'+desc,false,()=>{
   install(g,port,key);$('#moduleBox').close();update()
  })
  el.disabled=key==='kitchen'&&g.modules.includes(key)
 }
 $('#moduleBox').showModal()
}
$('#moduleBox>button').onclick=()=>$('#moduleBox').close()
$('#build').onclick=()=>{brace(g,port);update()}
$('#help').onclick=()=>$('#guide').showModal()
$('#guide button').onclick=()=>$('#guide').close()
$('#send').onclick=()=>{
 $('#transfer').replaceChildren()
 $('#manifest').textContent='Déplacer 1 unité de '+goods[item].toLowerCase()+' depuis « '+names[port]+' » vers…'
 for(let i=0;i<3;i++)if(i!==port)button('#transfer',names[i],false,()=>{
  move(g,port,i,item);$('#transferBox').close();update()
 })
 $('#transferBox').showModal()
}
$('#transferBox>button').onclick=()=>$('#transferBox').close()
$('#sail').onclick=()=>{
 if(busy)return
 busy=true;start=performance.now();update()
 setTimeout(()=>{
  voyage(g,port,item);busy=false;update()
  if(g.lost||g.turn>=10){
   $('#end h2').textContent=g.lost?'À la dérive':'Le jour se lève'
   $('#end p').textContent=g.lost||'Les 36 habitants sont à l’abri. Les trois pontons ont tenu pendant le grain.'
   $('#end').showModal()
  }
 },still?20:1750)
}
$('#end').oncancel=e=>e.preventDefault()
$('#end button').onclick=()=>{g=initial();item=port=0;$('#end').close();update()}
function flat(){
 ctx=canvas.getContext('2d')
 $('#reset').hidden=true
 let W,H,S,Y
function resize(){
 const d=Math.min(devicePixelRatio,1.8)
 W=canvas.clientWidth;H=canvas.clientHeight
 canvas.width=W*d;canvas.height=H*d
 S=Math.min(W/796,H/467);Y=H*.59
 ctx.setTransform(d,0,0,d,0,0)
}
new ResizeObserver(resize).observe(canvas)
canvas.onclick=e=>{
 const x=(e.offsetX-W/2)/S,y=(e.offsetY-Y)/S
 if(!busy&&Math.abs(x)<364&&y>-156&&y<130){
  port=1+Math.round(x/247);update()
 }
}
function poly(color,...p){
 ctx.fillStyle=color;ctx.beginPath()
 for(let j=0;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1])
 ctx.closePath();ctx.fill()
}
function line(color,width,...p){
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
 for(let j=0;j<p.length;j+=2)ctx.lineTo(p[j],p[j+1])
 ctx.stroke()
}
function oval(color,x,y,w,h){
 ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill()
}
function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function glow(x,y,r){
 const light=ctx.createRadialGradient(x,y,0,x,y,r)
 light.addColorStop(0,'#ffec9faa');light.addColorStop(1,'#ffbc5000')
 oval(light,x,y,r,r)
}
function crate(x,y,c){
 rect('#52372a',x-11,y-15,22,17);rect(c,x-10,y-14,19,14)
 poly('#fff1bd',x-10,y-14,x-5,y-18,x+14,y-18,x+9,y-14)
 poly('#653e2c',x+9,y,x+14,y-4,x+14,y-18,x+9,y-14)
 line('#45362f88',2,x-7,y-12,x+6,y-2)
}
function house(x,y,w,h){
 rect('#47352e',x-w/2,y-h,w,h)
 for(let j=3;j<w;j+=6)rect('#714936',x-w/2+j,y-h,3,h)
 for(let j=6;j<w-8;j+=15){rect('#241f22',x-w/2+j-2,y-h+6,12,16);rect('#ffdb85',x-w/2+j,y-h+8,8,11)}
 poly('#1c2a30',x+w/2,y,x+w/2+17,y-11,x+w/2+17,y-h-10,x+w/2,y-h)
 poly('#98462b',x-w/2-5,y-h,x-w/2+10,y-h-21,x+w/2+12,y-h-21,x+w/2+4,y-h)
 for(let i=0;i<w;i+=8)line('#bf6940',2,x-w/2+i,y-h-1,x-w/2+i+12,y-h-20)
 line('#f3b26d',3,x-w/2-5,y-h,x+w/2+4,y-h)
}
function lighthouse(t){
 poly('#eccea0',-28,4,-15,-146,15,-146,28,4)
 poly('#927359',8,-146,15,-146,28,4,9,4)
 for(let i=0;i<2;i++){
  const y=-52-i*60,r=27+y*.082
  poly('#993b27',-r,y,r,y,r+2,y+22,-r-2,y+22)
 }
 for(let i=0;i<3;i++)rect('#293439',-7,-69-i*30,6,12)
 rect('#1a2a2e',-30,-150,60,8)
 rect('#ffcf66',-16,-179,32,28)
 for(let i=-1;i<=1;i++)rect('#443832',i*16-1,-180,3,32)
 poly('#b74929',-26,-179,0,-201,26,-179)
 line('#251e20',3,0,-198,0,-216)
 poly('#f5a044',0,-215,26,-210,0,-206)
 const dx=Math.cos(t*.56)*450,dy=Math.sin(t*.56)*105
 const beam=ctx.createLinearGradient(0,-164,dx,dy-164)
 beam.addColorStop(0,'#ffe39788');beam.addColorStop(1,'#ffda8100')
 poly(beam,0,-169,dx,dy-224,dx,dy-104,0,-159)
 glow(0,-164,63)
}
function dock(i,t){
 const selected=i===port
 oval('#061f2b88',0,33,119,51)
 poly('#13282d',-110,5,0,44,110,5,108,38,0,79,-108,38)
 poly('#553f32',-110,0,0,39,0,70,-110,29)
 for(let j=-4;j<=4;j++){
  const x=j*22,y=62-Math.abs(j)*8
  line('#c97439',5,x,y-25,x,y+5)
  oval('#0c1c20',x,y-8,7,10);oval('#704932',x,y-8,3,5)
 }
 line(g.braced[i]?'#ffba47':'#ece4b7',4,-108,25,0,65,108,25)
 poly('#bd8856',-113,0,0,-46,113,0,0,43)
 for(let j=0;j<15;j++)line('#805735',1.8,-110+j*7.4,-j*3,j*7.4,42-j*2.8)
 if(selected)line('#ffd482',3,-113,2,0,46,113,2)
 if(i===1){house(-41,-2,49,32);house(39,1,39,29);lighthouse(t)}
 if(i===0){
  house(-36,-9,73,43)
  line('#382c23',10,27,7,34,-112,82,-34)
  line('#e9a347',5,26,5,33,-105,80,-33)
  line('#412e1e',6,11,-77,95,-101)
  line('#32251f',2,33,-111,95,-101,95,-29)
  crate(95,-19,'#ec9b48')
 }
 if(i===2){
  house(15,-13,75,59);house(-40,0,55,34)
  rect('#75432d',37,-122,13,39);rect('#e09956',35,-118,17,5)
  for(let j=0;j<7;j++){
   const k=(j/7+t*.18)%1
   oval('#eab78627',43+37*k,-124-59*k,5+k*16,6+12*k)
  }
 }
 let n=0
 g.stock[i].forEach((amount,k)=>{for(let j=0;j<amount;j++){
  crate(-44+n%5*21,23-(n%5)*1.5-17*Math.floor(n/5),colors[k]);n++
 }})
 for(const s of [-1,1]){
  line('#352b26',4,82*s,4,82*s,-17)
  oval('#ffcc63',s*82,-19,4,5);glow(s*82,-20,17)
 }
}
function draw(now){
 const t=still?0:now/1000
 const storm=(tide[g.turn]||0)/5
 ctx.clearRect(0,0,W,H)
 const sea=ctx.createLinearGradient(0,0,0,H)
 sea.addColorStop(0,'#0b2830');sea.addColorStop(.24,storm>.6?'#335360':'#33777a');sea.addColorStop(.67,'#15525c');sea.addColorStop(1,'#0b2830')
 rect(sea,0,0,W,H)
 for(let i=0;i<500;i++){
  const x=((seaMarks[i][0]*(W+80)+t*(3+i%11))%(W+80))-60,y=seaMarks[i][1]*H+Math.sin(i+t*2)*(1+storm*3)
  line(i%4?'#0c323e43':'#c6f4ce4a',1+i%3,x,y,x+6,y-1,x+13+i%27,y)
 }
 if(storm>.5){
  for(let i=0;i<110;i++){
   const x=(seaMarks[i][0]*W+t*64)%W,y=(seaMarks[i][1]*H+t*225)%H
   line('#dbe3eb41',1,x,y,x-5,y-15)
  }
 }
 ctx.save();ctx.translate(W/2,Y);ctx.scale(S,S)
 const h=[0,1,2].map(i=>(i===1?-31:16)+load(g,i)*3+(i-1)*heel(g)*2+Math.sin(t*1.6+i*1.85)*(4+storm*7))
 for(let i=0;i<2;i++){
  const x=(i-1)*247
  for(const z of [-17,0,7])line('#442f26',z===0?17:3,x+83,h[i]+z,x+167,h[i+1]+z)
  for(let j=0;j<=8;j++){
   const a=x+83+j*10.5,b=h[i]+(h[i+1]-h[i])*j/8
   line('#dda267',3,a,b-5,a,b+4)
   if(j%2===0)line('#825537',3,a,b-17,a,b)
  }
 }
 for(const i of [1,0,2]){
  ctx.save();ctx.translate((i-1)*247,h[i]);ctx.rotate(heel(g)*.014+Math.sin(t+i)*.03)
  dock(i,t);ctx.restore()
 }
 const phase=busy?Math.min(1,(now-start)/1750):0
 const x=(port-1)*247+(port===2?-1:1)*Math.sin(phase*Math.PI)*168,y=h[port]+119+Math.sin(phase*Math.PI)*41+Math.sin(t*2)*3
 ctx.save();ctx.translate(x,y)
 for(const s of [-1,1])line('#e2efd985',2,-32,s*7,-47,s*11,-76,s*14)
 poly('#111e24',-39,-8,39,-8,20,10,-29,10)
 line('#ffab63',4,-39,-9,39,-9)
 rect('#dbd9bc',-19,-26,20,17);rect('#33424b',-16,-23,14,7)
 rect('#9e3f27',-24,-29,30,4);crate(14,-9,colors[item])
 ctx.restore();ctx.restore()
}
let last=0
function loop(now){
 if(!document.hidden&&now-last>(still?220:33)){draw(now);last=now}
 requestAnimationFrame(loop)
}
resize();requestAnimationFrame(loop)
}
function fallback(){
 view=null
 const other=canvas.cloneNode()
 canvas.replaceWith(other);canvas=other
 canvas.style.touchAction='manipulation'
 flat()
}
try{
 view=harbour(canvas,i=>{if(!busy){port=i;update()}},still)
 canvas.addEventListener('webglcontextlost',fallback,{once:true})
 function loop(now){
  if(!view)return
  if(!document.hidden)view.draw(now,g,port,item,busy,start)
  requestAnimationFrame(loop)
 }
 requestAnimationFrame(loop)
}catch(error){console.warn(error);fallback()}
update()
