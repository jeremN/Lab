'use strict'
importScripts('../shared/swell-core.js','../estran/hydro.js','refine.js','cycle.js')
let model,engine,failed=false,refined,adapterDevice,slow=0,ceiling=513

async function setup(n,margin){
 if(!adapterDevice){
  const adapter=await navigator.gpu?.requestAdapter()
  if(!adapter)throw Error('Adaptateur WebGPU indisponible')
  adapterDevice=await adapter.requestDevice()
  adapterDevice.lost.then(()=>{engine=null;failed=true})
 }
 const device=adapterDevice
 const code=await (await fetch('flux.wgsl')).text()
 const module=device.createShaderModule({code})
 // Storage and dispatch cover the playable rectangle only. The editor keeps
 // square arrays for compatibility with the other board formats and saves.
 const rows=n-2*margin,base=n*margin
 const U=GPUBufferUsage,count=n*rows
 const storage=(size,extra=0)=>device.createBuffer({size,usage:U.STORAGE|extra})
 const cells=storage(count*16,U.COPY_DST|U.COPY_SRC),faces=storage(count*8),scaled=storage(count*8)
 const props=storage(count*16,U.COPY_DST),rim=storage(6*4*n*4,U.COPY_DST)
 const read=device.createBuffer({size:count*16,usage:U.MAP_READ|U.COPY_DST})
 const areas=storage(count*4,U.COPY_DST)
 const constants=device.createBuffer({size:6*256,usage:U.UNIFORM|U.COPY_DST})
 const layout=device.createBindGroupLayout({entries:['storage','storage','storage','read-only-storage','read-only-storage','uniform','read-only-storage']
  .map((type,binding)=>({binding,visibility:GPUShaderStage.COMPUTE,buffer:{type,hasDynamicOffset:binding===5}}))})
 const group=device.createBindGroup({layout,entries:[cells,faces,scaled,props,rim,constants,areas]
  .map((buffer,binding)=>({binding,resource:binding===5?{buffer,size:32}:{buffer}}))})
 const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[layout]})
 const pipelines={}
 await Promise.all(['boundary','flow','limitFlow','gather','erode','deposit'].map(async entryPoint=>{
  pipelines[entryPoint]=await device.createComputePipelineAsync({layout:pipelineLayout,compute:{module,entryPoint}})
 }))
 const grid=new Float32Array(count*4),info=new Float32Array(count*4),levels=new Float32Array(6*4*n)
 const args=new Uint32Array(6*64),floats=new Float32Array(args.buffer)
 const uniformArea=new Float32Array(count).fill(1)
 let lastArea
 async function runStep(m,steps,precise,shore){
  if(lastArea!==(m.cellArea||uniformArea)){
   lastArea=m.cellArea||uniformArea
   device.queue.writeBuffer(areas,0,m.cellArea?lastArea.subarray(base,base+count):lastArea)
  }
  // Use the canonical tide and pulse clock on a scratch rim. Nothing is
  // committed until the GPU has returned a complete, finite state.
  const tide=Object.create(m)
  tide.depth=new Float32Array(m.bed.length);tide.integrate=()=>{}
  tide.pulse=m.pulse&&{...m.pulse}
  for(let i=0;i<count;i++){
   grid[4*i]=m.bed[base+i];grid[4*i+1]=m.depth[base+i];grid[4*i+2]=m.east[base+i];grid[4*i+3]=m.south[base+i]
   info[4*i]=m.blocked[base+i];info[4*i+1]=Math.max(m.compaction[base+i],m.roots?.[base+i]||0);info[4*i+2]=m.moisture[base+i];info[4*i+3]=-1
  }
  m.rim.forEach((i,j)=>info[4*(i-base)+3]=j)
  const cmd=device.createCommandEncoder(),pass=cmd.beginComputePass()
  const run=name=>{
   pass.setPipeline(pipelines[name]);pass.dispatchWorkgroups(Math.ceil(n/8),Math.ceil(rows/8))
  }
  for(let k=0;k<steps;k++){
   tide.step()
   m.rim.forEach((i,j)=>levels[k*4*n+j]=tide.depth[i])
   const o=64*k
   args[o+7]=rows;args[o]=n;args[o+1]=k*4*n;floats[o+2]=precise?Math.sqrt(m.drag):m.drag
   floats[o+3]=precise?.5:1;args[o+4]=+m.erosion;args[o+5]=+m.loose;floats[o+6]=Math.max(1,(n-1)/160)
   pass.setBindGroup(0,group,[k*256])
   run('boundary')
   const factor=Math.max(1,Math.round((n-1)/160))
   for(let j=0;j<factor*(precise?2:1);j++){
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
   if(m.bed[base+i]!==grid[4*i])changed=true
   m.bed[base+i]=grid[4*i];m.depth[base+i]=grid[4*i+1];m.east[base+i]=grid[4*i+2];m.south[base+i]=grid[4*i+3]
  }
  m.phase=tide.phase;m.pulse=tide.pulse;m.waveTime=tide.waveTime
  if(changed)m.eroded=true
  return changed
 }
 return {run:runStep,n,margin,dispose(){for(const b of [cells,faces,scaled,props,rim,areas,constants,read])b.destroy()}}
}

