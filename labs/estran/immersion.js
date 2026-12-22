'use strict'
// Sky, water and wet sand share the same solar direction and twilight.
function horizon(){
 const u=water.material.uniforms
 const sky=new T.Mesh(new T.SphereGeometry(135,32,16),new T.ShaderMaterial({
  uniforms:u,side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;
   void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 ray;
   uniform vec3 solar;
   uniform float night,dusk,cloud,t;
   uniform bool simple;
   float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
   float haze(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   void main(){
    vec3 d=normalize(ray);
    float h=max(0.,d.y);
    float v=smoothstep(.0,.68,h);
    vec3 c=mix(vec3(1.,.945,.81),vec3(.12,.59,.86),sqrt(v));
    vec3 sunset=mix(vec3(1.,.64,.32),vec3(.93,.34,.36),smoothstep(.0,.23,h));
    sunset=mix(sunset,vec3(.24,.23,.55),smoothstep(.1,.59,h));
    c=mix(c,sunset,dusk);
    c=mix(c,mix(vec3(.18,.28,.5),vec3(.025,.046,.16),sqrt(v)),night);
    float r=distance(d,solar);
    c+=vec3(1.,.61,.2)*exp(-r*4.)*(.25+.68*dusk);
    c=mix(c,vec3(1.,.98,.8),1.-smoothstep(.043,.046,r));
    if(!simple){
     vec2 q=d.xz/(h+.13)*vec2(1.7,2.4)+t*.008;
     float f=.62*haze(q)+.26*haze(2.4*q)+.12*haze(5.2*q);
     float wisps=smoothstep(.46-.21*cloud,.79,f)*smoothstep(.005,.15,h);
     c=mix(c,mix(vec3(1.,.99,.91),vec3(1.,.75,.61),dusk)*(.98-.8*night),wisps*.72);
     c+=night*smoothstep(.998,1.,hash(floor(d.xz/(h+.35)*260.)))*smoothstep(.08,.38,h);
    }
    c=mix(c,vec3(.57,.66,.72)*(.99-.74*night),cloud*.82);
    gl_FragColor=vec4(mix(pow((max(c,vec3(0.))+.055)/1.055,vec3(2.4)),c/12.92,lessThanEqual(c,vec3(.04045))),1.);
    #include <colorspace_fragment>
   }`
 }))
 sky.renderOrder=-5;scene.add(sky)
 return (angle,elevation)=>{
  const v=u.solar.value
  v.set(-.69*sin(angle)-.3*elevation,elevation,-.75*sin(angle)+.12*elevation).normalize()
  sky.position.copy(camera.position)
  sky.visible=shoreView||pitch<.53
 }
}
// Soft contact at the feet of structures, baked only when the layout changes.
function sandContacts(){
 const attr=groundGeom.attributes.contact
 attr.array.fill(0)
 for(const o of objects){
  if(paths.includes(o.kind)||['tunnel','bridge','drawbridge'].includes(o.kind))continue
  const half=(o.len||0)*o.size*.5
  const radius=(half ? .55:o.kind==='tower'?1.18:.82)*o.size
  const limit=half+radius,cs=cos(o.angle),sn=sin(o.angle)
  const left=Math.max(0,Math.floor((o.x+8-limit)/step)),top=Math.max(0,Math.floor((o.z+8-limit)/step))
  for(let z=top;z<N&&z*step<=o.z+8+limit;z++)for(let x=left;x<N&&x*step<=o.x+8+limit;x++){
   const dx=x*step-8-o.x,dz=z*step-8-o.z
   const along=clamp(dx*cs-dz*sn,-half,half)
   const d2=((dx-along*cs)**2+(dz+along*sn)**2)/(radius*radius)
   if(d2<1)attr.array[z*N+x]=Math.max(attr.array[z*N+x],(1-d2)**2)
  }
 }
 attr.needsUpdate=true
}
function sandFilm(){
 groundGeom.setAttribute('submerged',waterDepth)
 groundGeom.setAttribute('contact',new T.BufferAttribute(new Float32Array(N*N),1))
 const film=new T.BufferAttribute(new Float32Array(N*N),1)
 groundGeom.setAttribute('film',film)
 sand.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float submerged,film,contact;varying float poolDepth,damp,shade;varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n poolDepth=submerged;damp=film;shade=contact;site=position;')
  const u=water.material.uniforms
  Object.assign(shader.uniforms,{tier:u.tier,solar:u.solar,twilight:u.dusk,dark:u.night})
  shader.fragmentShader='varying float poolDepth,damp,shade;varying vec3 site;uniform vec3 solar;uniform float twilight,dark,tier;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    if(tier>1.5){
     vec2 q=site.xz;
     float wind=q.y*29.+q.x*9.+2.8*sin(q.x*3.+q.y*2.)+sin(q.y*7.-q.x*5.);
     float fade=1.-smoothstep(.65,2.4,fwidth(wind));
     float ripple=(sin(wind)+.32*sin(wind*2.))*fade;
     float mottling=sin(q.x*4.+sin(q.y*6.))*sin(q.y*3.+q.x);
     diffuseColor.rgb*=vec3(.98,.94,.9)+vec3(.06,.085,.12)*mottling+.045*ripple;
     // Mottled sand and small dark inclusions stay attached to the bed
     // as the ripples above them shift the refracted view.
     if(poolDepth>.002){
      float wetBed=smoothstep(.002,.17,poolDepth);
      float mottledBed=sin(q.x*6.+1.9*sin(q.y*4.))*cos(q.y*5.+sin(q.x*5.));
      diffuseColor.rgb*=1.+wetBed*(.11*ripple+.22*mottledBed);
      vec2 cell=q*10.;
      vec2 id=floor(cell);
      vec3 rnd=fract(id.xyx*vec3(.113,.173,.147));
      rnd+=dot(rnd,rnd.yzx+31.7);
      rnd=fract((rnd.xxy+rnd.yzz)*rnd.zyx);
      vec2 local=fract(cell)-.25-.5*rnd.xy;
      float pebble=1.-smoothstep(.06,.18,length(local*vec2(.86,1.2)));
      float fleck=pebble*smoothstep(.83,.99,rnd.z)*wetBed;
      diffuseColor.rgb*=1.-fleck*.86;
     }
     if(tier>2.5){
      vec2 uv=q*62.;
      vec2 grid=floor(uv);
      vec3 seed=fract(grid.xyx*vec3(.1031,.11369,.13787));
      seed+=dot(seed,seed.yzx+19.19);
      vec2 grain=fract((seed.xx+seed.yz)*seed.zy);
      float fleck=1.-smoothstep(.11,.35,length(fract(uv)-.26-.48*grain));
      float detail=1.-smoothstep(.72,2.1,length(fwidth(uv)));
      diffuseColor.rgb*=1.+detail*fleck*(grain.x>.76 ? .63:grain.x<.19?-.52:0.);
     }
    }`)
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    if(tier>1.5){
     vec2 q=site.xz;
     float w=q.y*29.+q.x*9.+2.8*sin(q.x*3.+q.y*2.)+sin(q.y*7.-q.x*5.);
     float slope=(cos(w)+.45*cos(2.*w))*(1.-smoothstep(.65,2.4,fwidth(w)));
     normal=normalize(normal+mat3(viewMatrix)*vec3(.039,0.,.11)*slope*(1.-.6*damp));
    }`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.24,damp);')
   .replace('#include <opaque_fragment>',`
    vec3 viewRay=normalize(site-cameraPosition);
    float edgeLight=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
    vec3 surfaceNormal=inverseTransformDirection(normal,viewMatrix);
    float sunGlint=max(0.,dot(reflect(viewRay,surfaceNormal),solar));
    float shine=pow(sunGlint,mix(18.,76.,damp));
    if(tier>1.5){
     float band=smoothstep(.32,.68,damp)*(1.-smoothstep(.74,.97,damp));
     float flecks=sin(site.x*58.+sin(site.z*31.))*cos(site.z*38.);
     outgoingLight*=1.-band*(.115+.038*flecks);
     outgoingLight+=vec3(.39,.54,.67)*edgeLight*damp*damp*(1.-dark)*.24;
    }
    if(tier>1.5)outgoingLight*=1.-.48*shade;
    outgoingLight+=damp*(1.-dark)*(.28*edgeLight*mix(vec3(.53,.8,1.),vec3(1.,.48,.23),twilight)+shine*vec3(.68,.35,.11));
    #include <opaque_fragment>`)
 }
 return film
}
// The beach view keeps its own orbit. Closing it restores the editing camera.
let shoreView=false,shoreRange=9,tilt=.12,previousView
function shoreCamera(){
 const x=centerX+shoreRange*sin(yaw),z=centerZ+shoreRange*cos(yaw)
 let surface=sea.level
 if(Math.abs(x)<8&&Math.abs(z)<8-sea.margin*step)surface=height(x,z)+height(x,z,sea.depth)
 else if(board)surface=0
 const y=surface+Number($('#eyeHeight').value)/100
 camera.position.set(x,y,z)
 camera.lookAt(x-sin(yaw),y+Math.tan(tilt),z-cos(yaw))
 camera.updateMatrixWorld()
}
function beachMode(on){
 if(on===shoreView||action)return
 shoreView=on
 if(on){
  previousView={yaw,centerX,centerZ,tool}
  centerX=centerZ=0
  shoreRange=camera.aspect<.8?19:12
  tilt=camera.aspect<.8?.08:.11
  choose('orbit')
 }else{
  yaw=previousView.yaw;centerX=previousView.centerX;centerZ=previousView.centerZ
  choose(previousView.tool)
 }
 document.body.classList.toggle('shore',on)
 $('#eye').setAttribute('aria-pressed',String(on))
 cameraView()
}
function installView(){
 $('#eye').onclick=()=>beachMode(!shoreView)
 $('#leaveShore').onclick=()=>beachMode(false)
 $('#eyeHeight').oninput=cameraView
 $('#sunset').onclick=()=>{
  $('#weather').value='clear'
  $('#hour').value=1058
  $('#hour').oninput()
  yaw=camera.aspect<.8?.63:.44;cameraView()
 }
}

// Weight shallow water by distance, in the camera's horizontal stereo basis.
// The nearest running spring has a separate, higher-frequency stream.
function shoreMix(){
 const eye=camera.position,rightX=cos(yaw),rightZ=-sin(yaw)
 let sum=0,balance=0,nearest=Infinity,streamPan=0,streamGain=0
 for(let row=sea.margin+1;row<N-sea.margin-1;row+=4){
  for(let col=1;col<N-1;col+=4){
   const i=row*N+col,d=sea.depth[i]
   if(d<.003||d>.42)continue
   const x=verts.getX(i)-eye.x,z=verts.getZ(i)-eye.z
   const weight=1/(.4+x*x+z*z)
   sum+=weight
   balance+=weight*(x*rightX+z*rightZ)*Math.sqrt(weight)
  }
 }
 for(const s of sea.sources){
  if(sea.blocked[s.i])continue
  const x=verts.getX(s.i)-eye.x,z=verts.getZ(s.i)-eye.z
  const distance=hypot(x,z,height(verts.getX(s.i),verts.getZ(s.i))-eye.y)
  if(distance>=nearest)continue
  nearest=distance
  streamPan=clamp((x*rightX+z*rightZ)*.34,-.94,.94)
  streamGain=(.23+2*s.rate)/(1+.095*distance)
 }
 return {surfPan:sum?clamp(balance/sum*1.7,-.85,.85):0,surfGain:Math.min(1,.17*sum),streamPan,streamGain}
}

// Perspective version of the contact shadows and selective focus in Clairière.
// Keep a single depth target, only while the Ultra profile is in use.
function beachLens(){
 let target
 const {bedView,pixelSize}=water.material.uniforms
 const origin=new T.Vector2()
 // Capture opaque geometry and submerged fish just before the transparent
 // water draw. A framebuffer copy needs a single-sample color attachment.
 water.onBeforeRender=()=>{
  if(target&&renderer.getRenderTarget()===target)renderer.copyFramebufferToTexture(origin,bedView.value)
 }
 const pass=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const u={photo:{value:null},depthMap:{value:null},pixel:{value:new T.Vector2()},focus:{value:12},aperture:{value:1},projectionScale:{value:1}}
 const lens=new T.ShaderMaterial({
  uniforms:u,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 st;
   void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 st;
   uniform sampler2D photo,depthMap;
   uniform vec2 pixel;
   uniform float aperture,focus,projectionScale;
   float depth(vec2 p){return 18./(180.-texture2D(depthMap,p).r*179.9);}
   float shade(float d,float r){
    return clamp(d/r,-1.,1.)*(1.-smoothstep(.22,.86,abs(d)));
   }
   void main(){
    float z=depth(st);
    float blur=min(1.,aperture*smoothstep(.15,.55,abs(z-focus)/focus));
    vec3 col=texture2D(photo,st).rgb;
    // Smooth only contrasting silhouettes in the single-sample lens.
    float contrast=length(fwidth(col));
    if(contrast>.16&&blur<.5){
     vec2 offset=pixel*.46;
     vec3 nearColor=texture2D(photo,st+offset).rgb+texture2D(photo,st-offset).rgb
                   +texture2D(photo,st+vec2(offset.x,-offset.y)).rgb+texture2D(photo,st+vec2(-offset.x,offset.y)).rgb;
     col=mix(col,nearColor*.25,.53*smoothstep(.16,.67,contrast));
    }
    float occlusion=0.;
    vec3 sum=vec3(0.);
    vec2 axis=vec2(1.,0.);
    for(int i=0;i<8;i++){
     float r=.032+float(i)*.026;
     vec2 offset=axis*pixel*clamp(r*projectionScale/z,1.3,36.);
     float d=z-depth(st+offset),e=z-depth(st-offset);
     occlusion+=max(0.,shade(d,r)+shade(e,r)-.085);
     if(blur>.01)sum+=texture2D(photo,st+axis*pixel*(.7+blur*4.)*(.46+.09*float(i))).rgb;
     axis=mat2(-.737,.675,-.675,-.737)*axis;
    }
    if(blur>.01)col=mix(col,sum*.125,.85*blur);
    col*=1.-min(.47,occlusion*.084)*vec3(1.,.92,.8);
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
   }`
 })
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),lens))
 return ()=>{
  const active=(graphics.level===3||window.cameraNext?.exporting)&&renderer.capabilities.isWebGL2
  const w=canvas.width,h=canvas.height
  if(target&&(!active||target.width!==w||target.height!==h)){
   bedView.value.dispose();bedView.value=null;pixelSize.value.set(0,0)
   target.dispose();target=null;u.photo.value=u.depthMap.value=null
  }
  if(window.cameraNext)water.material.depthWrite=!!active
  if(!active)return renderer.render(scene,camera)
  if(!target){
   target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h)})
   bedView.value=new T.FramebufferTexture(w,h)
   bedView.value.minFilter=bedView.value.magFilter=T.LinearFilter
   pixelSize.value.set(1/w,1/h)
   u.photo.value=target.texture;u.depthMap.value=target.depthTexture
   u.pixel.value.set(1/w,1/h)
  }
  u.projectionScale.value=.5*h*camera.projectionMatrix.elements[5]
  u.focus.value=shoreView?Math.max(1,shoreRange):distance*Math.max(1,.98/camera.aspect)
  u.aperture.value=window.cameraNext?.exporting?cameraNext.blur:1
  if(window.cameraNext?.exporting)u.focus.value=Math.max(.5,u.focus.value+cameraNext.focus)
  renderer.setRenderTarget(target)
  renderer.render(scene,camera)
  renderer.setRenderTarget(null)
  renderer.render(pass,eye)
 }
}
