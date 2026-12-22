import {recipes as originals,pieces as modules,families as names} from './boulevards.js'
import {arcs} from './balcons.js'
export const families=[...names,'Balcons solaires']
const pieces=[...modules,...Object.values(arcs)]
const part=name=>modules.length+Object.keys(arcs).indexOf(name)
function residence(i){
 const layout=[[0,0,0,-71,980,960,74,0,0],[9,0,0,3,945,922,9,0,0]]
 // Two storeys per swept module. The setback seats on the previous slab.
 function wing(shape,x,y,angle,n,span){
  function put(model,z,w,h,tier){
   layout.push([part(shape+model),x,y,z,w,w,h,angle,tier])
  }
  put('Proxy',12,span,820*n,-1)
  for(let j=0;j<n;j++){
   const w=span-Math.floor(j/2)*27,z=12+j*82
   put('Floor',z,w,820,1)
   put('Rail',z,w,820,1)
   put('Fins',z,w,820,2)
  }
  put('Roof',12+n*82,span-Math.floor((n-1)/2)*27,1000,1)
 }
 if(i<3){
  wing('court',0,0,0,4+i,975)
  wing('arc',0,-131,180,2+i,672)
 }else{
  wing('arc',-22,0,90,i+1,952)
  wing('arc',22,0,-90,8-i,952)
 }
 // The short wing opens onto a covered lobby. Paired wings have a
 // street-facing colonnade instead, leaving the central path open.
 if(i<3){
  layout.push([23,0,-439,12,168,53,55,0,1])
  layout.push([3,0,-466,55,160,4,4,0,2])
 }else{
  layout.push([23,0,-318,12,266,82,66,0,1])
  layout.push([6,0,-228,12,111,250,3,0,0])
  layout.push([6,0,-408,12,111,110,3,0,0])
 }
 // Planted beds flank the central reflecting pool.
 layout.push([2,0,0,12,100,191,7,0,0])
 for(const sign of [-1,1]){
  layout.push([18,sign*90,0,12,49,164,45,0,1])
  layout.push([18,sign*329,-349,12,173,54,49,0,2])
 }
 return layout
}
const recipes=[...originals,Array.from({length:6},(_,i)=>residence(i))]
export function solarLot(city,parcel,renewed){
 if(parcel.heritage||parcel.commerce)return null
 const index=(city.k*13+parcel.key*17)>>>0
 return renewed||(!parcel.outskirts&&index%5===0)?[names.length,(index>>>2)%6]:null
}
export const districtsList=recipes.flatMap((group,family)=>group.map((_,i)=>({
 label:families[family]+' · '+String(i+1).padStart(2,'0'),family,i
})))
// Preserve the Blender Z-up to Y-up mapping when applying each component's
// local placement. Tier -1 is a solid proxy replacing the detailed storeys.
export function assemble(family,i,detail=2){
 const verts=[],faces=[]
 for(const [part,x,y,z,w,d,h,angle,tier] of recipes[family][i]){
  if(tier===-1?detail>0:tier>detail)continue
  const [v,f]=pieces[part],start=verts.length/3
  const c=Math.cos(angle*Math.PI/180)*.001,s=Math.sin(angle*Math.PI/180)*.001
  for(let j=0;j<v.length;j+=3){
   const u=v[j]*w,t=v[j+2]*d
   verts.push(x+c*u+s*t,z+v[j+1]*h*.001,-y-s*u+c*t)
  }
  for(let j=0;j<f.length;j+=4)faces.push(start+f[j],start+f[j+1],start+f[j+2],f[j+3])
 }
 return [verts,faces]
}
export function lot(c,key,outskirts,campus,wealth){
 const n=(c.k*43+key*19+(c.nation||0)*67)>>>0
 const types=campus?[0,1,3,5]:outskirts?(c.port?[4,6,7,2]:[4,6,2,4]):wealth>67?[0,1,2,3,5,7]:[1,2,4,6,7]
 const family=types[n%types.length]
 return [family,((n*7919)>>>3)%recipes[family].length]
}
