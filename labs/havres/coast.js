'use strict'
const cascades=[[1340,335,68],[1500,335,77],[1783,413,81],[2054,181,76]]
function riverBed(x,z,y){
 for(const [a,b,r] of cascades){
  const u=(z-b)/r
  if(u<.25||u>1.18||Math.abs(x-a)>11)continue
  const k=min(1,max(0,(u-.57)/.27))
  const floorY=13-4*u-9*k*k*(3-2*k)
  const blend=min(1,max(0,(11-Math.abs(x-a))/5))
  return y+(floorY-y)*blend
 }
 return y
}
// One dynamic instance buffer for the visible animals, crews, spray and fires.
function coast(T,scene,small){
 const mat=new T.MeshLambertMaterial(),cube=new T.BoxGeometry()
 const batch=new T.InstancedMesh(cube,mat,768),o=new T.Object3D(),color=new T.Color()
 batch.frustumCulled=false
 batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(batch)
 const flags=[0x38bfb9,0xff9638,0x735bbb]
 function block(c,x,y,z,w,h,d,yaw=0,roll=0,pitch=0){
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(pitch,yaw,roll,'YXZ');o.updateMatrix()
  batch.setMatrixAt(batch.count,o.matrix);batch.setColorAt(batch.count++,color.set(c))
 }
 for(const [x,z,r] of cascades){
  const positions=[],faces=[]
  for(let i=0;i<=36;i++){
   const v=z+r*(.29+i*.022),y=riverBed(x,v,0)+.59
   const u=x+1.1*sin(i*.27),width=3.6+.5*sin(i*.9)+1.2*cos(i*.18)
   positions.push(u-width,y,v,u+width,y,v)
   const k=i*2
   if(i)faces.push(k-2,k,k-1,k-1,k,k+1)
  }
  const boulders=new T.InstancedMesh(new T.DodecahedronGeometry(1),mat,32)
  for(let i=0;i<32;i++){
   const v=z+r*(.29+(i%16)*.042),size=1.6+.7*sin(i*7)
   o.position.set(x+(i<16?-1:1)*(5.7+sin(i*3)),riverBed(x,v,0),v)
   o.scale.set(size,1.3*size,1.7*size);o.rotation.set(0,i*.8,i*.21);o.updateMatrix()
   boulders.setMatrixAt(i,o.matrix);boulders.setColorAt(i,color.set(i%4?0x94775e:0x708639))
  }
  scene.add(boulders)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(faces);geo.computeVertexNormals()
  scene.add(new T.Mesh(geo,new T.MeshLambertMaterial({color:0x50cbd4,side:T.DoubleSide})))
 }
 function fire(a,f){
  if(!f)return
  for(let i=0;i<18*f;i++){
   const u=(i*.39+t*1.6)%1,x=a.x+sin(43*i)*4,z=a.y+cos(34*i)*3
   block(u>.78?0x635653:u>.38?0xff6321:0xffcb49,x+u*u*3,5+u*10,z,1.8-u,3,1.6-u,0,-u*.48)
  }
 }
 return ()=>{
  batch.count=0
  for(const [x,z,r] of cascades){
   if(hypot(p.x-x,p.y-z)>480)continue
   for(let i=0;i<32;i++){
    const u=(i*.387+t*.59)%1,v=z+r*(.32+.74*u*u),y=riverBed(x,v,0)+.79
    block(i%3?0xfffdea:0x99eaff,x+2.7*sin(i*7)+sin(12*u*u),max(y,tide()*6.5+.18),v,.55,.31,2,0,0,.47*(riverBed(x,v-1,0)-riverBed(x,v+1,0)))
    const f=(t*1.7+i*.23)%1
    block(0xfafff7,x+sin(i*4)*5,1.75+4*f*(1-f),z+r*.84+f*5+sin(i),.83,.56,.77)
   }
  }
  trip.ports.forEach(([x,z],i)=>{
   if(i<3||hypot(p.x-x,p.y-z)>410)return
   const c=flags[trip.log.owners[i]]
   block(0x56352a,x+6,10,z-4,.6,15,.6)
   block(c,x+9,16,z-4,6,3,.6,.16*sin(t*4))
   for(let j=0;j<4;j++){
    const a=x+(j%2?4:-4),v=z-21+16*sin(t*.4+j*4)
    block(j%2?c:0xed7539,a,4.7,v,1.6,2,1.5)
    block(0xf6bf85,a,6.1,v,1.2,1.1,1.2)
    for(const s of [-1,1])block(0x353756,a+.45*s,3.54,v+.38*s*sin(8*t+j),.65,1.2,.65)
   }
  })
  for(let i=0;i<(small?4:8);i++){
   const a=t*.2+i*.45,x=141*round(p.x/141)+58*cos(a),z=147*round(p.y/147)+43*sin(a)
   for(const s of [-1,1])block(0xfffbea,x+s*1.4*cos(a),28+3*sin(a)+sin(6*t+i),z+s*1.4*sin(a),3.2,.4,1,-a,s*.6*sin(6*t+i))
  }
  for(let i=0;i<(small?4:9);i++){
   const a=i*2.7+t*.29,x=120*round(p.x/120)+88*cos(i*2.7)+17*sin(a),z=120*round(p.y/120)+72*sin(i*2.7)+17*cos(a)
   for(let j=0;j<8;j++){
    const u=x+9*sin(j*9)+sin(t*4+j),v=z+7*cos(j*3),d=depth(u,v)
    if(d>.15&&d<1.38)block(j%3?0x1e7376:0xffac37,u,seaSurface(u,v)-.56,v,2.1,.71,.67,a+.18*sin(8*t+j))
   }
  }
  fire(p,fleet.battle.flames);fire(fleet.battle.target,fleet.battle.enemyFire)
  batch.instanceMatrix.needsUpdate=true
  if(batch.instanceColor)batch.instanceColor.needsUpdate=true
 }
}
