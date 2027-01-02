// Hybrid mode: one packed prediction dispatch for all garments. Contacts and stitches remain on the host.
async function createPredictor(){
 const adapter=await navigator.gpu?.requestAdapter()
 if(!adapter)throw Error('WebGPU indisponible')
 const device=await adapter.requestDevice()
 const shader=device.createShaderModule({code:`
 struct Particle {pos:vec4f, prev:vec4f, goal:vec4f, params:vec4f}
 @group(0) @binding(0) var<storage,read_write> data:array<Particle>;
 @compute @workgroup_size(64)
 fn main(@builtin(global_invocation_id) id:vec3u){
  let i=id.x;
  if(i>=arrayLength(&data)){return;}
  let a=data[i];let p=a.pos.xyz;let t=a.params.w;
  let f=a.params.x*(.81+.24*sin(4*t+p.z*3)+.19*sin(7*t+p.y*5));
  let force=vec3f(f,-9.81+.16*f*cos(t*4+p.y),.33*f*sin(t*2))+a.params.y*(a.goal.xyz-p)*vec3f(1,0,1);
  data[i].pos=vec4f(p+a.params.z*(p-a.prev.xyz)+force/3600,1);
 }`})
 const pipeline=await device.createComputePipelineAsync({layout:'auto',compute:{module:shader,entryPoint:'main'}})
 let a,b,group,values
 return async(parts,t,wind)=>{
  const size=parts.reduce((s,c)=>s+c.p.length/3,0)
  if(values?.length!==16*size){
   a?.destroy();b?.destroy()
   values=new Float32Array(16*size)
   const U=GPUBufferUsage
   a=device.createBuffer({size:values.byteLength,usage:U.STORAGE|U.COPY_SRC|U.COPY_DST})
   b=device.createBuffer({size:values.byteLength,usage:U.MAP_READ|U.COPY_DST})
   group=device.createBindGroup({layout:pipeline.getBindGroupLayout(0),entries:[{binding:0,resource:{buffer:a}}]})
  }
  let k=0
  for(const c of parts)for(let i=0;i<c.p.length;i+=3,k+=16){
   for(let j=0;j<3;j++){values[k+j]=c.p[i+j];values[k+4+j]=c.last[i+j];values[k+8+j]=c.targets[i+j]}
   values[k+12]=wind*c.m.air;values[k+13]=c.leg?112:c.cape?42:16+26*c.m.bend;values[k+14]=c.m.drag;values[k+15]=t
  }
  device.queue.writeBuffer(a,0,values)
  const encoder=device.createCommandEncoder(),pass=encoder.beginComputePass()
  pass.setPipeline(pipeline);pass.setBindGroup(0,group);pass.dispatchWorkgroups(Math.ceil(size/64));pass.end()
  encoder.copyBufferToBuffer(a,0,b,0,values.byteLength);device.queue.submit([encoder.finish()])
  await b.mapAsync(GPUMapMode.READ)
  const result=new Float32Array(b.getMappedRange())
  k=0
  for(const c of parts){
   c.last.set(c.p)
   for(let j=0;j<c.p.length;j+=3,k+=16)for(let u=0;u<3;u++)c.p[j+u]=result[k+u]
  }
  b.unmap()
 }
}
