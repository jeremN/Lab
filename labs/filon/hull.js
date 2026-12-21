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
function hullMenu(piece='plate',text=''){
 const spec=hullTypes[piece]
 menu('Châssis libre','<p>Cuivre · '+g.bag[0]+'　 Masse · '+Math.round(mass()*100)+' %</p><p>Choisis une pièce, puis une case voisine. Retouche une pièce pour la récupérer.</p><div id="chassis"></div><small>'+text+'</small>',
 Object.entries(hullTypes).map(([id,[label,cost]])=>[(id===piece?'◆ ':'')+label+' · '+cost+' cuivre',()=>hullMenu(id)]))
 for(let i=0;i<25;i++){
  const b=document.createElement('button'),old=g.parts[i]
  b.textContent=i===12?'▲':old?{plate:'■',jet:'▼',solar:'▥'}[old]:'+'
  b.disabled=i===12;b.style.color=old?hullTypes[old][2]:i===12?'white':'#708b9b'
  b.setAttribute('aria-label',(old?hullTypes[old][0]:'Case')+' '+(i+1))
  b.onclick=()=>{
   const candidate={...g.parts}
   if(old)delete candidate[i]
   else candidate[i]=piece
   dialog.close()
   if(!contiguous(candidate))return hullMenu(piece,'Toutes les pièces doivent tenir au cockpit.')
   if(!old&&g.bag[0]<spec[1])return hullMenu(piece,'Cuivre insuffisant.')
   g.bag[0]+=old?hullTypes[old][1]:-spec[1]
   g.parts=candidate;save();hullMenu(piece)
  }
  $('#chassis').append(b)
 }
}
function extensions(){
 for(const [k,id] of Object.entries(g.parts)){
  const x=(k%5-2)*.49,y=(Math.floor(k/5)-2)*.52
  c.fillStyle='#192e43';c.fillRect(x-.26,y-.26,.52,.52)
  c.fillStyle=hullTypes[id][2];c.fillRect(x-.2,y-.2,.4,.4)
  if(id==='solar')for(let j=-1;j<2;j++)line(x+j*.12,y-.2,x+j*.12,y+.2,'#244366',.045)
  if(id==='jet'&&drag?.moved)poly('#ffdb87',x-.15,y+.18,x,y+.82,x+.15,y+.18)
 }
}
function advanceShip(dt,active){
 const thrust=Object.values(g.parts).filter(q=>q==='jet').length
 const limit=6*(g.engine?1.4:1)*(1+thrust*.14)/Math.sqrt(mass())
 const d=active?Math.min(1,hypot(drag.dx,drag.dy)/48):0
 if(active)angle=atan2(drag.dy,drag.dx)
 const k=g.inertial?d*dt*14/mass():0
 g.vx=g.inertial?g.vx+k*cos(angle):d*limit*cos(angle)
 g.vy=g.inertial?g.vy+k*sin(angle):d*limit*sin(angle)
 const scale=Math.max(1,hypot(g.vx,g.vy)/limit)
 g.vx/=scale;g.vy/=scale
 if(!closest(g.x+dt*g.vx,g.y,.83))g.x+=dt*g.vx
 else g.vx=0
 if(!closest(g.x,g.y+dt*g.vy,.83))g.y+=dt*g.vy
 else g.vy=0
}
function landing(){
 const site=Object.keys(g.blocks).find(k=>['base','relay','panel'].includes(g.blocks[k])&&near(...k.split(',').map(Number))<3)
 if(!site)return say('Rejoins une plateforme à moins de 3 blocs')
 if(hypot(g.vx,g.vy)>1.5)return say('Freine avec Miner avant de te poser')
 ;[g.x,g.y]=site.split(',').map(Number)
 g.vx=g.vy=0;g.berthed=site;select();save();say('Amarré · glisse pour décoller')
}
