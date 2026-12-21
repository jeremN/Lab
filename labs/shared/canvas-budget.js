// Adapt backing pixels on sustained load without changing input coordinates.
function canvasBudget(){
 let ceiling=2,count=0,elapsed=0,fast=0
 return {
  ratio:()=>Math.min(devicePixelRatio||1,ceiling),
  sample(dt,resize){
   if(dt<=0||dt>.15)return
   count++;elapsed+=dt
   if(elapsed<2)return
   const fps=count/elapsed,old=ceiling
   if(fps<38){ceiling=Math.max(1,ceiling-.25);fast=0}
   else if(fps>55){
    if(++fast>=4){ceiling=Math.min(2,ceiling+.25);fast=0}
   }else fast=0
   elapsed=count=0
   if(Math.min(old,devicePixelRatio)!==Math.min(ceiling,devicePixelRatio))resize()
  }
 }
}
