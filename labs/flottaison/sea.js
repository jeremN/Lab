import {waterGLSL} from '../shared/lab.js'

import {level as normalLevel,attitude as normalAttitude,waveGLSL} from '../shared/swell.js'
import {waveHeight,breakerGLSL,propagation,shieldField} from './breaker.js'

export function level(x,z,time,swell,surge=0,wind=Math.PI/2,front){
 return normalLevel(x,z,time,swell,surge,wind)+waveHeight(x,z,front)
}
export function attitude(x,z,t,s,r,surge=0,wind=Math.PI/2,f){
 if(!f?.w)return normalAttitude(x,z,t,s,r,surge,wind)
 const left=level(x-r,z,t,s,surge,wind,f),right=level(x+r,z,t,s,surge,wind,f)
 const back=level(x,z-r,t,s,surge,wind,f),front=level(x,z+r,t,s,surge,wind,f)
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
  uniforms.shield={value:shieldField(T)}
  uniforms.front={value:new T.Vector4(0,0,0,0)}
  uniforms.flash={value:0}
  uniforms.cyclone={value:0}
  uniforms.wind={value:Math.PI/2}
  uniforms.ice={value:0}
  uniforms.rain={value:0}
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
 ${waveGLSL}
 #ifdef CITY
 ${breakerGLSL}
 uniform float surge,wind;
 varying vec2 screenUV;
 #endif
 uniform float time,swell;
 varying vec3 p;
 varying vec2 slope;
 void main(){
  p=position;
  #ifdef CITY
  vec3 ocean=labWave(p.xz,time,swell,vec2(cos(wind),sin(wind)),surge);
  #else
  vec3 ocean=labWave(p.xz,time,swell,vec2(0.,1.),0.);
  #endif
  p.y=ocean.x;slope=ocean.yz;
  #ifdef CITY
  addBreaker(p,slope);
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
 uniform float light,span,cyclone,wind,ice,rain,flash;
 varying vec2 breaker;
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
  float chop=p.y;
  vec2 q=p.xz;
  #ifdef CITY
  chop-=breaker.x;
  vec2 flow=vec2(cos(wind),sin(wind));
  vec2 uv=q/span+.5;
  vec4 contact=texture2D(field,uv);
  float roughness=(.14+.24*storm+.13*contact.g+.04*rain)*(1.-.64*ice);
  #else
  vec2 flow=vec2(0.,1.);
  float roughness=.24;
  #endif
  vec2 drift=vec2(dot(q,flow),dot(q,vec2(flow.y,-flow.x)));
  float ripples=noise(drift*vec2(13.,5.)-vec2(time*1.62,.33*time));
  float detail=noise((drift+vec2(.07*ripples,.0))*vec2(16.,11.)-vec2(time*1.32,-time*.6));
  vec2 capillary=flow*(ripples-.5)+vec2(flow.y,-flow.x)*(detail-.5);
  vec2 gradient=slope-roughness*capillary;
  #ifdef CITY
  // Rain splashes advance over a staggered lattice. Their outward normal
  // rings affect both the refracted seabed and the specular highlights.
  float splash=0.;
  if(rain>.01){
   vec2 tile=mat2(.8,.6,-.6,.8)*q*2.1;
   tile.x+=hash(vec2(floor(tile.y),13.));
   vec2 cell=floor(tile);
   float seed=hash(cell);
   float cycle=time*(1.31+seed*.83)+seed*13.;
   float age=fract(cycle);
   float drop=hash(cell+floor(cycle));
   vec2 radial=fract(tile)-.5-(vec2(drop,hash(cell+floor(cycle)+39.))-.5)*.36;
   float radius=length(radial);
   float edge=radius-age*(.2+.11*seed);
   float ring=rain*smoothstep(.15,.55,drop)*(1.-age)*smoothstep(.0,.08,age)*(1.-smoothstep(.01,.08,abs(edge)));
   gradient+=radial/max(.01,radius)*ring*edge*5.;
   splash=ring*.28;
  }
  if(contact.g>.02){
   vec2 wakeNormal=vec2(texture2D(field,uv+vec2(.26,0.)/span).g,
                        texture2D(field,uv+vec2(0.,.26)/span).g)-contact.gg;
   gradient+=wakeNormal*.24;
  }
  #endif
  vec3 n=normalize(vec3(-gradient.x,1.,-gradient.y));
  vec3 view=normalize(cameraPosition-p);
  #ifdef CITY
  view=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
  #endif
  vec3 ray=reflect(-view,n);
  float shine=max(0.,dot(ray,normalize(vec3(-.42,.34,-.88))));
  float fres=labFresnel(n,view);
  float veil=noise(drift*.34-vec2(.18,.04)*time);
  vec3 sky=mix(vec3(.92,.9,.72),vec3(.24,.57,.75),smoothstep(.0,.56,ray.y));
  sky=mix(sky,vec3(.57,.71,.76),storm*veil);
  vec3 water=mix(vec3(.021,.162,.209),vec3(.079,.44,.468),clamp(.52+chop*.46+n.z*.48,0.,1.));
  water=mix(water,vec3(.118,.23,.294),storm*.58);
  water+=vec3(.01,.055,.048)*(veil-.4);
  water=mix(water,sky,min(1.,fres*1.35));
  water+=vec3(1.,.72,.38)*(pow(shine,20.)*.23+pow(shine,168.)*.79)*(1.-storm*.64);
  #ifdef CITY

  float dist=3.4*(1.-contact.r);
  // Project the silhouettes towards the eye on rippled water.
  vec2 wobble=(vec2(detail,ripples)-.5)*.64+gradient*.55;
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
  foam+=labFoam(.32+chop/max(.001,swell)*1.64,detail)*(.24+.5*storm)*smoothstep(.28,.65,ripples);
  #ifdef CITY
  if(breaker.y>.001){
   float aeration=smoothstep(.57,1.04,breaker.y+(veil-.5)*.24);
   float lace=smoothstep(.18,.67,.47*detail+.53*ripples);
   vec3 body=mix(vec3(.008,.102,.15),vec3(.09,.69,.64),.25+.7*breaker.y);
   water=mix(water,body*(.65+.43*n.y),.82*smoothstep(.03,.61,breaker.y));
   foam+=aeration*(.35+.76*lace)+.23*breaker.y*lace;
  }
  float upstream=texture2D(field,uv+flow*.47/span).r;
  float impact=smoothstep(.02,.14,upstream-contact.r);
  foam*=.54+impact*(.82+storm);
  float crest=smoothstep(.11,.38,chop/max(.001,swell));
  foam+=crest*smoothstep(.42,.81,veil*.45+detail*.55)*(.28+storm*.6);
  if(cyclone>.0){
   float streak=noise(drift*vec2(.54,6.)+vec2(-time*3.,.18*time));
   foam+=cyclone*smoothstep(.57,.94,streak)*(.17+.5*detail);
  }
  float bubbles=smoothstep(.18,.84,detail*.63+ripples*.37);
  foam+=contact.g*(.15+1.14*bubbles)+contact.a*detail+splash;
  // Wash back from a hull, strongest on the windward face.
  float wash=sin(14.*dist-time*3.1+veil*3.+detail*.72);
  foam+=smoothstep(2.03,2.25,dist)*(1.-smoothstep(2.25,3.36,dist))*
        smoothstep(.44,.94,wash)*bubbles*(.17+.54*impact+.27*storm);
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
  float shallows=clamp(.27+contact.r*.58+veil*.21-storm*.24,0.,.8);
  float turbidity=.82+storm*.58+mist*.22;
  float transmission=shallows*(1.-fres)*(1.-breaker.y);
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
    vec3 extinction=exp(-vec3(.67,.295,.22)*depth*turbidity);
    float caustic=1.-smoothstep(.01,.085,abs(noise(q*2.7+gradient*.81+time*.29)-.5));
    bottom*=1.+.27*caustic*(1.-storm)*(1.-night);
    water=mix(water,bottom,(1.-breaker.y)*extinction*(1.-fres)*.86*(1.-clamp(foam,0.,1.)));
    transmission=0.;
   }
   if(optics>1.5){
    vec4 mirror=mirrorVP*vec4(q.x,0.,q.y,1.);
    vec2 sampleUV=.5+.5*mirror.xy/mirror.w+bend*1.6;
    vec4 reflectedColor=texture2D(reflected,sampleUV);
    vec3 silver=pow(max(reflectedColor.rgb,vec3(0.)),vec3(.4545));
    float clearWater=1.-clamp(foam+rain*.26,0.,1.);
    water=mix(water,silver,reflectedColor.a*(.26+.66*fres)*(1.-storm*.53)*clearWater);
   }
  }
  // Thin floes form mostly in the open water. Vessel wakes split the ice.
  if(ice>.01){
   vec2 frozen=(q-flow*time*.032)*.61;
   float sheet=.76*noise(frozen)+.24*noise(frozen*2.7+detail*.12);
   float rim=sheet-.96+.54*ice-.93*contact.r-.66*contact.g;
   float coverage=smoothstep(-.035,.035,rim);
   vec3 frost=mix(vec3(.94,.99,1.),vec3(.55,.78,.85),smoothstep(.0,.13,rim));
   water=mix(water,frost*light*(.89+.15*detail),coverage*.93);
   transmission*=1.-coverage;
  }
  water+=vec3(.54,.72,1.)*flash*(.42+.67*pow(max(0.,ray.y),5.)+.35*breaker.y);
  opacity=mix(1.-transmission*(1.-clamp(foam,0.,1.)),.13,dive);
  #else
  water=mix(water,vec3(.042,.157,.186),smoothstep(8.,23.,length(q)));
  #endif
  gl_FragColor=vec4(water,opacity);
 }`})
 const surface=new T.Mesh(geo,material)
 if(city){
  surface.advanceWave=propagation(uniforms)
  material.addEventListener('dispose',()=>uniforms.shield.value.dispose())
  let ready=false
  surface.climate=(weather,dt,still)=>{
   const wind=weather.wind??Math.PI/2
   const turn=wind-uniforms.wind.value
   const blend=still||!ready||dt>1?1:1-Math.exp(-1.32*Math.max(0,dt))
   uniforms.wind.value+=Math.atan2(Math.sin(turn),Math.cos(turn))*blend
   uniforms.ice.value+=((weather.ice||0)-uniforms.ice.value)*blend
   const rain=weather.rain??(weather.hurricane?1:Math.max(0,((weather.swell||0)-3)/3))
   const wet=still?0:Math.min(1,Math.max(0,rain))*(1-uniforms.ice.value)
   uniforms.rain.value+=(wet-uniforms.rain.value)*blend
   uniforms.swell.value*=1-.68*uniforms.ice.value
   uniforms.surge.value*=1-.45*uniforms.ice.value
   ready=true
  }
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
