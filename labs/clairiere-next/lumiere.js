'use strict'
// Bake a horizon and first diffuse bounce into a world-space texture.
// Only the height field and the finished light map cross the API boundary.
const bounce=(()=>{
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.needsUpdate=true
 const size=144,bytes=size*size*4
 const data=new Uint8Array(bytes).fill(128),map=new T.DataTexture(data,size,size)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 for(const [mat,sample] of [[ground.material,'lawn'],[material,'pigment.xz/36.+.5']]){
  const original=mat.onBeforeCompile
  mat.onBeforeCompile=shader=>{
   original(shader)
   shader.uniforms.bounceMap={value:map}
   shader.fragmentShader='uniform sampler2D bounceMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 bounced=texture2D(bounceMap,${sample}).rgb-vec3(.502);
    diffuseColor.rgb*=1.+bounced*${mat===material?'(1.-smoothstep(.2,3.8,pigment.y))':'1.'};`)
  }
  mat.needsUpdate=true
 }
 const code=`
 @group(0) @binding(0) var<storage,read> field:array<vec4f>;
 @group(0) @binding(1) var<storage,read_write> result:array<u32>;
 @compute @workgroup_size(8,8)
 fn bake(@builtin(global_invocation_id) id:vec3u){
  let index=id.y*144u+id.x;
  let p=vec2i(id.xy);
  let base=field[index].w;
  var radiance=vec3f(.502);
  var occlusion=0.;
  for(var i=0;i<24;i++){
   let angle=f32(i)*.26179939;
   let dir=vec2f(cos(angle),sin(angle));
   var horizon=0.;
   for(var k=1;k<=20;k++){
    let q=clamp(p+vec2i(round(dir*f32(k))),vec2i(0),vec2i(143));
    let hit=field[q.y*144+q.x];
    let dy=max(0.,hit.w-base-.04);
    let slope=dy/sqrt(dy*dy+f32(k*k)*.0625);
    let visibility=max(0.,slope-horizon);
    radiance+=visibility*(hit.rgb*.32-.47)*(1.-f32(k)*.04)/24.;
    occlusion+=visibility*(1.-smoothstep(.0,7.,f32(k)))/24.;
    horizon=max(horizon,slope);
   }
  }
  result[index]=pack4x8unorm(vec4f(radiance-vec3f(.105,.091,.065)*occlusion,1.));
 }`
 let device,pipeline,field,output,read,group,timer,revision=0,busy=false,bakes=0
 const status=async mode=>$('#compute').textContent=(await district.ready)+' · '+mode
 function fallback(){
  device=null;data.fill(128);map.needsUpdate=true;dirty=true
  status('Lumière WebGL')
 }
 function schedule(){
  revision++
  clearTimeout(timer)
  if(device&&group&&!busy)timer=setTimeout(bake,110)
 }
 async function bake(){
  if(!device)return
  const generation=revision
  busy=true
  try{
   const grid=new Float32Array(bytes)
   for(let j=0;j<size*size;j++){
    const x=(j%size+.5)/4-18,z=(Math.floor(j/size)+.5)/4-18
    grid[4*j+3]=height(x,z)
   }
   function paint(x,z,r,test,top,tint){
    for(let v=max(0,Math.floor((z-r+18)*4));v<min(size,(z+r+18)*4);v++)
    for(let u=max(0,Math.floor((x-r+18)*4));u<min(size,(x+r+18)*4);u++){
     const i=(v*size+u)*4
     const x=(u+.5)/4-18,z=(v+.5)/4-18
     if(!test(x,z))continue
     const elevation=typeof top==='function'?top(x,z):top
     if(grid[i+3]<elevation){
      grid.set(tint,i);grid[i+3]=elevation
     }
    }
   }
   for(const q of state.items)if(parcel.is(q.kind)){
    const x=q.points.reduce((v,p)=>v+p[0],0)/q.points.length,z=q.points.reduce((v,p)=>v+p[1],0)/q.points.length
    const d=parcel.distance(q.points)
    paint(x,z,max(...q.points.map(p=>hypot(p[0]-x,p[1]-z))), (u,v)=>{const a=d(u,v);return a>0&&(q.kind!=='Cour libre'||a<q.w)},height(x,z)+q.h,[1,.51,.28])
   }
   for(const q of volumes)paint(q.x,q.z,hypot(q.w,q.d||q.w), (x,z)=>footprintAt(q,x,z),
    q.kind==='Maison'?(x,z)=>q.floor+roofY(q,...relativeTo(q,x,z)):q.floor+q.h,q.roof===0?[1,.51,.28]:[.86,.8,.69])
   for(const q of state.items)if(q.kind==='Arbre'||q.kind==='Sapin')
    paint(q.x,q.z,q.w,(x,z)=>hypot(x-q.x,z-q.z)<q.w*.88,height(q.x,q.z)+2.4*q.w,[.42,.77,.21])
   device.queue.writeBuffer(field,0,grid)
   const cmd=device.createCommandEncoder(),pass=cmd.beginComputePass()
   pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(18,18);pass.end()
   cmd.copyBufferToBuffer(output,0,read,0,bytes)
   device.queue.submit([cmd.finish()])
   await read.mapAsync(GPUMapMode.READ)
   if(device&&generation===revision){
    data.set(new Uint8Array(read.getMappedRange()))
    map.needsUpdate=true;dirty=staleMirror=true;bakes++
    status('Lumière indirecte WebGPU')
   }
   read.unmap()
  }catch(e){console.warn(e);fallback()}
  finally{busy=false;if(generation!==revision)schedule()}
 }
 const build=rebuild
 rebuild=function(){build();schedule()}
 const original=state,initial=copy()
 district.ready.then(()=>{
  try{if(!localStorage.getItem(key)&&!action&&original===state&&copy()===initial)district.generate(271,true);else rebuild()}catch(e){console.warn(e)}
 })
 ;(async()=>{
  if(location.search.includes('gpu=0'))return fallback()
  const adapter=await navigator.gpu?.requestAdapter()
  if(!adapter)return fallback()
  device=await adapter.requestDevice()
  device.lost.then(fallback)
  const U=GPUBufferUsage
  field=device.createBuffer({size:bytes*4,usage:U.STORAGE|U.COPY_DST})
  output=device.createBuffer({size:bytes,usage:U.STORAGE|U.COPY_SRC})
  read=device.createBuffer({size:bytes,usage:U.MAP_READ|U.COPY_DST})
  pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module:device.createShaderModule({code}),entryPoint:'bake'}})
  group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[field,output].map((buffer,binding)=>({binding,resource:{buffer}}))})
  schedule()
 })().catch(fallback)
 return {get bakes(){return bakes},data}
})()
