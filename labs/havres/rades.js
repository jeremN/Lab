'use strict'
// Bearing from the quay towards open water, followed by the coastal guns.
// A positive lateral offset is east of the jetty.
const harbours={
 3:['Anse d’Opale',78,[[-27,'canon']]],
 4:['Rade de Sirocco',120,[[30,'rapide']]],
 5:['Falaises d’Ébène',68,[[-30,'lourd'],[27,'canon']]],
 6:['Passe de Sentinelle',55,[[-25,'rapide'],[25,'rapide']]],
 7:['Détroit du Bastion',112,[[-25,'lourd'],[25,'lourd']]],
 8:['Récifs de Corail',76,[[25,'canon'],[-25,'rapide']]],
 9:['Baie de Mandragore',127,[[-25,'lourd'],[25,'rapide']]],
 10:['Quais d’Amarante',65,[[25,'lourd']]],
 11:['Cap du Levant',106,[[-25,'canon'],[25,'canon']]],
 12:['Caldeira',85,[[-25,'rapide'],[25,'lourd'],[48,'canon']]]
}
const coastGuns={
 canon:{name:'Canon',reach:115,delay:7,hp:6,damage:1},
 rapide:{name:'Couleuvrine',reach:88,delay:4.8,hp:4,damage:1},
 lourd:{name:'Bombarde',reach:143,delay:10,hp:8,damage:2}
}
function garrison(port,ports){
 const [x,y]=ports[port]
 return harbours[port][2].map(([offset,type],i)=>{
  const gun=coastGuns[type]
  return {...gun,x:x+offset,y:y-29,fort:true,type,maxHp:gun.hp,a:Math.PI/2,
   name:gun.name+(offset<0?' O':' E'),reload:4+2*i,disabled:0,burning:0}
 })
}
// Sample the saved seabed on both sides of the hull at low tide.
function harbourSpace(x,y,r){
 if(x<18||x>W-18||y<18||y>H-18)return false
 for(let j=0;j<=8;j++){
  const a=j*Math.PI/4,d=j?r:0
  if(bed[idx(x+cos(a)*d,y+sin(a)*d)]>-.55)return false
 }
 return true
}
function deploy(port,ships,player,flank=0){
 const [x,y]=trip.ports[port],bearing=harbours[port][1]*Math.PI/180
 const centre={x,y},used=[]
 function place(o,d,side,ally){
  const u=x+d*cos(bearing)-side*sin(bearing),v=y+d*sin(bearing)+side*cos(bearing)
  // Prefer a line abreast. Move individual ships into the nearest clear patch.
  for(const wide of [false,true])for(let r=0;r<=(wide?350:210);r+=5){
   const n=r?Math.ceil(r*1.3):1
   for(let j=0;j<n;j++){
    const a=2*Math.PI*j/n,X=u+r*cos(a),Y=v+r*sin(a)
    const forward=(X-x)*cos(bearing)+(Y-y)*sin(bearing)
    if(forward<(ally?100:wide?-25:10)||forward>(ally?(wide?230:190):95)||hypot(X-x,Y-y)>(wide?245:217))continue
    if(used.some(q=>hypot(X-q.x,Y-q.y)<(q===player?35:25)))continue
    if(!harbourSpace(X,Y,o===player?14:10))continue
    Object.assign(o,{x:X,y:Y,a:bearing+(ally?Math.PI:0)})
    used.push(o)
    return
   }
  }
  throw Error('flanc '+flank+' navire '+used.length+' Aucun mouillage pour '+trip.names[port])
 }
 // Keep the helm and heading when engaging directly from the approach.
 if(hypot(player.x-x,player.y-y)<=190&&depth(player.x,player.y)>.36)used.push(player)
 else place(player,132,flank===1?78:flank===-1?-78:0,true)
 let ally=0,enemy=0
 for(const o of ships){
  const i=o.ally?++ally:enemy++
  place(o,(o.ally?132:39)+(i%2)*18,[0,-32,32,-62,62,90][i],o.ally)
  if(!o.ally)o.base=[o.x,o.y]
 }
 return centre
}
// Trace from the muzzle to the target. A tower can shoot over its own
// foundation but cannot fire through the headland behind it.
function clearShot(a,b){
 const d=hypot(a.x-b.x,a.y-b.y)
 const start=a.building?45:a.fort?23:2,end=d-(b.building?45:b.fort?23:2)
 if(end<=start)return true
 const steps=Math.ceil((end-start)/2)
 for(let i=0;i<=steps;i++){
  const s=start+(end-start)*i/steps
  if(depth(a.x+(b.x-a.x)*s/d,a.y+(b.y-a.y)*s/d)<-.04)return false
 }
 return true
}

