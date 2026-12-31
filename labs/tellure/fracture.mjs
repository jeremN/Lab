import {body,cloud,recenter,step} from './accretion.mjs?v=15'
import {random} from './monde.mjs'
// Partition triangles, keeping half-edges on the boundary of each solid.
export function partition(geo,seed,n=22){
 const cells=Array.from({length:n},(_,i)=>{
  const y=1-2*(i+.5)/n,r=Math.sqrt(1-y*y),a=i*2.399963+seed
  return {x:r*Math.cos(a),y,z:r*Math.sin(a),faces:[],edges:new Map()}
 })
 const stride=geo.vertices.length
 for(let i=0;i<geo.faces.length;i+=3){
  const a=geo.faces[i],b=geo.faces[i+1],c=geo.faces[i+2]
  const u=geo.vertices[a],v=geo.vertices[b],w=geo.vertices[c]
  const x=u.x+v.x+w.x,y=u.y+v.y+w.y,z=u.z+v.z+w.z
  const dx=x+.08*Math.sin(6*y+z),dz=z+.08*Math.sin(7*x+y)
  let best=-Infinity,part
  for(const p of cells){
   const d=p.x*dx+p.y*y+p.z*dz
   if(d>best){part=p;best=d}
  }
  part.faces.push(a,b,c)
  for(const [j,k] of [[a,b],[b,c],[c,a]])if(!part.edges.delete(k*stride+j))part.edges.set(j*stride+k,[j,k])
 }
 return cells
}
export function fracture(T,geo,game,land,genesis=false,energy=1,axis={x:0,y:0,z:1},quality=1){
 const system=new T.Group(),parts=genesis?[]:partition(geo,game.seed),V=T.Vector3
 const rock=new T.MeshStandardMaterial({vertexColors:true,roughness:.86,side:T.DoubleSide})
 const heart=new T.Mesh(new T.IcosahedronGeometry(.426,3),new T.MeshBasicMaterial({color:0xff9d36}))
 if(!genesis)system.add(heart)
 const radiance=new T.PointLight(0xff5d13,2.4,3)
 system.add(radiance)
 const count=[72,112,160][quality],limit=count+28
 const rand=random(game.seed),bodies=genesis?cloud(rand,count):[body(0,0,0,0,0,0,.426**3,1)]
 if(!genesis)bodies[0].original=heart
 const tones=land.geometry.attributes.color
 const color=new T.Color()
 for(const [i,p] of parts.entries()){
  const pos=[],rgb=[],centre=new V(p.x,p.y,p.z).multiplyScalar(.73)
  function vertex(id,k){
   const c=game.cells[id],r=1+Math.max(game.sea,c.h)
   const level=[r,r-.055,.63,.427][k]
   pos.push(c.x*level-centre.x,c.y*level-centre.y,c.z*level-centre.z)
   if(!k)color.fromBufferAttribute(tones,id)
   else color.setHex([0,0x563534,0xc14321,0xffbb39][k])
   rgb.push(color.r,color.g,color.b)
  }
  for(let j=0;j<p.faces.length;j+=3){
   const [a,b,c]=p.faces.slice(j,j+3)
   vertex(a,0);vertex(b,0);vertex(c,0)
   vertex(c,3);vertex(b,3);vertex(a,3)
  }
  for(const [a,b] of p.edges.values())for(let j=0;j<3;j++){
   vertex(b,j);vertex(a,j);vertex(a,j+1)
   vertex(b,j);vertex(a,j+1);vertex(b,j+1)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.computeVertexNormals()
  const m=p.mesh=new T.Mesh(g,rock)
  system.add(m);m.position.copy(centre)
  const impact=p.x*axis.x+p.y*axis.y+p.z*axis.z
  const impulse=energy*(.74+.25*rand()+.23*impact)
  const b=body(centre.x,centre.y,centre.z,p.x*impulse-.38*p.z,p.y*impulse,p.z*impulse+.38*p.x,p.faces.length/geo.faces.length*(1-.426**3),.18)
  b.original=m;bodies.push(b)
 }
 recenter(bodies)
 for(const b of bodies)b.strength=.72+.56*rand()
 for(const b of bodies)b.startMass=b.m
 const rocks=new T.InstancedMesh(new T.IcosahedronGeometry(1,3),new T.MeshStandardMaterial({roughness:.96}),limit)
 // Cool crust with incandescent fissures, in each rotating body's own space.
 rocks.material.onBeforeCompile=s=>{
   s.vertexShader='varying vec3 localRock;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocalRock=position; transformed*=1.+.085*(1.-instanceColor.r)*sin(7.*position.x+2.*position.y)*cos(8.*position.z);')
   s.fragmentShader='varying vec3 localRock;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`
     vec3 q=localRock*8.;
     float field=sin(q.x+sin(q.z*2.))+sin(q.y*1.6)+sin(q.z+q.y)+.22*sin(4.*q.x-3.*q.y+q.z);
     float hot=diffuseColor.r;
     float cracks=1.-smoothstep(.0,.06+hot*.5,abs(field));
     diffuseColor.rgb=mix(vec3(.065,.045,.045),vec3(.39,.23,.145),.5+.18*field);
     totalEmissiveRadiance=vec3(1.,.22,.018)*hot*(.4+3.4*cracks);
   `)
 }
 rocks.setColorAt(0,color.setRGB(0,0,0));rocks.frustumCulled=false;system.add(rocks)
 const dust=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),new T.MeshBasicMaterial(),[320,560,960][quality])
 const pose=new T.Object3D(),cursor=new T.Mesh(new T.RingGeometry(.105,.12,36),new T.MeshBasicMaterial({color:0xffe6a1,side:T.DoubleSide,depthTest:false,transparent:true}))
 cursor.visible=false;system.add(cursor)
 const particles=Array.from({length:dust.count},(_,i)=>{
   dust.setColorAt(i,color.setHex([0xffdb94,0x966d50,0xe68c47,0x695144][i%4]))
   const a=rand()*6.283,r=genesis?1+rand()*2:1.04+rand()*.16
   const v=genesis?.29:.74+rand()*.28,k=genesis?0:.56*energy
   return {x:r*Math.sin(a),y:(rand()-.5)*(genesis?2:.96),z:r*Math.cos(a),
     vx:-v*Math.cos(a)+k*Math.sin(a),vy:(rand()-.5)*.24,vz:v*Math.sin(a)+k*Math.cos(a),r:.006+rand()*.015}
 })
 dust.frustumCulled=false;system.add(dust)
 let time=0,acc=0,hand=null
 function advance(h){
   time+=h
   step(bodies,h,hand,genesis||time>.38,limit)
   // Tracers feel the moving masses, but have no gravitational back reaction.
   for(const p of particles){
     if(!p.r)continue
     if(hand){
       const x=hand.x-p.x,y=hand.y-p.y,z=hand.z-p.z,d2=.21+x*x+y*y+z*z
       const k=(hand.repel?-1.35:1.65)*h/(d2*Math.sqrt(d2))
       p.vx+=k*x;p.vy+=k*y;p.vz+=k*z
     }
     for(const b of bodies){
       const x=b.x-p.x,y=b.y-p.y,z=b.z-p.z,d2=x*x+y*y+z*z
       if(d2<b.r*b.r&&time>.4){p.r=0;break}
       const r2=d2+.025,k=h*b.m/(r2*Math.sqrt(r2))
       p.vx+=x*k;p.vy+=y*k;p.vz+=z*k
     }
     p.x+=h*p.vx;p.y+=h*p.vy;p.z+=h*p.vz
   }
 }
 function tick(dt){
   acc+=dt
   const h=1/[72,90,120][quality]
   while(acc>=h){advance(h);acc-=h}
   for(const p of parts)p.mesh.visible=false
   heart.visible=false
   let count=0,radius=0
   const big=bodies.reduce((a,b)=>a.m>b.m?a:b)
   radiance.position.copy(big);radiance.intensity=big.heat*2
   for(const b of bodies){
     radius=Math.max(radius,Math.hypot(b.x,b.y,b.z))
     if(b.original&&b.startMass===b.m){
       b.original.visible=true;b.original.position.copy(b)
       b.original.rotation.set(.16*time*b.x,.28*time*b.z,.13*time*b.y)
     }else{
       pose.position.copy(b);pose.scale.setScalar(b.r)
       const spin=time*2.5/(b.m*b.r*b.r)
       pose.rotation.set(b.sx*spin,b.sy*spin+.16*time,b.sz*spin)
       pose.updateMatrix();rocks.setMatrixAt(count,pose.matrix)
       rocks.setColorAt(count++,color.setRGB(b.heat,0,0))
     }
   }
   rocks.count=count;rocks.instanceMatrix.needsUpdate=true
   if(count)rocks.instanceColor.needsUpdate=true
   let n=0
   for(const p of particles)if(p.r){
     pose.position.copy(p);pose.scale.setScalar(p.r)
     pose.updateMatrix();dust.setMatrixAt(n++,pose.matrix)
   }
   dust.count=n;dust.instanceMatrix.needsUpdate=true
   return radius
 }
 return {system,tick,bodies,genesis,energy,axis,
   fling(v){
     if(!hand||hand.repel)return
     for(const b of bodies){
       const w=Math.exp(-((b.x-hand.x)**2+(b.y-hand.y)**2+(b.z-hand.z)**2)/.38)
       for(const k of ['x','y','z'])b['v'+k]+=w*v[k]
     }
   },
   attract(p,rotation){
     hand=p;cursor.visible=!!p
     if(p){cursor.material.color.setHex(p.repel?0xff6532:0xffe6a1);cursor.position.copy(p);cursor.quaternion.copy(rotation)}
     else for(const key of ["vx","vy","vz"]){
       const drift=bodies.reduce((sum,b)=>sum+b.m*b[key],0)
       for(const b of bodies)b[key]-=drift
       for(const p of particles)p[key]-=drift
     }
   },
   dispose(){
     system.removeFromParent()
     for(const child of system.children)child.geometry?.dispose()
     if(genesis)heart.geometry.dispose()
     for(const o of [dust,rocks]){o.dispose();o.material.dispose()}
     cursor.material.dispose();rock.dispose();heart.material.dispose()
   }}
}
