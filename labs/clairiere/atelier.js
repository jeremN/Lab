'use strict'
const styles={
 Vallon:[0xffe6b5,0x774537,0xcbb99e,0xf9dfac],
 Littoral:[0xfff5dc,0x416864,0xb5b3aa,0xe8edda],
 Alpes:[0xba8455,0x56372e,0xa69985,0xf3cb8b],
 Toscane:[0xf8c28c,0x874838,0xd5a077,0xffdfa8]
}
const plans=['Maison','Maison en L','Maison en U','Cour intérieure','Tour','Tour carrée','Tour octogonale']
const extras=['Banc','Tonneau','Puits','Charrette','Lanterne','Linge','Moulin à vent','Moulin à eau']
const greens=['Haie','Buisson','Potager','Blé','Jardin fleuri','Hautes herbes']
const millParts=[]
let roadsNow=[],selectedStyle='Vallon',age=.24
for(const n of [4,8]){
 shapes['shaft'+n]=new T.CylinderGeometry(1,1,1,n).rotateY(PI/n)
 const outline=[new T.Vector2(0,0)]
 for(let j=0;j<9;j++){
  outline.push(new T.Vector2(1-j/9,j/9),new T.Vector2(.91*(8-j)/9,(j+1)/9))
  const taper=(8-j)/(9-j)
  shapes['spire'+n+'row'+j]=new T.CylinderGeometry(.91*taper,1,1,n).rotateY(PI/n)
 }
 // Keep the stepped silhouette in one draw call on smaller devices.
 const spire=new T.LatheGeometry(outline,n).rotateY(PI/n).toNonIndexed()
 spire.computeVertexNormals()
 shapes['spire'+n]=spire
}
function entrance(o,sign){
 const c=cos(o.a),s=sin(o.a)
 for(const road of roadsNow){
  let last
  for(const [x,z] of road.points){
   const u=(x-o.x)*c-(z-o.z)*s,v=((x-o.x)*s+(z-o.z)*c)*sign-o.d/2
   if(abs(u)<o.w/2&&abs(v)<road.w*.55)return u
   if(last&&last.v*v<0){
    const t=u+(last.u-u)*v/(v-last.v)
    if(abs(t)<o.w/2)return t
   }
   last={u,v}
  }
 }
}
function manor(o,id){
 const {w,d,x,z,a,h}=o
 const floor=wallBase(o)+(o.lift||0)
 const style=styles[o.style]||styles.Vallon
 const core={...o,floor,style:o.style||'Vallon'}
 if(o.kind==='Maison'){
  const wings=o.plan||0
  if(wings){
   const thickness=min(d*.77,w*.295,2.9),length=max(3.3,d*1.25)
   const wing=(u,v,span,depth,turn)=>{
    collect({...core,x:x+u*cos(a)+v*sin(a),z:z+v*cos(a)-u*sin(a),a:a+turn,
     w:span,d:depth,h:h-.08,wing:true,pair:false,plan:0,noChimney:true,balcony:false,openings:{},placements:{}},id,style)
   }
   for(const side of wings===1?[-1]:[-1,1]){
    wing(side*(w-thickness)/2,(d/2+length)/2+.11,length+d/2-.22,thickness,PI/2)
   }
   if(wings===3)wing(0,length+d/2,w,thickness,0)
  }
 }
 collect(core,id,style)
}
function details(o){
 const {w,d,h}=o,wear=o.age??.12
 if(o.lift){
  const half=o.lift/2
  for(const s of [-1,1]){
   const n=Math.ceil(w/1.6)
   for(let j=0;j<=n;j++){
    const u=w*(j/n-.5)
    box(timber,u,-half,s*(d/2-.11),.19,o.lift+1.5,.19)
    block(stone,u,-o.lift,s*(d/2-.11),.38,.58,.38)
   }
   box(timber,0,-.08,s*d/2,w+.28,.23,.22)
  }
 }
 if(o.wood){
  for(let i=0;i<Math.ceil(w/.22);i++){
   const step=w/Math.ceil(w/.22)
   for(const s of [-1,1])box(i%2?0xa66940:0xb8784a,(i+.5)*step-w/2,h/2,s*(d/2+.009),step-.009,h,.045)
  }
 }
 if((o.balcony||o.pair)&&!facadeBlocked(o,0,(o.back?-1:1)*(d/2+.45),h*.53,w*.32)){
  const original=base.clone();if(o.back)base.multiply(new T.Matrix4().makeRotationY(PI))
  const y=h*.53,b=w*.66
  box(timber,0,y,d/2+.48,b,.16,1.05)
  for(const s of [-1,1])box(timber,s*b*.41,y-.35,d/2+.35,.105,1,.105,0,0,.8)
  if(!o.blind&&h-y>1.17){
   box(timber,0,y+.61,d/2+.1,.93,1.31,.19)
   for(const s of [-1,1]){
    box('lit',s*.195,y+.69,d/2+.21,.32,.94,.045)
    box(trim,s*.195,y+.72,d/2+.24,.34,.038,.045)
   }
   block(trim,0,y+1.26,d/2+.11,1.05,.094,.36)
  }
  if(!o.noIvy&&!low)for(const s of [-1,1]){
   block(0xa45c40,s*b*.31,y+.51,d/2+1.04,b*.23,.17,.23)
   for(let j=0;j<12;j++){
    const x=s*b*(.21+j*.018)
    ball(0x648543,x,y+.61+.03*sin(j),d/2+1.06,.091,.11,.11)
    ball(j%3?0xff8c84:0xffe6c6,x,y+.706+.06*sin(j*4),d/2+1.08,.06,.062,.061)
   }
  }
  for(let i=0;i<=10;i++)box(timber,b*(i/10-.5),y+.32,d/2+.96,.068,.62,.068)
  block(trim,0,y+.61,d/2+.96,b+.15,.085,.12);base.copy(original)
 }
 if(o.jetty){
  for(const side of [-1,1]){
   box(plaster,0,h-.43,side*(d/2+.13),w+.23,.76,.32)
   for(let k=0;k<=4;k++)box(timber,w*(k/4-.5),h-.54,side*(d/2+.28),.11,.98,.15)
   box(timber,0,h-.82,side*(d/2+.28),w+.26,.12,.17)
  }
 }
 if(!o.noIvy)for(let i=0;i<wear*76;i++){
  const t=rand(),u=w/2-.17-sin(t*4)*.17-rand()*.35
  ball(i%3?0x629043:0x829e41,u,h*t*.86,d/2+.14,.115,.14,.095)
 }
}
function stair(o,id){
 const first=o.points[0],last=o.points.at(-1),dx=last[0]-first[0],dz=last[1]-first[1],length=hypot(dx,dz)
 const start=max(.15,height(...first)),end=max(.15,height(...last))+(o.rise??1.2)
 const n=clamp(Math.ceil(max(abs(end-start)/.19,length/.32)),2,120)
 origin(first[0],start,first[1],-Math.atan2(dz,dx));owner=id
 for(let i=0;i<n;i++){
  const y=(end-start)*(i+1)/n,u=length*(i+.5)/n
  const bottom=min(y-.15,height(first[0]+dx*i/n,first[1]+dz*i/n)-start-.19)
  if(o.wood){
   box(i%2?0xa66940:0xb8784a,u,y-.07,0,length/n+.012,.14,o.w)
   if(i%3===0)for(const side of [-1,1])box(timber,u,(bottom+y)/2,side*o.w*.41,.11,y-bottom,.11)
  }else box(i%2?stone:trim,u,(bottom+y)/2,0,length/n+.015,y-bottom,o.w)
  if(!o.noRail)for(const s of [-1,1]){
   box(timber,u,y+.31,s*.46*o.w,.066,.64,.066)
   box(timber,u,y+.62,s*.46*o.w,hypot(length,end-start)/n+.016,.076,.085,Math.atan2(end-start,length))
  }
 }
}
function garden(o,id){
 const {x,z,w,kind}=o
 const s=state.season===3?0xd4e1cc:state.season===2?0xb97e30:0x619038
 origin(x,height(x,z),z,o.a||0);owner=id
 if(kind==='Haie'||kind==='Buisson'){
  for(let i=0;i<13;i++){
   const u=kind==='Haie'?(i/12-.5)*w*1.7:(rand()-.5)*w
   ball(i%3?s:0x91aa52,u,w*(.29+rand()*.19),w*(rand()-.5)*.49,.37*w,w*.52,w*.36)
  }
  return
 }
 if(kind==='Hautes herbes'){
  for(let i=0;i<42;i++)part('tuft',s,(rand()-.5)*w,0,(rand()-.5)*w,.27,w*.61,.32,0,i)
  ball(s,0,.06,0,.31*w,.12,.31*w)
  return
 }
 const wheat=kind==='Blé',flower=kind==='Jardin fleuri'
 box(0x825c40,0,-.27,0,w*1.99,.73,w*1.84)
 for(const k of [-1,1])box(timber,k*w,.135,0,.08,.23,w*1.99)
 for(let row=0;row<5;row++)for(let j=0;j<7;j++){
  const u=w*(row-2)*.37,v=w*(j-3)*.255
  if(wheat)part('tuft',0xe8b853,u,.1,v,w*.38,w*(.61+rand()*.25),.34,0,j)
  else{
   ball(s,u,.18,v,.175*w,.18*w,.14*w)
   ball(flower?[0xffab97,0xffcc53,0xab87da][row%3]:row%2?0xe77835:0x93bd5d,u,.15+w*.19,v,.11*w,.12*w,.12*w)
  }
 }
}
function prop(o,id){
 const {kind,x,z,w}=o
 origin(x,max(.01,height(x,z)),z,o.a||0);owner=id
 base.scale(new T.Vector3(w,w,w))
 function barrel(u,v){
  part('post',0xad6a3d,u,.36,v,.34,.76,.34)
  for(const y of [.12,.62])part('post',0x514b44,u,y,v,.353,.068,.353)
 }
 function lamp(u,y,v){
  box('lit',u,y,v,.235,.32,.235)
  for(const s of [-1,1])box(timber,u,y+.17*s,v,.31,.06,.31)
  part('cone',0x3e5554,u,y+.28,v,.245,.21,.245)
 }
 if(kind==='Banc'||kind==='Charrette'){
  for(const s of [-1,1]){
   box(timber,.61*s,.25,0,.13,.5,.5)
   box(0xbb7748,0,.51,.15*s,1.68,.115,.28)
   if(kind==='Charrette'){
    part('post',timber,0,.39,s*.42,.4,.12,.4,0,0,PI/2)
    box(0xb1794a,0,.8,s*.34,1.67,.43,.09)
    box(timber,1.16,.52,s*.26,1.38,.08,.08)
   }else box(timber,.61*s,.73,-.24,.088,.7,.1)
  }
  if(kind==='Banc')box(0xb1794a,0,.95,-.24,1.65,.27,.11)
  else barrel(-.36,0)
 }else if(kind==='Tonneau')barrel(0,0)
 else if(kind==='Puits'){
  part('post',stone,0,.38,0,.77,.84,.77)
  part('post',0x25424b,0,.8,0,.575,.04,.575)
  for(const s of [-1,1]){
   box(timber,.65*s,1.23,0,.14,1.72,.14)
   box(roofs[0],0,2,.36*s,1.94,.16,.99,0,0,s*.58)
  }
  box(timber,0,1.49,0,1.57,.14,.14)
  box(0xb4946d,0,1.12,0,.039,.65,.039)
 }else if(kind==='Lanterne'){
  box(timber,0,1,0,.1,2.12,.1);box(timber,.22,2,0,.68,.11,.11);lamp(.43,1.61,0)
 }else if(kind==='Linge'){
  for(const s of [-1,1])box(timber,1.7*s,1,0,.078,2,.078)
  for(let i=0;i<6;i++){
   const u=(i-2.5)*.56,y=1.69+.12*u*u
   box(timber,u,y,0,.6,.026,.026,u*.24)
   box([0xfff1de,0x79aabb,0xe69d91][i%3],u,y-.34,.035,.43,.68,.028,u*.13)
   laundry.push([groups.box.mesh.count-1,local.clone()])
  }
 }else{
  const wind=kind==='Moulin à vent',y=wind?2.77:1.04
  if(wind){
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
  }else for(const s of [-1,1])box(timber,s*.85,.48,0,.16,1.39,.19)
  const axle=base.clone().multiply(new T.Matrix4().makeTranslation(0,y,wind?1.18:0))
  const offset=groups.box?.mesh.count||0
  base.copy(axle)
  for(let i=0;i<(wind?4:14);i++){
   const a=tau*i/(wind?4:14)
   const beam=(r,b,h,d,c)=>box(c,-r*sin(a),r*cos(a),0,b,h,d,a)
   beam(wind?1.09:.52,.09,wind?2.18:1.05,.125,timber)
   if(wind&&!low)for(let j=0;j<6;j++){
    const r=.87+j*.23
    box(0x916441,-r*sin(a),r*cos(a),.04,.47,.03,.044,a)
   }
   beam(wind?1.44:1.03,wind?.41:.145,wind?1.27:.26,wind?.047:.85,wind?0xffe6bb:0xb16f45)
  }
  const inv=axle.clone().invert(),parts=[]
  for(let i=offset;i<groups.box.mesh.count;i++){
   const m=new T.Matrix4();groups.box.mesh.getMatrixAt(i,m)
   parts.push(m.premultiply(inv))
  }
  millParts.push({axle,parts,offset,wind})
  ball(timber,0,0,.11,.21,.21,.21)
 }
}
function turnMills(t){
 for(const {axle,parts,offset,wind} of millParts){
  local.makeRotationZ(t*(wind?.39:-.66)).premultiply(axle)
  parts.forEach((p,i)=>groups.box.mesh.setMatrixAt(i+offset,matrix.matrix.multiplyMatrices(local,p)))
 }
 if(millParts.length)groups.box.mesh.instanceMatrix.needsUpdate=true
}

