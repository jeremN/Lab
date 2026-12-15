'use strict'
// Shared by the two Next pages. Test a real queue roundtrip once, including
// the cost of synchronisation, which matters for the hybrid water solver.
const performanceNext=(()=>{
 const beach=storagePrefix.startsWith('estran'),quality=$('#quality')
 const caps=renderer.getContext(),maxSize=caps.getParameter(caps.MAX_TEXTURE_SIZE)
 const memory=navigator.deviceMemory||4
 const diag=document.createElement('details')
 diag.innerHTML='<summary>Diagnostic graphique</summary><output style="display:block;white-space:pre-line;font:13px/1.6 system-ui"></output><button type="button">Refaire le test</button>'
 quality.parentElement.after(diag)
 let score=null,adapterName='',last=performance.now(),frames=0,fps=0,lastPaint=0
 const key='lab-bench-06-'+[memory,navigator.hardwareConcurrency,maxSize,!!navigator.gpu].join('-')
 const manual=()=>quality.value!=='auto'
 function level(){
  if(manual())return beach?Number(quality.value):['low','high','detail','ultra','cinema'].indexOf(quality.value)
  return score?.tier??1
 }
 function grid(){
  if(!beach||!navigator.gpu||graphics.eco||graphics.level<2)return 161
  if(!score?.gpu)return 161
  if(level()===4&&score.large)return 513
  return score.medium||manual()?321:161
 }
 function geometryBytes(){
  const buffers=new Set()
  scene.traverse(o=>{
   if(!o.geometry)return
   for(const a of [o.geometry.index,...Object.values(o.geometry.attributes),o.instanceMatrix,o.instanceColor]){
    if(a?.array)buffers.add(a.array.buffer)
   }
  })
  let bytes=0
  for(const b of buffers)bytes+=b.byteLength
  return (bytes/1048576).toFixed(1)+' Mio'
 }
 function report(){
  const profile=['Éco','Équilibré','Élevé','Ultra','Cinématique'][beach&&!manual()?graphics.level:level()]
  diag.querySelector('output').textContent=[
   score?profile+' · '+(score.gpu?'WebGPU · '+score.ms+' ms':'WebGL'):'Test en cours…',
   adapterName,canvas.width+' × '+canvas.height+' · '+fps+' images/s',
   'Texture max. '+maxSize+' px · '+renderer.info.memory.geometries+' géométries',
   diag.open?'Tampons géométriques · '+geometryBytes():'',
   beach?$('#solverInfo').textContent:$('#compute').textContent
  ].filter(Boolean).join('\n')
 }
 function apply(){
  if(beach){physics.invalidate();graphics.choose?.()}
  else resize()
  report()
 }
 async function benchmark(force=false){
  const button=diag.querySelector('button')
  button.disabled=true
  try{
   if(!force){
    try{score=JSON.parse(localStorage.getItem(key))}catch{}
    if(score&&Date.now()-score.date<7*86400000&&Number.isInteger(score.tier)){adapterName=score.name;apply();return}
   }
   score=null;report()
   const adapter=await navigator.gpu?.requestAdapter()
   if(!adapter)throw Error()
   const device=await adapter.requestDevice()
   try{
    adapterName=[adapter.info?.vendor,adapter.info?.architecture].filter(Boolean).join(' ')
    const module=device.createShaderModule({code:`
    @group(0) @binding(0) var<storage, read_write> a:array<f32>;
    @compute @workgroup_size(64) fn probe(@builtin(global_invocation_id) id:vec3u){
     var x=a[id.x]+f32(id.x)*.00001;
     for(var i=0;i<32;i++){x=fract(x*x*3.71+.27);}
     a[id.x]=x;
    }`})
    const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'probe'}})
    const buffer=device.createBuffer({size:512*512*4,usage:GPUBufferUsage.STORAGE})
    const group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer}}]})
    const times=[]
    for(let i=0;i<4;i++){
     const cmd=device.createCommandEncoder(),pass=cmd.beginComputePass()
     pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(4096);pass.end()
     const start=performance.now()
     device.queue.submit([cmd.finish()]);await device.queue.onSubmittedWorkDone()
     if(i)times.push(performance.now()-start)
    }
    const ms=Math.round(times.sort((a,b)=>a-b)[1]*10)/10
    const medium=memory>=4&&ms<9&&!adapter.info?.isFallbackAdapter
    const large=memory>=6&&maxSize>=8192&&device.limits.maxStorageBufferBindingSize>=16777216
    score={gpu:true,medium,large,ms,tier:medium?(large&&ms<3?3:2):memory<=2?0:1}
   }finally{device.destroy()}
  }catch{score={tier:memory<=2?0:1,gpu:false}}
  finally{button.disabled=false}
  score.date=Date.now();score.name=adapterName
  try{localStorage.setItem(key,JSON.stringify(score))}catch{}
  apply()
 }
 function tick(){
  const now=performance.now()
  frames++
  if(now-last>1000){fps=Math.round(frames*1000/(now-last));last=now;frames=0}
  if(diag.open&&now-lastPaint>800){report();lastPaint=now}
 }
 diag.ontoggle=report
 diag.querySelector('button').onclick=()=>benchmark(true)
 quality.addEventListener('change',()=>{
  if(beach)physics.invalidate()
  else{try{localStorage.setItem(storagePrefix+'quality',quality.value)}catch{}}
  report()
 })
 if(!beach){
  try{quality.value=localStorage.getItem(storagePrefix+'quality')||'auto'}catch{}
  if(!quality.value)quality.value='auto'
  if(manual())resize()
 }
 window.nextProfile={level,grid,tick}
 benchmark()
 return window.nextProfile
})()
