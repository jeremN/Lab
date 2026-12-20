import {waterGLSL} from '../shared/lab.js'

// The same travelling waves drive the vertex shader and the hull samples.
const waves=[[.68,1.08,1.57,.14],[1.84,-.61,2.1,.07],[-.49,2.4,2.69,.048],[3.77,1.38,3.3,.028]]
export function level(x,z,time,swell,surge=0){
 let y=0
 for(const [a,b,f,h] of waves)y+=h*Math.sin(a*x+b*z-f*time)
 const d=z-time*3%40+20
 return y*swell+surge*Math.exp(-d*d*.33)
}
export function attitude(x,z,t,s,r,surge=0){
 const left=level(x-r,z,t,s,surge),right=level(x+r,z,t,s,surge)
 const back=level(x,z-r,t,s,surge),front=level(x,z+r,t,s,surge)
 return [(left+right+front+back)*.25,Math.atan2(back-front,2*r),Math.atan2(right-left,2*r)]
}
export function ocean(T,small,city=false){
 const geo=new T.PlaneGeometry(city?2:64,city?2:54,small?128:256,small?108:216)
 geo.rotateX(-Math.PI/2)
 if(city){
  // Concentrate samples around the harbour. The sparse outer rings still
  // cover faraway expedition pontoons without expanding the vertex budget.
  const grid=geo.attributes.position
  const spread=a=>a*(32+88*Math.abs(a)**3)
  for(let i=0;i<grid.count;i++)grid.setXYZ(i,spread(grid.getX(i)),0,spread(grid.getZ(i)))
 }
 const uniforms={time:{value:0},swell:{value:1},storm:{value:0},skiff:{value:new T.Vector2()}}
 if(city){
  // Local field in scene coordinates, including islands away from the city grid.
  const n=small?160:256
  const field=new T.DataTexture(new Uint8Array(n*n*4),n,n)
  field.magFilter=field.minFilter=T.LinearFilter
  field.needsUpdate=true
  uniforms.field={value:field}
  uniforms.span={value:32}
  uniforms.cyclone={value:0}
  uniforms.light={value:1}
  uniforms.dive={value:0}
  uniforms.optics={value:0}
  uniforms.refracted={value:null}
  uniforms.depthMap={value:null}
  uniforms.reflected={value:null}
  uniforms.mirrorVP={value:new T.Matrix4()}
  uniforms.depthRange={value:1}
  Object.assign(uniforms,{night:{value:0},mist:{value:0},surge:{value:0}})
 }
 const material=new T.ShaderMaterial({uniforms,transparent:city,defines:city?{CITY:1}:{},
 vertexShader:`
 #ifdef CITY
 uniform float surge;
 varying vec2 screenUV;
 #endif
 uniform float time,swell;
 varying vec3 p;
 varying vec2 slope;
 void main(){
  p=position;
  slope=vec2(0.);
  float phase;
  ${waves.map(([a,b,f,h])=>`
   phase=dot(vec2(${a},${b}),p.xz)-time*${f};
   p.y+=swell*${h}*sin(phase);
   slope+=vec2(${a},${b})*swell*${h}*cos(phase);`).join('')}
  #ifdef CITY
  float d=p.z-mod(time*3.,40.)+20.;
  p.y+=surge*exp(-d*d*.33);
  slope.y-=.66*surge*d*exp(-d*d*.33);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  #ifdef CITY
  screenUV=.5+.5*gl_Position.xy/gl_Position.w;
  #endif
 }`,
 fragmentShader:`
 uniform float time,swell,storm;
 uniform vec2 skiff;
 #ifdef CITY
 uniform sampler2D field;
 uniform float light,span,cyclone;
 uniform float night,mist,dive,optics,depthRange;
 uniform sampler2D refracted,reflected,depthMap;
 uniform mat4 mirrorVP;
 varying vec2 screenUV;
 #endif
 varying vec3 p;
 varying vec2 slope;
 ${waterGLSL}
 float hash(vec2 v){
  vec3 h=fract(v.xyx*vec3(.1031,.11369,.13787));
  h+=dot(h,h.yzx+19.19);
  return fract((h.x+h.y)*h.z);
 }
 float noise(vec2 v){
  vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  float opacity=1.;
  vec2 q=p.xz;
  float ripples=noise(q*vec2(7.,19.)-time*1.1);
  float detail=noise(q*vec2(18.,13.)+time*.76);
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y)+vec3(ripples-.5,0.,detail-.5)*.24);
  vec3 view=normalize(cameraPosition-p);
  #ifdef CITY
  view=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
  #endif
  vec3 ray=reflect(-view,n);
  float shine=max(0.,dot(ray,normalize(vec3(-.42,.34,-.88))));
  float fres=labFresnel(n,view);
  float veil=noise(q*.34+vec2(.09,-.18)*time);
  vec3 sky=mix(vec3(.92,.9,.72),vec3(.24,.57,.75),smoothstep(.0,.56,ray.y));
  sky=mix(sky,vec3(.57,.71,.76),storm*veil);
  vec3 water=mix(vec3(.021,.162,.209),vec3(.079,.44,.468),clamp(.52+p.y*.46+n.z*.48,0.,1.));
  water=mix(water,vec3(.118,.23,.294),storm*.58);
  water+=vec3(.01,.055,.048)*(veil-.4);
  water=mix(water,sky,min(1.,fres*1.35));
  water+=vec3(1.,.72,.38)*(pow(shine,20.)*.23+pow(shine,168.)*.79)*(1.-storm*.64);
  #ifdef CITY
  vec2 uv=q/span+.5;
  vec4 contact=texture2D(field,uv);
  float dist=3.4*(1.-contact.r);
  // Project the silhouettes towards the eye on rippled water.
  vec2 wobble=(vec2(detail,ripples)-.5)*.64+slope*.55;
  vec2 reach=view.xz/max(.38,view.y);
  vec4 shadow=texture2D(field,uv+(wobble-reach*1.7)/span);
  float glimmer=texture2D(field,uv+(wobble*1.6-reach*3.4)/span).b;
  water*=1.-.52*shadow.r;
  water+=vec3(1.,.51,.13)*(.32+night)*(.15+ripples)*(.62*shadow.b+.32*glimmer);
  #else
  float dist=min(length(q-vec2(0.,-.75)),length(vec2(abs(q.x)-4.5,q.y-.55)));
  #endif
  float band=abs(dist-1.91+.13*(detail-.5)+.09*sin(time*2.+q.x*5.));
  float foam=(1.-smoothstep(.0,.32,band))*smoothstep(.26,.65,ripples);
  foam+=labFoam(.32+p.y/max(.001,swell)*1.64,detail)*(.24+.5*storm)*smoothstep(.28,.65,ripples);
  #ifdef CITY
  if(cyclone>.0){
   float streak=noise(q*vec2(.54,6.)+vec2(-time*3.,.18*time));
   foam+=cyclone*smoothstep(.57,.94,streak)*(.17+.5*detail);
  }
  foam+=contact.g*(.24+.92*ripples)+contact.a*detail;
  #endif
  foam+=.65*(1.-smoothstep(.08,.27,abs(length((q-skiff)*vec2(.55,1.))-.37)))*ripples;
  water*=.34+.66*smoothstep(1.56,2.47,dist);
  water=mix(water,vec3(.84,.96,.89),clamp(foam,0.,1.));
  #ifdef CITY
  water=mix(water,vec3(.047,.16,.22),smoothstep(19.,48.,length(q)));
  water*=light*mix(vec3(1.),vec3(.74,.87,1.18),night);
  water+=vec3(.95,.48,.12)*contact.r*contact.r*(ripples+.2)*night;
  water=mix(water,vec3(.52,.67,.68),mist*smoothstep(3.,25.,length(q))*.47);
  // Shallow water transmits more light. On smaller GPUs the background
  // already drawn behind this transparent surface provides the seabed.
  float shallows=clamp(.19+contact.r*.62+veil*.16-storm*.15,0.,.75);
  float transmission=shallows*(1.-fres);
  if(optics>.5){
   // Orthographic depth is linear. Suppress foreground bleed where a
   // perturbed lookup crosses a hull above the waterline.
   vec2 tilt=(mat3(viewMatrix)*n).xy;
   vec2 undisturbed=(mat3(viewMatrix)*vec3(0.,1.,0.)).xy;
   vec2 bend=(tilt-undisturbed)*(.026-.018*dive);
   float path=max(0.,(texture2D(depthMap,screenUV).r-gl_FragCoord.z)*depthRange);
   vec2 lookup=screenUV+bend*min(1.,path*.73);
   float depth=(texture2D(depthMap,lookup).r-gl_FragCoord.z)*depthRange;
   if(depth<=.015){lookup=screenUV;depth=path;}
   if(depth>.015&&depth<16.){
    vec3 bottom=pow(max(texture2D(refracted,lookup).rgb,vec3(0.)),vec3(.4545));
    vec3 extinction=exp(-vec3(.78,.32,.25)*depth*(1.+storm*.72));
    water=mix(water,bottom,extinction*(1.-fres)*.86);
    transmission=0.;
   }
   if(optics>1.5){
    vec4 mirror=mirrorVP*vec4(q.x,0.,q.y,1.);
    vec2 sampleUV=.5+.5*mirror.xy/mirror.w+bend*1.6;
    vec4 reflectedColor=texture2D(reflected,sampleUV);
    vec3 silver=pow(max(reflectedColor.rgb,vec3(0.)),vec3(.4545));
    water=mix(water,silver,reflectedColor.a*(.22+.59*fres)*(1.-storm*.53));
   }
  }
  opacity=mix(1.-transmission*(1.-clamp(foam,0.,1.)),.13,dive);
  #else
  water=mix(water,vec3(.042,.157,.186),smoothstep(8.,23.,length(q)));
  #endif
  gl_FragColor=vec4(water,opacity);
 }`})
 const surface=new T.Mesh(geo,material)
 if(city){
  surface.renderOrder=-10
  capturePasses(T,surface)
 }
 return surface
}

