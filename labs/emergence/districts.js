import {architecture} from './architecture.js'
// Local east/south coordinates on the sphere. All districts share a handful
// of instance buffers, including roads, stepped roofs and night lighting.
export function districts(T,scene,vec,radius,random,small,temp){
 const {sin,cos,PI,max,min,ceil}=Math
 const group=new T.Group()
 scene.add(group)
 const material=new T.MeshStandardMaterial({roughness:.79})
 const lights=new T.MeshBasicMaterial()
 const limit=small?26:42
 function batch(shape,count,mat=material){
  const m=new T.InstancedMesh(shape,mat,count*limit)
  m.count=0;m.castShadow=mat!==lights;m.frustumCulled=false;group.add(m);return m
 }
 const block=batch(new T.BoxGeometry(),384)
 const road=batch(new T.BoxGeometry(),180)
 const round=batch(new T.CylinderGeometry(.5,.53,1,16),8)
 const dome=batch(new T.SphereGeometry(.5,14,7,0,2*PI,0,PI/2),2)
 const glow=batch(new T.BoxGeometry(),108,lights)
 const landmarks={}
 for(const [name,[vertices,faces,colors]] of Object.entries(architecture)){
  const shape=new T.BufferGeometry(),pts=[],rgb=[]
  for(const [i,v] of faces.entries()){
   pts.push(vertices[v*3]*.001,vertices[v*3+1]*.001-.5,vertices[v*3+2]*.001)
   rgb.push(...new T.Color(colors[Math.floor(i/3)]).toArray())
  }
  shape.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  shape.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  shape.computeVertexNormals()
  landmarks[name]=batch(shape,name==='housing'?16:name==='villa'?24:name==='tower'?12:1,new T.MeshStandardMaterial({vertexColors:true,roughness:.64}))
 }
 const model=new T.Object3D(),color=new T.Color()
 const east=new T.Vector3(),south=new T.Vector3(),basis=new T.Matrix4()
 // Develop the parcels closest to the forum first, on both sides of each street.
 const lots=[]
 for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
  const x=(i+.5)*.0045,y=(j+.5)*.0045
  if(x*x+y*y>.00004)lots.push([x,y])
 }
 lots.sort(([x,y],[u,v])=>x*x+y*y-u*u-v*v)
 const palette=[0xbab9af,0xe0d5bf,0x82969c,0xdddcca,0x949eaa]
 function city(c){
  const rand=random(c.k+107),a=c.k%96*PI/48,b=((Math.floor(c.k/96)+.5)/48-.5)*PI
  const axis=rand()*PI,skin=[0x448aa4,0x4b8b83,0xc17b4b,0x797cad][c.k%4]
  const x0=cos(axis),y0=sin(axis)
  function add(m,x,y,base,w,height,d,tint,angle=0){
   const lat=b+x*y0+y*x0,lon=a+(x*x0-y*y0)/cos(b)
   const n=vec(lon,lat)
   const r=radius(lon/(2*PI),lat/PI+.5)
   if(r<1.0001&&m!==road&&m!==landmarks.quay)return
   model.position.copy(n).multiplyScalar(r+base+height*.5)
   east.set(cos(lon),0,-sin(lon))
   south.crossVectors(east,n)
   model.quaternion.setFromRotationMatrix(basis.makeBasis(east,n,south))
   model.rotateY(-axis-angle)
   model.scale.set(w,height,d);model.updateMatrix()
   m.setMatrixAt(m.count,model.matrix);m.setColorAt(m.count++,color.setHex(tint))
  }
  if(c.port){
   const angle=c.port.angle-axis,r=c.port.dist*PI/48
   add(landmarks.quay,r*cos(angle),r*sin(angle),-.001,.009,.009,.005,0xffffff,angle)
  }
  if(c.dam){
   const t=(c.spillway||0)-axis
   add(landmarks.dam,.032*cos(t),.032*sin(t),-.001,.018,.004,.01,0xffffff,t+PI/2)
  }
  if(c.pop>=22)add(landmarks.factory,-.025,.009,-.001,.009,.005,.006,0xffffff)
  if(c.power)add(landmarks.plant,-.025,-.009,-.001,.007,.007,.007,0xffffff)
  if(c.pop>=16)add(landmarks.lab,.014,.009,-.001,.006,.005,.006,0xffffff)
  const population=min(88,c.pop),n=ceil(population*.86),frozen=temp(c.k)<0
  if(near&&c.depot?.blocks>=3)add(landmarks.terminal,-.019,.015,-.0005,.007,.004,.009,0xffffff,.52)
  // New suburbs follow gently curving streets outside the original core.
  const blocks=max(0,(c.depot?.blocks||0)-(c.depot?.damage||0))
  for(let i=0;i<blocks;i++){
   const t=i*2.39996+c.k*.28,r=.039+.0016*i
   const x=r*cos(t),y=r*sin(t)
   for(let j=0;j<5;j++){
    const u=(j+.5)/5,a=t+.23*sin(u*PI)
    add(road,r*u*cos(a),r*u*sin(a),-.0009,r*.245,.0012,.001,0xb7af97,a+.23*PI*u*cos(u*PI))
   }
   for(let j=0;j<6;j++){
    const a=t+j*1.0472,s=.0038+.0006*sin(c.k+j)
    const ht=.0015+.0024*(1+sin(a*23+i))
    if(near&&j%3===0){
     add(landmarks.villa,x+s*cos(a),y+s*sin(a),-.0007,.003,ht*.77,.0026,0xffffff,a)
     continue
    }
    add(block,x+s*cos(a),y+s*sin(a),-.001,.0027,ht+.001,.0022,0xd3c4a4,a)
    if(near&&j%3===0){
     add(landmarks.villa,x+s*cos(a),y+s*sin(a),-.0007,.003,ht*.77,.0026,0xffffff,a)
     continue
    }
    add(block,x+s*cos(a),y+s*sin(a),ht,.0028,.00038,.0024,skin,a)
   }
  }
  const grid=c.k%3===0
  const rings=grid?0:population>34?2:1
  if(grid){
   const span=population>26?2:1
   for(let i=-span;i<=span;i++)for(let j=-span;j<=span;j++){
    add(road,i*.009,j*.009,-.001,.0091,.0013,.0009,0xa8a490)
    add(road,i*.009,j*.009,-.001,.0009,.0013,.0091,0xa8a490)
   }
  }
  for(let i=0;i<rings;i++){
   const r=.009+i*.009
   for(let j=0;j<20;j++){
    const t=j*PI/10
    add(road,r*cos(t),r*sin(t),-.00058,.323*r,.00087,.00125,0xa8a490,t+PI/2)
   }
  }
  for(let j=0;!grid&&j<6;j++){
   const t=j*PI/3
   for(let i=0;i<5;i++){
    const r=.003+i*.005
    add(road,r*cos(t),r*sin(t),-.00085,.0052,.00115,.0011,0xb6b39e,t)
   }
  }
  // An academic quarter with an auditorium, observatory and two wings.
  add(round,0,0,-.0012,.012,.002,.012,0x687781)
  if(population>=16){
   add(round,0,0,.0008,.0085,.004,.0085,0xece6cf)
   add(round,0,0,.0048,.009,.0008,.009,skin)
   add(dome,0,0,.0036,.007,.004,.007,0x79c6d9)
   for(const sign of [-1,1]){
    add(block,.0045*sign,0,-.001,.002,.004,.006,0xd3dad6)
    add(glow,.0045*sign,0,.003,.0015,.00025,.005,0xa5eafa)
   }
   if(c.trial)add(glow,0,0,.0078,.00054,.003,.00054,0xffcf6e)
  }else{
   add(round,0,0,.0008,.006,.001,.006,0xd7caa8)
   add(round,0,0,.0018,.004,.0003,.004,0x4ca9af)
  }
  for(let j=0;j<n;j++){
   const row=j<12?0:j<30?1:j<54?2:3
   const count=2+row,sector=j%6
   const t=(sector+(.5+Math.floor((j-[0,12,30,54][row])/6))/count)*PI/3
   const r=[.0071,.0118,.0157,.0205][row]
   const angle=grid?0:t
   const x=grid?lots[j][0]:r*cos(t),y=grid?lots[j][1]:r*sin(t)
   const w=.00165+rand()*.0012,d=.002+rand()*.00075
   const h=(.0013+rand()*.0032)*(1.65-row*.26)*(1+c.skill*.075)
   const tone=palette[Math.floor(rand()*5)]
   if(near&&j%7===0&&population>38){
    add(landmarks.tower,x,y,-.001,w,h*1.6+.001,d,0xffffff,angle)
    continue
   }
   if(near&&j%5===1){
    add(landmarks.housing,x,y,-.001,w,h+.001,d,0xffffff,angle)
    continue
   }
   add(block,x,y,-.001,w,h+.001,d,tone,angle)
   add(block,x,y,h,w*.85,.00045,d*.85,j%3?0x576871:skin,angle)
   const bright=(c.power?.balance??0)>=0
   if(bright||j%3===0)add(glow,x,y,h*.66,w*1.045,.00029,d*1.045,0xffcb76,angle)
   if(bright&&j%3===0)add(glow,x,y,h*.35,w*1.04,.00025,d*1.04,0xffecb8,angle)
  }
  // Grain terminal and peripheral workshops.
  if(population>=22){
   for(let j=0;j<4;j++){
    const y=(j-1.5)*.003
    add(round,.026,y,-.0008,.0028,.004,.0028,0xb9c2bd)
    add(block,-.026,y,-.001,.006,.003,.0026,0xc1b499)
    add(block,-.026,y,.002,.006,.00035,.0026,skin)
   }
   for(const sign of [-1,1])add(road,sign*.026,0,-.0008,.008,.0011,.0011,0xa8a490)
  }
  for(let j=0;j<10;j++){
   const x=(j%5-2)*.008,y=(j<5?-1:1)*(.026+rand()*.003)
   const crop=c.water<25?0xb2915b:[0x929f47,0xd2ad53,0x728a47][(c.skill+j)%3]
   for(let k=0;k<4;k++){
    const dx=x+(k-1.5)*.00186
    add(block,dx,y,-.00075,.00165,frozen ? .0022 : .001,.0068,frozen?0x83bac9:crop)
   }
   if(frozen)for(const dy of [-.002,.002])add(block,x,y+dy,.00145,.0074,.0002,.00035,0xe6edf2)
  }
 }
 let last=null,near=false
 function draw(cities,center,zoom,visible){
  group.visible=visible&&zoom>1.45
  if(!group.visible)return
  const close=zoom>6
  if(last&&near===close&&last.distanceToSquared(center)<(close ? .025:.12))return
  last=center.clone();near=close
  const list=cities.filter(c=>c.pop).map(c=>[c,center.dot(vec(c.k%96*PI/48,((Math.floor(c.k/96)+.5)/48-.5)*PI))])
  list.sort((a,b)=>b[1]-a[1])
  for(const m of group.children)m.count=0
  for(const [c,d] of list.slice(0,limit))if(d>(close ? .78:0))city(c)
  for(const m of group.children){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 return {draw,refresh(){last=null}}
}
