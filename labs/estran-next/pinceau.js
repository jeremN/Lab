'use strict'
// While a stroke owns the bed, the worker is suspended. Step the water on
// the most recent segment, leaving one extra ring for normals and foam.
const brushFlow=(()=>{
 function bounds(a,b,size,tool,margin,n,step){
  const reach=size*(tool==='rake'?1.6:tool==='terrace'?1.15:.68)
  const pad=Math.ceil(reach/step)+5,mid=(n-1)/2
  function rect(extra){
   const r=pad+extra
   return {
    x0:Math.max(0,Math.floor(mid+Math.min(a.x,b.x)/step)-r),
    x1:Math.min(n-1,Math.ceil(mid+Math.max(a.x,b.x)/step)+r),
    z0:Math.max(margin,Math.floor(mid+Math.min(a.z,b.z)/step)-r),
    z1:Math.min(n-1-margin,Math.ceil(mid+Math.max(a.z,b.z)/step)+r)
   }
  }
  return {flow:rect(0),draw:rect(1)}
 }
 function advance(model,gesture,dt){
  const time=Math.min(.1,(gesture.remainder||0)+dt)
  const steps=Math.floor(time*60+1e-8)
  gesture.remainder=time-steps/60
  for(let i=0;i<steps;i++)model.integrate(1,gesture.local.flow)
  return steps
 }
 return {bounds,advance}
})()
if(typeof window!=='undefined')window.brushFlow=brushFlow
if(typeof module!=='undefined')module.exports=brushFlow
