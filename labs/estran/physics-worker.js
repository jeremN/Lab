'use strict'
importScripts('../shared/swell-core.js','hydro.js')

// Keep the solver and its drainage cache here. Only edited scenes need a
// new seed. The presentation buffer travels back and forth without cloning.
let model
onmessage=({data})=>{
 const {seed,steps,storm,rain,drying,buffer,revision}=data
 if(seed){
  model=new Shore(seed.n,seed.bed)
  model.setBounds(seed.margin,seed.eastOnly)
  Object.assign(model,seed)
 }
 model.storm=storm
 const changed=model.advance(steps,rain,drying,data.precise,data.offset)
 const cells=model.bed.length
 const result=new Float32Array(buffer)
 Shore.fields.forEach((name,i)=>result.set(model[name],i*cells))
 postMessage({revision,buffer,steps,changed,pulse:model.pulse,phase:model.phase,waveTime:model.waveTime,
  flows:model.pipes.map(p=>p.flow)},[buffer])
}
