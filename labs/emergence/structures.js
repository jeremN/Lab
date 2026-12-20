import {delta} from './freight.js'
// Local mesh for the built network. A fixed instance budget is shared by
// spans, tracks, supports, pipes, pylons and infill between growing cities.
export function structures(T,scene,g,vec,radius,small){
 const limit=small?5600:13500
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),limit)
 mesh.count=0;mesh.frustumCulled=false;mesh.castShadow=true;scene.add(mesh)
 const m=new T.Object3D(),color=new T.Color(),basis=new T.Matrix4()
 const x=new T.Vector3(),y=new T.Vector3(),z=new T.Vector3(),mid=new T.Vector3()
 function box(length,height,width,lift,side,shade){
  if(mesh.count>=limit)return
  m.position.copy(mid).addScaledVector(y,lift).addScaledVector(z,side)
  m.scale.set(length,height,width)
  m.updateMatrix()
  mesh.setMatrixAt(mesh.count,m.matrix)
  mesh.setColorAt(mesh.count++,color.setHex(shade))
 }
 const {floor,ceil,hypot,PI}=Math
 function span(l,center){
  const u=l.a%96,v=floor(l.a/96),dx=delta(l.b%96,u),dy=floor(l.b/96)-v
  const steps=ceil(hypot(dx,dy)*9)
  let prev
  for(let i=0;i<=steps;i++){
   const lon=(u+dx*i/steps)*PI/48,lat=((v+dy*i/steps+.5)/48-.5)*PI
   const n=vec(lon,lat)
   if(n.dot(center)<.87){prev=null;continue}
   const r=radius(lon/(2*PI),lat/PI+.5)
   const p=n.multiplyScalar(Math.max(1.002,r+.00036))
   if(prev&&i>4&&i<steps-3){
    mid.lerpVectors(prev,p,.5)
    x.subVectors(p,prev)
    const length=x.length()*1.04
    x.normalize();z.crossVectors(x,mid).normalize();y.crossVectors(z,x)
    m.quaternion.setFromRotationMatrix(basis.makeBasis(x,y,z))
    const bridge=r<1.002
    box(length,.00073,l.level===1 ? .00145:.00225,0,0,bridge?0xc0ad89:0x606a71)
    if(bridge)box(.0009,.003,.0018,-.0017,0,0xaab3b7)
    if(l.level===3)for(const d of [-1,1])box(length,.00018,.00019,.00045,d*.00055,0xdedacc)
    if(l.pipe)box(length,.00061,.00058,.00045,.00165,0xd67f3a)
    if(l.grid){
     box(length,.00014,.00014,.0037,-.002,0xb9dbdb)
     if(i%3===0)box(.0004,.005,.0004,.0016,-.002,0x596571)
    }
    if(l.metro&&!bridge&&i%3!==0){
     const height=.0016+(i*17%7)*.0004
     box(.003,height+.001,.0026,height*.5-.0005,i%2?-.0045:.0045,0xd4c19b)
    }
   }
   prev=p
  }
 }
 let last
 return {refresh(){last=null},draw(center,visible){
  mesh.visible=visible
  if(!visible||last&&last.distanceToSquared(center)<.012)return
  last=center.clone();mesh.count=0
  const lines=Object.values(g.roads||{}).filter(l=>l.level&&l.kind!=='mer')
  const score=l=>center.dot(vec(l.a%96*PI/48,((floor(l.a/96)+.5)/48-.5)*PI))
  lines.sort((a,b)=>score(b)-score(a))
  for(const l of lines){if(mesh.count>=limit)break;span(l,center)}
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }}
}
