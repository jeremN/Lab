import {nefs} from './nefs.js'
// Port and starboard thermal cassettes. Local origin is the hinge line.
const mount={
 vesper:[-.68,.31,.16],palan:[-1.159,.103,.19],
 dard:[-.91,.46,.244],orque:[-.91,.65,.31],
 kite:[-1.026,.653,.274],
 dread:[-1.11,.66,.304],hangarship:[-1.11,.76,.35],hauler:[-1.11,.64,.34],
 destroyer:[-1.11,.43,.27],cruiser:[-.996,.674,.273],
 tender:[-1.11,.56,.31],lab:[-1.11,.36,.26],
 fork:[-1.12,.59,.274],cistern:[-1.16,.52,.33],carrier:[-1.11,.68,.319],
 frigate:[-.88,.47,.316],flagship:[-.84,.79,.326],corvette:[-.9,.48,.225],
 courier:[-1.04,.52,.148],salvager:[-.88,.58,.456],survey:[-1.06,.22,.286],
 tanker:[-1.19,.54,.316],miner:[-1.08,.56,.49],supply:[-1.08,.56,.49]
}
function ease(t){
 const x=Math.min(1,Math.max(0,t))
 return x*x*(3-2*x)
}
export function cassette(kind,{vertices,panel,plate,steel,shell,coal,paint,lamp,silver,detail,drive,authored=false},anchor=mount[kind]){
 const nef=nefs[kind]
 if(nef)anchor=[-.88,nef.span,nef.deck]
 else if(!anchor)return
 const [x,y,z]=anchor,parts=[]
 // Flèche, Épervier and Vigie share compact cooling banks. Only small
 // hinged exhaust louvers sit on the two nacelles, clear of the stacked blades.
 if(authored&&(['vesper','palan','dard','courier','corvette','frigate','vigie-a','vigie-c'].includes(kind))){
  const offset=vertices.length,seat=['vesper','palan','dard'].includes(kind)?z:kind==='vigie-a'?.138:.18
  for(const s of [-1,1]){
   panel(x,s*y,seat,.31,.081,.013,coal)
   for(let j=0;j<7;j++){
    const start=vertices.length
    panel(x-.126+j*.042,s*y,seat+.019,.037,.076,.006,j===0?paint:steel)
    parts.push({type:'louver',start,end:vertices.length,s,j})
   }
  }
  return {offset,parts,x,y,z,hinge:seat+.019,version:0,pose:0}
 }
 const at=()=>vertices.length
 for(const s of [-1,1]){
  const block=(u,v,w,l,b,h,c)=>panel(x+u,s*(y+v),z+w,l,b,h,c)
  block(0,0,-.045,.69,.15,.082,coal)
  for(const k of [-1,1])block(k*.32,0,.03,.03,.155,.029,steel)
 }
 const offset=at()
 for(const s of [-1,1]){
  function part(type,j,build){
   const start=at()
   build()
   parts.push({type,j,s,start,end:at()})
  }
  const block=(u,v,w,l,b,h,c)=>panel(x+u,s*(y+v),z+w,l,b,h,c)
  if(nef)part('nozzle',0,()=>drive(s*nef.span,nef.radius))
  if(kind==='fork'&&!authored){
   // Opposed sliding pads run inside the yellow guide at the tip of each fork.
   part('nozzle',0,()=>drive(s*.59,.235*.84))
   part('jaw',0,()=>{
    panel(1.43,s*.45,0,.13,.165,.086,steel)
    panel(1.43,s*.29,0,.24,.046,.14,coal)
    panel(1.43,s*.29,.14,.12,.034,.012,lamp)
   })
  }
  // Two covers lift before the carrier extends. Keep the centre seam visible.
  for(const k of [-1,1])part('cover',k,()=>{
   if(plate&&detail){
    const u=x+k*.151
    plate(s,[[u-.141,y-.126],[u+.117,y-.13],[u+.144,y-.079],
      [u+.111,y+.136],[u-.092,y+.151],[u-.141,y+.094]],z+.066,.057,shell)
    for(let i=0;i<4;i++)block(k*.151-.058+i*.036,0,.121,.016,.063,.003,coal)
   }else block(k*.151,0,.095,.284,.15,.028,shell)
   block(k*.15,.104,.124,.197,.012,.005,paint)
   if(detail)block(k*.23,.073,.124,.046,.009,.005,lamp)
  })
  for(let j=0;j<3;j++)part('fin',j,()=>{
   const h=.046+j*.009
   block(.03,0,h,.53,.112,.006,coal)
   block(.03,.095,h+.006,.52,.008,.003,silver)
   block(.03,-.095,h+.006,.52,.008,.003,paint)
   if(detail)for(let k=0;k<8;k++)block(-.17+.058*k,0,h+.007,.018,.082,.002,[133,78,46])
   block(.27,0,h+.007,.012,.093,.003,lamp)
  })
  part('rail',0,()=>block(-.23,0,.031,.062,.133,.012,steel))
  part('hub',0,()=>block(-.23,0,.043,.081,.069,.032,silver))
 }
 return {offset,parts,x,y,z,version:0,pose:0,passage:nef}
}

