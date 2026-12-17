// The twelve pressure sections share a bearing. The engine pylons stay fixed.
export function spinHabitat({points,rig},angle){
 if(!rig?.habitat||rig.angle===angle)return
 const p=rig.rest??=points.slice(rig.offset)
 const c=Math.cos(angle),s=Math.sin(angle)
 for(const {start,end} of rig.habitat){
  for(let k=start*10;k<end*10;k+=10)for(const d of [1,4]){
   const j=k+d-rig.offset
   points[k+d]=c*p[j]-s*p[j+1]
   points[k+d+1]=s*p[j]+c*p[j+1]
  }
 }
 rig.angle=angle;rig.version++
}
export function carrier({loft,skin,shell,steel,paint}){
 loft(0,0,[[-1.55,.29,.26],[-1,.35,.3],[-.4,.22,.21],[.41,.2,.2],[.8,.38,.32],[1.68,.17,.13]],shell)
 for(const side of [-1,1]){
  loft(.44*side,0,[[-1.44,.21,.21],[-1.11,.36,.25],[-.57,.23,.09]],steel)
  for(const z of [-.16,.16])loft(.63*side,z,[[-1.68,.14,.14],[-1.43,.104,.104],[-1.35,.17,.17],[-.8,.17,.17]],paint)
 }
 const ring=(angle,r=.96,w=.145)=>[[-.25,-1],[-.25,.62],[-.17,1],[.17,1],[.25,.62],[.25,-1]].map(([x,t])=>
  [x,(r+w*t)*Math.cos(angle),(r+w*t)*Math.sin(angle)])
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24
  skin(ring(a),ring(a+Math.PI/24),i%4?steel:paint)
  if(i%8===0)skin(ring(a,.52,.33),ring(a+.09,.52,.33),steel)
 }
}
