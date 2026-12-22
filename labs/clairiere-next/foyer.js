'use strict'
// A furnished ground floor is built only while visiting. Geometry is
// shared with the village, instance buffers live for a single visit.
function roomPlan(o,side,offset){
 const w=clamp(o.w,2.8,7.5),d=clamp(o.d,3,7),h=clamp(o.h,2.28,3.8)
 const x=w/2,z=d/2,door=clamp(side*offset,-x+.6,x-.6)
 const solids=[[-.78,.78,-z,-z+.73],[-x,-x+.55,-.84,.85],[x-.78,x,-.69,.69]]
 return {w,d,h,door,solids}
}
function roomMove(plan,x,z,dx,dz){
 const clear=(u,v)=>Math.abs(u)<plan.w/2-.2&&Math.abs(v)<plan.d/2-.2&&
  !plan.solids.some(([a,b,c,d])=>u>a-.16&&u<b+.16&&v>c-.16&&v<d+.16)
 const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1))
 for(let i=0;i<steps;i++){
  if(clear(x+dx/steps,z))x+=dx/steps
  if(clear(x,z+dz/steps))z+=dz/steps
 }
 return [x,z]
}
function buildRoom(plan,o){
 const room=new T.Scene(),{w,d,h,door}=plan,X=w/2,Z=d/2
 const wood=[o.styleColors?.[1]??0x704128,0x583a29,0x52685c,0x38465d,0x923f38][o.beams||0]
 const linen=[0xab4636,0x315e6b,0x84602b,0x477660][o.roof]||0x93492b
 const plaster=o.styleColors?.[0]??0xf6d8a1,oak=0x9d6138,dark=0x4c3021,gold=0xe6a24b
 const batches=new Map(),parts=[],pose=new T.Object3D()
 function add(shape,tint,x,y,z,a,b,c,rot=0){
  if(!batches.has(shape))batches.set(shape,[])
  pose.position.set(x,y,z);pose.scale.set(a,b,c);pose.rotation.set(0,0,rot);pose.updateMatrix()
  batches.get(shape).push([pose.matrix.clone(),new T.Color(tint)])
 }
 const plank=(...args)=>add('box',...args)
 const pot=(...args)=>add('post',...args)
 const orb=(...args)=>add('soft',...args)
 for(let j=0,n=Math.ceil(d/.22);j<n;j++){
  const z=(j+.5)*d/n-Z
  plank([0xba8552,0xa37145,0xb67c48][j%3],-.01,-.05,z,w+.04,.1,d/n-.005)
  plank(oak,0,h+.04,z,w+.05,.1,d/n-.006)
 }
 for(const s of [-1,1]){
  plank(plaster,0,h/2,s*Z,w,h,.12)
  plank(plaster,s*X,h/2,0,.12,h,d)
  for(const y of [.12,h-.14]){
   plank(wood,0,y,s*(Z-.07),w,.2,.13)
   plank(wood,s*(X-.07),y,0,.14,.2,d)
  }
  for(const t of [-1,1])plank(wood,s*(X-.1),h/2,t*(Z-.1),.2,h,.21)
 }
 for(let i=0,n=Math.ceil(d/1.26);i<=n;i++){
  const z=d*i/n-Z
  plank(wood,0,h-.09,z,w,.21,.17)
  for(const s of [-1,1])plank(wood,s*(X-.32),h-.33,z,.13,.77,.13,s*.79)
 }
 // Hearth, stone jambs, split logs and copper mantle clock.
 const back=-Z+.16
 plank(0x756052,0,h/2,back,1.14,h,.29)
 plank(0x34211c,0,.53,back+.16,1.06,1.05,.08)
 plank(0x796457,0,.08,back+.24,1.55,.16,.66)
 for(let i=0;i<5;i++)for(const s of [-1,1])
  plank(i%2?0xa38a72:0xbd9c78,.56*s,.245+i*.204,back+.23,.26,.197,.38)
 plank(wood,0,1.21,back+.23,1.56,.155,.48)
 plank(oak,0,1.308,back+.22,1.62,.052,.5)
 for(let k=0;k<4;k++)plank(k%2?dark:0x894122,0,.225+k*.048,back+.4-k*.04,.79,.095,.102,k%2?.14:-.14)
 plank(dark,0,1.59,back+.21,.42,.52,.2)
 orb(gold,0,1.65,back+.31,.195,.195,.055)
 orb(0xffedc1,0,1.65,back+.34,.162,.162,.045)
 plank(dark,-.049,1.678,back+.39,.125,.02,.02,-.5)
 plank(dark,.029,1.714,back+.39,.018,.14,.02,-.43)
 for(const s of [-1,1]){
  pot(gold,.51*s,1.38,back+.26,.068,.12,.068)
  pot(0xffedbe,.51*s,1.53,back+.26,.044,.23,.044)
 }
 // Handwoven rug with bands and fringe.
 const rw=min(1.7,w-.95),rd=min(2.18,d-1.42)
 plank(linen,0,.012,.16,rw,.021,rd)
 for(const s of [-1,1]){
  plank(0xffc880,s*(rw*.5-.07),.025,.16,.038,.009,rd-.08)
  plank(0xffc880,0,.025,.16+s*(rd*.5-.08),rw-.1,.009,.045)
  for(let j=0;j<21;j++)plank(0xf6d89c,(j-10)*rw/22,.014,.16+s*(rd*.5+.035),.024,.012,.087)
 }
 for(let j=-4;j<=4;j++)plank(j%2?gold:0xffe6af,0,.026,.16+j*.07,.12+.12*(4-abs(j)),.008,.055)
 // Bookcase on the left. The opposite wall carries the writing desk.
 for(const s of [-1,1])plank(wood,-X+.27,.94,s*.76,.43,1.87,.08)
 for(let j=0;j<5;j++){
  const y=.18+.41*j
  plank(oak,-X+.28,y,0,.48,.06,1.56)
  if(j===4)continue
  for(let k=0;k<10;k++){
   const tall=.23+.11*abs(sin(k*31+j*4)),z=(k-4.5)*.136
   plank([linen,0x50684b,0x845431,0x3c5965][(j+k)%4],-X+.33,y+.03+tall/2,z,.24,tall,.119)
   plank(gold,-X+.454,y+.096,z,.01,.018,.109)
  }
 }
 const desk=X-.42
 plank(oak,desk,.74,0,.7,.095,1.29)
 for(const s of [-1,1])for(const t of [-1,1])plank(wood,desk+s*.26,.37,t*.55,.077,.74,.08)
 plank(0xffeabc,desk,.798,0,.37,.017,.51)
 pot(0x395562,desk,.875,.39,.079,.18,.079)
 pot(0xad5335,desk,.897,-.44,.122,.22,.122)
 for(let i=0;i<6;i++)orb(i%2?0x668745:0x93aa50,desk+.08*cos(i),1.08,-.44+.08*sin(i),.074,.159,.079,i*.5)
 for(const s of [-1,1]){
  plank(wood,X-.094,1.44,.64*s,.13,1.24,.099)
  plank(wood,X-.094,1.44+.57*s,0,.13,.096,1.32)
  plank(linen,X-.18,1.45,.64*s,.14,1.33,.23)
  plank(gold,X-.188,1.22,.64*s,.15,.046,.24)
 }
 plank(wood,X-.128,1.44,0,.078,1.14,.058)
 plank(wood,X-.128,1.5,0,.078,.05,1.19)
 const pane=new T.Mesh(shapes.box,new T.MeshBasicMaterial())
 pane.position.set(X-.068,1.44,0);pane.scale.set(.01,1.1,1.18);room.add(pane)
 for(let j=-3;j<=3;j++)plank(j%2?oak:wood,door+j*.13,.96,Z-.11,.126,1.88,.113)
 for(const s of [-1,1])plank(dark,door,.99+s*.61,Z-.19,.94,.096,.082)
 orb(gold,door-.31,.89,Z-.25,.07,.07,.07)
 // Woven wall hangings and a short stack of cut timber beside the hearth.
 for(const s of [-1,1]){
  const x=s*(X+.68)/2,span=min(.72,X-.99)
  if(span<.34)continue
  plank(dark,x,1.94,-Z+.12,span+.16,.047,.05)
  plank(linen,x,1.45,-Z+.09,span,.94,.04)
  for(const k of [-1,1]){
   plank(gold,x,1.45+k*.36,-Z+.12,span,.028,.026)
   plank(gold,x+k*(span*.5-.05),1.45,-Z+.12,.021,.84,.025)
  }
  for(let i=-4;i<=4;i++){
   plank(0xffcc75,x,1.45+i*.046,-Z+.124,span*(.57-.12*abs(i)),.047,.013)
   plank(0xe4aa67,x+span*i*.105,.94,-Z+.09,.023,.12,.021)
  }
  if(X<1.78)continue
  for(let i=0;i<3;i++)for(let j=0;j<3-i;j++){
   const u=x+(j-1+i*.5)*.178,y=.103+i*.155
   plank(dark,u,y,-Z+.3,.167,.16,.41)
   orb(0xca9458,u,y,-Z+.512,.085,.081,.013)
   orb(0x925c36,u,y,-Z+.524,.048,.045,.009)
  }
  plan.solids.push([x-.28,x+.28,-Z,-Z+.51])
 }
 for(let i=0;i<12;i++){
  const a=i*PI/6
  plank(dark,.134*sin(a),1.65+.134*cos(a),back+.39,.009,.026,.008,-a)
 }
 const lit=new T.MeshLambertMaterial()
 for(const [shape,items] of batches){
  const mesh=new T.InstancedMesh(shapes[shape],lit,items.length)
  items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  room.add(mesh);parts.push(mesh)
 }
 const fire=new T.PointLight(0xff9638,1,5,1.6),ambient=new T.HemisphereLight(0xffead5,0xb67e62,1)
 fire.position.set(0,.61,back+.78)
 const daylight=new T.PointLight(0xffeed4,1,6,1.2)
 daylight.position.set(X-.48,1.68,0);room.add(fire,ambient,daylight)
 const flameMat=new T.MeshBasicMaterial({color:0xff721d})
 const bright=new T.MeshBasicMaterial({color:0xffe185})
 const glowCanvas=document.createElement('canvas')
 glowCanvas.width=glowCanvas.height=64
 const ctx=glowCanvas.getContext('2d'),g=ctx.createRadialGradient(32,32,0,32,32,32)
 g.addColorStop(0,'#ffb135');g.addColorStop(.4,'#ff6c1860');g.addColorStop(1,'#ff580000')
 ctx.fillStyle=g;ctx.fillRect(0,0,64,64)
 const tex=new T.CanvasTexture(glowCanvas)
 const glow=new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,depthWrite:false})
 for(const s of [-1,0,1]){
  const m=new T.Sprite(glow),r=s?.54:1.55
  m.scale.set(r,r,1);m.position.set(s*.51,s?1.72:.54,back+(s?.28:.61));room.add(m)
  if(s){const wick=new T.Mesh(shapes.soft,bright);wick.scale.set(.026,.062,.025);wick.position.copy(m.position);room.add(wick)}
 }
 const flames=Array.from({length:7},(_,i)=>{
  const m=new T.Mesh(shapes.cone,flameMat)
  const heart=new T.Mesh(shapes.cone,bright)
  heart.scale.set(.68,.65,.68);heart.position.set(0,-.14,.42);m.add(heart)
  m.position.set((i-3)*.094,.46,back+.405+.05*sin(i));room.add(m);return m
 })
 return {draw(){
  const time=still.matches?0:performance.now()*.007
  const sun=max(0,sin((state.time-6)*PI/12))*(state.weather>=2?.58:1)
  daylight.intensity=.25+sun*2.7
  ambient.intensity=1.05+sun*.98
  pane.material.color.set(0x405278).lerp(new T.Color(0xfff6d5),sun)
  fire.intensity=2.1+.25*sin(time*1.4)
  flames.forEach((m,i)=>{const h=.16+.39*(1-abs(i-3)/4)+.09*sin(time+i*3)
   m.scale.set(.081,h,.083);m.position.y=.32+h*.5;m.rotation.z=.21*cos(time+i)})
  renderer.render(room,visitor)
 },dispose(){
  for(const m of parts)m.dispose()
  lit.dispose();flameMat.dispose();bright.dispose();tex.dispose();glow.dispose();pane.material.dispose()
 }}
}
window.hearth=(()=>{
 const priorStep=stepCamera,priorWalk=walk,follow=$('#ramble')
 const button=document.createElement('button')
 button.id='roomDoor';button.hidden=true
 $('#walkBar').insertBefore(button,$('#walkBar').children[1])
 Object.assign(button.style,{pointerEvents:'auto',background:'#ffdfa0',padding:'11px 20px'})
 let room=null,plan,door,returnTo
 function nearby(id){
  let best=null,dist=id==null?1.52:Infinity
  for(const entry of venelles.doors){
   const [x,z,index]=entry
   if(id!=null&&id!==index)continue
   const d=hypot(walkX-x,walkZ-z)
   if(d<dist){best=entry;dist=d}
  }
  return best
 }
 function enter(entry){
  if(room||!entry)return
  const [x,z,id,side,offset]=entry
  const o=volumes.find(v=>v.id===id&&!v.wing&&v.kind==='Maison')
  if(!o)return
  if(!walking){walk(true);walkX=x;walkZ=z;heading=o.a+(side<0?PI:0);tilt=0}
  if(follow?.getAttribute('aria-pressed')==='true')follow.click()
  if(follow)follow.hidden=true
  returnTo={x:walkX,z:walkZ,heading,tilt,lens:$('#lens').value}
  if(innerWidth<innerHeight)$('#lens').value=max(83,+$('#lens').value)
  plan=roomPlan(o,side,offset);room=buildRoom(plan,o)
  walkKeys.clear();lookAt=null;heading=0;tilt=-.12
  walkX=clamp(plan.door,-plan.w/2+.63,plan.w/2-.63);walkZ=plan.d/2-.36
  stepCamera(0);dirty=true
 }
 function leave(){
  if(!room)return
  room.dispose();room=null
  if(follow)follow.hidden=false
  walkKeys.clear();lookAt=null
  $('#lens').value=returnTo.lens;walkX=returnTo.x;walkZ=returnTo.z;heading=returnTo.heading;tilt=returnTo.tilt
  stepCamera(0);dirty=true
 }
 button.onclick=()=>room?leave():enter(door)
 walk=function(enable){if(room)leave();priorWalk(enable)}
 stepCamera=function(dt){
  if(!room){
   const x=walkX,z=walkZ
   priorStep(dt)
   if(walkKeys.size&&(walkX!==x||walkZ!==z)){
    const blocked=(u,v)=>volumes.some(o=>{
     if(o.lift||o.onTop||o.age>.72||!footprintAt(o,u,v,.16))return false
     return !o.arch||abs(relativeTo(o,u,v)[0]-(o.passage||0))>.49
    })
    if(!blocked(x,z)&&blocked(walkX,walkZ)){
     if(!blocked(x,walkZ))walkX=x
     else if(!blocked(walkX,z))walkZ=z
     else{walkX=x;walkZ=z}
     priorStep(0)
    }
   }
   door=nearby()
   button.hidden=!door
   button.textContent='Entrer'
   return
  }
  const held=(...keys)=>Number(keys.some(k=>walkKeys.has(k)))
  const forward=held('ArrowUp','w','z')-held('ArrowDown','s'),side=held('ArrowRight','d')-held('ArrowLeft','a','q')
  const speed=1.56*dt/max(1,hypot(side,forward))
  ;[walkX,walkZ]=roomMove(plan,walkX,walkZ,speed*(side*cos(heading)-forward*sin(heading)),-speed*(forward*cos(heading)+side*sin(heading)))
  visitor.position.set(walkX,min(plan.h-.37,+$('#eye').value),walkZ)
  visitor.rotation.set(tilt,heading,0,'YXZ')
  visitor.aspect=innerWidth/innerHeight;visitor.fov=+$('#lens').value
  visitor.updateProjectionMatrix();visitor.updateMatrixWorld()
  button.hidden=false;button.textContent='Ressortir'
 }
 return {nearby,enter,get current(){return room}}
})()
