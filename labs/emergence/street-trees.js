// The same leaf spray is used for the depth pass and the colour pass.
// Rasterise it once, entirely on the CPU, also in the offline edition.
function leafSpray(T){
 const N=256,data=new Uint8Array(N*N*4)
 let seed=5011
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function mark(x,y,a,l,w,v,wood=false){
  const ca=Math.cos(a),sa=Math.sin(a)
  for(let j=Math.max(0,Math.floor(y-l));j<=Math.min(N-1,y+l);j++)
   for(let i=Math.max(0,Math.floor(x-l));i<=Math.min(N-1,x+l);i++){
    const u=((i-x)*ca+(j-y)*sa)/l,t=((j-y)*ca-(i-x)*sa)/w
    if(Math.abs(u)>1||Math.abs(t)>(1-u*u)*1.13)continue
    const base=4*(i+j*N)
    const b=Math.min(255,v*(Math.abs(t)<.1?1.12:t>0?.9:1))
    data[base]=b;data[base+1]=b*(wood?.51:1);data[base+2]=b*(wood?.25:.84)
    data[base+3]=255
   }
 }
 for(let i=0;i<20;i++){
  const a=i*2.39996
  const spread=.48+.45*random()
  const x=128+111*Math.cos(a)*spread,y=131+111*Math.sin(a)*spread
  const dir=Math.atan2(y-11,x-128)
  mark(64+x*.5,5.5+y*.5,dir,Math.hypot(y-11,x-128)*.51,1.9,96,true)
  for(let j=0;j<20;j++){
   const angle=j*2.39996+random()*.6,d=Math.sqrt(random())*24
   const u=x+d*Math.cos(angle),v=y+d*Math.sin(angle)
   const size=5.1+random()*6.7
   if(u<size||v<size||u>N-size||v>N-size)continue
   mark(u,v,angle,size,size*(.39+random()*.23),128+random()*83+v*.19)
  }
 }
 const tex=new T.DataTexture(data,N,N)
 tex.magFilter=T.LinearFilter
 tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
 tex.needsUpdate=true
 return tex
}

function shape(T,pos,rgb,uv,normals){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 if(uv)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(normals)g.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 else g.computeVertexNormals()
 return g
}

// Local Y = -.5 at the roots. Branch forks and the bases of their leaf
// sprays share exact positions. Distant variants retain the same outline.
export function sapling(T,level){
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const {sin,cos,PI}=Math
 const bark=[],rings=[],leaves=[],light=[],uv=[],normals=[]
 function branch(base,tip,w,d,sides){
  const axis=tip.clone().sub(base).normalize()
  const x=V(0,0,1).cross(axis).normalize(),z=axis.clone().cross(x)
  for(let side=0;side<sides;side++){
   for(const id of [0,1,2,2,1,3]){
    const a=2*PI*(side+(id&1))/sides
    const r=id>1?d:w
    const p=(id>1?tip:base).clone().addScaledVector(x,r*cos(a)).addScaledVector(z,r*sin(a))
    const b=(.76+.18*sin(a*7)+.09*cos(a*3))*(1.12+.4*p.y)
    bark.push(...p.toArray());rings.push(b,b*.85,b*.77)
   }
  }
 }
 function spray(base,a,size,tilt){
  const x=V(-sin(a),0,cos(a))
  const y=V(cos(a)*sin(tilt),cos(tilt),sin(a)*sin(tilt))
  for(const [u,v] of [[0,0],[1,0],[0,1],[0,1],[1,0],[1,1]]){
   const p=base.clone().addScaledVector(x,(u-.5)*size).addScaledVector(y,v*size*.85)
   const tone=(1.03+.69*p.y)*(.96+.19*v+.085*cos(a*27))
   leaves.push(...p.toArray());light.push(tone*1.14,tone,tone*.94)
   uv.push(u,v)
   normals.push(...V(p.x,.19+p.y*.76,p.z).normalize().toArray())
  }
 }
 const fork=V(.016,-.024,-.015)
 branch(V(0,-.64,0),fork,.067,.039,[4,5,8][level])
 if(level===2)for(let i=0;i<4;i++){
  const a=i*1.57
  branch(V(.025,-.32,-.01),V(.144*cos(a),-.52,.144*sin(a)),.03,.024,4)
 }
 const count=[5,8,11][level]
 for(let i=0;i<count;i++){
  const t=i/(count-1),a=i*2.39996+.23
  const span=(.328-.22*t)*(.93+.12*sin(2.1*i))
  const b=V(span*.44*cos(a),t*.18+.035,span*.44*sin(a))
  const c=V(span*cos(a),.06+.29*t,span*sin(a))
  if(level>0){
   branch(fork,b,.027,.018,level+2)
   branch(b,c,.018,.009,level+2)
  }else branch(fork,c,.021,.009,3)
  spray(c,a,.52-.09*t,.93-.65*t)
  spray(c,a+1.66,.47-.07*t,.71+.34*t)
  if(level>0)spray(c,a-1.6,.41,.42+t*.37)
  if(level>1){
   const tip=V(c.x+.092*sin(a),c.y+.016,c.z-.092*cos(a))
   branch(b,tip,.011,.005,3)
   spray(tip,a-.67,.33,1.36)
   spray(b,a+.86,.43,1.13)
  }
 }
 return {trunk:shape(T,bark,rings),foliage:shape(T,leaves,light,uv,normals)}
}

