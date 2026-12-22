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
