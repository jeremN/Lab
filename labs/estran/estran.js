'use strict'
const T=THREE,$=s=>document.querySelector(s),canvas=$('canvas')
const PI=Math.PI,TAU=2*PI,{sin,cos,hypot}=Math
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b))
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})}
catch(error){$('#error').hidden=false;throw error}
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.1,180)
scene.background=new T.Color(0x219eaf)
scene.fog=new T.FogExp2(0xa6eae2,.009)
const skyLight=new T.HemisphereLight(0xfff8ea,0xe5c6b7,1.82)
scene.add(skyLight)
const sun=new T.DirectionalLight(0xffedcd,2.38)
sun.position.set(-7,10,3);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.1,far:36})
sun.shadow.mapSize.set(1536,1536)
sun.shadow.normalBias=.018;sun.shadow.bias=-.00025
scene.add(sun)
let randomState=67
function random(){randomState=(Math.imul(randomState,1664525)+1013904223)>>>0;return randomState/4294967296}
const world=16,N=161,step=world/(N-1)
const groundGeom=new T.PlaneGeometry(world,world,N-1,N-1).rotateX(-PI/2)
const verts=groundGeom.attributes.position
const heights=new Float32Array(N*N),original=new Float32Array(N*N)
const colors=new T.BufferAttribute(new Float32Array(N*N*3),3)
groundGeom.setAttribute('color',colors)
let lab=null
const sea=new Shore(N,heights)
const physics=simulation()
const surface=new T.PlaneGeometry(world,world,N-1,N-1).rotateX(-PI/2)
const waterVertices=surface.attributes.position
const waterDepth=new T.BufferAttribute(new Float32Array(N*N),1)
surface.setAttribute('waterDepth',waterDepth)
const ocean=new T.BufferAttribute(new Uint8Array(N*N),1)
surface.setAttribute('ocean',ocean)
const current=new T.BufferAttribute(new Float32Array(N*N),1)
surface.setAttribute('current',current)
const fluxVector=new T.BufferAttribute(new Float32Array(N*N*2),2)
surface.setAttribute('fluxVector',fluxVector)
const previousWave=new T.BufferAttribute(new Float32Array(N*N*4),4)
surface.setAttribute('previousWave',previousWave)
const froth=new T.BufferAttribute(new Float32Array(N*N),1)
surface.setAttribute('froth',froth)
// Keep the previous surface and depth for interpolation between solver replies.
const swellShape=new T.BufferAttribute(new Float32Array(N*N*4),4)
surface.setAttribute('swellShape',swellShape)
let waterBlendTime=0
const showCurrents=currentOverlay(),effects=sandEffects(),streams=riverEffects()
const sandSides=boardSides(false),seaSides=boardSides(true)
for(let i=0;i<original.length;i++){
 const x=verts.getX(i),z=verts.getZ(i),a=Math.atan2(z,x)
 const r=hypot(x*.94,z*1.07)+.21*sin(5*a+.6)+.14*sin(a*8)+.38*cos(a*3+1)
 original[i]=.53+.04*sin(x*2+z)*cos(z*2)+.016*sin(z*4+x*3)-.045*Math.max(0,r-1)**2-.22*Math.max(0,r-4.1)
}
const pixels=Uint8Array.from({length:256*256*4},(_,i)=>i%4===3?255:190+random()*65)
const grain=new T.DataTexture(pixels,256,256)
grain.wrapS=grain.wrapT=T.RepeatWrapping
grain.minFilter=T.LinearMipmapLinearFilter;grain.generateMipmaps=true;grain.repeat.set(10,10);grain.needsUpdate=true
const sand=new T.MeshStandardMaterial({map:grain,vertexColors:true,roughness:1})
const hollows=new Float32Array(N*N)
const film=sandFilm(),castBed=sandContactMap()
const ground=new T.Mesh(groundGeom,sand)
ground.receiveShadow=ground.castShadow=true
scene.add(ground)
function height(x,z,field=heights){
 const u=clamp((x+8)/step,0,N-1.001),v=clamp((z+8)/step,0,N-1.001)
 const a=Math.floor(u),b=Math.floor(v),idx=b*N+a,f=u-a,g=v-b
 return (field[idx]*(1-f)+field[idx+1]*f)*(1-g)+(field[idx+N]*(1-f)+field[idx+N+1]*f)*g
}
const clay=new T.Color(0x754838),wet=new T.Color('#b57c53'),dry=new T.Color('#f5cd91'),c=new T.Color()
function updateWater(decay=0,patch){
 seaSides();showCurrents();streams.collect()
 // A change in level alone does not affect the ocean connectivity.
 let shorelineChanged=!decay&&!patch
 const retention=decay>0?Math.pow(.83,decay*10):.83
 const advanced=water.material.uniforms.tier.value>=2
 water.material.uniforms.seaLevel.value=sea.level
 const bearing=({east:Math.PI,west:0,north:Math.PI/2,south:-Math.PI/2,all:.61}[sea.direction]??.61)+(sea.incidence||0)*Math.PI/180
 water.material.uniforms.seaHeading.value.set(Math.cos(bearing),Math.sin(bearing))
 water.material.uniforms.seaChop.value=.09+Math.min(.26,sea.waves*.75+sea.storm*.13)
 waterBlendTime=decay
 water.material.uniforms.blend.value=decay?0:1
 const first=N*sea.margin,end=heights.length-first
 const depth=sea.depth,probe=window.sandProbe?.paint
 const left=patch?.x0??0,right=patch?.x1??N-1
 const top=patch?.z0??sea.margin,bottom=patch?.z1??N-sea.margin-1
 for(let row=top;row<=bottom;row++)for(let i=row*N+left;i<=row*N+right;i++){
  const h=heights[i],d=sea.depth[i]
  if((d>.002)!==(waterDepth.array[i]>.002))shorelineChanged=true
  let shore=0
  if(i>N&&i<heights.length-N-1){
   shore=Math.max(sea.moisture[i-1],sea.moisture[i+1],sea.moisture[i-N],sea.moisture[i+N])
  }
  c.copy(dry).lerp(wet,Math.max(sea.moisture[i],shore*.58))
  if(sea.mud[i])c.lerp(clay,sea.mud[i]*(.52+.42*sea.moisture[i]))
  const bedHeight=clamp(Math.round((h+3)*8192),0,65535)
  castBed.image.data[i*4]=bedHeight>>8
  castBed.image.data[i*4+1]=bedHeight&255
  castBed.image.data[i*4+2]=255*Math.min(1,Math.max(shore*.6,sea.moisture[i],d*15))
  c.multiplyScalar(1-hollows[i])
  const packed=sea.compaction[i]
  film.setX(i,d>.012?0:Math.max(sea.moisture[i],shore*.58))
  colors.setXYZ(i,c.r*(1-.18*packed),c.g*(1-.26*packed),c.b*(1-.3*packed))
  if(probe)probe(i)
  const flow=Math.abs(sea.east[i])+Math.abs(sea.south[i])
  const surfaceY=h+(d>.002?d:-.035)
  const rise=decay?(d-waterDepth.array[i])/decay:0
  let sx=0,sz=0
  if(d>.002&&(advanced||sea.pulse||sea.live)){
   const x=i%N
   // One-sided differences at dry banks avoid reflecting cliffs in the water.
   const l=x&&depth[i-1]>.002?i-1:i,r=x<N-1&&depth[i+1]>.002?i+1:i
   const u=i>=first+N&&depth[i-N]>.002?i-N:i,v=i<end-N&&depth[i+N]>.002?i+N:i
   sx=(heights[l]+depth[l]-heights[r]-depth[r])/(step*Math.max(1,r-l))
   sz=(heights[u]+depth[u]-heights[v]-depth[v])/(step*Math.max(1,(v-u)/N))
  }
  if(decay)previousWave.setXYZW(i,swellShape.getX(i),swellShape.getY(i),froth.getX(i),current.getX(i))
  swellShape.setXYZW(i,sx,sz,decay?waterVertices.getY(i):surfaceY,decay?waterDepth.array[i]:d)
  if(advanced)fluxVector.setXY(i,sea.east[i],sea.south[i])
  if(sea.live||sea.pulse||froth.array[i]>0||flow>.002){
   const shallow=Math.max(0,1-d/.34)
   const wash=Math.min(1,flow*(sea.live?80:38))*shallow
   const breaking=Math.min(1,Math.max(0,rise)*.58)*Math.min(1,(sx*sx+sz*sz)*6)
   const burst=d>.004?Math.max(wash,breaking,LabSwell.energy(flow*19,d)*shallow):0
   // Saturated sand holds a narrow ribbon of foam after the water retreats.
   const retention=d<.06?sea.moisture[i]*(1-d/.06):0
   const foam=LabSwell.foam(froth.array[i],burst,decay,1.7+Math.min(1,d)*2.8-.96*retention)
   froth.array[i]=foam
   if(foam>0&&d<=.004){
    const j=i*3,k=foam*(.42+.23*sin(i*31))
    for(let b=0;b<3;b++)colors.array[j+b]+=k*(1-colors.array[j+b])
   }
  }
  current.setX(i,d>.002?Math.max(current.getX(i)*retention,flow):0)
  // Place dry vertices below the sand so dry depressions cannot show the ocean.
  waterVertices.setY(i,surfaceY)
  waterDepth.setX(i,d)
 }
 if(decay&&typeof surfNext!=='undefined')surfNext.breakers(decay)
 else if(!decay&&typeof rollers!=='undefined')rollers.reset()
 if(shorelineChanged&&!patch){sea.oceanMask(ocean.array);ocean.needsUpdate=true}
 castBed.needsUpdate=true
 if(!patch){garden.refresh();deposits.refresh()}
 lab?.paint()
 if(advanced)fluxVector.needsUpdate=true
 if(decay)previousWave.needsUpdate=true
 swellShape.needsUpdate=froth.needsUpdate=true
 film.needsUpdate=current.needsUpdate=waterVertices.needsUpdate=waterDepth.needsUpdate=colors.needsUpdate=true
}
function updateGround(decay=0,patch){
 sandSides()
 const left=patch?.x0??0,right=patch?.x1??N-1
 const top=patch?.z0??sea.margin,bottom=patch?.z1??N-sea.margin-1
 for(let row=top;row<=bottom;row++)for(let i=row*N+left;i<=row*N+right;i++)verts.setY(i,heights[i])
 verts.needsUpdate=true
 // Central differences on the regular grid avoid iterating every triangle.
 const normals=groundGeom.attributes.normal
 const first=sea.margin*N,last=heights.length-first
 for(let row=top;row<=bottom;row++)for(let i=row*N+left;i<=row*N+right;i++){
  const x=i%N
  const dx=heights[x?i-1:i]-heights[x===N-1?i:i+1]
  const dz=heights[i<first+N?i:i-N]-heights[i>=last-N?i:i+N]
  // Local concavity keeps the furrows visible in overhead sunlight.
  const bowl=x&&x<N-1&&i>=first+N&&i<last-N
   ? heights[i-1]+heights[i+1]+heights[i-N]+heights[i+N]-4*heights[i] : 0
  hollows[i]=clamp(bowl*2.35,0,.32)
  const inv=1/Math.sqrt(dx*dx+dz*dz+4*step*step)
  normals.setXYZ(i,dx*inv,2*step*inv,dz*inv)
 }
 window.archSand?.blend(normals)
 normals.needsUpdate=true
 groundGeom.boundingSphere??=new T.Sphere(new T.Vector3(),18)
 updateWater(decay,patch)
 renderer.shadowMap.needsUpdate=true
}
const water=new T.Mesh(surface,new T.ShaderMaterial({
 transparent:true,depthWrite:false,uniforms:{seaHeading:{value:new T.Vector2(1,0)},seaChop:{value:.09},seaLevel:{value:0},bedView:{value:null},pixelSize:{value:new T.Vector2()},blend:{value:1},tier:{value:0},clarity:{value:1},lace:{value:0},solar:{value:new T.Vector3()},shallow:{value:new T.Color()},deep:{value:new T.Color()},far:{value:new T.Color()},simple:{value:false},t:{value:0},night:{value:0},dusk:{value:0},cloud:{value:0}},
 vertexShader:`${LabSwell.waveGLSL}
 uniform vec2 seaHeading;
 uniform float seaChop;
 attribute vec2 fluxVector;
 attribute vec4 swellShape,previousWave;
 uniform float blend,seaLevel;
 varying vec2 drift,p,tilt;
 varying float surfaceY;
 uniform float t,tier;
 attribute float ocean,waterDepth,current,froth;varying float tidal; varying float surf;varying float flow;varying float depth;
 void main(){
  surf=mix(previousWave.z,froth,blend);flow=mix(previousWave.w,current,blend);p=position.xz;
  // Use the signed distance to the sand also on dry vertices. This keeps
  // the foam line continuous across triangles intersecting the shoreline.
  depth=mix(swellShape.w>.002?swellShape.w:-.035,waterDepth>.002?waterDepth:-.035,blend);
  surfaceY=mix(swellShape.z,position.y,blend);
  tilt=clamp(mix(previousWave.xy,swellShape.xy,blend),vec2(-1.3),vec2(1.3));
  drift=fluxVector/(.013+length(fluxVector));
  // The backwash reveals wet sand within the already flooded area.
  // Leave elevated pools and the front of a simulated wave alone.
  tidal=ocean;
  float shore=ocean*(1.-smoothstep(.06,.22,abs(surfaceY-seaLevel)))*(1.-smoothstep(.07,.38,depth));
  float breath=.5+.5*sin(t*1.41+p.x*.88+p.y*.63+1.23*sin(p.y*1.6-p.x*.71-t*.46));
  float lift=surf*.018-.056*breath*breath*shore*(1.-surf);
  depth+=lift;
  if(tier>1.5 && ocean>.0 && depth>.03){
   // Keep the visual spectrum off closed ponds and resolved breaking fronts.
   float strength=seaChop*ocean*smoothstep(.03,.38,depth)*(1.-surf);
   vec3 swellDetail=labWave(p*2.,t,strength,seaHeading,0.);
   lift+=swellDetail.x;
   tilt-=swellDetail.yz*2.;
  }
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position.x,surfaceY+lift,position.z,1.);
 }`,
 fragmentShader:`varying float tidal;uniform sampler2D bedView;uniform vec2 pixelSize;varying vec2 drift,tilt;varying float surfaceY;uniform float tier;varying float surf;varying vec2 p;varying float depth;varying float flow;uniform bool simple;uniform vec3 shallow,deep,far,solar;uniform float t,night,dusk,cloud,clarity,lace;
 float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 float noise(vec2 p){
  vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
  return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
 }
 // Moving Voronoi edges focus light into a broken net on the seabed.
 float caustics(vec2 uv){
  vec2 cell=floor(uv),f=fract(uv);
  vec2 best=vec2(8.);
  for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++){
   vec2 k=vec2(float(x),float(y));
   vec2 spot=k+.5+.36*sin(t*.86+6.283*vec2(hash(cell+k),hash(cell+k+8.7)))-f;
   float r=dot(spot,spot);
   best=vec2(min(best.x,r),min(best.y,max(best.x,r)));
  }
  return exp(-12.*(best.y-best.x));
 }
 void main(){
  if(depth<.002)discard;
  // Light travels farther through water seen at a grazing angle.
  vec3 ray=normalize(cameraPosition-vec3(p.x,surfaceY,p.y));
  float path=depth*inversesqrt(.45+.55*ray.y*ray.y);
  float n=noise(p*.81+t*.046);
  float breaker=smoothstep(.003,.042,flow)*(1.-smoothstep(.055,.43,depth));
  float sunDepth=smoothstep(.012,.48,path);
  vec2 uv=p+.092*tilt*sunDepth+.052*sin(p.yx*3.1+t*.9)+.032*sin(p*5.2-t*.73);
  float spec=noise(uv*vec2(3.2,11.)+t*.41+n*2.);
  float swell=sin(dot(p,vec2(2.4,4.2))-t*1.54+2.6*n);
  float crossWave=sin(dot(p,vec2(-4.3,1.8))+t*1.24+2.*n);
  float foamNoise=noise(p*10.-t*.32);
  float wake=foamNoise;
  vec2 slope=tilt+vec2(.036*swell-.023*crossWave,.059*swell+.027*crossWave)*sunDepth;
  if(tier>1.5){
   // Fade between two drifting samples before the flow can stretch the foam.
   float a=fract(t*.48),b=fract(a+.5);
   wake=mix(noise(17.*(uv-.41*drift*a)),noise(17.*(uv-.41*drift*b)),abs(a*2.-1.));
   vec2 slopes=vec2(noise(uv*vec2(6.,14.)-t*.55),spec)-.5;
   slope+=slopes*vec2(.21,.32)*(.35+.65*sunDepth);
  }
  vec3 norm=normalize(vec3(slope.x,1.,slope.y));
  float fresnel=pow(1.-clamp(dot(ray,norm),0.,1.),4.);
  vec3 reflectionRay=reflect(-ray,norm);
  float light=1.-.75*cloud;
  float sunlit=1.-smoothstep(.3,1.48,path);
  vec3 c=mix(shallow,deep,smoothstep(.03,1.08,path+.09*(n-.5)));
  c=mix(c,far,smoothstep(.64,2.65,path)*.68);
  c+=vec3(.07,.105,.1)*(n-.5);
  c+=vec3(.013,.029,.026)*sunDepth*(swell+.54*crossWave);
  float net=0.;
  if(!simple&&sunlit>0.){
   vec2 pool=uv+.088*sin(5.2*uv.yx+t*.64)+.031*sin(uv*12.-t*.72);
   net=tier>2.5?caustics(pool*2.15):exp(-24.*abs(noise(pool*3.)-.5));
   net*=sunlit*sunDepth*light*(.27+.68*foamNoise);
   c+=vec3(.08,.11,.08)*net;
  }
  vec3 sky=mix(vec3(.86,.95,1.),vec3(.24,.68,.92),max(0.,reflectionRay.y));
  if(tier>1.5)sky+=.12*noise(reflectionRay.xz*4.3+t*.04);
  c=mix(c,sky,.035+.76*fresnel);
  c+=vec3(.1,.16,.13)*clamp(dot(tilt,solar.xz),-.6,.75);
  float gleam=max(dot(reflectionRay,solar),0.);
  float sparkle=light*(.47*pow(gleam,228.)+.24*smoothstep(.86,.99,spec)*smoothstep(.4,.75,wake));
  c+=vec3(1.,.96,.81)*sparkle;
  // A thin advancing rim sheds detached bubbles in a wider trailing band.
  // Local depth follows the shore even inside channels and inland pools.
  float agitation=clamp(surf+breaker,0.,1.);
  float front=.019+.009*tidal*sin(t*1.65+p.y*2.+n*5.)+.022*(wake-.5);
  float width=.023+.02*agitation+.009*lace;
  float rim=1.-smoothstep(.002,width,abs(depth-front));
  float trail=smoothstep(.0,.034,depth-front)*(1.-smoothstep(.045,.19+.16*agitation,depth-front));
  float grain=foamNoise;
  if(tier>.5){
   vec2 fleck=p*43.+uv*7.+t*.42;
   float fade=smoothstep(.72,2.1,max(fwidth(fleck.x),fwidth(fleck.y)));
   grain=mix(noise(fleck),wake,fade);
  }
  float bubbles=smoothstep(.43,.75,.54*grain+.29*wake+.17*foamNoise);
  float patches=surf>.001?smoothstep(.32,.68,.44*foamNoise+.56*noise(uv*4.6-t*.28)):0.;
  float crest=surf*mix(1.,.34+.31*patches,smoothstep(.24,1.05,depth));
  crest*=.48+.52*patches;
  float foam=rim*(.29+.45*grain+.14*lace)+trail*bubbles*(.42+.35*agitation);
  foam=clamp(foam+crest*(.21+.75*bubbles)+breaker*bubbles*.19,0.,1.);
  foam*=mix(.12,1.,max(tidal,agitation));
  c=mix(c,vec3(.97,.995,.98),foam);
  float opacity=clamp((.035+.965*(1.-exp(-1.34*path))+.42*fresnel)*clarity+foam+.48*sparkle,.035,1.);
  float glint=smoothstep(.57,.98,spec);
  vec2 look=p-cameraPosition.xz;
  float alignment=dot(look/max(.001,length(look)),solar.xz);
  float reflection=pow(max(0.,alignment),56.);
  float horizon=1.-smoothstep(.0,.28,cameraPosition.y/max(.01,length(look)));
  c=mix(c,vec3(.39,.73,.85),.29*horizon);
  c=mix(c,c*vec3(.82,.61,.72)+vec3(.17,.02,.08),dusk);
  c=mix(c,vec3(.96,.43,.32),dusk*horizon*.63);
  c+=dusk*reflection*(.18+glint+smoothstep(.6,.9,spec))*vec3(1.,.64,.26);
  c=mix(c,c*vec3(.24,.29,.51)+vec3(.01,.015,.05)+reflection*glint*vec3(.43,.64,.87),night);
  c=mix(c,c*vec3(.48,.64,.73)+vec3(.09,.07,.07)*(1.-night),cloud);
  vec3 linearColor=mix(pow((max(c,vec3(0.))+.055)/1.055,vec3(2.4)),c/12.92,lessThanEqual(c,vec3(.04045)));
  if(pixelSize.x>0.){
   // Refract the scene already drawn behind the surface, in linear light.
   vec2 st=gl_FragCoord.xy*pixelSize;
   vec2 bend=(mat3(viewMatrix)*vec3(slope.x,0.,slope.y)).xy;
   vec2 delta=clamp(bend,vec2(-.3),vec2(.3))*min(.6,depth)*.085;
   delta.x*=pixelSize.x/pixelSize.y;
   vec3 bed=texture2D(bedView,st-delta).rgb;
   bed*=exp(-vec3(1.36,.27,.12)*path*clarity)*(1.+.22*net);
   linearColor=mix(bed,linearColor,opacity);
   opacity=1.;
  }
  gl_FragColor=vec4(linearColor,opacity);
    #include <colorspace_fragment>
 }`
}))
scene.add(water)
// Shared geometry keeps repeated molds light, even with many towers.
const geometries=new Map(),materials=new Map()
function geo(key,make){if(!geometries.has(key))geometries.set(key,make());return geometries.get(key)}
function mat(color){
 if(!materials.has(color)){
  const material=new T.MeshStandardMaterial({color,roughness:1,flatShading:true})
  if([gold,cream,brick].includes(color))sandCast(material,color)
  materials.set(color,material)
 }
 return materials.get(color)
}
function part(parent,g,m,x,y,z,sx=1,sy=1,sz=1){
 const obj=new T.Mesh(g,m)
 obj.position.set(x,y,z);obj.scale.set(sx,sy,sz);obj.castShadow=obj.receiveShadow=true
 parent.add(obj);return obj
}
const cube=new T.BoxGeometry(),stone=new T.IcosahedronGeometry(1,1)
const gold=0xe6b16c,cream=0xf5c985,brick=0xd39856,red=0xe84032
const rock=(g,m,x,y,z,w,h,d)=>part(g,stone,m,x,y,z,w,h,d)
function box(g,m,x,y,z,w,h,d){
 if(!m.userData.cast)return part(g,cube,m,x,y,z,w,h,d)
 const tooth=y>1&&h>.16&&w<.55&&d<.53
 const profile=tooth?'tooth':h>1&&d===.47?'wall':w>1.9*h&&w>d*1.6?'rim':w>=.84&&d<=.3?'step':'round'
 const obj=part(g,castGeometry(profile),m,x,y,z,w,h,d)
 if(tooth){
  const seed=g.userData.seed+17*x+31*z
  obj.scale.y*=1+.14*sin(seed)
  obj.scale.x*=1+.082*cos(seed*3.2)
  obj.position.y-=.016*(1+sin(seed*4))
  obj.rotation.x=.066*sin(5*seed)
  obj.rotation.z=.073*cos(3*seed)
 }
 return obj
}
function cylinder(g,m,x,y,z,r,h,ratio=1){
 const n=g.userData.sides||32
 const shape=m.userData.cast?castGeometry('bucket/'+n+'/'+ratio):geo('c'+ratio+'/'+n,()=>new T.CylinderGeometry(ratio,1,1,n))
 const c=part(g,shape,m,x,y,z,r,h,r)
 if(n!==32)c.rotation.y=PI/n
 return c
}
function pole(g,m,y,color){
 cylinder(g,m(0x845331),0,y+.53,0,.026,1.12)
 rock(g,m(0xffcf44),0,y+1.1,0,.055,.055,.055)
 const flag=geo('flag',()=>{
  const shape=new T.Shape()
  shape.moveTo(0,0);shape.lineTo(.79,-.08);shape.lineTo(.55,-.25);shape.lineTo(.73,-.41);shape.lineTo(0,-.34)
  return new T.ExtrudeGeometry(shape,{depth:.025,bevelEnabled:false})
 })
 g.userData.banner=part(g,flag,m(color),0,y+1.04,0)
}
function ornament(g,kind,m){
 if(shoreProps.includes(kind))return coastProp(g,kind,m)
 if(kind==='mangrove'){
  cylinder(g,m(0x735236),0,.76,0,.13,.89,.73)
  for(let i=0;i<5;i++){
   const a=i*TAU/5
   const root=box(g,m(0x69452e),.21*sin(a),.22,.21*cos(a),.077,.96,.08)
   root.rotation.order='YXZ';root.rotation.y=a;root.rotation.x=-.59
   rock(g,m(i%2?0x478545:0x26674b),.36*sin(a),1.14+.15*cos(i),.36*cos(a),.56,.42,.56)
  }
  return
 }
 if(kind==='palm')kind=coasts[coast].tree
 if(['pine','basalt','blossom','grass'].includes(kind))return landscape(g,kind,m)
 if(kind==='parasol'){
  cylinder(g,m(0x9e6643),0,.62,0,.033,1.42)
  for(let i=0;i<12;i++){
   const slice=geo('canopy',()=>new T.CylinderGeometry(.036,.83,.34,3,1,true,0,PI/6))
   const roof=part(g,slice,m(i%2?0xfff8d8:0xe7463b),0,1.14,0)
   roof.rotation.y=i*PI/6
   roof.material.side=T.DoubleSide
   const a=(i+.5)*PI/6
   rock(g,m(i%2?0xfff8d8:0xe7463b),.804*sin(a),.97,.804*cos(a),.212,.078,.045).rotation.y=a
  }
  rock(g,m(0xe4a851),0,1.33,0,.066,.055,.066)
 }else if(kind==='palm'){
  for(let i=0;i<8;i++){
   const segment=cylinder(g,m(i%2?0x9f6135:0xb97844),.005*i*i,.12+.23*i,0,.139-i*.006,.28,.84)
   segment.rotation.z=-i*.04
  }
  // Bent palm fronds taper towards the end and droop under their own weight.
  const frond=geo('frond',()=>{
   const p=[],indices=[]
   for(let i=0;i<=10;i++){
    const u=i/10,w=.18*sin(PI*u)
    const y=.42*sin(PI*u)-.24*u
    p.push(-w,y,1.22*u,0,y+.07,1.22*u,w,y,1.22*u)
    if(i)for(let k=3*i-3;k<=3*i-2;k++)indices.push(k,k+3,k+1,k+3,k+4,k+1)
   }
   const shape=new T.BufferGeometry()
   shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
   shape.setIndex(indices);shape.computeVertexNormals()
   return shape
  })
  for(let i=0;i<10;i++){
   const leaf=part(g,frond,m([0x29855b,0x68a843,0x93bd3f][i%3]),.27,1.8,0)
   leaf.material.side=T.DoubleSide
   leaf.rotation.order='YXZ';leaf.rotation.y=i*2.4;leaf.rotation.x=i<6?.18:-.52
   leaf.scale.z=.8+.24*sin(i*3.1)
  }
  for(const x of [.18,.37])rock(g,m(0x734728),x,1.72,.1,.112,.13,.105)
 }else if(kind==='wood'){
  for(const [x,z,r,h,a] of [[0,0,.1,1.1,1.48],[.18,.13,.057,.52,1.17]]){
   const log=cylinder(g,m(0xb78d64),x,.08,z,r,h,.64)
   log.rotation.order='YZX';log.rotation.z=a;log.rotation.y=z?-.83:.14
  }
 }else if(kind==='stones'){
  for(let i=0;i<3;i++)rock(g,m([0x795e56,0xbe906c,0xead8b9][i]),.045*cos(i),.08+i*.135,0,.32-i*.067,.103,.23-i*.04)
 }else if(kind==='star'){
  part(g,geometries.get('star'),m(0xf46d34),0,.02,0,1.6,1.6,1).rotation.x=-PI/2
 }else if(kind==='shell'){
  for(let i=-4;i<=4;i++){
   const a=i*.29
   rock(g,m(i%2?0xffac91:0xffe6c6),.155*sin(a),.064,.155*cos(a),.048,.09,.19).rotation.y=a
  }
 }
}

