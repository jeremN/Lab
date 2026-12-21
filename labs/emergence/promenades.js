import {weathered,wearMaterial} from '../shared/light.js'
import {nation} from './commonwealth.js'
const {cos,sin,atan2,hypot,min,max,abs}=Math
export const traditions=['Pignons d’ardoise','Patios et tours à vent','Verrières des serres','Docks à sheds','Pavillons de jade','Galeries ombragées']

// Choose a local building tradition for the historic quarter. Newer districts
// favour the actual coast and terrain. Keep the same variant on each lot.
export function vernacular(c,p){
 const people=nation(c)
 const number=(p.key*29+c.k*7)%8
 if(p.heritage)return [8+people,number]
 if(p.commerce)return [people===1?9:13,number]
 if(c.port&&p.i>1&&abs(p.j)>0)return [11,number]
 if(p.outskirts&&p.key%3===0){
  const cold=abs(Math.floor(c.k/96)-23.5)>12
  const dry=c.desert||c.water<24
  return [cold?8:dry?9:8+people,number]
 }
 return null
}

// Fit a rectangular building between four curved streets. At every corner,
// compare the projected footprint on both road normals with available space.
// This keeps the original curve instead of snapping each entrance to a grid.
export function frontage(point,x,y){
 const [a,b]=point(x,y),[l,m]=point(x-.0052,y),[r,s]=point(x+.0052,y)
 const [p,q]=point(x,y-.0044),[u,v]=point(x,y+.0044)
 const yaw=atan2((s-m)/.0104-(u-p)/.0088,(r-l)/.0104+(v-q)/.0088)
 const c=cos(yaw),d=sin(yaw)
 let width=.00882,depth=.00768
 for(const sign of [-1,1]){
  for(const t of [-1,0,1]){
   const [i,j]=point(x+.0052*sign,y+.0044*t)
   const [k,h]=point(x+.0052*t,y+.0044*sign)
   width=min(width,2*abs((i-a)*c+(j-b)*d)-.00092)
   depth=min(depth,2*abs((h-b)*c-(k-a)*d)-.00092)
  }
 }
 return {angle:yaw,width:max(.0055,width),depth:max(.0046,depth)}
}

export function furnishings(T,batch){
 const iron=weathered(T,{variant:'steel',color:0xffffff})
 const timber=weathered(T,{variant:'wood',color:0xffffff})
 const steel=batch(new T.BoxGeometry(),420,iron)
 const wood=batch(new T.BoxGeometry(),210,timber)
 const shade=batch(new T.CylinderGeometry(.13,.5,1,8),12,new T.MeshStandardMaterial({roughness:.72}))
 const rim=batch(new T.CylinderGeometry(.5,.53,1,12),95,iron)
 const paint=batch(new T.BoxGeometry(),160)
 // Reuse the same lit material as the street lights with independent caps.
 const lens=batch(new T.BoxGeometry(),82,new T.MeshBasicMaterial())
 function crossing(add,segment,lift,slope,width){
  const {x,y,length,angle,part}=segment
  if(part!==0||length<.00135)return
  const c=cos(angle),s=sin(angle)
  const dx=.00117-length*.5
  const mark=x+c*dx,edge=y+s*dx
  const z=lift+.000358+dx*Math.tan(slope)
  for(let i=-3;i<=3;i++){
   const t=i*width*.105
   add(paint,mark-s*t,edge+c*t,z,.00027,.000012,width*.061,0xe7dcbf,angle,slope)
  }
  for(const side of [-1,1]){
   const t=width*.62*side
   const a=mark-s*t,b=edge+c*t
   add(steel,a,b,.00014,.000038,.00057,.000038,0x263e43,angle)
   add(steel,a,b,.00064,.000062,.000174,.000085,0x26323b,angle)
   add(lens,a+c*.000034,b+s*.000034,.000698,.000014,.000044,.000043,0x42dcb8,angle)
   add(lens,a-c*.000034,b-s*.000034,.000698,.000014,.000044,.000043,0xff7840,angle)
  }
 }
 function furniture(add,u,v,angle,width,depth,parcel,accent){
  const c=cos(angle),s=sin(angle)
  function place(mesh,x,y,z,w,h,d,color,yaw=0){
   add(mesh,u+c*x-s*y,v+s*x+c*y,z,w,h,d,color,angle+yaw)
  }
  // Twin benches on street sides, and removable bollards along shop fronts.
  for(const sign of [-1,1]){
   const y=sign*depth*.415,x=.00073*sign
   for(const i of [-1,1])place(steel,x+i*.000109,y,.00018,.000028,.000117,.000082,0x364650)
   for(let j=-1;j<=1;j++)place(wood,x,y+j*.000032,.00029,.00032,.000019,.000028,0xcd894f)
   place(wood,x,y-sign*.000053,.000313,.00032,.000074,.000022,0xd19355)
   place(rim,x+.000282,y,.000195,.000079,.000149,.000079,0x213e44)
   if(!parcel.commerce&&!parcel.heritage)continue
   for(const direction of [-1,1])place(rim,width*.39*direction,y,.00018,.000039,.000171,.000039,0x354956)
   if(!parcel.commerce)continue
   const tx=width*.147,ty=depth*.371*sign
   place(rim,tx,ty,.000171,.000021,.00043,.000021,0x664a32)
   place(rim,tx,ty,.00032,.000167,.000024,.000167,0xe8c892)
   place(shade,tx,ty,.000547,.00043,.000092,.00043,accent)
   for(const side of [-1,1]){
    place(steel,tx+.000171*side,ty,.000182,.000022,.00009,.000022,0x323d44)
    place(wood,tx+.000171*side,ty,.000266,.000092,.000016,.000081,0xd79c5a)
   }
  }
 }
 return {furniture,crossing,climate(state){wearMaterial(iron,state);wearMaterial(timber,state)}}
}
