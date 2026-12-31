import {excavate} from './dynamique.mjs'
import {forecast} from './monde.mjs?v=15'
const T=THREE
export function steering(camera,scene,quality){
 const path=new T.BufferGeometry(),mat=new T.LineBasicMaterial({color:0xffcd6f,depthTest:false,transparent:true})
 const orbit=new T.Line(path,mat)
 orbit.visible=false;orbit.frustumCulled=false;orbit.renderOrder=10
 const aim=new T.ArrowHelper(new T.Vector3(1,0,0),new T.Vector3(),1,0xff9253)
 aim.visible=false
 scene.add(orbit,aim)
 let grab=null
 function begin(e,bodies,move){
   let best=32
   for(const b of bodies){
     if(!['world','moon','home','ejecta'].includes(b.kind))continue
     const p=new T.Vector3().copy(b).project(camera)
     if(Math.abs(p.z)>1)continue
     const d=Math.hypot((p.x+1)*innerWidth/2-e.clientX,(1-p.y)*innerHeight/2-e.clientY)
     if(d<best){
       best=d
       grab={b,start:{...b},x:e.clientX,y:e.clientY,move,last:0}
     }
   }
   return !!grab
 }
 function drag(e,bodies,final=false){
   const {b,start,x,y,move}=grab
   if(Math.hypot(e.clientX-x,e.clientY-y)>4)grab.moved=true
   const scale=move?2*camera.position.distanceTo(start)*Math.tan(camera.fov*Math.PI/360)/innerHeight:3/Math.min(innerWidth,innerHeight)
   const delta=new T.Vector3(e.clientX-x,y-e.clientY,0).applyQuaternion(camera.quaternion).multiplyScalar(scale)
   delta.clampLength(0,move?60:5)
   for(const k of ['x','y','z']){
     b[k]=start[k]+(move?delta[k]:0)
     b['v'+k]=start['v'+k]+(move?0:delta[k])
   }
   if(final)return
   if(performance.now()-grab.last<60)return
   grab.last=performance.now()
   const track=forecast(bodies,[180,320,480][quality])[bodies.indexOf(b)]
   path.dispose()
   path.setAttribute('position',new T.Float32BufferAttribute(track,3))
   orbit.visible=true
   aim.position.copy(b);aim.visible=!move&&delta.length()>.02
   if(aim.visible){aim.setLength(delta.length()*3,.45,.26);aim.setDirection(delta.normalize())}
 }
 function end(commit){
   if(grab&&!commit)Object.assign(grab.b,grab.start)
   orbit.visible=aim.visible=false;grab=null
 }
 return {begin,drag,end,get moved(){return grab?.moved},get active(){return !!grab},get body(){return grab?.b},get initial(){return grab?.start}}
}

export function extraction(T,scene){
 let origin=null
 const path=new T.BufferGeometry()
 const line=new T.Line(path,new T.LineBasicMaterial({color:0xffe395,transparent:true,opacity:.93,depthTest:false}))
 line.visible=false;line.frustumCulled=false;line.renderOrder=8;scene.add(line)
 function start(n,e){
   if(n)origin={n,x:e.clientX,y:e.clientY,last:-Infinity}
 }
 function drag(e,bodies,east,north,radius,finish=false){
   if(!origin)return
   const {x,y,n}=origin,dx=e.clientX-x,dy=y-e.clientY
   const t=east.clone().multiplyScalar(dx).addScaledVector(north,dy)
   t.addScaledVector(n,-t.dot(n)).normalize()
   const speed=Math.min(1.95,Math.hypot(dx,dy)*4/Math.min(innerWidth,innerHeight))
   if(finish)return {speed,n,t,radius}
   if(performance.now()-origin.last<55)return
   origin.last=performance.now()
   const copy=bodies.map(b=>({...b}))
   if(!excavate(copy,n,t,speed,radius))return
   const tracks=forecast(copy,240),body=tracks.at(-1),home=tracks[1],points=[]
   for(let j=0;j<body.length;j+=3){
     points.push(body[j]-home[j]+bodies[1].x,body[j+1]-home[j+1]+bodies[1].y,body[j+2]-home[j+2]+bodies[1].z)
   }
   path.dispose();path.setAttribute('position',new T.Float32BufferAttribute(points,3))
   line.visible=true
   return speed
 }
 function clear(){origin=null;line.visible=false}
 return {start,drag,clear,get active(){return !!origin}}
}
