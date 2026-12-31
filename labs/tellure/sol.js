import {clamp,random} from './monde.mjs'
const T=THREE,V=T.Vector3,up=new V(0,1,0)
export function surface(root,geo,uniforms){
 const shape=new T.BufferGeometry(),count=geo.vertices.length
 const pos=new T.BufferAttribute(new Float32Array(count*3),3),colors=new T.BufferAttribute(new Float32Array(count*3),3)
 shape.setAttribute('position',pos);shape.setAttribute('color',colors);shape.setIndex(geo.faces)
 const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.88})
 mat.onBeforeCompile=s=>{
  s.uniforms.hit=uniforms.hit;s.uniforms.power=uniforms.power;s.uniforms.clock=uniforms.time
  s.uniforms.paint=uniforms.art;s.uniforms.fibres=uniforms.field
  s.vertexShader='uniform vec4 hit;uniform float clock,power;varying float front;varying vec3 place;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   place=position;
   float t=clock-hit.w;
   float angle=acos(clamp(dot(normalize(position),hit.xyz),-1.,1.));
   float d=angle-1.42*t;
   front=power*exp(-d*d*170.-t*.92);
   transformed+=normalize(position)*front*.038;`)
  s.fragmentShader='varying float front;varying vec3 place;uniform highp sampler3D fibres;uniform float paint;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 stroke=place*vec3(3.,18.,4.);
   float tex=texture(fibres,place*2.).r*.52+texture(fibres,place*7.).r*.28+texture(fibres,place*21.).r*.20;
   float f=texture(fibres,stroke+texture(fibres,place).r*.06).r;
   diffuseColor.rgb*=mix(.52+tex,.65+floor(f*7.)*.13,paint);
   diffuseColor.rgb=mix(diffuseColor.rgb,floor(diffuseColor.rgb*12.+.5)/12.,paint*.6);diffuseColor.rgb+=front*vec3(1.,.26,.05);`)
 }
 const land=new T.Mesh(shape,mat);root.add(land)
 const tmp=new T.Object3D(),col=new T.Color(),n=new V()
 const tree=new T.InstancedMesh(new T.ConeGeometry(.006,.026,6),new T.MeshStandardMaterial({flatShading:true}),2600)
 const leaves=new T.InstancedMesh(new T.IcosahedronGeometry(.009,0),tree.material,2600)
 const trunks=new T.InstancedMesh(new T.CylinderGeometry(.0012,.0018,.018,5),new T.MeshStandardMaterial({color:0x684633}),2600)
 const rocks=new T.InstancedMesh(new T.DodecahedronGeometry(.008,0),tree.material,1500)
 const all=[tree,leaves,trunks,rocks]
 // Fade nearby props out of the tracking shot, keeping terrain and grass.
 const clearPath={value:new V(5,5,5)}
 for(const m of [tree.material,trunks.material])m.onBeforeCompile=s=>{
  s.uniforms.clearPath=clearPath
  s.vertexShader='uniform vec3 clearPath;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 base=instanceMatrix[3].xyz;
   transformed*=smoothstep(.032,.052,length(base-clearPath));`)
 }
 for(const o of all){root.add(o);o.frustumCulled=false}
 const riverGeo=new T.BufferGeometry(),rpos=new T.BufferAttribute(new Float32Array(count*6),3)
 riverGeo.setAttribute('position',rpos)
 const rivers=new T.LineSegments(riverGeo,new T.LineBasicMaterial({color:0x69d5ec,transparent:true,opacity:.83}))
 rivers.frustumCulled=false;root.add(rivers)
 const clip=new T.Plane()
 let sliced=false
 function cut(enabled){
  sliced=enabled;mat.clippingPlanes=enabled?[clip]:[];mat.needsUpdate=true
  all.forEach(o=>o.visible=!enabled);rivers.visible=!enabled
 }
 function put(m,c,h,s,color){
  if(m.count>=m.instanceMatrix.count)return
  n.set(c.x,c.y,c.z);tmp.position.copy(n).multiplyScalar(h)
  tmp.quaternion.setFromUnitVectors(up,n);tmp.scale.setScalar(s);tmp.updateMatrix()
  if(color)m.setColorAt(m.count,col.setHex(color))
  m.setMatrixAt(m.count++,tmp.matrix)
 }
 function update(g){
  groundAt.set(10,0,0)
  const rand=random(g.seed+37)
  let water=0,forest=0,streams=0
  for(const o of all)o.count=0
  for(const c of g.cells){
   const {x,y,z,id,h,green,temp}=c,d=h-g.sea,r=1+(sliced?Math.max(h,g.sea):h)
   const chance=rand(),size=.54+rand()*.84
   pos.setXYZ(id,r*x,r*y,r*z)
   if(d<0){
    water++
    col.setHex(0x062561).lerp(new T.Color(0x41d6c6),Math.exp(d*38))
   }else if(d<.009)col.setHex(0xf1d697)
   else if(d>.094)col.setHex(0xa48c72)
   else col.setHex(0xdcb269).lerp(new T.Color(0x70a94b),clamp(green*1.95)).lerp(new T.Color(0x10573c),clamp((green-.45)*2))
   if(temp<1&&d>-.03||d>.127)col.lerp(new T.Color(0xe4f6fb),clamp(.65-temp*.05,.62,1))
   if(c.ice>.001)col.lerp(new T.Color(0xc5efff),Math.min(1,c.ice*145))
   if(c.heat>.05)col.lerp(new T.Color(0xff4711),c.heat)
   colors.setXYZ(id,col.r,col.g,col.b)
   c.tree=false
   if(d>.009&&d<.102&&temp>0&&green>.22&&chance<green*1.18){
    const type=temp<18?tree:leaves
    put(trunks,c,r+.005*size,size)
    put(type,c,r+.015*size,size,temp<18?0x185544:chance<.18?0x367930:0x668d25)
    forest++;c.tree=true
   }else if(d>.025&&chance>.87)put(rocks,c,r+.001,size,0x998576)
   if(c.to>=0&&c.flow>.94&&d>0){
    const b=g.cells[c.to]
    rpos.setXYZ(streams++,(r+.001)*x,(r+.001)*y,(r+.001)*z)
    const rb=1.001+Math.max(g.sea,b.h)
    rpos.setXYZ(streams++,rb*b.x,rb*b.y,rb*b.z)
   }
  }
  for(const o of all){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
  riverGeo.setDrawRange(0,streams);rpos.needsUpdate=true
  pos.needsUpdate=colors.needsUpdate=true;shape.computeVertexNormals();shape.computeBoundingSphere()
  return Math.round(100*water/count)+' % d’eau · '+forest+' arbres · '+streams/2+' tronçons de rivière'
 }
 const blades=new T.InstancedMesh(new T.ConeGeometry(.00056,.0055,3),tree.material,4200)
 const petals=new T.InstancedMesh(new T.IcosahedronGeometry(.00118,0),tree.material,600)
 root.add(blades,petals);blades.frustumCulled=petals.frustumCulled=false
 const groundAt=new V(10,0,0),sample=new V(),v0=new V(),v1=new V(),v2=new V()
 function meadow(g,focus,active){
  blades.visible=petals.visible=active&&!sliced
  if(active)clearPath.value.copy(focus).multiplyScalar(bugs[0].group.position.length())
  else clearPath.value.set(5,5,5)
  if(!active||groundAt.distanceTo(focus)<.034)return
  groundAt.copy(focus);blades.count=petals.count=0
  for(let i=0;i<geo.faces.length;i+=3){
   const cell=g.cells[geo.faces[i]]
   if(cell.h<g.sea+.004||cell.temp<1||cell.green<.17||cell.heat>.1||focus.dot(cell)<.984)continue
   const rand=random(7301+i)
   v0.fromBufferAttribute(pos,cell.id);v1.fromBufferAttribute(pos,geo.faces[i+1]);v2.fromBufferAttribute(pos,geo.faces[i+2])
   for(let j=0;j<20;j++){
    const u=Math.sqrt(rand()),v=rand()
    sample.copy(v0).multiplyScalar(1-u).addScaledVector(v1,u*(1-v)).addScaledVector(v2,u*v)
    const length=sample.length(),h=.36+rand()*.83
    sample.normalize()
    put(blades,sample,length+.0017*h,h,j%3===0?0xc1bd58:0x64932d)
    if(rand()<.062)put(petals,sample,length+.004*h,h,j%2?0xffba24:0xfff0d7)
   }
  }
  for(const m of [blades,petals]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
 const bugs=[]
 const ball=new T.SphereGeometry(1,12,8),black=new T.MeshStandardMaterial({color:0x171629})
 for(let i=0;i<5;i++){
  const group=new T.Group();root.add(group);group.scale.setScalar(.006)
  function sphere(m,x,y,z,w,h,d){
   const o=new T.Mesh(ball,m);o.position.set(x,y,z);o.scale.set(w,h,d);group.add(o);return o
  }
  sphere(black,0,.49,.79,.64,.59,.65)
  for(const s of [-1,1]){
   const antenna=sphere(black,s*.38,1.08,1.32,.04,.5,.04)
   antenna.rotation.x=.56;antenna.rotation.z=-s*.36
   sphere(black,s*.55,1.47,1.57,.087,.085,.085)
  }
  const shell=new T.MeshStandardMaterial({color:i%2?0xffab13:0xe52425,roughness:.31})
  const feet=[]
  for(const s of [-1,1]){
   sphere(shell,s*.42,.63,-.17,.54,.73,1.05)
   for(let j=0;j<3;j++){
    sphere(black,s*.48,1.32-.125*Math.abs(j-1),-.74+j*.53,.145,.097,.14)
    feet.push(sphere(black,s*.8,.25,-.68+j*.66,.45,.085,.12))
   }
   sphere(new T.MeshBasicMaterial({color:0xfff8d5}),s*.28,.69,1.34,.12,.14,.12)
  }
  bugs.push({group,feet,i,a:null,b:null,t:0})
 }
 const target=new V(),start=new V(),basis=new T.Matrix4(),side=new V(),forward=new V()
 function wildlife(g,dt){
  for(const bug of bugs){
   let {a,b,t,group,i}=bug
   if(!a||g.cells[a.id]!==a||a.h<g.sea||a.temp<0||a.heat>.35){
    a=g.cells.slice(1900*i).find(c=>c.h>g.sea+.016&&c.h<.08&&!c.tree&&c.green>.26&&c.temp>7)||g.cells.find(c=>c.h>g.sea+.008&&c.temp>0)
    b=null;t=0
   }
   group.visible=!!a&&!sliced
   if(!a)continue
   if(!b||t>=1||b.h<=g.sea){
    const prev=a
    if(b&&b.h>g.sea)a=b
    const list=a.links.map(j=>g.cells[j]).filter(c=>c.h>g.sea+.005&&c!==prev&&!c.tree&&c.heat<.3&&c.temp>1&&Math.abs(c.h-a.h)<.024)
    b=list[Math.floor(Math.random()*list.length)]||a.links.map(j=>g.cells[j]).find(c=>c.h>g.sea+.005&&c.temp>1)||a;t=0
   }
   t+=dt*.62;Object.assign(bug,{a,b,t})
   start.copy(a).multiplyScalar(1+a.h);target.copy(b).multiplyScalar(1+b.h)
   group.position.lerpVectors(start,target,Math.min(1,t)).multiplyScalar(1.001)
   n.copy(group.position).normalize();forward.subVectors(target,start)
   if(forward.lengthSq()>.000001){
    side.crossVectors(n,forward).normalize();forward.crossVectors(side,n)
    group.quaternion.setFromRotationMatrix(basis.makeBasis(side,n,forward))
   }
   bug.feet.forEach((f,j)=>f.rotation.y=Math.sin(t*23+j*3)*.44)
  }
 }
 return {land,update,cut,clip,wildlife,bugs,meadow}
}