// Structural damage is saved per site. Repairs advance on the voyage clock.
function waterfront(port,ports){
 const [x,y]=ports[port]
 return [-1,0,1].map((j,i)=>({
  x:x+j*19,y:y-48+Math.abs(j)*8,name:['Dépôt','Capitainerie','Arsenal'][i],
  building:true,hp:6,maxHp:6,burning:0
 }))
}
function repairRecord(sites,now){
 return {since:now,damage:sites.map(o=>1-max(0,o.hp)/o.maxHp)}
}
function restoration(record,index,now){
 if(!record||!Number.isFinite(record.since))return 1
 const loss=record.damage?.[index]
 if(!Number.isFinite(loss)||loss<=0)return 1
 const elapsed=max(0,now-record.since-10-index*8)
 return min(1,1-min(1,loss)+elapsed/60)
}
function landingParty(start,dock){
 return {x:start.x,y:start.y,end:dock,progress:0}
}
function advanceLanding(party,dt){
 party.progress=min(1,party.progress+dt/7)
 return party.progress===1
}
function troopPosition(party,i){
 const u=party.progress,boat=min(1,u/.62),walk=max(0,(u-.62)/.38)
 return [party.x+(party.end.x-party.x)*boat+(i%2?2:-2),
  party.y+(party.end.y-party.y)*boat+floor(i/2)*3-38*walk,walk]
}

// Preview the same seabed, coastal line of sight and rally point as the assault.
function raidPlan(port,flank){
 const canvas=$('raidMap'),ctx=canvas.getContext('2d')
 const [x,y]=trip.ports[port],guns=garrison(port,trip.ports)
 const lead={x:p.x,y:p.y,a:p.a}
 deploy(port,[],lead,flank)
 const local=lead.x===p.x&&lead.y===p.y
 $('flank').disabled=local
 const left=x-265,top=Math.min(y-99,Math.floor(lead.y)-18)
 const threat=q=>guns.filter(g=>hypot(g.x-q.x,g.y-q.y)<=g.reach&&clearShot(g,q)).length
 ctx.save()
 ctx.translate(-left,-top)
 for(let v=top;v<top+canvas.height;v+=5)for(let u=left;u<left+canvas.width;u+=5){
  const h=depth(u,v)
  const risk=h>0?threat({x:u,y:v}):0
  ctx.fillStyle=u<0||u>=W||v<0||v>=H?'#08252c':h<-.26?'#567e56':h<=0?'#e7c68b':
   risk>1?'#bf543c':risk?'#a56b51':h<.38?'#429e93':'#104756'
  ctx.fillRect(u,v,5,5)
 }
 ctx.strokeStyle='#ffdf95';ctx.lineWidth=2;ctx.setLineDash([6,5])
 ctx.beginPath();ctx.arc(x,y,85,0,Math.PI*2);ctx.stroke();ctx.setLineDash([])
 ctx.fillStyle='#ffedb9';ctx.fillRect(x-5,y-12,10,19)
 for(const gun of guns){
  ctx.fillStyle='#431f25';ctx.fillRect(gun.x-10,gun.y-10,20,20)
  ctx.strokeStyle='#ffba72';ctx.strokeRect(gun.x-10,gun.y-10,20,20)
  ctx.fillStyle='#fff5cd';ctx.font='bold 17px sans-serif';ctx.textAlign='center'
  ctx.fillText(gun.type==='lourd'?'B':gun.type==='rapide'?'R':'C',gun.x,gun.y+6)
 }
 ctx.translate(lead.x,lead.y);ctx.rotate(lead.a)
 ctx.beginPath();ctx.moveTo(15,0);ctx.lineTo(-10,10);ctx.lineTo(-5,0);ctx.lineTo(-10,-10);ctx.closePath()
 ctx.fillStyle='#f9ffff';ctx.fill();ctx.strokeStyle='#082a32';ctx.stroke();ctx.restore()
 const n=threat(lead)
 $('raidRisk').textContent=(local?'Position actuelle':round(hypot(lead.x-x,lead.y-y))+' m du quai')+' · '+(n?n+' batterie'+(n>1?'s':'')+' à portée':'Hors des tirs côtiers')
}
function landingWindow(guns,now){
 let span=Infinity
 for(const gun of guns)if(gun.hp>0)span=Math.min(span,gun.disabled-now)
 return Math.max(0,span)
}
