import {reflexes,stretchPose,tailWave} from './instinct.js?v=43'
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
uniform float edge,closeEye,yawn,wash,focus,lid;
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
   float curve=closeEye*(3.-.063*e.x*e.x);
   float d=length(vec2(e.x,(e.y-lid*curve)/max(.16,1.-lid)));
   if(lid>.8){
    if(abs(e.x)<10.&&abs(e.y-curve)<1.9)c=tabby?vec3(.22,.1,.05):iris;
   }else if(d<12.){
    vec3 core=fur==0?coat:vec3(.14,.08,.065);
    c=mix(core,iris,smoothstep(8.4+focus,9.5+focus,d));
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
 for(const key of ['lid','edge','coat','iris','band','fur','closeEye','wash','yawn','focus'])uniforms[key]=gl.getUniformLocation(program,key)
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
  const {suspended=0,hunt=0,world=0}=o
  const loaf=gesture==='loaf'?pulse:0
  const belly=gesture==='belly'?pulse:0
  const nuzzle=gesture==='nuzzle'?pulse:0
  const touch=gesture==='boop'?pulse:0
  const lick=gesture==='lick'?pulse:0
  const tap=gesture==='spar'?swat:0
  const tuck=max(o.sleep,o.curl,.79*loaf),low=max(o.eat,.52*hunt,belly)*(1-tuck)
  const extension=stretchPose(o.progress??0)
  const bow=extension.bow*(1-tuck)
  const reachForward=extension.reach*(1-tuck)
  const liftHead=extension.lift*(1-tuck)
  const pet=o.physical
  const lean=clamp(suspended,0,1)
  const grounding=1-max(tuck,low,lean)
  const pressChin=pet.chin*grounding
  const cheek=pet.cheek*grounding
  const crown=pet.ear*grounding
  const rub=pet.back*grounding
  const landing=pet.impact
  const settle=landing*22
  const slide=cheek*14+pet.side*4
  const purr=pet.comfort*.55*sin(t*31)
  const drop=clamp(-pet.vy/620,0,1)*lean
  const drift=pet.lag*lean
  const sway=follow('sway',o.gaze,9)
  const stand=max(o.stance,extension.up)*(1-tuck)*(1-low),run=min(stand,o.running)
  const micro=reflexes(state,t,dt,o.gaze,max(run,lean,low,pulse,extension.up),tuck,o.pal,o.trait)
  const paws=[pawPosition(phase,true,-1,pace),pawPosition(phase,true,1,pace)]
  const shoulder=paws.map(p=>run*(p.lift*.24-1.6))
  const shrug=(shoulder[0]+shoulder[1])*.5
  const wash=gesture==='wash'||gesture==='lick'?pulse:0,itch=gesture==='itch'?pulse:0
  const grab=gesture==='grab'?pulse:0,chin=gesture==='chin'?pulse:0
  const dir=-o.turn
  // Keep the pelvis behind the shoulders during a change of heading.
  function follow(key,target,speed){
   const prev=state[key]??target
   return state[key]=mix(prev,target,1-Math.exp(-dt*speed))
  }
  const yaw=follow('body',dir*(.91+.58*stand+.25*tuck-.24*lean-(o.duo?.82*extension.up:0)),11)
  const pivot=clamp(abs(yaw-(state.lastYaw??yaw))/max(dt,.001)*.13,0,1)*stand
  const swing=sin(phase-.45)*run
  const pelvis=4.2*swing+3*sin(phase*2)*run*pace
  const hips=follow('hips',yaw,7)
  const curve=clamp((hips-yaw)*13,-9,9)
  const arch=sin(phase*2+.6)*run*(2+5*pace)
  const shift=sin(phase+.42)*run*3.4
  const look=follow('head',clamp(.39*dir+.37*o.gaze+.09*run*dir,-.79,.79),16)
  const cs=cos(yaw),sn=sin(yaw)
  const bob=sin(2*phase)*run*2.7
  const breathe=1.45*micro.inhale
  const headY=pressChin*12-crown*9-settle+rub*4+purr+shrug*.42-36*bow+13*liftHead-2.6*micro.sniff+mix(133-43*stand+breathe+bob,43+o.eat*sin(t*12)*3,max(tuck,low))-wash*14+chin*9+loaf*17+nuzzle*7+lean*28+(o.pal?4:-4)*touch+(o.pal?20:5)*lick
  const headZ=27+8*bow+2*micro.sniff+39*stand+36*low+12*tuck-lean*17+nuzzle*12+touch*17+lick*14
  const nod=-.32*pressChin+.12*crown+.17*landing+.13*bow-.18*liftHead+.075*micro.sniff-.82*belly-.2*lean+.14*o.dy+.46*low+.24*wash-.21*chin
  const tilt=-cheek*.26-.1*pet.side+.09*drift+dir*(touch*.14+lick*.11)+belly*dir*(1.03+.14*sin(t*4))+.16*lean*sin(t*4)+.22*nuzzle*sin(6*t)+.06*swing+.035*dir+.04*micro.drift+.065*micro.reflex*(state.direction??0)+.13*happy*sin(6*t)+.2*wash*sin(8*t)+.35*tuck
  const cl=cos(look),sl=sin(look),ct=cos(tilt),st=sin(tilt),cn=cos(nod),nn=sin(nod)
  // Keep the contact map tied to the skeleton, not the deformed skin.
  pet.hx=sn*headZ
  pet.hy=headY-pressChin*12+crown*9
  pet.bx=-sn*(24+stand*11);pet.by=69+23*stand
  function head(x,y,z,a,b,c,id){
   const h=y*cn-z*nn,d=y*nn+z*cn
   const w=x*ct-h*st,v=x*st+h*ct
   point(slide+sn*headZ+w*cl+d*sl,headY+v,cs*headZ+d*cl-w*sl,x,y,z,
    a*cl+c*sl,b,c*cl-a*sl,id)
  }
  triangles(mesh.head)
  for(const [x,y,z] of mesh.head.v)head(x,y,z,x/44,y/39,z/40,1)
  for(const s of [-1,1]){
   const angle=follow('ear'+s,.19*crown+.2*max(0,s*pet.side)+.12*pet.brush+.18*belly+.13*happy+.21*tuck+.12*max(0,s*sway)
     +micro.ear(s)-.045*hunt+.075*bow,35)
   const swivel=-.32*crown-.23*pet.brush+.18*s*sway*(1-tuck)+.17*micro.ear(s)-.14*happy
   triangles(mesh.ear)
   for(const [x,y,z] of mesh.ear.v){
    const shift=max(0,y-18)
    head(s*(x+shift*sin(angle)),y-shift*(1-cos(angle)*cos(swivel)),z+shift*sin(swivel),s*(x-24)/max(5,22-.26*y),y/70,z/20,2)
   }
  }
  function body(x,y,z,a,b,c,nx,ny,nz,id){
   const neck=clamp((y-58)/65,0,1)
   point(slide*neck+cs*x+sn*z,y,cs*z-sn*x,a,b,c,cs*nx+sn*nz,ny,cs*nz-sn*nx,id)
  }
  triangles(mesh.body)
  for(let i=0;i<mesh.body.v.length;i++){
   const [x,y,z]=mesh.body.v[i],[X,Y,Z]=mesh.body.walk[i]
   const f=Math.floor(i/28)/10,k=clamp((f-.36)*1.6,0,1)
   const flank=sin(i*PI/14)
   const blade=mix(shoulder[0],shoulder[1],.5+.5*flank)*max(0,1-abs(f-.7)*4)
   const ridge=rub*max(0,1-Math.abs(f-.4)*2.1)**2
   const response=ridge*15+(pressChin*8-crown*6)*k-settle*(.62+.38*k)*min(1,f*4)
   const arc=response+bow*(11-52*k)+liftHead*(16*k-5)
   const h=arc+blade+mix(y,Y,stand)+(breathe+bob)*k+arch*sin(PI*f)+lean*(48-20*k)
   const lateral=(1-f)*(pelvis+curve)-f*shift
   const roll=sin(phase+f*PI)*run*3*sin(i*PI/14)
   const back=mix(z,Z,stand)+9*bow*k
   const a=(i%28)*PI/14
   const chest=sin(PI*f)*(micro.inhale+3.4*landing+1.6*ridge)
   body(mix(x,X,stand)+lateral+flank*chest,mix(h+roll,2+.52*y+4*sin(f*PI)+chest*1.6,max(low,tuck))-wash*10*k,
    back+36*low*k+12*tuck*k-lean*17*k,f,-cos(a),sin(a),sin(a),-cos(a)*stand+2*f-1,cos(a)*(1-stand),3)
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
  const hipY=41+5*rub-settle*.6+25*stand+11*bow-5*liftHead-15*max(tuck,low)+lean*28,hipZ=-20-25*stand
  for(const s of [-1,1])for(const front of [true,false]){
   const gait=front?paws[s<0?0:1]:pawPosition(phase,false,s,pace)
   const hit=front?(s===side?swat:0):0
   const reach=front?max(grab*(.9+.1*sin(t*11+s)),s<0&&gesture!=='lick'?wash:0):0
   const scratch=!front&&s>0?itch:0
   const x=s*(front?14:22)+s*(drop*5+landing*3)-s*6*tuck+s*6*lean+(front?-shift:pelvis+curve)*.55
   const y=(front?78-settle*.84-crown*4+pressChin*3-10*stand-39*max(tuck,low)+lean*28+shoulder[s<0?0:1]-32*bow+8*liftHead:hipY)+s*3*swing*(front?-1:1)
   const z=front?19+18*stand+13*low+7*bow:hipZ
   const stretchStep=front?reachForward*(1-reachForward)*4*max(0,s*sin(PI*o.progress*5)):0
   const press=front?max(0,s*sin(t*9.5))*max(happy,pet.comfort)*(1-stand)*(1-tuck)*(1-grab)*(1-lean)*(1-touch)*(1-lick):0
   const lift=8*stretchStep+5*press+belly*(front?69+s*8*sin(t*6):54+s*10*cos(t*5))+reach*(92+5*sin(t*12))+scratch*(102+9*sin(t*23))+hit*44+tap*(o.pal?31:22)
   // Reposition alternate feet on a pivot instead of spinning all four.
   const step=sin(4.5*yaw+(front?0:PI))
   const raised=max(0,s*step)*pivot
   const footY=10+gait.lift*run+lift+raised*13+7*tuck+lean*(front?13:0)*(1-drop)
   const footZ=z-belly*(front?18:37)+(front?9+(67+6*s*dir)*reachForward+4*press:24*(1-stand))+hit*39+tap*31+reach*39+scratch*15-gait.x*run+lean*(sin(t*5+s)*5+(front?6:-11))-drift*dir*(front?20:28)+drop*(front?8:-6)-tuck*13
   // Cache ground contact in world coordinates during a pivot. Release
   // on lift or if the next step would overextend the wrist.
   const key=(front?'wrist':'heel')+s
   const goalX=world+x*cs+footZ*sn,goalZ=footZ*cs-x*sn
   const plant=state[key]
   const grounded=footY<12&&raised<.24&&(pivot>.08||run>.25)
   const d=plant?hypot(plant.x-goalX,plant.z-goalZ):0
   // Hold planted feet in ground space. Yield progressively at full extension.
   const lock=grounded&&plant?clamp((23-d)/10,0,1):0
   const px=mix(goalX,plant?.x??goalX,lock),pz=mix(goalZ,plant?.z??goalZ,lock)
   state[key]={x:px,z:pz}
   const footX=(px-world)*cs-pz*sn
   const ankleZ=(px-world)*sn+pz*cs
   const kneeY=(y+footY)*.5+5+belly*8
   const fold=Math.sqrt(max(0,1-((y-footY)**2+(z-ankleZ)**2)/4900))
   const kneeZ=(z+ankleZ)*.5+(front?-9:9)*landing+belly*(front?6:-9)+(front?-12:19)*stand*fold+lift*.11
   const thigh=front?13:21-5*stand
   bone(x,y,z,kneeY-y,kneeZ-z,thigh)
   bone(mix(x,footX,.55),kneeY,kneeZ,footY-kneeY,ankleZ-kneeZ,11)
   const flex=clamp(gait.x/22,-1,1)*gait.lift*run*.23
   bone(footX,footY,ankleZ,-flex,6+3*reachForward*front,11,10,7)
  }
  state.lastYaw=yaw
  // Sweep a tapered tube along the tail. The tip tracks the turn last.
  const baseZ=hipZ-19
  let x=sn*baseZ+cs*pelvis,y=hipY-15+18*stand+lean*19,z=cs*baseZ-sn*pelvis
  const trail=follow('tail',hips,5)
  const turnArc=cos(yaw)*stand
  // Propagate the flick from base to tip with a lag at each joint.
  const flick=.65*rub+.72*pet.brush+.38*pet.comfort-.45*drop+micro.tip*.88+.35*happy+.32*hunt+.18*bow
  const wave=tailWave(state,dt,flick)
  for(let i=0;i<=26;i++){
   const k=i/26
   const curlTip=wave[i]*k*k
   const quiet=1-.86*tuck
   const a=drift*k*.72+curlTip*.58+mix(yaw,trail,k)+turnArc*k*1.25+.18*quiet*k*sin(t*1.64-3*k)+(5.55-3.8*loaf)*k*tuck+.19*run*sin(phase-k*3)
   const b=curlTip+.3*bow+.36*rub+mix(-.57+.91*k,.42+1.75*k,stand)+.16*quiet*k*sin(t*2.31-4*k)-.55*pace*run-.08*lean-.94*turnArc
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
  const closed=tuck>.5&&loaf<.1
  const squint=max(pet.comfort*1.35,landing*1.5,closed||blink?1:0,happy*2.2,chin*2,wash*2,bow*1.45,gesture==='yawn'?pulse*1.6:0)
  const lid=max(micro.blink,follow('lid',min(1,squint),24))
  gl.uniform1f(uniforms.lid,lid)
  gl.uniform1f(uniforms.closeEye,closed?-1:1)
  gl.uniform1f(uniforms.focus,follow('focus',1.45*hunt+.45*lean,13))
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
