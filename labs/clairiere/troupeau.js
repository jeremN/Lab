'use strict'
// Bake the coloured shapes once per detail level. Each sheep keeps only
// six meshes so a lock of wool never costs a separate draw call.
let ultra=false
const fleeceMaterial=new T.MeshLambertMaterial({vertexColors:true})
const flockModels=[],woolBases=[]
function sheepModel(level){
 if(flockModels[level])return flockModels[level]
 const parts=[]
 let positions=[],normals=[],colors=[]
 function oval(hex,x,y,z,w,h,d,turn=0,tilt=0,detail=level){
  const base=woolBases[detail]??=new T.IcosahedronGeometry(1,detail).attributes.position
  const rot=new T.Euler(tilt,0,turn),color=new T.Color(hex)
  const p=new T.Vector3(),n=new T.Vector3()
  for(let j=0;j<base.count;j++){
   p.fromBufferAttribute(base,j)
   n.set(p.x/w,p.y/h,p.z/d).normalize().applyEuler(rot)
   p.set(p.x*w,p.y*h,p.z*d).applyEuler(rot)
   positions.push(x+p.x,y+p.y,z+p.z)
   normals.push(n.x,n.y,n.z)
   const light=.9+.1*n.y
   colors.push(color.r*light,color.g*light,color.b*light)
  }
 }
 function bake(){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  geo.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  parts.push(geo)
  positions=[];normals=[];colors=[]
 }
 const cream=0xfff4db,fur=0x59413c
 oval(0xecdaba,0,.4,0,.435,.294,.31)
 if(level){
  const count=level===2?54:18
  for(let j=0;j<count;j++){
   const a=j*2.39996,u=(j+.5)/count*1.82-.82,r=Math.sqrt(1-u*u)
   const size=(level===2 ? .117:.158)*(1+.12*sin(j*38))
   oval(j%3?cream:0xf8e8cd,.354*r*cos(a),.413+.221*u,.235*r*sin(a),size*1.14,size,size,0,0,1)
  }
 }
 oval(cream,-.429,.374,0,.103,.119,.1,-.38)
 bake()
 // The neck pivot takes the ears, fringe, eyes and muzzle down together.
 oval(fur,.107,.022,0,.187,.192,.183,-.3)
 oval(0x73544a,.225,-.065,0,.123,.107,.137,-.28)
 for(const s of [-1,1]){
  oval(fur,.057,.108,s*.197,.079,.049,.132,0,s*.27)
  if(level)oval(0xc78272,.099,.12,s*.217,.043,.029,.092,0,s*.27,1)
  oval(0x241d24,.23,.042,s*.132,.036,.041,.032)
  if(level){
   oval(0xfff4df,.25,.058,s*.151,.011,.012,.011,0,0,1)
   oval(0x342429,.34,-.062,s*.044,.012,.016,.018,0,0,1)
  }
 }
 oval(cream,.095,.173,0,.163,.08,.173)
 if(level)for(let j=-2;j<=2;j++)oval(cream,.18-.014*j*j,.163+.01*cos(4*j),j*.062,.078,.073,.065,0,0,1)
 bake()
 oval(fur,0,-.106,0,.051,.14,.05)
 oval(0x36282a,.012,-.225,0,.059,.046,.054)
 if(level)oval(0xead6b9,0,-.04,0,.082,.084,.08)
 bake()
 return flockModels[level]=parts
}
// Sun shadows are cached with the buildings. A feathered footprint can
// follow the flock without refreshing the entire valley every frame.
const shadeDisc=new T.CircleGeometry(1,24)
const shadeInk=new T.ShaderMaterial({
 transparent:true,depthWrite:false,
 vertexShader:`varying vec2 point;
 void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 point;
 void main(){gl_FragColor=vec4(.15,.085,.075,.36*(1.-smoothstep(.15,1.,length(point))));}`
})
function animal(){
 const g=new T.Group(),model=sheepModel(0)
 for(let j=0;j<6;j++){
  const m=new T.Mesh(model[min(j,2)],fleeceMaterial)
  m.receiveShadow=true
  g.add(m)
 }
 const shade=new T.Mesh(shadeDisc,shadeInk)
 shade.scale.set(.56,.39,1)
 shade.raycast=()=>{}
 g.add(shade)
 life.add(g)
 return g
}
function sheepPose(g,t,index,walkingNow,moving){
 const data=g.userData
 const nearby=walking?g.position.distanceTo(visitor.position)<9:zoom<24
 const level=low?0:ultra&&nearby?2:1
 if(data.detail!==level){
  const model=sheepModel(level)
  for(let j=0;j<6;j++)g.children[j].geometry=model[min(j,2)]
  data.detail=level
 }
 const shade=g.children[6]
 shade.visible=level>0
 if(shade.visible){
  const {x,z}=g.position
  const dx=height(x+.2,z)-height(x-.2,z),dz=height(x,z+.2)-height(x,z-.2)
  shade.position.y=(height(x,z)-g.position.y+.016)/g.scale.y
  data.slope??=new T.Quaternion()
  const up=data.up??=new T.Vector3(0,0,1),normal=data.normal??=new T.Vector3()
  data.slope.setFromUnitVectors(up,normal.set(-dx,.4,-dz).normalize())
  shade.quaternion.copy(g.quaternion).invert().multiply(data.slope).multiply(g.quaternion)
 }
 const phase=t*6+index*2.7
 const down=clamp(.5-(sin((t*.22+index*32)*1.9)+.42)*4,0,1)
 const head=g.children[1]
 head.position.set(.298,.485-.18*down+.012*sin(phase),0)
 head.rotation.z=-.09-down*(.94+.08*sin(t*4))
 head.rotation.y=.12*sin(t*1.3+index)
 for(let j=0;j<4;j++){
  const leg=g.children[j+2],x=j<2?-1:1,z=j%2?-1:1
  const stride=walkingNow&&moving?x*z*sin(phase):0
  leg.position.set(x*.229,.26+.025*max(0,stride),z*.145)
  leg.rotation.z=.36*stride
 }
}
