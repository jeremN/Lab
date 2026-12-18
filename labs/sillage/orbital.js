import {decor,decorGeometry} from './decors.js'
const shadow=0x202c38,rib=0x586776,ceramic=0xbfc6bf,rust=0xb35127,warm=0xffd69a,ice=0x99deff
// The hangar and flight renderers consume the same dimensions in metres.
export const atlasParts={
 habitat(b){
   // Cutaway rotational habitat, longitudinal farms and parallel residential decks.
   for(let j=0;j<20;j++){
    const a=2*Math.PI*j/20
    const arc=(r,z,w,h,d,c,l=false)=>b(r*Math.cos(a),r*Math.sin(a),z,w,h,d,c,a,l)
    for(const z of [-440,-230,0,230,440])arc(180,z,27,60,31,j%4?rib:rust)
    if(j>=4&&j<=7)continue
    arc(180,0,10,56,891,shadow)
    arc(167,0,13,51,825,j%3?0x579055:0x4686a2)
    for(let i=-3;i<=3;i++){
     arc(147,i*110,30,18,59,ceramic)
     arc(131,i*110,4,11,45,warm,true)
    }
   }
 },
 lift(b){
  b(0,0,0,8,1800,8,ceramic)
  for(const s of [-1,1]){
   b(19*s,0,0,5,1800,5,rib)
   b(0,866*s,0,148,69,55,rust)
  }
  for(let j=-9;j<=9;j++)b(0,j*88,7,48,5,5,ice,0,true)
 },
 wheel(b,mobile){
   const n=mobile?48:96
   for(let i=0;i<n;i++){
    const a=2*Math.PI*i/n
    const arc=(r,z,w,h,d,c,l=false)=>b(r*Math.cos(a),r*Math.sin(a),z,w,h,d,c,a,l)
    const step=2*Math.PI/n
    arc(571,0,56,577*step,68,i%6?rib:rust)
    arc(571,39,42,540*step,15,i%3?ceramic:shadow)
    arc(572,48,13,551*step,6,shadow)
    for(let j=0;j<4;j++){
     const t=a+step*(j-1.5)/4
     if((i*3+j)%7)b(572*Math.cos(t),572*Math.sin(t),52,5,step*92,3,(i+j)%3?warm:ice,t,true)
    }
    arc(524,1,13,530*step,84,shadow)
    arc(256,0,26,258*step,68,rib)
    arc(256,36,9,230*step,6,ice,true)
    if(i%(n/8)===0){
     arc(291,0,511,36,40,shadow)
     arc(389,22,247,18,16,ceramic)
     arc(517,0,59,94,105,rust)
     arc(515,55,18,64,5,warm,true)
    }
   }
   for(let j=0;j<8;j++)b(0,0,0,194,81,226,rib,j*Math.PI/8)
   b(0,0,118,131,131,23,rust)
   b(0,0,133,98,98,12,shadow)
 },
 slip(b){
   for(const y of [-65,65]){
    b(0,y,0,636,19,66,shadow)
    for(let i=-5;i<=5;i++){
     b(55*i,y,22,52,22,36,rib)
     b(55*i,y,41,38,3,3,ice,0,true)
     b(55*i+23,y,0,6,37,106,rust)
    }
   }
   for(const x of [-306,306])b(x,0,-27,23,163,32,ceramic)
 },
 crane(b){
   b(0,0,63,12,168,12,rust)
   b(0,0,72,23,39,11,shadow)
   b(0,0,79,14,9,4,warm,0,true)
 },
 freight(b){
   b(0,0,0,380,34,41,shadow)
   for(let j=0;j<10;j++){
    const x=-130+j*29
    b(x,0,0,28,63,64,rib)
    for(let k=-1;k<=1;k++){
     b(x,k*19,0,25,17,72,[rust,ceramic,shadow,rib][(j+4+k)%4])
     b(x-9,k*19,37,2,14,2,rib)
    }
   }
   b(175,0,0,50,52,57,ceramic)
   b(176,27,0,22,30,43,shadow)
   b(176,36,23,16,4,4,warm,0,true)
   for(const s of [-1,1]){
    b(-170,20*s,0,46,33,52,rust)
    b(-186,20*s,0,28,22,37,shadow)
    b(-199,20*s,0,4,16,29,ice,0,true)
   }
 }
}
// Batch structural members separately from luminous ports, even on moving parts.
export function orbitalWorks(T,world,cube,mobile){
 const steel=new T.MeshStandardMaterial({roughness:.48,metalness:.45})
 const lit=new T.MeshBasicMaterial({toneMapped:false})
 function assembly(parent,build){
  const node=new T.Group(),part=new T.Object3D(),sets=[[],[]]
  parent.add(node)
  build((x,y,z,w,h,d,color,angle=0,light=false)=>{
   part.position.set(x,y,z);part.scale.set(w,h,d);part.rotation.z=angle;part.updateMatrix()
   sets[+light].push([part.matrix.clone(),new T.Color(color)])
  })
  sets.forEach((parts,i)=>{
   if(!parts.length)return
   const mesh=new T.InstancedMesh(cube,i?lit:steel,parts.length)
   parts.forEach(([matrix,color],j)=>{mesh.setMatrixAt(j,matrix);mesh.setColorAt(j,color)})
   node.add(mesh)
  })
  return node
 }
 const bay=new T.Group(),yard=new T.Group()
 world.add(bay,yard)
 yard.rotation.set(-.57,-.67,0,'YXZ')
 const drones=[-1,1].map(s=>assembly(bay,b=>{
  b(0,0,0,.115,.08,.105,rust)
  b(.025,0,-s*.05,.072,.062,.025,shadow)
  b(.025,0,-s*.066,.048,.025,.01,ice,0,true)
  for(const k of [-1,1]){
   b(k*.071,0,0,.032,.048,.13,rib)
   b(k*.071,.03,0,.019,.016,.047,warm,0,true)
   b(k*.05,-.05,-s*.055,.014,.017,.106,ceramic)
  }
 }))
 const clamps=[-1,1].map(s=>assembly(bay,b=>{
  for(const x of [-.87,.42]){
   b(x,-.1,0,.22,1.05,.19,shadow)
   b(x,.385,0,.24,.14,.23,rust)
   b(x,.48,0,.145,.075,.165,rib)
   b(x,.387,.119,.13,.033,.01,ice,0,true)
   b(x,.387,-.119,.13,.033,.01,ice,0,true)
  }
  b(-.225,.25,0,1.3,.09,.125,rib)
  b(-.225,.26,s*.067,1.08,.021,.01,warm,0,true)
 }))
 const finish=new T.MeshStandardMaterial({vertexColors:true,metalness:.46,roughness:.47})
 function upgrade(node,key,scale){
  const data=decor(key,100,document.getElementById('graphics')?.value==='eco'?0:1)
  if(data&&!node.userData.detailed){
   const mesh=new T.Mesh(decorGeometry(T,data),finish)
   mesh.scale.setScalar(scale)
   node.userData.detailed=mesh
   node.add(mesh)
  }
  for(const child of node.children)child.visible=(child===node.userData.detailed)===!!data
 }
 let wheel,freight,crane,slip
 function construct(){
  // Everything in the exterior set is measured in metres.
  wheel=assembly(yard,b=>atlasParts.wheel(b,mobile))
  wheel.rotation.y=.46
  slip=assembly(yard,atlasParts.slip)
  slip.rotation.y=-.37
  crane=assembly(slip,atlasParts.crane)
  freight=assembly(slip,atlasParts.freight)
 }
 return (mode,t,lock,length,aspect)=>{
  bay.visible=mode===0;yard.visible=mode===3
  if(bay.visible)for(let i=0;i<2;i++){
   const s=i?1:-1
   drones[i].position.set(s*1.23*Math.sin(t*.36+i),.24+.19*Math.cos(t*.68+i),s*(1.09+.13*Math.cos(t*.49)))
   drones[i].rotation.y=.34*Math.sin(t*.61+i)
   clamps[i].position.set(0,-1.81+1.01*lock,s*.245)
  }
  if(yard.visible){
   if(!wheel)construct()
   upgrade(wheel,'anneau',300)
   upgrade(freight,'convoi',400/3.256)
   yard.scale.setScalar(3.38/length)
   if(aspect<.85){
    wheel.position.set(-130,395,-3580)
    slip.position.set(0,-278,-2360)
   }else{
    wheel.position.set(-472,101,-2470)
    slip.position.set(264,-208,-1360)
   }
   wheel.rotation.z=.013*t
   crane.position.x=170*Math.sin(t*.13)
   freight.position.x=45*Math.sin(t*.055)
  }
 }
}
