import {orbit} from './monde.mjs?v=16'
export function shot(star,p,q,r){
 const x=p.x-q.x,z=p.z-q.z
 const gain=Math.min(.53,9/Math.max(.001,Math.hypot(x,z)))
 return {kind:'rock',r,m:.58*r**3,x:p.x,y:p.y,z:p.z,vx:star.vx+x*gain,vy:star.vy,vz:star.vz+z*gain}
}
export const clearance=(a,b)=>Math.max(0,Math.hypot(b.x-a.x,b.y-a.y,b.z-a.z)-a.r-b.r)
export function aim(list,b){
 const copy=[...list,b].map(o=>({...o})),rock=copy.at(-1)
 let contact=null,min=Infinity,closest
 const path=[rock.x,rock.y,rock.z]
 function hit(a,o){if(o===rock)contact=a.kind}
 for(let i=1;i<=1200;i++){
   orbit(copy,.02,hit)
   const d=clearance(copy[1],rock)
   if(d<min){
     min=d
     closest=[copy[1].x,copy[1].y,copy[1].z,rock.x,rock.y,rock.z]
   }
   if(i%4===0||contact)path.push(rock.x,rock.y,rock.z)
   if(contact)break
 }
 return {path,min,contact,closest}
}
