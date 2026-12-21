'use strict'
const surfNext=(()=>{
 const count=920,xyz=new Float32Array(count*3),velocity=new Float32Array(count*3),age=new Float32Array(count)
 const geometry=new T.BufferGeometry(),attr=new T.BufferAttribute(xyz,3)
 geometry.setAttribute('position',attr)
 const spray=new T.Points(geometry,new T.PointsMaterial({color:0xf2ffff,transparent:true,opacity:.76,size:.026,depthWrite:false}))
 spray.frustumCulled=false;spray.visible=false;scene.add(spray)
 const advected=new Float32Array(N*N),trail=new Float32Array(N*N)
 // One sheet per spilling edge. Flux sign selects the upstream cell.
 const strips=new T.BufferGeometry(),positions=new T.BufferAttribute(new Float32Array(320*6*3),3)
 strips.setAttribute('position',positions);strips.setDrawRange(0,0)
 const falls=new T.Mesh(strips,new T.MeshBasicMaterial({color:0xb5f8ee,opacity:.63,transparent:true,side:T.DoubleSide,depthWrite:false}))
 falls.frustumCulled=false;scene.add(falls)
 let cursor=0,used=0
 function spillEdge(i,k,q){
  if(used>=positions.count||Math.abs(q)<.001||sea.blocked[i]||sea.blocked[i+k])return
  const a=q>0?i:i+k,b=q>0?i+k:i
  const top=heights[a]+sea.depth[a],bottom=heights[b]+sea.depth[b]
  if(top-bottom<.125||sea.depth[a]<.003)return
  const side=Math.sign(q),dx=k===1?side:0,dz=k===N?side:0
  const x=a%N*step-8,z=Math.floor(a/N)*step-8
  const width=Math.min(.052,.012+Math.abs(q)*3)
  for(const [low,s] of [[0,-1],[0,1],[1,-1],[1,-1],[0,1],[1,1]]){
   const f=low?.116:.012
   positions.setXYZ(used++,x+dx*f+s*width*dz,low?bottom+.012:top+.015,z+dz*f-s*width*dx)
  }
  froth.array[b]=Math.max(.82,froth.array[b])
 }

 function breakers(dt){
  rollers.reset()
  used=0
  if(graphics.level>0)for(let i=N*(sea.margin+1);i<N*(N-sea.margin-1);i++){
   if(i%N===N-1)continue
   spillEdge(i,1,sea.east[i]);spillEdge(i,N,sea.south[i])
  }
  strips.setDrawRange(0,used);falls.visible=used>0
  if(used)positions.needsUpdate=true
  advected.set(froth.array)
  const decay=LabSwell.propagate(1,dt,1.35)
  if(sea.waveTime===0&&!sea.pulse)trail.fill(0)
  const limit=graphics.level===3?144:54
  let spawned=0
  for(let i=(sea.margin+1)*N+1;i<advected.length-(sea.margin+1)*N-1;i++){
   const h=sea.depth[i]
   if(h<.004||i%N===0||i%N===N-1)continue
   const x=i%N*step-8,z=Math.floor(i/N)*step-8
   const u=sea.east[i],v=sea.south[i],speed=hypot(u,v)
   const rise=(h-swellShape.getW(i))/dt
   const steep=hypot(swellShape.getX(i),swellShape.getY(i))
   const spill=clamp(speed*33+rise*.24-.14,0,1)*clamp(steep*2+.24-h*.52,0,1)
   const curl=(sea.south[i+1]-sea.south[i-1]-sea.east[i+N]+sea.east[i-N])
   const bank=(sea.blocked[i+1]-sea.blocked[i-1])*u+(sea.blocked[i+N]-sea.blocked[i-N])*v
   const mix=clamp(curl*12+bank*15,-.78,.78)
   const incoming=height(x-clamp((u-v*mix)*dt*35,-.16,.16),z-clamp((v+u*mix)*dt*35,-.16,.16),advected)
   trail[i]=Math.max(trail[i]*decay,clamp(Math.abs(curl)*7+Math.abs(bank)*23,0,1))
   const reflux=Math.max(0,-rise)*steep*clamp(1-h/.42,0,1)
   const foam=Math.min(.83,.57*trail[i]+.37*reflux)
   froth.array[i]=Math.max(advected[i],foam,spill,incoming*.78+previousWave.getZ(i)*.22-dt*.17,previousWave.getZ(i)-dt*(.24+h*.33))
   rollers.add(i,x,z,h,u,v,speed,spill)
   if(spill<.38||graphics.level<1||spawned>=limit||Math.random()>.31)continue
   const k=cursor++%count,j=3*k
   xyz[j]=x;xyz[j+1]=heights[i]+h+.03;xyz[j+2]=z
   velocity[j]=clamp(u*19,-1.7,1.7)+Math.random()-.5
   velocity[j+1]=.4+spill*(1.12+Math.random()*1.34)
   velocity[j+2]=clamp(v*19,-1.7,1.7)+Math.random()-.5
   age[k]=.75;spawned++
  }
  rollers.end()
 }
 const reflected=new T.PerspectiveCamera(),projection=new T.Matrix4()
 const u=water.material.uniforms
 Object.assign(u,{worldMirror:{value:null},reflectionPV:{value:projection},mirrorGain:{value:0}})
 water.material.fragmentShader='uniform sampler2D worldMirror;uniform mat4 reflectionPV;uniform float mirrorGain;\n'+water.material.fragmentShader.replace('float gleam=',`
 if(mirrorGain>0.&&depth>.012){
  vec4 proj=reflectionPV*vec4(p.x,seaLevelNext,p.y,1.);
  vec2 coord=proj.xy/proj.w*.5+.5+vec2(.035,.06)*slope;
  vec2 border=min(coord,1.-coord);
  float mask=smoothstep(.0,.08,min(border.x,border.y));
  vec3 reflected=texture2D(worldMirror,coord).rgb;
  c=mix(c,sqrt(max(reflected,vec3(0.))),mirrorGain*mask*(.19+.57*fresnel)*(1.-surf*.62));
 }
 float gleam=`.replace('seaLevelNext','surfaceY'))
 water.material.vertexShader=water.material.vertexShader.replace('tidal=ocean;',`
  tidal=ocean;
  // The perimeter triangles extend to the horizon. Keep the pressure
  // front and foam on the physical part of the mesh.
  float zone=1.-ocean*smoothstep(7.05,7.88,max(abs(p.x),abs(p.y)));
  tilt*=zone;surf*=zone;flow*=zone;drift*=zone;
  surfaceY=mix(seaLevel,surfaceY,zone);
 `).replace('depth+=lift;',`
  float secondary=sin(dot(p,vec2(8.7,4.55))+t*3.2+sin(3.1*p.y-t*.6));
  float returnWave=sin(dot(p,vec2(-4.3,9.3))-t*3.45);
  lift+=(.009*secondary+.012*returnWave)*zone*smoothstep(.03,.24,depth);
  float roller=smoothstep(.006,.055,flow)*surf*(1.-smoothstep(.06,.68,depth));
  lift+=roller*.079;
  depth+=lift;`).replace('vec4(position.x,surfaceY+lift,position.z,1.)','vec4(position.x+drift.x*.064*roller,surfaceY+lift,position.z+drift.y*.064*roller,1.)')
 const wet=sand.onBeforeCompile
 sand.onBeforeCompile=shader=>{
  wet(shader)
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
   float filmLight=damp*damp*(1.-dark);
   outgoingLight*=1.-.15*filmLight;
   outgoingLight+=filmLight*vec3(.51,.76,.91)*(.17*edgeLight+.13*shine);
   #include <opaque_fragment>`)
 }
 sand.needsUpdate=true
 let target,last=-1
 const look=new T.Vector3(),clip=new T.Plane(new T.Vector3(0,1,0),0)
 function reflect(){
  if(graphics.level<2||graphics.eco||camera.position.y<sea.level+.06){
   target?.dispose();target=null;u.worldMirror.value=null;u.mirrorGain.value=0;return
  }
  const w=board?(graphics.level===3?448:256):graphics.level===3?640:384,h=Math.min(768,Math.round(w/camera.aspect))
  if(target&&elapsed-last<(graphics.level===3?.085:.19))return
  last=elapsed
  target??=new T.WebGLRenderTarget(w,h)
  target.setSize(w,h)
  reflected.copy(camera);camera.getWorldDirection(look);look.add(camera.position)
  reflected.position.y=2*sea.level-camera.position.y;look.y=2*sea.level-look.y
  reflected.up.set(0,-1,0);reflected.lookAt(look);reflected.updateMatrixWorld()
  projection.multiplyMatrices(reflected.projectionMatrix,reflected.matrixWorldInverse)
  const planes=renderer.clippingPlanes,visible=spray.visible,oldTarget=renderer.getRenderTarget()
  water.visible=spray.visible=false;clip.constant=-sea.level
  try{
   renderer.clippingPlanes=[clip];renderer.setRenderTarget(target);renderer.render(scene,reflected)
  }finally{
   renderer.setRenderTarget(oldTarget);renderer.clippingPlanes=planes;water.visible=true;spray.visible=visible
  }
  u.worldMirror.value=target.texture;u.mirrorGain.value=graphics.level===3?.88:.63
 }
 function animate(dt){
  let active=0
  for(let k=0;k<count;k++){
   const j=k*3
   if(age[k]<=0){xyz[j+1]=-100;continue}
   age[k]-=dt;velocity[j+1]-=dt*7.9
   xyz[j]+=velocity[j]*dt;xyz[j+1]+=velocity[j+1]*dt;xyz[j+2]+=velocity[j+2]*dt
   if(xyz[j+1]<height(xyz[j],xyz[j+2])+height(xyz[j],xyz[j+2],sea.depth))age[k]=0
   active++
  }
  attr.needsUpdate=true;spray.visible=active>0
  reflect()
 }
 return {breakers,animate}
})()
