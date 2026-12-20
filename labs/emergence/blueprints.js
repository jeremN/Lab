import {recipes,pieces,families} from './boulevards.js'
export {families}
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
