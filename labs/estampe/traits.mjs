export const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function hit(path,q,r){
 let inside=false
 for(let i=1;i<path.length;i++){
  const a=path[i-1],b=path[i],x=b.x-a.x,z=b.z-a.z
  const t=Math.max(0,Math.min(1,((q.x-a.x)*x+(q.z-a.z)*z)/(x*x+z*z||1)))
  if(Math.hypot(q.x-a.x-x*t,q.z-a.z-z*t)<r)return true
  if((a.z>q.z)!==(b.z>q.z)&&q.x<a.x+(q.z-a.z)*x/z)inside=!inside
 }
 if(distance(path[0],path.at(-1))>1.3)return false
 const a=path.at(-1),b=path[0]
 if((a.z>q.z)!==(b.z>q.z)&&q.x<a.x+(q.z-a.z)*(b.x-a.x)/(b.z-a.z))inside=!inside
 return inside
}
