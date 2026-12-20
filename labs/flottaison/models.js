// Merge rigid pieces per assembly to keep the number of draw calls low.
export function shipyard(T){
 const V=T.Vector3,wood=0x9d5531,oak=0xd88a46,trim=0xffdb94,iron=0x243542,red=0xc84624,teal=0x287573,lamp=0xffeb93
 const standard=new T.MeshStandardMaterial({vertexColors:true,roughness:.72,side:T.DoubleSide})
 const cube=new T.BoxGeometry(),primitives=new Map()
 const up=new V(0,1,0),pose=new T.Object3D()
 let positions=[],colors=[],normals=[]
 function stamp(geo,color){
  pose.updateMatrix()
  const c=new T.Color(color),n=new T.Matrix3().getNormalMatrix(pose.matrix)
  const {position,normal}=geo.attributes,v=new V()
  for(let i=0;i<(geo.index?.count??position.count);i++){
   const j=geo.index?geo.index.getX(i):i
   v.fromBufferAttribute(position,j).applyMatrix4(pose.matrix)
   positions.push(v.x,v.y,v.z)
   v.fromBufferAttribute(normal,j).applyNormalMatrix(n)
   normals.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b)
  }
 }
 function box(x,y,z,w,h,d,c,rot=0){
  pose.position.set(x,y,z);pose.scale.set(w,h,d);pose.rotation.set(0,0,rot);stamp(cube,c)
 }
 function tube(x,y,z,r,h,c,ratio=1,count=16){
  const key=ratio+'-'+count
  if(!primitives.has(key))primitives.set(key,new T.CylinderGeometry(ratio,1,1,count))
  pose.position.set(x,y,z);pose.scale.set(r,h,r);pose.rotation.set(0,0,0);stamp(primitives.get(key),c)
 }
 function beam(a,b,w,c){
  const p=new V(...a),q=new V(...b)
  pose.position.lerpVectors(p,q,.5);pose.scale.set(w,p.distanceTo(q),w)
  pose.quaternion.setFromUnitVectors(up,q.sub(p).normalize());stamp(cube,c)
 }
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [key,data] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(key,new T.Float32BufferAttribute(data,3))
  positions=[];colors=[];normals=[]
  const mesh=new T.Mesh(geo,standard)
  mesh.castShadow=mesh.receiveShadow=true
  return mesh
 }
 function cabin(x,z,w,h,c){
  box(x,h/2,z,w,h,1.1,c)
  for(let side of [-1,1]){
   const u=x+w*.48*side
   box(u,h/2,z,.085,h+.04,1.15,wood)
   box(x+w*.257*side,h+w*.128,z,w*.63,.106,1.35,red,-side*.47)
   for(let j=-3;j<=3;j++)box(x+w*.257*side,h+w*.128+.056,z+j*.19,w*.63,.027,.024,0xef7340,-side*.47)
   for(let k=0;k<2;k++){
    box(x+side*(w*.5+.01),h*.55,z-.21+k*.45,.048,.36,.25,iron)
    box(x+side*(w*.5+.04),h*.55,z-.21+k*.45,.024,.26,.17,lamp)
   }
  }
  for(const sign of [-1,1]){
   for(let i=0;i<5;i++)box(x,h+i*w*.046,z+.55*sign,w*(1-i*.2),w*.05,.05,wood)
   for(let i=-1;i<=1;i++){
    box(x+w*.29*i,h*.54,z+.57*sign,w*.19,h*.53,.045,iron)
    box(x+w*.29*i,h*.54,z+.6*sign,w*.14,h*.43,.02,lamp)
    box(x+w*.29*i,h*.54,z+.62*sign,.025,h*.43,.017,wood)
   }
  }
  box(x,h+w*.26,z,.11,.08,1.41,iron)
  tube(x+w*.26,h+.32,z-.26,.096,.76,iron)
  tube(x+w*.26,h+.66,z-.26,.124,.08,oak)
 }
 function flag(x,y,z){
  beam([x,y,z],[x,y+.83,z],.043,iron)
  box(x+.216,y+.67,z,.43,.24,.036,red)
  box(x+.18,y+.67,z,.042,.24,.04,trim)
 }
 function dock(i){
  tube(0,-.55,0,1.9,1.05,iron,1,12)
  tube(0,-.356,0,1.922,.097,trim,1,12)
  tube(0,-.165,0,1.97,.18,wood,1,12)
  for(let j=-9;j<=9;j++){
   const z=j*.196
   box(0,-.043,z,Math.sqrt(1.9**2-z*z)*2,.1,.19,[oak,0xc58249,0xad6a3b][(j+9)%3])
  }
  for(let j=0;j<20;j++){
   const a=j*Math.PI/10,x=1.84*Math.sin(a),z=1.84*Math.cos(a)
   if(Math.abs(x)>1.57)continue
   tube(x,.07,z,.06,.57,wood,1,7)
   tube(x,.36,z,.073,.05,trim,1,7)
   if(j%2===0)tube(x*1.04,-.26,z*1.04,.132,.52,iron,1,8)
   if(j%5===2)tube(x,.46,z,.085,.155,lamp,1,8)
   const b=a+Math.PI/10
   if(Math.abs(Math.sin(b))<.85)beam([x,.26,z],[1.84*Math.sin(b),.26,1.84*Math.cos(b)],.033,iron)
  }
  if(i===null)return finish()
  if(i===1){
   for(let k=0;k<5;k++)tube(0,.35+.7*k,0,.7-k*.061,.7,k%2?red:trim,1-.061/(.7-k*.061))
   for(let k=0;k<4;k++)box(0,.64+k*.71,.65-k*.061,.136,.3,.059,iron)
   tube(0,3.54,0,.69,.15,iron)
   tube(0,3.95,0,.39,.73,lamp)
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6
    tube(.63*Math.cos(a),3.75,.63*Math.sin(a),.018,.37,iron)
    tube(.408*Math.cos(a),3.95,.408*Math.sin(a),.024,.73,iron)
   }
   for(let j=0;j<12;j++)beam([.64*Math.cos(j*Math.PI/6),3.93,.64*Math.sin(j*Math.PI/6)],[.64*Math.cos((j+1)*Math.PI/6),3.93,.64*Math.sin((j+1)*Math.PI/6)],.031,iron)
   tube(0,4.35,0,.59,.109,iron);tube(0,4.63,0,.556,.47,red,.08)
   flag(0,4.8,0)
  }else{
   cabin(-.36,-.35,1.58,i===0?1:1.28,i===0?teal:0x9b5736)
   if(i===0){
    for(let j=0;j<3;j++){
     tube(-1.22+j*.31,.26,.53,.141,.49,0x854031,1,9)
     tube(-1.22+j*.31,.42,.53,.149,.046,iron,1,9)
    }
   }else{
    tube(-1.32,.522,-.31,.31,1.06,teal)
    tube(-1.32,1.16,-.31,.34,.25,iron,.04)
   }
   flag(-.95,i===0?1.13:1.47,-.5)
  }
  return finish()
 }
 function module(type){
  if(type==='float'){
   for(let j=0;j<12;j++){
    const a=j*Math.PI/6,x=2*Math.sin(a),z=2*Math.cos(a)
    tube(x,-.227,z,.219,.87,teal,1,10)
    tube(x,.095,z,.227,.098,trim,1,10)
   }
  }
  if(type==='kitchen')cabin(1.08,-.14,.86,.81,0xd78f32)
  if(type==='crane'){
   tube(1.05,.17,0,.336,.34,iron)
   for(let sign of [-1,1]){
    beam([1.05,.25,sign*.24],[.97,2.52,0],.118,oak)
    beam([1.05,.85,0],[2.25,2.12,0],.099,wood)
   }
   beam([.52,1.91,0],[2.41,2.17,0],.134,oak)
   beam([.97,2.47,0],[2.41,2.17,0],.034,iron)
   beam([2.35,2.17,0],[2.35,.93,0],.026,iron)
   box(2.35,.78,0,.32,.3,.32,red)
  }
  return finish()
 }
 function skiff(){
  box(0,0,0,1.32,.34,.59,iron);box(0,.157,0,1.4,.084,.625,red)
  box(-.28,.342,0,.51,.34,.515,trim);box(-.28,.446,0,.53,.125,.54,teal)
  box(-.28,.548,0,.59,.08,.56,iron)
  tube(-.54,.688,0,.058,.33,iron)
  return finish()
 }
 function bridge(){
  for(let j=-4;j<=4;j++)box(j/9,0,0,.105,.1,.56,j%2?oak:wood)
  for(const s of [-1,1]){
   for(let j=-2;j<=2;j++)box(j*.23,.16,s*.24,.023,.34,.04,iron)
   box(0,.32,s*.24,1,.04,.038,trim)
   box(0,-.059,s*.24,1,.063,.071,iron)
  }
  return finish()
 }
 return {dock,module,skiff,bridge}
}