// Keep both passes out of the low-end path. Only opaque meshes contribute
// to the optical buffers. Rain, mist and spray are composited once, later.
function capturePasses(T,surface){
 const u=surface.material.uniforms
 const size=new T.Vector2(),color=new T.Color(),direction=new T.Vector3()
 const mirror=new T.OrthographicCamera(),clip=[new T.Plane(new T.Vector3(0,1,0),0)]
 const hidden=[]
 let below,above
 function release(){
  below?.dispose();above?.dispose();below=above=null
  u.refracted.value=u.reflected.value=u.depthMap.value=null
 }
 surface.material.addEventListener('dispose',release)
 surface.capture=(renderer,scene,camera,quality)=>{
  u.optics.value=0
  if(!quality||u.dive.value||!camera.isOrthographicCamera)return
  if(!renderer.capabilities.isWebGL2&&!renderer.extensions.has('WEBGL_depth_texture'))return
  renderer.getDrawingBufferSize(size)
  const scale=Math.min(.5,(quality>1?830:480)/Math.max(size.x,size.y))
  const width=Math.max(1,Math.round(size.x*scale)),height=Math.max(1,Math.round(size.y*scale))
  if(!below){
   below=new T.WebGLRenderTarget(width,height)
   below.depthTexture=new T.DepthTexture(width,height)
   u.refracted.value=below.texture;u.depthMap.value=below.depthTexture
  }
  below.setSize(width,height)
  u.depthRange.value=camera.far-camera.near
  const background=scene.background,previous=renderer.getRenderTarget()
  const shadows=renderer.shadowMap.autoUpdate,planes=renderer.clippingPlanes
  const alpha=renderer.getClearAlpha()
  renderer.getClearColor(color)
  try{
   renderer.shadowMap.autoUpdate=false
   scene.traverseVisible(node=>{
    if(node.material?.transparent){hidden.push(node);node.visible=false}
   })
   scene.background=null
   renderer.setClearColor(0,0)
   renderer.setRenderTarget(below)
   renderer.render(scene,camera)
   u.optics.value=1
   if(quality>1){
    if(!above){
     above=new T.WebGLRenderTarget(width,height)
     u.reflected.value=above.texture
    }
    above.setSize(width,height)
    mirror.copy(camera,false)
    mirror.position.y*=-1;mirror.up.y*=-1
    camera.getWorldDirection(direction);direction.y*=-1
    mirror.lookAt(direction.add(mirror.position))
    renderer.clippingPlanes=clip
    renderer.setRenderTarget(above)
    renderer.render(scene,mirror)
    u.mirrorVP.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse)
    u.optics.value=2
   }
  }finally{
   renderer.setRenderTarget(previous)
   renderer.setClearColor(color,alpha)
   renderer.clippingPlanes=planes
   renderer.shadowMap.autoUpdate=shadows
   scene.background=background
   for(const node of hidden)node.visible=true
   hidden.length=0
  }
 }
}
