'use strict'
{
 const priorAnimate=animate,priorStep=stepCamera,priorFacade=frontage,priorRebuild=rebuild
 const button=$('#ramble')
 let trip,paths=[],elapsed=0,last=0,wet=0
 function stop(){
  trip=null;button.textContent='Suivre';button.setAttribute('aria-pressed','false')
 }
 function position(path,d){
  const u=d%(2*path.length),forward=u<path.length
  let k=forward?u:2*path.length-u
  for(const segment of path.edges){
   const {x,z,c,s,l}=segment
   if(k<=l||segment===path.edges.at(-1))return {x:x+c*k,z:z+s*k,a:Math.atan2(-c,-s)+(forward?0:PI)}
   k-=l
  }
 }
 button.onclick=()=>{
  if(trip)return stop()
  let nearest=Infinity
  for(const path of paths)for(let d=0;d<path.length;d+=.25){
   const {x,z}=position(path,d),dist=hypot(walkX-x,walkZ-z)
   if(dist<nearest){nearest=dist;trip={path,d}}
  }
  if(!trip)return
  button.textContent='Libre';button.setAttribute('aria-pressed','true');dirty=true
 }
 stepCamera=function(dt){
  if(walkKeys.size||!walking)stop()
  if(trip){
   trip.d+=dt*1.48
   const {x,z,a}=position(trip.path,trip.d)
   walkX=x;walkZ=z
   heading+=Math.atan2(sin(a-heading),cos(a-heading))*min(1,dt*4)
  }
  priorStep(dt)
 }
 $('#exitWalk').addEventListener('click',stop)
 $('#patina').onclick=()=>{
  const before=copy()
  for(const o of state.items)if(o.kind==='Maison')o.age=min(.98,(o.age??.12)+.16)
  rebuild();record(before);dirty=true
 }
 frontage=function(o,wood,roof){
  priorFacade(o,wood,roof)
  if(low)return
  const alpine=o.style==='Alpes'
  for(const sign of [-1,1]){
   const z=sign*(o.d/2+.11)
   for(let j=0,n=Math.ceil(o.w/.52);j<n;j++){
    const x=o.w*((j+.5)/n-.5)
    if(overlap(o,x,z,o.h-.08))continue
    if(alpine){
     box(wood,x,o.h-.085,z,.12,.17,.58)
     box(0xe4c491,x,o.h-.22,z,.084,.085,.38,0,0,-sign*.68)
    }
    if(!o.noIvy&&state.season!==3&&(o.age||0)>.44&&sin(x*15+z)<o.age-.24){
     ball(j%2?0x738045:0x84934a,x,o.h-.08,z,.24,.085,.085)
    }
   }
  }
 }
 const puddles=new T.InstancedMesh(shapes.round,new T.MeshPhongMaterial({color:0x749499,transparent:true,opacity:.5,shininess:110,depthWrite:false}),80)
 puddles.frustumCulled=false;scene.add(puddles)
 const pose=new T.Object3D()
 rebuild=function(){
  stop();priorRebuild();paths=[];puddles.count=0
  for(const o of state.items)if(['Chemin','Pavés'].includes(o.kind)){
   const path={length:0,edges:[]}
   eachEdge(o,(x,z,c,s,l)=>{
    path.edges.push({x,z,c,s,l});path.length+=l
    for(let d=.8;d<l&&puddles.count<80;d+=1.9){
     const u=x+c*d,v=z+s*d,y=height(u,v)
     if(y<.3||abs(height(u+.28,v)-height(u-.28,v))>.09)continue
     pose.position.set(u,y+.082,v);pose.rotation.y=-Math.atan2(s,c)
     pose.scale.set(.32+.1*sin(u*5),.016,.19);pose.updateMatrix()
     puddles.setMatrixAt(puddles.count++,pose.matrix)
    }
   })
   if(path.length>1)paths.push(path)
  }
  puddles.instanceMatrix.needsUpdate=true
  paths.sort((a,b)=>b.length-a.length)
  button.disabled=!paths.length
 }
 const cart=new T.Group(),wheels=[]
 life.add(cart)
 function plank(x,y,z,w,h,d,color){
  const m=new T.Mesh(shapes.box,new T.MeshLambertMaterial({color}))
  m.position.set(x,y,z);m.scale.set(w,h,d);cart.add(m)
 }
 plank(0,.27,0,.54,.08,.84,0x714029)
 for(const s of [-1,1]){
  plank(s*.25,.39,0,.058,.22,.85,0xb17b49)
  plank(s*.14,.25,-.6,.04,.045,.58,0x643a25)
  const w=new T.Mesh(new T.TorusGeometry(.181,.032,5,14),new T.MeshLambertMaterial({color:0x48342b}))
  w.position.set(s*.307,.211,0);w.rotation.y=PI/2;cart.add(w);wheels.push(w)
  plank(s*.105,.43,.09,.19,.28,.53,0xe3aa4d)
 }
 animate=function(t){
  priorAnimate(t)
  const dt=clamp(t-last,0,.12);last=t
  wet=clamp(wet+dt*(state.weather===2?.18:-.048),0,1)
  puddles.visible=wet>.02&&state.season!==3;puddles.material.opacity=wet*.68
  cart.visible=!!paths.length&&paths[0].length>3&&state.time>6&&state.time<20
  if(cart.visible){
   elapsed+=dt*.79
   const {x,z,a}=position(paths[0],elapsed)
   cart.position.set(x,max(.34,height(x,z)+.08),z);cart.rotation.y=a
   for(const w of wheels)w.rotation.z=elapsed/.18
  }
 }
 rebuild()
}
