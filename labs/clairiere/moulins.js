'use strict'
// The placement point is the wheel. The miller's house, landing and millrace
// all use the same local coordinates, scale and picking id.
function millHouse(){
 const frame=base.clone(),w=3.96,d=2.46,h=2.81
 const plan={w,d,h,age:.31,slope:.92,near:[],eave:.29}
 base.multiply(new T.Matrix4().makeTranslation(.46,0,-2.14))
 block(stone,0,-.52,0,w+.08,1.94,d+.08)
 box(plaster,0,1.61,0,w,2.38,d)
 const courses=low?5:12
 for(let i=0;i<courses;i++){
  const t=(i+.5)/courses
  box(plaster,0,h+t*.46*d,0,w-.02,d*.47/courses+.012,d*(1-t))
 }
 for(const s of [-1,1]){
  const z=s*d/2
  for(const x of [-w/2,-.92,.78,w/2])box(timber,x,1.6,z,.13,2.48,.14)
  for(const y of [.48,1.83,2.76])box(timber,0,y,z,w+.16,.135,.16)
  for(const x of [-1.46,1.38])box(timber,x,2.29,z,.099,1.25,.114,x<0?-.85:.85)
  for(const x of [-.49,.34]){
   block(timber,x,2.29,z,.62,.75,.19)
   box('lit',x,2.29,z+s*.105,.49,.59,.056)
   box(timber,x,2.29,z+s*.14,.044,.66,.05)
   box(timber,x,2.36,z+s*.14,.54,.046,.05)
   block(trim,x,1.92,z+s*.09,.72,.08,.26)
  }
  for(const y of [.46,1.83])box(timber,s*w/2,y,0,.13,.14,d)
  block(timber,s*w/2,1.16,0,.18,.88,.69)
  box('lit',s*(w/2+.1),1.16,0,.045,.67,.5)
  box(trim,s*(w/2+.13),1.16,0,.047,.71,.05)
  box(trim,s*(w/2+.13),1.22,0,.047,.05,.54)
  if(!low)for(let i=0;i<10;i++){
   block(i%3?stone:0xb29b85,(i-4.5)*.394,.25,z,.384,.35,.15)
   block(i%3?0xb29b85:stone,(i-4.5)*.394,-.07,z,.387,.26,.18)
  }
 }
 // Rear loading hatch, braces and a window box below the loft.
 const rear=-d/2
 for(const s of [-1,1]){
  box(timber,s*1.35,1.15,rear,.102,1.59,.12,s*.65)
  box(timber,s*.4,1.16,rear,.65,.81,.19)
  box('lit',s*.4,1.16,rear-.11,.51,.64,.053)
  box(timber,s*.4,1.17,rear-.15,.05,.68,.054)
 }
 block(0xa8593e,0,.74,rear-.18,1.58,.2,.29)
 if(!low)for(let i=0;i<14;i++){
  const u=(i-6.5)*.11
  ball(0x658449,u,.87,rear-.21,.116,.118,.145)
  if(i%2)ball(i%3?0xffab8b:trim,u,.97,rear-.25,.07,.07,.07)
 }
 houseTrim(plan,timber,stone,trim)
 tiles(plan,roofs[0],state.season===3)
 block(stone,-1.34,3.8,-.4,.51,1.39,.5)
 block(trim,-1.34,4.42,-.4,.61,.17,.6)
 block(0x71443a,-1.34,4.54,-.4,.46,.12,.45)
 smoke.push(new T.Vector3(-1.34,4.6,-.4).applyMatrix4(base))
 // Loading door and a planked landing on piles.
 const x=1.38,z=d/2
 box(timber,x,1.04,z,.92,1.5,.18)
 for(let i=-2;i<=2;i++)box(i%2?0x46716a:0x527f75,x+i*.15,1.04,z+.1,.144,1.31,.07)
 for(const y of [.62,1.47])box(0x493630,x-.21,y,z+.155,.35,.065,.044)
 ball(0xeeb15a,x+.23,1.04,z+.17,.058,.06,.062)
 for(const side of [-1,1]){
  box(timber,x+side*.56,-.52,z+.98,.16,2.06,.16)
  box(timber,x+side*.56,.22,z+.62,.14,.18,1.36)
 }
 for(let i=0;i<8;i++)box(i%2?0xab6d48:0xb87e53,x,.34,z+.09+i*.16,1.45,.11,.154)
 for(let i=0;i<3;i++)box(0x916045,x,.25-i*.12,z+1.36+i*.21,1.2,.15,.25)
 if(!low){
  box(timber,x+.55,1.68,z+.18,.07,.07,.45)
  box('lit',x+.55,1.46,z+.37,.18,.27,.18)
  for(const y of [1.29,1.62])box(0x443938,x+.55,y,z+.37,.24,.065,.24)
 }
 base.copy(frame)
}

