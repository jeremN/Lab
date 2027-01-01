// Orthographic ink pass. The colour buffer stays linear up to the paper pass.
function paperPrint(renderer){
 const target=new THREE.WebGLRenderTarget(1,1,{depthTexture:new THREE.DepthTexture(1,1,THREE.UnsignedIntType)})
 const quad=new THREE.Scene(),lens=new THREE.OrthographicCamera(-1,1,1,-1,0,2)
 const size=new THREE.Vector2()
 const material=new THREE.ShaderMaterial({
  uniforms:{pen:{value:1},paint:{value:target.texture},depthMap:{value:target.depthTexture},texel:{value:size},span:{value:0}},
  depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 coord;
    void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 coord;
    uniform sampler2D paint,depthMap;
    uniform vec2 texel;
    uniform float span,pen;
    float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
    float grain(vec2 p){
      vec2 i=floor(p),u=smoothstep(vec2(0.),vec2(1.),fract(p));
      return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
    }
    void main(){
      vec4 c=texture2D(paint,coord);
      if(c.a<.004){gl_FragColor=vec4(0.);return;}
      vec2 p=gl_FragCoord.xy;
      float tooth=hash(p)-.5;
      float bleed=grain(p*.37)*.5+grain(p*.141)*.34+grain(p*.046)*.16-.5;
      vec2 d=texel*((.95+.73*bleed+.22*tooth+.4*(1.-c.g))*pen);
      vec2 x=vec2(d.x,0.),y=vec2(0.,d.y);
      float z=texture2D(depthMap,coord).r;
      vec4 depths=vec4(texture2D(depthMap,coord+x).r,texture2D(depthMap,coord-x).r,
                       texture2D(depthMap,coord+y).r,texture2D(depthMap,coord-y).r);
      // A second difference suppresses ink on smoothly sloping planes.
      vec2 edge=abs(depths.xz+depths.yw-2.*z)*span;
      float pressure=smoothstep(.55,4.,max(edge.x,edge.y));
      vec3 nearPaint=(texture2D(paint,coord+x).rgb+texture2D(paint,coord-x).rgb+
                      texture2D(paint,coord+y).rgb+texture2D(paint,coord-y).rgb)*.25;
      float line=smoothstep(.048,.33,length(nearPaint-c.rgb));
      vec3 pigment=mix(c.rgb,nearPaint,.19+.22*bleed);
      float edgeInk=clamp(pressure*.53+.24*line,0.,.86)*(.9+.49*bleed);
      pigment=mix(pigment,vec3(.039,.012,.018),min(.94,edgeInk*pen));
      pigment*=1.+.19*bleed+.035*tooth;
      gl_FragColor=vec4(pigment,c.a);
      #include <colorspace_fragment>
    }`
 })
 quad.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),material))
 return (world,cam)=>{
  const {width:w,height:h}=renderer.domElement
  material.uniforms.pen.value=.31+.015*Number(document.querySelector("#line").value)
  target.setSize(w,h)
  size.set(1/w,1/h)
  material.uniforms.span.value=(cam.far-cam.near)*h/(cam.top-cam.bottom)
  renderer.setRenderTarget(target);renderer.render(world,cam)
  renderer.setRenderTarget(null);renderer.render(quad,lens)
 }
}
