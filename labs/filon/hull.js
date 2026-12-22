'use strict'
// Orthogonal neighbours only. The cockpit at the centre anchors the chassis.
function contiguous(parts){
 const seen=new Set([12]),queue=[12]
 while(queue.length){
  const k=queue.pop()
  for(const n of [k-5,k+5,k-1,k+1]){
   if(seen.has(n)||!parts[n]||Math.abs(n-k)===1&&Math.floor(n/5)!==Math.floor(k/5))continue
   seen.add(n);queue.push(n)
  }
 }
 return seen.size===1+Object.keys(parts).length
}
const hullTypes={plate:['Coque',1,'#a5cbda'],jet:['Tuyère',3,'#ff9944'],solar:['Panneau',2,'#77caff']}
function mass(){
 return 1+Object.keys(g.parts).length*.065
}
function hullEdit(parts,bag,cells,piece,erase,mirror){
 const next={...parts}
 for(const i of cells){
  for(const k of mirror?[i,i+4-2*(i%5)]:[i]){
   if(k===12)continue
   if(erase)delete next[k]
   else next[k]??=piece
  }
 }
 const price=p=>Object.values(p).reduce((n,id)=>n+hullTypes[id][1],0)
 const cost=price(next)-price(parts)
 const error=!contiguous(next)?'Relie les pièces au cockpit.':cost>bag?'Il manque '+(cost-bag)+' cuivre.':''
 return {next,cost,error}
}
function hullMenu(){
 menu('Châssis libre','<div id="dockStats"></div><div id="pieces"></div><div id="chassis"></div><small id="hint" role="status"></small><div id="editTools"><button id="mirror">Miroir</button><button id="undo">Annuler</button></div>',[])
 const grid=$('#chassis'),history=[]
 let piece='plate',mirror=false,stroke=null
 function paint(change){
  const parts=change?.next||g.parts
  const jets=Object.values(parts).filter(k=>k==='jet').length
  const solar=Object.values(parts).filter(k=>k==='solar').length
  const m=1+Object.keys(parts).length*.065
  $('#dockStats').textContent='◆ '+(g.bag[0]-(change?.cost||0))+' cuivre · '+(6*(g.engine?1.4:1)*(1+jets*.14)/Math.sqrt(m)).toFixed(1)+' blocs/s · +'+(solar*.18).toFixed(2)+' ⚡/s'
  for(const [i,b] of [...grid.children].entries()){
   const id=parts[i],index=i===12?0:{solar:1,jet:2,plate:3}[id]
   b.setAttribute('aria-label',i===12?'Cockpit':(id?hullTypes[id][0]:'Case')+' '+(i+1))
   b.className=change&&id!==g.parts[i]?(change.error?'invalid':'pending'):id||i===12?'fitted':''
   b.style.backgroundPosition=index===undefined?'':index*100/7+'% 0%'
   b.textContent=index===undefined?'+':''
  }
  $('#hint').textContent=change?.error||'Glisse pour poser. Pars d’une pièce pour effacer.'
  $('#undo').disabled=!history.length
  $('#mirror').setAttribute('aria-pressed',mirror)
  for(const b of $('#pieces').children)b.setAttribute('aria-pressed',b.dataset.id===piece)
 }
 for(const [id,[label,cost]] of Object.entries(hullTypes)){
  const b=document.createElement('button')
  b.dataset.id=id;b.textContent=label+' · '+cost
  b.onclick=()=>{if(!stroke){piece=id;paint()}}
  $('#pieces').append(b)
 }
 function commit(change){
  if(!change.error&&JSON.stringify(change.next)!==JSON.stringify(g.parts)){
   history.push({parts:g.parts,cu:g.bag[0]})
   if(history.length>50)history.shift()
   g.bag[0]-=change.cost;g.parts=change.next;save()
  }
  paint()
  if(change.error)$('#hint').textContent=change.error
 }
 for(let i=0;i<25;i++){
  const b=document.createElement('button')
  b.dataset.cell=i
  b.disabled=i===12
  b.onclick=e=>{
   if(!e.detail&&!stroke)commit(hullEdit(g.parts,g.bag[0],[i],piece,!!g.parts[i],mirror))
  }
  grid.append(b)
 }
 const cellAt=e=>document.elementFromPoint(e.clientX,e.clientY)?.dataset.cell
 function trace(i){
  const p=[i%5,floor(i/5)]
  gridStroke(stroke.last||p,p,(x,y)=>stroke.cells.add(x+5*y))
  stroke.last=p
  stroke.change=hullEdit(g.parts,g.bag[0],stroke.cells,piece,stroke.erase,mirror)
  paint(stroke.change)
 }
 grid.onpointerdown=e=>{
  const i=cellAt(e)
  if(stroke||i==null||+i===12||e.button!==0)return
  grid.setPointerCapture(e.pointerId)
  stroke={id:e.pointerId,cells:new Set(),erase:!!g.parts[i]}
  trace(+i)
 }
 grid.onpointermove=e=>{
  const i=cellAt(e)
  if(stroke?.id===e.pointerId&&i!=null)trace(+i)
 }
 grid.onpointerup=e=>{
  if(stroke?.id!==e.pointerId)return
  const i=cellAt(e)
  if(i!=null)trace(+i)
  const {change}=stroke;stroke=null
  if(i==null)paint()
  else commit(change)
 }
 grid.onpointercancel=grid.onlostpointercapture=e=>{
  if(stroke?.id===e.pointerId){stroke=null;paint()}
 }
 $('#mirror').onclick=()=>{if(!stroke){mirror=!mirror;paint()}}
 $('#undo').onclick=()=>{
  if(stroke||!history.length)return
  const {parts,cu}=history.pop()
  g.parts=parts;g.bag[0]=cu;save();paint()
 }
 paint()
}
function extensions(){
 for(const [k,id] of Object.entries(g.parts)){
  const x=(k%5-2)*.49,y=(Math.floor(k/5)-2)*.52
  if(rendered){
   miniature({solar:1,jet:2,plate:3}[id],x,y,.56)
   if(id==='jet'){
    const l=.34+power()*(.61+.07*sin(t*47+x))
    for(const s of [-1,1]){
     const a=x+s*.105
     poly('#ff9d23',a-.081,y+.22,a,y+l,a+.081,y+.22)
     glow(a,y+.23,.2,'#ffd680cd')
    }
   }
   continue
  }
  c.fillStyle='#192e43';c.fillRect(x-.26,y-.26,.52,.52)
  const plate=(dx,dy,w,h,col)=>{c.fillStyle=col;c.fillRect(x+dx,y+dy,w,h)}
  plate(-.22,-.23,.44,.45,'#526776')
  plate(-.21,-.22,.42,.04,'#f2eadc')
  if(id==='solar'){
   for(let i=0;i<3;i++)for(let j=0;j<4;j++){
    plate(-.19+i*.134,-.16+j*.095,.115,.076,j%2?'#4276ba':'#275083')
   }
   plate(-.2,.19,.4,.03,'#ffcd73')
  }else if(id==='jet'){
   plate(-.18,-.21,.36,.33,'#253142')
   for(let j=0;j<4;j++)plate(-.15,-.17+j*.076,.3,.04,j%2?'#acbdc7':'#ce7440')
   poly('#8198a9',x-.09,y+.09,x+.09,y+.09,x+.2,y+.24,x-.2,y+.24)
   plate(-.15,.21,.3,.045,'#ffde84')
   const l=.35+power()*(.65+.08*sin(t*48+x))
   poly('#ff8c2c',x-.15,y+.24,x,y+l,x+.15,y+.24)
   poly('#fffddd',x-.09,y+.24,x,y+l*.68+.08,x+.09,y+.24)
   glow(x,y+.26,.47,'#ffa02991')
  }else{
   poly('#c4d2cc',x-.2,y-.18,x+.18,y-.18,x+.18,y+.08,x+.05,y+.17,x-.2,y+.17)
   for(let j=0;j<3;j++)plate(-.13,-.11+j*.066,.2,.04,'#405668')
   plate(.12,-.16,.045,.22,'#dd612b')
  }
 }
}
let touching=false
function speedLimit(){
 const thrust=Object.values(g.parts).filter(q=>q==='jet').length
 return 6*(g.engine?1.4:1)*(1+thrust*.14)/Math.sqrt(mass())
}
function advanceShip(dt,active){
 const limit=speedLimit()
 const d=active?Math.min(1,hypot(drag.dx,drag.dy)/48):0
 if(active)angle=atan2(drag.dy,drag.dx)
 const inertial=g.inertial||g.gravity
 if(g.gravity&&(g.berthed||mode==='cut')){g.vx=g.vy=0;return}
 const {ax,ay}=g.gravity?pull(g.x,g.y):{ax:0,ay:0}
 const k=inertial?d*dt*14/mass():0
 g.vx=inertial?g.vx+k*cos(angle)+ax*dt:d*limit*cos(angle)
 g.vy=inertial?g.vy+k*sin(angle)+ay*dt:d*limit*sin(angle)
 const scale=Math.max(1,hypot(g.vx,g.vy)/limit)
 g.vx/=scale;g.vy/=scale
 let impact=0
 if(!closest(g.x+dt*g.vx,g.y,.83))g.x+=dt*g.vx
 else{impact=abs(g.vx);g.vx=0}
 if(!closest(g.x,g.y+dt*g.vy,.83))g.y+=dt*g.vy
 else{impact=hypot(impact,g.vy);g.vy=0}
 if(impact&&!touching)collision(impact)
 touching=impact>0
}
function landing(){
 const site=Object.keys(g.blocks).find(k=>['base','relay','panel'].includes(g.blocks[k])&&near(...k.split(',').map(Number))<3)
 if(!site)return say('Rejoins une plateforme à moins de 3 blocs')
 if(hypot(g.vx,g.vy)>1.5)return say('Freine avec Miner avant de te poser')
 ;[g.x,g.y]=site.split(',').map(Number)
 g.vx=g.vy=0;g.berthed=site;select();save();say('Amarré · glisse pour décoller')
}
