'use strict'
// Shallow channels use successive storage cells. Incoming volume crosses
// each sill only when the upstream water surface is high enough.
const valley=(()=>{
 const channels=[],scale=new T.Object3D(),seasons=$('#year'),runoff=$('#runoff')
 let previous=0,age=0,lastSeason=state.season,snow=0,stage=0,water=0
 const local=$('#frontLocal'),front={value:new T.Vector4()},pack=new Uint8Array(48*48*4)
 const coverMap=new T.DataTexture(pack,48,48,T.RGBAFormat)
 coverMap.magFilter=coverMap.minFilter=T.LinearFilter;coverMap.needsUpdate=true
 let clock=0,stamp=0
 function forecast(dt){
  clock+=dt
  const [u,v]=LabWeather.front(clock),x=u*16,z=v*16
  front.value.set(x,z,local.checked?1:0,local.checked?max(0,1-abs(state.time-6.75)/2.3):0)
  rain.scale.x=rain.scale.z=local.checked?.43:1
  rain.position.x=local.checked?x:0;rain.position.z=local.checked?z:0
  if(clock-stamp<.25)return
  const elapsed=clock-stamp;stamp=clock
  if(!local.checked)return
  for(let i=0;i<48*48;i++){
   const d=hypot((i%48-23.5)*.75-x,(Math.floor(i/48)-23.5)*.75-z)
   const intensity=state.weather===3?clamp((10-d)/4,0,1):0
   pack[i*4]=clamp(Math.round(pack[i*4]+elapsed*(intensity*24-(state.season===3?0:state.weather===3?2:11))),0,255)
  }
  coverMap.needsUpdate=true
 }
 const climate={value:new T.Vector4(1,0,0,0)}
 const prior=rebuild,oldAnimate=animate
 rebuild=function(){channels.length=0;prior();connect()}
 function connect(){
  for(const wheel of millParts){
   if(wheel.wind||!wheel.site)continue
   const [x,z]=wheel.site
   let near=Infinity
   for(const chain of channels)for(const p of chain){
    const d=hypot(x-p.x,z-p.z)
    if(d<p.w*.5+.71&&d<near){near=d;wheel.cell=p}
   }
  }
 }
 brook=function(o,id){
  const chain=[]
  let d=0
  eachEdge(o,(x,z,c,s,len)=>{
   const count=Math.ceil(len/.26),l=len/count
   for(let j=0;j<count;j++){
    const u=x+c*l*j,v=z+s*l*j,y=max(0,height(u,v)),to=max(0,height(u+l*c,v+l*s))
    origin(u,y,v,-Math.atan2(s,c));owner=id
    const index=groups.rill?.mesh.count||0
    part('rill',color.setRGB(d,l,0),l/2,.045,0,l+.025,.1,o.w)
    chain.push({x:u,z:v,c,s,l,w:o.w,y,to,index,d,volume:.08*l*o.w,flow:0})
    for(const k of [-1,1])ball(j%2?0x8e926f:0xb1a488,0,.03,o.w*k*.5,.18,.13+rand()*.12,.14)
    d+=l
   }
  })
  if(chain.length){
   channels.push(chain)
   if($('#weir').checked){
    const p=chain[Math.floor(chain.length*.52)]
    origin(p.x,p.y,p.z,-Math.atan2(p.s,p.c));owner=id
    for(let k=0;k<3;k++)box(0x79523b,p.l,.05+k*.09,0,.13,.105,p.w+.27)
    for(const s of [-1,1])box(0x594738,p.l+.09,.14,s*p.w*.49,.11,.44,.12)
   }
  }
 }
 function advance(dt){
  const rill=groups.rill?.mesh
  const rain=state.weather===2?1:0
  let out=0
  for(const chain of channels){
   const source=chain[0]
   source.volume+=(.14*Number(runoff.value)+.11*rain)*source.w*dt
   for(let j=0;j<chain.length;j++){
    const p=chain[j],q=chain[j+1]
    const h=p.volume/(p.l*p.w),down=q?q.volume/(q.l*q.w):0
    const sill=j===Math.floor(chain.length*.52)&&$('#weir').checked?.24:0
    const head=max(0,p.y+h-p.to-max(down,sill))
    const flux=min(p.volume,dt*p.w*(head*1.8+max(0,h-.19-sill*.6)*.7))
    p.flow+=min(1,dt*6)*((dt?flux/dt:0)-p.flow)
    p.volume=max(0,p.volume-flux-dt*p.l*p.w*.003)
    // Excess at a blocked sill spills onto the bank.
    p.volume=min(.38*p.w*p.l,p.volume)
    if(q)q.volume+=flux
    else if(p.to<.06)out+=flux
   }
   for(let j=0;j<chain.length;j++){
    const p=chain[j],q=chain[j+1],h=p.volume/(p.l*p.w)
    const b=q?q.volume/(q.l*q.w):h*.6
    const delta=p.to+b-p.y-h
    scale.position.set(p.x+p.l*p.c/2,p.y+h+delta/2-.022,p.z+p.l*p.s/2)
    scale.rotation.set(0,-Math.atan2(p.s,p.c),Math.atan2(delta,p.l),'YXZ')
    scale.scale.set(hypot(p.l,delta)+.032,.058,p.w*(1+.085*sin(p.d*2.7)+.06*cos(p.d*5))*clamp(h*11,.001,1))
    scale.updateMatrix();rill.setMatrixAt(p.index,scale.matrix)
    rill.setColorAt(p.index,color.setRGB(p.d,p.l,clamp(-delta*2*p.flow,0,1)))
   }
  }
  if(rill&&channels.length)rill.instanceMatrix.needsUpdate=rill.instanceColor.needsUpdate=true
  water=clamp(water+out*.005+dt*(rain*.006-water*.12),0,.085)
  lake.position.y=water
 }
 function speed(mill,t){
  if(mill.wind)return t*.39
  const f=mill.cell?.flow??(mill.site&&height(...mill.site)<.05?.052:0)
  mill.velocity=(mill.velocity||0)+.095*(min(2.6,f*5)- (mill.velocity||0))
  mill.rotation=(mill.rotation||0)+clamp(t-(mill.last??t),0,.1)*mill.velocity
  mill.last=t
  return mill.rotation
 }
 $('#weir').onchange=()=>rebuild()
 const prevStream=streamSurface.onBeforeCompile
 streamSurface.onBeforeCompile=shader=>{
  prevStream(shader)
  shader.vertexShader='varying float spill;\n'+shader.vertexShader.replace('channel=vec2','spill=instanceColor.z;channel=vec2')
  shader.fragmentShader='varying float spill;\n'+shader.fragmentShader.replace('float edge=','float edge=').replace('#include <normal_fragment_begin>',`
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.95,1.),spill*(.73+.24*sin(channel.x*53.-flowTime*12.)));
   #include <normal_fragment_begin>`)
 }
 streamSurface.needsUpdate=true
 for(const m of [ground.material,material,bough,foliage]){
  const old=m.onBeforeCompile,plant=m===bough||m===foliage
  m.onBeforeCompile=shader=>{
   old(shader);shader.uniforms.climate=climate
   shader.uniforms.front=front;shader.uniforms.coverMap={value:coverMap}
   shader.vertexShader='varying vec3 weatherPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    #include <project_vertex>
    weatherPoint=(vec4(mvPosition.xyz,0.)*viewMatrix).xyz+cameraPosition;`)
   if(plant)shader.vertexShader='uniform vec4 climate;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    transformed*=climate.x;
    #include <project_vertex>`)
   shader.fragmentShader='varying vec3 weatherPoint; uniform vec4 front; uniform sampler2D coverMap; uniform vec4 climate;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 nClimate=inverseTransformDirection(normal,viewMatrix);
    float accumulation=front.z>.5?texture2D(coverMap,weatherPoint.xz/36.+.5).r:climate.z;
    float cover=smoothstep(.18,.92,nClimate.y)*accumulation;
    float haze=front.w*(1.-smoothstep(.2,3.8,weatherPoint.y))*(.34+.16*sin(weatherPoint.x*.61+front.x*.28));
    outgoingLight=mix(outgoingLight,vec3(.76,.8,.82),haze);
    ${plant?'outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.54,.71,.37),climate.y);':''}
    outgoingLight=mix(outgoingLight,vec3(.83,.88,.92)*(.42+.63*dot(outgoingLight,vec3(.33))),cover);
    #include <opaque_fragment>`)
  }
  m.customProgramCacheKey=()=>old.toString()+m.id
  m.needsUpdate=true
 }
 const litter=new T.InstancedMesh(shapes.round,new T.MeshLambertMaterial({color:0xc57932}),320)
 litter.frustumCulled=false;litter.count=0;scene.add(litter)
 function season(dt){
  if(lastSeason!==state.season){age=0;lastSeason=state.season}
  if(seasons.checked&&!action&&!filming){
   age+=dt/75
   if(age>=1){
    state.season=lastSeason=(state.season+1)%4;age=0
    if(state.season!==3)for(const o of state.items){
     if(o.kind==='Maison'&&!o.noIvy)o.ivy=min(1,(o.ivy??o.age??.15)+(state.weather===2?.12:.06))
    }
    $('#season').selectedIndex=state.season;terrain();rebuild();save();stage++
   }
  }
  snow=clamp(snow+dt*(state.weather===3?.052:state.season===3?.018:-.039),0,1)
  const autumn=state.season===2
  climate.value.set(state.season===0&&seasons.checked?.65+.35*age:1,autumn?.44+age*.56:state.season===1?max(0,age-.55):0,snow,0)
  const count=autumn&&groves.length?Math.floor((low?82:320)*(.2+age*.8)):0
  if(count!==litter.count||litter.userData.trees!==groves){
   litter.userData.trees=groves;litter.count=count
   for(let j=0;j<count;j++){
    const tree=groves[j%groves.length],x=tree.x+sin(j*3.1)*1.5,z=tree.z+cos(j*1.71)*1.25
    scale.position.set(x,height(x,z)+.021,z);scale.scale.set(.071,.014,.042)
    scale.rotation.set(0,j*7,.16);scale.updateMatrix();litter.setMatrixAt(j,scale.matrix)
   }
   litter.instanceMatrix.needsUpdate=true
  }
  return stage
 }
 animate=function(t){
  const dt=clamp(t-previous,0,.1);previous=t
  season(dt);advance(dt);oldAnimate(t);forecast(dt)
 }
 rebuild()
 return {channels,speed,advance,season,front,pack,get snow(){return snow},get water(){return water}}
})()