// Screen-space handles use the projected local axes. The opposite edge stays put.
const grips=[]
for(const [field,title,symbol] of [['w','Largeur','↔'],['d','Profondeur','↗'],['slope','Pente du toit','⌃'],['h','Hauteur','↕'],['rotate','Pivoter','↻']]){
 const b=document.createElement('button')
 b.textContent=symbol;b.title=title;b.setAttribute('aria-label',title);b.hidden=true
 $('#handles').append(b)
 const grip={b,field};grips.push(grip)
 b.onpointerdown=e=>{
  if(pointers.size){canvas.onpointerdown(e);return}
  if(action)return
  pointers.set(e.pointerId,e)
  b.setPointerCapture(e.pointerId)
  const o=state.items[selected]
  action={grip,before:copy(),original:{...o},x:e.clientX,y:e.clientY}
 }
 b.onpointermove=e=>{
  if(action?.camera){canvas.onpointermove(e);return}
  if(action?.grip!==grip||!b.hasPointerCapture(e.pointerId))return
  pointers.set(e.pointerId,e)
  const o=state.items[selected],q=action.original
  const dx=e.clientX-action.x,dy=e.clientY-action.y,unit=2*camera.top/innerHeight
  const delta=-dy*unit/max(.32,cos(pitch))
  if(field==='rotate'){
   if(!action.changed&&hypot(dx,dy)<5)return
   const c=pivot(q)
   const angle=(x,y)=>Math.atan2((y-c.y)/sin(pitch),x-c.x)
   if(hypot(e.clientX-c.x,e.clientY-c.y)<14)return
   rotateItem(o,q,angle(action.x,action.y)-angle(e.clientX,e.clientY))
  }else if(field==='slope')o.slope=clamp((q.slope??1.08)+2*delta/q.d,.42,1.56)
  else if(field==='h')o.h=clamp(q.h+delta,1.5,8)
  else{
   const a=q.a-(field==='d'?PI/2:0),c=cos(a),s=sin(a)
   const vx=cos(a-yaw),vy=-sin(a-yaw)*sin(pitch)
   const amount=(dx*vx+dy*vy)*unit/max(.06,vx*vx+vy*vy)
   o[field]=clamp(q[field]+amount,q.plan&&field==='w'?5.7:1.55,max(10,q[field]))
   if(o.kind==='Maison'){
    o.x=q.x+c*(o[field]-q[field])/2;o.z=q.z-s*(o[field]-q[field])/2
   }
  }
  action.changed=deferred=dirty=true;placeHandles()
 }
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>{
  if(action?.camera){end(e);return}
  if(!pointers.delete(e.pointerId)||action?.grip!==grip)return
  if(e.type!=='pointerup')cancel()
  else{
   if(field==='rotate'&&!action.changed)rotateItem(state.items[selected],action.original,-PI/4)
   if(action.changed){record(action.before);rebuild()}
  }
  action=null;settings()
 }
}
function placeHandles(){
 const o=state.items[selected]
 for(const {field,b} of grips){
  if(field==='rotate'){
   b.hidden=kind!=='Forme'||!(o?.points||canOrient(o?.kind))
   if(b.hidden)continue
   const c=pivot(o)
   const r=clamp((o.w||2)*innerHeight/(camera.top*4)+36,62,132)
   b.style.left=clamp(c.x-r,24,innerWidth-24)+'px'
   b.style.top=clamp(c.y-22,72,innerHeight-100)+'px'
   continue
  }
  const show=kind==='Forme'&&o?.roof!=null&&(o.kind==='Maison'||['w','h'].includes(field))
  if(!show){b.hidden=true;continue}
  const u=field==='w'?o.w/2:0,v=field==='d'?o.d/2:0
  const y=field==='slope'?o.h+o.d*(o.slope??1.08)/2+.34:field==='h'?o.h:o.h*.49
  const p=new T.Vector3(u,y,v).applyAxisAngle(new T.Vector3(0,1,0),o.a)
  p.add(new T.Vector3(o.x,wallBase(o)+(o.lift||0)+(o.onTop||0)+(o.levels||0)*1.55,o.z)).project(camera)
  b.hidden=false;b.style.left=(1+p.x)*50+'%';b.style.top=(1-p.y)*50+'%'
 }
}
