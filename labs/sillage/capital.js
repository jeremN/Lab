import {nefs} from './nefs.js'
// Shared optional Blender geometry. Load only the requested hull.
import {fittings} from './flottille.js'
const models=new Map(),pending=new Map()
import {decodeFlight} from './prototypes25.js'
export const flightData=kind=>models.get(kind)
const files={vesper:'vesper.flight',palan:'palan.flight',bastide:'bastide.bin',mante:'mante.bin',cathedrale:'cathedrale.bin',dard:'dard.bin',orque:'orque.bin',kite:'milan.bin',drone:'drone.bin',hangarship:'alveole.bin',halo:'halo.bin',hive:'chrysalide.bin',cruiser:'rempart.bin',dread:'zenith.bin'}
for(const [kind,f] of Object.entries(fittings))files[kind]=f.name+'.bin'
export const capitalReady=kind=>models.has(kind)
export function prepareCapital(kind,quality,refresh){
 if(!Object.hasOwn(files,kind)||quality==='eco'||models.has(kind))return
 if(!pending.has(kind)){
  const drone=kind==='carrier'?prepareCapital('drone',quality):null
  const request=fetch(new URL(files[kind],import.meta.url)).then(async response=>{
   if(!response.ok)throw Error(files[kind]+' '+response.status)
   const parts=files[kind].endsWith('.flight')?decodeFlight(await response.arrayBuffer()):decodeCapital(await response.arrayBuffer(),kind==='drone'?0:12)
   if(drone)await drone
   models.set(kind,parts)
   return true
  }).catch(error=>{console.warn(error);return false}).finally(()=>pending.delete(kind))
  pending.set(kind,request)
 }
 return pending.get(kind).then(ready=>{if(ready)refresh?.()})
}
export function decodeCapital(buffer,movingParts=12){
 const view=new DataView(buffer),parts=[]
 if(view.getUint32(0)!==0x53313232)throw Error('Version de coque inconnue')
 let offset=4
 const short=()=>{const v=view.getUint16(offset,true);offset+=2;return v}
 const coord=()=>{const v=view.getInt16(offset,true);offset+=2;return v/16000}
 while(offset<view.byteLength){
  const id=view.getInt8(offset++),n=short(),count=short()
  const points=Array.from({length:n},()=>{
   const p=[coord(),coord(),coord()]
   p.normal=[view.getInt8(offset++),view.getInt8(offset++),view.getInt8(offset++)]
   p.uv=[short()/65535,short()/65535]
   return p
  })
  const faces=[]
  for(let i=0;i<count;i++){
   const tri=[points[short()],points[short()],points[short()]],material=view.getUint8(offset++)
   if(material>10||tri.includes(undefined))throw Error('Face de coque invalide')
   faces.push({tri,material})
  }
  parts.push({id,faces})
 }
 if(parts.filter(p=>p.id).length!==movingParts)throw Error('Blindage incomplet')
 return parts
}
// These moving parts already have their own surface details in Blender.
const finishedParts=new Set(['dard','hive','kite','hauler','salvager','miner','fork','lab','survey','courier','carrier','cistern','tender','supply','destroyer','flagship','corvette','frigate','vigie-a','vigie-c','tanker'])
export function capitalModel(kind,yard,{face,vertex,uv,vertices,indices,loft,panel,plate,shell,paint,livery,cinema},parts=models.get(kind)){
 if(!parts)return
 const alloy=[119,124,132],dark=[29,36,45],gold=[181,127,81],rim=[160,167,174]
 const amber=[255,184,101,1],ice=[155,218,255,1]
 const palette=kind==='hive'?
  [[48,43,57],[128,120,136],[219,217,205],[173,174,181],[83,78,96],[174,93,48],[23,19,32],[186,191,200],[255,144,45,1],[255,221,133,1]]:
  [dark,alloy,[185,183,177],shell,paint,gold,[16,20,27],rim,amber,ice,[18,62,86]]
 if(kind==='survey')palette[5]=[244,178,65]
 if(livery==='plain'){
  if(kind==='dard'&&yard==='helios')Object.assign(palette,{2:[236,226,209],3:[36,49,71],4:[185,43,32],5:[174,96,55],6:[13,21,30]})
  if(kind==='frigate'&&yard==='aster')Object.assign(palette,{2:[223,209,189],3:[100,103,108],4:[49,81,90],5:[201,148,73,.23]})
  if(kind==='vigie-a'&&yard==='aster')Object.assign(palette,{2:[219,212,198],3:[56,71,75],4:[64,86,87]})
  if(kind==='vigie-c'&&yard==='aster')Object.assign(palette,{2:[211,199,181],3:[83,88,98],4:[227,157,37],9:[35,137,102,.14]})
  if(kind==='tanker'&&yard==='kessler')Object.assign(palette,{2:[187,183,176],3:[69,72,73],4:[245,187,24],5:[184,121,71]})
  if(kind==='flagship'&&yard==='orbis')Object.assign(palette,{2:[219,208,188],3:[69,73,86],4:[130,40,54]})
  if(kind==='corvette'&&yard==='aster')Object.assign(palette,{2:[227,222,210],3:[53,61,73],4:[227,73,33],5:[212,156,81]})
  if(kind==='supply'&&yard==='helios')Object.assign(palette,{2:[222,210,189],3:[96,121,151],4:[173,72,48],5:[237,170,51]})
  if(kind==='destroyer'&&yard==='aster')Object.assign(palette,{3:[52,72,108],4:[236,172,40],5:[196,116,66]})
  if(kind==='tender'&&yard==='kessler')palette[4]=[23,112,123]
  if(kind==='cistern'&&yard==='helios')palette[4]=[174,48,31]
  if(kind==='courier'&&yard==='helios')palette[4]=[194,47,25]
  if(kind==='carrier'&&yard==='aster')palette[4]=[233,135,31]
  if(kind==='lab'&&yard==='meridian')palette[4]=[36,113,127]
  if(kind==='survey'&&yard==='meridian')palette[4]=[42,62,109]
  if(kind==='miner'&&yard==='kessler')palette[4]=[175,68,43]
  if(kind==='fork'&&yard==='kessler')palette[4]=[22,142,146]
  if(kind==='hauler'&&yard==='kessler')palette[4]=[224,94,26]
  if(kind==='salvager'&&yard==='orbis')palette[4]=[239,179,33]
 }
 if(kind==='bastide'&&livery==='plain'&&yard==='kessler'){
  palette[3]=[38,69,75]
  palette[4]=[27,83,91]
 }
 const centers=kind==='dard'?[-.516,.011,.399,.719,1.043,1.519]:kind==='dread'?[-1.045,-.619,-.417,.103,.63,1.16]:[-1.21,-.87,-.445,-.032,.367,.79]
 // Riveted access covers sit in the tangent plane of the largest armor facet.
 // Keep vertices in the plate range so hinges and ejection carry the fittings.
 function hatch(faces){
  let best,score=0
  for(const {tri,material} of faces){
   if(![1,2,3,7].includes(material))continue
   const [a,b,c]=tri
   const u=b.map((v,i)=>v-a[i]),v=c.map((w,i)=>w-a[i])
   const n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]
   const area=Math.hypot(...n)
   if(area>score){score=area;best={a,b,c,n:n.map(x=>x/area)}}
  }
  if(score<.003)return
  const {a,b,c,n}=best
  const point=(u,v,h)=>a.map((x,i)=>x+(b[i]-x)*u+(c[i]-x)*v+n[i]*h)
  function strip(u,v,w,h,z,color){
   const start=vertices.length/10
   for(const [x,y] of [[u,v],[u+w,v],[u+w,v+h],[u,v+h]]){
    vertex(...point(x,y,z),...n,color)
    for(let i=0;i<2;i++)uv.push(a.uv[i]*(1-x-y)+b.uv[i]*x+c.uv[i]*y)
   }
   indices.push(start,start+1,start+2,start,start+2,start+3)
  }
  strip(.14,.14,.4,.26,.001,dark)
  strip(.16,.16,.36,.22,.002,rim)
  for(let i=0;i<5;i++)strip(.22+i*.051,.2,.025,.14,.003,dark)
  for(const x of [.175,.48])for(const y of [.18,.33])strip(x,y,.021,.025,.003,gold)
 }
 const armor=[]
 const ordered=kind==='hangarship'||fittings[kind]?[...parts].sort((a,b)=>Math.abs(a.id)-Math.abs(b.id)):parts
 for(const {id,faces} of ordered){
  const start=vertices.length/10
  const used=new Map()
  for(const {tri,material} of faces)for(const p of tri){
   // Share only identical corners. UV seams, sharp edges and paint boundaries split vertices.
   if(!used.has(p))used.set(p,new Map())
   const colors=used.get(p)
   if(!colors.has(material)){
    colors.set(material,vertex(...p,...p.normal,palette[material]))
    uv.push(...p.uv)
   }
   indices.push(colors.get(material))
  }
  if(id&&!finishedParts.has(kind))hatch(faces)
  if(id)armor.push({id,side:Math.sign(id),x:centers[Math.abs(id)-1],start,end:vertices.length/10})
 }
 if(nefs[kind]||kind==='dard'||kind==='orque'||kind==='kite'||kind==='drone'||kind==='hive'||kind==='halo'||kind==='hangarship'||fittings[kind])return armor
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
 if(kind==='dread'){
  // The aft collector seats three bells, the central bell is larger.
  for(const s of [-1,0,1]){
   const y=s*.66
   ram([-1.316,y,0],[-1.714,y,0],s?.203:.237,[
    [0,1,dark],[.25,1.08,alloy],[.33,1.08,gold],[.38,.83,rim],
    [.58,.81,dark],[.89,1,alloy],[.94,1,gold],[1,.97,dark],
    [1,.88,rim],[.86,.8,alloy],[.46,.57,dark],[.42,.51,ice]],cinema?48:20)
   if(cinema)for(let i=0;i<16;i++){
    const a=i*Math.PI/8,r=s?.204:.239
    ram([-1.444,y+r*Math.cos(a),r*Math.sin(a)],[-1.68,y+r*Math.cos(a),r*Math.sin(a)],
      .009,[[0,1,alloy],[.5,.71,i%4?dark:gold],[1,1,rim]],5)
   }
  }
  for(const s of [-1,1]){
   for(const [x,y] of [[-.417,.705],[.103,.529]]){
    const v=y*s,lift=x<0?.108:0
    for(const k of [-1,1]){
     ram([1.193,s*.342+k*.044,.008],[1.637,s*.342+k*.044,.008],.04,[
      [0,1,alloy],[.5,.94,dark],[.65,.88,gold],[.68,.64,alloy],[.95,.64,dark],[1,.5,rim]],12)
    }
    for(let i=0;i<6;i++)panel(x-.1+i*.022,s*(y+.182),.105+lift,.011,.006,.029,i%3?alloy:amber)
   }
   for(let j=0;j<9;j++){
    const x=-.136+.035*j
    panel(x,s*.241,.296,.019,.053,.008,j%4?alloy:gold)
   }
   for(const k of [-1,1]){
    ram([-.17,s*.241+.043*k,.304],[.172,s*.241+.043*k,.304],.009,piston)
    ram([-1.26,s*.089+.023*k,.303],[-.834,s*.089+.023*k,.312],.022,piston)
   }
   for(let j=0;j<10;j++){
    const x=-.729+j*.039
    panel(x,s*(.314-.106*Math.abs(x+.542)*4),.422,.024,.016,.009,j%3?amber:dark)
   }
   ram([-.684,s*.151,.484],[-.81,s*.166,.701],.034,sensor)
   ram([-.424,s*.161,.47],[-.451,s*.157,.594],.02,sensor)
   for(const k of [-1,1]){
    ram([-.86,s*.643,-.133+k*.044],[.59,s*.43,-.071+k*.044],.034,piston)
    ram([.4,s*.21,.178+k*.03],[1.313,s*.17,.118+k*.016],.018,piston)
   }
   if(cinema)for(let j=0;j<12;j++){
    const x=.531+.054*j
    panel(x,s*(.597-.018*j),.042,.029,.012,.044,j%4?dark:rim)
   }
   if(livery!=='plain')for(let j=0;j<(livery==='race'?3:1);j++){
    const x=.57+j*.053
    plate(s,[[x,.223],[x+.036,.223],[x+.132,.438],[x+.096,.438]],.2,.018,paint)
   }
  }
  loft(0,.248,[[-.386,.117,.069],[-.151,.135,.086],[.26,.076,.056],[.544,.042,.024]],alloy)
  for(let i=0;i<8;i++)panel(-.091+i*.041,0,.331-.003*i,.024,.044,.008,i%4?dark:gold)
  return armor
 }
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
