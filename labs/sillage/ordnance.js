// The tactical simulation resolves collisions in the map plane. Altitude
// separates launch lanes visually and converges on the target at impact.
const {sin,cos,min,max,hypot,PI}=Math
export function altitude(m){
 const age=(m.swarm?5.8:5)-m.life
 const approach=min(1,max(0,(hypot(m.x-m.target.x,m.y-m.target.y)-m.target.r)/12))
 return (1.3+1.1*sin(m.phase))*sin(min(1,age*1.6)*PI*.5)*approach
}
export const roundScale=m=>m.swarm?.84:1.19
export function engineSample(m,time){
 const r=roundScale(m)
 return {x:m.x-r*cos(m.a),y:m.y-r*sin(m.a),z:altitude(m),time,phase:m.phase,angle:Math.atan2(m.vy,m.vx),hot:m.swarm}
}

// Revolved sections and swept stabilisers share one vertex-coloured mesh.
function casing(T,heavy){
 const xyz=[],rgb=[],paint=new T.Color()
 const graphite=0x202534,steel=0x647387,ceramic=0xe6e1d3,band=heavy?0x0fa7da:0xf35c13
 const profile=heavy?
 [[-1,.16,graphite],[-.94,.18,steel],[-.82,.13,graphite],[-.8,.2,steel],[-.74,.2,band],[-.69,.2,graphite],[-.61,.19,ceramic],[-.19,.19,graphite],[-.14,.2,steel],[.08,.2,graphite],[.13,.19,ceramic],[.53,.19,band],[.65,.18,steel],[.84,.14,graphite],[.98,.08,band],[1.02,0]]:
 [[-1,.1,graphite],[-.95,.115,steel],[-.85,.075,graphite],[-.8,.124,band],[-.7,.124,steel],[-.65,.12,ceramic],[.09,.12,graphite],[.16,.119,ceramic],[.48,.119,band],[.59,.114,graphite],[.75,.093,steel],[1.13,.004]]
 const sides=heavy?12:8
 function quad(a,b,c,d,tint){
  paint.set(tint)
  for(const v of [a,b,c,a,c,d]){xyz.push(...v);rgb.push(paint.r,paint.g,paint.b)}
 }
 const point=([x,r],a)=>[x,r*cos(a),r*sin(a)]
 for(let i=1;i<profile.length;i++)for(let j=0;j<sides;j++){
  const u=profile[i-1],v=profile[i],a=2*PI*j/sides,b=2*PI*(j+1)/sides
  quad(point(u,a),point(u,b),point(v,b),point(v,a),u[2])
 }
 for(let j=0;j<4;j++){
  const angle=j*PI/2
  // Raised service spines between the fins, with individual locking bands.
  const phi=angle+PI/4,skin=heavy?.19:.12
  const panel=(start,end,radius,width,tint)=>{
   const l=phi-width,r=phi+width
   quad(point([start,radius],l),point([start,radius],r),
    point([end,radius],r),point([end,radius],l),tint)
  }
  panel(-.77,.41,skin+.016,.18,graphite)
  panel(-.56,.36,skin+.021,.095,steel)
  if(heavy){
   for(const u of [-.54,-.27,.17,.34])panel(u,u+.045,skin+.026,.16,ceramic)
   for(let i=0;i<5;i++)panel(-.14+.047*i,-.12+.047*i,skin+.028,.13,graphite)
   panel(-.7,-.61,skin+.03,.1,band)
  }
  for(const [x,r,w,h] of [[-.83,heavy?.175:.105,.55,heavy?.29:.31],[.24,heavy?.17:.11,.24,.13]]){
   const outline=[[x,r],[x-.13,r+h],[x+.09,r+h],[x+w,r]]
   const edge=s=>outline.map(([u,v])=>[u,v*cos(angle)-s*sin(angle),v*sin(angle)+s*cos(angle)])
   const a=edge(.022),b=edge(-.022)
   quad(...a,graphite);quad(...b.reverse(),steel);b.reverse()
   for(let i=0;i<4;i++){const k=(i+1)%4;quad(a[i],b[i],b[k],a[k],i===1?band:steel)}
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 geo.computeVertexNormals()
 return geo
}

// A soft particle with a ragged silhouette. Opacity is encoded in the
// instance transform's unused Z scale so the entire wake takes one draw.
function cloud(T,light){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:light?T.AdditiveBlending:T.NormalBlending,
  vertexShader:`
   varying vec2 uv0;varying vec4 tint;
   void main(){
    uv0=uv*2.-1.;tint=vec4(instanceColor,instanceMatrix[2].z);
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   varying vec2 uv0;varying vec4 tint;
   float hash(vec2 p){return fract(sin(dot(p,vec2(12.99,78.233)))*43758.5453);}
   float noise(vec2 p){
    vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
    return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+1.),u.x),u.y);
   }
   void main(){
    float d=dot(uv0,uv0);
    if(d>1.)discard;
    ${light?'float opacity=exp(-6.*d)+1.4*exp(-38.*d);':
     'float n=.65*noise(uv0*3.)+.35*noise(uv0*8.);float opacity=(1.-smoothstep(.0,.56+n*.58,d))*n;'}
    gl_FragColor=vec4(tint.rgb,min(1.,tint.a*opacity));
    #include <colorspace_fragment>
   }`
 })
}
export function ordnance(T,scene,small){
 const transform=new T.Object3D(),color=new T.Color()
 function pool(geo,material,n){
  const mesh=new T.InstancedMesh(geo,material,n)
  mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  if(material.isShaderMaterial)mesh.setColorAt(0,color)
  mesh.count=0;scene.add(mesh)
  return mesh
 }
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.42,roughness:.4,side:T.DoubleSide})
 const darts=pool(casing(T,false),metal,72),torpedoes=pool(casing(T,true),metal,32)
 const plane=new T.PlaneGeometry(1,1)
 const smoke=pool(plane,cloud(T,false),small?2100:3000),glow=pool(plane,cloud(T,true),780)
 smoke.renderOrder=3;glow.renderOrder=4
 const batches=[darts,torpedoes,smoke,glow]
 function emit(mesh,x,y,z,a,w,h,opacity,tint){
  if(mesh.count>=mesh.instanceMatrix.count)return
  transform.position.set(x,y,z);transform.rotation.set(0,0,a)
  transform.scale.set(w,h,opacity);transform.updateMatrix()
  mesh.setMatrixAt(mesh.count,transform.matrix)
  mesh.setColorAt(mesh.count++,color.set(tint))
 }
 return (g,{project,w,h,k,portrait})=>{
  for(const batch of batches)batch.count=0
  const screen=o=>{
   const [u,v]=project(o)
   return [(u-w/2)/k,(h/2-v)/k]
  }
  for(const wake of g.wakes){
   const age=g.time-wake.time
   if(small&&wake.skip&&age>.85)continue
   const [u,v]=screen(wake),f=age/1.65,s=wake.phase+wake.time*12
   const x=u+sin(s)*(.08+f*.42),y=v+wake.z*.53+cos(s)*(.08+f*.42)
   const size=(wake.hot?.84:1.16)+f*2.7
   const a=-wake.angle-(portrait?PI/2:0)+.16*sin(s)
   emit(smoke,x,y,2+wake.z,a,size+1.65,size,(1-f)*.83,age<.13?(wake.hot?0x914625:0x406d8d):0x241d24)
   if(age<.27)emit(glow,x,y,2.1+wake.z,a,3.8,1.4,.28*(1-age/.27),wake.hot?0xff731a:0x50caff)
  }
  // Embers light up the irregular knots of debris before they cool.
  for(const e of g.events){
   if(e.type!=='break'&&e.type!=='pulse'&&e.type!=='ember')continue
   const age=g.time-e.start
   if(age>1.6)continue
   const [x,y]=screen(e),r=e.size,blue=e.type==='pulse'
   const n=e.type==='ember'?4:small?12:21
   for(let i=0;i<n;i++){
    const a=2.4*i+e.x,reach=r*(.4+2.7*age)*(1+.48*sin(41*i))
    const u=x+cos(a)*reach,v=y+sin(a)*reach*.8,d=r*(.7+age*1.7)
    emit(smoke,u,v,3+sin(a),a+age,1.5*d,d,.82*(1-age/1.6),0x241e26)
    if(age<.55)emit(glow,u,v,4,a,d*2,d,.88*(1-age/.55),blue?0x5daaff:0xff7c13)
   }
  }
  for(const m of g.shots){
   if(!m.missile)continue
   const mesh=m.swarm?darts:torpedoes
   if(mesh.count>=mesh.instanceMatrix.count)continue
   const [x,y0]=screen(m),lift=altitude(m),y=y0+lift*.53,z=2.3+lift
   const a=-m.a-(portrait?PI/2:0),r=roundScale(m)
   const flicker=.92+.08*sin(g.time*82+m.phase)
   transform.position.set(x,y,z)
   transform.rotation.set(g.time*3+m.phase,-.16*sin(g.time*5+m.phase),a,'ZYX')
   transform.scale.setScalar(r);transform.updateMatrix()
   mesh.setMatrixAt(mesh.count++,transform.matrix)
   const dx=r*cos(a),dy=r*sin(a),hot=m.swarm?0xff6a09:0x199dff
   const length=flicker*min(1,hypot(m.vx,m.vy)/18)
   emit(glow,x-dx,y-dy,z,a,4*r,3*r,.67,hot)
   emit(glow,x-dx*(1+.58*length),y-dy*(1+.58*length),z,a,3.8*r*length,.72*r,.96,hot)
   emit(glow,x-dx*1.26,y-dy*1.26,z+.03,a,1.82*r,.34*r,1.2,0xffffef)
  }
  for(const mesh of batches)if(mesh.count){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
}
