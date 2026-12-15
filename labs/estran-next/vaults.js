'use strict'
window.archSand=(()=>{
 const cells=N*N,solid=new Uint32Array(cells),foot=new Uint32Array(cells),wear=new Float32Array(cells)
 const active=new Set(),fragments=[],unit=.125
 const y=k=>k*unit-1,layer=v=>clamp(Math.floor((v+1)*8),0,31)
 const bottom=b=>31-Math.clz32(b&-b)
 let wasm,mesh,needsCheck=true,revision=0
 const anchored=new Uint8Array(cells)
 const ready=fetch('support.wasm').then(r=>r.arrayBuffer()).then(b=>WebAssembly.instantiate(b)).then(r=>wasm=r.instance.exports).catch(()=>null)
 const grain=mat(gold)
 const dump=()=>Array.from(active,i=>[i,solid[i]])
 // Emit only exposed faces. Adjacent columns share their vertices, so
 // relaxation rounds a whole ledge without opening cracks between cells.
 const row=N+1,plane=row*row
 function build(){
  needsCheck=true;revision++
  const index=[],vertices=[],ids=new Map()
  let count=0
  function vertex(key){
   const old=ids.get(key)
   if(old!==undefined)return old
   const id=vertices.length/3
   vertices.push((key%row-.5)*step-8,y(Math.floor(key/plane)),(Math.floor(key/row)%row-.5)*step-8)
   ids.set(key,id)
   return id
  }
  function face(p,u,v){
   const a=vertex(p),b=vertex(p+u),c=vertex(p+u+v),d=vertex(p+v)
   index.push(a,b,c,a,c,d)
  }
  for(const i of active)for(let b=solid[i];b;b&=b-1){
   const l=bottom(b),bit=1<<l,p=i%N+row*Math.floor(i/N)+plane*l
   if(!(solid[i-1]&bit))face(p,row,plane)
   if(!(solid[i+1]&bit))face(p+1,plane,row)
   if(!(solid[i-N]&bit))face(p,plane,1)
   if(!(solid[i+N]&bit))face(p+row,1,plane)
   if(!l||!(solid[i]&(bit>>>1)))face(p,1,row)
   if(l===31||!(solid[i]&(bit<<1)))face(p+plane,row,1)
   count++
  }
  if(mesh){scene.remove(mesh);mesh.geometry.dispose();mesh=null}
  renderer.shadowMap.needsUpdate=true
  if(!count)return
  const p=new Float32Array(vertices),sums=new Float32Array(p.length),weights=new Uint16Array(ids.size)
  for(let pass=0;pass<2;pass++){
   sums.fill(0);weights.fill(0)
   for(let k=0;k<index.length;k+=3)for(let j=0;j<3;j++){
    const i=index[k+j],n=index[k+(j+1)%3]
    for(let d=0;d<3;d++)sums[3*i+d]+=p[3*n+d]
    weights[i]++
   }
   for(let j=0;j<p.length;j++)p[j]+=.46*(sums[j]/weights[Math.floor(j/3)]-p[j])
  }
  for(const [key,i] of ids){
   p[3*i+1]+=.009*sin(key*42.31)
   p[3*i]+=.005*sin(key*9.51)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.BufferAttribute(p,3));geo.setIndex(index);geo.computeVertexNormals()
  mesh=new T.Mesh(geo,grain);mesh.userData.cells=count
  mesh.receiveShadow=mesh.castShadow=true;scene.add(mesh)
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
 function stroke(a,b,steps,radius,level,adding){
  strokePath([a,b],radius,level,adding,steps)
 }
 function strokePath(points,radius,level,adding,steps){
  batchCells=mesh?.userData.cells||0
  let changed=false
  for(let i=steps?1:0;i<points.length;i++){
   const a=points[i-1]||points[i],b=points[i]
   const n=steps||Math.max(1,Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/(.48*radius)))
   for(let k=1;k<=n;k++){
    const x=a.x+(b.x-a.x)*k/n,z=a.z+(b.z-a.z)*k/n
    if(sculpt(x,z,radius,level,adding,true))changed=true
   }
  }
  if(changed)refresh()
 }
 function refresh(){
  build();sea.setWalls(objects,step);sea.spill=null;physics.invalidate()
 }
 function sculpt(x,z,radius,level,adding,batch=false){
  const edits=[]
  let count=batch?batchCells:mesh?.userData.cells||0
  for(let row=Math.max(1+sea.margin,Math.floor((z+8-radius)/step));row<N-1-sea.margin&&row*step<=z+8+radius;row++)
  for(let col=Math.max(1,Math.floor((x+8-radius)/step));col<N-1&&col*step<=x+8+radius;col++){
   const i=row*N+col
   const r2=radius*radius-(step*col-8-x)**2-(step*row-8-z)**2
   if(r2<=0)continue
   const dz=Math.sqrt(r2),lo=layer(level-dz),hi=layer(level+dz)
   let bed=heights[i],mask=solid[i]
   // A cut below the surface leaves the uncut roof in the sparse layer.
   if(!adding&&bed>y(lo)){
    for(let k=hi+1;k<32&&y(k)+unit*.5<bed;k++)mask|=1<<k
    bed=y(lo)
   }
   for(let k=lo;k<=hi;k++){
    if(!adding)mask&=~(1<<k)
    else if(y(k)+unit>bed)mask|=1<<k
   }
   if((mask>>>0)===solid[i]&&bed===heights[i])continue
   for(let b=solid[i];b;b&=b-1)count--
   for(let b=mask;b;b&=b-1)count++
   edits.push([i,mask,bed])
  }
  if(count>50000){$('#hint').textContent='Volume maximal atteint · Creuse ou réduis le rayon';return false}
  for(const [i,mask,bed] of edits){
   solid[i]=mask;heights[i]=bed;wear[i]=0
   if(mask)active.add(i);else active.delete(i)
  }
  if(!edits.length)return false
  if(batch)batchCells=count
  else refresh()
  return true
 }
 let batchCells=0
 function cast(o,terrain,batch=false){
  const gate=o.kind==='gate',c=cos(o.angle),s=sin(o.angle),scale=o.size
  const tower=o.kind==="tower",wall=o.kind==="wall",stairs=["stairs","flight"].includes(o.kind),bridge=["bridge","drawbridge"].includes(o.kind)
  const length=tower?.82:gate?.94:(o.len||2)*.5,r=Math.ceil((length+.68)*scale/step)
  const col=Math.round((o.x+8)/step),row=Math.round((o.z+8)/step)
  const base=height(o.x,o.z,terrain)
  let added=false
  const pending=[]
  let count=batch?batchCells:mesh?.userData.cells||0
  for(let j=Math.max(sea.margin+1,row-r);j<=Math.min(N-sea.margin-2,row+r);j++)
  for(let k=Math.max(1,col-r);k<=Math.min(N-2,col+r);k++){
   const i=j*N+k,dx=(k*step-8-o.x)/scale,dz=(j*step-8-o.z)/scale
   const x=Math.abs(c*dx-s*dz),z=Math.abs(s*dx+c*dz)
   if(x>length||z>(wall?.26*(o.thick||1):tower?.82:gate?.31:stairs?.92:.63))continue
   if(wall&&(sea.passages?.get(o)||[]).some(([a,b])=>c*dx-s*dz>a&&c*dx-s*dz<b))continue
   const lateral=gate?x:z
   let crown=(gate?1.39:1.13)-.082*lateral
   let under=lateral<.44?(gate?.52:.4)+Math.sqrt(.44**2-lateral*lateral):0
   if(tower){
    const radial=hypot(x,z)
    if(radial>.79)continue
    under=0
    crown=1.64+(o.roof==='spire'?1.06*(1-radial/.8):radial>.43&&cos(10*Math.atan2(dx,dz))>0?.36:0)
   }else if(wall){under=0;crown=1+(o.teeth!==0&&cos(x*14)>.12?.21:0)}
   else if(stairs){
    if(o.kind==='stairs'&&x>.52)continue
    const f=o.kind==='stairs'?.5-(s*dx+c*dz)/1.84:.5+(c*dx-s*dz)/(2*length)
    under=0;crown=.16+.15*Math.floor(clamp(f,0,1)*7)
   }else if(bridge){
    crown=.78+.22*(1-(x/length)**2)
    under=x>length-.24||x%1.35<.14?0:crown-.21
   }
   crown*=(o.rise||1)*(1-.45*(o.damage||0))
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
  if(batch)batchCells=count
  else build()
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
   const anchor=Math.max(heights[i]+.055,Math.max(heights[i-1],heights[i+1],heights[i-N],heights[i+N])-unit*.5)
   if(y(bottom(b))<=anchor)foot[i]=b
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
 const level=$('#cutLevel')
 level.oninput=()=>{$('#cutRead').value=(level.value/8).toLocaleString('fr-FR');$('#volumeBrush').checked=true}
 function convert(parts){
  if(!$('#sandOnly').checked)return parts
  batchCells=mesh?.userData.cells||0
  const keep=parts.filter(o=>!['gate','wall','tower','stairs','flight','bridge','drawbridge','tunnel'].includes(o.kind)||!cast(o,heights,true))
  if(keep.length!==parts.length){build();sea.erosion=true;sea.loose=true;controls()}
  return keep
 }
 return {strokePath,stroke,sculpt,convert,get revision(){return revision},cast,dump,load,check,tick,ready,get mesh(){return mesh}}
})()
