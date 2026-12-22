const {sin,cos,min,max,hypot,PI}=Math
// Measure the entire casing, nose to nozzle. Tactical scale is calibrated
// against the ~15-unit Zénith flagship. The range uses free-flight metres.
export const roundScale=(m,metresPerUnit=32)=>m.swarm?6/(2.13*metresPerUnit):20/(2.02*metresPerUnit)
export function engineSample(m,time){
 const r=roundScale(m)
 return {x:m.x-r*cos(m.a)*cos(m.pitch),y:m.y-r*sin(m.a)*cos(m.pitch),z:m.z-r*sin(m.pitch),time,phase:m.phase,angle:Math.atan2(m.vy,m.vx),pitch:Math.atan2(m.vz,hypot(m.vx,m.vy)),hot:m.swarm}
}

// Revolved sections and swept stabilisers share one vertex-coloured mesh.
export function casing(T,heavy){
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
    uv0=uv*2.-1.;tint=vec4(instanceColor,length(instanceMatrix[2].xyz));
    vec4 pos=modelViewMatrix*instanceMatrix*vec4(position,1.);
    float diameter=length(instanceMatrix[0].xyz);
    if(abs(diameter-length(instanceMatrix[1].xyz))<.001){
     pos=modelViewMatrix*instanceMatrix[3];
     pos.xy+=position.xy*diameter;
    }
    gl_Position=projectionMatrix*pos;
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
 const shields=screens(T,scene,small)
 const batches=[darts,torpedoes,smoke,glow]
 function emit(mesh,x,y,z,a,w,h,opacity,tint,pitch=0){
  if(mesh.count>=mesh.instanceMatrix.count)return
  transform.position.set(x,y,z);transform.rotation.set(0,-pitch,a,'ZYX')
  transform.scale.set(w,h,opacity);transform.updateMatrix()
  mesh.setMatrixAt(mesh.count,transform.matrix)
  mesh.setColorAt(mesh.count++,color.set(tint))
 }
 const nozzle=new T.Vector3()
 return (g,{flat:project,w,h,k,portrait},models)=>{
  for(const batch of batches)batch.count=0
  const screen=o=>{
   const [u,v]=project(o)
   return [(u-w/2)/k,(h/2-v)/k]
  }
  shields(g,screen,portrait)
  // Place light at the actual engine bells so hulls can occlude their jets.
  if(g.demo)for(const q of g.ships){
   if(!q.hp)continue
   const node=models.get(q),flagship=q===g.p
   const span=flagship?.66:q.id>0?.38:.48
   const size=q.r*1.23,heat=.91+.08*sin(g.time*34+q.id)
   const tint=q.id>0?0xff6722:0x31caff
   for(const side of flagship?[-1,0,1]:[-1,1]){
    nozzle.set(flagship?-1.755:-1.71,span*side,0).multiplyScalar(size)
    nozzle.applyQuaternion(node.quaternion).add(node.position)
    const {x,y,z}=nozzle,a=-q.a-(portrait?PI/2:0)
    emit(glow,x,y,z,a,size*1.5,size*1.5,heat,tint)
    emit(glow,x,y,z,a,size*.54,size*.54,heat,0xdafbff)
    const jet=size*(.16+.041*hypot(q.vx,q.vy))
    emit(glow,x-jet*cos(a),y-jet*sin(a),z,a,jet*4,size*.42,heat,tint)
   }
  }
  for(const wake of g.wakes){
   const age=g.time-wake.time
   if(small&&wake.skip&&age>.85)continue
   const [u,v]=screen(wake),f=age/1.65,s=wake.phase+wake.time*12
   const x=u+sin(s)*(.08+f*.42),y=v+cos(s)*(.08+f*.42)
   const size=(wake.hot?.26:.56)+f*1.65
   const a=-wake.angle-(portrait?PI/2:0)+.16*sin(s)
   emit(smoke,x,y,wake.z,a,size+.86,size,(1-f)*.83,age<.13?(wake.hot?0x914625:0x406d8d):0x241d24,wake.pitch)
   if(age<.27)emit(glow,x,y,0.1+wake.z,a,1.4,.48,.28*(1-age/.27),wake.hot?0xff731a:0x50caff,wake.pitch)
  }
  // Embers light up the irregular knots of debris before they cool.
  for(const e of g.events){
   if(e.type!=='break'&&e.type!=='pulse'&&e.type!=='ember')continue
   const age=g.time-e.start
   if(age>1.6)continue
   const [x,y]=screen(e),blue=e.type==='pulse',r=e.size*(blue?.64:1)
   const n=e.type==='ember'?4:small?12:21
   for(let i=0;i<n;i++){
    const a=2.4*i+e.x,reach=r*(.4+2.7*age)*(1+.48*sin(41*i))
    const u=x+cos(a)*reach,v=y+sin(a)*reach*.8,d=r*(.7+age*1.7)
    emit(smoke,u,v,(e.z||0)+sin(a)*reach,a+age,1.5*d,d,.82*(1-age/1.6),0x241e26)
    if(age<.55)emit(glow,u,v,(e.z||0)+sin(a)*reach+.15,a,d*2,d,.88*(1-age/.55),blue?0x5daaff:0xff7c13)
   }
  }
  for(const m of g.shots){
   if(!m.missile)continue
   const mesh=m.swarm?darts:torpedoes
   if(mesh.count>=mesh.instanceMatrix.count)continue
   const [x,y]=screen(m),z=m.z
   const a=-m.a-(portrait?PI/2:0),r=roundScale(m)
   const flicker=.92+.08*sin(g.time*82+m.phase)
   transform.position.set(x,y,z)
   transform.rotation.set(g.time*3+m.phase,-m.pitch,a,'ZYX')
   transform.scale.setScalar(r);transform.updateMatrix()
   mesh.setMatrixAt(mesh.count++,transform.matrix)
   const dx=r*cos(a)*cos(m.pitch),dy=r*sin(a)*cos(m.pitch),dz=r*sin(m.pitch),hot=m.swarm?0xff6a09:0x199dff
   const length=flicker*min(1,hypot(m.vx,m.vy,m.vz)/18)
   emit(glow,x-dx,y-dy,z-dz,a,4*r,3*r,.67,hot)
   emit(glow,x-dx*(1+.58*length),y-dy*(1+.58*length),z-dz*(1+.58*length),a,3.8*r*length,.72*r,.96,hot,m.pitch)
   emit(glow,x-dx*1.26,y-dy*1.26,z-dz*1.26+.03,a,1.82*r,.34*r,1.2,0xffffef,m.pitch)
  }
  for(const mesh of batches)if(mesh.count){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
  }
 }
}