function mold(o,ghost=false){
 const g=new T.Group(),m=ghost?()=>previewMat:mat
 g.userData.seed=7*o.x+13*o.z
 const density=o.teeth??1
 if(o.kind==='tower'){
  const arrivals=ghost?[]:parapets.arrivals.get(o)||[]
  const atStair=a=>arrivals.some(([u,r])=>cos(a-u)>cos(Math.min(1.38,.78*r+.16)))
  const n=o.sides||32
  g.userData.sides=n
  cylinder(g,m(gold),0,.76,0,.73,1.96,.79)
  cylinder(g,m(brick),0,.13,0,.78,.26,.95)
  cylinder(g,m(cream),0,1.72,0,.69,.19)
  cylinder(g,m(brick),0,1.84,0,.48,.06)
  const count=o.roof==='spire'?0:Math.round((n===32?10:n*2)*density)
  const radius=a=>n===32?1:cos(PI/n)/cos(a-Math.round(a*n/TAU)*TAU/n)
  for(let i=0;i<count;i++){
   const a=i*TAU/count,r=.56*radius(a)
   if(atStair(a))continue
   box(g,m(cream),r*sin(a),1.96,r*cos(a),.24/density,.32,.23).rotation.y=a
  }
  const windows=n===32?6:n
  for(let i=0;i<windows;i++){
   const a=i*TAU/windows,r=.635*radius(a)
   if(atStair(a))continue
   part(g,castGeometry('round'),m(0x865631),r*sin(a),1.19,r*cos(a),.096,.28+.03*sin(a*7),.059).rotation.y=a
  }
  const top=towerRoof(g,o,m)
  delete g.userData.sides
  if(o.flag)pole(g,m,top,o.flag)
 }else if(o.kind==='wall'){
  masonry(g,o,m,ghost)
 }else if(o.kind==='gate'){
  const gate=geo('gate',()=>{
   const s=new T.Shape()
   s.moveTo(-.93,-.2);s.lineTo(-.48,-.2);s.lineTo(-.48,.57);s.absarc(0,.57,.48,PI,0,true)
   s.lineTo(.48,-.2);s.lineTo(.93,-.2);s.lineTo(.93,1.37);s.lineTo(-.93,1.37)
   return new T.ExtrudeGeometry(s,{depth:.55,bevelSize:.034,bevelThickness:.03,bevelSegments:2})
  })
  part(g,gate,m(gold),0,0,-.275)
  for(let i=0;i<Math.round(5*density);i++)box(g,m(cream),((i+.5)/Math.round(5*density)-.5)*1.95,1.5,0,.24/density,.25,.56)
  for(let i=0;i<11;i++){
   const a=PI*i/10
   box(g,m(cream),.56*cos(a),.57+.56*sin(a),.33,.16,.135,.07).rotation.z=a
  }
 }else if(['spring','pump','weir'].includes(o.kind))waterworks(g,o,m)
 else if(spans.includes(o.kind))design(g,o,m)
 else if(o.kind==='stairs'){
  for(let i=0;i<7;i++)box(g,m(i%2?gold:cream),0,i*.085-.02,.72-i*.24,1,.3+i*.17,.25)
 }else if(o.kind==='flag')pole(g,m,0,o.flag||red)
 else ornament(g,o.kind,m)
 g.scale.set(o.size,o.size*(o.rise||1),o.size*(o.thick||1));g.rotation.y=o.angle
 return g
}
const decor=[],structures=new T.Group()
scene.add(structures)
function landmark(x,z,kind){
 const g=new T.Group()
 g.position.set(x,0,z);g.rotation.y=random()*TAU
 if(kind==='star'){
  const shape=new T.Shape()
  for(let i=0;i<10;i++){
   const a=i*PI/5,r=i%2?.08:.2
   shape[i?'lineTo':'moveTo'](r*cos(a),r*sin(a))
  }
  const geoStar=geo('star',()=>new T.ExtrudeGeometry(shape,{depth:.025,bevelThickness:.015,bevelSize:.02,bevelSegments:1}))
  part(g,geoStar,mat(0xf66b38),0,0,0).rotation.x=-PI/2
 }else if(kind==='plant'){
  for(let i=0;i<12;i++){
   const a=i*2.39
   const leaf=rock(g,mat([0x529458,0x88af54,0xc0c852][i%3]),.14*sin(a),.12,.14*cos(a),.078,.18+random()*.29,.044)
   leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=random()*.9+.2
  }
  rock(g,mat(0xb28762),0,.05,0,.26,.12,.19)
 }else if(kind==='shell'){
  for(let i=-3;i<=3;i++){
   const a=i*.32
   rock(g,mat(i%2?0xf9b7a3:0xffe6c6),.072*sin(a),.027,.072*cos(a),.029,.054,.11).rotation.y=a
  }
 }else{
  const r=random()*.093+.026
  rock(g,mat([0xd0986d,0xf6d7a8,0x9b7662,0xfef1d4][Math.floor(random()*4)]),0,0,0,r,r*.49,r*.7)
 }
 decor.push(g);scene.add(g)
}
for(let i=0;i<90;i++){
 const a=random()*TAU,r=3.12+random()*1.55
 landmark(r*cos(a),r*sin(a),i%13?'pebble':'shell')
}
for(const [x,z] of [[-3.4,-1.2],[-3.63,-1],[-3.73,-.7],[3.3,.28],[3.6,.18],[1.2,-3.3],[-2.8,1.9]])landmark(x,z,'plant')
landmark(-1.9,3.01,'star');landmark(3.43,-1.06,'star');landmark(.15,3.84,'shell')
// The animals are scenery. They never enter the saved building list or intercept tools.
const crabs=[],birds=[]
const fauna=createWildlife(),wildlifeToggle=$('#wildlife')
function makeCrab(x,z,heading){
 const g=new T.Group(),legs=[],claws=[],orange=mat(0xf04c24)
 const detail=new T.Group(),coral=mat(0xfa7443)
 g.add(detail)
 rock(detail,coral,0,.115,.118,.165,.075,.069)
 for(let i=-1;i<=1;i++)rock(detail,mat(0xffad61),i*.064,.226-.01*Math.abs(i),-.032,.019,.009,.014)
 rock(g,orange,0,.12,0,.22,.115,.16)
 for(const side of [-1,1]){
  for(let j=0;j<3;j++){
   const leg=rock(g,orange,side*.195,.065,(j-1)*.095,.12,.028,.03)
   leg.rotation.z=-side*.43
   const toe=rock(detail,coral,side*.305,.036,(j-1)*.112,.065,.016,.018)
   toe.rotation.z=-side*.62
   leg.userData.toe=toe
   legs.push(leg)
  }
  const claw=new T.Group()
  claw.position.set(side*.24,.157,.15)
  g.add(claw);claws.push(claw)
  rock(claw,orange,0,0,0,.089,.08,.1)
  const tips=new T.Group();claw.add(tips);claw.userData.tips=tips
  for(const k of [-1,1])rock(tips,coral,0,k*.041,.085,.044,.024,.069).rotation.x=.26*k
  rock(detail,mat(0xffffff),side*.085+.01,.251,.136,.009,.009,.009)
  rock(g,mat(0xfff6d5),side*.085,.222,.079,.047,.061,.041)
  rock(g,mat(0x291e1a),side*.085,.24,.11,.029,.035,.021)
 }
 g.traverse(child=>child.castShadow=false)
 const shadow=part(g,geo('shade',()=>new T.CircleGeometry(.21,16)),new T.MeshBasicMaterial({color:0x73402b,transparent:true,opacity:.26}),0,.012,0)
 shadow.rotation.x=-PI/2;shadow.castShadow=false
 g.position.set(x,0,z);scene.add(g)
 crabs.push({g,detail,legs,claws,heading,wait:1})
}
makeCrab(.75,3.02,0)
makeCrab(-3.1,.78,1.5)
makeCrab(3.21,-.67,2.1)
for(let i=0;i<3;i++){
 const g=new T.Group(),white=mat(0xfffcf2),wings=[],detail=new T.Group()
 g.add(detail)
 rock(detail,white,0,.05,.135,.071,.071,.078)
 for(const s of [-1,1]){
  rock(detail,mat(0x282e36),s*.055,.07,.17,.013,.014,.014)
  rock(detail,white,s*.03,.016,-.178,.052,.025,.091).rotation.y=-s*.22
 }
 rock(g,white,0,0,0,.066,.07,.187)
 rock(g,mat(0xe69d30),0,.01,.198,.032,.029,.068)
 for(const side of [-1,1]){
  const wing=new T.Group()
  rock(wing,white,side*.195,0,0,.24,.028,.093)
  rock(wing,mat(0x334452),side*.425,-.035,-.035,.13,.017,.05).rotation.z=-.33*side
  const feathers=new T.Group();wing.add(feathers);wing.userData.feathers=feathers
  for(let k=0;k<4;k++){
   const feather=rock(feathers,mat(k===3?0x303947:0xc9d5df),side*(.244+k*.069),-.012-k*.008,-.075,.05,.017,.106-k*.011)
   feather.rotation.y=-side*(.22+k*.17)
  }
  g.add(wing);wings.push(wing)
 }
 g.traverse(o=>o.castShadow=false)
 birds.push({g,wings,detail});scene.add(g)
}
function walkable(x,z){
 if((board&&Math.abs(z)>7.8-board.margin*step)||hypot(x,z)>5.5||height(x,z,sea.depth)>.007)return false
 for(const o of objects){
  const dx=x-o.x,dz=z-o.z
  if(o.kind==='wall'){
   const a=dx*cos(o.angle)-dz*sin(o.angle),b=dx*sin(o.angle)+dz*cos(o.angle)
   if(Math.abs(a)<(o.len||1.8)*o.size/2+.18&&Math.abs(b)<.235*o.size*(o.thick||1)+.2){
    if(!sea.passages.get(o)?.some(([l,r])=>a>l*o.size+.18&&a<r*o.size-.18))return false
   }
  }else if(hypot(dx,dz)<o.size*(o.kind==='tower'?.92:.46))return false
 }
 return true
}
function animateLife(t,dt){
 const alive=wildlifeToggle.checked
 const detailed=graphics.level>=2
 garden.mesh.visible=alive&&graphics.level>0
 fauna.tick(t,dt)
 for(const [i,c] of crabs.entries()){
  if(!alive){c.g.visible=false;continue}
  const {g,legs,claws}=c,p=g.position
  c.wait-=dt
  if(c.wait<0&&dt>0){
   const stride=(c.flee>0?.92:.36)*dt
   if(c.flee>0)c.flee-=dt
   const x=p.x+stride*cos(c.heading),z=p.z+stride*sin(c.heading)
   if(!walkable(x,z)||Math.abs(height(x,z)-height(p.x,p.z))>.065||c.wait< -2.3){
    c.heading+=1.75+sin(t+i);c.wait=.4+Math.abs(sin(t*1.72))
   }else{p.x=x;p.z=z;effects.print(c)}
  }
  if(!walkable(p.x,p.z)){
   g.visible=false
   for(let j=0;j<36;j++){
    const a=2*i+j*2.4,x=3.12*cos(a),z=3.12*sin(a)
    if(walkable(x,z)){p.x=x;p.z=z;c.wait=.4;break}
   }
   continue
  }
  g.visible=true
  p.y=height(p.x,p.z)
  g.rotation.y=-c.heading
  c.detail.visible=detailed
  legs.forEach((l,k)=>{
   const lift=c.wait<0?.028*sin(21*t+k*PI):0
   l.position.y=.065+lift;l.userData.toe.position.y=.036+lift
  })
  claws.forEach((l,k)=>{
   l.position.y=.16+.03*sin(5*t+i+k)
   l.userData.tips.visible=detailed
   l.rotation.x=-.26+.2*sin(t*4+i+k)
  })
 }
 for(const [i,b] of birds.entries()){
  b.g.visible=alive&&sea.storm<.85
  if(!b.g.visible)continue
  b.detail.visible=detailed
  for(const wing of b.wings)wing.userData.feathers.visible=detailed
  const a=t*.16-i*.091+.78,r=6.9+.38*i
  b.g.position.set(r*cos(a),2.16+.19*i+.18*sin(a*3),r*sin(a))
  b.g.rotation.y=-a;b.g.rotation.z=.14
  const flap=.16+.38*sin(t*5+i)*Math.max(0,sin(t*.9+i))
  b.wings[0].rotation.z=-flap;b.wings[1].rotation.z=flap
 }
 for(const flag of structures.children){
  if(flag.userData.banner)flag.userData.banner.rotation.y=(.16+.32*ambiance.wind)*sin(3*t+flag.position.x)
 }
}

