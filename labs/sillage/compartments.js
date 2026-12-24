// Les arcs suivent les six zones de pression de la coque en coordonnées locales.
export function compartments(ctx,x,y,r,target,shield){
 if(!target.cells&&!shield)return
 ctx.save()
 ctx.translate(x,y)
 ctx.scale(1,.84)
 ctx.rotate(target.a)
 ctx.lineCap='round'
 for(let i=0;i<6;i++){
  const h=target.cells?.[i],side=i<3?-1:1,mid=side*(2.5-i%3)*Math.PI/3
  const a=mid-.45,b=mid+.45
  const arc=(radius,from,to,color,width)=>{
   ctx.beginPath();ctx.arc(0,0,radius,from,to)
   ctx.lineWidth=width;ctx.strokeStyle=color;ctx.stroke()
  }
  if(shield)arc(r*1.98,a,b,'#72ddffae',1.4)
  if(!target.cells)continue
  const radius=r*1.63
  arc(radius,a,b,h?'#ef5d3977':'#86e4de77',2)
  if(h){
   if(h.air)arc(radius,a,a+.9*h.air,h.fire?'#ffbf57':'#b0efff',3)
   const u=h.u*r,v=h.side*r*.32
   ctx.beginPath();ctx.moveTo(u,v)
   ctx.lineTo(Math.cos(mid)*(radius-4),Math.sin(mid)*(radius-4))
   ctx.lineWidth=1;ctx.strokeStyle=h.fire?'#ffbc5a':'#ef805e';ctx.stroke()
   ctx.fillStyle=ctx.strokeStyle;ctx.fillRect(u-2,v-2,4,4)
  }
 }
 ctx.restore()
}
