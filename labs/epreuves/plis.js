// Rings from portraits.py. Deform relative to the posed cross section so
// pinches follow the forearm when the hand is raised.
const bell=(x,r)=>Math.exp(-((x/r)**2))
function drape(v,field,start,n,rows,phase,measure,profile){
 const center=new THREE.Vector3(),radial=new THREE.Vector3()
 for(let row=0;row<rows;row++){
  const h=measure(row/(rows-1))
  center.set(0,0,0)
  for(let j=0;j<n;j++)center.add(radial.fromArray(v,3*(start+row*n+j)))
  center.multiplyScalar(1/n)
  for(let j=0;j<n;j++){
   const k=start+row*n+j,a=2*Math.PI*j/n
   const [depth,valley,ridge]=profile(a,h,phase)
   radial.fromArray(v,3*k).sub(center).multiplyScalar(1+depth).add(center).toArray(v,3*k)
   if(field){
    field[2*k]=valley
    field[2*k+1]=ridge
   }
  }
 }
}
function gathered(arm){
 return (a,h,s)=>{
  const t=a+.53*s
  // Narrow trough on the inside of the elbow or knee. Broad ridges spill
  // towards the outer seam. Keep both ends pinned to the original pattern.
  const bias=.063*Math.sin(t+.5)+.031*Math.sin(2*a-2*h)
  const joint=bell(h-bias-(arm?.49:.44),.17)
  const cuff=bell(h-(arm?.19:.14),.12)
  const gate=Math.min(1,h*10,(1-h)*10)
  const pinch=Math.cos(38*(h-bias)+s*.53+1.4*Math.sin(a+h*7))
  const fan=Math.cos(a*7+s*.8+3*Math.sin(h*6)+.52*Math.cos(3*a))
  const seam=bell(Math.cos(a+.13),.125)
  const shelf=joint*pinch+cuff*fan
  return [gate*(.106*shelf+.037*Math.sin(t*4+10*h)-.029*seam),
   Math.max(0,-shelf)*.92+.37*seam,Math.max(0,shelf)]
 }
}
function couture(p,v,idx=null){
 const sleeves=p.rune?[15544,19476]:[24908,29800]
 const field=idx?(p.field=new Float32Array(v.length/3*2)):null
 const identity=t=>t
 sleeves.forEach((start,i)=>drape(v,field,start,32,25,i*2-1,identity,gathered(true)))
 if(p.rune){
  // The border and the lining have their own rings. Sample them at the
  // corresponding drafting heights to keep the embroidery on the pleats.
  for(let k=0;k<3;k++){
   drape(v,field,9308+k*756,108,7,0,t=>[0,.929,.863][k]+[1,.046,.031][k]*t,(a,h)=>{
    const wave=9*a+.71*h+.16*Math.sin(3*a+1)
    const fold=Math.cos(wave)+.21*Math.sin(wave*2)
    return [.042*h*fold,Math.max(0,-fold)*.88,Math.max(0,fold)*.69]
   })
   drape(v,field,12080+k*880,88,10,0,t=>[0,.88,.765][k]+[1,.081,.025][k]*t,(a,h)=>{
    const q=Math.cos(7*a+h+Math.sin(2*a))+.32*Math.cos(13*a-h)
    return [.031*h*q,Math.max(0,-q)*.68,Math.max(0,q)*.44]
   })
  }
 }else{
  for(const [i,start] of [27296,32188].entries())drape(v,field,start,32,25,i*2-1,identity,gathered(false))
  for(const [i,start] of [22126,22750].entries())drape(v,field,start,32,15,i*2-1,identity,(a,h,s)=>{
   const q=Math.sin(18*h+2*Math.cos(a+s*h))*bell(h-.42,.29)
   return [.065*q,Math.max(0,-q),Math.max(0,q)*.6]
  })
  if(idx)sleeves.forEach((start,side)=>{
   const arm=start+768,coat=[22126,22750][side]+448
   for(let j=0;j<32;j++){
    const l=(j+1)%32
    idx.push(arm+j,coat+j,coat+l,arm+j,coat+l,arm+l)
   }
  })
 }
 return v
}
