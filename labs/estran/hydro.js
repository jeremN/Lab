'use strict'
// Each cell stores a depth, never an absolute water level. Only the perimeter
// exchanges water with the ocean. Fluxes live on faces, not on diagonal edges.
class Shore {
 constructor(n,bed){
  this.n=n
  this.bed=bed
  const grid=()=>new Float32Array(n*n)
  this.depth=grid();this.moisture=grid()
  this.east=grid();this.south=grid();this.scale=grid()
  this.phase=0;this.mode='auto';this.erosion=true
  this.rim=[]
  for(let i=0;i<n;i++){
   this.rim.push(i,n*(n-1)+i)
   if(i>0&&i<n-1)this.rim.push(n*i,n*i+n-1)
  }
 }
 get level(){return .28*Math.sin(this.phase)}
 // For old saves and new beaches, flood only the connected sea at startup.
 reset(state={}){
  const {bed,depth,moisture,n}=this
  this.phase=state.phase??0
  this.mode=state.mode??'auto'
  this.erosion=state.erosion??true
  this.east.fill(0);this.south.fill(0)
  if(state.depth?.length===depth.length)depth.set(state.depth)
  else{
   depth.fill(0)
   const queue=[],sea=this.level
   function visit(i){
    if(depth[i]===0&&bed[i]<sea){
     depth[i]=sea-bed[i];queue.push(i)
    }
   }
   for(const i of this.rim)visit(i)
   for(let j=0;j<queue.length;j++){
    const i=queue[j]
    if(i%n)visit(i-1)
    if(i%n<n-1)visit(i+1)
    if(i>=n)visit(i-n)
    if(i<depth.length-n)visit(i+n)
   }
  }
  if(state.moisture?.length===depth.length)moisture.set(state.moisture)
  else for(let i=0;i<depth.length;i++)moisture[i]=depth[i]>.001?1:0
 }
 // Filling a wet cell replaces water with sand. Removing sand adds no water.
 sculpt(i,h){
  if(h>this.bed[i])this.depth[i]=Math.max(0,this.depth[i]-(h-this.bed[i]))
  this.bed[i]=h
 }
 snapshot(){
  return {phase:this.phase,mode:this.mode,erosion:this.erosion,depth:this.depth.slice(),moisture:this.moisture.slice()}
 }
 // Fixed 1/60 s substep. Cap each donor's total flux before applying it so a
 // shallow puddle cannot send the same water to four neighbours at once.
 step(){
  const {n,bed,depth,east,south,scale}=this
  if(this.mode==='auto')this.phase=(this.phase+Math.PI/2700)%(2*Math.PI)
  else if(this.mode==='high'||this.mode==='low'){
   const target=this.mode==='high'?Math.PI/2:-Math.PI/2
   this.phase=Math.asin(Math.sin(this.phase))
   this.phase+=Math.max(-.004,Math.min(.004,target-this.phase))
  }
  const sea=this.level
  for(const i of this.rim)depth[i]=Math.max(0,sea-bed[i])
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,h=bed[i]+depth[i]
   if(x<n-1)east[i]=this.flux(i,i+1,h,east[i])
   if(y<n-1)south[i]=this.flux(i,i+n,h,south[i])
   const demand=Math.max(0,east[i])+Math.max(0,south[i])
      +(x?Math.max(0,-east[i-1]):0)+(y?Math.max(0,-south[i-n]):0)
   scale[i]=demand>depth[i]?depth[i]/demand:1
  }
  for(let i=0;i<depth.length;i++){
   if(east[i]){
    const f=east[i]*=scale[east[i]>0?i:i+1]
    depth[i]-=f;depth[i+1]+=f
   }
   if(south[i]){
    const f=south[i]*=scale[south[i]>0?i:i+n]
    depth[i]-=f;depth[i+n]+=f
   }
   if(depth[i]<0)depth[i]=0
  }
 }
 flux(i,j,h,old){
  const {depth,bed}=this
  if(!depth[i]&&!depth[j])return 0
  const other=bed[j]+depth[j]
  const q=.94*old+.17*(h-other)
  // Momentum cannot push a film of water over a higher dry sill.
  if(q>0)return depth[i]>0&&h>bed[j]?q:0
  return depth[j]>0&&other>bed[i]?q:0
 }
 // Ten shoreline updates per second. Transfer sediment down the wet bank,
 // with faster abrasion where currents run. Leave still, dry sand alone.
 shore(){
  const {n,bed,depth,east,south,moisture}=this
  let changed=false
  for(let i=n+1;i<depth.length-n-1;i++){
   moisture[i]=depth[i]>.003?1:Math.max(0,moisture[i]-.006)
   if(!this.erosion||i%n===0||i%n===n-1||depth[i]>.14)continue
   let j=i
   for(const k of [i-1,i+1,i-n,i+n]){
    if(depth[k]>.006&&bed[k]<bed[j])j=k
   }
   if(i===j||bed[i]-bed[j]<.023||bed[i]>bed[j]+depth[j]+.074)continue
   const speed=Math.abs(east[j])+Math.abs(south[j])+Math.abs(east[i])+Math.abs(south[i])
   if(speed<.000015)continue
   const amount=Math.min(.00065,speed*.11,(bed[i]-bed[j]-.023)*.12)
   bed[i]-=amount;bed[j]+=amount
   changed=true
  }
  return changed
 }
}
if(typeof module!=='undefined')module.exports=Shore