function demo(){
 const list=[]
 const put=(kind,x,z,size=1,angle=0,flag=0,len=0)=>list.push({kind,x,z,size,angle,flag,len})
 for(const x of [-1.76,1.76]){
  put('wall',x,0,1,PI/2,0,2.7)
  put('tower',x,1.3,.85)
  put('tower',x,-1.3,.99,0,x<0?0x0b969a:red)
  put('wall',x*.76,1.3,1,0,0,1.05)
 }
 put('wall',0,-1.3,1,0,0,3.5)
 put('gate',0,1.3)
 put('tower',0,-.52,1.38,0,red)
 put('stairs',.91,.13,.61,PI/2)
 put('palm',-3.23,-.83,1.12,-.56)
 put('palm',-3.69,-.32,.68,2.1)
 put('parasol',2.93,1.39,.82)
 put('stones',2.48,2.11,.8)
 put('wood',-.38,3.44,.68,.28)
 return list
}
let objects=[]
const garden=duneGarden(),deposits=looseSand()
const undo=[],redo=[],key=storagePrefix+'v1'
function snapshot(){return {board,coast,look,vaults:window.archSand?.dump(),h:heights.slice(),items:objects.slice(),water:sea.snapshot()}}
function packed(values){
 const result=new Array(values.length)
 for(let i=0;i<values.length;i++)result[i]=Math.round(values[i]*100000)/100000
 return result
}
function controls(){
 $('#tide').value=sea.mode
 $('#erosion').checked=sea.erosion
 $('#loose').checked=sea.loose
 $('#fragile').checked=sea.fragile
 $('#waves').value=String(sea.waves)
 $('#direction').value=sea.direction
 $('#direction').disabled=sea.eastOnly
 $('#direction').title=sea.eastOnly?'La mer borde le côté est de ce diorama':''
 $('#drag').value=String(sea.drag)
 const label=sea.mode==='auto'?(cos(sea.phase)>=0?'Montante':'Descendante'):$('#tide').selectedOptions[0].text
 $('#tideLabel').textContent=label
 const limit=sea.mode==='spring'?.54:sea.live?.46:.28
 $('#level').min=-limit;$('#level').max=limit
 $('#level').value=sea.level
 waveControls()
}
// Combine quick edits into one write and keep serialization off the gesture.
let pendingSave
function queueSave(){
 if(lab)return
 $('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length
 clearTimeout(pendingSave)
 pendingSave=setTimeout(()=>{
  if(action)queueSave()
  else save()
 },350)
}
function save(){
 if(lab)return
 clearTimeout(pendingSave)
 try{
  const water={...sea.settings(),ridges:sea.ridges.some(Boolean)?packed(sea.ridges):undefined,mud:packed(sea.mud),compaction:packed(sea.compaction),depth:packed(sea.depth),moisture:packed(sea.moisture)}
  const raw=JSON.stringify({board,coast,look,h:packed(heights),items:objects,water,
   vaults:window.archSand?.dump()??stored?.vaults})
  window.studioNext?.archive(raw)
  if(window.LabSession)LabSession.write(key,raw)
  else localStorage.setItem(key,raw)
 }
 catch{$('#storage').textContent='Sauvegarde locale indisponible. Garde cet onglet ouvert.'}
 $('#undo').disabled=!undo.length;$('#redo').disabled=!redo.length
}
function remember(state){
 window.cameraNext?.changed()
 physics.invalidate()
 undo.push(state);if(undo.length>35)undo.shift()
 redo.length=0;queueSave()
}
function place(g,o){
 g.position.set(o.x,height(o.x,o.z)+(o.lift||0),o.z)
 if(o.damage){
  window.fissure?.(g,o)
  g.scale.y=o.size*(o.rise||1)*(1-.86*o.damage)
  g.rotation.z=o.damage*(o.len?Math.min(.12,.22/o.len):.32)
 }
 if(paths.includes(o.kind)){fitRoute(g,o);return}
 if(o.kind==='weir'){g.position.y=o.sill??.12;return}
 if(!spans.includes(o.kind))return
 // Bridge a cut in the bed with a solid footing instead of burying the wall
 // at the midpoint. Its top stays above the highest tide.
 const half=(o.len||1.8)*o.size/2
 let low=Infinity,high=-Infinity
 for(let d=-half;d<=half+.001;d+=step){
  const h=height(o.x+d*cos(o.angle),o.z-d*sin(o.angle))
  low=Math.min(low,h);high=Math.max(high,h)
 }
 if(o.kind==='tunnel'){g.position.y=low;return}
 if(o.kind!=='wall'){g.position.y=Math.max(high,.32-.4*o.size);return}
 g.position.y=Math.max(high,.5-.95*g.scale.y)
 const bottom=(low-g.position.y)/g.scale.y-.22
 for(const base of g.userData.bases){
  base.position.y=(bottom+.96)/2
  base.scale.y=.96-bottom
 }
}
// Render identical static parts together. Keep the originals for picking.
// The raycaster keeps the full geometry. Only the rendered instances
// change topology when the camera moves far away.
let reduced=null
function detailLevel(){
 const small=graphics.level===0||distance>23||camera.aspect<.7&&distance>15
 if(reduced===small)return
 reduced=small
 for(const {mesh,parts} of batches){
  const source=parts[0].geometry
  const p=source.parameters
  mesh.geometry=source
  if(!small)continue
  if(source.userData.profile)mesh.geometry=castGeometry(source.userData.profile,true)
  if(source===stone)mesh.geometry=geo('pebbleLow',()=>new T.IcosahedronGeometry(1,0))
  else if(source.type==='CylinderGeometry'&&p.radialSegments===32){
   mesh.geometry=geo('low'+source.id,()=>new T.CylinderGeometry(p.radiusTop,p.radiusBottom,p.height,12))
  }
 }
 renderer.shadowMap.needsUpdate=true
}
const batches=[]
function batchParts(){
 for(const {mesh} of batches){scene.remove(mesh);mesh.dispose()}
 batches.length=0;reduced=null
 const groups=new Map()
 for(const g of [...(board?[]:decor),...structures.children])for(const part of g.children){
  if(!part.isMesh||part.userData.moves||part===g.userData.banner)continue
  part.visible=true
  const key=part.geometry.id+'-'+part.material.id
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(part)
 }
 for(const parts of groups.values()){
  if(parts.length<2)continue
  const mesh=new T.InstancedMesh(parts[0].geometry,parts[0].material,parts.length)
  mesh.castShadow=mesh.receiveShadow=true
  mesh.frustumCulled=false
  for(const part of parts)part.visible=false
  scene.add(mesh);batches.push({mesh,parts})
 }
}
function follow(){
 for(const g of decor){g.position.y=height(g.position.x,g.position.z);g.updateMatrixWorld(true)}
 structures.children.forEach((g,i)=>place(g,objects[i]))
 fitLandings()
 structures.updateMatrixWorld(true)
 for(const {mesh,parts} of batches){
  for(let i=0;i<parts.length;i++)mesh.setMatrixAt(i,parts[i].matrixWorld)
  mesh.instanceMatrix.needsUpdate=true
 }
 renderer.shadowMap.needsUpdate=true
}
// Check wave impacts each batch and slow subsidence twice a second. Damage is
// immutable so undo snapshots keep their own building state.
function settleBuildings(dt,inspect){
 if((!dt&&!sea.fragile&&!(inspect&&window.damLoad&&sea.erosion))||(action&&!action.camera)||movingGroup||$('#plansDialog').open)return
 let changed=false,fallen=false
 for(let i=objects.length-1;i>=0;i--){
  const o=objects[i]
  if(o===selected||o.kind==='spring'||o.kind==='basalt'||o.kind==='stones')continue
  const impact=dt?sea.waveHit(o,step)*dt:0
  const fragile=inspect&&sea.fragile&&(o.kind==='tower'||o.kind==='gate')
  const load=inspect&&window.damLoad?damLoad(o):0
  if(!impact&&!fragile&&!load)continue
  const base=height(o.x,o.z)
  let stress=0
  if(fragile)for(let k=0;k<8;k++){
   const a=k*PI/4,x=o.x+.65*o.size*cos(a),z=o.z+.65*o.size*sin(a)
   const gap=Math.abs(base-height(x,z))>.36*o.size
   const flood=height(x,z,sea.depth)>.14
   if(gap||flood)stress+=1-.8*height(x,z,sea.compaction)
  }
  if(!impact&&!load&&stress<=2)continue
  const prop=decorations.includes(o.kind)||o.kind==='mangrove'
  const damage=(o.damage||0)+load+.009*Math.max(0,stress-2)+impact*(prop?2:1)
  if(typeof grains!=='undefined'&&sea.erosion&&(impact&&damage>=.28||load&&damage>=.91)&&grains.cast(o)){
   effects.crumble(o);objects.splice(i,1);fallen=changed=true
   continue
  }
  if(damage>=1){
   // A collapsed mold leaves a shallow mound that can be sculpted again.
   effects.crumble(o)
   const radius=prop?0:.88*o.size
   if(radius)for(let z=Math.max(sea.margin,Math.floor((o.z+8-radius)/step));z<N-sea.margin&&z*step<=o.z+8+radius;z++){
    for(let x=Math.max(0,Math.floor((o.x+8-radius)/step));x<N&&x*step<=o.x+8+radius;x++){
     const cell=z*N+x,d=hypot(x*step-8-o.x,z*step-8-o.z)/radius
     if(d<1&&!sea.blocked[cell])sea.sculpt(cell,Math.min(2,heights[cell]+.32*o.size*(1-d*d)))
    }
   }
   objects.splice(i,1);fallen=true
  }
  else objects[i]={...o,damage}
  changed=true
 }
 if(fallen){updateGround();rebuild()}
 else if(changed)follow()
 if(fallen||changed&&dt)queueSave()
}
let parapets=new Map()
function rebuild(animate=false){
 parapets=joints(objects)
 physics.invalidate()
 movingBridges.clear()
 sea.setWalls(objects,step);updateWater()
 const old=structures.children.slice()
 structures.clear()
 for(const [i,o] of objects.entries()){
  const g=mold(o),h=g.userData.hinge,previous=old[i]?.userData.hinge
  if(animate&&h&&previous&&previous.value!==h.target){
   h.set(previous.value);movingBridges.add(h)
  }
  structures.add(g)
 }
 deposits.scatter();garden.sow();sandContacts();batchParts();follow()
}
function restore(state){
 window.sandProbe?.reset()
 movingGroup=null
 froth.array.fill(0);froth.needsUpdate=true
 selected=null;anchor=null
 $('#stopChain').hidden=true
 fauna.reset();effects.clear();current.array.fill(0)
 look=validLook(state.look)
 applyBoard(state.board);applyCoast(state.coast)
 heights.set(state.h);objects=state.items.slice();window.archSand?.load(state.vaults)
 sea.setWalls(objects,step);sea.reset(state.water);controls()
 // A generated river starts flowing. Loaded depth maps and subsequent
 // excavations are unaffected by this one-time fill.
 if(state.water?.channel&&!state.water.depth){
  for(let i=0;i<heights.length;i++){
   const f=state.water.channel[i]
   if(!f||i%N<14||sea.blocked[i])continue
   sea.depth[i]=Math.max(sea.depth[i],.096*f*f)
   sea.moisture[i]=Math.max(sea.moisture[i],f)
  }
 }
 updateGround();rebuild()
 if($('#bucket'))bucketHint()
}
function travel(from,to){
 if(!from.length)return
 const old=board?.margin
 to.push(snapshot());restore(from.pop());queueSave()
 if(old!==board?.margin)$('#home').click()
}
let stored
try{
 stored=window.LabSession?LabSession.read(key,s=>{
  const grid=a=>Array.isArray(a)&&a.length===N*N&&a.every(Number.isFinite)
  return grid(s.h)&&Array.isArray(s.items)&&s.items.every(o=>o&&typeof o==='object')&&
   ['depth','moisture','mud','compaction','ridges'].every(k=>s.water?.[k]==null||grid(s.water[k]))
 }):JSON.parse(localStorage.getItem(key))
}catch{}
const freshBeach=!stored||stored.h?.length!==N*N||!Array.isArray(stored.items)
if(freshBeach)stored=shoreBoard()
restore(stored)
if(freshBeach)queueSave()
$('#liveOcean').checked=false
$('#liveOcean').onchange=e=>{
 sea.live=e.target.checked
 $('#level').max=sea.live?.46:.28;$('#level').min=-$('#level').max
 $('#oceanOptions').hidden=!sea.live
 froth.array.fill(0);froth.needsUpdate=true
 controls();updateWater()
}
function waveControls(){
 if(!$('#tides').open)return
 const size=Number($('#waveSize').value)
 const name=['','Petite','Douce','Moyenne','Grande','Géante'][size]
 $('#waveName').textContent=name
 $('#waveSize').setAttribute('aria-valuetext',name)
 const active=sea.pulse&&sea.pulse.tick<Shore.waveDuration(sea.pulse.size)
 const chart=$('#waveProfile')
 if(chart){
  const shown=active?sea.pulse.size:size
  const peak=Shore.wavePeak(shown)
  const y=t=>43-peak*28*Math.sin(Math.PI*t)**2
  if(chart.dataset.size!==String(shown)){
   chart.dataset.size=shown
   $('#surgeShape').setAttribute('d','M-2 56 '+Array.from({length:61},(_,i)=>'L'+i*5+' '+y(i/60)).join(' ')+' L302 56Z')
  }
  const clock=$('#waveClock')
  clock.style.display=active?'':'none'
  if(active){
   const t=sea.pulse.tick/Shore.waveDuration(shown)
   clock.setAttribute('cx',300*t);clock.setAttribute('cy',y(t))
  }
  const risk=active?!!sea.waveBase:$('#waveDamage').checked&&size>=3
  const text=(active?'En cours':'Crête prévue')+' · +'+peak.toFixed(2).replace('.',',')+' · '+(risk?'Dégâts possibles':'Sans dégâts directs')
  const note=$('#waveRisk')
  if(note.textContent!==text){note.textContent=text;note.style.color=risk?'#933915':'#165c52'}
 }
 $('#swell').disabled=!!active
 $('#swell span').textContent=active?(paused?'Vague en attente':'Vague en cours…'):paused?'Lancer à la reprise':'Lancer la vague'
}
$('#waveSize').oninput=waveControls
$('#waveDamage').onchange=waveControls
$('#swell').onclick=()=>{
 const before=snapshot()
 sea.launchWave(Number($('#waveSize').value),$('#waveDamage').checked)
 remember(before)
 $('#tides').close()
 requestDraw()
}
$('#tides').addEventListener('change',physics.invalidate)
$('#photo').addEventListener('click',physics.invalidate)
$('#tide').onchange=e=>{
 const level=sea.level,rising=cos(sea.phase)>=0
 if(sea.mode==='spring'||e.target.value==='spring'){
  const amplitude=e.target.value==='spring'?.54:sea.live?.46:.28
  const phase=Math.asin(Math.max(-1,Math.min(1,level/amplitude)))
  sea.phase=rising?phase:Math.PI-phase
 }
 sea.mode=e.target.value;controls();save()
}
$('#erosion').onchange=e=>{sea.erosion=e.target.checked;save()}
$('#loose').onchange=e=>{sea.loose=e.target.checked;save()}
$('#fragile').onchange=e=>{sea.fragile=e.target.checked;save()}
$('#waves').onchange=e=>{sea.waves=Number(e.target.value);save()}
$('#direction').onchange=e=>{sea.direction=e.target.value;queueSave()}
$('#drag').onchange=e=>{sea.drag=Number(e.target.value);queueSave()}
$('#currents').onchange=showCurrents
$('#sea').onclick=()=>{$('#tides').showModal();waveControls()}
$('#closeTides').onclick=()=>$('#tides').close()
function suspendBeach(){
 for(const pointerId of [...pointers.keys()])end({pointerId,type:'pointercancel'})
 if(!action)save()
}
window.addEventListener('pagehide',suspendBeach)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspendBeach()})
const svg=()=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 9V4h5m8 0h5v5m0 6v5h-5m-8 0H3v-5M9 12a3 3 0 1 0 6 0 3 3 0 1 0-6 0"/></svg>'
const tools={plans:'Plans',drawbridge:'Pont-levis',spring:'Source',river:'Rivière',pump:'Pompe',weir:'Seuil',add:'Ajouter',dig:'Creuser',rake:'Râteau',smooth:'Lisser',tamp:'Tasser',bucket:'Seau',tower:'Tour',wall:'Mur',gate:'Arche',stairs:'Escalier',flag:'Décor',erase:'Retirer',orbit:'Caméra',curve:'Courbe',terrace:'Relief',stamp:'Moule',ditch:'Chenal',lock:'Écluse',switcher:'Vanne',bridge:'Pont',tunnel:'Tunnel',canal:'Aqueduc',copy:'Copier',move:'Déplacer'}
const decorations=[...shoreProps,'pine','basalt','blossom','grass','flag','palm','parasol','shell','star','stones','wood']
const built=['mangrove','spring','tower','gate','stairs',...spans,...decorations]
const palette=$('#palette')
palette.onchange=()=>choose(palette.value)
const previewMat=new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.35,depthWrite:false})
const ring=new T.Mesh(new T.RingGeometry(.96,1,64),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.92,depthTest:false}))
const circleBrush=ring.geometry,squareBrush=new T.RingGeometry(.96*Math.SQRT2,Math.SQRT2,4,1,PI/4)
ring.rotation.x=-PI/2;ring.renderOrder=10;scene.add(ring)
function homeDistance(){return board?.diorama?32:board?36-board.margin*.18:17.2}
let tool,ghost,angle=0,size=1,action=null,yaw=board?.diorama ? .16 : .44,pitch=board ? .76 : .63,distance=homeDistance()
let centerX=0,centerZ=0
const pointer=new T.Vector2(),ray=new T.Raycaster(),pointers=new Map()
const ribbon=tracePreview()
$('#freehand').onchange=()=>{
 choose(tool)
}
$('#pathStyle').onchange=()=>{
 if($('#pathStyle').value==='stairs')$('#freehand').checked=false
 choose(tool)
}
function hidePreview(){ribbon.hide();ring.visible=false;if(footprint)footprint.visible=false;if(ghost)ghost.visible=false}
$('#finish').onchange=()=>{$('#hint').textContent=$('#finish').value==='level'?'Étire la hauteur de départ':'Glisse sur le sable'}
function bucketHint(){
 if(tool==='bucket')$('#hint').textContent=sea.bucket>0?'Seau rempli · Touche pour verser':'Seau vide · Touche l’eau'
}
function choose(id){
 if(id==='stairs'&&$('#freehand').checked&&$('#pathStyle').value==='stairs')$('#pathStyle').value='flight'
 if(id!=='plans')movingGroup=null
 tool=id;hidePreview();window.archSand?.section()
 const build=built.includes(id),decorating=decorations.includes(id)
 $('#finish').hidden=id!=='smooth'
 $('#movement').hidden=id!=='orbit'
 palette.hidden=!decorating
 if(decorating)palette.value=id
 $('#activeTool').textContent=decorating?palette.selectedOptions[0].text:tools[id]
 $('#size').hidden=picking.includes(id)||id==='orbit'||id==='plans'||id==='bucket'
 $('#rotate').hidden=!decorating&&!['plans','stamp','tower','gate','stairs','move','copy',...spans].includes(id)
 $('#hint').textContent=id==='orbit'?'Glisse · Pince pour zoomer':id==='erase'?'Choisis une construction à retirer':id==='wall'?'Trace une digue':decorating?'':build?'Touche pour poser':'Glisse sur le sable'
 if(id==='smooth')$('#finish').onchange()
 if(id==='rake')$('#hint').textContent='Glisse pour ratisser · Touche pour des cercles'
 if(id==='tamp')$('#hint').textContent='Tasse le sable humide'
 bucketHint()
 category(decorating?'flag':id)
 for(const b of $('#tools').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.id===(decorating?'flag':id)))
 canvas.style.cursor=id==='orbit'?'grab':'crosshair'
}
for(const id of groups.flatMap(g=>g.slice(1))){
 const title=tools[id]

 const b=document.createElement('button')
 b.id=id;paintButton(b,id,title);b.onclick=()=>id==='plans'?openPlans():choose(id==='flag'?palette.value:id)
 $('#tools').append(b)
}
workshop();coastMenu();notebook();customizeCoast()
choose(board?.diorama?'rake':'add')
$('#size input').oninput=e=>{size=.45+.11*Number(e.target.value);hidePreview();window.archSand?.section()}
$('#rotate').onclick=()=>{const turn=PI/($('#fine').checked?12:4);if(tool==='plans')planAngle+=turn;else if(selected)rotationOffset+=turn;else angle+=turn;hidePreview()}
$('#undo').onclick=()=>travel(undo,redo)
$('#redo').onclick=()=>travel(redo,undo)
$('#menu').onclick=()=>{hidePreview();$('#help').showModal()}
$('#close').onclick=()=>$('#help').close()
for(const id of ['clear','demo'])$('#'+id).onclick=()=>{
 const before=snapshot()
 restore(islandScene({h:original,items:id==='demo'?demo():[]}));$('#home').click()
 remember(before);$('#help').close()
}
const paintSky=horizon()
let photoDirty=true
function cameraView(){
 photoDirty=true
 const field=shoreView&&camera.aspect<.8?52:36
 if(camera.fov!==field){camera.fov=field;camera.updateProjectionMatrix()}
 if(shoreView){shoreCamera();hidePreview();return}
 const d=distance*Math.max(1,(board?.diorama?1.09:.98)/camera.aspect)
 const y=board?.diorama ? .42-1.78*clamp((distance-14)/16,0,1) : board ? .5-1.6*clamp((distance-15)/20,0,1):.67
 camera.position.set(centerX+d*sin(yaw)*cos(pitch),d*sin(pitch)+y,centerZ+d*cos(yaw)*cos(pitch))
 camera.lookAt(centerX,y,centerZ);camera.updateMatrixWorld()
 hidePreview()
}
installView()
$('#home').onclick=()=>{beachMode(false);centerX=centerZ=0;yaw=board?.diorama ? .16 : .44;pitch=board ? .76 : .63;distance=homeDistance();cameraView()}
function zoom(f){if(shoreView){shoreRange=clamp(shoreRange*f,.6,24);cameraView();return}distance=clamp(distance*f,6,board?44:30);cameraView()}
const graphics=graphicsProfile(),renderBeach=beachLens()
window.onresize=()=>{
 graphics.resize()
 camera.aspect=innerWidth/innerHeight
 camera.updateProjectionMatrix();cameraView()
}
window.onresize()
function hit(e){
 pointer.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2)
 ray.setFromCamera(pointer,camera)
 if(tool==='flag'){
  const hit=ray.intersectObjects(structures.children,true)[0]
  if(hit){
   const tower=pieceIndex(hit.object)
   const obj=objects[tower]
   if(obj.kind==='tower')return {x:obj.x,z:obj.z,y:height(obj.x,obj.z),tower}
  }
 }
 if(picking.includes(tool)&&!selected){
  const m=ray.intersectObjects(structures.children,true)[0]
  return m?{index:pieceIndex(m.object),...m.point}:null
 }
 if(tool==='bucket'&&!sea.bucket){
  const wet=ray.intersectObject(water)[0]?.point
  if(wet&&Math.abs(wet.x)<7.95&&Math.abs(wet.z)<7.95&&height(wet.x,wet.z,sea.depth)>.002)return wet
 }
 if(window.archSand&&$('#volumeBrush').checked&&['add','dig'].includes(tool)){
  const plane=new T.Plane(new T.Vector3(0,1,0),-Number($('#cutLevel').value)/8)
  const hit=ray.ray.intersectPlane(plane,new T.Vector3())
  if(hit&&$('#snap').checked){
   hit.x=Math.round(hit.x*4)/4;hit.z=Math.round(hit.z*4)/4
  }
  return hit&&Math.max(Math.abs(hit.x),Math.abs(hit.z)+sea.margin*step)<7.96?hit:null
 }
 const p=ray.intersectObject(ground)[0]?.point
 if(p&&$('#snap').checked){
  p.x=Math.round(p.x*4)/4;p.z=Math.round(p.z*4)/4
  p.y=height(p.x,p.z)
 }
 if(board)return p&&Math.abs(p.x)<=8&&Math.abs(p.z)<=8-board.margin*step?p:null
 return p&&hypot(p.x,p.z)<6.65?p:null
}
let smoothingBuffer
function brush(p,toolOverride=tool){
 const tool=toolOverride
 if(window.archSand&&$('#volumeBrush').checked&&(tool==='dig'||tool==='add')){
  archSand.sculpt(p.x,p.z,.39*size,Number($('#cutLevel').value)/8,tool==='add')
  return
 }
 const strength=tool==='tamp'?1:Number($('#strength').value)/100
 const level=tool==='smooth'&&$('#finish').value==='level',square=$('#square').checked
 const hardness=tool==='tamp'?0:Number($('#hardness').value)/100
 const material=$('#mix').value,altitude=Number($('#altitude').value)/100,tiers=$('#rimShape').value==='tiers'
 const radius=(tool==='terrace'?1.15:.68)*size
 let copy=heights
 if(tool==='smooth'&&!level){
  // Read a stable stencil, reusing one buffer across interpolated dabs.
  copy=smoothingBuffer??=new Float32Array(heights.length)
  const left=Math.max(0,Math.floor((p.x+8-radius)/step)-2)
  const right=Math.min(N,Math.ceil((p.x+8+radius)/step)+2)
  const end=Math.min(N,Math.ceil((p.z+8+radius)/step)+2)
  for(let row=Math.max(0,Math.floor((p.z+8-radius)/step)-2);row<end;row++)
   copy.set(heights.subarray(row*N+left,row*N+right),row*N+left)
 }
 const edge=board?board.margin:2,side=board?0:2
 for(let z=Math.max(edge,Math.floor((p.z+8-radius)/step));z<Math.min(N-edge,(p.z+8+radius)/step);z++){
  for(let x=Math.max(side,Math.floor((p.x+8-radius)/step));x<Math.min(N-side,(p.x+8+radius)/step);x++){
   const i=x+z*N,dx=verts.getX(i)-p.x,dz=verts.getZ(i)-p.z
   const d=(square?Math.max(Math.abs(dx),Math.abs(dz)):hypot(dx,dz))/radius
   if(d>=1)continue
   const falloff=Math.max(0,(d-hardness)/(1-hardness))
   const weight=(1-falloff*falloff)**2*strength,old=heights[i]
   if(tool==='terrace'){
    const target=tiers?altitude-.22*Math.floor(d*4):altitude
    sea.sculpt(i,old+Math.min(1,(1-falloff)*6)*(target-old))
    continue
   }
   if(tool==='tamp'){
    if(sea.tamp(i,weight)&&action)action.packed=true
   }else if(level){
    const target=action?.start?.y??p.y
    sea.sculpt(i,old+(target-old)*Math.min(1,(1-falloff)*5*strength))
   }else if(tool==='smooth'){
    let total=0
    for(let j=-2;j<=2;j++)for(let k=-2;k<=2;k++)total+=copy[clamp(z+j,board?.margin||0,N-1-(board?.margin||0))*N+clamp(x+k,0,N-1)]
    sea.sculpt(i,old+Math.min(1,weight)*(total/25-copy[i]))
   }else{
    sea.sculpt(i,clamp(old+weight*(tool==='add'?.105:-.105),-.95,2))
    if(tool==='add')sea.mix(i,material,.68*weight)
   }

  }
 }
}
function piece(p){
 const obj={kind:tool,size,x:p.x,z:p.z,angle}
 if(tool==='flag'&&p.tower!==undefined)obj.lift=1.85*objects[p.tower].size
 return obj
}
function preview(p){
 hidePreview()
 if(!p)return
 if(action?.stroke)return ribbon.show(action.stroke,p)
 if(tool==='plans')return planPreview(p)
 if(built.includes(tool)||selected||(['ditch','river'].includes(tool)&&action?.start)){
  if(ghost)scene.remove(ghost)
  ghost=new T.Group()
  if(tool==='ditch'||tool==='river'){
   const o=segment('wall',action.start,p)
   const line=box(ghost,previewMat,o.x,p.y+.04,o.z,o.len*size,.08,size)
   line.rotation.y=o.angle;line.castShadow=false
  }else for(const o of plan(p)){
   const part=mold(o,true)
   part.traverse(m=>m.castShadow=false)
   place(part,o);ghost.add(part)
  }
  scene.add(ghost)
 }else if(tool!=='orbit'){
  const volume=window.archSand&&$('#volumeBrush').checked&&['add','dig'].includes(tool)
  if(volume)archSand.section(p)
  ring.geometry=!volume&&tool!=='stamp'&&tool!=='bucket'&&tool!=='erase'&&$('#square').checked?squareBrush:circleBrush
  ring.position.set(p.x,p.y+.02,p.z);ring.scale.setScalar(tool==='bucket'?.4:tool==='erase'?.32:tool==='stamp'?.95*size:tool==='terrace'?1.15*size:window.archSand&&$('#volumeBrush').checked&&['add','dig'].includes(tool)?.39*size:.68*size)
  ring.material.color.setHex(tool==='erase'?0xff6945:0xffffff)
  ring.visible=true
 }
}
function sculpt(p){
 physics.invalidate()
 if(!paused&&wildlifeToggle.checked)for(const c of crabs){
  const dx=c.g.position.x-p.x,dz=c.g.position.z-p.z
  if(hypot(dx,dz)<1.1*size){c.heading=Math.atan2(dz,dx);c.wait=-.1;c.flee=.8}
 }
 const a=action.last||p
 const steps=Math.max(1,Math.ceil(hypot(a.x-p.x,a.z-p.z)/(.19*size)))
 if(tool==='rake')rakeSand(a,p)
 else if(window.archSand&&$('#volumeBrush').checked&&['add','dig'].includes(tool))
  archSand.stroke(a,p,steps,.39*size,Number($('#cutLevel').value)/8,tool==='add')
 else for(let i=1;i<=steps;i++)brush({x:a.x+(p.x-a.x)*i/steps,z:a.z+(p.z-a.z)*i/steps})
 action.last=p;action.changed=true
 if(['add','dig','terrace'].includes(tool))effects.scatter(p)
 if(tool==='dig'&&window.archSand&&!$('#volumeBrush').checked)archSand.check()
 const volume=window.archSand&&(archSand.mesh||(['add','dig'].includes(tool)&&$('#volumeBrush').checked))
 if(window.brushFlow&&!volume&&!lab){
  action.local=brushFlow.bounds(a,p,size,tool,sea.margin,N,step)
  updateGround(0,action.local.draw)
 }else if(tool==='tamp')updateWater()
 else{updateGround();follow()}
}
function gesture(){
 const [a,b]=pointers.values()
 return b?{x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,twist:Math.atan2(b.clientY-a.clientY,b.clientX-a.clientX),d:Math.max(1,hypot(a.clientX-b.clientX,a.clientY-b.clientY))}:{x:a.clientX,y:a.clientY,d:0}
}
canvas.oncontextmenu=e=>e.preventDefault()
// Anchor the zoom to a horizontal plane through the terrain under the fingers.
// Only raycast the terrain at the start of the pinch.
function beachAnchor(x,y){
 pointer.set(x/innerWidth*2-1,1-y/innerHeight*2)
 ray.setFromCamera(pointer,camera)
 const p=ray.intersectObject(ground)[0]?.point
 if(!p)return
 return {point:p,plane:new T.Plane(new T.Vector3(0,1,0),-p.y)}
}
function anchorBeach(anchor,x,y){
 if(!anchor)return
 pointer.set(x/innerWidth*2-1,1-y/innerHeight*2)
 ray.setFromCamera(pointer,camera)
 const p=ray.ray.intersectPlane(anchor.plane,new T.Vector3())
 if(!p)return
 const maxZ=board?8-board.margin*step:7
 centerX=clamp(centerX+anchor.point.x-p.x,-8,8)
 centerZ=clamp(centerZ+anchor.point.z-p.z,-maxZ,maxZ)
 cameraView()
}
function aimBeach(e){
 if(!action?.offset)return e
 return {clientX:e.clientX,clientY:e.clientY-action.offset}
}
canvas.onwheel=e=>{
 e.preventDefault()
 if(action)return
 const anchor=window.cameraNext&&!shoreView&&beachAnchor(e.clientX,e.clientY)
 zoom(Math.exp(.001*e.deltaY));anchorBeach(anchor,e.clientX,e.clientY)
}
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId)
 document.body.classList.add("working")
 pointers.set(e.pointerId,e)
 if(pointers.size>1||e.button!==0||e.shiftKey||tool==='orbit'){
  if(action?.changed)restore(action.before)
  const pan=!shoreView&&(window.cameraNext&&pointers.size===2||e.shiftKey||e.button===1||(tool==='orbit'&&$('#movement').value==='pan'))
  const g=gesture()
  action={camera:g,pan,anchor:pan&&window.cameraNext&&beachAnchor(g.x,g.y)}
  hidePreview();return
 }
 const offset=e.pointerType==='touch'&&$('#offsetBrush')?.checked&&
  ['dig','smooth','rake','tamp','terrace','add','wall','curve','ditch','river','tower'].includes(tool)?Number($('#brushGap')?.value||54):0
 const p=hit(offset?{clientX:e.clientX,clientY:e.clientY-offset}:e)
 action={start:p,before:snapshot(),offset}
 if(tool==='stairs'&&!freehand()&&['stairs','flight'].includes($('#pathStyle').value)){
  action.turn=startStairTurn(e)
  if(action.turn){hidePreview();return}
 }
 if(p&&freehand())action.stroke=[p]
 preview(p)
 if(p&&['add','dig','smooth','rake','tamp','terrace'].includes(tool))sculpt(p)
}
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId)){
  if(!action&&e.pointerType==='mouse')preview(hit(e))
  return
 }
 pointers.set(e.pointerId,e)
 if(action?.turn){turnStair(e);return}
 if(action?.camera){
  const g=gesture(),a=action.camera
  if(window.cameraNext&&a.d&&g.d){
   const angle=g.twist-a.twist
   if(Math.min(a.d,g.d)>28)yaw+=Math.atan2(sin(angle),cos(angle))
  }
  if(action.anchor){
   zoom(a.d&&g.d?a.d/g.d:1)
   anchorBeach(action.anchor,g.x,g.y)
   action.camera=g;return
  }
  if(action.pan){
   const f=distance*Math.max(1,(board?.diorama?1.09:.98)/camera.aspect)*.65/innerHeight
   const dx=(g.x-a.x)*f,dz=(g.y-a.y)*f/sin(pitch),maxZ=board?8-board.margin*step:7
   centerX=clamp(centerX-dx*cos(yaw)-dz*sin(yaw),-8,8)
   centerZ=clamp(centerZ+dx*sin(yaw)-dz*cos(yaw),-maxZ,maxZ)
  }else{
   yaw-=(g.x-a.x)*.008
   if(shoreView)tilt=clamp(tilt+(g.y-a.y)*.004,-.65,.78)
   else pitch=clamp(pitch+(g.y-a.y)*.007,.25,1.48)
  }
  zoom(a.d&&g.d?a.d/g.d:1);action.camera=g;return
 }
 const p=hit(aimBeach(e))
 if(p&&action?.changed&&hypot(p.x-action.last.x,p.z-action.last.z)>.008)sculpt(p)
 preview(p)
}
function end(e){
 if(!pointers.delete(e.pointerId))return
 if(!pointers.size)document.body.classList.remove("working")
 if(!action)return
 const a=action
 if(a.camera&&pointers.size){
  const g=gesture()
  action.camera=g
  if(action.pan&&window.cameraNext)action.anchor=beachAnchor(g.x,g.y)
  return
 }
 if(a.turn){
  if(e.type==='pointercancel'){
   if(a.changed)restore(a.before)
  }else{
   turnStair(e)
   if(a.changed){rebuild();remember(a.before)}
  }
  action=null;hidePreview();return
 }
 if(!a.camera){
  const p=hit(aimBeach(e))
  if(a.local&&e.type!=='pointercancel'){updateGround();follow()}
  if(e.type==='pointercancel'){
   if(a.changed)restore(a.before)
  }else if(tool==='tamp'&&a.changed&&!a.packed)$('#hint').textContent='Humidifie le sable avec le seau'
  else if(a.changed){window.archSand?.check();remember(a.before);if(tool==='tamp')$('#hint').textContent='Sable tassé'}
  else if(a.stroke){
   if(p&&commitStroke(a.stroke,p)){rebuild();remember(a.before)}
  }
  else if(a.start&&p){
   if(tool==='plans'){
    if(!template)capturePlan(a.start,p)
    else{
     const parts=projectPlan(p)
     const outside=q=>Math.abs(q.x)>8||Math.abs(q.z)>8-sea.margin*step
     if(objects.length+parts.length-(movingGroup?.size||0)>1500)$('#hint').textContent='Trop de pièces'
     else if(parts.some(o=>outside(o)||spans.includes(o.kind)&&endPoints(o).some(outside)))$('#hint').textContent='Reste dans la carte'
     else{
      if(movingGroup)objects=objects.filter(o=>!movingGroup.has(o))
      for(const o of parts)if(o.kind==='tunnel')carve(...endPoints(o),true)
      objects.push(...(window.archSand?archSand.convert(parts):parts));updateGround();rebuild();remember(a.before)
      if(movingGroup){choose('move');$('#hint').textContent='Groupe déplacé'}
      else $('#hint').textContent='Plan posé'
     }
    }
    action=null;hidePreview();return
   }
   if(tool==='stamp'){
    if(stamp(p)){effects.scatter(p);remember(a.before)}
    action=null;hidePreview();return
   }
   if(tool==='bucket'){
    const i=Math.round((p.z+8)/step)*N+Math.round((p.x+8)/step)
    if(sea.transfer(i)){updateWater();remember(a.before);bucketHint()}
    else $('#hint').textContent=sea.bucket?'Choisis un emplacement libre':'Prélève de l’eau dans la mer ou un bassin'
    action=null;hidePreview();return
   }
   if(tool==='river'){
    if(!river(a.start,p)){action=null;hidePreview();return}
   }else if(tool==='ditch'){
    carve(a.start,p)
    if($('#mirror').checked)carve({x:-a.start.x,z:a.start.z},{x:-p.x,z:p.z})
    updateGround()
   }else if(picking.includes(tool)&&tool!=='erase'){
    if(!editPiece(p)){action=null;hidePreview();return}
   }else if(tool==='erase'&&p.index>=0){
    const obj=objects[p.index]
    if(obj.kind==='tower'&&obj.flag&&a.start.y>height(obj.x,obj.z)+1.85*obj.size){
     objects[p.index]={...obj,flag:0}
    }else objects.splice(p.index,1)
   }
   else if(tool==='flag'&&p.tower!==undefined){
    const tower=objects[p.tower]
    objects[p.tower]={...tower,flag:tower.flag===red?0x0b969a:red}
   }
   else if(shoreProps.includes(tool)||tool==='spring'||spans.includes(tool)||(built.includes(tool)&&height(p.x,p.z,sea.depth)<.012)){
    const parts=plan(p)
    if(objects.length+parts.length>1500){$('#hint').textContent='Trop de pièces';action=null;hidePreview();return}
    if(parts.some(o=>Math.abs(o.x)>8||Math.abs(o.z)>8-sea.margin*step)){
     $('#hint').textContent='Reste dans la carte';action=null;hidePreview();return
    }
    if(['wall','curve'].includes(tool)&&$('#chain').checked){
     anchor=parts.tip
     $('#stopChain').hidden=false
    }
    for(const o of (window.archSand?archSand.convert(parts):parts)){
     if(o.kind==='tunnel'){carve(...endPoints(o),true);updateGround()}
     objects.push(o)
    }
   }
   else {$('#hint').textContent='Choisis une zone de sable émergée';action=null;hidePreview();return}
   rebuild(tool==='switcher'&&!paused);remember(a.before)
  }
 }
 action=null;hidePreview()
}
canvas.onpointerup=canvas.onpointercancel=end
canvas.onlostpointercapture=e=>{
 if(pointers.has(e.pointerId))end({pointerId:e.pointerId,type:'pointercancel'})
}
canvas.onpointerleave=hidePreview
let paused=false
$('#freeze').onclick=()=>{
 physics.invalidate()
 paused=!paused
 $('#freeze').textContent=paused?'▶':''
 $('#freeze').title=paused?'Reprendre (Espace)':'Pause (Espace)'
 $('#freeze').setAttribute('aria-label',paused?'Reprendre':'Mettre en pause')
 $('#freeze').setAttribute('aria-pressed',String(paused))
}
window.onkeydown=e=>{
 if($('dialog[open]')||action)return
 if(lab){
  if(e.key==='Escape')lab.leave()
  else if(e.code==='Space'&&!e.repeat&&!['SELECT','INPUT','BUTTON'].includes(e.target.tagName)){e.preventDefault();lab.toggle()}
  return
 }
 if(e.code==='Space'&&!ambiance.photo&&!e.repeat&&!['SELECT','INPUT','BUTTON'].includes(e.target.tagName)){
  e.preventDefault();$('#freeze').click();return
 }
 if(e.key==='Escape'&&shoreView&&!ambiance.photo){beachMode(false);return}
 if(e.key==='Escape'&&anchor){$('#stopChain').click();return}
 if(e.key.toLowerCase()==='p'||(ambiance.photo&&e.key==='Escape')){
  $(ambiance.photo?'#back':'#photo').click();return
 }
 if(ambiance.photo)return
 if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){
  e.preventDefault();$(e.shiftKey?'#redo':'#undo').click()
 }else if(e.key.toLowerCase()==='r')$('#rotate').click()
}
const ambiance=createAmbiance()
createLibrary()
if(typeof nextLab==='undefined')sharedBoard();else addEventListener('DOMContentLoaded',sharedBoard,{once:true})
let fpsStart=0,frames=0,elapsed=0,last=0,accumulator=0,ticks=0
let deadline=0,dirtyFrame=true
function requestDraw(){dirtyFrame=true}
for(const event of ['pointermove','pointerdown','pointerup','pointercancel','wheel','input','change','click','keydown','resize','close']){
 window.addEventListener(event,requestDraw,true)
}
document.addEventListener('visibilitychange',()=>{
 physics.invalidate()
 last=performance.now();deadline=0;requestDraw()
})
function frame(t){
 requestAnimationFrame(frame)
 if(document.hidden||$('#library').open){last=t;return}
 const resting=!action&&!dirtyFrame&&!ambiance.photo&&window.studioNext?.idle()
 if(resting&&t-last<65)return
 if((graphics.eco||window.engine20)&&!ambiance.photo){
  if(t+.5<deadline)return
  deadline=(t-deadline>33?t:deadline)+(window.engine20?.step()??1000/30)
 }else deadline=t
 if(paused&&!dirtyFrame&&!ambiance.photo){last=t;return}
 dirtyFrame=false
 if(!$('#fps').hidden&&!ambiance.photo)frames++
 if(!$('#fps').hidden&&t-fpsStart>=1000){
  $('#fps').textContent=Math.round(1000*frames/(t-fpsStart))+' FPS'
  fpsStart=t;frames=0
 }
 window.nextProfile?.tick()
 const interval=t-last
 const dt=paused?0:Math.min(.2,Math.max(0,interval/1000)*Number($('#speed').value))
 last=t
 detailLevel()
 if(ambiance.photo){
  if(photoDirty){renderBeach();photoDirty=false}
  return
 }
 if(!resting&&!paused&&!$('#help').open)graphics.sample(interval)
 elapsed+=dt
 ambiance.step(dt)
 if(!paused&&!window.forecasting&&!action?.changed&&!$('#help').open){
  physics.advance(dt)
 }else if(!paused&&action?.local&&!$('#help').open&&!window.forecasting){
  if(brushFlow.advance(sea,action,dt))updateWater(0,action.local.draw)
 }
 if(shoreView)shoreCamera()
 moveBridges(dt)
 animateLife(elapsed,dt)
 if(!paused){effects.tick(dt);window.archSand?.tick(dt)}
 if(window.beachView?.active)return
 if(typeof surfNext!=='undefined')surfNext.animate(dt)
 streams.animate(elapsed)
 const blend=water.material.uniforms.blend
 blend.value=paused||!waterBlendTime?1:Math.min(1,blend.value+dt/waterBlendTime)
 water.material.uniforms.t.value=elapsed
 renderBeach();window.firstScene?.()
}
requestAnimationFrame(frame)
$('#startLab').onclick=async()=>{
 const button=$('#startLab')
 button.disabled=true
 try{
  if(typeof startLaboratory==='undefined'){
   const load=(tag,url)=>new Promise((resolve,reject)=>{
    const el=document.createElement(tag)
    el.onload=resolve;el.onerror=reject
    if(tag==='link'){el.rel='stylesheet';el.href=url}else el.src=url
    document.head.append(el)
   })
   const basePath=typeof nextLab!=='undefined'?'../estran/':''
   await Promise.all([load('link',basePath+'laboratory.css'),load('script',basePath+'laboratory.js')])
  }
  $('#help').close()
  startLaboratory()
 }catch(error){
  console.error(error)
  $('#help').showModal()
  $('#labIntro').textContent='Chargement impossible. Réessaie dans un instant.'
 }finally{button.disabled=false}
}
if(location.hash==='#laboratoire')$('#startLab').click()
// Link to the gallery without replacing the current beach or its autosave.
function openBeachGallery(){
 if(location.hash==='#paysages'&&!$('#library').open)$('#beaches').click()
}
if(location.hash==='#paysages')requestAnimationFrame(openBeachGallery)
addEventListener('hashchange',openBeachGallery)
