'use strict'
{
 const people=[],palette=[0x466e75,0xc66845,0x897099,0xba8d45],mats=new Map()
 for(let j=0;j<8;j++){
  const g=new T.Group()
  function oval(tint,x,y,z,w,h,d){
   if(!mats.has(tint))mats.set(tint,new T.MeshLambertMaterial({color:tint}))
   const m=new T.Mesh(shapes.soft,mats.get(tint))
   m.scale.set(w,h,d);m.position.set(x,y,z);m.castShadow=true;g.add(m);return m
  }
  oval(palette[j%4],0,.233,0,.115,.149,.089)
  oval(0xffbf89,0,.388,.013,.082,.084,.085)
  oval(0x623b30,0,.43,-.014,.092,.065,.09)
  if(j%2)oval(0xe4ac51,0,.455,0,.142,.028,.123)
  const legs=[-1,1].map(s=>oval(0x46342d,.047*s,.082,0,.036,.091,.04))
  const basket=oval(0xc2863c,.08,.23,.09,.087,.071,.061)
  life.add(g);people.push({g,legs,basket});g.visible=false
 }
 let routes=[]
 const build=rebuild
 // Clip a street ending inside a house to the nearest actual doorway.
 function doorstep(points){
  const [x,z]=points.at(-1),[a,b]=points.at(-2)
  const q=volumes.find(q=>q.kind==='Maison'&&!q.onTop&&footprintAt(q,x,z))
  if(!q)return false
  const sign=relativeTo(q,a,b)[1]<0?-1:1,entry=entrance(q,sign)
  const n=max(1,Math.floor(q.w/1.26)),slot=clamp(Math.floor(((entry??0)/q.w+.5)*n),0,n-1)
  const key=sign+','+slot,detail=q.openings?.[key]
  if(detail?detail!=='Porte':q.closed||sign<0&&entry==null)return false
  const u=clamp((q.placements?.[key]?.u??((slot+.5)/n-.5))*q.w,-q.w/2+.45,q.w/2-.45)
  if(q.arch&&abs(u-(q.passage||0))<1.02)return false
  points.splice(-1,1,worldAt(q,u,sign*(q.d/2+.36)),worldAt(q,u,sign*(q.d/2-.13)))
  return true
 }
 function trace(){
  routes=[]
  const roads=state.items.filter(o=>['Chemin','Pavés'].includes(o.kind)&&o.points.length>1)
  const streets=roads.map(o=>{
   const points=o.points.slice(),[x,z]=points.at(-1),door=doorstep(points)
   if(door&&window.borough){
    const home=volumes.find(q=>q.kind==='Maison'&&footprintAt(q,x,z))
    const house=state.items[home?.id],i=state.items.filter(o=>o.kind==='Maison').indexOf(house)
    if(i>=0&&i<window.borough.book().heads)return {points,door,trade:window.borough.job(house,i)}
   }
   return {points,door}
  })
  // Follow a bank between a bridge landing and a house on a side road.
  function approach([x,z]){
   let best=9,path=[]
   for(const road of roads)eachEdge(road,(a,b,c,s,l)=>{
    const t=(x-a)*c+(z-b)*s
    if(t<0||t>l||abs((x-a)*s-(z-b)*c)>.5)return
    for(const {points,door} of streets){
     if(!door)continue
     const [u,v]=points[0],r=(u-a)*c+(v-b)*s
     if(r<0||r>l||abs((u-a)*s-(v-b)*c)>.25||abs(t-r)>=best)continue
     best=abs(t-r);path=[[a+c*t,b+s*t],...points]
    }
   })
   return path
  }
  for(const o of state.items)if(!o.drawbridge&&['Pont','Pont couvert'].includes(o.kind)&&o.points.length>1){
   const left=approach(o.points[0]),right=approach(o.points.at(-1))
   streets.push({points:[...left.reverse(),...o.points,...right],first:left.length,last:left.length+o.points.length-1,door:!!right.length,startDoor:!!left.length})
  }
  // Connect doorways to nearby work sites via the street they open onto.
  const places=state.items.filter(o=>['Moulin à eau','Potager','Verger','Puits','Blé'].includes(o.kind))
  for(const street of streets.slice()){
   if(!street.door||street.startDoor)continue
   const [x,z]=street.points[0]
   const kinds={'Culture':['Blé','Verger','Potager'],'Bois':['Arbre','Sapin'],'Commerce':['Halle'],'Pêche':['Débarcadère','Roseaux']}[street.trade]
   const candidates=kinds?state.items.filter(o=>kinds.includes(o.kind)):places
   const jobs=candidates.filter(o=>hypot(o.x-x,o.z-z)<(kinds?11:6)&&height((x+o.x)/2,(z+o.z)/2)>.15)
   jobs.sort((a,b)=>hypot(a.x-x,a.z-z)-hypot(b.x-x,b.z-z))
   const site=jobs[0]
   if(!site)continue
   streets.push({points:[...street.points.slice().reverse(),[x,site.z],[site.x+Math.sign(x-site.x)*.68,site.z]],startDoor:true,job:site.kind})
  }
  for(const {points,first,last,door,startDoor,job} of streets){
   let length=0
   const steps=[]
   for(let j=1;j<points.length;j++){
    const [x,z]=points[j-1],[u,v]=points[j],l=hypot(u-x,v-z)
    if(l<.01)continue
    steps.push({x,z,c:(u-x)/l,s:(v-z)/l,start:length,end:length+l,bridge:j>first&&j<=last})
    length+=l
   }
   if(length>1.3)routes.push({steps,length,door,startDoor,job})
  }
  routes.sort((a,b)=>Number(!!b.job)-Number(!!a.job)||Number(b.startDoor||false)-Number(a.startDoor||false)||b.length-a.length)
 }
 rebuild=function(){build();trace()}
 trace()
 const prior=animate
 animate=function(t){
  prior(t)
  for(const [i,{g,legs,basket}] of people.entries()){
   const route=routes[i]
   g.visible=!!route&&i<(low?2:ultra?8:5)&&state.time>5&&state.time<22
   if(!g.visible)continue
   const {steps,length,door,startDoor}=route
   const shift=route.job==='Puits'?0:i%3
   if(route.job&&(state.time<6+shift||state.time>19+shift)){g.visible=false;continue}
   const pause=route.job?3.2:0
   const phase=(t*(.43+.06*(i%3))+i*1.7)%(length*2+pause)
   const working=phase>=length&&phase<length+pause
   const d=working?length:phase>length?phase-pause:phase,dir=d<length?1:-1
   basket.visible=!!route.job&&dir<0
   g.userData.activity=working?route.job:dir<0?'Retour':'Trajet'
   g.rotation.x=working?.24+.18*sin(t*3):0
   const u=dir===1?d:2*length-d,p=steps.find(q=>q.end>=u)||steps.at(-1)
   if(door&&u>length-.18||startDoor&&u<.18){g.visible=false;continue}
   const x=p.x+(u-p.start)*p.c,z=p.z+(u-p.start)*p.s,y=height(x,z)
   const step=working?0:sin(t*9+i)
   g.position.set(x,(p.bridge||y<.27?max(.28,y+.1)+.09:y+.05)+.016*abs(step),z)
   g.rotation.y=Math.atan2(dir*p.c,dir*p.s)
   legs[0].rotation.x=step*.59;legs[1].rotation.x=-step*.59
  }
  const panes=groups.windows?.mesh
  if(!panes)return
  const dusk=state.time<7||state.time>17
  for(let i=0;i<panes.count;i++){
   const lum=dusk?.65+.24*sin(i*75.2+t*.34)+.046*sin(t*4.3+i):1
   panes.setColorAt(i,color.setRGB(lum,lum,lum))
  }
  panes.instanceColor.needsUpdate=true
 }
}
