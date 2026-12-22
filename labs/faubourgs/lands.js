'use strict'
const lands=(()=>{
 const zones=['Habitat','Cultures','Forêt']
 const tint=[0x52abb2,0xe3aa38,0x296e42]
 const oldGarden=garden,oldApply=apply,preview=canPreview
 canPreview=function(){return !(tool==='Jardin'&&zones.includes(kind))&&preview()}
 for(const kind of zones){greens.push(kind);tools.Jardin.push(kind)}
 for(const k of [...zones,'Moulin à vent']){
  const b=document.createElement('button')
  b.textContent=k
  b.onclick=()=>{$('#council').close();choose('Jardin');kind=k;settings()}
  $('#zoning').append(b)
 }
 apply=function(q,end){
  if(tool==='Jardin'&&zones.includes(kind)){
   if(height(q.x,q.z)<.06||state.items.some(o=>zones.includes(o.kind)&&hypot(o.x-q.x,o.z-q.z)<1.32*(size+o.w)))return
  }
  oldApply(q,end)
 }
 garden=function(o,id){
  const k=zones.indexOf(o.kind)
  if(k<0)return oldGarden(o,id)
  const {x,z,w}=o,r=1.34*w
  for(let i=0;i<16;i++){
   const a=i*PI/8,u=x+r*cos(a),v=z+r*sin(a)
   origin(u,height(u,v)+.055,v,-a);owner=id
   box(tint[k],0,0,0,.098,.08,.42*w)
  }
  if(k===1){
   if(state.season!==3&&o.soil!==0)oldGarden({...o,kind:'Blé'},id)
   for(let i=-4;i<=4;i++)for(const s of [-1,1]){
    const u=x+i*w*.25,v=z+s*w
    origin(u,height(u,v),v);owner=id
    box(0x815536,0,.24,0,.28*w,.08,.065)
    if(i%2===0)box(0x785031,0,.21,0,.08,.51,.08)
   }
   return
  }
  if(k===2){
   for(const [a,b] of [[-.61,.2],[.4,.51],[0,-.55]]){
    const u=x+a*w,v=z+b*w
    origin(u,height(u,v),v);owner=id
    box(0x825632,0,.53*w,0,w*.13,w*1.1,w*.13)
    for(let i=0;i<3;i++)part('pine',[0x295a46,0x35815a,0x79a64e][i],0,(.98+i*.44)*w,0,w*(.69-i*.14),w*1.37,w*(.69-i*.14))
   }
  }else{
   origin(x,height(x,z),z,o.a||0);owner=id
   if(o.stage)return realm.scaffold(o.stage,box)
   box(0x654730,0,.6,0,.09,1.3,.09)
   box(tint[0],.28,1,0,.59,.36,.065)
  }
 }
 // Test the route on dry ground, or use one existing bridge between banks.
 function route(a,b){
  const dry=([x,z],[u,v])=>{
   const n=Math.ceil(hypot(u-x,v-z)*3)
   for(let j=1;j<n;j++)if(height(x+(u-x)*j/n,z+(v-z)*j/n)<.025)return false
   return true
  }
  const start=[a.x,a.z],finish=[b.x,b.z]
  if(dry(start,finish))return [start,finish]
  for(const bridge of state.items){
   if(!['Pont','Pont couvert'].includes(bridge.kind)||bridge.drawbridge&&$('#raiseSpan').checked)continue
   for(const path of [bridge.points,bridge.points.slice().reverse()]){
    if(dry(start,path[0])&&dry(path.at(-1),finish))return [start,...path,finish]
   }
  }
 }
 function nearestMarket(plot,markets){
  return markets.filter(q=>hypot(q.x-plot.x,q.z-plot.z)<10)
   .sort((a,b)=>hypot(a.x-plot.x,a.z-plot.z)-hypot(b.x-plot.x,b.z-plot.z))
   .find(q=>route(plot,q))
 }
 function advance(v,workers){
  v.deliveries=[]
  const sites=state.items,homes=sites.filter(o=>o.kind==='Maison')
  const near=(o,kinds)=>sites.filter(q=>kinds.includes(q.kind)).sort((a,b)=>hypot(a.x-o.x,a.z-o.z)-hypot(b.x-o.x,b.z-o.z))
  const traffic=(a,b)=>{
   const path=route(a,b)
   if(!path)return false
   if(v.deliveries.length<8&&['Fournil','Moulin à vent','Moulin à eau'].includes(b.kind))v.deliveries.push({path,flour:b.kind==='Fournil'})
   const id=[a.x,a.z,b.x,b.z].map(round2).join(',')
   const use=v.tracks??={}
   use[id]=min(12,(use[id]||0)+1)
   if(use[id]===9){
    const road=sites.find(o=>o.kind==='Chemin'&&o.points[0][0]===a.x&&o.points[0][1]===a.z&&o.points.at(-1)[0]===b.x&&o.points.at(-1)[1]===b.z)
    if(road)road.w=max(road.w,.86)
   }
   if(use[id]===3&&sites.length<1700&&!sites.some(o=>o.kind==='Chemin'&&o.points[0][0]===a.x&&o.points[0][1]===a.z&&o.points.at(-1)[0]===b.x&&o.points.at(-1)[1]===b.z))
    sites.push({kind:'Chemin',w:.55,points:path})
   return true
  }
  const mills=sites.filter(o=>['Moulin à vent','Moulin à eau'].includes(o.kind))
  const ovens=sites.filter(o=>o.kind==='Fournil')
  if(v.day%2===0){
   const markets=sites.filter(o=>o.kind==='Halle'&&!(o.stage<3))
   for(const home of homes.slice(0,v.heads)){
    const market=nearestMarket(home,markets)
    if(market)traffic(home,market)
   }
  }
  // Repeat journeys to workshops gradually turn informal routes into streets.
  const trades={Pêche:['Débarcadère'],Commerce:['Halle'],Transport:['Entrepôt'],Culture:['Verger','Potager']}
  for(const [i,work] of workers.entries()){
   if(!trades[work])continue
   const site=near(homes[i],trades[work]).find(o=>!(o.stage<3)&&route(homes[i],o))
   if(site&&!(work==='Commerce'&&v.day%2===0))traffic(homes[i],site)
  }
  let bread=0
  for(const oven of ovens){
   if(!v.wood)break
   const mill=near(oven,['Moulin à vent','Moulin à eau']).find(m=>m.stock>0&&traffic(m,oven))
   if(!mill)continue
   const batch=min(3,mill.stock,v.wood*3)
   if(batch){mill.stock-=batch;v.wood--;bread+=batch*2}
  }
  for(const mill of mills){
   if(mill.stock>=18)continue
   const farm=near(mill,['Cultures','Blé']).find(f=>f.stock>0&&traffic(f,mill))
   if(!farm)continue
   const batch=min(3,farm.stock,18-(mill.stock||0))
   farm.stock-=batch;mill.stock=(mill.stock||0)+batch
  }
  for(const [i,o] of workers.entries()){
   if(o==='Culture'&&state.season!==3){
    const field=near(homes[i],['Cultures','Blé']).find(f=>(f.stock||0)<18&&traffic(homes[i],f))
    if(field){
     const n=min(18-(field.stock||0),Math.floor((field.soil??100)/10),state.season===2?3:2)
     field.stock=(field.stock||0)+n;field.soil=(field.soil??100)-10*n
    }
   }
   if(o==='Bois'&&near(homes[i],['Forêt']).some(f=>traffic(homes[i],f)))v.wood++
  }
  v.food+=bread;v.bread=bread
  const site=sites.find(o=>o.kind==='Habitat'&&o.stage)
  if(site){
   if(country.crew(site,homes,v)&&++site.stage>=3){
    Object.assign(site,{kind:'Maison',h:2.28,w:2.85,d:2.36,roof:v.day%3,style:homes[0]?.style||'Vallon',frame:true,age:.05})
    delete site.stage
   }
  }else if(v.heads>=homes.length&&v.joy>=55&&v.wood>=4&&v.food>=v.heads&&sites.length<1700){
   // Rank vacant lots by access to occupied houses and the nearest market.
   const markets=sites.filter(o=>o.kind==='Halle'&&!(o.stage<3))
   const occupied=homes.slice(0,v.heads)
   const distance=(o,q)=>hypot(o.x-q.x,o.z-q.z)
   const score=o=>markets.reduce((d,q)=>min(d,distance(o,q)),24)+
    occupied.reduce((d,q)=>min(d,distance(o,q)),12)*.5
   const candidates=sites.filter(o=>o.kind==='Habitat'&&abs(o.x)<16&&abs(o.z)<16&&
    !sites.some(q=>['Maison','Tour','Fournil','Halle','Entrepôt','Monastère','Château','Hôtel de ville','Moulin à vent'].includes(q.kind)&&hypot(o.x-q.x,o.z-q.z)<1.65+max(q.w,q.d||0)*.5)&&
    [-1,1].every(s=>[-1,1].every(t=>height(o.x+s*1.32,o.z+t*1.1)>.05)))
   let plot=candidates.map(o=>({o,cost:score(o)})).sort((a,b)=>a.cost-b.cost)
    .find(({o})=>country.crew(o,homes,v))?.o
   if(!plot&&v.streets){
    const row=roadside(sites,occupied,v.tracks,height,route)
    if(row&&country.crew(row[0],homes,v)){
     sites.push(...row)
     plot=row[0]
    }
   }
   if(plot){
    const market=!plot.frontage&&nearestMarket(plot,markets)
    if(market){
     plot.a=Math.atan2(market.x-plot.x,market.z-plot.z)
     plot.masonry=true
    }
    v.wood-=4
    plot.stage=1
   }
  }
 }
 function summary(){
  let wheat=0,flour=0
  for(const o of state.items)if(o.stock){
   if(['Cultures','Blé'].includes(o.kind))wheat+=o.stock
   else if(o.kind.startsWith('Moulin'))flour+=o.stock
  }
  return wheat+' blé → '+flour+' farine → '+(state.borough?.bread||0)+' pains ce jour'
 }
 function round2(x){return Math.round(x*100)/100}
 return {advance,summary,route}
})()

