// Orthographic depth is linear. Opposed taps cancel the slope of flat roofs
// and roads, so the filter darkens creases rather than every inclined face.
export function optics(T,renderer){
 const frame=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1,T.UnsignedIntType)})
 const scene=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={sunHeight:{value:1},beauty:{value:frame.texture},depth:{value:frame.depthTexture},texel:{value:new T.Vector2()},scale:{value:1},focus:{value:0}}
 const pass=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;
   uniform sampler2D beauty,depth;
   uniform vec2 texel;
   uniform float scale,focus,sunHeight;
   float sampleDepth(vec2 uv){return texture2D(depth,uv).r;}
   void main(){
    float d=sampleDepth(st);
    vec4 raw=texture2D(beauty,st);
    float shadow=0.;
    vec2 dir=vec2(1.,0.);
    for(int i=0;i<8;i++){
     float reach=1.4+float(i)*.152*scale;
     vec2 offset=dir*reach*texel;
     vec2 h=(d-vec2(sampleDepth(st+offset),sampleDepth(st-offset)))*7990.;
     float span=reach/scale;
     vec2 slope=h*inversesqrt(h*h+span*span);
     shadow+=max(0.,slope.x+slope.y-.12)*(1.-smoothstep(6.,19.,max(h.x,h.y)));
     dir=mat2(-.737,.676,-.676,-.737)*dir;
    }
    vec3 c=raw.rgb*exp(-.085*shadow);
    float haze=smoothstep(.002,.063,(d-focus)*7.99);
    float sun=smoothstep(.18,.95,max(c.r,max(c.b,c.g)));
    c*=mix(vec3(.81,.94,1.12),vec3(1.16,1.05,.90),sun);
    float daylight=smoothstep(-.21,.38,sunHeight);
    float dusk=exp(-10.*abs(sunHeight-.085));
    vec3 air=mix(vec3(.026,.054,.13),vec3(.50,.68,.83),daylight);
    air=mix(air,vec3(.98,.41,.19),dusk);
    c*=mix(vec3(1.),vec3(1.47,.85,.58),dusk);
    c=mix(c,air,(.035+.053*daylight)*haze);
    if(daylight<.95){
     vec3 bloom=vec3(0.);
     for(int i=0;i<12;i++){
      vec2 uv=st+dir*texel*(2.+float(i)*.67);
      bloom+=max(texture2D(beauty,uv).rgb-.28,0.);
      dir=mat2(-.737,.676,-.676,-.737)*dir;
     }
     c+=bloom*.071*(1.-daylight);
    }
    c*=1.08-.26*dot(st-.5,st-.5);
    c=clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.);
    gl_FragColor=vec4(c,raw.a);
    #include <colorspace_fragment>
   }`})
 const quad=new T.PlaneGeometry(2,2)
 scene.add(new T.Mesh(quad,pass))
 return {
  render(world,camera,w,h,r,center,sunHeight){
   uniforms.sunHeight.value=sunHeight
   frame.setSize(w,h)
   uniforms.texel.value.set(1/w,1/h)
   uniforms.scale.value=Math.max(2,Math.min(22,r*.001))
   uniforms.focus.value=(center.project(camera).z+1)*.5
   renderer.setRenderTarget(frame)
   renderer.render(world,camera)
   renderer.setRenderTarget(null)
   renderer.render(scene,eye)
  },
  dispose(){frame.dispose();pass.dispose();quad.dispose()}
 }
}
