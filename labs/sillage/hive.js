// Pivots match the gill roots and stingers in models/sillage/chrysalide.py.
const hinges=[[-.74,.35],[-.26,.4],[.22,.32],[.7,.145],[-.54,.72],[.27,.53]]
export function openHive({rig,points},amount,age){
 const recoil=age>=0&&age<.4?Math.sin(Math.PI*age/.4):0
 if(amount===rig.open&&recoil===rig.recoil)return false
 rig.rest??=points.slice(rig.offset)
 rig.open=amount;rig.recoil=recoil
 for(const {id,start,end,side} of rig.petals){
  const n=Math.abs(id)-1,[x,y]=hinges[n],sting=n>=4
  const angle=side*amount*(sting?.63:-.35+.032*n)
  const c=Math.cos(angle),s=Math.sin(angle)
  for(let i=start*10;i<end*10;i+=10){
   const j=i-rig.offset,p=rig.rest
   const dx=p[j]-x-(sting?.08*recoil:0),dy=p[j+1]-side*y
   points[i]=x+c*dx-s*dy
   points[i+1]=side*y+s*dx+c*dy
   points[i+2]=p[j+2]+(sting?0:Math.sign(p[j+2])*.044*amount)
   points[i+3]=c*p[j+3]-s*p[j+4]
   points[i+4]=s*p[j+3]+c*p[j+4]
  }
 }
 rig.version++
 return true
}