// Work from the rest pose each time, so reversing mid-stroke never accumulates drift.
export function articulate(data,amount,grip=amount,steer=0){
 const rig=data.rig
 if(!rig||rig.petals||rig.habitat)return
 const t=Math.round(Math.max(0,Math.min(1,amount))*120)/120
 const jaw=Math.round(Math.max(0,Math.min(1,grip))*50)/50
 const turn=Math.round(Math.max(-1,Math.min(1,steer))*24)/24
 if(t===rig.pose&&jaw===(rig.jaw||0)&&turn===(rig.turn||0))return
 rig.jaw=jaw;rig.turn=turn
 const a=data.points,{x,y,z,offset}=rig
 const rest=rig.rest??=a.slice(offset)
 rig.pose=t;rig.version++
 if(!t&&!jaw&&!turn){
  const first=rig.cassetteOffset??offset
  a.set(rest.subarray(first-offset,rig.mounts?rig.mounts[0].start-offset:rest.length),first)
  return
 }
 for(const {start,end,type,j,s} of rig.parts){
  if(type==='louver'){
   const co=Math.cos(t*1.12),si=Math.sin(t*1.12)
   for(let i=start;i<end;i+=10){
    const k=i-offset
    const u=rest[k]-(x-.145+j*.042),w=rest[k+2]-rig.hinge
    a[i]=rest[k]+(co-1)*u-si*w
    a[i+2]=rig.hinge+si*u+co*w
    a[i+3]=co*rest[k+3]-si*rest[k+5]
    a[i+5]=si*rest[k+3]+co*rest[k+5]
   }
   continue
  }
  if(type==='jaw'||type==='nozzle'){
   const span=rig.passage?.span??.59
   const co=Math.cos(turn*.22),si=Math.sin(turn*.22)
   for(let i=start;i<end;i+=10){
    const k=i-offset
    if(type==='jaw'){a[i+1]=rest[k+1]-s*.126*jaw;continue}
    const u=rest[k]+1.19,v=rest[k+1]-s*span
    a[i]=-1.19+co*u-si*v;a[i+1]=s*span+si*u+co*v
    a[i+3]=co*rest[k+3]-si*rest[k+4];a[i+4]=si*rest[k+3]+co*rest[k+4]
   }
   continue
  }
  const lid=type==='cover',rail=type==='rail'||type==='hub'
  const f=ease((t-.31)/.36)
  const angle=lid?s*1.78*ease(t/.36):rail?0:s*(.62+j*.44)*ease((t-.52-j*.055)/.37)
  const co=Math.cos(angle),si=Math.sin(angle)
  const ox=x+(lid?0:-.23),oy=s*(y-(lid?.15:0)),oz=z+(lid?.095:.046)
  const lift=lid?.044*ease(t/.13):.038*f
  const slide=lid?0:s*(type==='rail'?.23:.46)*f
  for(let i=start;i<end;i+=10){
   const k=i-offset
   const u=rest[k]-ox,v=rest[k+1]-oy,w=rest[k+2]-oz
   const nx=rest[k+3],ny=rest[k+4],nz=rest[k+5]
   if(lid){
    a[i+1]=oy+v*co-w*si
    a[i+2]=oz+lift+v*si+w*co
    a[i+4]=ny*co-nz*si;a[i+5]=ny*si+nz*co
   }else{
    a[i]=ox+u*co-v*si
    a[i+1]=oy+slide+u*si+v*co*(type==='rail'?1+f:1)
    a[i+2]=oz+w+lift
    a[i+3]=nx*co-ny*si;a[i+4]=nx*si+ny*co
   }
  }
 }
}

// The hangar and orbital viewer use separate Three.js geometries for the same mesh.
export function syncRig(data,geometry){
 const rig=data.rig
 if(!rig||geometry.userData.pose===rig.version)return
 const {position,normal}=geometry.attributes,p=data.points
 const first=rig.offset/10
 for(let i=first;i<position.count;i++){
  const k=10*i,len=Math.hypot(p[k+3],p[k+4],p[k+5])
  position.setXYZ(i,p[k],p[k+1],p[k+2])
  normal.setXYZ(i,p[k+3]/len,p[k+4]/len,p[k+5]/len)
 }
 for(const attr of [position,normal]){
  attr.addUpdateRange?.(first*3,(attr.count-first)*3)
  attr.needsUpdate=true
 }
 geometry.userData.pose=rig.version
}

// Shutters retract into the lower deck in pairs, from aft to bow.
export function slideBays({points,rig},amount){
 if(!rig?.bays)return false
 const value=Math.round(Math.max(0,Math.min(1,amount))*90)/90
 if(value===(rig.openBays||0))return false
 const rest=rig.rest??=points.slice(rig.offset)
 for(const {start,end,id} of rig.bays){
  const shift=.246*ease(value*1.6-.12*(Math.abs(id)-1))
  for(let i=start*10+2;i<end*10;i+=10)points[i]=rest[i-rig.offset]-shift
 }
 rig.openBays=value;rig.version++
 return true
}

// Retract paired leaves into the shoulder, in sequence from stern to bow.
export function openHold({points,rig},amount){
 if(!rig?.doors)return false
 const value=Math.round(Math.max(0,Math.min(1,amount))*100)/100
 if(value===(rig.hold||0))return false
 const rest=rig.rest??=points.slice(rig.offset)
 for(const {start,end,id} of rig.doors){
   const t=ease(value*1.6-.12*(Math.abs(id)-1))
   for(let i=start*10;i<end*10;i+=10){
     points[i+1]=rest[i+1-rig.offset]+Math.sign(id)*.241*t
     points[i+2]=rest[i+2-rig.offset]-.075*ease(t*4)
   }
 }
 rig.hold=value;rig.version++
 return true
}
