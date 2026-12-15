'use strict'
window.archSand=(()=>{
 const cells=N*N,solid=new Uint32Array(cells),foot=new Uint32Array(cells),wear=new Float32Array(cells)
 const active=new Set(),fragments=[],unit=.125
 const y=k=>k*unit-1,layer=v=>clamp(Math.floor((v+1)*8),0,31)
 const bottom=b=>31-Math.clz32(b&-b)
 let wasm,mesh,needsCheck=true
 const anchored=new Uint8Array(cells)
 const ready=fetch('support.wasm').then(r=>r.arrayBuffer()).then(b=>WebAssembly.instantiate(b)).then(r=>wasm=r.instance.exports).catch(()=>null)
 const grain=mat(gold)
 const pose=new T.Object3D()
 const dump=()=>Array.from(active,i=>[i,solid[i]])
 function build(){
  needsCheck=true
  let count=0
  for(const i of active)for(let b=solid[i];b;b&=b-1)count++
  if(mesh&&(!count||count>mesh.instanceMatrix.count)){scene.remove(mesh);mesh.dispose();mesh=null}
  if(!count)return
  if(!mesh){
   mesh=new T.InstancedMesh(count>3000?geo('voxel',()=>new T.BoxGeometry(1,1,1)):castGeometry('round',true),grain,count)
   mesh.receiveShadow=mesh.castShadow=true;mesh.frustumCulled=false;scene.add(mesh)
  }
  mesh.count=0
  for(const i of active){
   for(let b=solid[i];b;b&=b-1){
    const l=bottom(b),a=sin(i*4.4+l*11)
    pose.position.set(i%N*step-8,y(l)+unit/2,Math.floor(i/N)*step-8)
    pose.scale.set(.108+a*.005,.134,.108-a*.005);pose.rotation.y=.035*a;pose.updateMatrix()
    mesh.setMatrixAt(mesh.count++,pose.matrix)
   }
  }
  mesh.instanceMatrix.needsUpdate=renderer.shadowMap.needsUpdate=true
 }
 function load(values=[]){
  active.clear();solid.fill(0);wear.fill(0)
  for(const m of fragments)scene.remove(m)
  fragments.length=0
  if(Array.isArray(values))for(const [i,b] of values){
   if(Number.isInteger(i)&&i>=0&&i<cells&&b>>>0){solid[i]=b;active.add(i)}
  }
  build()
 }
 function cast(o,terrain){
  const gate=o.kind==='gate',c=cos(o.angle),s=sin(o.angle),scale=o.size
  const length=gate?.94:(o.len||2)*.5,r=Math.ceil((length+.68)*scale/step)
  const col=Math.round((o.x+8)/step),row=Math.round((o.z+8)/step)
  const base=height(o.x,o.z,terrain)
  let added=false
  const pending=[]
  let count=mesh?.count||0
  for(let j=Math.max(sea.margin+1,row-r);j<=Math.min(N-sea.margin-2,row+r);j++)
  for(let k=Math.max(1,col-r);k<=Math.min(N-2,col+r);k++){
   const i=j*N+k,dx=(k*step-8-o.x)/scale,dz=(j*step-8-o.z)/scale
   const x=Math.abs(c*dx-s*dz),z=Math.abs(s*dx+c*dz)
   if(x>length||z>(gate?.31:.63))continue
   const lateral=gate?x:z
   const crown=(gate?1.39:1.13)-.082*lateral
   const under=lateral<.44?(gate?.52:.4)+Math.sqrt(.44**2-lateral*lateral):0
   const lo=layer(under?Math.max(terrain[i],base+under*scale):terrain[i])
   const hi=layer(base+crown*scale)
   if(lo>hi)continue
   let mask=solid[i]
   for(let l=lo;l<=hi;l++){
    if(!(mask&1<<l))count++
    mask|=1<<l
   }
   if(count>50000)return false
   pending.push([i,mask])
  }
  for(const [i,mask] of pending){
   solid[i]=mask
   active.add(i);added=true
  }
  build()
  return added
 }
 const walls=sea.setWalls.bind(sea)
 sea.setWalls=(items,spacing)=>{
  walls(items,spacing)
  for(const i of active){
   anchored[i]=Number(y(bottom(solid[i]))<=heights[i]+.055)
   if(anchored[i])sea.blocked[i]=1
  }
 }
 function supported(){
  foot.fill(0)
  for(const i of active){
   const b=solid[i]&-solid[i]
   if(y(bottom(b))<=heights[i]+.055)foot[i]=b
  }
  if(wasm){
   const memory=new Uint32Array(wasm.memory.buffer,wasm.grid(),cells*3)
   memory.set(solid);memory.set(foot,cells);wasm.support(8)
   return memory.subarray(cells*2)
  }
  let live=foot.slice()
  for(let d=0;d<=8;d++){
   for(const i of active){
    let b=live[i],last
    do{last=b;b=(b|b<<1|b>>>1)&solid[i]}while(b!==last)
    live[i]=b
   }
   if(d<8){
    for(const i of active)foot[i]=solid[i]&(live[i]|live[i-1]|live[i+1]|live[i-N]|live[i+N])
    live.set(foot)
   }
  }
  return live
 }
 function drop(i,bits){
  const start=y(bottom(bits))
  let amount=0
  for(let b=bits;b;b&=b-1)amount+=unit
  // Follow the strongest local current, then distribute the released volume.
  let target=i
  for(let j=0;j<4;j++){
   const vx=sea.east[target],vz=sea.south[target]
   if(Math.max(Math.abs(vx),Math.abs(vz))<.003)break
   const next=target+(Math.abs(vx)>Math.abs(vz)?Math.sign(vx):N*Math.sign(vz))
   if(next<N||next>=cells-N||!((next+1)%N)||!(next%N)||sea.blocked[next])break
   target=next
  }
  if(fragments.length<90){
   const part=new T.Mesh(castGeometry('round'),grain)
   part.position.set(i%N*step-8,start+amount*.5,Math.floor(i/N)*step-8)
   part.scale.set(.11,Math.min(.4,amount),.11);part.userData={v:0,i:target};scene.add(part);fragments.push(part)
  }
  const spread=[target,target-1,target+1,target-N,target+N].filter(k=>k===target||!sea.blocked[k])
  let rest=amount
  for(const k of spread){
   const q=Math.min(amount/spread.length,Math.max(0,2.98-heights[k]))
   rest-=q
   heights[k]+=q;sea.compaction[k]=.04
  }
  for(let r=1;r<=6&&rest>1e-6;r++)for(let dx=-r;dx<=r;dx++)for(let dz=-r;dz<=r;dz++){
   if(Math.max(Math.abs(dx),Math.abs(dz))!==r||target%N+dx<=0||target%N+dx>=N-1)continue
   const k=target+dz*N+dx
   if(k<N||k>=cells-N||sea.blocked[k])continue
   const q=Math.min(rest,Math.max(0,2.98-heights[k]))
   heights[k]+=q;rest-=q
   if(rest<=1e-6)break
  }
  sea.spill=null
 }
 function check(dt=0){
  if(!active.size)return false
  let changed=false
  for(const i of active){
   if(!sea.erosion||!dt)continue
   for(const k of [i-1,i+1,i-N,i+N]){
    if(heights[k]+sea.depth[k]<=y(bottom(solid[i]))||sea.depth[k]<.015)continue
    wear[i]+=dt*(Math.abs(sea.east[k])+Math.abs(sea.south[k]))*18*(1-.63*sea.compaction[i])
   }
   if(wear[i]>=1){
    wear[i]=0;drop(i,solid[i]&-solid[i]);solid[i]&=solid[i]-1
    if(!solid[i])active.delete(i)
    changed=true
   }
  }
  let shifted=false
  for(const i of active)if(anchored[i]!==Number(y(bottom(solid[i]))<=heights[i]+.055)){shifted=true;break}
  if(!shifted&&!changed&&!needsCheck)return false
  needsCheck=false
  const live=supported()
  for(const i of active){
   const detached=solid[i]&~live[i]
   if(!detached)continue
   drop(i,detached);solid[i]=live[i]
   if(!solid[i])active.delete(i)
   changed=true
  }
  if(shifted||changed){
   if(changed)build()
   sea.setWalls(objects,step);physics.invalidate();updateGround();follow();queueSave()
  }
  return changed
 }
 function tick(dt){
  for(let j=fragments.length-1;j>=0;j--){
   const f=fragments[j],data=f.userData
   data.v+=8*dt;f.position.y-=data.v*dt;f.rotation.z+=dt*4
   f.position.x+=sea.east[data.i]*dt*7;f.position.z+=sea.south[data.i]*dt*7
   if(f.position.y<heights[data.i]){scene.remove(f);fragments.splice(j,1)}
  }
 }
 load(stored?.vaults);sea.setWalls(objects,step);physics.invalidate()
 return {cast,dump,load,check,tick,ready,get mesh(){return mesh}}
})()
