// One mechanical assembly per stage. Geometry is shared between moving parts
// and built once, outside the render loop.
export function mechanism(T,scene){
 const brass=new T.MeshStandardMaterial({color:0xe79846,metalness:.4,roughness:.36})
 const copper=new T.MeshStandardMaterial({color:0x9e492d,metalness:.3})
 const iron=new T.MeshLambertMaterial({color:0x263346})
 const glass=new T.MeshBasicMaterial({color:0xffcd6c})
 const core=new T.MeshBasicMaterial({color:0xfff0ac})
 const unit=new T.BoxGeometry()
 const ring=new T.TorusGeometry(1,.042,6,48)
 const joint=new T.CylinderGeometry(.24,.24,1,12)
 const levels=[null]
 function piece(parent,g,mat,x,y,z,w=1,h=w,d=w){
  const o=new T.Mesh(g,mat)
  o.position.set(x,y,z);o.scale.set(w,h,d)
  parent.add(o);return o
 }
 function group(parent,x=0,y=0,z=0){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g
 }
 for(let i=1;i<=5;i++)levels.push(group(scene))
 // Ribbed cast-iron brazier with a flared copper lip.
 const profile=[[1.66,1.71],[2.12,1.94],[2.25,2.4],[2.59,3.01],[2.68,3.48],[2.25,3.51],[1.84,2.89]]
 const bowl=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),40)
 piece(levels[1],bowl,copper,0,0,0)
 const grate=group(levels[1],0,3.51)
 for(let j=0;j<12;j++){
  const g=group(grate);g.rotation.y=j*Math.PI/6
  piece(g,unit,iron,0,.03,2.4,.22,.85,.58)
  piece(g,unit,brass,0,.47,2.4,.27,.12,.63)
 }
 const pistons=[]
 for(const side of [-1,1]){
  const arm=group(levels[2],side*2.35,3.7,.64)
  pistons.push(arm)
  piece(arm,joint,brass,0,0,0,1,2.2,1)
  piece(arm,joint,iron,0,.86,0,1.45,.42,1.45)
  piece(arm,joint,glass,0,.83,0,1.49,.12,1.49)
  piece(levels[2],joint,copper,side*2.35,2.1,.64,1.6,2.12,1.6)
 }
 const petals=group(levels[3],0,6.65)
 for(let n=0;n<8;n++){
  const g=group(petals);g.rotation.y=n*Math.PI/4
  const blade=group(g,0,.4,2.34)
  blade.rotation.x=.52
  piece(blade,unit,brass,0,0,0,1.04,1.54,.14)
  piece(blade,unit,glass,0,0,.09,.81,1.31,.06)
 }
 const shutter=group(levels[4],0,10.05)
 for(let i=0;i<3;i++){
  const q=group(shutter);q.rotation.y=i*Math.PI*2/3
  piece(q,unit,copper,0,0,1.58,.84,2.17,.14)
  piece(q,unit,brass,0,0,1.68,.14,2.23,.08)
 }
 // Armillary sphere suspended above the clerestory.
 const solar=group(levels[5],0,12.88)
 const globe=piece(solar,new T.IcosahedronGeometry(1,2),core,0,0,0,1.15)
 const rings=[1.54,1.88,2.18].map((r,i)=>{
  const g=group(solar)
  piece(g,ring,i===1?glass:brass,0,0,0,r)
  piece(g,new T.OctahedronGeometry(.21),core,r,0,0)
  return g
 })
 // An enamel clock above the boiler, a larger rose between the western spires.
 const hands=[]
 for(const [stage,y,z,r,az] of [[2,3.55,1.95,.74,0],[5,5.75,2.4,.91,Math.PI/6]]){
  const mount=group(levels[stage]);mount.rotation.y=az
  const face=group(mount,0,y,z)
  piece(face,new T.CylinderGeometry(r,r,.24,32),iron,0,0,0).rotation.x=Math.PI/2
  piece(face,ring,brass,0,0,.14,r)
  for(let n=0;n<12;n++){
   const tick=group(face);tick.rotation.z=n*Math.PI/6
   piece(tick,unit,n%3?brass:glass,0,r*.78,.15,.062,r*.23,.08)
  }
  const pointer=group(face,0,0,.22)
  piece(pointer,unit,glass,0,r*.27,0,.062,r*.82,.06)
  hands.push(pointer)
 }
 let tier=1,charge=0,active=false
 return {
  update(s){
   tier=s.tower;charge=s.sun||0;active=!!s.dawn
   for(let i=1;i<=5;i++)levels[i].visible=i===tier
   core.color.set(active?0xeaffff:charge===2?0xffef99:0xff8a32)
  },
  tick(t){
   hands.forEach((g,i)=>g.rotation.z=i?-t*.44:Math.sin(t*3)*.51-.73)
   if(tier===1)grate.rotation.y=t*.13
   if(tier===2)pistons.forEach((g,i)=>g.position.y=3.7+Math.sin(t*3+i*Math.PI)*.44)
   if(tier===3)petals.rotation.y=-t*.31
   if(tier===4)shutter.rotation.y=t*.57
   if(tier===5){
    globe.scale.setScalar(.62+charge*.22+.05*Math.sin(t*2))
    rings.forEach((g,i)=>{
     g.rotation.set(.38+i*.92,t*(active?.82:.35)*(i===1?-1:1)+i,.31*Math.cos(t+i)+i)
    })
   }
  }
 }
}
