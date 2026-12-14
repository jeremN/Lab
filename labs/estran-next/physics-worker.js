'use strict'
importScripts('../estran/hydro.js')
let model,engine,failed=false,starting=false

async function setup(n){
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter)throw Error('Adaptateur WebGPU indisponible')
 const device=await adapter.requestDevice()
 device.lost.then(()=>{engine=null;failed=true})
 const code=await (await fetch('flux.wgsl')).text()
 const module=device.createShaderModule({code})
 const U=GPUBufferUsage,count=n*n
 const storage=(size,extra=0)=>device.createBuffer({size,usage:U.STORAGE|extra})
 const cells=storage(count*16,U.COPY_DST|U.COPY_SRC),faces=storage(count*8),scaled=storage(count*8)
 const props=storage(count*16,U.COPY_DST),rim=storage(6*4*n*4,U.COPY_DST)
 const read=device.createBuffer({size:count*16,usage:U.MAP_READ|U.COPY_DST})
 const constants=device.createBuffer({size:6*256,usage:U.UNIFORM|U.COPY_DST})
 const layout=device.createBindGroupLayout({entries:['storage','storage','storage','read-only-storage','read-only-storage','uniform']
  .map((type,binding)=>({binding,visibility:GPUShaderStage.COMPUTE,buffer:{type,hasDynamicOffset:binding===5}}))})
 const group=device.createBindGroup({layout,entries:[cells,faces,scaled,props,rim,constants]
  .map((buffer,binding)=>({binding,resource:binding===5?{buffer,size:32}:{buffer}}))})
 const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[layout]})
 const pipelines={}
 await Promise.all(['boundary','flow','limitFlow','gather','erode','deposit'].map(async entryPoint=>{
  pipelines[entryPoint]=await device.createComputePipelineAsync({layout:pipelineLayout,compute:{module,entryPoint}})
 }))
 const grid=new Float32Array(count*4),info=new Float32Array(count*4),levels=new Float32Array(6*4*n)
 const args=new Uint32Array(6*64),floats=new Float32Array(args.buffer)
 return async function run(m,steps,precise,shore){
  // Use the canonical tide and pulse clock on a scratch rim. Nothing is
  // committed until the GPU has returned a complete, finite state.
  const tide=Object.create(m)
  tide.depth=new Float32Array(count);tide.integrate=()=>{}
  tide.pulse=m.pulse&&{...m.pulse}
  for(let i=0;i<count;i++){
   grid[4*i]=m.bed[i];grid[4*i+1]=m.depth[i];grid[4*i+2]=m.east[i];grid[4*i+3]=m.south[i]
   info[4*i]=m.blocked[i];info[4*i+1]=m.compaction[i];info[4*i+2]=m.moisture[i];info[4*i+3]=-1
  }
  m.rim.forEach((i,j)=>info[4*i+3]=j)
  const cmd=device.createCommandEncoder(),pass=cmd.beginComputePass()
  const run=name=>{
   pass.setPipeline(pipelines[name]);pass.dispatchWorkgroups(Math.ceil(n/8),Math.ceil(n/8))
  }
  for(let k=0;k<steps;k++){
   tide.step()
   m.rim.forEach((i,j)=>levels[k*4*n+j]=tide.depth[i])
   const o=64*k
   args[o]=n;args[o+1]=k*4*n;floats[o+2]=precise?Math.sqrt(m.drag):m.drag
   floats[o+3]=precise?.5:1;args[o+4]=+m.erosion;args[o+5]=+m.loose
   pass.setBindGroup(0,group,[k*256])
   run('boundary')
   for(let j=0;j<(precise?2:1);j++){
    run('flow');run('limitFlow');run('gather')
   }
  }
  if(shore&&(m.erosion||m.loose)){run('erode');run('deposit')}
  pass.end()
  cmd.copyBufferToBuffer(cells,0,read,0,count*16)
  const queue=device.queue
  device.pushErrorScope('validation')
  for(const [buf,data] of [[props,info],[cells,grid],[rim,levels],[constants,args]])queue.writeBuffer(buf,0,data)
  queue.submit([cmd.finish()])
  const error=await device.popErrorScope()
  if(error)throw error
  await read.mapAsync(GPUMapMode.READ)
  grid.set(new Float32Array(read.getMappedRange()));read.unmap()
  if(!grid.every(Number.isFinite)||failed)throw Error('Calcul interrompu')
  let changed=false
  for(let i=0;i<count;i++){
   if(m.bed[i]!==grid[4*i])changed=true
   m.bed[i]=grid[4*i];m.depth[i]=grid[4*i+1];m.east[i]=grid[4*i+2];m.south[i]=grid[4*i+3]
  }
  m.phase=tide.phase;m.pulse=tide.pulse;m.waveTime=tide.waveTime
  if(changed)m.eroded=true
  return changed
 }
}

onmessage=async({data})=>{
 const {seed,steps,storm,rain,drying,buffer,revision,precise,offset}=data
 if(seed){
  model=new Shore(seed.n,seed.bed)
  model.setBounds(seed.margin)
  Object.assign(model,seed)
 }
 model.storm=storm
 if(!data.cpu&&!engine&&!starting&&!failed){
  starting=true
  setup(model.n).then(run=>engine=run).catch(e=>{failed=true;console.warn(e.message)})
 }
 const plumbed=model.sources.length||model.pipes.length
 let done=0,changed=false
 while(!data.cpu&&engine&&!plumbed&&done<steps){
  const remaining=6-(offset+done)%6,batch=Math.min(remaining,steps-done)
  try{
   if(await engine(model,batch,precise,batch===remaining))changed=true
  }catch(e){engine=null;failed=true;console.warn(e.message);break}
  done+=batch
  if(batch===remaining){
   // Rain, absorption, drainage and compaction retain their CPU semantics.
   const {erosion,loose}=model
   model.erosion=model.loose=false
   model.shore(rain,drying)
   model.erosion=erosion;model.loose=loose
  }
 }
 if(done<steps&&model.advance(steps-done,rain,drying,precise,offset+done))changed=true
 const backend=done===steps?'WebGPU · Eau et sédiments':plumbed?'Processeur · Ouvrages hydrauliques':'Processeur · Physique en parallèle'
 const result=new Float32Array(buffer)
 Shore.fields.forEach((name,i)=>result.set(model[name],i*model.bed.length))
 postMessage({revision,buffer,steps,changed,backend,pulse:model.pulse,phase:model.phase,waveTime:model.waveTime,
  flows:model.pipes.map(p=>p.flow)},[buffer])
}
