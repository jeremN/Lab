// Reconstruct the flight plane from the same model calls as the tactical view.
export function flightCamera(T,renderer,canvas,hullMaterial,geometry,flare){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.08,180)
 const sun=new T.DirectionalLight(0xffefd6,4)
 const fill=new T.HemisphereLight(0xd0eeff,0xd78f66,.8)
 const bounce=new T.PointLight(0x79deff,14,9,2)
 scene.add(sun,fill,bounce)
 sun.position.set(6,5,-4)
 const geometries=new Map(),pool=[],material=hullMaterial.clone()
 material.onBeforeCompile=hullMaterial.onBeforeCompile
 const lamps=[0,1].map(()=>{const s=new T.Sprite(flare.clone());scene.add(s);return s})
 // Integrate an animated field along each viewing ray on the far plane.
 const cloud=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  uniforms:{basis:{value:new T.Matrix3()},origin:{value:new T.Vector3()},lens:{value:new T.Vector2()},steps:{value:12},clock:{value:0}},
  vertexShader:`varying vec2 screen;
  void main(){screen=position.xy;gl_Position=vec4(screen,.99999,1.);}`,
  fragmentShader:`uniform mat3 basis;
  uniform vec3 origin;
  uniform vec2 lens;
  uniform float clock;
  uniform int steps;
  varying vec2 screen;
  void main(){
   vec3 ray=basis*normalize(vec3(screen*lens,-1.));
   vec4 gas=vec4(0.);
   float ds=24./float(steps);
   for(int i=0;i<24;i++){
    if(i>=steps)break;
    vec3 p=(origin+ray*(3.+ds*(float(i)+.5)))*.21;
    vec3 q=p+sin(p.yzx+clock*.06)*.81;
    float f=dot(sin(q.xyz*1.6),cos(q.zxy*.97))+.31*dot(sin(q*4.),cos(q.yzx*3.1));
    float a=smoothstep(.35,2.4,f)*ds*.098;
    vec3 c=mix(vec3(.20,.42,.71),vec3(.86,.43,.58),.5+.5*sin(p.z+p.y));
    gas+=(1.-gas.a)*vec4(c*a,a);
   }
   gl_FragColor=vec4(gas.rgb/max(gas.a,.001),gas.a);
  }`
 }))
 cloud.frustumCulled=false;cloud.renderOrder=-2;scene.add(cloud)
 const focus=new T.Vector3(),eye=new T.Vector3()
 let previous=0,width,height,res
 return ({calls,player,angle,light,env,time,position,sector,exposure,follow,quality,near,zoom,depth})=>{
  scene.environment=env
  const ratio=Math.min(devicePixelRatio,Math.sqrt((quality>.8?2100000:840000)/innerWidth/innerHeight))
  if(width!==innerWidth||height!==innerHeight||res!==ratio){
   width=innerWidth;height=innerHeight;res=ratio
   camera.aspect=width/height
   renderer.setPixelRatio(ratio);renderer.setSize(width,height,false)
  }
  camera.fov=45/zoom;camera.updateProjectionMatrix()
  let count=0,best=9
  for(const [data,x,z,a,r] of calls){
   const hero=data===player
   if(!hero&&r<.18&&quality<.92)continue
   if(!geometries.has(data))geometries.set(data,geometry(data))
   const geo=geometries.get(data)
   let o=pool[count++]
   if(!o){o=new T.Mesh(geo,material);scene.add(o);pool.push(o)}
   o.geometry=geo
   o.visible=true;o.scale.setScalar(r)
   o.position.set(x,data.layer?-2.6:0,z)
   o.rotation.set(-Math.PI/2,-a,0,'YXZ')
   if(hero){
    lamps.forEach((lamp,i)=>{
     lamp.position.set(-1.69*r,(i?1:-1)*angle.span*r,0).applyQuaternion(o.quaternion)
     lamp.scale.setScalar((.64+angle.thrust*.63)*r);lamp.material.opacity=1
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
  const pitch=follow?.31+near*.49:angle.pitch
  const d=(follow?6.6+near*4:angle.distance)*Math.max(1,.82/camera.aspect)
  eye.set(Math.sin(yaw)*Math.cos(pitch)*d,Math.sin(pitch)*d,Math.cos(yaw)*Math.cos(pitch)*d)
  if(!follow){eye.x+=angle.x;eye.y+=angle.y;eye.z+=angle.z}
  const now=performance.now()
  camera.position.lerp(eye,now-previous>300||!follow?1:1-Math.exp((previous-now)/95))
  previous=now
  focus.set(follow?1.7*Math.cos(angle.a):0,.12,follow?1.7*Math.sin(angle.a):0)
  if(!follow)focus.set(angle.x,angle.y,angle.z)
  camera.lookAt(focus)
  cloud.visible=sector==='nebula'
  if(cloud.visible){
   camera.updateMatrixWorld()
   const u=cloud.material.uniforms
   u.clock.value=time;u.steps.value=quality<.76?8:quality>.94?24:14
   u.origin.value.set(position.x,0,position.y).add(camera.position)
   u.basis.value.setFromMatrix4(camera.matrixWorld)
   u.lens.value.set(camera.aspect,1).multiplyScalar(Math.tan(Math.PI*camera.fov/360))
  }
  // During a still capture blur the distant layer, then draw the focused ship.
  if(depth>0){
   const far=pool.slice(0,count).filter(o=>o.position.length()>3.5)
   for(let i=0;i<count;i++)pool[i].visible=false
   far.forEach(o=>o.visible=true);lamps.forEach(o=>o.visible=false)
   renderer.render(scene,camera)
   const bg=document.createElement('canvas')
   bg.width=canvas.width;bg.height=canvas.height
   const c=bg.getContext('2d')
   c.filter='blur('+depth+'px)';c.drawImage(canvas,0,0)
   for(let i=0;i<count;i++)pool[i].visible=true
   far.forEach(o=>o.visible=false);lamps.forEach(o=>o.visible=true)
   renderer.render(scene,camera)
   c.filter='none';c.drawImage(canvas,0,0)
   return bg
  }
  renderer.render(scene,camera)
  return canvas
 }
}
