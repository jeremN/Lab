'use strict'
{
 const key='emergence-reserve-1',W=32,H=21,N=W*H
 const names=['Brins','Sauteurs','Fauves'],ink=['#36632f','#ffecaa','#b43624']
 const clamp=x=>Math.min(1,Math.max(0,x))
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=W*30;canvas.height=H*30
 canvas.setAttribute('aria-label','Biomes et populations du Val')
 let world,timer,selected=-1,remaining=0,looping=false
 const random=()=>((world.seed=(Math.imul(world.seed,1664525)+1013904223)>>>0)/4294967296)
 function fresh(){
  world={seed:Math.floor(Math.random()*1e8),turn:0,climate:0,lines:[],events:[],cells:[]}
  for(let k=0;k<3;k++)world.lines.push({k,parent:-1,born:0,water:.5,roam:.5})
  for(let i=0;i<N;i++){
   const x=i%W,y=Math.floor(i/W)
   const level=clamp(.19+.5*x/W+.17*Math.sin(y*.44+x*.17)+.11*Math.cos(y*.62-x*.34)+random()*.08)
   world.cells.push({level,wet:1-level,id:[0,random()<.42?1:-1,random()<.083?2:-1],sick:0})
  }
 }
 try{
  world=LabSession.read(key,s=>s.cells?.length===N&&s.lines?.length>0&&s.lines.length<=400&&Array.isArray(s.events)&&s.cells.every(a=>a.id?.length===3))
  if(world.cells.length!==N||!world.lines.length||world.lines.length>400)fresh()
 }catch{fresh()}
 function neighbour(i){
  const x=i%W,d=Math.floor(random()*4)
  return d===0?(x?i-1:i):d===1?(x<W-1?i+1:i):d===2?(i>=W?i-W:i):(i<N-W?i+W:i)
 }
 function inherit(id){
  if(random()>.00048||world.lines.length>=400)return id
  const p=world.lines[id]
  return world.lines.push({k:p.k,parent:id,born:world.turn,water:clamp(p.water+random()*.44-.22),roam:clamp(p.roam+random()*.34-.17)})-1
 }
 function step(){
  const {cells,lines,climate}=world
  const age=++world.turn,climateShift=climate===0?.24*Math.sin(age*.072):climate===1?.26:-.26
  if(random()<.055){
   const i=Math.floor(random()*N)
   cells[i].sick=6
   world.events.unshift('An '+age+' · Fièvre dans la vallée')
   world.events.length=Math.min(6,world.events.length)
  }
  // Random sequential turns. Each tile has room for one of each guild.
  for(let i=0;i<N;i++){
   const cell=cells[i]
   cell.wet=clamp(cell.wet*.86+.14*(1-cell.level+climateShift))
   if(cell.sick){
    if(cell.sick-- > 3&&random()<.35)cells[neighbour(i)].sick=4
    if(random()<.28)cell.id[1]=-1
   }
  }
  for(let k=2;k>=0;k--){
   const first=Math.floor(random()*N),direction=random()<.5?1:-1
   for(let j=0;j<N;j++){
    const i=(first+j*direction+N)%N,a=cells[i],id=a.id[k]
    if(id<0)continue
    const trait=lines[id],stress=Math.abs(a.wet-trait.water)
    const b=cells[neighbour(i)]
    const fed=!k||a.id[k-1]>=0
    if(random()<(k===2?.022:k?.045:.018)+stress*stress*.24+(fed?0:k===2?.084:.19)){a.id[k]=-1;continue}
    if(k&&fed&&random()<.51)a.id[k-1]=-1
    if(b.id[k]>=0)continue
    if(fed&&random()<[.82,.53,.52][k]*(1-.67*stress))b.id[k]=inherit(id)
    else if(k&&random()<trait.roam&&(b.id[k-1]>=0&&!fed||Math.abs(b.wet-trait.water)<stress)){
     b.id[k]=id;a.id[k]=-1
    }
   }
  }
  const live=new Set()
  for(const a of cells)for(const id of a.id)live.add(id)
  lines.forEach((v,i)=>{if(!live.has(i)&&!v.end)v.end=age})
 }
 function draw(){
  const counts=[0,0,0],living=new Map()
  world.cells.forEach(({wet,id,sick},i)=>{
   const x=i%W*30,y=Math.floor(i/W)*30
   g.fillStyle=wet>.78?'#75aa9f':wet>.51?'#98ba78':wet>.29?'#c3c478':'#e4be7c'
   g.fillRect(x,y,30,30)
   if(sick){g.fillStyle='#96507388';g.fillRect(x,y,30,30)}
   id.forEach((line,k)=>{
    if(line<0)return
    counts[k]++;living.set(line,(living.get(line)||0)+1)
    g.fillStyle=ink[k]
    if(!k){
     g.beginPath();g.ellipse(x+9,y+15,4,8,-.52,0,7);g.ellipse(x+14,y+11,3,7,.54,0,7);g.fill()
    }else{
     g.beginPath()
     if(k===1)g.arc(x+19,y+18,5,0,7)
     else{g.moveTo(x+21,y+2);g.lineTo(x+29,y+14);g.lineTo(x+13,y+14)}
     g.fill();g.strokeStyle='#52372b';g.lineWidth=1.5;g.stroke()
    }
   })
   if(i===selected){g.strokeStyle='white';g.lineWidth=3;g.strokeRect(x+2,y+2,26,26)}
  })
  el('era').textContent='Génération '+world.turn+' · '+living.size+' lignées vivantes'
  el('census').innerHTML=names.map((n,k)=>'<div>'+n+'<strong>'+counts[k]+'</strong></div>').join('')
  el('record').textContent=(world.events[0]||'Aucune fièvre observée.')+' · '+world.lines.filter(a=>a.end).length+' lignées disparues'
  if(selected>=0){
   const a=world.cells[selected]
   el('observe').textContent='Humidité '+Math.round(a.wet*100)+' % · '+(a.sick?'Fièvre · ':'')+a.id.map((n,k)=>n<0?'':names[k]+' № '+(n+1)).filter(Boolean).join(' · ')
  }
  const list=el('lineage');list.replaceChildren()
  world.lines.forEach((v,i)=>{
   const li=document.createElement('li')
   li.textContent=names[v.k]+' № '+(i+1)+(v.parent<0?' · origine':' ← № '+(v.parent+1))+' · '+v.born+' – '+(v.end||'présent')+' · humidité préférée '+Math.round(100*v.water)+' % · mobilité '+Math.round(100*v.roam)+' %'
   list.append(li)
  })
  try{LabSession.write(key,JSON.stringify(world))}catch{el('record').textContent+=' · Sauvegarde indisponible'}
 }
 canvas.onclick=e=>{
  const r=canvas.getBoundingClientRect()
  selected=Math.min(H-1,Math.floor((e.clientY-r.top)*H/r.height))*W+Math.min(W-1,Math.floor((e.clientX-r.left)*W/r.width))
  draw()
 }
 function pause(){
  clearTimeout(timer);remaining=0;looping=false;el('playLife').textContent='Observer en continu'
 }
 function advance(){
  if(document.hidden||el('wild').hidden)return pause()
  for(let i=0,n=looping?1:Math.min(50,remaining);i<n;i++){step();if(!looping)remaining--}
  draw()
  if(looping||remaining)timer=setTimeout(advance,looping?260:12)
  else pause()
 }
 for(const [id,n] of [['generation',1],['century',100],['epoch',1000]])el(id).onclick=()=>{pause();remaining=n;el('playLife').textContent='Pause';advance()}
 el('playLife').onclick=()=>{if(looping||remaining)return pause();looping=true;el('playLife').textContent='Pause';advance()}
 el('restart').onclick=()=>{if(confirm('Remplacer cette réserve et son arbre des lignées ?')){pause();fresh();selected=-1;el('observe').textContent='Nouvelle réserve';el('climate').selectedIndex=0;draw()}}
 el('climate').selectedIndex=world.climate
 el('climate').onchange=e=>{world.climate=e.target.selectedIndex;draw()}
 function open(reserve){
  pause();el('fields').hidden=reserve;el('wild').hidden=!reserve
  for(const id of ['farms','reserve'])el(id).setAttribute('aria-pressed',String((id==='reserve')===reserve))
  if(reserve){el('landscape').append(canvas);draw()}
 }
 el('farms').onclick=()=>open(false);el('reserve').onclick=()=>open(true)
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
 if(location.hash==='#reserve')open(true)
}
