'use strict'
function fleetAtSea(s){
 const log=trip.log
 log.raids=s.raids===true
 log.wins=Number.isSafeInteger(s.wins)&&s.wins>=0?s.wins:0
 log.docks=(Array.isArray(s.docks)?s.docks:[]).slice(0,18).filter(o=>o&&Number.isInteger(o.kind)&&o.kind>=0&&o.kind<(ocean?4:3)&&o.x>=10&&o.x<=W-10&&o.y>=10&&o.y<=H-10&&Number.isFinite(o.x+o.y))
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
 const route=[trip.ports[6],...mailRoute.slice(0,-1),trip.ports[7]]
 routes.push(route)
 const convoy=[0,1].map(i=>({path:route,convoy:true,dir:1,leg:1,x:1240,y:210,a:.7,kind:i?1:2,flag:0,name:i?'Garde':'Courrier',speed:14}))
 ships.push(...convoy)
 for(const [x,y,kind] of [[1217,354,0],[1320,414,1],[1479,450,2],[1400,225,0],[1541,606,2]]){
  ships.push({x,y,a:0,flag:2,kind,name:rivals[kind],base:[x,y],speed:[23,17,12][kind]})
 }
 const spice=[trip.ports[8],[1880,263],[1880,565],[1940,617],trip.ports[9]]
 routes.push(spice)
 for(let i=0;i<2;i++)ships.push({path:spice,dir:1,leg:1,x:1830,y:203+i*29,a:1.5,kind:2-i,flag:1,name:i?'Patrouille':'Épices',speed:14})
 for(const [x,y,kind] of [[1780,274,1],[1902,478,2],[2020,390,0]])ships.push({x,y,a:0,flag:2,kind,name:rivals[kind],base:[x,y],speed:[23,17,12][kind]})
 if(ocean){
  const [a,b,c]=trip.ports.slice(10)
  for(const path of [[a,[2400,268],[3140,268],b],[b,[3260,250],[3260,1030],c]]){
   ships.push({path,dir:1,leg:1,x:path[0][0],y:path[0][1],a:0,kind:1,flag:path[0]===a?1:2,name:'Indiennes',speed:17})
  }
  for(const [u,v] of [[2650,290],[3270,640]])for(const kind of [0,1,2]){
   const x=u+kind*24,y=v-kind*21
   ships.push({x,y,a:0,base:[x,y],kind,flag:2,name:rivals[kind],speed:[23,17,12][kind]})
  }
 }
 // A brig patrols the approach of the currently blockaded port.
 const raider={x:0,y:0,a:0,kind:1,flag:1,name:'Intercepteur',base:[0,0],away:Infinity,speed:14,blockade:true}
 if(ocean)ships.push(raider)
 const company=comptoir(log,ships,s)
 const valid=v=>Number.isInteger(v)&&v>=0&&v<=2
 log.banner=valid(s.banner)?s.banner:0
 const firm=ocean?armement(ships,log,s):null
 log.owners=trip.ports.map((_,i)=>valid(s.owners?.[i])?s.owners[i]:i%3)
 log.renown=[0,1,2].map(i=>Number.isInteger(s.renown?.[i])?max(0,min(99,s.renown[i])):0)
 log.captured=Array.isArray(s.captured)?s.captured.filter(valid).slice(0,3):[]
 log.anchor=s.anchor===true
 const escorts=Array.from({length:3},(_,i)=>({x:p.x,y:p.y,a:p.a,kind:log.captured[i]??0,flag:log.banner,ally:true,hidden:true,slot:i}))
 const guard={x:0,y:0,a:0,kind:2,flag:2,name:'Garnison',base:[0,0],away:Infinity,speed:9}
 let escort=0
 const safe=()=>trip.ports.some(([x,y])=>hypot(x-p.x,y-p.y)<40)||log.docks.some(o=>o.kind===2&&o.loss!==3&&hypot(o.x-p.x,o.y-p.y)<55)
 const battle=seaBattle([...ships,guard],safe,log,escorts)
 const mail=ocean&&!lineBattle?mailContract(s,log,convoy,battle):null
 $('mailJob').hidden=!mail
 const factions=['Opale','Sirocco','Ébène']
 const nearPort=()=>trip.ports.findIndex(([x,y],i)=>i>=3&&hypot(p.x-x,p.y-y)<44)
 function admiralty(){
  $('banner').selectedIndex=log.banner;$('orders').selectedIndex=log.anchor?1:log.formation?log.formation+1:0
  $('banner').disabled=!!battle.target
  $('rank').textContent=factions.map((v,i)=>v+' '+log.renown[i]).join(' · ')+' — '+(log.captured.map(i=>rivals[i]).join(', ')||'Aucune prise')
  $('colonies').textContent=trip.names.slice(3).map((v,i)=>v+' · '+factions[log.owners[i+3]]).join(' / ')
  const i=nearPort()
  $('siege').disabled=!log.raids||!!battle.target||i<0||protectedFlag(log.owners[i])||log.owners[i]===log.banner
  $('siege').textContent=!log.raids?'Active les ennemis':i<0?'Rejoins un port extérieur':log.owners[i]===log.banner?'Port allié':protectedFlag(log.owners[i])?'Pacte en vigueur':'Prendre '+trip.names[i]
 }
 $('banner').onchange=e=>{log.partner=-1;log.banner=e.target.selectedIndex
  if(log.front?.side===log.banner&&log.front.port>=0)liftSiege(log,t)
  admiralty();campaignPanel();if(ocean){frontPanel();market()};save()}
 $('orders').onchange=e=>{log.anchor=e.target.selectedIndex===1;log.formation=max(0,e.target.selectedIndex-1);save()}
 $('siege').onclick=()=>{
  const i=nearPort()
  if(!log.raids||i<0||battle.target||protectedFlag(log.owners[i])||log.owners[i]===log.banner)return
  const [x,y]=trip.ports[i]
  Object.assign(guard,{x,y:y+32,base:[x,y+32],away:0,fort:i,flag:log.owners[i]})
  battle.assault(guard);$('port').close()
 }
 let tool=-1
 $('raids').checked=log.raids
 $('raids').onchange=e=>{log.raids=e.target.checked;if(!log.raids)battle.end();admiralty();save()}
 // A jetty and a nearby storehouse form a free port, keyed by construction order.
 function freePorts(){
  return log.docks.filter(o=>o.kind===0&&o.loss!==3&&log.docks.some(q=>q.kind===1&&q.loss!==3&&hypot(q.x-o.x,q.y-o.y)<48))
 }
 const prices=[2,5,7,9]
 for(const [i,name] of ['Ponton','Entrepôt','Phare','Batterie'].slice(0,ocean?4:3).entries()){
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
  const count=freePorts().length
  coin-=prices[tool];log.docks.push({x,y,kind:tool,heading:$('heading').selectedIndex,loss:0});cancel();save();report(ocean&&freePorts().length>count?'Port franc fondé · livre tes étoffes ici':'Ouvrage construit');return true
 }
 function step(dt){
  for(const a of escorts){
   a.hidden=a.slot>=log.captured.length||log.anchor
   if(a.hidden)continue
   a.kind=log.captured[a.slot];a.flag=log.banner
   const dir=log.formation===1?p.a+Math.PI:log.formation===2?p.a+(a.slot%2?1:-1)*Math.PI/2:p.a+Math.PI+(a.slot===0?-.63:a.slot===1?.63:0)
   const gap=log.formation===1?32*(a.slot+1):a.slot===2?65:39
   const u=p.x+gap*cos(dir),v=p.y+gap*sin(dir)
   a.a=Math.atan2(v-a.y,u-a.x)
   const f=min(1,dt*1.6),x=a.x+(u-a.x)*f,y=a.y+(v-a.y)*f
   if(depth(x,y)>.06){a.x=x;a.y=y}
   else if(hypot(a.x-p.x,a.y-p.y)>82){a.x=p.x;a.y=p.y}
  }
  if(ocean){
   const f=log.front
   if(!log.raids||f.port<0){
    if(battle.target===raider)battle.end()
    raider.away=Infinity;raider.patrol=null
   }else if(raider.patrol!==f.round){
    const [x,y]=trip.ports[f.port]
    const bearing=harbours[f.port][1]*Math.PI/180
    let a=bearing
    for(let i=0;i<24;i++){
     a=bearing+i*Math.PI/12
     if(depth(x+66*cos(a),y+66*sin(a))>.42)break
    }
    const base=[x+66*cos(a),y+66*sin(a)]
    Object.assign(raider,{base,x:base[0],y:base[1],away:0,flag:f.side,patrol:f.round})
   }
  }
  battle.update()
  const chase=log.raids&&(p.load||log.lot>=0)&&t>=log.truce&&!safe()
  const reserved=mail?.active()
  let warning=mail?.step(dt)||''
  if(reserved)escort=0
  for(const [i,o] of ships.entries()){
   if(o.companyGuard||o.hidden)continue
   if(o.record)firm.sail(o)
   if(reserved&&o.convoy)continue
   let target,alert=false
   if(o===convoy[1]&&hypot(o.x-convoy[0].x,o.y-convoy[0].y)<25&&o.dir===convoy[0].dir&&o.leg===convoy[0].leg)continue
   if(o===convoy[0]&&log.raids&&hypot(o.x-p.x,o.y-p.y)<72)escort+=dt
   if(o.base){
    if(!log.raids||o.away>t)continue
    const [x,y]=o.base,d=hypot(o.x-p.x,o.y-p.y)
    alert=o===battle.target||!protectedFlag(o.flag)&&!battle.target&&(chase||o.blockade&&!safe())&&t>=log.truce&&d<[68,84,96][o.kind]&&hypot(p.x-x,p.y-y)<135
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
      if(o.record){firm.unload(o);continue}
      if(o===convoy[0]){
       if(escort>=16){coin+=14;report('Convoi escorté · +14 écus')}
       escort=0
      }
      const port=trip.ports.indexOf(target)
      if(port>=0&&!embargo(port)){
       company.arrive(o,port)
       log.goods[port]=min(16,log.goods[port]+2)
       if(ocean&&log.raids&&port>=3&&log.owners[port]===log.banner&&!o.convoy)coin++
      }
      o.dir*=-1
      if(o.leg&&!embargo(port)&&log.docks.some(q=>q.kind===1&&q.loss!==3&&hypot(q.x-target[0],q.y-target[1])<70)){
       coin++;report('Entrepôt · +1 écu de fret')
      }
     }
     o.leg+=o.dir;target=o.path[o.leg]
    }
   }
   company.sync(o)
   const turn=Math.atan2(target[1]-o.y,target[0]-o.x)-o.a
   o.a+=Math.atan2(sin(turn),cos(turn))*min(1,dt*(o.base?4-o.kind:3)/(1+(o.scars?.stern||0)*.4))
   const speed=o.speed*(1-.12*(o.scars?.bow||0))*(alert?1:.8)*(battle.target===o?1-.86*battle.rigDamage:1)
   for(const angle of [0,.8,-.8,1.6,-1.6,3]){
    const a=o.a+angle,x=o.x+cos(a)*speed*dt,y=o.y+sin(a)*speed*dt
    if(depth(x,y)>.085||depth(x,y)>depth(o.x,o.y)){o.x=x;o.y=y;o.a=a;break}
   }
  }
  if(!reserved&&!warning&&log.raids&&hypot(convoy[0].x-p.x,convoy[0].y)<72)warning='Escorte · '+min(16,floor(escort))+'/16 s · Prime à quai'
  return warning
 }
 function chart(){
  return (mail?.chart()||'')+routes.map(path=>'<polyline points="'+path.map(q=>q.join(',')).join(' ')+'" fill="none" stroke="#fff9cd" stroke-width="2" stroke-dasharray="6 6"/>').join('')+
   ships.filter(o=>!o.hidden&&(!o.base||log.raids&&!(o.away>t))).map(o=>'<circle cx="'+o.x+'" cy="'+o.y+'" r="7" fill="'+(o.base?'#fc4e48':'#74ffcf')+'"/>').join('')+
   log.docks.map(o=>'<rect x="'+(o.x-5)+'" y="'+(o.y-5)+'" width="10" height="10" fill="#ffd458"/>').join('')
 }
 return {firm,company,mail,freePorts,ships,escorts,guard,admiralty,place,step,chart,battle}
}
