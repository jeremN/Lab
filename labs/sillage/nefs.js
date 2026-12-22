export const nefs={
 bastide:{size:1.43,hp:11,drive:.68,span:.61,radius:.213,deck:.34},
 mante:{size:1.08,hp:6,drive:1.26,span:.48,radius:.18,deck:.21},
 cathedrale:{size:1.59,hp:13,drive:.54,span:.73,radius:.231,deck:.48}
}
export const vectorAngle=p=>.22*Math.round(24*Math.max(-1,Math.min(1,(p.torque||0)/20)))/24
// Inspection separates the actual twelve armor sections, leaving the central
// rails, hull tunnels, ribs and maneuvering gear fixed in ship coordinates.
export function expose(data,value){
 const {rig,points}=data
 if(!rig?.passage||!data.armor.length)return
 const f=Math.round(value*80)/80
 if((rig.aperture||0)===f)return
 rig.aperture=f;rig.version++
 const rest=rig.rest??=points.slice(rig.offset)
 for(const plate of data.armor){
  const n=Math.abs(plate.id)-1
  for(let i=plate.start*10;i<plate.end*10;i+=10){
   const j=i-rig.offset
   points[i]=rest[j]+(n-2.5)*f*.054
   points[i+1]=rest[j+1]+plate.side*f*(.31+.048*n)
   points[i+2]=rest[j+2]+f*(n%2?.28:.12)
  }
 }
}