// A travelling pressure front on the surface of each struck shield.
// Allocate only on first impact and reuse meshes across respawns.
function screens(T,scene,small){
 const globe=new T.SphereGeometry(1,small?24:40,small?16:26),pool=[]
 function ripple(){
  const mat=new T.ShaderMaterial({
   transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
   uniforms:{pole:{value:new T.Vector3()},age:{value:0}},
   vertexShader:`
    uniform vec3 pole;
    uniform float age;
    varying float front,dist,rim;
    void main(){
     dist=length(position-pole);
     front=exp(-85.*pow(abs(dist-age*1.78),2.));
     vec3 shell=position*(1.+.055*front*(1.-age));
     vec4 mv=modelViewMatrix*vec4(shell,1.);
     rim=1.-abs(dot(normalize(normalMatrix*normal),normalize(-mv.xyz)));
     gl_Position=projectionMatrix*mv;
    }`,
   fragmentShader:`
    uniform float age;
    varying float front,dist,rim;
    void main(){
     float shine=front*.73+exp(-dist*2.)*.38+pow(abs(rim),3.)*.52;
     gl_FragColor=vec4(mix(vec3(.05,.4,1.),vec3(.39,.92,1.),front),shine*(1.-age));
    }`
  })
  const mesh=new T.Mesh(globe,mat)
  scene.add(mesh);pool.push(mesh)
  return mesh
 }
 return (g,screen,portrait)=>{
  let n=0
  if(g.demo)for(const q of g.ships){
   const f=q.ripple
   if(!q.hp||!f||g.time-f.start>.68)continue
   const mesh=pool[n]||ripple(),[x,y]=screen(q)
   n++;mesh.visible=true
   mesh.position.set(x,y,0)
   mesh.rotation.z=-q.a-(portrait?PI/2:0)
   mesh.scale.set(q.r*1.35,q.r*.94,q.r*.81)
   mesh.material.uniforms.pole.value.set(f.x/1.35,-f.y/.94,f.z/.81).normalize()
   mesh.material.uniforms.age.value=(g.time-f.start)/.68
  }
  for(;n<pool.length;n++)pool[n].visible=false
 }
}
