// Local radial distance to the deck edge, shared by boarding and the foam field.
export function hullEdge(shape,x,z,weldMask=0){
 const u=Math.abs(x),v=Math.abs(z)
 if(weldMask)return 2.325/Math.max(u,v,1e-8)
 if(shape===1)return Math.min(2.06/(u||1e-8),1.69/(v||1e-8))
 if(shape===2)return 2.04*Math.sqrt(.75)/Math.max(u,.5*u+Math.sqrt(.75)*v,1e-8)
 return 1.91
}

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
 function rim(shape,y,h,c,extra=0){
  if(shape===1)box(0,y,0,4.12+2*extra,h,3.38+2*extra,c)
  else tube(0,y,0,(shape===2?2.04:1.9)+extra,h,c,1,shape===2?6:12)
 }
 const bands=new Map(),docks=new Map()
 // Side-local coordinates. Depth goes from the building to the seam,
 // across always follows the kerb.
 function strip(k,depth,across,y,len,width,height,c){
  const sign=k<2?1:-1
  if(k%2)box(-sign*across,y,sign*depth,width,height,len,c)
  else box(sign*depth,y,sign*across,len,height,width,c)
 }
 function band(shape=0,weldMask=0){
  const key=shape*16+weldMask
  if(!bands.has(key)){
   if(!weldMask)rim(shape,0,.145,0xffac38,.078)
   else for(let k=0;k<4;k++)if(!(weldMask&(1<<k)))strip(k,2.32,0,0,.045,4.62,.145,0xffac38)
   bands.set(key,finish())
  }
  return bands.get(key).clone()
 }
 function weldedHull(shape,weldMask){
  const paint=[teal,0x96402c,0x37729c][shape]
  // All married caissons have a 4.65 square apron. No raised rim or
  // railing on a shared edge. The deck underneath fills the plank seams.
  box(0,-.55,0,4.65,1.05,4.65,iron)
  box(0,-.122,0,4.65,.17,4.65,wood)
  for(let j=0;j<20;j++){
   const h=(j-9.5)*.2325,c=[oak,0xc58249,0xad6a3b][(j+shape)%3]
   if(shape===1)box(h,-.038,0,.226,.09,4.65,c)
   else box(0,-.038,h,4.65,.09,.226,c)
  }
  // A low promenade joins the streets around the occupied building plot.
  tube(0,.014,0,1.66,.018,trim,1,24)
  tube(0,.021,0,1.61,.025,0x596568,1,24)
  tube(0,.026,0,1.21,.03,paint,1,24)
  tube(0,.035,0,1.15,.027,wood,1,24)
  for(let k=0;k<4;k++){
   if(weldMask&(1<<k)){
    // Twin flush kerbs and dashed centre line meet the opposite half.
    strip(k,1.8125,0,.018,1.025,1.15,.044,0x47545a)
    for(const side of [-1,1]){
     strip(k,1.8125,.582*side,.033,1.025,.084,.058,trim)
     strip(k,1.8125,.71*side,.014,1.025,.157,.029,paint)
    }
    for(let i=0;i<3;i++)strip(k,1.465+i*.34,0,.045,.176,.047,.012,0xf6c868)
    continue
   }
   strip(k,2.32,0,-.28,.04,4.61,.12,paint)
   strip(k,2.32,0,-.41,.039,4.61,.042,trim)
   for(const side of [-1,1]){
    strip(k,2.28,1.36*side,.225,.043,1.36,.046,iron)
    for(const d of [.68,1.36,2.04]){
     strip(k,2.28,d*side,.047,.068,.07,.45,wood)
     strip(k,2.28,d*side,.29,.09,.09,.06,d===2.04?lamp:trim)
     strip(k,2.33,d*side,-.41,.13,.177,.65,iron)
    }
   }
  }
  return finish()
 }
 function customHull(shape){
  rim(shape,-.55,1.05,iron)
  rim(shape,-.36,.097,trim,.022)
  rim(shape,-.165,.18,wood,.048)
  const n=shape===1?8:10
  for(let j=-n;j<=n;j++){
   const z=j*.196
   const half=shape===1?2.06:Math.min(Math.sqrt(.75)*2.04,Math.sqrt(3)*(2.04-Math.abs(z)))
   box(0,-.043,z,half*2,.1,.19,[oak,0xc58249,0xad6a3b][(j+n)%3])
  }
  // Mooring posts, rubber fenders and bronze cleats leave each face open.
  for(const a of shape===1?[.47,.72,1.03,1.3]:[.34,.57,.91,1.24]){
   for(const sx of [-1,1])for(const sz of [-1,1]){
    const u=sx*Math.cos(a),v=sz*Math.sin(a),r=hullEdge(shape,u,v)
    const x=(r-.1)*u,z=(r-.1)*v
    tube(x,.09,z,.056,.55,wood,1,7)
    tube(x,.36,z,.072,.054,trim,1,7)
    tube((r+.02)*u,-.36,(r+.02)*v,.117,.62,iron,1,8)
    if(a>.64&&a<1.02){
     tube(x,.46,z,.085,.155,lamp,1,8)
     box(x,.55,z,.2,.043,.19,teal)
    }
   }
  }
  return finish()
 }
 // Draft gauges and ballast shoes are baked into the existing hull mesh.
 // Keep shared sides flush and the street at local y=0.
 function appendages(shape,weldMask){
  for(let k=0;k<4;k++){
   if(weldMask&(1<<k))continue
   const edge=hullEdge(shape,k%2?0:1,k%2?1:0,weldMask)
   const r=edge-(shape===2&&k%2&&!weldMask?.16:.04)
   strip(k,r,.27,-.62,.093,.132,.69,0x1d3135)
   for(let j=0;j<6;j++){
    strip(k,r+.05,.27,-.34-j*.11,.014,j%2?.07:.128,.035,j===0?red:trim)
   }
  }
  for(const z of [-.84,.84]){
   box(0,-1.102,z,2.74,.092,.44,0x304857)
   for(const x of [-.91,.91])box(x,-1.118,z,.13,.106,.47,0x8e613b)
  }
 }
 function dock(i,shape=0,weldMask=0){
  if(i!==null)return singleDock(i,shape)
  const key=shape*16+weldMask
  if(!docks.has(key)){
   appendages(shape,weldMask)
   const deck=weldMask?weldedHull(shape,weldMask):singleDock(null,shape)
   Object.assign(deck.userData,{shape,weldMask})
   docks.set(key,deck)
  }
  return docks.get(key).clone()
 }
 function singleDock(i,shape){
  if(i===null&&shape){
   const deck=customHull(shape)
   deck.userData.shape=shape
   return deck
  }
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
 function bridge(flexible=false){
  if(flexible){
   // Shared relative morphs bend a span without changing the rigid tutorial
   // bridge. Segmented rails and planks use the same arch as the walkers.
   for(let j=0;j<20;j++){
    const x=(j+.5)/20-.5
    box(x,0,0,.048,.095,.56,j%2?oak:wood)
    for(const side of [-1,1]){
     box(x,.32,side*.24,.051,.041,.039,trim)
     box(x,-.06,side*.24,.051,.06,.062,iron)
     if(j%3===0)box(x,.16,side*.24,.013,.34,.044,iron)
    }
   }
   const node=finish(),geo=node.geometry,{position,color}=geo.attributes
   const bend=new Float32Array(position.count*3),warning=new Float32Array(bend.length)
   const alert=new T.Color(0xff4430)
   for(let i=0;i<position.count;i++){
    const x=position.getX(i)
    bend[i*3+1]=Math.min(0,4*x*x-1)
    if(position.getY(i)<.27)continue
    warning[i*3]=alert.r-color.getX(i)
    warning[i*3+1]=alert.g-color.getY(i)
    warning[i*3+2]=alert.b-color.getZ(i)
   }
   geo.morphTargetsRelative=true
   geo.morphAttributes.position=[new T.BufferAttribute(bend,3),new T.BufferAttribute(new Float32Array(bend.length),3)]
   geo.morphAttributes.color=[new T.BufferAttribute(new Float32Array(bend.length),3),new T.BufferAttribute(warning,3)]
   node.updateMorphTargets()
   return node
  }
  for(let j=-4;j<=4;j++)box(j/9,0,0,.105,.1,.56,j%2?oak:wood)
  for(const s of [-1,1]){
   for(let j=-2;j<=2;j++)box(j*.23,.16,s*.24,.023,.34,.04,iron)
   box(0,.32,s*.24,1,.04,.038,trim)
   box(0,-.059,s*.24,1,.063,.071,iron)
  }
  return finish()
 }
 const direction=new V(),span=new V(),pitchAxis=new V(0,0,1),inverse=new T.Quaternion(),flat=new T.Quaternion()
 function hinge(out,deck,side,street){
  inverse.copy(deck.quaternion).invert()
  out.copy(direction).multiplyScalar(side).applyQuaternion(inverse)
  out.y=0;out.normalize()
  const radius=street?1.64:hullEdge(deck.userData.shape,out.x,out.z,deck.userData.weldMask)
  out.multiplyScalar(radius-.21);out.y=.035
  out.applyMatrix4(deck.matrixWorld)
 }
 function placeBridge(node,a,b,start,end,tension=0,danger=false){
  direction.subVectors(b.position,a.position);direction.y=0;direction.normalize()
  hinge(start,a,1,!node);hinge(end,b,-1,!node)
  if(!node)return 0
  node.position.lerpVectors(start,end,.5)
  span.subVectors(end,start)
  const length=node.scale.x=span.length()
  // Separate pitch from yaw so a westbound link never flips upside down.
  const horizontal=Math.hypot(span.x,span.z)
  flat.setFromAxisAngle(up,-Math.atan2(span.z,span.x))
  node.quaternion.setFromAxisAngle(pitchAxis,Math.atan2(span.y,horizontal)).premultiply(flat)
  const sag=Math.min(.38,length*.076)*(1-.68*tension)
  node.morphTargetInfluences[0]=sag
  node.morphTargetInfluences[1]=danger||tension>.84?1:0
  return sag*horizontal/Math.max(.001,length)
 }
 const terraces=new Map()
 function terrace(level,variant){
  const key=level*3+variant
  if(!terraces.has(key)){
   for(let i=0;i<Math.min(3,1+level);i++){
    const x=(i-1)*.45,z=1.36-.13*Math.abs(i-1),h=.48+.24*((variant+i)%3)+.12*level
    const roof=[red,teal,iron][(variant+i)%3]
    box(x,h/2+.18,z,.44,h,.53,i===1?oak:trim)
    for(const sign of [-1,1]){
     box(x+sign*.13,h+.26,z,.31,.06,.65,roof,-sign*.45)
     for(let j=0;j<h-.18;j+=.32)box(x+sign*.1,.37+j,z+.272,.12,.17,.03,j?lamp:iron)
    }
    box(x+.13,h+.32,z-.16,.075,.29,.08,wood)
    box(x,h+.16,z+.3,.47,.045,.12,roof)
    box(x,.17,z+.24,.45,.08,.23,wood)
   }
   terraces.set(key,finish())
  }
  return terraces.get(key).clone()
 }
 return {terrace,dock,band,module,skiff,bridge,placeBridge}
}
