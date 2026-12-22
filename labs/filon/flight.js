'use strict'
// Aggregate sixteen cells around their centre of mass. Only rebuild a patch
// after an edit, and fade its field at the edge of the local neighbourhood.
const patches=new Map()
function disturb(x,y){
 patches.delete(floor(x/4)+','+floor(y/4))
}
function patch(i,j){
 const key=i+','+j
 if(patches.has(key))return patches.get(key)
 let mass=0,x=0,y=0
 for(let a=i*4;a<i*4+4;a++)for(let b=j*4;b<j*4+4;b++){
  const r=rock(a,b)
  if(r<0)continue
  const m=[1,.52,1.42][r]
  mass+=m;x+=m*a;y+=m*b
 }
 const result=mass?{x:x/mass,y:y/mass,mass}:null
 if(patches.size>=512)patches.clear()
 patches.set(key,result)
 return result
}
function pull(x,y){
 let ax=0,ay=0
 for(let i=floor((x-12)/4);i<=floor((x+12)/4);i++)for(let j=floor((y-12)/4);j<=floor((y+12)/4);j++){
  const p=patch(i,j)
  if(!p)continue
  const dx=p.x-x,dy=p.y-y,r2=dx*dx+dy*dy
  if(r2>=144)continue
  const factor=1.6*p.mass*(1-r2/144)**2/(r2+4)**1.5
  ax+=dx*factor;ay+=dy*factor
 }
 return {ax,ay}
}
function flightInit(){
 for(const k of ['air','integrity'])if(!Number.isFinite(g[k])||g[k]<0||g[k]>100)g[k]=100
 g.gravity=g.gravity===true
 g.survival=g.survival===true
}
function toggleFlight(key){
 g[key]=!g[key]
 if(key==='gravity')g.vx=g.vy=0
 save();flightMenu()
}
function supply(key){
 const ore=key==='air'?1:0,cost=ore?1:2
 if(!g.survival||g[key]>=100||g.bag[ore]<cost)return false
 g.bag[ore]-=cost
 g[key]=Math.min(100,g[key]+(ore?40:30))
 return true
}
function flightMenu(){
 if(auto||stale)return
 hud()
 const options=[
  ['Gravité · '+(g.gravity?'active':'inactive')+'<small>Vol inertiel et trajectoire en pointillés. Miner freine, Tracé stabilise.</small>',()=>toggleFlight('gravity')],
  ['Survie · '+(g.survival?'active':'inactive')+'<small>Oxygène et impacts. La base répare et ravitaille gratuitement.</small>',()=>toggleFlight('survival')]
 ]
 if(g.survival)for(const [key,label] of [['air','Oxygène +40 · 1 glace'],['integrity','Coque +30 · 2 cuivre']]){
  options.push([label,()=>{
   const ok=supply(key)
   save();flightMenu()
   $('#flightNote').textContent=ok?'Opération réussie':g[key]>=100?'Réserve pleine':'Matériaux insuffisants'
  }])
 }
 menu('Ordinateur de vol','<div class="readings">'+[['O₂',g.air],['Coque',g.integrity],['Batterie',g.power]].map(([label,v])=>
  '<div>'+label+'<b>'+Math.ceil(v)+' %</b><i style="width:'+v+'%"></i></div>').join('')+'</div>'+
  '<p>◆ '+g.bag[1]+' glace　◆ '+g.bag[0]+' cuivre</p><small id="flightNote" role="status">'+
  (g.survival?'À zéro, retour à la base avec perte d’un minerai.':'Les réserves de survie restent figées.')+'</small>',options)
}
function collision(speed){
 if(!g.survival||speed<=2.4)return
 const armor=Object.values(g.parts).filter(p=>p==='plate').length
 const damage=Math.ceil((speed-2.4)*7/(1+.18*armor))
 g.integrity=Math.max(0,g.integrity-damage)
 say('Impact · coque −'+damage)
}
function lifeSupport(dt){
 if(!g.survival||auto)return
 if(g.air<=0||g.integrity<=0){
  const reason=g.air<=0?'Oxygène épuisé':'Coque rompue'
  const k=g.bag.indexOf(Math.max(...g.bag)),cost=g.bag[k]?1:0
  g.bag[k]-=cost
  drag=beam=null;work=0;select()
  Object.assign(g,{air:100,integrity:100,power:100,x:0,y:2,vx:0,vy:0,berthed:'0,2'})
  say(reason+' · secours'+(cost?' −1 '+ores[k]:''))
  save()
  return
 }
 if(near(0,2)<3){
  g.air=Math.min(100,g.air+dt*22)
  g.integrity=Math.min(100,g.integrity+dt*8)
 }else{
  const previous=g.air
  g.air=Math.max(0,g.air-dt*(beam?1.15:.8))
  if(previous>20&&g.air<=20)say('Oxygène bas · touche Vol ou Base')
 }
}
function instruments(){
 const labels=[]
 if(g.gravity)labels.push('Gravité · '+hypot(g.vx,g.vy).toFixed(1)+' blocs/s')
 if(g.survival)labels.push('O₂ '+Math.ceil(g.air)+' %','Coque '+Math.ceil(g.integrity)+' %')
 const el=$('#flightStatus')
 el.hidden=!labels.length
 el.textContent=labels.join('　')
 el.className=g.survival&&Math.min(g.air,g.integrity)<=20?'alert':''
}
// Short ballistic forecast on release. The horizon is intentionally local.
function orbitGuide(){
 if(!g.gravity||g.berthed||auto||mode==='cut')return
 let {x,y,vx,vy}=g
 const dt=.1,limit=speedLimit()
 for(let i=1;i<=26;i++){
  const {ax,ay}=pull(x,y)
  vx+=ax*dt;vy+=ay*dt
  const factor=Math.max(1,hypot(vx,vy)/limit)
  vx/=factor;vy/=factor
  x+=vx*dt;y+=vy*dt
  const a=x-g.x,b=y-g.y
  if(closest(x,y,.83)){
   circle(a,b,.32,'#ffb363',.06)
   line(a-.15,b-.15,a+.15,b+.15,'#ffbc73',.06)
   line(a+.15,b-.15,a-.15,b+.15,'#ffbc73',.06)
   break
  }
  if(hypot(a,b)>.62)circle(a,b,i%5?.046:.097,'#a1fdf2')
 }
}
