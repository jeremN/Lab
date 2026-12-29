// Circle of confusion from linear eye depth. Only allocate targets on the tour.
export function lensPass(T,renderer){
 const size=new T.Vector2(),screen=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const buffer=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
 const uniforms={image30:{value:buffer.texture},depth30:{value:buffer.depthTexture},lens30:{value:new T.Vector3()},texel30:{value:new T.Vector2()}}
 const material=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 v;uniform sampler2D image30,depth30;uniform vec3 lens30;uniform vec2 texel30;
  void main(){
   float z=texture2D(depth30,v).x;
   float range=lens30.x*lens30.y/(lens30.y-z*(lens30.y-lens30.x));
   float r=clamp(abs(1.-lens30.z/range)*4.-.48,0.,4.);
   vec3 col=texture2D(image30,v).rgb;
   for(int i=0;i<8;i++){
    float a=float(i)*2.39996;
    vec2 offset=vec2(cos(a),sin(a))*r*sqrt((float(i)+1.)*.125);
    col+=texture2D(image30,v+offset*texel30).rgb;
   }
   gl_FragColor=vec4(col/9.,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`})
 screen.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (world,view,distance)=>{
  renderer.getDrawingBufferSize(size)
  buffer.setSize(size.x,size.y)
  uniforms.lens30.value.set(view.near,view.far,distance)
  uniforms.texel30.value.set(1/size.x,1/size.y)
  renderer.setRenderTarget(buffer);try{renderer.render(world,view)}finally{renderer.setRenderTarget(null)}
  renderer.render(screen,camera)
 }
}
