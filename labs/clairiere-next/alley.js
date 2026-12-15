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
  life.add(g);people.push({g,legs});g.visible=false
 }
 let routes=[]
 const build=rebuild
 function trace(){
  routes=[]
  for(const o of state.items){
   if(!['Chemin','Pavés','Pont','Pont couvert'].includes(o.kind))continue
   let length=0
   const steps=[]
   eachEdge(o,(x,z,c,s,l)=>{steps.push({x,z,c,s,start:length,end:length+l});length+=l})
   if(length>1.3)routes.push({steps,length,bridge:o.kind.startsWith('Pont')})
  }
  routes.sort((a,b)=>b.length-a.length)
 }
 rebuild=function(){build();trace()}
 trace()
 const prior=animate
 animate=function(t){
  prior(t)
  for(const [i,{g,legs}] of people.entries()){
   const route=routes[i]
   g.visible=!!route&&i<(low?2:ultra?8:5)&&state.time>5&&state.time<22
   if(!g.visible)continue
   const {steps,length,bridge}=route
   const d=(t*(.43+.06*(i%3))+i*1.7)%(length*2),dir=d<length?1:-1
   const u=dir===1?d:2*length-d,p=steps.find(q=>q.end>=u)||steps.at(-1)
   const x=p.x+(u-p.start)*p.c,z=p.z+(u-p.start)*p.s,y=height(x,z)
   const step=sin(t*9+i)
   g.position.set(x,(bridge||y<.27?max(.28,y+.1)+.09:y+.05)+.016*abs(step),z)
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
