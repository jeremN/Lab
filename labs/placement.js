'use strict'
// Project a light outline onto the horizontal plane through the first hit.
// Keep the scene untouched until the pointer is released.
function placementGuide(overlay,view,origin,event,kind,scale,initial,valid,place,adjust){
 const stairs=kind==='stairs',tower=kind==='Tour'||kind==='tower'
 const [w,d,h]={
  Maison:[3.3,2.55,2.6],Tour:[2.15,2.15,3.64],tower:[1.78,1.78,1.91],
  wall:[1.8,.55,1.37],gate:[1.86,.55,1.37],stairs:[1,1.68,1.15]
 }[kind].map(n=>n*scale)
 const ns=overlay.namespaceURI
 function part(parent,tag){
  const node=document.createElementNS(ns,tag)
  parent.append(node)
  return node
 }
 const group=part(overlay,'g'),base=part(group,'polygon'),outline=part(group,'path'),arrow=part(group,'path')
 group.id='placementGuide'
 const plane=new T.Plane(new T.Vector3(0,1,0),-origin.y),pointer=new T.Raycaster()
 const target=new T.Vector3(),v=new T.Vector3()
 const corners=tower?Array.from({length:kind==='Tour'?8:20},(_,i)=>{
  const t=2*Math.PI*i/(kind==='Tour'?8:20)
  return [w*.5*Math.cos(t),d*.5*Math.sin(t)]
 }):[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]]
 let center=origin,angle=initial,allowed=false
 function update(e){
  const moved=Math.hypot(e.clientX-event.clientX,e.clientY-event.clientY)>9
  angle=initial
  if(moved){
   pointer.setFromCamera(new T.Vector2(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight),view)
   if(pointer.ray.intersectPlane(plane,target)){
    angle=Math.atan2(origin.z-target.z,target.x-origin.x)-(stairs?Math.PI/2:0)
    if(e.shiftKey)angle=Math.round(angle*12/Math.PI)*Math.PI/12
   }
  }
  center=adjust?.(origin,angle)||origin
  group.classList.toggle('joined',center!==origin)
  const c=Math.cos(angle),s=Math.sin(angle)
  allowed=true
  function screen(x,z,y=0,check=false){
   z*= (center.depth||d)/d
   v.set(center.x+c*x+s*z,center.y+y,center.z-s*x+c*z)
   if(check&&!valid(v.x,v.z))allowed=false
   v.project(view)
   return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
  }
  const floor=corners.map(([x,z])=>screen(x,z,0,true))
  const top=corners.map(([x,z])=>screen(x,z,stairs&&z>0?.12*scale:h))
  base.setAttribute('points',floor.join(' '))
  let lines='M'+top.join('L')+'Z'
  for(let i=0;i<floor.length;i+=tower?corners.length/4:1)lines+='M'+floor[i]+'L'+top[i]
  if(stairs)for(let i=1;i<7;i++){
   const z=d*(.5-i/7),y=.12*scale+(h-.12*scale)*i/7
   lines+='M'+screen(-w/2,z,y)+'L'+screen(w/2,z,y)
  }
  outline.setAttribute('d',lines)
  const [x,y]=screen(0,0),[u,b]=stairs?screen(0,-d/2):screen(w/2,0)
  const a=Math.atan2(b-y,u-x),len=Math.max(42,Math.hypot(u-x,b-y)+18)
  arrow.setAttribute('transform','translate('+x+' '+y+') rotate('+a*180/Math.PI+')')
  arrow.setAttribute('d','M0 0H'+len+'m-10 -7l10 7 -10 7')
  group.classList.toggle('outside',!allowed)
 }
 update(event)
 return {update,clear:()=>group.remove(),finish(e){update(e);place(allowed?center:null,angle)}}
}

// Use exactly the same endpoint pair for the preview and the saved wall.
function wallGuide(overlay,view,first,event,hit,resolve,rise,finish){
 const make=tag=>document.createElementNS(overlay.namespaceURI,tag)
 const group=make('g'),shape=make('path'),pins=[make('circle'),make('circle')]
 group.id='wallGuide';group.append(shape,...pins);overlay.append(group)
 const project=(p,h)=>{
  const v=new T.Vector3(p.x,height(p.x,p.z)+h,p.z).project(view)
  return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
 }
 let ends=null
 function update(e){
  const last=hit(e)
  ends=last&&resolve(first,last)
  if(!ends){group.style.display='none';return}
  group.style.display=''
  const bottom=ends.map(p=>project(p,0)),top=ends.map(p=>project(p,rise))
  shape.setAttribute('d','M'+bottom[0]+'L'+bottom[1]+'L'+top[1]+'L'+top[0]+'Z')
  pins.forEach((pin,i)=>{
   pin.setAttribute('cx',bottom[i][0]);pin.setAttribute('cy',bottom[i][1])
   pin.setAttribute('r',ends[i].joined?7:4)
   pin.classList.toggle('joined',ends[i].joined)
  })
 }
 update(event)
 return {update,clear:()=>group.remove(),finish(e){update(e);finish(ends)}}
}
