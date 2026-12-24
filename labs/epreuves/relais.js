// Unités en mètres, Y vertical. Instances regroupées par géométrie.
const T=THREE
export function relais(scene){
 let seed=719
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const red=0xe44928,white=0xffefca,oak=0xd48949,pine=0xf5bd74,iron=0x203741,steel=0x476367,
 aqua=0x269d96,blue=0x17606b,gold=0xffad27,glass=0xffed91
 const groups=[new T.BoxGeometry(),new T.CylinderGeometry(.5,.5,1,16),new T.DodecahedronGeometry(.5),new T.SphereGeometry(.5,12,8)].map(geo=>({geo,list:[]}))
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0)
 function part(i,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  obj.position.set(x,y,z); obj.scale.set(w,h,d)
  if(rx.isQuaternion)obj.quaternion.copy(rx)
  else obj.rotation.set(rx,ry,rz)
  obj.updateMatrix()
  groups[i].list.push([obj.matrix.clone(),new T.Color(c),c])
 }
 const box=(...a)=>part(0,...a),rock=(...a)=>part(2,...a)
 function rod(c,r,x,y,z,X,Y,Z){
  const v=new T.Vector3(X-x,Y-y,Z-z),len=v.length()
  part(1,c,(x+X)/2,(y+Y)/2,(z+Z)/2,2*r,len,2*r,new T.Quaternion().setFromUnitVectors(up,v.normalize()))
 }
 const pole=(c,x,z,y,Y,r)=>rod(c,r,x,y,z,x,Y,z)
 const ball=(c,x,y,z,d)=>part(3,c,x,y,z,d,d,d)
 function pot(x,y,z,s){
  pole(red,x,z,y,y+s*.42,s*.23);pole(oak,x,z,y+s*.34,y+s*.44,s*.28)
  for(let i=0;i<12;i++){
   const a=i*2.4,r=s*rand()*.31
   rock([0x4c8839,0x93bd32,0xcbd948][i%3],x+r*Math.cos(a),y+s*(.54+.15*rand()),z+r*Math.sin(a),s*.21,s*.6,s*.16,.6,a,.6)
  }
  for(let i=-1;i<=1;i++)ball(i?gold:white,x+i*s*.18,y+s*(.95+rand()*.16),z,s*.16)
 }
 // Ponton, flotteurs et contreventement
 for(let x of [-1.76,1.76])for(let z of [-1.3,1.3]){
  pole(iron,x,z,-.2,1.45,.14)
  for(let y of [.23,1.14,1.33])pole(y===.23?red:steel,x,z,y,y+.09,.166)
  rod(steel,.065,x,.52,z,x*.55,1.4,z)
  rod(steel,.06,x,.4,z,x,1.4,z*.48)
 }
 for(let z of [-1.3,1.3])box(blue,0,1.36,z,4.6,.24,.21)
 for(let i=-10;i<=10;i++)box(i%3?pine:oak,i*.22,1.54,0,.213,.14,3.55)
 for(let i=0;i<15;i++)box(pine,.42+i*.18,.28,2.1,.17,.13,1.11)
 for(let x of [.48,2.89])for(let z of [1.65,2.55]){
  pole(iron,x,z,-.14,.55,.09);pole(white,x,z,.49,.58,.103)
 }
 for(let x of [1,1.55])pole(iron,x,1.89,.34,1.98,.039)
 for(let i=0;i<6;i++)rod(i===5?gold:steel,.036,1,.48+i*.27,1.89,1.55,.48+i*.27,1.89)
 for(let i=0;i<4;i++){
  const x=-1.85+i*.57
  part(1,iron,x,1.08,1.5,.51,.21,.51,Math.PI/2)
  rod(steel,.15,x,1.08,1.61,x,1.08,1.63)
  rod(iron,.035,x,1.29,1.59,x,1.58,1.72)
 }
 // Bardage, huisseries et verrière
 box(blue,-.25,2.74,-.18,3.2,2.25,2.32)
 for(let i=0;i<21;i++){
  const x=-1.77+i*.152
  for(let z of [-1.36,1])box(i%4?aqua:0x50b9a2,x,2.73,z,.143,2.23,.08)
 }
 for(let x of [-1.87,1.37])for(let i=0;i<15;i++)box(i%3?blue:aqua,x,2.73,-1.27+i*.155,.09,2.23,.15)
 for(let x of [-1.85,1.35])for(let z of [-1.35,1])box(white,x,2.73,z,.14,2.26,.14)
 for(let y of [1.74,3.77])box(white,-.25,y,1.06,3.28,.115,.1)
 box(iron,-1.13,2.6,1.06,.99,2,.14)
 box(red,-1.13,2.58,1.15,.85,1.94,.09)
 box(glass,-1.13,2.94,1.21,.62,.87,.04)
 for(let y of [2.78,3.11])box(oak,-1.13,y,1.25,.65,.045,.045)
 ball(gold,-.83,2.45,1.26,.1)
 for(let z of [1.12,-1.48]){
  box(iron,.36,2.92,z,1.56,1.12,.15)
  for(let i=-1;i<=1;i++)for(let j of [-1,1])box(j===1?glass:0xffae44,.36+i*.49,2.92+j*.26,z,.443,.47,.21)
  box(pine,.36,2.32,z,1.78,.11,.52)
 }
 for(let x of [-.22,.19,.85])pot(x,2.38,1.29,.35)
 for(let x of [-1.95,1.45]){
  rod(iron,.49,x-.06,2.96,0,x+.06,2.96,0)
  rod(glass,.38,x-.075,2.96,0,x+.075,2.96,0)
  for(let j=0;j<8;j++)ball(gold,x+Math.sign(x)*.07,2.96+.435*Math.cos(j*.785),.435*Math.sin(j*.785),.052)
  box(iron,x,2.96,0,.18,.05,.79)
 }
 for(let i=0;i<6;i++)box(i%2?white:red,-.39+i*.3,3.58,1.35,.298,.065,.66,.31)
 for(let i=0;i<5;i++)box(steel,1.47,1.93+i*.07,-.41,.2,.04,.68,.08,0,-.22)
 // Toit terrasse, garde-corps et balise de transmission
 box(iron,-.25,3.91,-.18,3.8,.22,2.91)
 box(pine,-.25,4.04,-.18,3.69,.09,2.82)
 for(let i=0;i<22;i++)box(i%2?blue:aqua,-2.05+i*.17,3.89,1.29,.16,.17,.08)
 for(let [x,z,X,Z,y] of [[-2,-1.5,1.5,-1.5,4.09],[1.5,-1.5,1.5,.97,4.09],[2.2,-1.6,2.2,1.44,1.61],[-2.2,-1.6,-2.2,1.6,1.61],[-2.2,-1.6,2.2,-1.6,1.61]]){
  for(let i=0;i<=4;i++)pole(steel,x+(X-x)*i/4,z+(Z-z)*i/4,y,y+.57,.027)
  for(let h of [.26,.57])rod(h>.5?gold:steel,.027,x,y+h,z,X,y+h,Z)
 }
 for(let [d,y,h,c] of [[.46,4.09,.16,iron],[.38,4.25,.52,red],[.395,4.49,.12,white],[.293,4.77,.16,steel],[.36,4.93,.11,iron],[.302,5.04,.42,glass],[.366,5.46,.11,red],[.255,5.57,.09,white],[.05,5.66,.82,iron]]){
  pole(c,-1.39,.35,y,y+h,d)
 }
 for(let i=0;i<8;i++){
  let a=i*Math.PI/4
  pole(iron,-1.39+.31*Math.cos(a),.35+.31*Math.sin(a),5,5.48,.018)
 }
 ball(red,-1.39,6.51,.35,.095)
 for(let i=0;i<9;i++)box(i===3?white:red,-1.46-i*.119,6.15+.06*Math.sin(i*.72),.35+.072*Math.sin(i),.138,.39-i*.017,.043,0,.28*Math.cos(i),-.28*Math.cos(i*.72))
 for(let i=0;i<3;i++){
  const x=-1.57+i*.37
  pole(steel,x,-.89,4.08,4.78+i*.18,.118)
  pole(iron,x,-.89,4.7+i*.18,4.82+i*.18,.15)
 }
 // Pin maritime sculpté par le vent
 box(oak,.48,4.24,-.33,1.4,.32,1.18)
 box(iron,.48,4.41,-.33,1.28,.04,1.04)
 rod(0x75432e,.144,.43,4.39,-.33,.68,5.21,-.37)
 for(let [x,y,z,s] of [[1.41,5.57,-.15,1.39],[.25,5.89,-.29,1.37],[.99,6.18,-.56,1.41],[.38,5.41,-.86,1.24]]){
  rod(0x744330,.086,.65,5.1,-.37,x,y,z)
  for(let i=0;i<45;i++){
   const a=rand()*6.28,r=rand()*.47*s,h=.28+rand()*.35
   rock([0x218054,0x479637,0x83b939,0xbedb44][i%4],x+r*Math.cos(a),y+.24-r*.38+rand()*.23,z+r*Math.sin(a),h,h*.84,h,rand(),a,0)
  }
 }
 for(let [x,y,z,s] of [[-1.95,1.61,1.24,.79],[1.83,1.61,1.24,.92],[1.81,1.61,.62,.63],[.14,4.09,.8,.68],[.83,4.09,.78,.49],[1.25,4.09,.81,.38],[2.54,.35,1.99,.65]])pot(x,y,z,s)
 // Tuyaux, bouée, lanternes et ressac rocheux
 for(let z of [-.96,-.73]){
  pole(z<-.8?red:gold,1.65,z,1.6,3.45,.084)
  rod(steel,.1,1.37,3.46,z,1.65,3.46,z)
  for(let y of [1.84,3.29,3.48])pole(iron,1.65,z,y-.05,y+.05,.105)
 }
 for(let i=0;i<24;i++){
  let a=i*Math.PI/12
  box(i%6<2?white:red,2.26,2+.35*Math.cos(a),.12+.35*Math.sin(a),.14,.148,.106,a)
 }
 const wire=t=>[-1.42+3.75*t,4.67-1.43*t-.58*Math.sin(Math.PI*t),.55+1.04*t]
 pole(iron,2.33,1.59,1.56,3.32,.031)
 for(let i=0;i<18;i++){
  rod(iron,.012,...wire(i/18),...wire((i+1)/18))
  if(i%2){let [x,y,z]=wire(i/18);ball(glass,x,y-.067,z,.115)}
 }
 for(let i=0;i<38;i++){
  const s=.26+rand()*.77
  rock(i%3?steel:blue,-2.15+rand()*1.23,-.09,rand()*3.96-1.86,s,s*rand()*1.55,s,rand(),rand(),rand())
 }
 const material=new T.MeshStandardMaterial({roughness:.8})
 for(let {geo,list} of groups){
  const mesh=new T.InstancedMesh(geo,material,list.length)
  list.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
  mesh.castShadow=mesh.receiveShadow=true
  scene.add(mesh)
  geo.userData.mesh=mesh
 }
 return (style,night)=>{
  for(let {geo,list} of groups){
   const {mesh}=geo.userData
   list.forEach(([,c,id],i)=>{
    const ink=id===red||id===gold?0xf53716:[blue,iron,steel].includes(id)?0x454344:0xf9f4e3
    mesh.setColorAt(i,style===1?new T.Color(ink):night&&id===glass?new T.Color(19,5,.65):c)
   })
   mesh.instanceColor.needsUpdate=true
  }
 }
}
