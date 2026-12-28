import {plans} from './logistique.mjs?v=220'
const T=window.THREE
// Repeated gantries, rails and service lights share one instanced draw.
export function shipyard(){
 const yard=new T.Group(),parts=[],dummy=new T.Object3D()
 const metal=0x9eabb8,ochre=0xf79e42,basalt=0x384556,solar=0x24639b
 function beam(x,y,z,w,d,h,color,angle=0){
  dummy.position.set(x,y,z);dummy.scale.set(w,d,h);dummy.rotation.set(0,0,angle)
  dummy.updateMatrix();parts.push([dummy.matrix.clone(),new T.Color(color)])
 }
 for(const s of [-1,1]){
  beam(0,s*.33,0,3.8,.14,.16,metal)
  beam(0,s*.33,-.105,3.9,.05,.05,ochre)
  for(let i=0;i<13;i++){
   const x=-1.8+i*.3
   beam(x,s*.34,.16,.07,.17,.28,basalt)
   beam(x,s*.29,.295,.085,.29,.065,i%3?metal:ochre)
   beam(x,s*.148,.295,.05,.026,.036,0xeaffff)
   beam(x,s*.34,-.16,.08,.19,.15,basalt)
   beam(x,s*.36,-.23,.29,.09,.06,metal)
  }
  for(const end of [-1,1]){
   const x=end*1.35
   beam(x,s*.93,0,.055,1.3,.085,ochre)
   for(let j=0;j<7;j++){
    const y=s*(.6+j*.146)
    beam(x,y,0,.65,.133,.046,solar)
    beam(x,y,.031,.015,.129,.022,metal)
   }
  }
  // Four bearing posts tie both rotating collars to the longitudinal truss.
  for(const x of [-.84,.84]){
   beam(x,s*.34,0,.115,.118,.91,basalt)
   for(const z of [-.39,.39])beam(x,s*.34,z,.18,.18,.125,metal)
  }
  for(const x of [-1.04,1.04]){
   beam(x,s*.415,.06,.36,.15,.25,basalt)
   for(let j=0;j<5;j++)beam(x-.14+.07*j,s*.495,.08,.037,.014,.043,0xffd989)
  }
  for(let j=0;j<24;j++){
   const a=j*Math.PI/12
   beam(.91*Math.cos(a),.91*Math.sin(a),s*.39,.057,.12,.17,j%4?basalt:ochre,a+Math.PI/2)
  }
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   beam(.9*Math.cos(a),.9*Math.sin(a),s*.39,.32,.073,.12,i%3?metal:ochre,a+Math.PI/2)
  }
 }
 for(const x of [-.36,0,.36]){
  beam(x,0,-.24,.19,.82,.16,basalt)
  beam(x,0,-.14,.18,.55,.09,metal)
 }
 beam(0,0,-.45,.38,.38,.88,basalt)
 beam(0,0,-.83,.56,.52,.19,metal)
 for(const x of [-1.76,1.76])beam(x,0,-.22,.19,.9,.13,ochre)
 const frames=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.55,metalness:.27}),parts.length)
 parts.forEach(([matrix,color],i)=>{frames.setMatrixAt(i,matrix);frames.setColorAt(i,color)})
 yard.add(frames)
 for(const s of [-1,1]){
  const wheel=new T.Mesh(new T.TorusGeometry(.91,.042,8,64),new T.MeshStandardMaterial({color:0xbfc6d7}))
  wheel.position.z=s*.39;yard.add(wheel)
 }
 const gantry=new T.Mesh(new T.BoxGeometry(.034,.9,.038),new T.MeshBasicMaterial({color:0x8cfff6}))
 yard.add(gantry)
 for(const side of [-1,1]){
  const arm=new T.Mesh(new T.BoxGeometry(.08,.08,.41),new T.MeshStandardMaterial({color:ochre}))
  arm.position.set(0,.35*side,-.2);gantry.add(arm)
 }
 let hull=null
 yard.userData.sync=(build,models,load)=>{
  gantry.visible=!!build
  if(hull&&hull.name!==build?.kind){yard.remove(hull);hull=null}
  if(!build)return
  const p=1-build.remaining/plans[build.kind].duration
  gantry.position.set(-1.5+3*p,0,.38)
  if(!hull){
   if(!models.get(build.kind)){load(build.kind);return}
   hull=models.get(build.kind).clone();hull.name=build.kind;hull.visible=true
   hull.scale.setScalar(.93/hull.userData.length);hull.position.z=.13
   yard.add(hull)
  }
  hull.position.x=0
 }
 return yard
}
export function reef(seed){
 const geo=new T.IcosahedronGeometry(1,4),p=geo.attributes.position
 const col=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const seam=Math.sin(x*11+seed+Math.cos(6*y)+z*3)
  const r=.87+.1*Math.sin(x*5+y*3+seed)*Math.cos(6*z)+.045*seam
  p.setXYZ(i,x*r,y*r*.72,z*r*.84)
  const c=new T.Color(seam>.83?0xd68242:0x797375).multiplyScalar(.86+.17*Math.sin(32*z+seed))
  col.push(c.r,c.g,c.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(col,3));geo.computeVertexNormals()
 return new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.84,flatShading:true}))
}
