// Local ray integration through expanding debris. At most three active volumes.
const T=window.THREE
export function plume(scene){
 const geometry=new T.SphereGeometry(1,20,12)
 const cloud=new T.Mesh(geometry,new T.ShaderMaterial({
  uniforms:{age:{value:0},eye:{value:new T.Vector3()}},transparent:true,side:T.BackSide,
  blending:T.AdditiveBlending,depthWrite:false,
  vertexShader:`varying vec3 p;
   void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 p;uniform vec3 eye;uniform float age;
   float turbulence(vec3 x){
    x*=5.;
    float g=dot(sin(x),cos(x.zxy));
    return .5+.22*g+.12*dot(sin(2.7*x+g),cos(2.7*x.yzx));
   }
   void main(){
    vec3 d=normalize(p-eye);
    float span=min(length(p-eye),2.*max(dot(p,d),0.));
    float glow=0.;
    for(int i=0;i<9;i++){
     vec3 q=p-d*span*(float(i)+.5)/9.;
     float gas=turbulence(q+vec3(0.,age*.4,-age));
     glow+=smoothstep(.06,.68,gas)*(1.-smoothstep(.35,1.,length(q)))*span/9.;
    }
    vec3 col=mix(vec3(1.,.24,.05),vec3(1.,.94,.76),smoothstep(.12,.75,glow)*(1.-age));
    gl_FragColor=vec4(col,glow*(1.-age)*1.6);
   }`
 }))
 scene.add(cloud)
 return (event,camera,t)=>{
  cloud.visible=!!event
  if(!event)return
  const age=Math.min(1,(t-event.time)/14),r=2+age*38
  cloud.position.set(event.x,-event.y,event.z);cloud.scale.setScalar(r)
  cloud.material.uniforms.age.value=age
  cloud.material.uniforms.eye.value.copy(camera.position).sub(cloud.position).divideScalar(r)
 }
}
