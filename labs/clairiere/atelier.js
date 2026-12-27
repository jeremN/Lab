'use strict'
const styles={
 Vallon:[0xffe6b5,0x774537,0xcbb99e,0xf9dfac],
 Littoral:[0xfff5dc,0x416864,0xb5b3aa,0xe8edda],
 Alpes:[0xba8455,0x56372e,0xa69985,0xf3cb8b],
 Toscane:[0xf8c28c,0x874838,0xd5a077,0xffdfa8]
}
const plans=['Maison','Maison en L','Maison en U','Cour intérieure','Tour','Tour carrée','Tour octogonale']
const extras=['Banc','Tonneau','Puits','Charrette','Lanterne','Linge','Moulin à vent','Moulin à eau']
const greens=['Marché','Cour fleurie','Haie','Buisson','Potager','Blé','Jardin fleuri','Hautes herbes']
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
  balconySides(b,y,d/2)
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
 if(o.jetty&&typeof craft!=='undefined'){
  const reach=o.overhang||.29,span=w/Math.ceil(w/.33)
  for(const sign of [-1,1])for(let i=0;i<Math.ceil(w/.33);i++){
   const x=(i+.5)*span-w/2,z=sign*(d/2+reach)
   if(overlap(o,x,z,h-.47)||atLanding(o,x,z))continue
   box(plaster,x,h-.43,sign*(d/2+reach/2),span+.01,.74,reach+.04)
   box(timber,x,h-.81,z,span+.01,.107,.116)
   if(i%3===0){
    box(timber,x,h-.46,z,.087,.83,.097)
    box(timber,x,h-.99,sign*(d/2+reach/2),.083,.095,hypot(reach,.35),0,0,-sign*Math.atan2(.35,reach))
   }
  }
 }else if(o.jetty){
  for(const side of [-1,1]){
   box(plaster,0,h-.43,side*(d/2+.13),w+.23,.76,.32)
   for(let k=0;k<=4;k++)box(timber,w*(k/4-.5),h-.54,side*(d/2+.28),.11,.98,.15)
   box(timber,0,h-.82,side*(d/2+.28),w+.26,.12,.17)
  }
 }

}
function stair(o,id){
 const first=o.points[0],last=o.points.at(-1),dx=last[0]-first[0],dz=last[1]-first[1],length=hypot(dx,dz)
 const start=max(.15,height(...first)),groundEnd=max(.15,height(...last))
 const adaptive=typeof craft!=='undefined'&&o.rise==null
 const target=adaptive&&volumes.find(q=>footprintAt(q,...last,.35))
 const end=target?target.floor+.17:groundEnd+(adaptive&&abs(groundEnd-start)>.38?0:o.rise??1.2)
 const rise=end-start
 const rests=length>4&&abs(rise)>.56?min(3,Math.floor(length/4)):0
 const landing=min(o.w,.98),run=(length-rests*landing)/(rests+1)
 const count=clamp(Math.ceil(max(abs(rise)/(rests+1)/.19,run/.32)),2,120)
 origin(first[0],start,first[1],-Math.atan2(dz,dx));owner=id
 let u=0
 function tread(span,y,dy,i,flat){
  const center=u+span/2,f=center/max(.001,length)
  const bottom=min(y-.16,height(first[0]+dx*f,first[1]+dz*f)-start-.19)
  if(o.wood){
   box(i%2?0xa66940:0xb8784a,center,y-.07,0,span+.012,.14,o.w)
   if(flat||i%3===0||i===count)for(const side of [-1,1])box(timber,center,(bottom+y)/2,side*o.w*.41,.11,y-bottom,.11)
  }else block(i%2?stone:trim,center,(bottom+y)/2,0,span+.015,y-bottom,o.w)
  if(!o.noRail)for(const sign of [-1,1]){
   const z=sign*.46*o.w
   box(timber,center,y+.31,z,.072,.67,.072)
   box(timber,center,y+.71-dy/2,z,hypot(span,dy)+.032,.084,.085,Math.atan2(dy,span))
   if(flat)block(trim,center,y+.77,z,.16,.12,.16)
  }
  u+=span
 }
 for(let j=0;j<=rests;j++){
  const dy=rise/(count*(rests+1))
  for(let i=1;i<=count;i++)tread(run/count,(j*count+i)*dy,dy,i,false)
  if(j<rests)tread(landing,(j+1)*count*dy,0,count+1,true)
 }
}
function garden(o,id){
 const {x,z,w,kind}=o
 const s=state.season===3?0xd4e1cc:state.season===2?0xb97e30:0x619038
 origin(x,height(x,z),z,o.a||0);owner=id
 if(kind==='Marché'||kind==='Cour fleurie'){
  const market=kind==='Marché'
  for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)
   box((i+j)%3?0xcaaa80:0xc39974,i*.29*w,-.076*w,j*.38*w,.28*w,.23*w,.37*w)
  for(const d of [-1,1]){
   if(market){
    box(timber,d*.86*w,.74*w,0,.082*w,1.48*w,.085*w)
    box(timber,d*.68*w,.29*w,.21*w,.11*w,.54*w,.42*w)
   }else{
    box(timber,d*.92*w,.68*w,-.76*w,.1*w,1.36*w,.1*w)
    box(0x935338,d*.79*w,.18*w,.55*w,.31*w,.34*w,.32*w)
    for(let i=0;i<6;i++)ball(i%2?0x729344:0xd98688,(d*.79+.12*cos(i))*w,(.42+.085*sin(i))*w,(.55+.12*sin(i))*w,.16*w,.19*w,.16*w)
   }
  }
  if(market){
   box(0x88572e,0,.54*w,.16*w,1.76*w,.11*w,.63*w)
   const dye=sin(x*21+z)>0?0xab4635:0x317978
   for(let j=-4;j<=4;j++){
    const c=j%2?0xffe6bc:dye
    for(const d of [-1,1])box(c,j*.221*w,1.36*w,d*.32*w,.223*w,.046*w,.72*w,0,0,d*.36)
    box(c,j*.221*w,1.17*w,.65*w,.222*w,.15*w,.04*w)
   }
   for(let j=-1;j<=1;j++){
    box(0xaa703e,j*.53*w,.636*w,.16*w,.49*w,.1*w,.48*w)
    for(let i=0;i<8;i++)ball([0xd84328,0xffb03f,0x829e38][j+1],(j*.53+.14*cos(i))*w,(.727+i%2*.035)*w,(.16+.14*sin(i))*w,.11*w,.125*w,.11*w)
   }
  }else{
   box(timber,0,1.33*w,-.77*w,2.13*w,.11*w,.105*w)
   for(let i=0;i<11;i++){
    box(timber,(i-5)*.186*w,1.38*w,-.65*w,.062*w,.062*w,.7*w)
    ball(i%3?0x688541:0xbb7faa,(i-5)*.177*w,(1.41+.09*sin(i))*w,-.6*w,.36*w,.26*w,.38*w)
   }
   box(timber,0,.28*w,-.51*w,1.62*w,.089*w,.32*w)
   for(const d of [-1,1])box(timber,d*.59*w,.15*w,-.51*w,.089*w,.25*w,.28*w)
  }
  return
 }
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
 function barrel(u,v,bottom=0,r=1){
  part('post',0xad6a3d,u,bottom+.38*r,v,.34*r,.76*r,.34*r)
  for(const y of [.12,.62])part('post',0x514b44,u,bottom+y*r,v,.353*r,.068*r,.353*r)
 }
 function lamp(u,y,v){
  box('lit',u,y,v,.235,.32,.235)
  for(const s of [-1,1])box(timber,u,y+.17*s,v,.31,.06,.31)
  part('cone',0x3e5554,u,y+.28,v,.245,.21,.245)
 }
 if(kind==='Banc'){
  for(const s of [-1,1]){
   box(timber,.61*s,.25,0,.13,.5,.5)
   box(0xbb7748,0,.51,.15*s,1.68,.115,.28)
   box(timber,.61*s,.73,-.24,.088,.7,.1)
  }
  box(0xb1794a,0,.95,-.24,1.65,.27,.11)
 }else if(kind==='Charrette'){
  box(timber,-.09,.42,0,.14,.12,1.24)
  for(const s of [-1,1]){
   const z=s*.49,n=low?8:12
   for(let j=0;j<n;j++){
    const a=j*tau/n,c=cos(a),b=sin(a)
    box(0x563832,-.09-.38*b,.42+.38*c,z,.77*Math.tan(PI/n),.082,.104,a)
    if(j%2===0)box(0xb47943,-.09-.19*b,.42+.19*c,z,.046,.36,.055,a)
   }
   part('post',0x93542e,-.09,.42,z,.1,.21,.1,0,0,PI/2)
   box(0xbe8452,0,.54,s*.18,1.68,.115,.35)
   for(let j=0;j<3;j++)box(j%2?0xa1643a:0xb77848,0,.67+j*.147,s*.35,1.67,.132,.066)
   for(const u of [-.74,.7])box(timber,u,.83,s*.399,.078,.59,.071)
   box(timber,1.26,.56,s*.26,1.48,.083,.086,.084)
  }
  box(0x996039,-.81,.8,0,.067,.43,.7)
  barrel(-.38,0,.6,.77)
  for(const s of [-1,1])ball(0xdcb676,.32,.78,s*.134,.285,.23,.17)
 }else if(kind==='Tonneau')barrel(0,0)
 else if(kind==='Puits'){
  const n=low?10:14
  part('post',0x285561,0,.4,0,.59,.06,.59)
  for(let j=0;j<4;j++)for(let i=0;i<n;i++){
   const a=tau*(i+.5*(j%2))/n,cap=j===3
   block(cap?trim:(i+j)%3?stone:0xb49c80,.666*sin(a),.09+.208*j,.666*cos(a),1.31*Math.tan(PI/n),.206,cap?.289:.225,0,a)
  }
  for(const s of [-1,1]){
   box(timber,.65*s,1.36,0,.14,1.81,.14)
   box(timber,.65*s,1.9,0,.14,.13,1.23)
   const tiles=low?1:7
   for(let i=0;i<tiles;i++)for(let j=0;j<3;j++){
    const v=.15+j*.27
    box(state.season===3?0xfff9f1:(i+j)%3?roofs[0]:0xc26742,2*((i+.5)/tiles-.5),2.29-v*.66,s*v,2/tiles-.009,.115,.39,0,0,s*.58)
   }
  }
  block(0x854333,0,2.32,0,2.06,.16,.18)
  part('post',timber,0,1.5,0,.086,1.79,.086,PI/2)
  part('post',0xd1a66e,0,1.5,0,.125,.4,.125,PI/2)
  box(timber,.91,1.39,0,.075,.34,.07)
  box(0xa56638,1.02,1.24,0,.26,.071,.075)
  box(0xb4946d,0,1.26,.11,.033,.48,.033)
  barrel(0,.11,.75,.45)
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
 }else if(kind==='Moulin à eau')waterMill(o,id)
 else windMill()
}
function turnMills(t){
 for(const mill of millParts){
  const {axle,parts,offset,wind,spray}=mill
  if(spray)splashAtWheel(spray,typeof valley==='undefined'?t:mill.rotation||0)
  local.makeRotationZ(typeof valley==='undefined'?t*(wind?.39:.66):valley.speed(mill,t)).premultiply(axle)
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
  if(!action.changed&&e.pointerType==='touch'&&hypot(dx,dy)<5)return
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
  if(window.precision){
   const value=field==='rotate'?Math.round(o.a*180/PI)+'°':field==='slope'?Math.round(Math.atan(o.slope)*180/PI)+'°':o[field].toFixed(2)+' m'
   $('#hint').textContent=title+' · '+value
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
   b.hidden=kind!=='Forme'||!(o?.points||canOrient(o?.kind))||millParts.some(m=>m.attached===o)
   if(b.hidden)continue
   const c=pivot(o)
   const r=clamp((o.w||2)*innerHeight/(camera.top*4)+36,62,132)
   b.style.left=clamp(c.x-r,24,innerWidth-24)+'px'
   b.style.top=clamp(c.y-22,72,innerHeight-100)+'px'
   continue
  }
  const show=kind==='Forme'&&!o?.points&&o?.roof!=null&&(o.kind==='Maison'||['w','h'].includes(field))
  if(!show){b.hidden=true;continue}
  const u=field==='w'?o.w/2:0,v=field==='d'?o.d/2:0
  const y=field==='slope'?o.h+o.d*(o.slope??1.08)/2+.34:field==='h'?o.h:o.h*.49
  const [a,bentZ]=arcAt(volumes.find(q=>q.id===selected&&!q.wing)||o,u,v)
  const p=new T.Vector3(a,y,bentZ).applyAxisAngle(new T.Vector3(0,1,0),o.a)
  p.add(new T.Vector3(o.x,wallBase(o)+(o.lift||0)+(o.onTop||0)+(o.levels||0)*1.55,o.z)).project(camera)
  b.hidden=false;b.style.left=(1+p.x)*50+'%';b.style.top=(1-p.y)*50+'%'
 }
}
