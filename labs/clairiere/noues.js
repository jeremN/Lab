'use strict'
// Sample the height difference of two roof surfaces in the first
// house's frame. Linear interpolation gives a continuous valley even
// when the wings have different pitches, heights and orientations.
function valleys(o,emit){
 if(o.form==='Terrasse'||o.age>.72)return
 const lip=o.eave??.32,w=o.w/2+lip,d=o.d/2+lip
 for(const q of o.near){
  if(q.kind!=='Maison'||q.order<=o.order||o.ridgeMates?.includes(q.order)||q.form==='Terrasse'||q.age>.72)continue
  const pad=q.eave??.32,U=q.w/2+pad,V=q.d/2+pad
  const [cx,cz]=relativeTo(o,q.x,q.z),c=cos(q.a-o.a),s=sin(q.a-o.a)
  const rx=abs(c)*U+abs(s)*V,rz=abs(s)*U+abs(c)*V
  const bent=o.k||q.k
  const l=bent?-w:max(-w,cx-rx),r=bent?w:min(w,cx+rx),b=bent?-d:max(-d,cz-rz),t=bent?d:min(d,cz+rz)
  if(l>=r||b>=t||q.floor>o.floor+roofY(o,0,0)||o.floor>q.floor+roofY(q,0,0))continue
  const spacing=low ? .32 : typeof craft!=='undefined' ? .12 : .19
  const nx=Math.ceil((r-l)/spacing),nz=Math.ceil((t-b)/spacing)
  function sample(x,z){
   const [u,v]=bent?relativeTo(q,...worldAt(o,x,z)):[(x-cx)*c-(z-cz)*s,(x-cx)*s+(z-cz)*c]
   const delta=o.floor+roofY(o,x,z)-q.floor-roofY(q,u,v)
   return [x,z,abs(delta)<1e-7?0:delta]
  }
  function cross(a,b){
   const f=a[2]/(a[2]-b[2])
   return [a[0]+f*(b[0]-a[0]),a[1]+f*(b[1]-a[1])]
  }
  function segment(a,b){
   const x=(a[0]+b[0])/2,z=(a[1]+b[1])/2
   if(bent?!footprintAt(q,...worldAt(o,x,z),pad):abs((x-cx)*c-(z-cz)*s)>U||abs((x-cx)*s+(z-cz)*c)>V)return
   const y=roofY(o,x,z)
   if(overlap(o,x,z,y+.09,true))return
   const dx=b[0]-a[0],dz=b[1]-a[1],span=hypot(dx,dz)
   if(span<.003)return
   const ya=roofY(o,...a),yb=roofY(o,...b)
   emit(x,(ya+yb)/2,z,hypot(span,yb-ya),Math.atan2(yb-ya,span),-Math.atan2(dz,dx))
  }
  function row(j){
   return Array.from({length:nx+1},(_,i)=>sample(l+(r-l)*i/nx,b+(t-b)*j/nz))
  }
  let prev=row(0)
  for(let j=1;j<=nz;j++){
   const next=row(j)
   for(let i=0;i<nx;i++){
    const p=[prev[i],prev[i+1],next[i+1],next[i]]
    let start
    for(let k=0;k<4;k++){
     const a=p[k],b=p[(k+1)%4]
     if((a[2]<0)===(b[2]<0))continue
     const end=cross(a,b)
     if(start){segment(start,end);start=null}else start=end
    }
   }
   prev=next
  }
 }
}
function flashRoof(o,snow){
 valleys(o,(x,y,z,len,pitch,turn)=>{
  box(snow?0xfef5e7:0x684338,x,y+.115,z,len+.042,.104,.213,pitch,turn)
  if(!low)box(snow?0xffffff:0xc08659,x,y+.174,z,len+.036,.055,.085,pitch,turn)
 })
}
// Keep the saved choice intact. Removing a neighbour restores it.
function stackSite(o){
 const preferred=o.chimney??(o.leftChimney?-.29:.23)
 for(const depth of [-.19,.13,0])for(const fraction of [preferred,-preferred,-.33,.33,0,-.15,.15]){
  const u=o.w*fraction,v=o.d*depth
  if(o.near.length&&[-.25,0,.25].some(x=>[-.25,.25].some(z=>
   overlap(o,u+x,v+z,roofY(o,u+x,v+z)-.02,true))))continue
  const [x,z]=arcAt(o,u,v)
  const pos=new T.Vector3(x,0,z).applyMatrix4(base)
  if(smoke.some(p=>hypot(pos.x-p.x,pos.z-p.z)<.83))continue
  return {u,v,top:max(roofY(o,u,0),roofY(o,u,v))+.58}
 }
}
function facadeBlocked(o,x,z,y,span){
 return [x-span,x,x+span].some(u=>overlap(o,u,z,y))
}
function dormerFits(o){
 const x=o.w*(o.dormer??.14),z=o.d*.36
 for(const u of [x-.65,x,x+.65])for(const v of [z-.56,z,z+.43]){
  if(overlap(o,u,v,roofY(o,u,v)-.18,true))return false
 }
 return true
}
