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
   a[size+i]=depth[i]>.002||excluded?0:Math.max(0,1-2*moisture[i])*(1-compaction[i])*(1-(this.roots?.[i]||0))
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

// A travelling pressure boundary drives both the CPU grid and the GPU rim.
Shore.prototype.oblique=function(i,first,end,crest){
 const {n,incidence,waveTime:t}=this
 const offset=(i%n===0||i%n===n-1?Math.floor(i/n):i%n)/(n-1)-.5
 // Approximate travel-time difference over the first strip of shoals.
 const stride=i%n===0?1:i%n===n-1?-1:i<first+n?n:-n
 const shallow=Math.max(0,Math.min(1,1+this.bed[i+stride*Math.max(1,Math.floor(n/22))]))
 const delay=offset*2.7*Math.sin(incidence*Math.PI/180)+.41*shallow
 const f=u=>Shore.swell.boundary(u,1)
 let wave=this.onSide(i,this.direction,first,end)?crest+(this.waves+.33*this.storm)*(f(t-delay)-f(t)):0
 if(this.pulse&&this.onSide(i,this.pulse.side,first,end)){
  const {tick,size}=this.pulse
  const p=(tick/Shore.waveDuration(size)-Math.abs(incidence)/100-delay*.42)*1.12
  if(p>0&&p<1)wave+=Shore.wavePeak(size)*Math.sin(Math.PI*p)**2
 }
 return wave*Shore.swell.propagate(1,shallow,.13)
}
// Exchange pore water on each face once, using the previous saturation.
// The four outgoing transfers are bounded by 4 * .145 of available water.
// Weight by the smaller cell area at coarse/fine transitions.
Shore.prototype.capillary=function(){
 const {n,margin,bed,moisture,mud,compaction,blocked,cellArea:area}=this
 const delta=this.wickDelta??=new Float32Array(bed.length)
 delta.fill(0)
 const first=(margin+1)*n,last=bed.length-first
 function exchange(i,j){
  if(blocked[j])return
  const difference=moisture[i]-moisture[j]
  if(Math.abs(difference)<.001)return
  const lift=Math.abs(bed[i]-bed[j])
  if(lift>=.12)return
  const permeability=(1-.84*Math.max(mud[i],mud[j]))*(1-.82*Math.max(compaction[i],compaction[j]))
  const q=difference*.145*permeability*(1-lift/.12)
  if(area){
   const volume=q*Math.min(area[i],area[j])
   delta[i]-=volume/area[i];delta[j]+=volume/area[j]
  }else{delta[i]-=q;delta[j]+=q}
 }
 for(let row=first;row<last;row+=n)for(let i=row+1;i<row+n-1;i++){
  if(blocked[i])continue
  if(i<row+n-2)exchange(i,i+1)
  if(row+n<last)exchange(i,i+n)
 }
 for(let i=first;i<last;i++)if(delta[i])moisture[i]+=delta[i]
}

