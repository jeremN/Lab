import mesh from './mesh.js'
import {pawPosition} from './gait.js?v=13'
const {sin,cos,PI,abs,max,min,hypot}=Math
const mix=(a,b,t)=>a+(b-a)*t
const clamp=(v,l,h)=>max(l,min(h,v))
const vertex=`#version 300 es
layout(location=0) in vec3 point;
layout(location=1) in vec3 coord;
layout(location=2) in vec3 inflate;
layout(location=3) in float part;
uniform float edge;
out vec3 p;
flat out int id;
void main(){
 vec3 q=point+inflate*edge;
 gl_Position=vec4(q.x/200.,(q.y-104.)/136.,-q.z/300.,1.);
 p=coord;id=int(part);
}`
const fragment=`#version 300 es
precision highp float;
in vec3 p;
flat in int id;
uniform vec3 coat,iris,band;
uniform float edge,closeEye,yawn,wash;
uniform int fur;
out vec4 color;
void main(){
 if(edge>0.){
  color=vec4(fur==5?vec3(.69,.68,.65):vec3(1.,1.,.98),1.);return;
 }
 vec3 c=coat;
 bool tabby=fur==1||fur==2;
 vec3 stripe=fur==2?vec3(.34,.34,.39):vec3(.82,.39,.11);
 if(id==1){
  float x=abs(p.x),y=p.y;
  if(fur==3&&length(vec2(x*.74,y+8.))<29.)c=vec3(.41,.28,.24);
  if(fur==4&&p.x+.35*y<-6.)c=vec3(.89,.43,.18);
  if(tabby&&p.z>0.){
   if(y>13.&&y<34.&&x<21.&&abs(mod(x-.16*y+7.,10.)-5.)<(y-13.)*.18)c=stripe;
   if(x>30.&&x<44.&&abs(abs(y-.27*(x-30.)+6.)-4.)<(x-30.)*.21)c=stripe;
  }
  if(p.z>17.){
   vec2 e=vec2(x-18.,y+6.);
   float d=length(e);
   if(closeEye>.5){
    if(tabby)c=coat;
    if(abs(e.x)<9.&&abs(e.y-(closeEye>1.5?-1.:1.)*(3.-.063*e.x*e.x))<1.85)c=tabby?vec3(.22,.1,.05):iris;
   }else if(d<12.){
    vec3 core=fur==0?coat:vec3(.14,.08,.065);
    c=mix(core,iris,smoothstep(8.7,9.8,d));
   }
   if(yawn>.05&&length(vec2(x,(y+26.)*.85))<8.*yawn)c=vec3(.36,.1,.17);
   if(wash>.1&&x<4.&&y< -28.)c=vec3(1.,.54,.56);
  }
 }else if(id==2){
  if(fur==3)c=vec3(.36,.24,.21);
  if(fur==4&&p.x<0.)c=vec3(.9,.44,.17);
 }else if(id==3){
  if(tabby&&p.y>-.6&&p.x>.12&&p.x<.61){
   float t=p.x*3.+.16*p.y*p.y;
   if(abs(fract(t*2.35)-.5)<.2*(p.y+.6))c=stripe;
  }
  if(fur==4&&sin(10.*p.x+2.*p.y)+p.z>.85)c=vec3(.86,.42,.18);
 }else if(id==4){
  if(tabby&&fract(p.x*6.)<.31)c=stripe;
  if(fur==3||fur==4)c=vec3(.35,.22,.2);
 }else if(id==5)c=band;
 else if(id==6)c=vec3(1.,.73,.11);
 else if(id==7&&fur==3)c=vec3(.41,.28,.24);
 color=vec4(c,1.);
}`
const rgb=hex=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16)/255)
const states=[{},{}]
export function makeVolume(){
 const canvas=document.createElement('canvas')
 const scale=devicePixelRatio>1.3?1.5:1
 canvas.width=400*scale;canvas.height=272*scale
 const gl=canvas.getContext('webgl2',{alpha:true,antialias:true,depth:true})
 if(!gl)return null
 const program=gl.createProgram()
 for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const shader=gl.createShader(kind)
  gl.shaderSource(shader,src);gl.compileShader(shader)
  if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(shader))
  gl.attachShader(program,shader)
 }
 gl.linkProgram(program)
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program))
 gl.useProgram(program);gl.enable(gl.DEPTH_TEST)
 const uniforms={}
 for(const key of ['edge','coat','iris','band','fur','closeEye','wash','yawn'])uniforms[key]=gl.getUniformLocation(program,key)
 const vertices=new Float32Array(16000*10),faces=new Uint16Array(96000)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
 for(let i=0;i<4;i++){
  gl.enableVertexAttribArray(i)
  gl.vertexAttribPointer(i,i===3?1:3,gl.FLOAT,false,40,i*12)
 }
 let count,index
 function point(x,y,z,a,b,c,nx,ny,nz,id){
  const i=count++*10
  vertices[i]=x;vertices[i+1]=y;vertices[i+2]=z
  vertices[i+3]=a;vertices[i+4]=b;vertices[i+5]=c
  vertices[i+6]=nx;vertices[i+7]=ny;vertices[i+8]=nz;vertices[i+9]=id
 }
 function triangles(m){
  for(const [a,b,c] of m.f){
   faces[index++]=count+a;faces[index++]=count+b;faces[index++]=count+c
  }
 }
 const ring=12
 const circle=Array.from({length:ring},(_,i)=>[cos(2*PI*i/ring),sin(2*PI*i/ring)])
 return function draw(ctx,o){
  if(gl.isContextLost())return false
  count=index=0
  const {time:t,phase,gesture,pulse,swat,happy,blink,pace,fur,coat,eyes,collar,wear,side}=o
  const state=states[o.pal?1:0]
  const dt=clamp(t-(state.t??t),0,.05);state.t=t
  const tuck=max(o.sleep,o.curl),low=max(o.eat,o.stretch)*(1-tuck)
  const stand=o.stance*(1-tuck)*(1-low),run=min(stand,o.running)
  const wash=gesture==='wash'?pulse:0,itch=gesture==='itch'?pulse:0
  const grab=gesture==='grab'?pulse:0,chin=gesture==='chin'?pulse:0
  const dir=-o.turn
  // Keep the pelvis behind the shoulders during a change of heading.
  function follow(key,target,speed){
   const prev=state[key]??target
   return state[key]=mix(prev,target,1-Math.exp(-dt*speed))
  }
  const yaw=follow('body',dir*(.91+.58*stand+.25*tuck),14)
  const look=follow('head',clamp(.39*dir+.37*o.gaze+.09*run*dir,-.79,.79),27)
  const cs=cos(yaw),sn=sin(yaw)
  const bob=sin(2*phase)*run*2
  const breathe=1.3*sin(2.7*t)
  const headY=mix(133-43*stand+breathe+bob,43+o.eat*sin(t*12)*3,max(tuck,low))-wash*14+chin*9
  const headZ=27+39*stand+36*low+12*tuck
  const nod=.14*o.dy+.46*low+.24*wash-.21*chin
  const tilt=.035*dir+.06*sin(2*t)+.13*happy*sin(6*t)+.2*wash*sin(8*t)+.35*tuck
  const cl=cos(look),sl=sin(look),ct=cos(tilt),st=sin(tilt),cn=cos(nod),nn=sin(nod)
  function head(x,y,z,a,b,c,id){
   const h=y*cn-z*nn,d=y*nn+z*cn
   const w=x*ct-h*st,v=x*st+h*ct
   point(sn*headZ+w*cl+d*sl,headY+v,cs*headZ+d*cl-w*sl,x,y,z,
    a*cl+c*sl,b,c*cl-a*sl,id)
  }
  triangles(mesh.head)
  for(const [x,y,z] of mesh.head.v)head(x,y,z,x/44,y/39,z/40,1)
  for(const s of [-1,1]){
   const angle=.13*happy+.21*tuck+.16*max(0,sin(t*2.7+s))**28
   triangles(mesh.ear)
   for(const [x,y,z] of mesh.ear.v){
    const shift=max(0,y-18)
    head(s*(x+shift*sin(angle)),y-shift*(1-cos(angle)),z,s*(x-24)/max(5,22-.26*y),y/70,z/20,2)
   }
  }
  function body(x,y,z,a,b,c,nx,ny,nz,id){
   point(cs*x+sn*z,y,cs*z-sn*x,a,b,c,cs*nx+sn*nz,ny,cs*nz-sn*nx,id)
  }
  triangles(mesh.body)
  for(let i=0;i<mesh.body.v.length;i++){
   const [x,y,z]=mesh.body.v[i],[X,Y,Z]=mesh.body.walk[i]
   const f=Math.floor(i/28)/10,k=clamp((f-.36)*1.6,0,1)
   const h=mix(y,Y,stand)+(breathe+bob)*k
   const back=mix(z,Z,stand)
   const a=(i%28)*PI/14
   body(mix(x,X,stand),mix(h,2+.52*y+4*sin(f*PI),max(low,tuck))-wash*10*k,
    back+36*low*k+12*tuck*k,f,-cos(a),sin(a),sin(a),-cos(a)*stand+2*f-1,cos(a)*(1-stand),3)
  }
  // Joint ellipsoids oriented along the bone, in the sagittal plane.
  function bone(x,y,z,v,w,r,depth=r,id=0,cap=.82){
   const len=hypot(v,w)||1,cy=v/len,sz=w/len
   triangles(mesh.joint)
   for(const [a,b,c] of mesh.joint.v){
    const h=b*(len*.5+r*cap),d=c*depth
    body(x+a*r,y+v*.5+h*cy-d*sz,z+w*.5+h*sz+d*cy,a,b,c,a,b*cy-c*sz,b*sz+c*cy,id)
   }
  }
  const hipY=41+25*stand-15*max(tuck,low),hipZ=-20-25*stand
  for(const s of [-1,1])for(const front of [true,false]){
   const gait=pawPosition(phase,front,s,pace)
   const hit=front?(s===side?swat:0):0
   const reach=front?max(grab,s<0?wash:0):0
   const scratch=!front&&s>0?itch:0
   const x=s*(front?14:22)-s*5*tuck
   const y=front?78-10*stand-39*max(tuck,low):hipY
   const z=front?19+18*stand+13*low:hipZ
   const lift=reach*(92+5*sin(t*12))+scratch*(102+9*sin(t*23))+hit*44
   // Reposition alternate feet on a pivot instead of spinning all four.
   const last=state.lastYaw??yaw
   const pivot=clamp(abs(yaw-last)/max(dt,.001)*.13,0,1)
   const step=sin(PI*clamp((yaw+1.48)/2.96,0,1)*2)
   const raised=max(0,(front?s:-s)*step)*pivot
   const footY=10+gait.lift*run+lift+raised*13
   const footZ=z+(front?9+24*o.stretch:24*(1-stand))+hit*39+reach*39+scratch*15-gait.x*run
   // Cache ground contact in world coordinates during a pivot. Release
   // on lift or if the next step would overextend the wrist.
   const key=(front?'wrist':'heel')+s
   const goalX=x*cs+footZ*sn,goalZ=footZ*cs-x*sn
   const plant=state[key]
   if(!plant||pivot<.1||raised>.24||footY>12||hypot(plant.x-goalX,plant.z-goalZ)>15)
    state[key]={x:goalX,z:goalZ}
   const footX=state[key].x*cs-state[key].z*sn
   const ankleZ=state[key].x*sn+state[key].z*cs
   const kneeY=(y+footY)*.5+5
   const kneeZ=(z+ankleZ)*.5+(front?-6:13)*stand+lift*.11
   const thigh=front?13:21-5*stand
   bone(x,y,z,kneeY-y,kneeZ-z,thigh)
   bone(mix(x,footX,.55),kneeY,kneeZ,footY-kneeY,ankleZ-kneeZ,11)
   bone(footX,footY,ankleZ,0,6,11,10,7)
  }
  state.lastYaw=yaw
  // Sweep a tapered tube along the tail. The tip tracks the turn last.
  const baseZ=hipZ-19
  let x=sn*baseZ,y=hipY-15+18*stand,z=cs*baseZ
  const trail=follow('tail',yaw,5)
  for(let i=0;i<=26;i++){
   const k=i/26
   const a=mix(yaw,trail,k)+.22*k*sin(t*2-3*k)+4.4*k*tuck
   const b=mix(-.57+.91*k,.42+1.75*k,stand)+.19*k*sin(t*2.7-4*k)-.55*pace*run
   if(i){
    x-=sin(a)*cos(b)*4.9;y=max(9,y+sin(b)*4.9);z-=cos(a)*cos(b)*4.9
   }
   const radius=i===26?.1:i===25?4:11-6*k
   const base=count
   for(const [u,v] of circle){
    const nx=u*cos(a)+v*sin(a)*sin(b),ny=v*cos(b),nz=-u*sin(a)+v*cos(a)*sin(b)
    point(x+radius*nx,y+radius*ny,z+radius*nz,k,u,v,nx-(i===26?sin(a)*cos(b):0),ny+(i===26?sin(b):0),nz-(i===26?cos(a)*cos(b):0),4)
   }
   if(i)for(let j=0;j<ring;j++){
    const a=base+j,b=base+(j+1)%ring
    faces[index++]=a;faces[index++]=b;faces[index++]=a-ring
    faces[index++]=b;faces[index++]=b-ring;faces[index++]=a-ring
   }
  }
  if(wear!==3&&tuck<.55){
   bone(0,headY-35,headZ-5,1,0,33,32,5,.078)
   const size=wear===1?11:6
   if(wear===2)for(const s of [-1,1])bone(s*8,headY-41,headZ+26,0,1,8,7,5)
   bone(0,headY-42,headZ+26,0,1,size,size,wear?5:6)
  }
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW,0,count*10)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STREAM_DRAW,0,index)
  gl.uniform3fv(uniforms.coat,rgb(coat))
  gl.uniform3fv(uniforms.iris,rgb(eyes))
  gl.uniform3fv(uniforms.band,rgb(collar))
  gl.uniform1i(uniforms.fur,['black','ginger','grey','siam','tortie','snow'].indexOf(fur))
  gl.uniform1f(uniforms.closeEye,tuck>.5?2:(blink||happy>.3||chin>.2||wash>.15||o.stretch>.5||gesture==='yawn'&&pulse>.3?1:0))
  gl.uniform1f(uniforms.wash,wash)
  gl.uniform1f(uniforms.yawn,gesture==='yawn'?pulse:0)
  gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform1f(uniforms.edge,6)
  gl.drawElements(gl.TRIANGLES,index,gl.UNSIGNED_SHORT,0)
  gl.clear(gl.DEPTH_BUFFER_BIT)
  gl.uniform1f(uniforms.edge,0)
  gl.drawElements(gl.TRIANGLES,index,gl.UNSIGNED_SHORT,0)
  ctx.drawImage(canvas,-200,-240,400,272)
  return true
 }
}
