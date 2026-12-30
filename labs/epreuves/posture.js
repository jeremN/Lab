// Interpolation manuelle d'une pose depuis le patron. Un seul calcul en vol.
// WebGL affiche et exporte le même tampon que celui calculé ici.
let gpu,failed=false
async function initGPU(){
 if(!navigator.gpu)return
 try{
  const adapter=await navigator.gpu.requestAdapter()
  if(!adapter||adapter.isFallbackAdapter)return
  const device=await adapter.requestDevice()
  device.lost.then(()=>{gpu=null})
  const module=device.createShaderModule({code:`
    @group(0) @binding(0) var<storage,read> rest: array<f32>;
    @group(0) @binding(1) var<storage,read> pose: array<f32>;
    @group(0) @binding(2) var<storage,read_write> result: array<f32>;
    @group(0) @binding(3) var<uniform> factor: f32;
    @compute @workgroup_size(128)
    fn main(@builtin(global_invocation_id) id: vec3<u32>){
      if(id.x<arrayLength(&result)){result[id.x]=mix(rest[id.x],pose[id.x],factor);}
    }`})
  gpu={device,pipeline:await device.createComputePipelineAsync({layout:'auto',compute:{module,entryPoint:'main'}})}
 }catch{failed=true}
}
async function interpolate(base,target,t){
 if(gpu&&!failed){
  const {device:d,pipeline}=gpu,U=GPUBufferUsage,n=base.byteLength
  const buffers=[]
  function allocate(usage,size=n){
   const b=d.createBuffer({size,usage});buffers.push(b);return b
  }
  try{
   const a=allocate(U.STORAGE|U.COPY_DST),b=allocate(U.STORAGE|U.COPY_DST),out=allocate(U.STORAGE|U.COPY_SRC)
   const factor=allocate(U.UNIFORM|U.COPY_DST,4),copy=allocate(U.COPY_DST|U.MAP_READ)
   d.queue.writeBuffer(a,0,base);d.queue.writeBuffer(b,0,target);d.queue.writeBuffer(factor,0,new Float32Array([t]))
   const cmd=d.createCommandEncoder(),pass=cmd.beginComputePass()
   pass.setPipeline(pipeline)
   pass.setBindGroup(0,d.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[a,b,out,factor].map((buffer,binding)=>({binding,resource:{buffer}}))}))
   pass.dispatchWorkgroups(Math.ceil(base.length/128));pass.end()
   cmd.copyBufferToBuffer(out,0,copy,0,n);d.queue.submit([cmd.finish()])
   await copy.mapAsync(GPUMapMode.READ)
   return new Float32Array(copy.getMappedRange().slice(0))
  }catch{failed=true}finally{buffers.forEach(b=>b.destroy())}
 }
 if(wasm&&base.byteLength*2<=wasm.memory.buffer.byteLength){
  const data=new Float32Array(wasm.memory.buffer)
  data.set(base);data.set(target,base.length);wasm.mix(base.byteLength,t)
  return data.slice(0,base.length)
 }
 return base.map((v,i)=>v+(target[i]-v)*t)
}
async function poseAmount(person){
 if(person.busy)return
 person.busy=true
 try{
  while(person.poses[person.pose]){
   const pose=person.poses[person.pose],amount=person.amount
   const dest=await interpolate(person.poses[''],pose,amount)
   if(pose!==person.poses[person.pose]||amount!==person.amount)continue
   person.to=dest;person.transition=1
   break
  }
 }finally{person.busy=false}
}
initGPU()
