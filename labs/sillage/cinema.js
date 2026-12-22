import {titan} from './titan.js'
import {metricScale,approach,metres} from './distances.js'
import {rushes} from './rushes.js'
import {mineralFinish,paintedFinish,plated} from './decors.js'
import {turbulence} from './front.js'
import {syncRig} from './mechanics.js'
// Reconstruct the flight plane from the same model calls as the tactical view.
export function flightCamera(T,renderer,canvas,hullMaterial,geometry,flare){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.04,380)
 const haze=new T.FogExp2(0x243452,.0085)
 const sun=new T.DirectionalLight(0xffefd6,4)
 const fill=new T.HemisphereLight(0xd0eeff,0xd78f66,.8)
 const bounce=new T.PointLight(0x79deff,14,9,2)
 scene.add(sun,fill,bounce)
 sun.position.set(6,5,-4)
 const geometries=new Map(),pool=[],material=hullMaterial.clone()
 material.onBeforeCompile=hullMaterial.onBeforeCompile
 // Rivals and rocks share neither player damage nor its hull atlas.
 const mineral=mineralFinish(T),finishes=new Map()
 function surface(data){
  if(data.mineral)return mineral
  if(!plated.includes(data.decor))return intact
  if(!finishes.has(data.decor))finishes.set(data.decor,paintedFinish(T,data.decor,1024))
  return finishes.get(data.decor)
 }
 const intact=material.clone()
 intact.onBeforeCompile=shader=>{
  hullMaterial.onBeforeCompile(shader)
  shader.uniforms.condition={value:0}
  shader.vertexShader=shader.vertexShader.replace('plateUV=uv;', 'plateUV=vec2(-1.);')
 }
 const lamps=[0,1,2,3].map(()=>{const s=new T.Sprite(flare.clone());scene.add(s);return s})
 const drawRushes=rushes(T,scene,flare)
 // Integrate an animated field along each viewing ray on the far plane.
 const still=matchMedia('(prefers-reduced-motion: reduce)')
 function volume(){
  const noise=turbulence(),bytes=new Uint8Array(64**3)
  for(let z=0;z<64;z++)for(let y=0;y<64;y++)for(let x=0;x<64;x++){
   const a=noise[y*1024+x*4],b=noise[z*1024+y*4],c=noise[x*1024+z*4]
   bytes[x+y*64+z*4096]=Math.max(0,Math.min(255,128+91*(a+b+c)))
  }
  const tex=new T.Data3DTexture(bytes,64,64,64)
  tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter
  tex.wrapR=tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.needsUpdate=true
  return tex
 }
 const cloud=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{dust:{value:null},basis:{value:new T.Matrix3()},origin:{value:new T.Vector3()},lens:{value:new T.Vector2()},veil:{value:1},steps:{value:12},clock:{value:0}},
  vertexShader:`varying vec2 screen;
  void main(){screen=position.xy;gl_Position=vec4(screen,.99999,1.);}`,
  fragmentShader:`uniform mat3 basis;
  uniform highp sampler3D dust;
  uniform vec3 origin;
  uniform vec2 lens;
  uniform float clock,veil;
  uniform int steps;
  varying vec2 screen;
  void main(){
   vec3 ray=basis*normalize(vec3(screen*lens,-1.));
   vec4 gas=vec4(0.);
   float ds=mix(85.,26.,veil)/float(steps);
   vec3 sunDir=normalize(vec3(6.,5.,-4.));
   float phase=.66+1.65*pow(max(dot(ray,sunDir),0.),6.);
   for(int i=0;i<32;i++){
    if(i>=steps||gas.a>.97)break;
    vec3 p=(origin+ray*(3.+ds*(float(i)+.5)))*mix(.007,.023,veil);
    p+=vec3(.0015,0.,-.0012)*clock;
    float base=texture(dust,p).r;
    float detail=texture(dust,p.zxy*2.83+vec3(.3,clock*.002,.2)).r;
    float rho=smoothstep(.33,.86,base*.76+.24*detail);
    if(rho<.01)continue;
    float cover=texture(dust,p+sunDir*.064).r;
    float edge=clamp(.65+2.7*(base-cover),.08,1.35);
    float a=1.-exp(-rho*ds*mix(.006,.112,veil));
    vec3 c=mix(vec3(.056,.16,.29),vec3(.35,.085,.16),detail);
    c+=vec3(.31,.63,.79)*edge*phase;
    gas+=(1.-gas.a)*vec4(c*a,a);
   }
   float mu=max(dot(ray,normalize(vec3(1.,.04,-.23))),0.);
   float halo=.23*pow(mu,14.)+.62*pow(mu,180.)+1.6*pow(mu,6800.);
   vec3 light=vec3(1.,.77,.45)*halo*(1.-gas.a);
   float alpha=min(1.,gas.a+halo);
   gl_FragColor=vec4((gas.rgb+light)/max(alpha,.001),alpha);
  }`
 }))
 cloud.frustumCulled=false;cloud.renderOrder=-2;scene.add(cloud)
 const focus=new T.Vector3(),eye=new T.Vector3()
 let previous=0,width,height,res,works,loading,startTime=0,lastTour
 return ({calls,length,tug,tour,player,angle,light,env,time,position,sector,exposure,follow,quality,near,zoom,depth,recording,framing})=>{
  const atYard=sector==='yard'&&!!length
  if(atYard&&loading===undefined){
   loading=titan(T,quality<.85||innerWidth<700).then(asset=>{
    works=asset;scene.add(asset.yard);asset.yard.visible=false
   }).catch(error=>{console.warn('Titan',error);loading=false})
  }
  let elapsed=0
  if(works){
   if(atYard&&(!works.yard.visible||tour&&!lastTour||time<startTime))startTime=time
   lastTour=tour
   works.yard.visible=atYard
   if(atYard){
    elapsed=Math.max(0,time-startTime)
    works.animate(position,elapsed)
   }
  }
  const showTour=atYard&&works&&tour
  if(showTour){
   calls=[]
   lamps.forEach(o=>o.visible=false)
  }
  if(atYard&&works&&tug){
   // Harbour tugs clear the catapult before thrust. Positions are relative
   // to the berth, so changing camera does not move the escort.
   const origin=works.yard.position
   const release=Math.min(1,Math.max(0,(elapsed-2)/5))
   const separation=release*release*(3-2*release)
   for(const side of [-1,1]){
    const x=origin.x+8+side*(3.25+3*separation)
    const z=origin.z-2+side*(3.6+separation*2.7)
    const altitude=-5.6+separation*1.1+.08*Math.sin(elapsed+side)
    calls.push([tug,x,z,side>0?-.3:Math.PI-.3,32,altitude,true])
   }
  }
  scene.environment=env
  scene.fog=length?haze:null
  drawRushes(recording)
  const ratio=Math.min(devicePixelRatio,Math.sqrt((quality>.8?2100000:840000)/innerWidth/innerHeight))
  if(width!==innerWidth||height!==innerHeight||res!==ratio){
   width=innerWidth;height=innerHeight;res=ratio
   camera.aspect=width/height
   renderer.setPixelRatio(ratio);renderer.setSize(width,height,false)
  }
  camera.fov=45/zoom;camera.updateProjectionMatrix()
  let count=0,best=9
  for(const [data,x,z,a,size,alt,metric] of calls){
   const hero=data===player
   if(!metric&&!hero&&size<.18&&quality<.92)continue
   if(!geometries.has(data))geometries.set(data,geometry(data))
   const geo=geometries.get(data)
   if(metric&&!geo.boundingBox)geo.computeBoundingBox()
   const r=metric?metricScale(size,geo.boundingBox.max.x-geo.boundingBox.min.x):size
   if(hero||data.rig?.habitat)syncRig(data,geo)
   let o=pool[count++]
   if(!o){o=new T.Mesh(geo,material);scene.add(o);pool.push(o)}
   o.geometry=geo;o.material=hero?material:surface(data)
   o.visible=true;o.scale.setScalar(r)
   o.position.set(x,alt??(data.layer?-2.6:0),z)
   o.rotation.set(-Math.PI/2,-a,0,'YXZ')
   if(hero){
    lamps.forEach((lamp,i)=>{
     lamp.visible=i<2||data.authored==='flagship'
     lamp.position.set(-1.69*r,(i%2?1:-1)*(i<2?(data.rig?.fitting?.span??angle.span):.23)*r,0).applyQuaternion(o.quaternion)
     lamp.scale.setScalar((.64+angle.thrust*.63)*r*(i<2?1:.66));lamp.material.opacity=1
    })
   }else if(r>.5&&Math.hypot(x,z)<best){
    best=Math.hypot(x,z);bounce.position.copy(o.position);bounce.position.y+=1
   }
  }
  for(let i=count;i<pool.length;i++)pool[i].visible=false
  if(geometries.size>95){
   const used=new Set(calls.map(c=>c[0]))
   for(const [data,geo] of geometries)if(!used.has(data)){geo.dispose();geometries.delete(data)}
  }
  bounce.intensity=best===9?0:14
  fill.color.setRGB(.28+light[0],.36+light[1],.46+light[2])
  sun.intensity=1+5*Math.max(...light)
  renderer.toneMappingExposure=exposure*1.22
  const yaw=follow?-Math.PI/2-angle.a:angle.yaw
  const pitch=follow?(length ? .18:.31)+near*.49:angle.pitch
  const d=(follow?(length?approach(length):6.6)+near*4:angle.distance)*Math.max(1,.82/camera.aspect)
  eye.set(Math.sin(yaw)*Math.cos(pitch)*d,Math.sin(pitch)*d,Math.cos(yaw)*Math.cos(pitch)*d)
  if(!follow){eye.x+=angle.x;eye.y+=angle.y;eye.z+=angle.z}
  const now=performance.now()
  camera.position.lerp(eye,now-previous>300||!follow?1:1-Math.exp((previous-now)/95))
  previous=now
  const lead=length ? .43*length/metres:1.7
  focus.set(follow?lead*Math.cos(angle.a):0,.12,follow?lead*Math.sin(angle.a):0)
  if(!follow)focus.set(angle.x,angle.y,angle.z)
  if(framing){camera.position.set(...framing.eye);focus.set(...framing.look)}
  if(showTour){
   const f=Math.min(1,elapsed/19),aspect=Math.max(1,.88/camera.aspect)
   focus.copy(works.carrier.position).add(works.yard.position)
   camera.position.set(7.6-18*f,5.6-2*f,15.2+6*f).multiplyScalar(aspect).add(focus)
  }
  camera.lookAt(focus)
  cloud.visible=!!length||sector==='nebula'
  if(cloud.visible){
   camera.updateMatrixWorld()
   const u=cloud.material.uniforms
   u.dust.value??=volume()
   u.veil.value=sector==='nebula'?1:0
   u.clock.value=still.matches?0:time
   u.steps.value=quality<.76?6:quality>.94?(u.veil.value?32:16):10
   u.origin.value.set(position.x,0,position.y).add(camera.position)
   u.basis.value.setFromMatrix4(camera.matrixWorld)
   u.lens.value.set(camera.aspect,1).multiplyScalar(Math.tan(Math.PI*camera.fov/360))
  }
  // During a still capture blur the distant layer, then draw the focused ship.
  if(depth>0&&!showTour){
   const far=pool.slice(0,count).filter(o=>o.position.length()>3.5)
   for(let i=0;i<count;i++)pool[i].visible=false
   far.forEach(o=>o.visible=true);lamps.forEach(o=>o.visible=false)
   renderer.render(scene,camera)
   const bg=document.createElement('canvas')
   bg.width=canvas.width;bg.height=canvas.height
   const c=bg.getContext('2d')
   c.filter='blur('+depth+'px)';c.drawImage(canvas,0,0)
   for(let i=0;i<count;i++)pool[i].visible=true
   far.forEach(o=>o.visible=false);lamps.forEach((o,i)=>o.visible=i<2||player.authored==='flagship')
   if(works)works.yard.visible=false
   renderer.render(scene,camera)
   if(works)works.yard.visible=atYard
   c.filter='none';c.drawImage(canvas,0,0)
   return bg
  }
  renderer.render(scene,camera)
  return canvas
 }
}
