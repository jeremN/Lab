// The same metres-to-world ratio as the active bay. Geometry stays unloaded
// during ordinary docking, including on browsers without DecompressionStream.
export function outerDocks(T,root,request){
 const yard=new T.Group(),selector=document.getElementById('quays')
 const slots=[[1400,-1200,0,-1700],[380,0,0,1700],[8000,1600,0,-6900],[8000,1600,0,6900]]
 root.add(yard)
 yard.visible=false
 let started=false
 async function build(){
  const {hull,alloy}=await import('./rts/hegemonie/model.js')
  const mat=alloy()
  const box=new T.BoxGeometry(),steel=new T.MeshStandardMaterial({color:0x555361,metalness:.58}),gold=new T.MeshBasicMaterial({color:0xffbb60})
  const trusses=[],lamps=[],temp=new T.Object3D()
  function add(list,x,y,z,w,h,d){
   temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix();list.push(temp.matrix.clone())
  }
  add(trusses,2500,-1350,0,425,330,15400)
  for(const s of [-1,1]){
   add(trusses,2265,-1350+s*121,0,66,38,15400)
   add(trusses,2500+s*105,-1158,0,39,62,15400)
  }
  add(trusses,1250,-1350,0,2500,310,350)
  add(trusses,0,-785,0,175,1250,175)
  for(let i=-25;i<=25;i++){
   add(trusses,2500,-1350,i*300,513,425,48)
   add(trusses,2295,-1330,i*300,87,106,261)
   add(lamps,2243,-1326,i*300,20,12,105)
   add(lamps,2235,-1160,i*300,40,58,80)
  }
  await Promise.all(slots.map(async([length,x,y,z],i)=>{
   const g=await hull(i,true),m=new T.Mesh(g,mat)
   const size=g.boundingBox.getSize(new T.Vector3())
   m.rotation.x=-Math.PI/2
   m.scale.setScalar(length/Math.max(size.x,size.y,size.z))
   m.position.set(x,y,z)
   yard.add(m)
   // Only the requested close-up needs its full Blender mesh.
   m.userData.focus=i+2;m.userData.low=g
   const floor=-size.z*m.scale.x*.5-90
   add(trusses,(x+2500)*.5,-1350,z,Math.max(180,2500-x),180,240)
   add(trusses,x,(floor-1350)/2,z,205,Math.abs(1350+floor),205)
   for(let j=-4;j<=4;j++){
    const dx=x+j*length*.089
    add(trusses,dx,floor,z,.078*length,.016*length,.415*length)
    for(const s of [-1,1]){
     add(trusses,dx,floor-.02*length,z+s*.12*length,.087*length,.028*length,.046*length)
     add(lamps,dx,floor-.016*length,z+s*.145*length,.061*length,.006*length,.004*length)
     add(trusses,dx,floor+.015*length,z+s*.211*length,.012*length,.065*length,.023*length)
    }
    for(const s of [-1,1]){
     add(trusses,dx,floor+.022*length,z+s*.195*length,length*.03,length*.057,length*.024)
     add(lamps,dx,floor+.054*length,z+s*.195*length,length*.021,length*.005,length*.015)
    }
   }
  }))
  for(const [list,material] of [[trusses,steel],[lamps,gold]]){
   const mesh=new T.InstancedMesh(box,material,list.length)
   list.forEach((v,i)=>mesh.setMatrixAt(i,v));yard.add(mesh)
  }
  selector.options[1].textContent='Ensemble · 15,4 km'
  request()
 }
 selector.onchange=()=>{
  if(selector.selectedIndex&&!started){
   started=true;selector.options[1].textContent='Chargement…'
   build().catch(()=>{selector.selectedIndex=0;selector.options[1].textContent='Quais indisponibles';selector.disabled=true;request()})
  }
  request()
 }
 function hide(){selector.selectedIndex=0;yard.visible=false}
 function frame(camera,metre,station,t){
  const n=selector.selectedIndex
  if(!n)return false
  yard.visible=true;yard.position.copy(station.position);yard.scale.setScalar(metre)
  const [length,x,y,z]=slots[n-2]||[15900,0,0,0]
  for(const ship of yard.children){
   if(!ship.userData.low)continue
   ship.geometry=(n===ship.userData.focus&&ship.userData.high)||ship.userData.low
   if(ship.userData.focus===n&&!ship.userData.detailed){
    ship.userData.detailed=true
    import('./rts/hegemonie/model.js').then(api=>api.hull(n-2)).then(g=>{ship.userData.high=g;request()}).catch(()=>{ship.userData.focus=0})
   }
  }
  const target=new T.Vector3(x,y,z).multiplyScalar(metre).add(station.position)
  const portrait=Math.max(0,1-camera.aspect)
  const d=metre*length*(2.39+portrait*(n===1?.36:1.04))/Math.min(1,camera.aspect)
  target.y-=portrait*d*.041
  camera.near=d*.003;camera.far=d*6;camera.updateProjectionMatrix()
  camera.position.set(-.84,.49,.32+.1*Math.sin(t*.09)).multiplyScalar(d).add(target)
  camera.lookAt(target)
  return true
 }
 return {hide,frame}
}