export function outcrop(T){
 const raw=new T.IcosahedronGeometry(.63,1)
 const p=raw.attributes.position,rgb=[]
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const size=1+.14*Math.sin(x*11+y*7-z*6)
  const h=Math.min(.38-.22*x+.13*z,y*size)
  p.setXYZ(i,x*size-.24*h,h,z*size)
  const l=.76+.62*h+.09*Math.sin(x*17+z*13)
  rgb.push(l,l*.96,l*.88)
 }
 raw.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 raw.computeVertexNormals()
 return raw
}

export function streetTrees(T,batch,small){
 const breeze={value:0}
 const map=leafSpray(T)
 const bark=new T.MeshStandardMaterial({roughness:.93,vertexColors:true})
 const leaves=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,alphaTest:.28})
 leaves.onBeforeCompile=shader=>{
  shader.uniforms.breeze=breeze
  shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   float phase=dot(instanceMatrix[3].xyz,vec3(720.,131.,340.));
   transformed.x+=.018*uv.y*sin(phase+breeze*1.94+position.y*6.);
   transformed.z+=.011*uv.y*cos(phase+breeze*1.41+position.x*5.);`)
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   if(!gl_FrontFacing)normal=-normal;`)
 }
 const kits=[0,1,2].map(level=>{
  const {trunk,foliage}=sapling(T,level)
  const n=[300,1100,small?130:240][level]
  return {stem:batch(trunk,n,bark),leaf:batch(foliage,n,leaves)}
 })
 const shrub=batch(kits[0].leaf.geometry.clone().scale(1,1.35,1).translate(0,-.55,0),430,leaves)
 const stone=batch(outcrop(T),95,bark)
 function tree(add,x,y,r,tint,level,winter){
  const twist=Math.sin(x*9713+y*7211)
  const height=r*(1.78+.22*twist)+.00011
  const width=r*(1+.11*twist)
  const angle=twist*Math.PI
  let {stem,leaf}=kits[level]
  if(leaf.count>=leaf.instanceMatrix.count&&level>0)({stem,leaf}=kits[level-1])
  const base=.00016-r*.14
  add(stem,x,y,base,width,height,width,0x735339,angle)
  add(leaf,x,y,base,width,height,width,winter&&twist>.46?0xb3c5c6:tint,angle)
 }
 function rock(add,x,y,r,tint=0x938776){
  const turn=x*542+Math.sin(y*453)
  add(stone,x,y,-r*.36,r*1.06,r*(.71+.21*Math.sin(turn)),r*.82,tint,turn)
 }
 return {tree,shrub,rock,animate(time){breeze.value=time},dispose(){map.dispose()}}
}
