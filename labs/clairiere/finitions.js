'use strict'
// Reuse the building's local transform. All fittings keep the owner's pick id.
function dressedArch(x,y,z,r,depth,tone){
 const count=low?7:11
 for(let k=0;k<count;k++){
  const a=PI*(k+.5)/count,crown=k===(count-1)/2
  const shade=color.set(tone).multiplyScalar(crown?1.13:.94+.085*sin(k*7.7)).getHex()
  block(shade,x+r*cos(a),y+r*sin(a),z,r*PI/count+.006,crown?.205:.146,depth+(crown?.05:0),a-PI/2)
 }
}
function portal(o,x,z,side,stone,trim){
 if(o.h<1.78)return
 const front=z+.095*side
 dressedArch(x,1.15,front,.4,.19,trim)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)block(i%2?stone:trim,x+s*.407,.16+i*.285,front,.15,.273,.19)
  block(trim,x+s*.405,1.15,front,.21,.103,.25)
 }
 if(low||side<0||o.w<2.8)return
 const k=x>.15?-1:1,u=x+k*.56
 box(0x463835,u,1.59,front+.16,.04,.05,.38)
 box(0x463835,u,1.48,front+.32,.028,.24,.028)
 part('pine',0x455158,u,1.4,front+.32,.163,.15,.163)
 box('lit',u,1.23,front+.32,.155,.224,.16)
 box(0x514139,u,1.096,front+.32,.201,.046,.2)
}
function houseTrim(o,wood,stone,trim){
 const {w,h,d}=o
 if(o.age>.78)return
 for(const sign of [-1,1]){
  const side=sign*(w/2+.065)
  if(!o.wood&&!o.frame)for(const edge of [-1,1]){
   const z=edge*(d/2-.032)
   if(overlap(o,side,z,.6))continue
   const rows=Math.floor(h/.286)
   for(let j=0;j<rows;j++){
    if(low&&j>2)break
    const sx=j%2?.198:.31,sz=j%2?.34:.24
    block(j%3?stone:trim,sign*(w/2+.104-sx/2),.148+j*.286,edge*(d/2+.103-sz/2),sx,.278,sz)
   }
  }
  if(o.form&&o.form!=='Deux pans'||overlap(o,side,0,h))continue
  const rise=roofY(o,0,0)-h
  box(wood,side,h-.044,0,.142,.135,d+.14)
  for(const s of [-1,1]){
   const z=s*d*.21,y=roofY(o,0,z)
   box(wood,side,(h+y)/2,z,.111,y-h,.09)
   box(wood,side,h+rise*.235,z,.126,.086,hypot(d*.36,rise*.46),0,0,s*Math.atan2(rise*.46,d*.36))
  }
  if(rise>.98&&!o.blind){
   const y=h+rise*.36
   block(trim,side,y,0,.15,.65,.49)
   box('lit',side+sign*.09,y,0,.05,.49,.33)
   block(wood,side+sign*.045,y-.32,0,.29,.085,.64)
  }
 }
}
function belfry(o,r,n,stone,wood,trim){
 const {h}=o
 const faces=o.sides?n:16,reach=o.sides?r*cos(PI/n):r
 if(!low&&h>2.1){
  // Scattered stone courses with a little relief along the foot of the tower.
  for(let j=0;j<Math.ceil((h-1.6)/.26);j++){
   for(let i=0;i<faces;i++){
    const a=i*tau/faces
    if(j>2&&sin(i*36+j*7.65)<.6)continue
    const width=2*reach*Math.tan(PI/faces),m=Math.ceil(width/.47)
    for(let k=0;k<m;k++){
     const x=width*((k+.5)/m-.5),tint=color.set(stone).multiplyScalar(.82+.24*cos(j*32+i*51+k)).getHex()
     block(tint,reach*sin(a)+x*cos(a),j*.26+.13,reach*cos(a)-x*sin(a),width/m-.012,.248,.085,0,a)
    }
   }
  }
 }
 for(let i=0;i<n;i++){
  const a=tau*i/n,c=cos(a),s=sin(a)
  if(!o.blind){
   for(const side of [-1,1]){
    const x=side*.095
    box(trim,s*(reach+.048)+x*c,h-.52,c*(reach+.048)-x*s,.285,.113,.144,side*.54,a)
   }
  }
  block(wood,s*(reach+.08),h-.195,c*(reach+.08),.176,.21,.39,0,a)
 }
}
