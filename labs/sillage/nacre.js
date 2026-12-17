// Orthographic planet with a moving moon, layered weather and a scattering shell.
export function nacre(T,scene){
 const uniforms={time:{value:0}}
 const mat=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,
 vertexShader:`varying vec2 point;
 void main(){point=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 point;uniform float time;
 float hash(vec2 p){return fract(sin(dot(mod(p,256.),vec2(12.9898,78.233)))*4375.545);}
 float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 void main(){
  vec2 p=point;
  float r=dot(p,p);if(r>1.24)discard;
  float z=sqrt(max(0.,1.-r));
  vec3 n=vec3(p,z),sun=normalize(vec3(.8,.42,.18));
  vec2 q=vec2(atan(n.x,n.z)+time*.009,asin(clamp(n.y,-1.,1.)))*3.;
  float cloud=noise(q*4.+noise(q*1.6)+time*.04)*.55+noise(q*12.)*.3+noise(q*42.)*.15;
  float land=smoothstep(.52,.56,noise(q)+.23*noise(q*4.));
  float shadow=smoothstep(.18,.32,length(p-vec2(sin(time*.16),.21)));
  vec3 surface=mix(vec3(.02,.17,.29),vec3(.17,.32,.28),land);
  surface=mix(surface,vec3(.78,.89,.98),smoothstep(.48,.8,cloud));
  vec3 light=surface*(.18+max(0.,dot(n,sun))*shadow);
  float thick=0.;
  float top=sqrt(max(0.,1.24-r));
  for(int i=0;i<10;i++){
   float h=mix(top,r>1.?-top:z,(float(i)+.5)/10.);
   thick+=exp(-46.*max(0.,length(vec3(p,h))-1.));
  }
  thick*=.6*(r>1.?top*2.:top-z);
  light+=vec3(.13,.56,.95)*thick*(.33+.67*shadow)*(.5+.5*dot(n,sun));
  gl_FragColor=vec4(light,r<1.?1.:min(1.,thick*2.));
 }`})
 const planet=new T.Mesh(new T.PlaneGeometry(2.3,2.3),mat)
 const moon=new T.Mesh(new T.SphereGeometry(3.4,28,18),new T.MeshStandardMaterial({color:0x746e6b,roughness:.95}))
 scene.add(planet,moon)
 return (on,t)=>{
  moon.visible=planet.visible=on
  if(!on)return
  planet.position.set(-18,17,-67);planet.scale.setScalar(28);uniforms.time.value=t
  moon.position.set(-18+28*Math.sin(t*.16),23,-31)
 }
}
