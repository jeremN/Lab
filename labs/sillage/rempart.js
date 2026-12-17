// Blender is an authoring dependency only. Keep the low-detail procedural
// cruiser usable while the optional geometry downloads, or if it fails.
let pending,source
export function prepareCruiser(kind,quality,refresh){
 if(kind!=='cruiser'||quality==='eco'||source)return
 pending??=fetch(new URL('./rempart.bin',import.meta.url)).then(async response=>{
  if(!response.ok)throw Error('Rempart '+response.status)
  source=decodeCruiser(await response.arrayBuffer())
  return true
 }).catch(error=>{console.warn(error);pending=null;return false})
 pending.then(ready=>{if(ready)refresh?.()})
}
export function decodeCruiser(buffer){
 const view=new DataView(buffer),parts=[]
 let offset=0
 const short=()=>{const v=view.getUint16(offset,true);offset+=2;return v}
 const coord=()=>{const v=view.getInt16(offset,true);offset+=2;return v/16000}
 while(offset<view.byteLength){
  const id=view.getInt8(offset++),n=short(),count=short()
  const points=Array.from({length:n},()=>[coord(),coord(),coord()])
  const faces=[]
  for(let i=0;i<count;i++){
   const tri=[points[short()],points[short()],points[short()]],material=view.getUint8(offset++)
   if(material>9||tri.includes(undefined))throw Error('Face Rempart invalide')
   faces.push({tri,material})
  }
  parts.push({id,faces})
 }
 if(parts.filter(p=>p.id).length!==12)throw Error('Blindage Rempart incomplet')
 return parts
}
export function cruiserModel(yard,{face,vertices,loft,panel,plate,shell,paint,livery,cinema},parts=source){
 if(!parts)return
 const alloy=[119,124,132],dark=[29,36,45],gold=[181,127,81],rim=[160,167,174]
 const amber=[255,184,101,1],ice=[155,218,255,1]
 const palette=[dark,alloy,[185,183,177],shell,paint,gold,[16,20,27],rim,amber,ice]
 const armor=[]
 for(const {id,faces} of parts){
  const start=vertices.length/10
  for(const {tri,material} of faces)face(tri,palette[material])
  if(id)armor.push({side:Math.sign(id),x:[-1.21,-.87,-.445,-.032,.367,.79][Math.abs(id)-1],start,end:vertices.length/10})
 }
 // Rings follow the actual cylinder axis so the clevis, ram and sleeve
 // always meet, including the inclined runs behind the saddle.
 function ram(a,b,r,profile,n=8){
  const [x,y,z]=b.map((v,i)=>v-a[i]),len=Math.hypot(x,y,z),u=Math.hypot(x,y)
  const p=u?[-y/u,x/u,0]:[1,0,0]
  const q=[-z*p[1]/len,z*p[0]/len,(x*p[1]-y*p[0])/len]
  let prev
  for(const [t,k,col] of profile){
   const ring=Array.from({length:n},(_,i)=>{
    const angle=i*2*Math.PI/n
    return a.map((v,j)=>v+(b[j]-v)*t+r*k*(Math.cos(angle)*p[j]+Math.sin(angle)*q[j]))
   })
   if(prev)for(let i=0;i<n;i++){
    const j=(i+1)%n
    face([prev[i],prev[j],ring[j],ring[i]],col)
   }
   else face([...ring].reverse(),dark)
   prev=ring
  }
  face(prev,profile.at(-1)[2])
 }
 const piston=[[0,1.18,dark],[.12,1.18,alloy],[.14,1,gold],[.54,1,dark],[.56,1.1,rim],
  [.61,1.1,alloy],[.61,.53,dark],[.91,.53,rim],[.93,1,gold],[1,1,dark]]
 const sensor=[[0,1.2,dark],[.22,1.2,alloy],[.27,.55,rim],[.74,.55,dark],[.78,.26,alloy],[1,.26,rim]]
 // Recessed stern coupling and six keyed locking lugs on the pressure vessel.
 ram([-1.462,0,0],[-1.569,0,0],.131,[
  [0,1.1,alloy],[.6,1.08,dark],[.7,1,gold],[1,1,rim],
  [1,.84,alloy],[.62,.82,dark],[.62,.63,alloy],[.8,.56,dark]],24)
 for(let i=0;i<6;i++){
  const a=i*Math.PI/3
  panel(-1.567,.121*Math.sin(a),.121*Math.cos(a),.03,.013,.013,i%3?alloy:amber)
 }
 // The two animated radiator cassettes sit on top of the engine saddles.
 for(const s of [-1,1]){
  const y=s*.69
  // Nested nozzle jacket, thrust ring, injector and narrow cooling throat.
  ram([-1.326,y,0],[-1.714,y,0],.168,[
   [0,.9,dark],[.31,1.08,alloy],[.36,1.14,rim],[.43,1.14,dark],
   [.45,.865,gold],[.56,.81,dark],[.84,.98,alloy],[.89,1.01,gold],
   [.98,1,dark],[1,.97,rim],[1,.88,alloy],[.92,.84,dark],
   [.57,.62,alloy],[.51,.57,ice],[.48,.46,dark],[.44,.36,ice]],cinema?48:24)
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6,v=Math.cos(a),w=Math.sin(a)
   ram([-1.451,y+.176*v,.176*w],[-1.679,y+.165*v,.165*w],.009,
       [[0,1.22,alloy],[.5,.76,i%3?alloy:gold],[1,1,rim]],6)
  }
  for(const k of [-1,1]){
   ram([-.886,s*.618,.113*k],[-.131,s*.39,.068*k],.036,piston)
   ram([-.52,s*.583,.043*k],[.06,s*.42,.059*k],.021,piston)
   ram([.612,s*.374,.04*k],[1.365,s*.302,.028*k],.028,sensor)
   ram([-.968,s*.059*k,.334],[-1.16,s*.071*k,.466],.013,sensor)
  }
  ram([1.37,s*.144,.06],[1.82,s*.118,.028],.017,sensor)
  ram([-.187,s*.072,.233],[-.34,s*.087,s>0?.452:.388],.021,sensor)
  loft(y,.274,[[-1.42,.09,.028],[-1.23,.158,.044],[-.81,.138,.049],[-.68,.105,.018]],alloy)
  const tube=(a,b,v,z,r,color)=>loft(s*v,z,[[a,r,r],[b,r,r]],color,1)
  for(const k of [-1,1]){
   tube(-1.27,.62,.341,k*.047,.021,k>0?gold:alloy)
   tube(-1.42,-.45,.481,k*.065,.025,dark)
   tube(1.48,1.77,.103+k*.019,-.026,.009,rim)
  }
  for(let j=0;j<6;j++){
   const x=-1.24+j*.304
   panel(x,.344*s,.024,.048,.045,.086,alloy)
   panel(x,.383*s,.017,.026,.008,.038,j%2?dark:paint)
  }
  for(let j=0;j<4;j++)panel(-.987+j*.049,y+s*.184,.072,.022,.008,.014,amber)
  for(let i=0;i<5;i++){
   const x=.91+i*.113
   panel(x,s*.168,.139-i*.014,.067,.028,.011,i%2?alloy:dark)
  }
  if(livery!=='plain')for(let j=0;j<(livery==='race'?3:1);j++){
   const x=.212+j*.062,w=livery==='mantle'?.193:.04
   plate(s,[[x,.079],[x+w,.079],[x+w+.071,.201],[x+.071,.201]],.228,.015,j===1?rim:paint)
  }
  if(!cinema)continue
  for(let i=0;i<8;i++){
   const x=-1.145+i*.037
   panel(x,s*.925,.075,.022,.005,.021,i%4?dark:amber)
   panel(-.18+i*.033,s*.126,.276,.018,.036,.004,alloy)
  }
  for(let i=0;i<5;i++){
   const x=.282+i*.047
   panel(x,s*(.512-i*.006),.039,.014,.006,.026,dark)
  }
  for(let i=0;i<13;i++){
   const x=-.6+i*.071
   tube(x,x+.016,.339,.048,.028,rim)
   panel(x,s*.112,-.234,.038,.057,.007,alloy)
  }
  for(let i=0;i<7;i++){
   const x=-1.155+i*.026
   panel(x,s*.869,.078,.014,.009,.093,alloy)
   panel(x,s*.093,.352,.014,.023,.009,dark)
  }
  for(const k of [-1,1])tube(-1.06,.36,.15+.019*k,-.212,.013,k<0?gold:alloy)
  panel(1.734,s*.1,-.013,.009,.021,.005,ice)
 }
 const code=['aster','helios','kessler','orbis','meridian'].indexOf(yard)+1
 for(let i=0;i<code;i++)panel(-.863+.026*i,0,.359,.016,.034,.008,paint)
 return armor
}
