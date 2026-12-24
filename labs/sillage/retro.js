import {nozzles} from './nozzles.js'

// Integrate the exhaust density through a small local volume at each exit.
export function retro(root,id,layer=0){
 const T=THREE, sockets=nozzles[id]
 if(id==='vesper'||id==='palan'){
  // Use the physical bell centre. The luminous core narrows along the flow.
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
   uniforms:{clock:{value:0},ink:{value:new T.Color(id==='vesper'?0x967aff:0x51c4ff)}},
   vertexShader:`varying vec3 pos,eye;
    void main(){pos=position;eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);}`,
   fragmentShader:`varying vec3 pos,eye;uniform float clock;uniform vec3 ink;
    void main(){
     vec3 dir=normalize(pos-eye)*.077,p=pos+dir*.5;
     float f=0.;
     for(int i=0;i<32;i++){
      if(max(max(abs(p.x),abs(p.z)),abs(p.y+.5)*2.)>1.)break;
      float u=-p.y,r=length(p.xz),shock=.85+.15*cos(u*34.-clock*4.);
      f+=exp(-r*r*(6.+35.*u)/shock)*pow(max(0.,1.-u),1.6)*shock;
      p+=dir;
     }
     if(f<.002) discard;
     gl_FragColor=vec4((ink+vec3(f*.035))*f*.18,clamp(f*.16,0.,1.));
    }`})
  const jet=new T.Mesh(new T.BoxGeometry(2,1,2).translate(0,-.5,0),mat)
  jet.position.set(id==='vesper'?0:-46*9/790,-4.5,0)
  jet.scale.set(.64,3,.64);jet.layers.set(layer);jet.visible=false;root.add(jet)
  return (time,gain)=>{jet.visible=gain>0;mat.uniforms.clock.value=time;jet.scale.y=3*gain}
 }
 if(!sockets)return ()=>{}
 const box=new T.BoxGeometry(2,2,1).translate(0,0,.5)
 const banks=['port','starboard'].map(tag=>{
  const mount=root.children.find(m=>m.name===tag)
  const uniforms={time:{value:0},gain:{value:0}}
  const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.CustomBlending,
   blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneMinusSrcAlphaFactor,
   vertexShader:`
    varying vec3 pos,eye;
    void main(){
     pos=position;
     eye=(inverse(modelMatrix)*vec4(cameraPosition,1.)).xyz;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(pos,1.);
    }`,
   fragmentShader:`
    varying vec3 pos,eye;
    uniform float time,gain;
    void main(){
     vec3 stepRay=normalize(pos-eye)*.085;
     vec3 p=pos+.5*stepRay;
     vec3 light=vec3(0.);
     for(int i=0;i<16;i++){
      if(p.z<0.||p.z>1.||max(abs(p.x),abs(p.y))>1.)break;
      float w=.168+.49*p.z;
      float pulse=sin(p.z*32.-time*39.+p.y*9.);
      vec2 q=p.xy+vec2(pulse,cos(time*26.-p.z*17.))*p.z*.074;
      float r=dot(q,q)/(w*w);
      float gas=exp(-r-3.8*p.z)*(1.+pulse*.12)*(1.-smoothstep(.68,1.,p.z));
      light+=gas*(vec3(.18,.19,.53)+vec3(.79,.92,.72)*exp(-r-8.*p.z));
      p+=stepRay;
     }
     gl_FragColor=vec4(light*gain,clamp(light.b*gain*.6,0.,1.));
    }`
  })
  const bank=new T.Group()
  mount.add(bank)
  for(const [side,x,y,z,a,b,c,r] of sockets){
   if(side!==tag)continue
   const plume=new T.Mesh(box,material)
   plume.layers.set(layer)
   plume.position.set(x,y,z)
   plume.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(a,b,c).normalize())
   plume.userData.axis=new T.Vector3(a,b,c).normalize()
   plume.userData.length=11*r
   plume.scale.set(4*r,4*r,11*r)
   plume.raycast=()=>{}
   bank.add(plume)
  }
  bank.visible=false
  return {mount,bank,uniforms,material}
 })
 const update=(time,gain,broken={},drift=null)=>{
  for(const {mount,bank,uniforms} of banks){
   bank.visible=gain>0&&!broken[mount.name]
   if(bank.visible)for(const plume of bank.children){
    const factor=drift?Math.max(0,plume.userData.axis.dot(drift)):1
    plume.visible=factor>.025
    plume.scale.z=plume.userData.length*factor
   }
   uniforms.time.value=time
   uniforms.gain.value=gain*(.94+.06*Math.sin(time*71))
  }
 }
 update.dispose=()=>{box.dispose();for(const b of banks)b.material.dispose()}
 return update
}
