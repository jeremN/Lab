import {colony,stations} from './sounder.js'

// A single bell mesh with scalloped lips, radial canals and eight tendrils.
// Its shader contracts each animal at a different phase.
export function garden(T,parent){
 const anchor=stations[2],group=new T.Group()
 parent.add(group)
 group.position.set(anchor.x,0,anchor.z)
 const positions=[],faces=[],uv=[]
 function ring(n,x,y,z,r,u,tentacle){
  const first=positions.length/3
  for(let i=0;i<n;i++){
   const a=i*2*Math.PI/n
   positions.push(x+r*Math.cos(a),y+(tentacle?0:.042*Math.sin(8*a)*u**4),z+r*Math.sin(a))
   uv.push(u,tentacle?2:Math.cos(8*a))
   if(u===0)continue
   const j=first+i,k=first+(i+1)%n
   faces.push(j-n,k-n,j,k-n,k,j)
  }
 }
 for(let i=0;i<=10;i++){
  const a=i*.19
  ring(48,0,.32*Math.cos(a),0,.41*Math.sin(a),i/10,false)
 }
 for(let j=0;j<8;j++){
  const a=j*Math.PI/4
  for(let i=0;i<=9;i++){
   const u=i/9,r=.21+.05*Math.sin(u*9+j)
   ring(4,r*Math.cos(a),-.025-u*(.49+.08*(j%3)),r*Math.sin(a),.019-.015*u,u,true)
  }
 }
 const bell=new T.BufferGeometry()
 bell.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 bell.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 bell.setIndex(faces)
 const material=new T.ShaderMaterial({
  uniforms:{time:{value:0}},transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`uniform float time;varying vec2 v;varying vec3 tint;varying float pulse;
   void main(){
    float phase=time*2.7+instanceMatrix[3].x*4.;
    pulse=.5+.5*sin(phase);v=uv;tint=instanceColor;
    vec3 p=position;p.xz*=.82+.23*pulse;
    if(v.y>1.5)p.x+=.12*v.x*sin(phase-5.*v.x);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(p,1.);
   }`,
  fragmentShader:`varying vec2 v;varying vec3 tint;varying float pulse;
   void main(){
    float lip=smoothstep(.79,1.,v.x);
    float intensity=v.y>1.5?.7-.45*v.x:.11+.46*lip+.28*pow(max(0.,v.y),5.)+.26*(1.-v.x);
    gl_FragColor=vec4(tint*(.8+.45*pulse),intensity);
   }`
 })
 const swarm=new T.InstancedMesh(bell,material,22)
 swarm.frustumCulled=false
 const gems=new T.InstancedMesh(new T.CylinderGeometry(.035,.18,1,5),new T.MeshStandardMaterial({emissive:0x154f6c,metalness:.4,roughness:.27}),70)
 const lamp=new T.PointLight(0x33e6ea,4,4)
 lamp.position.set(0,-2.14,0)
 group.add(swarm,gems,lamp)
 const dummy=new T.Object3D(),color=new T.Color()
 for(let i=0;i<70;i++){
  const a=i*2.4,r=1.28+.47*Math.sin(i*1.72)
  dummy.position.set(r*Math.cos(a),-3.13,r*Math.sin(a))
  dummy.rotation.set(.41*Math.sin(a),a*.5,.53*Math.cos(a))
  dummy.scale.set(.72,.65+.54*Math.sin(i*.89),.72)
  dummy.updateMatrix()
  gems.setMatrixAt(i,dummy.matrix)
  gems.setColorAt(i,color.setHex([0x50c9e6,0x68ffcf,0xab9cf7][i%3]))
 }
 for(let i=0;i<22;i++)swarm.setColorAt(i,color.setHex([0x73faff,0xff80a1,0x62ffc4][i%3]))
 return (g,t)=>{
  const mined=colony(g)==='mine'
  gems.visible=!mined
  lamp.intensity=mined?.38:3.3+Math.sin(t*2)
  swarm.count=mined?4:22
  material.uniforms.time.value=t
  for(let i=0;i<swarm.count;i++){
   const a=i*2.4+t*(.09+.018*(i%4)),r=1.66+.115*i
   const x=r*Math.cos(a),z=r*Math.sin(a)
   const d=g.world.dive
   const push=Math.max(0,1.42-Math.hypot(anchor.x+x-d.x,anchor.z+z-d.z))
   dummy.position.set(x+push*Math.cos(a),-1.6+.62*Math.sin(i*5+t*.61),z+push*Math.sin(a))
   dummy.rotation.set(.24*Math.cos(a),a,.31*Math.sin(t+i))
   dummy.scale.setScalar(.51+.14*(i%5))
   dummy.updateMatrix()
   swarm.setMatrixAt(i,dummy.matrix)
  }
  swarm.instanceMatrix.needsUpdate=true
 }
}
