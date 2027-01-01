// Patrons de 25 anneaux à 32 sommets définis dans portraits.py.
function couture(p,v,idx=null){
 const sleeves=p.rune?[15544,19476]:[24908,29800]
 const legs=p.rune?[]:[27296,32188]
 for(const start of [...sleeves,...legs]){
  const arm=sleeves.includes(start)
  for(let row=1;row<24;row++){
   const h=row/24
   const c=new THREE.Vector3()
   for(let j=0;j<32;j++)c.add(new THREE.Vector3().fromArray(v,3*(start+32*row+j)))
   c.multiplyScalar(1/32)
   for(let j=0;j<32;j++){
    const i=3*(start+32*row+j),a=j*Math.PI/16
    const base=new THREE.Vector3().fromArray(v,i).sub(c)
    const crease=Math.sin(a*3+row*1.41+.84*Math.sin(a*2+h))
    const gathers=arm?Math.exp(-((h-.33)**2)/.085):Math.exp(-((h-.42)**2)/.12)
    base.multiplyScalar(1+gathers*(.075*crease+.021*Math.sin(a*7-row*.59)))
    base.add(c).toArray(v,i)
   }
  }
 }
 if(!p.rune&&idx){
  // Connect the last sleeve ring to the yoke on both sides.
  sleeves.forEach((start,side)=>{
   const arm=start+768,coat=[22126,22750][side]+448
   for(let j=0;j<32;j++){
    const l=(j+1)%32
    idx.push(arm+j,coat+j,coat+l,arm+j,coat+l,arm+l)
   }
  })
 }
 return v
}
