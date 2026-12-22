'use strict'
// Distances along the western channel. Rebuild both positions from one
// scalar on load, including the guard's trailing offset around bends.
const mailRoute=[[1210,234],[1200,276],[1181,441],[1181,556],[1240,556]]
const mailLegs=mailRoute.slice(1).map(([x,y],i)=>Math.hypot(x-mailRoute[i][0],y-mailRoute[i][1]))
const mailLength=mailLegs.reduce((a,b)=>a+b)-36
function mailPoint(distance){
 let d=Math.max(0,36+distance)
 for(const [i,length] of mailLegs.entries()){
  if(d<=length||i===mailLegs.length-1){
   const [x,y]=mailRoute[i],[u,v]=mailRoute[i+1],f=Math.min(1,d/length)
   return {x:x+f*(u-x),y:y+f*(v-y),a:Math.atan2(v-y,u-x)}
  }
  d-=length
 }
}
function restoreMail(s){
 const phase=['rescue','sail','paid'].includes(s?.phase)?s.phase:'idle'
 return {phase,freed:phase!=='idle'&&phase!=='rescue'&&s.freed===true,
  miles:phase==='sail'&&Number.isFinite(s.miles)?Math.max(0,Math.min(mailLength,s.miles)):0}
}
function mailContract(s,log,convoy,battle){
 const job=log.courier=restoreMail(s.courier)
 const [ship,guard]=convoy,button=$('rescue'),order=$('mailOrder')
 const active=()=>job.phase==='rescue'||job.phase==='sail'
 const distance=()=>hypot(p.x-ship.x,p.y-ship.y)
 const position=()=>{
  Object.assign(ship,mailPoint(job.miles))
  Object.assign(guard,mailPoint(job.miles-34))
 }
 if(active())position()
 function chart(){
  $('mailBrief').textContent=job.phase==='paid'?'Courrier livré au Bastion · '+(job.freed?'prisonniers sauvés':'mission terminée'):
   job.phase==='sail'?'Reste à moins de 72 m du Courrier · '+round(mailLength-job.miles)+' m jusqu’au Bastion':
   'Des corsaires ont pris le Courrier. Aborde-le à moins de 37 m et escorte-le au Bastion. Prime de 24 écus, plus 8 pour les prisonniers.'
  order.hidden=job.phase==='paid'
  order.textContent=active()?'Suivre le Courrier · '+round(distance())+' m':'Secourir le Courrier'
  $('mailRelease').hidden=!active()
  return active()?'<polyline points="'+mailRoute.map(q=>q.join(',')).join(' ')+'" fill="none" stroke="#ffd160" stroke-width="8"/><circle cx="'+ship.x+'" cy="'+ship.y+'" r="36" fill="none" stroke="#fff299" stroke-width="9"/>':''
 }
 let tracking=active()
 order.onclick=()=>{
  if(job.phase==='idle'){job.phase='rescue';position()}
  tracking=true;log.pin=-1;shoalPin=false
  $('atlas').close();save();report('Compas vers le Courrier · cercle or')
 }
 $('mailRelease').onclick=()=>{tracking=false;$('atlas').close();report('Compas automatique')}
 const eligible=()=>job.phase==='rescue'&&!battle.target&&!ashore&&distance()<37
 button.onclick=()=>{
  if(!eligible())return
  boardingAction(2,0,(won,freed)=>{
   if(!won){report('Repli · rejoins le Courrier pour réessayer');return}
   job.phase='sail';job.freed=freed;button.hidden=true
   save();report('Courrier repris · reste à moins de 72 m')
  },true)
 }
 function step(dt){
  button.hidden=!eligible()
  if(!active())return ''
  const near=distance()<72
  if(job.phase==='sail'&&near&&!battle.target&&!ashore){
   const before=job.miles
   job.miles=Math.min(mailLength,before+dt*10)
   position()
   if(job.miles===mailLength){
    const reward=job.freed?32:24
    coin+=reward;job.phase='paid';tracking=false
    log.goods[7]=min(16,log.goods[7]+2)
    for(const o of convoy){o.leg=o.path.length-2;o.dir=-1}
    save();report('Courrier livré · +'+reward+' écus')
    return ''
   }
   if(floor(before/60)!==floor(job.miles/60))save()
  }
  if(!tracking||log.pin>=0||shoalPin)return ''
  return job.phase==='sail'&&near?'Bastion · '+round(mailLength-job.miles)+' m · reste proche':
   'Courrier · '+round(distance())+' m · '+(job.phase==='sail'?'en attente':'aborde à 37 m')
 }
 return {step,chart,active,get mark(){return active()&&tracking&&log.pin<0&&!shoalPin?ship:null}}
}
