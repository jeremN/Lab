// Optional visitor. Uses the same floor coordinates as the kitten.
export function puppy(canvas){
 const T=THREE,r=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1.6,1.6,1.65,-1.55,.1,20)
 r.setSize(230,230,false);camera.position.set(0,3.8,6);camera.lookAt(0,.66,0)
 const body=new T.Group(),head=new T.Group(),ball=new T.SphereGeometry(1,20,14),legs=[],ears=[],eyes=[]
 scene.add(body);body.add(head)
 function oval(parent,c,x,y,z,w,h,d){
 const m=new T.Mesh(ball,new T.MeshBasicMaterial({color:c}))
 m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
 }
 const tan=0xbc6835,cream=0xffedd0,brown=0x613221
 oval(body,tan,0,.61,-.17,.54,.51,.79)
 const tail=oval(body,brown,0,.95,-.91,.132,.4,.15)
 head.position.set(0,1.04,.46)
 oval(head,tan,0,0,0,.69,.65,.59)
 for(const k of [-1,1]){
 ears.push(oval(head,brown,k*.63,.09,0,.21,.49,.28))
 eyes.push(oval(head,0x231618,k*.264,.033,.534,.081,.099,.063))
 eyes.push(oval(head,cream,k*.264-.02,.067,.592,.023,.023,.023))
 for(const j of [-1,1])legs.push(oval(body,cream,k*.32,.23,-.17+j*.46,.163,.245,.21))
 }
 oval(head,cream,0,-.19,.54,.3,.22,.21)
 oval(head,0x261815,0,-.12,.73,.106,.083,.05)
 const shade=oval(scene,0x593624,0,.01,0,.65,.025,.86)
 shade.material.transparent=true;shade.material.opacity=.13;shade.material.depthWrite=false
 let x=innerWidth*.77,y=innerHeight*.72,a=0,phase=0,speed=0,rest=0
 return (X,Y,dt,t,scale)=>{
 dt=Math.min(.06,Math.max(0,dt))
 const size=Math.max(80,scale*221),dx=X-x,dy=Y-y,d=Math.hypot(dx,dy)
 const angle=Math.atan2(dx,dy)-a,turn=Math.atan2(Math.sin(angle),Math.cos(angle))
 const step=Math.min(d,Math.max(0,d-size*.63))
 if(d>size*.35)a+=turn*(1-Math.exp(-dt*8))
 const goal=Math.min(size*1.35,step*4)*Math.max(0,Math.cos(turn))
 speed+=(goal-speed)*(1-Math.exp(-dt*(goal>speed?6:11)))
 const travel=Math.min(step,speed*dt)*Math.max(0,Math.cos(turn))
 x+=Math.sin(a)*travel;y+=Math.cos(a)*travel
 x=Math.max(size*.25,Math.min(innerWidth-size*.25,x))
 y=Math.max(size*.35,Math.min(innerHeight-size*.17,y))
 phase+=travel*2*Math.PI/(size*.56)
 const stride=Math.min(1,speed/size),beat=Math.sin(phase*2)
 rest=speed<size*.03?rest+dt:0
 const sit=Math.min(1,Math.max(0,rest-1))
 body.rotation.y=shade.rotation.y=a
 body.rotation.x=-.14*sit+.028*beat*stride
 body.position.y=.044*(1-beat)*stride-.086*sit
 legs.forEach((m,i)=>{
  const u=phase+(i===0||i===3?0:Math.PI),rear=i%2===0
  m.position.y=.23+.135*Math.max(0,Math.cos(u))*stride-(rear?.012:.016)*sit
  m.position.z=-.17+(rear?-.46:.46)+.23*Math.sin(u)*stride+(rear?.32:0)*sit
  m.rotation.x=.22*Math.sin(u)*stride+(rear?.85:0)*sit
 })
 tail.rotation.z=(.47+.31*stride)*Math.sin(t*(rest>1?6:11))
 head.rotation.z=.14*Math.sin(t*1.9)*(1-stride)
 head.rotation.y=.35*Math.sin(turn)
 head.position.y=1.04+.026*Math.sin(t*3)-.03*beat*stride
 ears.forEach((m,i)=>m.rotation.z=(i?1:-1)*(.34+.15*stride*Math.sin(phase*2-.55)))
 const blink=Math.min(1,Math.abs((t%4.1)-2)*12)
 eyes.forEach((m,i)=>{m.scale.y=i%2?.023*blink:.01+.089*blink;if(i%2)m.visible=blink>.6})
 canvas.style.width=canvas.style.height=size+'px'
 canvas.style.transform='translate('+(x-size/2)+'px,'+(y-size*.71)+'px)'
 r.render(scene,camera)
 }
}
