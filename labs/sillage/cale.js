// Z-up inspection set. Batch repeated ribs, maintenance bays and runway lights.
export function dryDock(T){
 const group=new T.Group(),parts=[],lights=[]
 const steel=0x0b121d,rim=0x243040,amber=0xff9948,ice=0x9edaff
 const box=(x,y,z,w,d,h,col=steel,lit=false)=>(lit?lights:parts).push([x,y,z,w,d,h,col])
 box(0,0,14,54,78,.4)
 for(const side of [-1,1]){
  box(25*side,0,6,1,78,17)
  box(0,side*38,6,51,1,17)
  for(let i=-6;i<=6;i++){
   const y=i*5
   box(side*22,y,6,2,.75,17,rim)
   box(side*21,y,4.7,3,.6,12)
   box(side*13,y,12.7,25,1,1,rim)
   box(side*13,y,12.1,25,.6,.35)
   box(side*8,y,11.86,5,.22,.07,ice,true)
   for(let j=0;j<4;j++){
    box(side*21,y+2.5,j*2.7-1,4,5,.5,rim)
    box(side*19,y+1,j*2.7-.64,.07,1,.08,j%2?amber:ice,true)
    box(side*(2+j*4),y,13.4,.28,5,.5)
    box(side*18,y+1.25*j,2.1,.24,.28,.05,amber,true)
   }
  }
  for(const end of [-1,1]){
   for(let j=0;j<7;j++){
    box(side*(12+j*.6),end*(33+j*.5),5,.45,1.3,15,rim)
    box(side*6,end*(33+j*.5),10+j*.45,12,.8,.42,steel)
   }
   for(let i=0;i<24;i++)box(side*i,end*32.8,9.7,.65,.1,.07,ice,true)
  }
  for(let i=-18;i<19;i++){
   box(4*side,i*1.8,-1.96,.14,1.35,.02,0xc48334)
   box(5*side,i*1.8,-1.95,.09,.35,.035,ice,true)
   box(7*side,i*1.8,-1.95,.04,1.8,.01)
   box(11*side,i*1.8,-1.95,6,.035,.01)
  }
 }
 // Technician with lamp and equipment trolley at the foot of the ship.
 for(const x of [2.83,2.91])box(x,-4,-1.90,.045,.06,.2)
 box(2.87,-4,-1.76,.14,.08,.17,0xf98428)
 box(2.87,-4,-1.63,.092,.1,.09,0xe3e9e9)
 box(2.94,-4.05,-1.76,.04,.05,.04,amber,true)
 box(3.55,-4,-1.81,.51,.63,.36,rim)
 box(3.55,-4,-1.61,.51,.63,.06,0xd78e33)
 for(const set of [parts,lights]){
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),set===lights?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.65,metalness:.25}),set.length)
  set.forEach(([x,y,z,w,d,h,color],i)=>{
   mesh.setMatrixAt(i,new T.Matrix4().makeScale(w,d,h).setPosition(x,y,z))
   mesh.setColorAt(i,new T.Color(color))
  })
  group.add(mesh)
 }
 const floor=new T.Mesh(new T.PlaneGeometry(52,78),new T.MeshPhongMaterial({color:0x172333,shininess:80,specular:0x638eb5,transparent:true,opacity:.94,depthWrite:false}))
 floor.position.z=-2;group.add(floor)
 const mirror=new T.Group();mirror.scale.z=-1;mirror.position.z=-4;group.add(mirror)
 // Soft blue light spilling along the brushed deck under the exhaust ports.
 const glow=document.createElement('canvas');glow.width=glow.height=128
 const ctx=glow.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 g.addColorStop(0,'#defaff');g.addColorStop(.15,'#588aff8f');g.addColorStop(1,'#2558ff00')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 const tex=new T.CanvasTexture(glow),spill=new T.Group()
 for(const x of [-1,0,1]){
  const strip=new T.Mesh(new T.PlaneGeometry(1.9,10),new T.MeshBasicMaterial({map:tex,transparent:true,opacity:.45,blending:T.AdditiveBlending,depthWrite:false}))
  strip.position.set(x,-5,-1.98);strip.renderOrder=2;spill.add(strip)
  const halo=new T.Sprite(new T.SpriteMaterial({map:tex,transparent:true,opacity:.56,blending:T.AdditiveBlending,depthWrite:false}))
  halo.position.set(x,-4,0);halo.scale.set(2.4,1.9,1);spill.add(halo)
 }
 group.add(spill)
 const lamp=new T.PointLight(0x429aff,9,10,2)
 lamp.position.set(0,-4,-.5);group.add(lamp)
 const fog=new T.FogExp2(0x26374d,.022)
 return {group,fog,reflect(ship){
  if(mirror.userData.source!==ship){
   mirror.clear();mirror.userData.source=ship
   for(const m of ship.children)mirror.add(new T.Mesh(m.geometry,m.material))
  }
  ship.children.forEach((m,i)=>{
   const copy=mirror.children[i];copy.visible=m.visible;copy.position.copy(m.position)
  })
  spill.visible=lamp.visible=!ship.userData.broken.engine
 }}
}
