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
export function carrier({loft,skin,shell,steel,paint,panel,vertices}){
 loft(0,0,[[-1.55,.29,.26],[-1,.35,.3],[-.4,.22,.21],[.41,.2,.2],[.8,.38,.32],[1.68,.17,.13]],shell)
 for(const side of [-1,1]){
  loft(.44*side,0,[[-1.44,.21,.21],[-1.11,.36,.25],[-.57,.23,.09]],steel)
  for(const z of [-.16,.16])loft(.63*side,z,[[-1.68,.14,.14],[-1.43,.104,.104],[-1.35,.17,.17],[-.8,.17,.17]],paint)
 }
 // The moving band is a separate vertex range on the lightweight model too.
 loft(0,.255,[[.54,.118,.053],[.79,.187,.117],[1.08,.136,.11],[1.24,.069,.056]],[21,47,63])
 panel(.84,0,.37,.38,.26,.034,shell)
 for(const side of [-1,1]){
  loft(side*.32,0,[[.47,.085,.114],[.83,.153,.179],[1.26,.105,.108],[1.61,.043,.045]],shell)
  for(const z of [-.16,.16])loft(.63*side,z,[[-1.69,.105,.105],[-1.66,.111,.111]],[112,212,255,1])
 }
 const ring=(angle,r=.96,w=.145)=>[[-.25,-1],[-.25,.62],[-.17,1],[.17,1],[.25,.62],[.25,-1]].map(([x,t])=>
  [x,(r+w*t)*Math.cos(angle),(r+w*t)*Math.sin(angle)])
 for(let i=0;i<6;i++)skin(ring(i*Math.PI/3,.52,.33),ring(i*Math.PI/3+.09,.52,.33),steel)
 const start=vertices.length/10
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24
  skin(ring(a),ring(a+Math.PI/24),i%4===0?paint:i%4===1?shell:steel)
  if(i%4===2)skin(ring(a,1.099,.012),ring(a+.064,1.099,.012),[255,195,103,1])
 }
 return [{start,end:vertices.length/10}]
}