onmessage=async({data})=>{
 const {seed,steps,storm,rain,drying,buffer,revision,precise,offset}=data
 if(seed){
  refined=null
  model=new Shore(seed.n,seed.bed)
  model.setBounds(seed.margin,seed.eastOnly)
  Object.assign(model,seed)
 }
 model.storm=storm
 const plumbed=model.sources.length||model.pipes.length
 const use=!data.cpu&&!failed&&!plumbed
 const n=model.n===161&&[321,513].includes(data.resolution)?Math.min(ceiling,data.resolution):model.n
 const margin=Math.round(model.margin*n/model.n)
 if(!use||engine?.n!==n||engine.margin!==margin){
  engine?.dispose();engine=refined=null
  if(use)try{engine=await setup(n,margin)}catch(e){failed=true;console.warn(e.message)}
 }
 if(engine&&n!==model.n)refined??=subdivide(model,n)
 const m=refined?.fine||model
 m.wind=model.wind=data.wind||0
 m.storm=storm
 const start=performance.now()
 let done=0,changed=false
 while(engine&&done<steps){
  const remaining=6-(offset+done)%6,batch=Math.min(remaining,steps-done)
  try{
   if(await engine.run(m,batch,precise,batch===remaining))changed=true
  }catch(e){engine?.dispose();engine=null;failed=true;console.warn(e.message);break}
  done+=batch
  if(batch===remaining){
   const {erosion,loose}=m
   m.deltaActive=erosion;m.erosion=m.loose=false
   if(m.shore(rain,drying))changed=true
   m.deltaActive=false;m.erosion=erosion;m.loose=loose
  }
 }
 if(done)refined?.commit()
 if(done<steps&&model.advance(steps-done,rain,drying,precise,offset+done))changed=true
 const ms=performance.now()-start
 if(done===steps&&n>161){
  slow=ms>steps*22?slow+1:0
  if(slow>=3){ceiling=n===513?321:161;slow=0}
 }
 const backend=done===steps?'WebGPU · Eau et sédiments · '+n+(margin?' × '+(n-2*margin):'²'):plumbed?'Processeur · Ouvrages hydrauliques':'Processeur · Physique en parallèle'
 const result=new Float32Array(buffer)
 Shore.fields.forEach((name,i)=>result.set(model[name],i*model.bed.length))
 postMessage({revision,buffer,steps,changed,backend,pulse:model.pulse,phase:model.phase,waveTime:model.waveTime,
  flows:model.pipes.map(p=>p.flow)},[buffer])
}
