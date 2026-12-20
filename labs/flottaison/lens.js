// Orthographic depth is linear. Sample a small aperture around the focus
// plane for the two close-up cameras only.
export function aperture(T,renderer){
 let frame
 const scene=new T.Scene(),screen=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const size=new T.Vector2()
 const material=new T.ShaderMaterial({
  uniforms:{picture:{value:null},depth:{value:null},pixel:{value:new T.Vector2()}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`varying vec2 v;uniform sampler2D picture,depth;uniform vec2 pixel;
  void main(){
   float z=texture2D(depth,v).x*179.9+.1;
   float r=3.5*smoothstep(1.,9.,abs(z-43.));
   vec3 c=texture2D(picture,v).rgb;
   if(r>.1){
    for(int i=0;i<9;i++){
     float a=2.4*float(i);
     c+=texture2D(picture,v+pixel*r*sqrt(float(i+1)/9.)*vec2(cos(a),sin(a))).rgb;
    }
    c*=.1;
   }
   gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(.4545))*(1.-.24*dot(v-.5,v-.5)),1.);
  }`
 })
 scene.add(new T.Mesh(new T.PlaneGeometry(2,2),material))
 return (world,camera,active)=>{
  if(!active){renderer.render(world,camera);return}
  renderer.getDrawingBufferSize(size)
  frame??=new T.WebGLRenderTarget(size.x,size.y,{depthTexture:new T.DepthTexture(size.x,size.y,T.UnsignedIntType)})
  frame.setSize(size.x,size.y)
  material.uniforms.picture.value=frame.texture
  material.uniforms.depth.value=frame.depthTexture
  material.uniforms.pixel.value.set(1/size.x,1/size.y)
  renderer.setRenderTarget(frame);renderer.render(world,camera)
  renderer.setRenderTarget(null);renderer.render(scene,screen)
 }
}
