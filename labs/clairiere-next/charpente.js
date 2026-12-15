'use strict'
const craft=(()=>{
 function stones(o,tint){
  if(low||o.age>.72||!district.geometry)return
  for(let edge=0;edge<4;edge++){
   const k=edge*PI/2,c=cos(k),s=sin(k),side=edge%2
   const span=side?o.d:o.w,r=(side?o.w:o.d)/2
   const rows=o.faces?.[edge]==='Pierre'?Math.floor(o.h/.194):2
   district.stones(span,rows,(o.x*41123+o.z*2737+edge*349)|0,(x,y,w,h,d,a)=>{
    const u=x*c+(r+.073)*s,v=(r+.073)*c-x*s
    if(overlap(o,u,v,y)||atLanding(o,u,v)||o.arch&&!side&&abs(x)<.79)return
    const tone=color.set(tint).multiplyScalar(.92+a*6+.08*sin(x*3+y*11)).getHex()
    block(tone,u,y,v,w,h,d,a,k)
   })
  }
 }
 function join(){
  // Work on collected shells only. Resolve sub-panel gaps along either
  // axis and leave the edited dimensions untouched for the next move.
  for(const o of volumes){
   if(o.kind!=='Maison'||o.k||o.wing||o.onTop)continue
   for(const q of o.near){
    if(q.order>=o.order||q.kind!=='Maison'||q.k||q.onTop||abs(q.floor-o.floor)>.42)continue
    const angle=q.a-o.a,skew=abs(sin(2*angle))
    if(skew>.02)continue
    const [u,v]=relativeTo(o,q.x,q.z),turn=abs(sin(angle))>.5
    const x=abs(u)-(o.w+(turn?q.d:q.w))/2,z=abs(v)-(o.d+(turn?q.w:q.d))/2
    if(x>0&&x<.23&&z<-.5){
     const nudge=Math.sign(u)*x*.5
     o.w+=x;o.x+=o.c*nudge;o.z-=o.s*nudge
    }else if(z>0&&z<.23&&x<-.5){
     const nudge=Math.sign(v)*z*.5
     o.d+=z;o.x+=o.s*nudge;o.z+=o.c*nudge
    }
   }
  }
 }
 function framing(o,wood){
  for(const sign of [-1,1]){
   const z=sign*(o.d/2+.102),y=o.h-.44
   // Clip braces into connected runs instead of hiding a whole bay.
   const n=Math.ceil(o.w/.16),dx=o.w/n
   let start=null
   for(let j=0;j<=n;j++){
    const x=j*dx-o.w/2
    const free=j<n&&!overlap(o,x+dx/2,z,y)&&!atLanding(o,x+dx/2,z)
    if(free&&start===null)start=x
    if(free||start===null)continue
    const width=x-start,count=Math.ceil(width/1.35),span=width/count
    if(width>.26){
     const nBeam=low?1:count*2,run=width/nBeam
     const level=i=>y-.23-.032*sin(PI*i/nBeam)
     for(let k=0;k<nBeam;k++){
      const a=level(k),b=level(k+1)
      box(wood,start+(k+.5)*run,(a+b)/2,z,run+.012,.08,.105,Math.atan2(b-a,run))
     }
     for(let i=0;i<count;i++){
      const u=start+(i+.5)*span,dir=i%2?1:-1
      box(wood,u,y+.024,z,hypot(span,.49),.076,.103,Math.atan(.49/span)*dir)
      if(i)box(wood,u-span/2,y,z,.086,.51,.102)
     }
    }
    start=null
   }
  }
 }
 function tile(o,x,z,w,d,tint,i,j){
  // Split only cells crossing another roof. Test each quadrant against
  // every adjoining volume, including curved wings and tower shoulders.
  const relief=district.geometry?.relief(i,j)??.025
  const tested=(u,v)=>overlap(o,u,v,roofY(o,u,v),true)
  const hidden=tested(x,z)
  const split=o.near.length&&[[-1,-1],[1,-1],[-1,1],[1,1]].some(([u,v])=>tested(x+u*w*.47,z+v*d*.47)!==hidden)
  if(hidden&&!split)return
  const cuts=split?(ultra?3:2):1,dx=w/cuts,dz=d/cuts
  for(let a=0;a<cuts;a++)for(let b=0;b<cuts;b++){
   const u=x+(a+.5)*dx-w/2,v=z+(b+.5)*dz-d/2
   if(split&&tested(u,v))continue
   const slope=(roofY(o,u,v+dz/2)-roofY(o,u,v-dz/2))/dz
   const bank=(roofY(o,u+dx/2,v)-roofY(o,u-dx/2,v))/dx
   const tilt=-Math.atan(slope),turn=Math.atan(bank*cos(tilt))
   const shade=color.set(tint).multiplyScalar(.84+relief*5+.073*sin(4*u+v)).getHex()
   block(shade,u,roofY(o,u,v)+.044+relief,v,dx/cos(turn)+.018,.143,dz/cos(tilt)+.066,turn,0,tilt*.91)
   if(ultra&&!split&&abs(slope)>.25){
    const lip=v+Math.sign(v)*dz*.4
    block(shade,u,roofY(o,u,lip)+.125+relief,lip,dx/cos(turn),.035,.068,turn,0,tilt)
   }
  }
 }
 return {stones,join,framing,tile}
})()
