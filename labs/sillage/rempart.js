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
export function cruiserModel(yard,{face,vertices,drive,loft,panel,plate,shell,paint,livery,cinema},parts=source){
 if(!parts)return
 const alloy=[119,124,132],dark=[29,36,45],gold=[181,127,81],rim=[160,167,174]
 const amber=[255,184,101,1],ice=[155,218,255,1]
 const palette=[dark,alloy,[207,204,194],shell,paint,gold,[16,20,27],rim,amber,ice]
 const armor=[]
 for(const {id,faces} of parts){
  const start=vertices.length/10
  for(const {tri,material} of faces)face(tri,palette[material])
  if(id)armor.push({side:Math.sign(id),x:[-1.21,-.87,-.445,-.032,.367,.79][Math.abs(id)-1],start,end:vertices.length/10})
 }
 // The two animated radiator cassettes sit on top of the engine saddles.
 for(const s of [-1,1]){
  const y=s*.69
  drive(y,.173)
  loft(y,.274,[[-1.42,.09,.028],[-1.23,.158,.044],[-.81,.138,.049],[-.68,.105,.018]],alloy)
  const tube=(a,b,v,z,r,color)=>loft(s*v,z,[[a,r,r],[b,r,r]],color,1)
  for(const k of [-1,1]){
   tube(-1.27,.915,.341,k*.047,.021,k>0?gold:alloy)
   tube(-1.42,-.45,.481,k*.065,.025,dark)
   tube(1.48,1.77,.103+k*.019,-.026,.009,rim)
  }
  for(let j=0;j<7;j++){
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
