'use strict'
function shorePlant(o,id){
 const {kind,x,z,w}=o
 origin(x,max(.01,height(x,z)),z,o.a);owner=id
 base.scale(new T.Vector3(w,w,w))
 if(kind==='Souche'){
  part('post',0x77523e,0,.2,0,.35,.55,.35)
  part('post',0xe8c288,0,.48,0,.28,.025,.28)
  part('post',0xad7951,0,.5,0,.14,.012,.14)
 }else if(kind==='Roseaux'){
  for(let j=0;j<12;j++){
   const x=rand()-.5,z=rand()-.5,h=.36+rand()*.57
   part('post',0x839747,x,h*.5,z,.021,h,.021)
   if(j%2)ball(0x93542b,x,h,z,.041,.14,.041)
  }
 }else{
  for(let j=0;j<6;j++){
   const x=.38*sin(j*2.39),z=.38*cos(j*2.39)
   ball(0x69a059,x,.028,z,.24,.029,.21)
   ball(0xffb5c3,x*.32,.094,z*.32,.084,.093,.092)
  }
 }
}
function verge(o,id){
 if(low||o.kind!=='Chemin'||state.season===3)return
 origin();owner=id
 eachEdge(o,(x,z,c,s,l)=>{
  for(let k=0;k<l;k+=.64){
   if(rand()<.43)continue
   const r=(o.w*.54+rand()*.26)*(rand()<.5?1:-1),u=x+c*k-s*r,v=z+s*k+c*r,y=height(u,v)
   if(y<.1)continue
   for(let j=0;j<4;j++)ball(j%2?0xffdc75:0xffffeb,u+.18*sin(j*9),y+.12,v+.18*cos(j*9),.048,.052,.045)
  }
 })
}
function brook(o,id){
 let distance=0
 eachEdge(o,(x,z,c,s,len)=>{
  const n=Math.ceil(len/.26),l=len/n
  for(let j=0;j<n;j++){
   const u=x+c*l*j,v=z+s*l*j,y=max(0,height(u,v)),end=max(0,height(u+c*l,v+s*l)),dy=end-y
   origin(u,y,v,-Math.atan2(s,c));owner=id
   if(abs(dy)>.18){
    box(0x76cdd5,l/2,dy/2,0,l+.1,abs(dy)+.09,o.w)
    for(let i=0;i<5;i++)ball(0xd3f1e7,dy>0?0:l,min(dy,0)+.09,o.w*(i-2)/5,.15,.096,.14)
    }else part('rill',color.setRGB(distance,l,0),l*.5,.014+dy*.5,0,hypot(l,dy)+.012,.13,o.w,Math.atan2(dy,l))
   distance+=l
   for(const k of [-1,1])ball(j%2?0x8e926f:0xb1a488,0,.02,o.w*k*.5,.18,.13+rand()*.12,.14)
  }
 })
}
const farm=[],laundry=[],cursor=new T.Vector2(-100,-100)
canvas.addEventListener('pointermove',e=>{
 if(walking||action||!farm.some(g=>g.visible))return
 const p=point(e)
 if(p)cursor.set(p.x,p.z)
})
canvas.addEventListener('pointerleave',()=>cursor.set(-100,-100))
function farmAnimal(horse){
 const g=new T.Group()
 const hide=new T.MeshLambertMaterial({color:horse?0xa35e37:0xffe6bc})
 function limb(mat,x,y,z,w,h,d){
  const m=new T.Mesh(shapes.soft,mat)
  m.position.set(x,y,z);m.scale.set(w,h,d);m.castShadow=true;g.add(m);return m
 }
 if(horse){
  limb(hide,0,.89,0,.72,.345,.33)
  limb(hide,.54,1.22,0,.21,.53,.24).rotation.z=-.42
  limb(hide,.88,1.58,0,.39,.2,.2).rotation.z=-.33
  limb(coal,.42,1.33,0,.11,.44,.205).rotation.z=-.45
  limb(coal,-.69,.67,0,.105,.48,.113).rotation.z=-.27
  for(const s of [-1,1]){
   limb(hide,.71,1.81,s*.11,.065,.131,.058)
   for(const k of [-1,1])limb(coal,k*.41,.412,s*.17,.084,.49,.087)
  }
 }else{
  limb(hide,0,.24,0,.26,.23,.21)
  limb(hide,.17,.43,0,.135,.14,.13)
  limb(bill,.32,.41,0,.086,.057,.061)
  limb(new T.MeshLambertMaterial({color:0xd43f24}),.17,.57,0,.072,.089,.056)
  limb(coal,-.22,.33,0,.1,.18,.093).rotation.z=.76
 }
 scene.add(g);return g
}
function daily(t){
 let i=0
 for(const [id,o] of state.items.entries()){
  if(!['Cheval','Poule'].includes(o.kind)||i>=(low?12:30))continue
  let g=farm[i]
  if(g?.name!==o.kind){
   if(g){scene.remove(g);for(const m of g.children)if(m.material!==coal&&m.material!==bill)m.material.dispose()}
   g=farm[i]=farmAnimal(o.kind==='Cheval');g.name=o.kind
  }
  g.userData.sheep=id
  const dx=o.x-cursor.x,dz=o.z-cursor.y,r=hypot(dx,dz),a=t*.48+id
  const flee=max(0,1.8-r)/max(.01,r)
  let u=o.x+dx*flee+.89*sin(a),v=o.z+dz*flee+.72*cos(a)
  if(!inside(u,v)||height(u,v)<.05){u=o.x;v=o.z}
  if(g.userData.source!==o){g.position.set(o.x,0,o.z);g.userData.source=o}
  g.position.x+=(u-g.position.x)*.075;g.position.z+=(v-g.position.z)*.075
  g.position.y=height(g.position.x,g.position.z)
  g.rotation.y=Math.atan2(g.position.z-v,u-g.position.x)
  g.rotation.z=.049*sin(t*4)
  g.scale.setScalar(o.w);g.visible=true;i++
 }
 for(;i<farm.length;i++)farm[i].visible=false
 for(const [k,m] of laundry){
  const a=.27*sin(t*2.5+k*.63)-.15
  local.makeTranslation(0,.34,0).multiply(matrix.matrix.makeRotationX(a)).multiply(matrix.matrix.makeTranslation(0,-.34,0))
  groups.box.mesh.setMatrixAt(k,local.premultiply(m))
 }
 if(laundry.length)groups.box.mesh.instanceMatrix.needsUpdate=true
 const panes=groups.windows
 if(!panes)return
 for(let k=0;k<panes.mesh.count;k++){
  const o=state.items[panes.ids[k]]
  if(o?.kind!=='Lanterne')continue
  const near=walkers.some(g=>g.visible&&hypot(g.position.x-o.x,g.position.z-o.z)<2)||walking&&hypot(walkX-o.x,walkZ-o.z)<2
  panes.mesh.setColorAt(k,color.set(near?0xffec94:abs(state.time-12)>5?0xd48643:0x6a5842))
  panes.mesh.instanceColor.needsUpdate=true
 }
}