// Show the last day's flour and grain runs, including their bridge crossing.
{
 const carts=new T.InstancedMesh(shapes.box,new T.MeshLambertMaterial(),96)
 carts.count=0;carts.frustumCulled=false;life.add(carts)
 const old=animate,m=new T.Object3D(),c=new T.Color()
 animate=function(t){
  old(t);carts.count=0
  if(state.time<6||state.time>20)return
  for(const [j,{path,flour}] of (state.borough?.deliveries||[]).entries()){
   const f=(t*.105+j*.28)%2,at=min(.99999,1-abs(f-1))*(path.length-1)
   const i=Math.floor(at),[x,z]=path[i],[u,v]=path[i+1]
   const a=x+(u-x)*(at-i),b=z+(v-z)*(at-i),h=max(.35,height(a,b))
   const angle=Math.atan2(u-x,v-z)
   function part(y,side,w,l,d,tint){
    m.position.set(a+side*cos(angle),h+y,b-side*sin(angle));m.rotation.y=angle
    m.scale.set(w,l,d);m.updateMatrix()
    carts.setMatrixAt(carts.count,m.matrix);carts.setColorAt(carts.count++,c.set(tint))
   }
   const step=sin(t*9+j)*.06
   part(.47,.49,.21,.3,.2,0x307581)
   part(.7,.49,.18,.18,.18,0xf4bd87)
   part(.81,.49,.26,.055,.26,0xdb9f44)
   for(const s of [-1,1])part(.22+s*step,.49+s*.06,.08,.23,.09,0x503225)
   part(.18,0,.49,.19,.68,0x964921)
   for(const s of [-1,1])part(.12,s*.25,.07,.27,.25,0x3e2318)
   if(f<1)part(.39,0,.4,.32,.49,flour?0xffefbf:0xf9ae3a)
  }
  carts.instanceMatrix.needsUpdate=true
  if(carts.instanceColor)carts.instanceColor.needsUpdate=true
 }
}
