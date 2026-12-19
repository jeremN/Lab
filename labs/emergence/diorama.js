import {colors} from './nations.js'
import {W,H,N} from './basin.js'
const {abs,min,max,sin,cos,floor,PI}=Math
const noise=i=>{const n=sin(i*137.279)*31311.7;return n-floor(n)}
const position=i=>[i%W-W/2+.5,floor(i/W)-H/2+.5]
const paint=(a,layer,q)=>a.fire?0x48382a:a.flow||a.flood?0x42b6bb:layer===1?[0xdca964,0xe1d388,0x88c490,0x428e99][min(3,floor(a.wet*4))]:
 layer===2?a.id[2]>=0?0xc7653b:a.id[1]>=0?0xf9df94:a.id[0]>=0?0x5e9248:0xa69b75:
 a.land==='canal'?0x977150:a.land?0xe3bd81:q===3&&a.h>1.6?0xe3ede2:a.wet>.74?0x61a170:a.wet>.49?0x92b555:a.wet>.27?0xc0be62:0xd9b467
function serviceColor(w,a,layer){
 if(layer===7)return [0x44796c,0x88af79,0xdbbc65,0xcc7447,0xa23339][min(4,floor((a.dirt||0)*5))]
 if(layer===6)return [0xbc7843,0xe3c78d,0x6aacaa,0x28738e,0x253d6c][min(4,floor((a.rain??w.rain)*5))]
 if(a.border<0||a.border==null)return a.river?0x204356:0x435857
 const g=w.towns[a.border].grid
 return g.shortage||!g.freight?0xc65d43:min(...g.health)<60?0xe9b35f:0x59bf99
}
export function diorama(canvas,choose){
 const T=window.THREE
 let renderer
 try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{return flat(canvas,choose)}
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,250)
 const sun=new T.DirectionalLight(0xffedc4,2.1)
 sun.position.set(-19,30,17)
 scene.add(sun,new T.HemisphereLight(0xfff9eb,0x899778,1.57))
 const low=matchMedia('(pointer:coarse)').matches
 renderer.setPixelRatio(min(devicePixelRatio,low?1.45:1.75))
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 sun.castShadow=true;sun.shadow.mapSize.set(low?1024:2048,low?1024:2048)
 Object.assign(sun.shadow.camera,{left:-W,right:W,top:W,bottom:-W,near:.5,far:90})
 sun.shadow.normalBias=.026;sun.shadow.bias=-.0002
 const cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(1),leaf=new T.IcosahedronGeometry(1,0)
 const material=new T.MeshLambertMaterial(),water=new T.MeshStandardMaterial({roughness:.27,metalness:.18})
 const obj=new T.Object3D(),color=new T.Color(),groups=[]
 function batch(geometry,n,mat=material){
  const mesh=new T.InstancedMesh(geometry,mat,n)
  mesh.count=0;mesh.receiveShadow=true;mesh.castShadow=mat!==water
  mesh.frustumCulled=false;scene.add(mesh);groups.push(mesh)
  return mesh
 }
 const ground=batch(cube,N),blocks=batch(cube,Math.max(18000,N*16)),tops=batch(leaf,Math.max(4000,N*4)),stones=batch(stone,2000),stream=batch(cube,N,water)
 const ripples=batch(cube,N,water)
 const ray=new T.Raycaster(),pointers=new Map()
 const highlight=new T.Mesh(new T.RingGeometry(.58,.68,40),new T.MeshBasicMaterial({color:0xfff7a8,depthTest:false,transparent:true}))
 highlight.rotation.x=-PI/2;highlight.renderOrder=10;scene.add(highlight)
 let angle=.41,zoom=1,tx=0,tz=0,width,height,unit,drag,frame=0,previous=-1
 function render(){
  renderer.render(scene,camera)
 }
 function view(){
  width=innerWidth;height=innerHeight
  const portrait=width<676&&height>520
  if(canvas.clientWidth!==width||canvas.clientHeight!==height||canvas.width!==floor(width*renderer.getPixelRatio()))renderer.setSize(width,height,false)
  const spanX=abs(cos(angle))*W+abs(sin(angle))*H,spanY=abs(sin(angle))*W+abs(cos(angle))*H
  unit=min(width/(spanX+2),height*.77/(spanY*.74+6))*zoom
  const dx=width/(2*unit),dy=height/(2*unit),shift=portrait?min(1.7,dy*.075):1.24
  Object.assign(camera,{left:-dx,right:dx,bottom:-dy+shift,top:dy+shift})
  camera.position.set(tx+70*sin(angle),64,tz+70*cos(angle))
  camera.lookAt(tx,0,tz);camera.updateProjectionMatrix();render()
 }
 function put(mesh,c,x,y,z,w,h,d,yaw=0,roll=0,gain=1){
  if(mesh.count>=mesh.instanceMatrix.count)return
  obj.position.set(x,y,z);obj.rotation.set(0,yaw,roll,'YXZ')
  obj.scale.set(w,h,d);obj.updateMatrix()
  mesh.setMatrixAt(mesh.count,obj.matrix)
  mesh.setColorAt(mesh.count++,color.set(c).multiplyScalar(gain))
 }
 const box=(...args)=>put(blocks,...args)
 function cottage(x,y,z,academy){
  const roof=academy?0x336d73:0xb74a2e,s=academy?1.22:.86
  box(0xe4c695,x,y+.31*s,z,.89*s,.62*s,.86*s)
  for(const a of [-1,1]){
   box(roof,x+a*.25*s,y+.8*s,z,.68*s,.12*s,1.05*s,0,-a*.59)
   box(0x563e32,x+a*.27*s,y+.39*s,z+.44*s,.17*s,.21*s,.04)
   box(0xffdf8d,x+a*.27*s,y+.41*s,z+.469*s,.1*s,.12*s,.02)
  }
  box(0x784c32,x,y+.21*s,z+.44*s,.21*s,.42*s,.05)
  box(0x895440,x+.25*s,y+.92*s,z-.23*s,.14,.51,.16)
  if(academy){
   box(0xf6e2b9,x,y+1.23,z,.41,.69,.41)
   for(let j=0;j<4;j++)box(roof,x,y+1.6+j*.11,z,.58-j*.14,.12,.58-j*.14)
   box(0xf6bc42,x,y+2.12,z,.1,.25,.1)
  }
 }
 function update(w,layer,selected){
  const walking=[],animate=previous>=0&&w.turn===previous+1&&!matchMedia('(prefers-reduced-motion: reduce)').matches
  previous=w.turn
  groups.forEach(m=>m.count=0)
  const season=w.turn?(w.turn+3)%4:0
  w.cells.forEach((a,i)=>{
   const [x,z]=position(i),j=noise(i+1),y=a.h
   const c=layer>=5?serviceColor(w,a,layer):layer===3&&a.border>=0?colors[a.border]:layer===4?new T.Color(0xe4c98e).lerp(new T.Color(0x278291),a.table):paint(a,layer,season)
   put(ground,0xa27b51,x,(y-1.42)/2,z,1.002,y+1.42,1.002,0,0,.8+.18*j)
   box(c,x,y+.055,z,1,.11,1,0,0,.89+.18*j)
   if(a.flow||a.flood){
    const l=a.flood?.19:.14+min(1,a.flow)*.17
    put(stream,a.ocean?0x207da1:a.flood?0x80bac1:0x239db7,x,y+l-.13,z,1.005,.35,1.005,0,0,.75+.42*j)
    put(ripples,0xc0fff2,x+.48*j-.24,y+l+.055,z+j*.34-.17,.048,.02,.28)
   }
   if(!layer&&(a.land==='school'||a.land==='house'))cottage(x,y+.11,z,a.land==='school')
   if(!layer&&a.land==='field')for(let u=-2;u<=2;u++)box(season===3?0xab8957:season===1?0xe4ae43:0xd0ce58,x+u*.19,y+.18,z,.14,.19,.91)
   if(layer)return
   if(a.path&&!a.land)box(0xba9560,x,y+.12,z,.63,.03,.63)
   if(a.land==='site'||a.ruin)for(const d of [-1,1])box(0x91826a,x+d*.34,y+.2,z,.17,a.ruin?.45:a.stage*.3,.8)
   if(a.land==='school'&&a.owner!==undefined)box(colors[a.owner],x+.21,y+2.18,z,.45,.25,.07)
   if(a.fish>3&&j>.72)put(stones,0xb9eddb,x,y+.36,z,.24,.074,.09,j*3)
   if(a.tree){
    const s=.68+.62*j
    box(0x6a4830,x,y+.51*s,z,.14*s,s,.15*s)
    for(let b=0;b<3;b++){
     const tint=season===2?[0xb35621,0xd58432,0xc1aa3e]:season===3?[0x356856,0x668a6b,0xc6d8bc]:[0x306842,0x488447,0x79a443]
     put(tops,tint[b],x+.15*s*cos(b*2),y+s*(.84+.32*b),z+.14*s*sin(b*2),s*(.55-b*.061),s*.61,s*(.52-b*.06),j*7,.16,.8+.29*j)
    }
   }else if(!a.land&&!a.flow&&!a.flood&&!a.fire){
    if(j>.92)put(stones,0x9c9885,x,y+.15,z,.39,.38,.28,j*6)
    if(a.id[0]>=0)for(let k=0;k<3;k++)box(0x718c39,x-.37+k*.1,y+.18,z-.29,.059,.11+w.lines[a.id[0]].water*.19,.074,0,(k-1)*.34)
    if(a.id[0]>=0&&j<.3)put(tops,j>.15?0xf8e593:0xf7a876,x-.3,y+.33,z-.29,.1,.086,.1)
   }
   if(a.fire)for(let k=0;k<3;k++)put(tops,k?0xffbe38:0xec5b21,x+.2*sin(k*3),y+.34+k*.23,z,.31,.52,.27,0,j*.63)
   for(const k of [1,2])if(a.id[k]>=0){
    const t=w.lines[a.id[k]],s=.75+.52*t.roam,u=x+(k===1?-.22:.26),v=z+.23
    const first=blocks.count
    const fur=k===1?(t.water<.45?0xd4a365:t.water>.58?0xb7d2ca:0xfff1cc):(t.water<.44?0x743632:t.water>.58?0x883b19:0xd7511b)
    box(fur,u,y+.29,v,.32*s,.23*s,.22*s)
    box(fur,u+.14,y+.41,v,.19,.2,.2)
    for(const side of [-1,1]){
     box(0x473326,u+.2,y+.43,v+side*.1,.058,.05,.03)
     box(fur,u+.1,y+.53,v+side*.065,.067,k===1?.26*s:.1,.063,0,.22)
     box(0x725336,u-.07,y+.17,v+side*.077,.084,.13,.06)
    }
    if(k===2)box(fur,u-.24,y+.34,v,.26,.115,.1,0,-.4)
    if(t.parent>=0)box(t.water>.5?0x53787b:0xaf6525,u-.04,y+.415,v,.087,.044,.18)
    const start=w.motion?.[3*i+k]
    if(animate&&start!==undefined){
     const [a,b]=position(start)
     for(let j=first;j<blocks.count;j++){
      const n=j*16+12,m=blocks.instanceMatrix.array
      walking.push([n,m[n],m[n+1],m[n+2],a-x,w.cells[start].h-y,b-z])
     }
    }
   }
  })
  if(w.recovery&&layer===5){
   for(const link of w.links){
    const from=w.towns[link.a],to=w.towns[link.b]
    if(!from.people||!to.people)continue
    const [x,z]=position(from.home),[u,v]=position(to.home)
    const open=link.trust>=55&&link.policy>=0&&min(from.grid.freight,to.grid.freight)>0
    const count=Math.ceil(Math.hypot(u-x,v-z)*1.5)
    for(let i=1;i<count;i++){
     if(!open&&i%3)continue
     const f=i/count
     box(open?0xfef1bc:0xb39b90,x+(u-x)*f,4.35,z+(v-z)*f,.36,.15,.36)
    }
   }
   for(const t of w.towns){
    const [x,z]=position(t.home)
    box(0x263531,x,4.4,z,3,.32,2.4)
    t.grid.health.forEach((value,i)=>{
     const h=.2+value*.028
     box([0x66ccfa,0xffdb40,0xffffff][i],x+(i-1)*.86,4.55+h/2,z,.65,h,1)
    })
   }
  }
  if(!layer&&w.towns)for(const v of w.towns)for(const p of v.workers.slice(0,v.people)){
   const [x,z]=position(p.i),y=w.cells[p.i].h+.26+(w.cells[p.i].flow?.28:0)
   const first=blocks.count
   box([0xffc42c,0x3070bb,0xb0392a,0x663477][p.job],x,y,z,.27,.39,.29)
   box(0xeeb887,x,y+.3,z,.23,.23,.24)
   box(colors[w.towns.indexOf(v)],x,y+.46,z,.34,.12,.34)
   if(animate&&p.from!==undefined){
    const [u,b]=position(p.from)
    for(let j=first;j<blocks.count;j++){
     const n=j*16+12,m=blocks.instanceMatrix.array
     walking.push([n,m[n],m[n+1],m[n+2],u-x,w.cells[p.from].h-w.cells[p.i].h,b-z])
    }
   }
  }
  for(const mesh of groups){
   mesh.instanceMatrix.needsUpdate=true
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
   mesh.boundingSphere=null
  }
  highlight.visible=selected>=0
  if(highlight.visible){
   const [x,z]=position(selected);highlight.position.set(x,w.cells[selected].h+.26,z)
  }
  cancelAnimationFrame(frame)
  const start=performance.now()
  function hop(now){
   const f=min(1,max(0,(now-start)/340)),m=blocks.instanceMatrix.array
   for(const [n,x,y,z,dx,dy,dz] of walking){
    m[n]=x+(1-f)*dx;m[n+1]=y+(1-f)*dy+.38*sin(f*PI);m[n+2]=z+(1-f)*dz
   }
   blocks.instanceMatrix.needsUpdate=true
   render()
   if(f<1)frame=requestAnimationFrame(hop)
  }
  frame=requestAnimationFrame(walking.length?hop:render)
 }
 const dist=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
  if(pointers.size>=2)return
  canvas.setPointerCapture(e.pointerId)
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  drag={x:e.clientX,y:e.clientY,tx,tz,zoom,span:pointers.size>1?dist():0,moved:pointers.size>1}
 }
 canvas.onpointermove=e=>{
  if(!pointers.has(e.pointerId)||!drag)return
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  if(pointers.size>1){zoom=max(.7,min(5,drag.zoom*dist()/max(1,drag.span)));view();return}
  const x=(e.clientX-drag.x)/unit,y=(e.clientY-drag.y)/unit/.675
  if(Math.hypot(x,y)*unit>6)drag.moved=true
  if(drag.moved){
   tx=max(-W/2,min(W/2,drag.tx-x*cos(angle)-y*sin(angle)))
   tz=max(-H/2,min(H/2,drag.tz+x*sin(angle)-y*cos(angle)));view()
  }
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
  if(!pointers.delete(e.pointerId))return
  if(e.type==='pointerup'&&drag&&!drag.moved){
   ray.setFromCamera({x:e.clientX*2/width-1,y:1-e.clientY*2/height},camera)
   const hit=ray.intersectObject(ground,false)[0]
   if(hit)choose(hit.instanceId)
  }
  const point=pointers.values().next().value
  drag=point?{...point,tx,tz,zoom,span:0,moved:true}:null
 }
 addEventListener('blur',()=>{pointers.clear();drag=null})
 function move(action){
  if(action==='fit'){tx=tz=0;zoom=1;angle=.41}
  if(action==='spin')angle+=PI/2
  if(action.startsWith('zoom'))zoom=max(.7,min(5,zoom*(action==='zoomIn'?1.3:1/1.3)))
  view()
 }
 canvas.onwheel=e=>{e.preventDefault();move(e.deltaY<0?'zoomIn':'zoomOut')}
 addEventListener('resize',view);view()
 return {update,move,focus(i){
  if(innerWidth>=676||innerHeight<=520)return
  const [x,z]=position(i),offset=(innerHeight*.19)/unit
  tx=x+offset*sin(angle);tz=z+offset*cos(angle);view()
 }}
}
function flat(old,choose){
 const canvas=old.cloneNode();old.replaceWith(canvas)
 document.getElementById('camera').hidden=true
 const c=canvas.getContext('2d')
 let s,x,y,draw=()=>{}
 function resize(){
  canvas.width=innerWidth;canvas.height=innerHeight
  s=min(innerWidth/W,innerHeight*.63/H);x=(innerWidth-W*s)/2;y=(innerHeight-H*s)/2;draw()
 }
 canvas.onclick=e=>{
  const u=floor((e.clientX-x)/s),v=floor((e.clientY-y)/s)
  if(u>=0&&u<W&&v>=0&&v<H)choose(v*W+u)
 }
 addEventListener('resize',resize);resize()
 return {move(){},update(w,layer,selected){
  draw=()=>w.cells.forEach((a,i)=>{
   const u=x+i%W*s,v=y+floor(i/W)*s
   c.fillStyle='#'+(layer>=5?serviceColor(w,a,layer):paint(a,layer,w.turn?(w.turn+3)%4:0)).toString(16).padStart(6,'0')
   c.fillRect(u,v,s+1,s+1)
   c.fillStyle='#16392c';c.font=(s*.77)+'px serif'
   c.fillText(a.fire?'▲':a.land&&a.land!=='canal'?'⌂':a.tree?'♠':a.id[2]>=0?'◆':a.id[1]>=0?'●':'',u,v+s*.8)
   if(i===selected){c.strokeStyle='#fff';c.strokeRect(u,v,s,s)}
  });draw()
 }}
}
