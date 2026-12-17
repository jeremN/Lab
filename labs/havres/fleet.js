'use strict'
function fleetAtSea(s){
 const log=trip.log
 log.raids=s.raids===true
 log.wins=Number.isSafeInteger(s.wins)&&s.wins>=0?s.wins:0
 log.docks=(Array.isArray(s.docks)?s.docks:[]).slice(0,18).filter(o=>o&&Number.isInteger(o.kind)&&o.kind>=0&&o.kind<3&&o.x>=10&&o.x<=W-10&&o.y>=10&&o.y<=H-10&&Number.isFinite(o.x+o.y))
 log.truce=Number.isFinite(s.truce)?min(t+32,s.truce):0
 const routes=[[home,[153,145],trip.ports[1]], [home,[170,256],[222,318],trade]]
 const [opale,sirocco,ebene]=trip.ports.slice(3)
 routes.push([trade,[438,421],[597,428],[627,340],[617,242],[811,228],opale],
  [trade,[335,416],[320,507],sirocco],[opale,[995,212],[1025,394],[1045,551],ebene])
 const ships=routes.map((path,i)=>({path,x:path[0][0],y:path[0][1],a:0,leg:1,dir:1,kind:i%3,flag:(i+1)%3,name:'Marchand',speed:9+i*2}))
 const rivals=['Sloop','Brigantin','Galion']
 for(const [i,[x,y]] of [[259,163],[360,208],[349,308],[668,197],[865,343],[1020,236],[229,480],[603,554],[894,638]].entries())
  ships.push({x,y,a:0,flag:i%3,kind:i%3,name:rivals[i%3],base:[x,y],speed:[23,17,12][i%3]})
 // Keep the original local captains in their chart slots.
 ships.push(...ships.splice(2,3))
 // The mail boat and its guard share a circuit with a staggered departure.
 const route=[trip.ports[6],[1276,240],[1276,539],trip.ports[7]]
 routes.push(route)
 const convoy=[0,1].map(i=>({path:route,convoy:true,dir:1,leg:1,x:1240,y:210,a:.7,kind:i?1:2,flag:0,name:i?'Garde':'Courrier',speed:14}))
 ships.push(...convoy)
 for(const [x,y,kind] of [[1217,354,0],[1320,414,1],[1479,450,2],[1400,225,0],[1541,606,2]]){
  ships.push({x,y,a:0,flag:2,kind,name:rivals[kind],base:[x,y],speed:[23,17,12][kind]})
 }
 let escort=0
 const safe=()=>trip.ports.some(([x,y])=>hypot(x-p.x,y-p.y)<40)||log.docks.some(o=>o.kind===2&&hypot(o.x-p.x,o.y-p.y)<55)
 const battle=seaBattle(ships,safe,log)
 let tool=-1
 $('raids').checked=log.raids
 $('raids').onchange=e=>{log.raids=e.target.checked;if(!log.raids)battle.end();save()}
 const prices=[2,5,7]
 for(const [i,name] of ['Ponton','Entrepôt','Phare'].entries()){
  const b=document.createElement('button')
  b.textContent=name+' · '+prices[i]
  b.onclick=()=>{tool=i;$('port').close();$('cancelBuild').hidden=false;report('Touche la côte pour construire')}
  $('yard').append(b)
 }
 function cancel(){tool=-1;$('cancelBuild').hidden=true}
 $('cancelBuild').onclick=cancel
 function place([x,y]){
  if(tool<0)return false
  if(log.docks.length>=18||coin<prices[tool]){
   report(log.docks.length>=18?'Limite de 18 ouvrages':'Écus insuffisants');cancel();return true
  }
  const h=bed[idx(x,y)]
  if(x<10||x>W-10||y<10||y>H-10||h<-.56||h>.42||log.docks.some(o=>hypot(o.x-x,o.y-y)<12)){
   report('Choisis une rive libre, près de l’eau');return true
  }
  coin-=prices[tool];log.docks.push({x,y,kind:tool});cancel();save();report('Ouvrage construit');return true
 }
 function step(dt){
  battle.update()
  const chase=log.raids&&p.load&&t>=log.truce&&!safe()
  let warning=''
  for(const [i,o] of ships.entries()){
   let target,alert=false
   if(o===convoy[1]&&hypot(o.x-convoy[0].x,o.y-convoy[0].y)<25&&o.dir===convoy[0].dir&&o.leg===convoy[0].leg)continue
   if(o===convoy[0]&&log.raids&&hypot(o.x-p.x,o.y-p.y)<72)escort+=dt
   if(o.base){
    if(!log.raids||o.away>t)continue
    const [x,y]=o.base,d=hypot(o.x-p.x,o.y-p.y)
    alert=o===battle.target||!battle.target&&chase&&t>=log.truce&&d<[68,84,96][o.kind]&&hypot(p.x-x,p.y-y)<135
    const ahead=o.kind===1?min(26,p.v*1.3):0
    target=alert?[p.x+ahead*cos(p.a),p.y+ahead*sin(p.a)]:[x+39*cos(t*.17+i),y+23*sin(t*.17+i)]
    if(alert){
     warning=o.name+' en chasse · Rejoins un port'
     if(o===battle.target&&battle.boarding)continue
     if(o===battle.target&&d<49){
      const theta=Math.atan2(o.y-p.y,o.x-p.x)+.78
      target=[p.x+40*cos(theta),p.y+40*sin(theta)]
     }
    }
   }else{
    target=o.path[o.leg]
    if(hypot(target[0]-o.x,target[1]-o.y)<3){
     if(o.leg===o.path.length-1||!o.leg){
      if(o===convoy[0]){
       if(escort>=16){coin+=14;report('Convoi escorté · +14 écus')}
       escort=0
      }
      const port=trip.ports.indexOf(target)
      if(port>=0)log.goods[port]=min(16,log.goods[port]+2)
      o.dir*=-1
      if(o.leg&&log.docks.some(q=>q.kind===1&&hypot(q.x-target[0],q.y-target[1])<70)){
       coin++;report('Entrepôt · +1 écu de fret')
      }
     }
     o.leg+=o.dir;target=o.path[o.leg]
    }
   }
   const turn=Math.atan2(target[1]-o.y,target[0]-o.x)-o.a
   o.a+=Math.atan2(sin(turn),cos(turn))*min(1,dt*(o.base?4-o.kind:3))
   const speed=o.speed*(alert?1:.8)
   for(const angle of [0,.8,-.8,1.6,-1.6,3]){
    const a=o.a+angle,x=o.x+cos(a)*speed*dt,y=o.y+sin(a)*speed*dt
    if(depth(x,y)>.085||depth(x,y)>depth(o.x,o.y)){o.x=x;o.y=y;o.a=a;break}
   }
  }
  if(!warning&&log.raids&&hypot(convoy[0].x-p.x,convoy[0].y)<72)warning='Escorte · '+min(16,floor(escort))+'/16 s · Prime à quai'
  return warning
 }
 function chart(){
  return routes.map(path=>'<polyline points="'+path.map(q=>q.join(',')).join(' ')+'" fill="none" stroke="#fff9cd" stroke-width="2" stroke-dasharray="6 6"/>').join('')+
   ships.filter(o=>!o.base||log.raids&&!(o.away>t)).map(o=>'<circle cx="'+o.x+'" cy="'+o.y+'" r="7" fill="'+(o.base?'#fc4e48':'#74ffcf')+'"/>').join('')+
   log.docks.map(o=>'<rect x="'+(o.x-5)+'" y="'+(o.y-5)+'" width="10" height="10" fill="#ffd458"/>').join('')
 }
 return {ships,place,step,chart,battle}
}
