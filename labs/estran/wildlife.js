'use strict'
// One dynamic mesh for the shoals, one point cloud for the night lights.
function createWildlife(){
 const enabled=$('#wildlife')
 const schools=Array.from({length:4},(_,i)=>({x:0,z:0,a:i*1.57,retry:0,active:false}))
 const fishGeo=new T.BufferGeometry(),lightsGeo=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(4*6*27*3),3)
 const colors=new T.BufferAttribute(new Float32Array(positions.array.length),3)
 fishGeo.setAttribute('position',positions);fishGeo.setAttribute('color',colors)
 const fish=new T.Mesh(fishGeo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.8,depthWrite:false,side:T.DoubleSide}))
 const sparks=new T.BufferAttribute(new Float32Array(96*3),3)
 const tints=new T.BufferAttribute(new Float32Array(96*3),3)
 lightsGeo.setAttribute('position',sparks);lightsGeo.setAttribute('color',tints)
 const lights=new T.Points(lightsGeo,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true,
  uniforms:{scale:{value:1}},
  vertexShader:`uniform float scale; varying vec3 tint;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   gl_PointSize=clamp(scale/-p.z,3.,30.);tint=color;}`,
  fragmentShader:`varying vec3 tint;
   void main(){float d=length(gl_PointCoord-.5)*2.;
   gl_FragColor=vec4(tint,exp(-6.*d*d)+.8*exp(-70.*d*d));}`
 }))
 for(const mesh of [fish,lights]){
  mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=2;scene.add(mesh)
 }
 const gold=new T.Color(0xffab35),silver=new T.Color(0xb9f9e9),blue=new T.Color(0x085779)
 let used=0
 function wet(x,z){
  return Math.abs(x)<7.69&&Math.abs(z)<7.69-sea.margin*step&&height(x,z,sea.depth)>.135
 }
 function swim(s,i,t,dt){
  if(!s.active||!wet(s.x,s.z)){
   s.active=false
   if((s.retry-=dt)>0)return
   // Bounded search, including on dry custom maps.
   for(let j=0;j<48;j++){
    const a=2.4*j+i*1.57+1.12,r=j===0?5.85:7*((j*17%47)/47)
    const x=r*cos(a),z=r*sin(a)
    if(wet(x,z)){Object.assign(s,{x,z,a:a+PI/2,active:true});break}
   }
   if(!s.active){s.retry=1;return}
  }
  if(dt<=0)return
  const flowX=height(s.x,s.z,sea.east),flowZ=height(s.x,s.z,sea.south)
  const turn=.32*sin(t*.97+i)+clamp((flowZ*cos(s.a)-flowX*sin(s.a))*12,-1,1)
  s.a+=dt*turn
  const speed=.58+.16*sin(t+i)
  for(let j=0;j<9;j++){
   const offset=(j%2?1:-1)*Math.ceil(j/2)*.78
   const a=s.a+offset,dx=cos(a),dz=sin(a)
   if(!wet(s.x+.19*dx,s.z+.19*dz)||!wet(s.x+.38*dx,s.z+.38*dz))continue
   // Turn in place at a bank instead of flipping the formation.
   if(j){s.a+=clamp(offset,-dt*4,dt*4);return}
   const x=s.x+speed*dt*dx,z=s.z+speed*dt*dz
   if(!wet(x,z))continue
   s.x=x;s.z=z;s.a=a;return
  }
 }
 function draw(x,z,a,t,shade,scale){
  const dx=cos(a)*scale,dz=sin(a)*scale
  const y=height(x,z)+height(x,z,sea.depth)-.073
  const tail=.065*sin(12*t)
  function vertex(u,v,h,k){
   positions.setXYZ(used,x+u*dx-v*dz,y+h*scale,z+u*dz+v*dx)
   colors.setXYZ(used++,shade.r*k,shade.g*k,shade.b*k)
  }
  for(const d of [-1,1]){
   vertex(.19,0,0,.7);vertex(.04,d*.074,0,.62);vertex(.04,0,.064,1.35)
   vertex(.04,0,.064,1.35);vertex(.04,d*.074,0,.62);vertex(-.16,tail*.48,0,.45)
   vertex(.19,0,0,.42);vertex(.04,d*.074,0,.45);vertex(.04,0,-.045,.4)
   vertex(.04,0,-.045,.4);vertex(.04,d*.074,0,.45);vertex(-.16,tail*.48,0,.45)
  }
  vertex(-.13,tail*.4,0,.6);vertex(-.25,tail+.077,.03,1);vertex(-.25,tail-.077,-.03,.86)
 }
 function glow(t,night,small){
  lights.visible=false
  if(night<.05||sea.storm>.95)return
  let n=0
  for(let j=0;j<(small?42:96);j++){
   const a=j*2.4,r=5.9*Math.sqrt((j*37%97)/97)
   const x=r*cos(a)+.21*cos(t*.81+j),z=r*sin(a)+.18*sin(t+j)
   if(Math.abs(z)>7.8-sea.margin*step)continue
   const d=height(x,z,sea.depth),wet=d>.01
   if(wet&&d>.48)continue
   const k=night*(1-sea.storm)*(.55+.45*sin(t*2.4+j*4))
   sparks.setXYZ(n,x,height(x,z)+(wet?d+.035:.36+.17*sin(t*1.2+j)),z)
   tints.setXYZ(n++,wet?.09*k:k,k,wet?k:.18*k)
  }
  lights.material.uniforms.scale.value=canvas.height*.36
  lights.visible=n>0;lightsGeo.setDrawRange(0,n)
  sparks.needsUpdate=tints.needsUpdate=true
 }
 function tick(t,dt){
  fish.renderOrder=graphics.level===3?-1:2
  fish.visible=lights.visible=false
  if(!enabled.checked)return
  const small=graphics.level===0,night=water.material.uniforms.night.value
  glow(t,night,small)
  if(sea.storm>.94)return
  used=0
  for(let i=0;i<(small?2:4);i++){
   const s=schools[i]
   swim(s,i,t,dt)
   if(!s.active)continue
   for(let j=0;j<(small?4:6);j++){
    const side=(j%2?1:-1)*(.18+.05*sin(t+j))*(j?1:0)
    const lag=j*.29
    const x=s.x-lag*cos(s.a)-side*sin(s.a),z=s.z-lag*sin(s.a)+side*cos(s.a)
    if(!wet(x,z)||!wet(x-.21*cos(s.a),z-.21*sin(s.a))||!wet(x+.17*cos(s.a),z+.17*sin(s.a)))break
    draw(x,z,s.a+.08*sin(t*4+j),t+j,j%3===0?gold:i%2?silver:blue,1-j*.044)
   }
  }
  fish.material.opacity=(.83-.48*night)*(1-sea.storm)*(shoreView?.36:1)
  fishGeo.setDrawRange(0,used);fish.visible=used>0
  positions.needsUpdate=colors.needsUpdate=true
 }
 return {tick,reset(){for(const s of schools){s.active=false;s.retry=0}}}
}

