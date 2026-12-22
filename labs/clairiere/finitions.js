'use strict'
// Reuse the building's local transform. All fittings keep the owner's pick id.
// Reusable local profiles. The radial faces of adjacent arch stones meet
// along the spring lines and the arrises catch the low evening light.
function carvedProfile(points,bevel){
 const outline=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
 return new T.ExtrudeGeometry(outline,{depth:1-2*bevel,bevelEnabled:true,
  bevelSegments:1,bevelSize:bevel,bevelThickness:bevel}).translate(0,0,bevel-.5)
}
shapes.voussoir=carvedProfile([[-.374,-.47],[.374,-.47],[.531,.46],[-.531,.46]],.027)
shapes.gable=carvedProfile([[-.49,-.482],[.49,-.482],[0,.471]],.012)
shapes.capstone=carvedProfile([[-.48,-.46],[.48,-.46],[.48,-.19],[.397,-.09],[.39,.42],[-.39,.42],[-.397,-.09],[-.48,-.19]],.018)
function dressedArch(x,y,z,r,depth,tone){
 const count=low?7:11
 for(let k=0;k<count;k++){
  const a=PI*(k+.5)/count,crown=k===(count-1)/2
  const shade=color.set(tone).multiplyScalar(crown?1.13:.94+.085*sin(k*7.7)).getHex()
  if(low)block(shade,x+r*cos(a),y+r*sin(a),z,r*PI/count+.006,crown?.205:.146,depth+(crown?.05:0),a-PI/2)
  else part('voussoir',shade,x+r*cos(a),y+r*sin(a),z,r*PI/count,crown?.205:.146,depth+(crown?.05:0),a-PI/2)
 }
}
function portal(o,x,z,side,stone,trim){
 if(o.h<1.78)return
 const front=z+.095*side
 dressedArch(x,1.15,front,.4,.19,trim)
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)block(i%2?stone:trim,x+s*.407,.16+i*.285,front,.15,.273,.19)
  part(low?'block':'capstone',trim,x+s*.405,1.15,front,.21,.103,.25,PI)
  if(!low)part('capstone',stone,x+s*.405,.142,front,.23,.27,.25)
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
  if(o.seams?.includes(sign))continue
  if(o.form&&o.form!=='Deux pans'||overlap(o,side,0,h))continue
  if(typeof craft!=='undefined'&&craft.truss?.(o,sign,wood,trim))continue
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

// Search the exposed part of a bay before giving up an opening. Keep
// neighbouring windows in their own bay, including after a resize.
function bayCenter(o,x,z,y,i,n,door){
 const span=door?.53:.48
 function free(u){
  return !atLanding(o,u,z)&&!facadeBlocked(o,u,z,y,span)&&!facadeBlocked(o,u,z,y-.39,span)&&!facadeBlocked(o,u,z,y+.36,span)
 }
 if(free(x))return x
 const l=(i/n-.5)*o.w+span,r=((i+1)/n-.5)*o.w-span
 for(let j=0;j<=12;j++){
  const u=clamp(x,l,r)
  for(const sign of [-1,1]){
   const at=u+sign*j*.095
   if(at>=l&&at<=r&&free(at))return at
  }
 }
 return null
}
function footing(u,v,angle,width,bottom){
 if(low||bottom>-.42)return
 const rows=Math.min(16,Math.ceil(-bottom/.27)),step=-bottom/rows
 for(let i=0;i<rows;i++){
  const tint=i%3===0?0xac9881:i%3===1?0xbba78e:0xc2b39f
  block(tint,u,-step*(i+.5),v,width+.008,step-.012,.255+.02*sin(i*3+u),0,angle)
 }
}
function balconySides(width,y,z){
 for(const s of [-1,1]){
  const x=s*width*.49
  box(timber,x,y+.6,z+.5,.085,.085,1)
  for(let i=1;i<=3;i++)box(timber,x,y+.32,z+.225*i,.06,.57,.06)
  block(stone,x*.84,y-.58,z+.09,.23,.26,.29)
  box(timber,x*.84,y-.14,z+.44,.16,.13,.95)
 }
 if(!low)for(let i=0;i<Math.ceil(width/.22);i++){
  const n=Math.ceil(width/.22)
  box(i%2?0xa46c47:0xb67c4c,width*((i+.5)/n-.5),y+.081,z+.48,width/n-.007,.038,1.02)
 }
}

// Grow stems up the outside corners, branching around openings. Coordinates
// are local so the growth stays attached when rotating the house.
function wallGarden(o){
 const {w,d,h}=o,age=o.ivy??o.age??.15
 if(o.noIvy||age<.075)return
 const winter=state.season===3,fall=state.season===2
 for(const side of [-1,1]){
  const steps=Math.ceil((low?6:15)*min(3,h)*(.33+age))
  let last
  for(let i=0;i<=steps;i++){
   const t=i/steps
   const x=side*(w*.5-.16-.09*sin(11*t+side)-.16*sin(t*4)**2)
   const y=.1+t*h*min(.96,age+.24)*(side<0?.84:1),z=d/2+.135
   if(overlap(o,x,z,y)){last=null;continue}
   if(last&&!low){
    const dx=x-last.x,dy=y-last.y
    box(0x73613a,x-dx*.5,y-dy*.5,z,hypot(dx,dy)+.02,.024,.024,Math.atan2(dy,dx))
   }
   last={x,y}
   if(winter&&i%3)continue
   const tone=winter?0x909574:fall?i%3?0xb65f37:0xd9a440:i%3?0x587a39:0x88a44b
   const r=(low?.17:.116)*(.78+.36*sin(i*7)+.21*age)
   part('soft',tone,x,y,z+.03,r*1.38,r,.07,.63*sin(i*6.8))
   if(i%6===0&&!low)for(let k=1;k<=4;k++){
    const u=x-side*.094*k,v=y+.04*sin(k+i)-k*.061
    if(v<.05||v>.56&&v<1.6||overlap(o,u,z,v))break
    ball(tone,u,v,z,.102,.083,.059)
   }
  }
  if(low||winter)continue
  for(let i=0;i<5;i++){
   const x=side*(w*.5-.14*i),z=d*.5+.19,y=height(...worldAt(o,x,z))-o.floor
   if(y+o.floor<.08||y>.31||overlap(o,x,z,y))continue
   ball(0x738539,x,y+.05,z,.13,.083,.12)
   if(i%2)foxglove(x,y,z+.12,.29+.3*age,i)
  }
 }
}
