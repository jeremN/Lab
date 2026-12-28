const T=window.THREE
import {veil} from './voile.mjs'
// A single colour copy for all visible pulses. Outside combat no extra pass.
export function refraction(){
 const layer=new T.Scene(),pool=[],size=new T.Vector2(),zero=new T.Vector2()
 let frame,count=0
 function membrane(){
  const mat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,uniforms:{screen:{value:null},resolution:{value:size},incoming:{value:new T.Vector3()},
    age:{value:0},depth:{value:0},held:{value:0},phase:{value:0}},
   vertexShader:`uniform float depth;uniform vec3 incoming;varying float facing;varying vec3 n;
    void main(){
     n=normalMatrix*normal;
     facing=dot(normalize(mat3(modelMatrix)*normal),incoming);
     vec3 shell=position+normal*depth*.46+position*depth*.94;
     gl_Position=projectionMatrix*modelViewMatrix*vec4(shell,1.);
    }`,
   fragmentShader:`uniform sampler2D screen;uniform vec2 resolution;uniform float age,held,phase;
    varying float facing;varying vec3 n;
    void main(){
     vec2 uv=gl_FragCoord.xy/resolution;
     float jitter=sin(floor(gl_FragCoord.y/4.)*12.37+floor(phase*27.));
     float power=(1.-smoothstep(.15,1.,age))*(.45+.55*max(facing,0.));
     vec2 shift=(normalize(n).xy*9.+vec2(jitter*4.,1.))*power/resolution;
     vec3 body=texture2D(screen,uv+shift).rgb;
     body.r=texture2D(screen,uv-shift*.6).r;
     vec3 hue=mix(vec3(1.,.075,.022),vec3(.11,.53,1.),held);
     float edge=pow(1.-abs(normalize(n).z),2.);
     gl_FragColor=vec4(body*.75+hue*(.49+edge+.17*jitter),power*.88);
    }`
  })
  const m=new T.Mesh(undefined,mat);layer.add(m);return m
 }
 function add(q,mesh,t){
  const hit=q.pulse
  if(!hit||t-hit.at>=3||count>=6)return
  const m=pool[count]??=membrane();count++
  m.visible=true;m.geometry=mesh.geometry;m.position.copy(mesh.position);m.scale.copy(mesh.scale);m.quaternion.copy(mesh.quaternion)
  const u=m.material.uniforms
  u.age.value=(t-hit.at)/3;u.held.value=+hit.held;u.phase.value=t
  u.depth.value=veil(q).depth/1000/mesh.scale.x
  u.incoming.value.set(hit.x,-hit.y,hit.z)
 }
 function render(renderer,camera){
  if(!count)return
  renderer.getDrawingBufferSize(size)
  if(frame?.image.width!==size.x||frame?.image.height!==size.y){
   frame?.dispose();frame=new T.FramebufferTexture(size.x,size.y)
  }
  renderer.copyFramebufferToTexture(zero,frame)
  pool.forEach((m,i)=>{m.visible=i<count;m.material.uniforms.screen.value=frame})
  const clear=renderer.autoClear
  renderer.autoClear=false;renderer.render(layer,camera);renderer.autoClear=clear;count=0
 }
 return {add,render}
}
