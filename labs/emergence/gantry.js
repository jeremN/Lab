// Repeated service equipment, batched once per material and per parent.
function kit(T,parent){
 const solids=[],lamps=[],tanks=[]
 function add(x,y,z,w,h,d,color,rz=0,type=solids){
  const m=new T.Object3D()
  m.position.set(x,y,z);m.rotation.z=rz;m.scale.set(w,h,d);m.updateMatrix()
  type.push([m.matrix,color])
 }
 return {add,lamps,tanks,finish(){
  for(const rows of [solids,lamps,tanks]){
   if(!rows.length)continue
   const shape=rows===tanks?new T.CylinderGeometry(.49,.5,1,16):new T.BoxGeometry()
   const mat=rows===lamps?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.43,metalness:.36})
   const batch=new T.InstancedMesh(shape,mat,rows.length)
   rows.forEach(([matrix,color],i)=>{batch.setMatrixAt(i,matrix);batch.setColorAt(i,new T.Color(color))})
   parent.add(batch)
  }
 }}
}
export function gantry(T,pad,station){
 const steel=0x7890a2,white=0xe6e5d6,carbon=0x243546,gold=0xd98735
 const base=kit(T,pad),space=kit(T,station)
 for(const sign of [-1,1]){
  const x=.009*sign
  for(let i=0;i<5;i++){
   base.add(x,.003+i*.004,0,.005,.00055,.005,carbon)
   base.add(x,.005+i*.004,.002,.0005,.005,.0005,gold,(i%2?1:-1)*.84)
  }
  base.add(x,.022,0,.0013,.0013,.0013,0xff483a,0,base.lamps)
  for(const z of [-.002,.002])base.add(x+sign*.002,.012,z,.0006,.024,.0006,steel)
  for(let i=0;i<3;i++){
   const tx=(.014+i*.0045)*sign
   base.add(tx,.002,0,.004,.009,.004,white,0,base.tanks)
   base.add(tx,.005,0,.0041,.001,.0041,gold,0,base.tanks)
   base.add(tx,.0067,0,.002,.0007,.002,carbon,0,base.tanks)
  }
  base.add(sign*.016,.001,-.003,.015,.0007,.0008,steel)
  base.add(sign*.018,-.001,0,.013,.002,.008,carbon)
  for(let i=0;i<12;i++){
   const a=(i/12+Number(sign>0))*Math.PI
   base.add(.012*Math.cos(a),.002,.012*Math.sin(a),.0008,.0006,.0008,0xffce73,0,base.lamps)
  }
  // Truss, docking collars, thermal fins and navigation lights.
  for(let i=0;i<10;i++){
   const u=sign*(.031+i*.0066)
   space.add(u,.003,0,.001,.007,.001,white,(i%2?1:-1)*1.01)
   space.add(u,.002,0,.00048,.0007,.034,0x5979a1)
  }
  space.add(.061*sign,.005,0,.069,.0008,.001,steel)
  space.add(.096*sign,.004,0,.002,.002,.002,sign>0?0xff5944:0x55ffe0,0,space.lamps)
  for(let i=0;i<6;i++)space.add(.024*sign,.008+i*.0034,-.01,.016,.001,.018,steel)
  for(let i=0;i<4;i++){
   space.add(.024*sign,-.023+i*.014,0,.011,.002,.012,carbon)
   space.add(.024*sign,-.020+i*.014,.005,.008,.001,.001,0xffdb94,0,space.lamps)
  }
  space.add(.024*sign,-.038,0,.008,.016,.008,white,0,space.tanks)
  space.add(.024*sign,-.046,0,.009,.003,.009,gold,0,space.tanks)
 }
 base.finish();space.finish()
}
