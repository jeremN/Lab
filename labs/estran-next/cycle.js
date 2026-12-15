'use strict'
// Shared by the local solver and the Next worker, once per six substeps.
{
 let wasm,ptr,capacity=0
 globalThis.soilReady=fetch(new URL('soil.wasm',globalThis.document?.currentScript?.src||location.href)).then(r=>r.arrayBuffer()).then(b=>WebAssembly.instantiate(b)).then(r=>wasm=r.instance.exports).catch(()=>null)
 Shore.prototype.infiltrate=function(rain,drying){
  const {depth,moisture,compaction,mud,blocked,n,margin}=this
  const size=depth.length
  if(wasm){
   if(size>capacity){capacity=size;ptr=wasm.allocate(size)}
   const a=new Float32Array(wasm.memory.buffer,ptr,size*4)
   a.set(depth);a.set(moisture,size);a.set(compaction,size*2)
   for(let i=0;i<size;i++)a[i+3*size]=blocked[i]||i<(margin+1)*n||i>=size-(margin+1)*n||i%n===0||i%n===n-1?-1:1-.84*mud[i]
   wasm.soak(ptr,size,rain,drying)
   depth.set(a.subarray(0,size));moisture.set(a.subarray(size,size*2));compaction.set(a.subarray(size*2,size*3))
  }else for(let i=(margin+1)*n;i<size-(margin+1)*n;i++){
   if(blocked[i]||i%n===0||i%n===n-1)continue
   const soil=1-.84*mud[i],available=depth[i]+rain*.0018
   const absorbed=Math.min(available,(1-moisture[i])*.025,.0016*(1-.72*compaction[i])*soil)
   depth[i]=available-absorbed
   moisture[i]=Math.min(1,Math.max(0,moisture[i]+absorbed*40-(available===0?.0035*drying*soil:0)))
   compaction[i]=Math.max(0,compaction[i]-.012*Math.max(0,5*(moisture[i]-.8)))
  }
 }
}
