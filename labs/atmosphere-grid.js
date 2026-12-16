'use strict'
// Low frequency front shared by weather effects. Inputs are in simulation units.
window.LabWeather={
 front(t,seed=0){
  return [Math.sin(t*.083+seed)*.54+.14*Math.cos(t*.17),.51*Math.cos(t*.057+seed)]
 },
 grid(heights,side,n=48){
  const count=n*n,terrain=new Float32Array(count),bytes=new Uint8Array(count*4)
  let water=new Float32Array(count),next=new Float32Array(count)
  water.fill(.6)
  for(let i=0;i<count;i++){
   const x=Math.floor((i%n+.5)*side/n),z=Math.floor((Math.floor(i/n)+.5)*side/n)
   terrain[i]=Math.max(0,heights[x+z*side]/4)
  }
  const clip=x=>Math.min(1,Math.max(0,x))
  function update(time,seed,dx,dz,supply,heat,fjord){
   const [cx,cz]=LabWeather.front(time,seed)
   let cloud=0,pressure=0
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=j*n+i,x=i/n*2-1-cx,z=j/n*2-1-cz
    const low=Math.exp(-3.2*(x*x+z*z))
    const vx=dx*.49-(x+z)*low*.45,vz=dz*.49+(x-z)*low*.45
    const a=k+(vx>0?i?-1:0:i<n-1?1:0),b=k+(vz>0?j?-n:0:j<n-1?n:0)
    const fx=Math.abs(vx)*.5,fz=Math.abs(vz)*.5
    const adv=water[k]*(1-fx-fz)+water[a]*fx+water[b]*fz
    const rise=fjord?Math.max(0,terrain[k]*(fx+fz)-terrain[a]*fx-terrain[b]*fz):0
    const lift=clip(heat*(.23+low*.84)+rise*2.7)
    const condensation=clip((adv-.49)*1.72+lift*.82+low*.34)
    next[k]=clip(adv*.92+supply*.093+.024*low-.044*condensation)
    bytes[4*k]=255*next[k];bytes[4*k+1]=255*lift
    bytes[4*k+2]=255*condensation;bytes[4*k+3]=255*(1-low)
    cloud+=condensation;pressure+=1022-32*low
   }
   ;[water,next]=[next,water]
   return [Math.round(pressure/count),Math.round(100*cloud/count)]
  }
  return {bytes,update,n,init:humidity=>water.fill(humidity)}
 }
}