// Old villages sometimes put a separate house directly through the wheel.
// Use its nearest wall as the bearing instead of adding a second house.
function millWall(o){
 let best=null,dist=Infinity
 for(const q of volumes){
  if(q.kind!=='Maison'||q.onTop)continue
  const [u,v]=relativeTo(q,o.x,o.z)
  const dx=abs(u)-q.w/2,dz=abs(v)-q.d/2
  if(max(dx,dz)>.58*o.w)continue
  const side=dx>dz,sign=(side?u:v)<0?-1:1
  const t=side?clamp(v,-q.d*.28,q.d*.28):clamp(u,-q.w*.28,q.w*.28)
  const x=side?sign*(q.w/2+.91*o.w):t,z=side?t:sign*(q.d/2+.91*o.w)
  const gap=hypot(u-x,v-z)
  if(gap<dist){
   dist=gap
   best={x:q.x+q.c*x+q.s*z,z:q.z+q.c*z-q.s*x,a:q.a+(side?sign*PI/2:sign<0?PI:0)}
  }
 }
 return best
}
function onMillStream(x,z){
 return state.items.some(o=>{
  if(o.kind!=='Ruisseau')return false
  let touches=false
  eachEdge(o,(u,v,c,s,len)=>{
   const d=clamp((x-u)*c+(z-v)*s,0,len)
   if(hypot(x-u-d*c,z-v-d*s)<o.w/2)touches=true
  })
  return touches
 })
}
function waterMill(o,id){
 const wall=millWall(o),{x,z,a=0}=wall||o,w=o.w
 const floor=max(.01,height(x,z)),wet=height(x,z)<.06||onMillStream(x,z)
 origin(x,floor,z,a);owner=id
 base.scale(new T.Vector3(w,w,w))
 if(!wall)millHouse()
 const y=wet ? .99 : 1.16,iron=0x443c38
 // Bearing block, through shaft, two braced supports outside the paddles.
 block(stone,0,y,-.87,.76,.77,.34)
 box(timber,0,y,-.65,.53,.53,.16)
 part('post',timber,0,y,-.05,.136,2.06,.136,0,0,PI/2)
 for(const s of [-1,1]){
  const x=s*.48
  block(stone,x,-.48,.67,.39,1.55,.45)
  box(timber,x,y/2,.67,.165,y+.19,.18)
  box(0x945834,x*.64,y-.34,.67,.106,.62,.135,-s*.75)
 }
 box(timber,0,y-.15,.67,1.28,.19,.23)
 for(const [z,r,d,c] of [[.67,.226,.255,iron],[.84,.151,.15,0xc18852],[.94,.075,.075,iron],[-.47,.207,.16,iron]])
  part('post',c,0,y,z,r,d,r,0,0,PI/2)
 // A short wooden headrace feeds the lower paddles from the left.
 for(const s of [-1,1]){
  box(timber,-1.97,.45,s*.4,1.62,.24,.095,-.105)
  for(const x of [-2.58,-1.45])box(timber,x,-.49,s*.39,.115,1.9,.13)
 }
 box(0x895336,-1.97,.34,0,1.62,.1,.79,-.105)
 if(wet){
  box(0x67bcc0,-1.97,.415,0,1.62,.055,.7,-.105)
  for(let i=0;i<5;i++){
   const h=.29+.04*sin(i*4)
   box(i%2?0x88cccd:0x73bcbd,-1.09,h*.5,(i-2)*.133,.096,h+.09,.142,.4)
  }
 }else{
  for(const s of [-1,1])block(stone,-.55,.02,s*.52,4.6,.24,.17)
 }
 const frame=base.clone()
 const axle=base.clone().multiply(new T.Matrix4().makeTranslation(0,y,0))
 const offset=groups.box.mesh.count
 base.copy(axle)
 const n=low?12:16
 for(let i=0;i<n;i++){
  const a=tau*i/n,c=cos(a),s=sin(a)
  for(const side of [-1,1]){
   const z=side*.325
   if(i%2===0)box(timber,-.49*s,.49*c,z,.105,.95,.092,a)
   box(i%2?0x85482d:0x935536,-.91*s,.91*c,z,1.82*Math.tan(PI/n)+.02,.16,.12,a)
   if(!low)box(iron,-.963*s,.963*c,z+side*.068,1.93*Math.tan(PI/n)+.01,.047,.028,a)
  }
  box(i%2?0xae6a38:0xbb7b44,-1.008*s,1.008*c,0,.094,.219,.87,a)
 }
 const mill=registerMill(axle,offset,false)
 mill.site=[x,z]
 mill.attached=wall?o:null
 if(wet)markCurrent(x,z,cos(a),-sin(a),w,true)
 if(wet&&!low)millSpray(mill,frame)
}
function registerMill(axle,offset,wind){
 const inv=axle.clone().invert(),parts=[]
 for(let i=offset;i<groups.box.mesh.count;i++){
  const m=new T.Matrix4();groups.box.mesh.getMatrixAt(i,m)
  parts.push(m.premultiply(inv))
 }
 const mill={axle,parts,offset,wind}
 millParts.push(mill)
 return mill
}

