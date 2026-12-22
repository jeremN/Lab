import {gait,walk} from '../shared/gait.js'
// Distances use the same local metres as the street centreline. Keep a
// separate instanced batch so a crowd cannot evict rail or vehicle geometry.
const {sin,cos,min,ceil,atan2,PI}=Math
const coats=[0xee9059,0x337880,0x22334b,0xb68761,0xaf4040,0x50729c,0xeee1b8]
const skins=[0xc08261,0x995c43,0xefbf96,0x784736]
export function walkers(c,loop,side,small,add,crowd,heads){
 const u=c.urban,s=c.storehouse
 const n=min(small?6:14,ceil((c.pop+(u?.riders||0)*.4+(u?.retail.length||0)*4)/8))
 const seed=(c.k%101)*.009
 const poses=[]
 let previous
 return time=>{
  const dt=time-(previous??time)
  previous=time
  for(let i=0;i<n;i++){
   const sign=i%2?1:-1,speed=.000143+.000018*(i%4)
   const arc=loop.length*((i+seed)/n)+time*speed*sign
   const p=loop.sample(arc),q=loop.sample(arc+.00013)
   const tangent=atan2(q.y-p.y,q.x-p.x),heading=tangent+(sign<0?PI:0)
   const pose=poses[i]??=gait(i+seed,heading)
   const {yaw,swing:step}=walk(pose,dt,speed*dt,heading,.000079)
   const dx=cos(yaw),dy=sin(yaw)
   const curb=side*.000604
   const x=p.x-sin(tangent)*curb,y=p.y+cos(tangent)*curb,z=.000328+.000005*step*step
   const coat=coats[(i+c.k)%coats.length]
   add(crowd,x,y,z+.000071,.000045,.000073,.000056,coat,yaw)
   add(heads,x,y,z+.000143,.000042,.000045,.000041,skins[(c.k+i)%4],yaw)
   for(const side of [-1,1]){
    const stride=side*step*.000018
    add(crowd,x+dx*stride-dy*side*.000014,y+dy*stride+dx*side*.000014,z,.000023,.000079,.000021,0x273440,yaw,step*side*.46)
    if(!small)add(crowd,x-dx*stride-dy*side*.000034,y-dy*stride+dx*side*.000034,z+.000071,.000018,.000066,.000015,coat,yaw,-step*side*.48)
   }
   if(s?.arrivals&&i===0)add(crowd,x-.000028*dx,y-.000028*dy,z+.000078,.000031,.000059,.000048,0xc88937,yaw)
  }
 }
}
