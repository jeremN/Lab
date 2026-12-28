import {stations20} from './veillees.mjs'
import {garden} from './garden.js'
import {equipped} from './sounder.js'
import {site} from './society.js'
import {sector} from './drift.js'

// A small patch of seabed under the current wreck. Geometry and lighting
// remain resident while the player switches between surface and dive.
export function shoal(T,scene,models){
 const group=new T.Group()
 scene.add(group)
 const box=new T.BoxGeometry(1,1,1)
 function part(parent,geometry,c,x,y,z,sx,sy,sz){
  const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color:c,roughness:.74}))
  m.scale.set(sx,sy,sz);m.position.set(x,y,z);parent.add(m);return m
 }
 const bed=new T.PlaneGeometry(80,80,74,74).rotateX(-Math.PI/2)
 const pos=bed.attributes.position,colors=[],c=new T.Color()
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i)
  const d=.12*Math.sin(x*1.6+z)+.21*Math.sin(z*.7+x*.2)
  pos.setY(i,d)
  colors.push(...c.setHex(0x082538).lerp(new T.Color(0x28738a),.48+d).toArray())
 }
 bed.computeVertexNormals();bed.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 const floor=new T.Mesh(bed,new T.MeshStandardMaterial({vertexColors:true}))
 floor.position.y=-3.48;group.add(floor)
 // Refracted light bands share the slow orbital motion of the swell.
 const shimmer=new T.Mesh(new T.PlaneGeometry(34,34).rotateX(-Math.PI/2),new T.ShaderMaterial({
  uniforms:{phase:{value:0}},transparent:true,blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:'varying vec2 p;void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float phase;
  void main(){
   vec2 q=p*2.7;
   q+=.52*sin(q.yx*1.3+phase)+.28*cos(q*2.3-phase*.73);
   float a=sin(q.x+phase)+sin(q.y-phase*.6)+cos(.74*(q.x+q.y));
   float r=pow(max(0.,1.-abs(a)*.95),6.);
   float beam=.5+.5*cos(p.x*1.9+p.y*.85+.7*sin(p.y+phase*.4));
   gl_FragColor=vec4(.48,.97,.94,(.17*r+.065*beam)*(1.-smoothstep(8.,16.,length(p))));
  }`
 }))
 shimmer.position.y=-.48;group.add(shimmer)
 const animateReef=garden(T,group)
 const motes=new T.BufferGeometry(),dust=[]
 for(let i=0;i<630;i++)dust.push(9*Math.cos(i*17.23),-3+((i*.177)%3),9*Math.sin(i*12.7))
 motes.setAttribute('position',new T.Float32BufferAttribute(dust,3))
 const plankton=new T.Points(motes,new T.PointsMaterial({color:0xbaffff,size:1.55,transparent:true,opacity:.44,depthWrite:false}))
 group.add(plankton)
 const wreck=new T.Group()
 group.add(wreck);wreck.rotation.set(.11,-.62,.08);wreck.position.y=-3.2
 const hull=part(wreck,new T.CylinderGeometry(1,.7,.56,10),0x6d3e2f,0,0,0,3.8,1,1.22)
 hull.rotation.y=.03
 for(let i=-5;i<=5;i++)for(const side of [-1,1]){
  const h=.55+.23*Math.cos(i*8+side)
  part(wreck,box,0xb57747,i*.56,h*.5,side*(1-.017*i*i),.12,h,.16).rotation.x=.32*side
 }
 part(wreck,box,0x865834,-1.7,.74,0,1.18,.99,1.17)
 part(wreck,box,0x64837a,-1.7,1.25,0,1.47,.12,1.44)
 part(wreck,box,0x644832,.23,.7,.26,.12,2.4,.12).rotation.z=-.94
 for(let j=0;j<7;j++){
  const plank=part(wreck,box,0xb38254,.22,.306,(j-3)*.255,4.96-Math.abs(j-3)*.33,.034,.23)
  plank.rotation.z=.008*Math.sin(j)
 }
 for(const side of [-1,1]){
  for(let i=0;i<3;i++)part(wreck,box,0x102e36,-2.05+i*.35,.87,side*.6,.24,.31,.05)
  part(wreck,box,0xa65d39,-1.3,.77,side*.94,2.51,.1,.11)
 }
 const weed=new T.InstancedMesh(new T.ConeGeometry(.076,.77,5),new T.MeshStandardMaterial(),190)
 group.add(weed)
 const cargo=part(wreck,box,0xf2a343,1.62,.52,.2,.77,.45,.57)
 const stone=new T.InstancedMesh(new T.DodecahedronGeometry(1),new T.MeshStandardMaterial(),190)
 const d=new T.Object3D()
 group.add(stone)
 const bubbles=new T.InstancedMesh(new T.SphereGeometry(.044,6,5),new T.MeshBasicMaterial({color:0xb1eeef,transparent:true,opacity:.59}),36)
 group.add(bubbles)
 const diver=models.diver.clone(),sub=models.sub.clone()
 group.add(diver,sub)
 // Only the visited sector is assembled. All buildings share their original
 // Blender buffers. A tilted foundation and collapsed gantries show the tide line.
 const ruins=new T.Group()
 group.add(ruins)
 const markers=new T.Mesh(new T.TorusGeometry(.44,.035,6,36),new T.MeshBasicMaterial({color:0x72ffd3}))
 markers.rotation.x=Math.PI/2
 group.add(markers)
 const materials=new Map()
 function landmark(kind){
  ruins.clear()
  const layouts=[
   [['lab',-3,-2,.78,.08],['water',-5,.7,.76,-.28],['boiler',-1,-3.6,.68,.2]],
   [['tower',-3.1,-2,.66,.29],['home',-.6,-3.7,.91,.14],['tower',-5,.1,.76,-.22],['store',-5,3,.8,.42]],
   [['fuel',-3.4,-2,.88,.12],['crane',-.7,-3.8,.93,.58],['foundry',-5,.4,.72,-.16]]
  ]
  for(const [type,x,z,size,tilt] of layouts[kind]){
   const building=models[type].clone()
   building.scale.setScalar(size)
   building.position.set(x,-3.65,z);building.rotation.set(.07,tilt*2,tilt)
   building.traverse(m=>{
    if(!m.isMesh)return
    if(!materials.has(m.material)){
     const mat=m.material.clone()
     mat.color?.setHex(0x709a8e)
     mat.emissiveIntensity=0
     materials.set(m.material,mat)
    }
    m.material=materials.get(m.material)
   })
   ruins.add(building)
  }
 }
 const light=new T.PointLight(0xffe6a8,9,5)
 group.add(light)
 let last=-1
 const buoys=stations20.map((q,i)=>{
  const hub=new T.Group()
  group.add(hub);hub.position.set(q.x,-2.97,q.z)
  const brass=new T.MeshStandardMaterial({color:0xaf733f,roughness:.5})
  const glass=new T.MeshBasicMaterial({color:0xffcf65})
  for(let n=0;n<6;n++){
   const ring=new T.Mesh(new T.CylinderGeometry(.13+n*.025,.17+n*.022,.088,12),n%2?brass:glass)
   ring.position.y=.6-.085*n;hub.add(ring)
  }
  const cap=new T.Mesh(new T.TorusGeometry(.24,.027,6,24),brass);cap.position.y=.56;hub.add(cap)
  return glass
 })
 return (g,t,r,target)=>{
  buoys.forEach((m,i)=>m.color.setHex(g.veilles?.echoes.includes(g.sea.id*2+i)?0x47757a:Math.sin(t*4+i)>.2?0xffef99:0xfb7734))
  animateReef(g,t)
  plankton.rotation.y=t*.019
  const p=g.ocean.ports[g.sea.id]
  if(last!==sector(g).seed){
   last=sector(g).seed
   landmark(site(g))
   let seed=last
   const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
   for(let i=0;i<stone.count;i++){
    const a=6.28*random(),l=3+random()*9,s=.14+.46*random()
    d.position.set(l*Math.cos(a),-3.39,l*Math.sin(a))
    d.rotation.set(random(),a,0);d.scale.set(s,s*(i%4?1:2.7),s)
    d.updateMatrix();stone.setMatrixAt(i,d.matrix)
    d.position.x+=s*.78;d.position.y+=.21
    d.scale.set(1,1+random(),1);d.rotation.set(random()*.4,a,random()*.83)
    d.updateMatrix();weed.setMatrixAt(i,d.matrix)
    weed.setColorAt(i,c.setHex(i%3?0x378571:0xbba547))
    stone.setColorAt(i,c.setHex([0xd8704f,0x22585c,0x3e7668,0x578678][i%4]))
   }
   weed.instanceMatrix.needsUpdate=weed.instanceColor.needsUpdate=true
   stone.instanceMatrix.needsUpdate=stone.instanceColor.needsUpdate=true
  }
  group.position.set(0,0,r+8)
  shimmer.material.uniforms.phase.value=t*.54
  cargo.visible=p.wreck>0
  markers.visible=!g.society.sites.includes(g.sea.id)
  markers.position.set(-2.6,-2.62+.07*Math.sin(2*t),-1)
  const dSub=g.world.dive
  sub.visible=equipped(g)
  if(target)sub.rotation.y=Math.atan2(dSub.z-target.z,target.x-dSub.x)
  sub.position.set(dSub.x,dSub.y+.035*Math.sin(t),dSub.z)
  diver.position.set(dSub.x+(sub.visible?.94:0),dSub.y+.12*Math.sin(t),dSub.z+(sub.visible?.52:0))
  diver.rotation.y=.5*Math.sin(t)
  light.position.copy(diver.position)
  d.scale.setScalar(1)
  for(let i=0;i<36;i++){
   d.position.set(diver.position.x+.22*Math.cos(i*3+t),diver.position.y+((i*.31+t*.57)%1.9),diver.position.z+.2*Math.cos(i))
   d.updateMatrix();bubbles.setMatrixAt(i,d.matrix)
  }
  bubbles.instanceMatrix.needsUpdate=true
 }
}
