'use strict'
// Sample a local relief, independently of brush size and absolute elevation.
let imprint=null
function stamp(p){
 const shape=$('#pattern').value,r=.95*size
 if(shape==='sample'){
  // Use the perimeter as datum so sampling the peak of a hill keeps it raised.
  const rim=Array.from({length:32},(_,i)=>height(p.x+cos(i*TAU/32)*r,p.z+sin(i*TAU/32)*r))
  const base=rim.sort((a,b)=>a-b)[16]
  imprint=new Float32Array(33*33)
  for(let j=0;j<33;j++)for(let i=0;i<33;i++)
   imprint[j*33+i]=height(p.x+(i-16)*r/16,p.z+(j-16)*r/16)-base
  $('#pattern').value='custom'
  $('#hint').textContent='Relief copié · Touche pour mouler'
  return false
 }
 if(shape==='custom'&&!imprint){
  $('#pattern').value='sample'
  $('#hint').textContent='Touche le relief à copier'
  return false
 }
 const force=Number($('#emboss').value)/100
 for(let j=sea.margin;j<N-sea.margin;j++)for(let i=0;i<N;i++){
  const k=j*N+i,x=(verts.getX(k)-p.x)/r,z=(verts.getZ(k)-p.z)/r
  const d=hypot(x,z)
  if(d>=1)continue
  const a=Math.atan2(z,x)+angle,u=x*cos(angle)-z*sin(angle),v=x*sin(angle)+z*cos(angle)
  let delta
  if(shape==='custom')delta=imprint[Math.round(16+v*16)*33+Math.round(16+u*16)]
  if(shape==='star')delta=.39*clamp((.69+.23*cos(5*a)-d)*5,0,1)
  if(shape==='shell')delta=.42*(.84+.16*cos(12*a))*Math.sqrt(1-d*d)
  if(shape==='ring')delta=.38*Math.exp(-42*(d-.67)**2)
  if(shape==='steps')delta=.15*Math.ceil((1-Math.max(Math.abs(u),Math.abs(v)))*4)
  const weight=Math.min(1,(1-d)*6)
  sea.sculpt(k,clamp(heights[k]+weight*force*delta,-.95,2))
 }
 $('#hint').textContent='Touche pour imprimer'
 updateGround();follow()
 return true
}
// Fixed-size pools keep drag gestures and crab tracks free of mesh allocation.
function sandEffects(){
 function pool(count,size,color){
  const vertices=new T.BufferAttribute(new Float32Array(count*3),3).setUsage(T.DynamicDrawUsage)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',vertices)
  const points=new T.Points(geo,new T.PointsMaterial({color,size,transparent:true,opacity:.83,depthWrite:false}))
  points.frustumCulled=false;points.visible=false;scene.add(points)
  let cursor=0
  const slots=Array.from({length:count},()=>({life:0}))
  return {next:()=>slots[cursor++%count],clear(){points.visible=false;for(const o of slots)o.life=0},
   tick(dt,move){
    let n=0
    for(const o of slots)if(o.life>0){
     o.life-=dt
     if(move(o,dt))vertices.setXYZ(n++,o.x,o.y,o.z)
     else o.life=0
    }
    points.visible=n>0;geo.setDrawRange(0,n);vertices.needsUpdate=n>0
   }}
 }
 const grains=pool(96,.038,0xffd48d),tracks=pool(200,.033,0x956239)
 function flight(o,dt){
  o.vy-=7*dt;o.x+=dt*o.vx;o.y+=dt*o.vy;o.z+=dt*o.vz
  return o.y>height(o.x,o.z)
 }
 function trace(o){
  o.y=height(o.x,o.z)+.012
  return height(o.x,o.z,sea.depth)<.003
 }
 return {
  clear(){grains.clear();tracks.clear()},
  crumble(p){
   const y=height(p.x,p.z)+height(p.x,p.z,sea.depth)+.12*p.size
   for(let j=0;j<(graphics.level?26:9);j++){
    const a=Math.random()*TAU,d=(Math.random()-.5)*(p.len||.6)*p.size
    const x=p.x+d*cos(p.angle),z=p.z-d*sin(p.angle)
    Object.assign(grains.next(),{x,z,y,vx:cos(a)*1.5,vz:sin(a)*1.5,vy:1+Math.random()*1.7,life:.8})
   }
  },
  scatter(p){
   if(height(p.x,p.z,sea.depth)>.04)return
   const y=height(p.x,p.z)+.055
   for(let j=0;j<(graphics.level?9:4);j++){
    const a=Math.random()*TAU
    Object.assign(grains.next(),{x:p.x,z:p.z,y,vx:cos(a)*1.3,vz:sin(a)*1.3,vy:1+Math.random(),life:.56})
   }
  },
  print(c){
   const {x,z}=c.g.position
   if(c.lastX!=null&&hypot(x-c.lastX,z-c.lastZ)<.13)return
   c.lastX=x;c.lastZ=z
   for(const s of [-1,1])Object.assign(tracks.next(),{x:x+s*.13*sin(c.heading),z:z-s*.13*cos(c.heading),life:10})
  },
  tick(dt){grains.tick(dt,flight);tracks.tick(dt,trace)}
 }
}
