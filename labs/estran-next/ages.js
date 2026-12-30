'use strict'
{
 const slider=document.querySelector('#manualTide')
 const sync=()=>slider.value=Math.round(100*Math.sin(sea.phase))
 document.querySelector('#sea').addEventListener('click',sync)
 slider.oninput=()=>{
  sea.mode='hold'
  sea.phase=Math.asin(Number(slider.value)/100)
  physics.invalidate()
  controls()
  requestDraw()
 }
 slider.onchange=()=>save()
}
// Coarse morphodynamic forecast. Flood from sea boundaries at high tide,
// then redistribute sediment by ebb, channel curvature and wind shelter.
function years(s,cycles){
 const {bed,blocked,n,margin:m,roots,wind,eastOnly,compaction,east,south}=s
 const wet=new Uint8Array(bed.length),queue=new Int32Array(bed.length),delta=new Float32Array(bed.length)
 const start=m*n,end=bed.length-start
 let tail
 function visit(i){
  if(i>=start&&i<end&&!blocked[i]&&!wet[i]&&bed[i]<.56){wet[i]=1;queue[tail++]=i}
 }
 for(let step=0;step<cycles;step++){
  wet.fill(0);tail=0
  for(let i=start;i<end;i+=n){visit(i+n-1);if(!eastOnly)visit(i)}
  if(!eastOnly)for(let k=0;k<n;k++){visit(start+k);visit(end-k-1)}
  for(let j=0;j<tail;j++){
   const i=queue[j]
   if(i%n)visit(i-1)
   if(i%n<n-1)visit(i+1)
   visit(i-n);visit(i+n)
  }
  delta.fill(0)
  for(let i=start+n;i<end-n;i++){
   const x=i%n
   if(x<2||x>=n-2||blocked[i])continue
   const h=bed[i],resistance=(1-.92*roots[i])*(1-.82*compaction[i])
   if(wet[i]){
    const across=Math.abs(east[i])>Math.abs(south[i])?n:1
    const flow=Math.min(1,60*(Math.abs(east[i])+Math.abs(south[i])))
    let to=i,drop=0
    for(const d of [-1,1,-n,n]){
     const k=i+d
     if(!wet[k])continue
     const gradient=(h-bed[k])*(1+(Math.abs(d)===across?flow:0))
     if(gradient>drop){drop=gradient;to=k}
    }
    const a=resistance*Math.min(.005,Math.max(0,drop-.016)*.043)
    delta[i]-=a;delta[to]+=a
   }else if(wind&&h>.18&&!blocked[i+wind]){
    const shelter=blocked[i+2*wind]||bed[i+2*wind]>h+.18
    const a=resistance*Math.min(.0019,Math.max(0,h-bed[i+wind]+.04)*.018)*(shelter?1:.46)
    if(bed[i+wind]<2.98){delta[i]-=a;delta[i+wind]+=a}
   }
  }
  for(let i=start;i<end;i++)bed[i]+=delta[i]
 }
 return bed
}
// Radii in scene units. Overlap takes the strongest root system at a cell.
function rootMap(items,spacing,n){
  const spread={grass:.92,pine:.92,palm:.92,blossom:.92,plant:.92,duneGrass:.64,scrub:.86,mangrove:1.28}
  const roots=new Float32Array(n*n)
  for(const o of items)if(Object.hasOwn(spread,o.kind)){
   const r=(o.size||1)*spread[o.kind]/spacing,x=(o.x+8)/spacing,z=(o.z+8)/spacing
   for(let j=Math.max(0,Math.floor(z-r));j<=Math.min(n-1,z+r);j++)
    for(let k=Math.max(0,Math.floor(x-r));k<=Math.min(n-1,x+r);k++)
     roots[j*n+k]=Math.max(roots[j*n+k],1-Math.hypot(j-z,k-x)/r)
  }
  return roots
}
if(typeof document==='undefined'){
 self.onmessage=e=>{const result=years(e.data,e.data.cycles);postMessage(result,[result.buffer])}
}else{
 const base=Shore.prototype.setWalls
 Shore.prototype.setWalls=function(items,spacing){
  base.call(this,items,spacing)
  this.roots=rootMap(items,spacing,this.n)
 }
 sea.setWalls(objects,step);physics.invalidate()
 let worker
 const btn=$('#ages'),note=$('#ageStatus')
 function stop(){
  worker?.terminate();worker=null;window.forecasting=false;btn.disabled=false
 }
 $('#tides').addEventListener('close',()=>{stop();note.textContent=''})
 btn.onclick=()=>{
  const before=snapshot(),cycles=+$('#years').value
  btn.disabled=true;note.textContent='Calcul du littoral…'
  try{worker=new Worker('ages.js')}catch{stop();note.textContent='Calcul indisponible sur cet appareil.';return}
  window.forecasting=true;physics.invalidate()
  worker.onerror=()=>{stop();note.textContent='Calcul indisponible sur cet appareil.'}
  worker.onmessage=e=>{
   stop()
   if(!$('#tides').open)return
   if(!e.data.every(Number.isFinite)){note.textContent='Projection interrompue.';return}
   heights.set(e.data)
   sea.reset({...before.water,depth:null,ridges:null});sea.setWalls(objects,step);remember(before)
   updateGround();follow();save();$('#tides').close();requestDraw()
  }
  worker.postMessage({...sea.seed(),cycles,wind:sea.wind||0})
 }
 $('#squall').onclick=()=>{
  const before=snapshot()
  sea.launchWave(4,$('#waveDamage').checked);sea.storm=1
  remember(before);$('#tides').close();requestDraw()
 }
}
