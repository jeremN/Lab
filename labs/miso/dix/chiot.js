// Optional visitor. Uses the same floor coordinates as the kitten.
export function puppy(canvas){
 const T=THREE,r=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1.6,1.6,1.65,-1.55,.1,20)
 r.setSize(230,230,false);camera.position.set(0,3.8,6);camera.lookAt(0,.66,0)
 const body=new T.Group(),head=new T.Group(),ball=new T.SphereGeometry(1,20,14),legs=[]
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
 oval(head,brown,k*.63,.09,0,.21,.49,.28).rotation.z=k*.34
 oval(head,0x231618,k*.264,.033,.534,.081,.099,.063)
 oval(head,cream,k*.264-.02,.067,.592,.023,.023,.023)
 for(const j of [-1,1])legs.push(oval(body,cream,k*.32,.23,-.17+j*.46,.163,.245,.21))
 }
 oval(head,cream,0,-.19,.54,.3,.22,.21)
 oval(head,0x261815,0,-.12,.73,.106,.083,.05)
 let x=innerWidth*.77,y=innerHeight*.72,a=0,phase=0
 return (X,Y,dt,t,scale)=>{
 const dx=X-x,dy=Y-y,d=Math.hypot(dx,dy),stride=Math.min(1,Math.max(0,d/(scale*110)-1.2))
 if(d>0){const step=Math.min(d,dt*scale*290*stride);x+=dx/d*step;y+=dy/d*step}
 if(stride>.04){let delta=Math.atan2(dx,dy)-a;a+=Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,dt*6)}
 phase+=dt*14*stride
 body.rotation.y=a;body.position.y=Math.abs(Math.sin(phase))*.09*stride
 legs.forEach((m,i)=>m.rotation.x=Math.sin(phase+(i===0||i===3?0:Math.PI))*.73*stride)
 tail.rotation.z=.84*Math.sin(t*12);head.rotation.z=.18*Math.sin(t*2)*(1-stride)
 const size=Math.max(80,scale*221)
 canvas.style.width=canvas.style.height=size+'px'
 canvas.style.transform='translate('+(x-size/2)+'px,'+(y-size*.71)+'px)'
 r.render(scene,camera)
 }
}