// Saturated sand loses cohesion on a cut bank. Only running water
// undercuts the face. Deposit the lost material into the adjacent channel.
Shore.prototype.undercut=function(){
 const {bed,depth,moisture,n,blocked,compaction,roots,east,south,cellArea:area}=this
 const edge=(this.margin+2)*n
 let changed=false
 for(let i=edge;i<bed.length-edge;i++){
  if(moisture[i]<.76||blocked[i]||depth[i]>.014||i%n<2||i%n>=n-2)continue
  let k=i,stress=0
  for(let f=0;f<4;f++){
   const j=i+(f===0?-1:f===1?1:f===2?-n:n)
   if(blocked[j]||depth[j]<.016||bed[i]-bed[j]<.045||bed[i]>bed[j]+depth[j]+.105)continue
   const flow=Math.abs(east[j]+east[j-1])+Math.abs(south[j]+south[j-n])
   if(flow>stress){stress=flow;k=j}
  }
  if(stress<=.002)continue
  const exposed=(1-compaction[i])*(1-(roots?.[i]||0))
  const ratio=area?area[i]/area[k]:1
  const loss=Math.min(.006,(stress-.002)*.14,(bed[i]-bed[k]-.025)/(1+ratio))*exposed*(moisture[i]-.76)/.24
  if(loss<=0)continue
  bed[i]-=loss;bed[k]+=loss*ratio;changed=true
 }
 return changed
}
// A short bed-load step. Split sediment where fast flow enters calmer water.
// Use the actual fine-cell area so a change of solver resolution preserves mass.
{
 const shoreline=Shore.prototype.shore
 Shore.prototype.shore=function(rain,drying){
  const active=this.erosion||this.deltaActive
  let changed=shoreline.call(this,rain,drying)
  // Drain a fraction of saturated pore water across a downslope face.
  // Pore storage is 25 mm. Respect wall masks and unequal boundary areas.
  this.seepClock=((this.seepClock||0)+1)%5
  if(!this.seepClock){
   if(active&&this.undercut()){changed=true;this.eroded=true}
   this.capillary()
   const {n,margin,bed,depth,moisture,mud,compaction,blocked,cellArea}=this
   const edge=(margin+2)*n
   for(let i=edge;i<bed.length-edge;i++){
    if(i%n<2||i%n>=n-2||blocked[i]||moisture[i]<.85||depth[i]>.015)continue
    let dest=i
    for(const j of [i-1,i+1,i-n,i+n])if(!blocked[j]&&bed[j]+depth[j]<bed[dest]+depth[dest])dest=j
    const fall=bed[i]-bed[dest]-depth[dest]
    if(fall<.03)continue
    const q=Math.min(.09,fall*.26)*(1-.9*mud[i])*(1-.82*compaction[i])
    moisture[i]-=q
    const water=q*(cellArea?cellArea[i]/cellArea[dest]:1)
    const soaked=Math.min(1-moisture[dest],water)
    moisture[dest]+=soaked
    depth[dest]+=(water-soaked)*.025
   }
  }
  if(!active)return changed
  const {bed,depth,n,blocked,east,south,cellArea:area}=this
  const edge=(this.margin+2)*n
  for(let i=edge;i<bed.length-edge;i++){
   if(i%n<2||i%n>=n-2||blocked[i]||depth[i]<.012||depth[i]>.52)continue
   const x=east[i]+east[i-1],z=south[i]+south[i-n],speed=Math.abs(x)+Math.abs(z)
   if(speed<.004)continue
   const d=Math.abs(x)>Math.abs(z)?Math.sign(x):n*Math.sign(z),k=i+d,l=Math.abs(d)===1?n:1
   if(blocked[k]||depth[k]<.008||bed[k]>=bed[i])continue
   // On bends, carry material from the outside bank towards the inner bar.
   const turn=(south[k]-south[i])*x-(east[k]-east[i])*z
   if(Math.abs(turn)>.000002){
    const side=Math.sign(turn)*(l===n?Math.sign(x):-Math.sign(z))*l
    const a=i-side,b=k+side
    if(!blocked[a]&&!blocked[b]&&!blocked[i+side]&&depth[b]>.002&&bed[a]>bed[b]&&bed[a]<bed[i]+depth[i]+.08){
     const q=Math.min(.00072,Math.abs(turn)*2)*(1-Math.max(this.compaction[a],this.roots?.[a]||0))
     bed[a]-=q;bed[b]+=q*(area?area[a]/area[b]:1);changed=true
    }
   }
   const fan=Math.abs(east[k])+Math.abs(south[k])<speed*.34
   const amount=Math.min(.002,speed*(this.mode==='spring'?.052:.031),(bed[i]-bed[k])*.06)*(1-this.compaction[i])*(1-(this.roots?.[i]||0))
   if(amount<=0)continue
   for(let j=-1;j<=1;j++){
    const b=k+j*l
    if(blocked[b]||depth[b]<.005||bed[b]>=bed[i])continue
    const h=amount*(fan?(j?.25:.5):(j?0:1))
    bed[i]-=h;bed[b]+=h*(area?area[i]/area[b]:1)
   }
   changed=true
  }
  return changed
 }
}
