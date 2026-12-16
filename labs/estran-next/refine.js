'use strict'
// Each editor cell owns a rectangular set of solver cells. Piecewise linear
// reconstruction preserves its mean. Never interpolate through a levee.
function subdivide(source,n){
 const width=source.n
 const index=Int32Array.from({length:n},(_,i)=>Math.floor((i+.5)*width/n))
 const starts=Int32Array.from({length:width+1},(_,i)=>Math.round(i*n/width))
 const cells=n*n,owner=new Uint32Array(cells),areas=new Float32Array(cells)
 const fine=new Shore(n,new Float32Array(cells))
 fine.setBounds(starts[source.margin],source.eastOnly)
 Object.assign(fine,source.settings(),{pulse:source.pulse,live:source.live})
 const slopes=(a,b,c)=>Math.sign(c-a)*Math.max(0,Math.min(Math.abs(c-b),Math.abs(b-a)))*((b-a)*(c-b)>0?1:0)
 for(let z=fine.margin;z<n-fine.margin;z++)for(let x=0;x<n;x++){
  const i=z*n+x,u=index[x],v=index[z],k=owner[i]=v*width+u
  const w=starts[u+1]-starts[u],h=starts[v+1]-starts[v]
  areas[i]=1/(w*h)
  for(const name of ['blocked','ridges','compaction','mud','moisture','east','south'])fine[name][i]=source[name][k]
  const ox=(x-starts[u]+.5)/w-.5,oz=(z-starts[v]+.5)/h-.5
  for(const name of ['bed','depth']){
   const a=source[name]
   let value=a[k]
   if(!source.blocked[k]){
    if(u&&u<width-1&&!source.blocked[k-1]&&!source.blocked[k+1])value+=ox*slopes(a[k-1],a[k],a[k+1])
    if(v&&v<width-1&&!source.blocked[k-width]&&!source.blocked[k+width])value+=oz*slopes(a[k-width],a[k],a[k+width])
   }
   fine[name][i]=value
  }
 }
 if(source.roots)fine.roots=Float32Array.from(owner,i=>source.roots[i])
 fine.cellArea=areas
 const sums=new Float64Array(width*width)
 function commit(){
  for(const name of Shore.fields){
   sums.fill(0)
   const field=fine[name]
   for(let i=fine.margin*n;i<cells-fine.margin*n;i++)sums[owner[i]]+=field[i]
   const dest=source[name]
   for(let j=source.margin;j<width-source.margin;j++)for(let k=0;k<width;k++){
    dest[j*width+k]=sums[j*width+k]/((starts[j+1]-starts[j])*(starts[k+1]-starts[k]))
   }
  }
  source.phase=fine.phase;source.waveTime=fine.waveTime;source.pulse=fine.pulse;source.spill=null
 }
 return {fine,commit}
}