// Feed the outside of the wheel with a small run of foam and droplets.
// The pool shares the soft geometry buffer with the rest of the village.
function millSpray(mill,frame){
 const first=groups.soft?.mesh.count||0
 for(let i=0;i<16;i++)ball(i%3?0xc6efe4:0x84ccd1,0,0,0,.01,.01,.01)
 mill.spray={frame,first}
}
function splashAtWheel({frame,first},t){
 const mesh=groups.soft.mesh
 for(let i=0;i<16;i++){
  const u=(i*.618+t*(i<10?1.31:.87))%1
  const side=sin(i*4.3)
  const x=i<10?.47+u*.58:-1.17+.48*u
  const y=i<10?.045+u*(1-u)*(.48+.48*abs(side)):.026
  const r=(i<10?.054:.107)*sin(PI*u)
  local.makeScale(1.42*r,.74*r,r)
  local.setPosition(x,y,.41*side)
  mesh.setMatrixAt(first+i,local.premultiply(frame))
 }
 mesh.instanceMatrix.needsUpdate=true
}
function windGallery(){
 // Keep the outside rail behind the rotating plane of the sails.
 const count=low?12:20
 for(let i=0;i<count;i++){
  const a=i*tau/count,c=cos(a),s=sin(a)
  const at=(r,y,w,h,d,tint,angle=0)=>box(tint,s*r,y,c*r,w,h,d,0,a,angle)
  at(1.15,1.76,2.7*Math.tan(PI/count),.12,.43,i%2?0xa66b47:0xb1794a)
  at(1.32,2.16,2.69*Math.tan(PI/count),.067,.07,timber)
  at(1.32,1.97,.055,.46,.057,timber)
  if(i%2===0)at(1.14,1.52,.089,.092,.52,timber,-.82)
 }
 for(const s of [-1,1]){
  block(trim,s*.93,.86,0,.23,.7,.42)
  box('lit',s*1.065,.87,0,.06,.5,.28)
  box(timber,s*1.105,.87,0,.05,.043,.31)
 }
 for(let i=-2;i<=2;i++)box(i%2?0x4a746c:0x568078,i*.108,.58,1.063,.1,1.08,.054)
 for(const y of [.27,.85])box(0x413432,-.14,y,1.1,.22,.059,.044)
 ball(0xebbd68,.16,.58,1.11,.048,.048,.048)
 block(stone,0,.04,1.17,.82,.16,.41)
}
function windMill(){
 part('post',stone,0,1.64,0,1,3.54,1)
 for(let j=0;j<10;j++){
  const r=1.29*(1-j*.1)
  part('slate'+j,j%2?roofs[0]:0x963c2b,0,3.38+j*.17,0,r,.183,r)
 }
 for(const y of [.22,1.82,3.21])part('post',y===.22?trim:timber,0,y,0,1.055,.128,1.055)
 for(let i=0;i<8;i++){
  const a=PI*i/4,c=cos(a),s=sin(a)
  box(timber,s,2.54,c,.074,1.42,.09,0,a)
  if(i%2===0)continue
  block(trim,s,2.49,c,.51,.75,.152,0,a)
  box('lit',s*1.092,2.49,c*1.092,.34,.57,.047,0,a)
  box(timber,s*1.12,2.49,c*1.12,.39,.042,.044,0,a)
 }
 box(timber,0,.64,.99,.61,1.3,.12)
 dressedArch(0,1.02,1.01,.36,.19,trim)
 windGallery()
 const axle=base.clone().multiply(new T.Matrix4().makeTranslation(0,2.77,1.49))
 part('post',timber,0,2.77,1.21,.13,.76,.13,0,0,PI/2)
 const offset=groups.box.mesh.count
 base.copy(axle)
 for(let i=0;i<4;i++){
  const a=PI*i/2
  const beam=(r,b,h,d,c,u=0,z=0)=>box(c,u*cos(a)-r*sin(a),u*sin(a)+r*cos(a),z,b,h,d,a)
  beam(1.09,.106,2.18,.125,timber)
  beam(1.44,.41,1.27,.047,0xffe6bb,.23)
  beam(1.44,.045,1.33,.06,0x985e39,.44)
  if(!low)for(let j=0;j<6;j++)beam(.81+j*.25,.51,.029,.044,0x916441,.21,.036)
 }
 registerMill(axle,offset,true)
 part('post',timber,0,0,.087,.207,.19,.207,0,0,PI/2)
 part('post',0x584139,0,0,.21,.118,.086,.118,0,0,PI/2)
}