// A single batch of salt-tolerant grasses and flowers. Seeded by position
// so undo, reload and terrain edits keep each tuft where it grew.
function duneGarden(){
 const mesh=new T.InstancedMesh(stone,new T.MeshLambertMaterial({flatShading:true}),960)
 const sprout=new T.Object3D(),color=new T.Color()
 mesh.count=0;mesh.receiveShadow=true;mesh.frustumCulled=false
 scene.add(mesh)
 let sites=[]
 function sow(){
  sites=[]
  const roads=objects.filter(o=>paths.includes(o.kind))
  for(const o of objects){
   if(sites.length>=80)break
   const tower=o.kind==='tower'
   if(!tower&&o.kind!=='wall')continue
   const seed=o.x*31+o.z*57+o.angle
   const count=tower?5:Math.min(5,Math.floor(o.len*1.1))
   for(let j=0;j<count&&sites.length<80;j++){
    const a=seed+j*2.4
    const u=tower ? .87*sin(a):o.len*(.5-(j+.48)/count)
    const v=tower ? .87*cos(a):Math.sign(cos(a))*(.245*(o.thick||1)+.14)
    const x=o.x+o.size*(u*cos(o.angle)+v*sin(o.angle))
    const z=o.z+o.size*(v*cos(o.angle)-u*sin(o.angle))
    if(Math.abs(x)>7.8||Math.abs(z)>7.8-sea.margin*step)continue
    if(roads.some(r=>Math.abs((x-r.x)*sin(r.angle)+(z-r.z)*cos(r.angle))<r.size*.54&&
      Math.abs((x-r.x)*cos(r.angle)-(z-r.z)*sin(r.angle))<r.len*r.size/2+.1))continue
    sites.push({x,z,a})
   }
  }
  refresh()
 }
 function refresh(){
  let n=0,changed=false
  for(const site of sites){
   const y=height(site.x,site.z)
   const level=y<.055||height(site.x,site.z,sea.depth)>.055?null:y
   if(site.level!==level){site.level=level;changed=true}
  }
  if(!changed&&sites.length)return
  const leaves=coast==='boreal'?[0x426e61,0x679867,0xa5bc6b]:[0x578544,0x8dab43,0xc0c955]
  function bud(x,y,z,w,h,d,angle,lean,tint){
   sprout.position.set(x,y,z);sprout.scale.set(w,h,d)
   sprout.rotation.set(lean,angle,0,'YXZ')
   sprout.updateMatrix();mesh.setMatrixAt(n,sprout.matrix);mesh.setColorAt(n++,color.setHex(tint))
  }
  for(const {x,z,a,level:y} of sites){
   if(y===null)continue
   for(let j=0;j<7;j++){
    const angle=a+j*2.4,h=.092+.046*sin(angle*7)
    bud(x+.055*sin(angle),y+.45*h,z+.055*cos(angle),.031,h,.019,angle,.6+.42*cos(angle*3),leaves[j%3])
   }
   if(sin(a)>(coast==='bloom'?-.8:.2)){
    for(let j=0;j<4;j++)bud(x+.035*sin(j*PI/2),y+.15,z+.035*cos(j*PI/2),.032,.021,.036,0,0,coast==='bloom'?0xff8a91:0xfff6d5)
    bud(x,y+.168,z,.025,.02,.025,0,0,0xffad29)
   }
  }
  mesh.count=n;mesh.instanceMatrix.needsUpdate=true
  if(n)mesh.instanceColor.needsUpdate=true
 }
 return {sow,refresh,mesh}
}
