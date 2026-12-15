'use strict'
// Shared by the local solver and the Next worker, once per six substeps.
{
 let wasm,ptr,capacity=0
 globalThis.soilReady=fetch(new URL('soil.wasm',globalThis.document?.currentScript?.src||location.href)).then(r=>r.arrayBuffer()).then(b=>WebAssembly.instantiate(b)).then(r=>wasm=r.instance.exports).catch(()=>null)
 Shore.prototype.dunes=function(){
  if(!this.wind||!wasm?.wind)return false
  const {bed,depth,blocked,n,margin,compaction,moisture,cellArea}=this,size=bed.length
  if(capacity<size){capacity=size;ptr=wasm.allocate(size)}
  const a=new Float32Array(wasm.memory.buffer,ptr,size*4)
  a.set(bed)
  for(let i=0;i<size;i++){
   const excluded=blocked[i]||i<(margin+1)*n||i>=size-(margin+1)*n
   a[size+i]=depth[i]>.002||excluded?0:Math.max(0,1-2*moisture[i])*(1-compaction[i])
   a[2*size+i]=excluded?0:cellArea?.[i]??1
  }
  if(!wasm.wind(ptr,n,this.wind))return false
  bed.set(a.subarray(0,size))
  return true
 }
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
