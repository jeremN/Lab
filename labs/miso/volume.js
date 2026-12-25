import {reflexes,poseBlend,tailWave} from './instinct.js?v=52'
import mesh from './mesh.js?v=52'
import {pawPosition,scapula,spine} from './gait.js?v=52'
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
   vec2 e=vec2(x-18.,y+2.);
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
 }else if(id==5){
  c=band*(.82+.18*p.z);
  if(p.y< -3.)c*=.68;
  if(p.y>3.)c=mix(c,vec3(1.),.29);
  if(abs(p.y)<.85&&abs(fract(p.x*9.)-.5)<.055)c*=.58;
 }else if(id==6){
  c=mix(vec3(.77,.36,.025),vec3(1.,.84,.24),smoothstep(-.8,.65,p.y));
  if(abs(p.y-.05)<.09)c=vec3(1.,.91,.54);
  if(length(p.xy-vec2(-.3,.46))<.2)c=vec3(1.,1.,.87);
  if(length(p.xy-vec2(0.,-.32))<.15||(abs(p.x)<.065&&p.y<-.32))c=vec3(.39,.17,.03);
 }else if(id==7||id==11){
  if(fur==3)c=vec3(.41,.28,.24);
  if(fur==0)c+=vec3(.026,.026,.032)*smoothstep(-6.,4.,p.y);
  if(p.y< -5.)c*=.86;
  if(id==11&&p.y< -6.){
   // Paired inner toes sit slightly ahead of the outer pair.
   vec2 q=vec2(abs(p.x),p.z);
   float toe=min(length(q-vec2(2.6,12.)),length(q-vec2(7.,8.6)));
   float pad=min(length((q-vec2(0.,2.))*vec2(.82,1.)),
                 length(q-vec2(3.1,-.4))+.65);
   float dist=min(toe-2.15,pad-4.1);
   vec3 leather=fur==3||fur==4?vec3(.69,.39,.39):vec3(1.,.57,.61);
   c=mix(c,leather*(.85+.15*smoothstep(-.2,1.7,-dist)),1.-smoothstep(-.45,.25,dist));
  }
  if(p.z>13.&&abs(abs(p.x)-3.7)<.68&&p.y<.5)c*=.65;
 }else if(id==8)c=vec3(1.,.77,.25);
 else if(id==9){
  c=band*(.82+.16*p.y+.12*p.z);
  if(abs(p.y+.32*p.x)<.11)c*=.74;
 }else if(id==10){
  // A soft edge on the folded thigh and the paw nearest the viewer.
  float rim=smoothstep(.5,.99,abs(p.z));
  if(fur==0)c+=vec3(.046,.046,.054)*rim;
  else c*=1.-.12*rim;
  if(tabby&&p.x<.49&&abs(p.z)<.62&&abs(p.x-.3-p.z*.08)<.047*(1.-abs(p.z)/.62))c=stripe;
 }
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
 let elevation=0,vertical=1
 function projectY(y,z){return vertical*y-elevation*z}
 function point(x,y,z,a,b,c,nx,ny,nz,id){
  const i=count++*10
  vertices[i]=x;vertices[i+1]=projectY(y,z);vertices[i+2]=elevation*y+vertical*z
  vertices[i+3]=a;vertices[i+4]=b;vertices[i+5]=c
  vertices[i+6]=nx;vertices[i+7]=projectY(ny,nz);vertices[i+8]=elevation*ny+vertical*nz;vertices[i+9]=id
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
  // Rotate both silhouettes and their normals about the ground plane.
  elevation=.19
  vertical=Math.sqrt(1-elevation*elevation)
  const {time:t,phase,gesture,pulse,swat,happy,blink,pace,fur,coat,eyes,collar,wear,side}=o
  const state=states[o.pal?1:0]
  const dt=clamp(t-(state.t??t),0,.05);state.t=t
  const {suspended=0,hunt=0,world=0}=o
  const dream=o.sleep**3*max(0,sin(1.34*t))**18
  const motion=poseBlend(state,dt,gesture,pulse,o.progress??1,side,swat)
  const {knead,loaf,belly,nuzzle,boop:touch,lick,itch,grab,chin,yawn}=motion
  const stalk=o.stalk||0
  const wiggle=stalk*sin(t*24)*6
  const tap=follow('tap',gesture==='spar'?swat:0,32)
  const tuck=max(o.sleep,o.curl,.79*loaf),low=max(o.eat,.26*hunt,belly)*(1-tuck)
  const extension=motion
  const stretchBeat=follow('stretchBeat',sin(PI*(o.progress??1)*5),23)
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
  const invite=nuzzle
  const slide=cheek*(16+4*sin(5*t))+pet.side*4+invite*12*sin(t*4)
  // Lick the wrist, sweep it past the ear, then bring it back to the muzzle.
  if(!motion.wash){
   state.washSide=(state.body??-o.turn)>0?-1:1
   state.washTime=0
  }
  state.washTime=(state.washTime??0)+dt
  const stroke=(state.washTime%1.38)/1.38
  const scrub=motion.wash*sin(PI*clamp((stroke-.19)/.77,0,1))**2
  const reachOut=motion.wash*sin(2*PI*stroke)
  const rhythm=7*t+.24*sin(2.4*t)
  const rock=knead*sin(rhythm)
  const washSide=state.washSide??1
  if(o.finger)state.finger=o.finger
  else if(!grab)state.finger=null
  const finger=state.finger
  const purr=pet.comfort*.55*sin(t*31)
  const drop=clamp(-pet.vy/620,0,1)*lean
  const drift=pet.lag*lean
  const sway=follow('sway',o.gaze,9)
  const stand=max(o.stance,extension.up,hunt*.94)*(1-tuck)*(1-low),run=min(stand,o.running)
  // The chest leads the rise. The hips and tail finish settling last.
  const haunch=follow('haunch',stand,13)
  const seated=follow('seated',tuck,12)
  const tailLift=follow('tailLift',haunch,9)
  const lower=clamp(haunch-stand,-.3,.3)
  const micro=reflexes(state,t,dt,o.gaze,max(run,lean,low,pulse,extension.up),tuck,o.pal,o.trait)
  const paws=[pawPosition(phase,true,-1,pace),pawPosition(phase,true,1,pace)]
  const rear=[pawPosition(phase,false,-1,pace),pawPosition(phase,false,1,pace)]
  const gather=clamp((paws[0].x+paws[1].x-rear[0].x-rear[1].x)/68,-1,1)
  const blades=paws.map((p,i)=>scapula(p,run,max(i?motion.right:motion.left,grab,(i?1:-1)===washSide?motion.wash:0)))
  const shoulder=blades.map((b,i)=>b.rise+rock*(i?1:-1)*6)
  const shrug=(shoulder[0]+shoulder[1])*.5
  const wash=max(motion.wash,lick)
  const dir=-o.turn
  // Keep the pelvis behind the shoulders during a change of heading.
  function follow(key,target,speed){
   const prev=state[key]??target
   return state[key]=mix(prev,target,1-Math.exp(-dt*speed))
  }
  const yaw=follow('body',dir*(.91-.12*(1-stand)+.58*stand+.25*tuck-.24*lean-(o.duo?.82*extension.up:0)),11)
  const pivot=clamp(abs(yaw-(state.lastYaw??yaw))/max(dt,.001)*.13,0,1)*stand
  const swing=sin(phase-.45)*run
  const pelvis=wiggle+4.2*swing+3*sin(phase*2)*run*pace
  const hips=follow('hips',yaw,7)
  const curve=clamp((hips-yaw)*13,-9,9)
  const vertebrae=Array.from({length:11},(_,i)=>spine(i/10,phase,run,pace,gather,curve))
  const extensionZ=vertebrae[10].along
  const shift=washSide*5*motion.wash+sin(phase+.42)*run*3.4+(motion.right-motion.left)*4+rock*4
  const look=follow('head',clamp(.39*dir+.37*o.gaze+.09*run*dir,-.79,.79),16)
  const cs=cos(yaw),sn=sin(yaw)
  const bob=sin(2*phase)*run*2.7
  const breathe=1.45*micro.inhale
  const headY=2*dream*sin(t*27)-scrub*9-knead*(9+2.6*cos(2*rhythm))+invite*5*sin(t*4)+pressChin*12-crown*9-settle+rub*4+purr+shrug*.42-36*bow+13*liftHead-2.6*micro.sniff+mix(133-43*stand+breathe+bob,43+o.eat*sin(t*12)*3,max(tuck,low))-wash*14+chin*9+loaf*11+nuzzle*7+lean*28+(o.pal?4:-4)*touch+(o.pal?20:5)*lick
  const headZ=28-stand+8*bow+2*micro.sniff+39*stand+extensionZ+36*low+12*tuck-lean*17+nuzzle*12+touch*17+lick*14
  const nod=-.088+.13*knead+.09*loaf-.32*pressChin+.12*crown+.17*landing+.13*bow-.18*liftHead+.075*micro.sniff-.82*belly-.2*lean+.14*o.dy+.46*low+.24*wash-.21*chin
  const tilt=-.24*scrub*washSide+.07*rock-cheek*.26-.1*pet.side+.09*drift+dir*(touch*.14+lick*.11)+belly*dir*(1.03+.14*sin(t*4))+.16*lean*sin(t*4)+.22*nuzzle*sin(6*t)+.06*swing+.035*dir+.04*micro.drift+.065*micro.reflex*(state.direction??0)+.13*happy*sin(6*t)+.2*wash*sin(8*t)+.35*seated-.26*loaf
  const cl=cos(look),sl=sin(look),ct=cos(tilt),st=sin(tilt),cn=cos(nod),nn=sin(nod)
  // Keep the contact map tied to the skeleton, not the deformed skin.
  pet.hx=sn*headZ
  pet.hy=projectY(headY-pressChin*12+crown*9,cs*headZ+31)
  pet.bx=-sn*(24+stand*11);pet.by=projectY(69+23*stand+vertebrae[4].up,-cs*(24+stand*11))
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
     +.24*dream*max(0,s*sin(t*28))+.23*scrub*max(0,s*washSide)+micro.ear(s)-.045*hunt+.075*bow,35)
   const swivel=-.32*crown-.23*pet.brush+.18*s*sway*(1-tuck)+.17*micro.ear(s)-.14*happy
   triangles(mesh.ear)
   for(const [x,y,z] of mesh.ear.v){
    const shift=max(0,y-18)
    head(s*(x+shift*sin(angle)+.035*shift),y-shift*.025-shift*(1-cos(angle)*cos(swivel)),z+shift*sin(swivel),s*(x-24)/max(5,22-.26*y),y/70,z/20,2)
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
   const segment=vertebrae[Math.floor(i/28)]
   const scap=blades[flank<0?0:1]
   const dorsal=max(0,-cos(i*PI/14))
   const ridgePos=(f-.7-scap.slide/170)/.24
   const muscle=max(0,1-ridgePos*ridgePos)**2*dorsal
   const blade=muscle*(scap.crest*(.6+abs(flank))+scap.rise*.55)
   const ridge=rub*max(0,1-Math.abs(f-.4)*2.1)**2
   const response=ridge*15+(pressChin*8-crown*6)*k-settle*(.62+.38*k)*min(1,f*4)
   const arc=sin(PI*f)*(bow*10+4*knead+3*stalk)+response+bow*(11-52*k)+liftHead*(16*k-5)
   const h=arc+blade+mix(y,Y,stand+lower*(1-k))+(breathe+bob)*k+segment.up+lean*(48-20*k)
   const lateral=bow*7*sin(PI*f)+segment.side+flank*muscle*scap.crest*.54+(1-f)*(pelvis+curve)-f*shift
   const roll=sin(phase+f*PI)*run*3*sin(i*PI/14)
   const back=mix(z+(1-k)*6,Z,stand+lower*(1-k))+9*bow*k+segment.along+muscle*scap.slide*.5
   const a=(i%28)*PI/14
   const chest=sin(PI*f)*(micro.inhale+3.4*landing+1.6*ridge)
   body(mix(x*1.07,X,stand)+lateral+flank*chest,mix(h+roll,2+.52*y+4*sin(f*PI)+chest*1.6,max(low,tuck))-wash*10*k,
    back+36*low*k+12*tuck*k-lean*17*k,f,-cos(a),sin(a),sin(a),-cos(a)*stand+2*f-1,cos(a)*(1-stand),3)
  }
  // Swept limb with a broad root, a flexible hock and a narrow ankle.
  function limb(joints){
   // Cut the corners of the bend without smoothing away the foot contact.
   const rows=[joints[0]]
   for(let j=1;j<joints.length-1;j++){
    const row=joints[j]
    for(const n of [j-1,j+1])rows.push(row.map((v,i)=>mix(v,joints[n][i],.23)))
   }
   rows.push(joints[joints.length-1])
   for(let j=0;j<rows.length;j++){
    const [x,y,z,r,d]=rows[j],base=count
    const prev=rows[max(0,j-1)],next=rows[min(rows.length-1,j+1)]
    const dy=prev[1]-next[1],dz=next[2]-prev[2],len=hypot(dy,dz)||1
    for(const [a,b] of circle){
     const ny=b*dz/len,nz=b*dy/len
     body(x+r*a,y+d*ny,z+d*nz,j/(rows.length-1),a,b,a,ny,nz,10)
    }
    if(j)join(base)
   }
  }
  function join(base){
   for(let j=0;j<ring;j++){
    const a=base+j,b=base+(j+1)%ring
    faces[index++]=a;faces[index++]=b;faces[index++]=a-ring
    faces[index++]=b;faces[index++]=b-ring;faces[index++]=a-ring
   }
  }
  const hipY=41+5*rub-settle*.6+25*haunch+11*bow-5*liftHead-15*max(tuck,low)+lean*28,hipZ=-20-25*haunch-extensionZ
  for(const s of [-1,1])for(const front of [true,false]){
   const gait=(front?paws:rear)[s<0?0:1]
   const hit=front?(s>0?motion.right:motion.left):0
   const reach=front?max(grab*(.9+.1*sin(t*11+s)),s===washSide?motion.wash:0):0
   const scratch=!front&&s>0?itch:0
   const x=s*(front?14:19)+s*(drop*5+landing*3)-s*6*tuck+s*6*lean+(front?-shift:pelvis+curve)*.55
   const y=(front?78-settle*.84-crown*4+pressChin*3-10*stand-39*max(tuck,low)+lean*28+shoulder[s<0?0:1]-32*bow+8*liftHead:hipY)+s*3*swing*(front?-1:1)
   // Keep the stride in world space independent of spinal shortening.
   const rootZ=front?19+18*stand+13*low+7*bow:-20-25*stand
   const z=front?rootZ+blades[s<0?0:1].slide+extensionZ:hipZ
   const stretchStep=front?reachForward*(1-reachForward)*4*max(0,s*stretchBeat):0
   const press=front?max(3.1*max(0,s*rock),max(0,s*sin(t*9.5))*max(happy,pet.comfort))*(1-stand)*(1-tuck)*(1-grab)*(1-lean)*(1-touch)*(1-lick):0
   const wipe=front&&s===washSide?scrub:0
   const catchFinger=front&&finger?grab:0
   const lift=wipe*39+8*stretchStep+5*press+belly*(front?69+s*8*sin(t*6):54+s*10*cos(t*5))+reach*(92+5*sin(t*12))+scratch*(102+9*sin(t*23))+hit*44+tap*(o.pal?31:22)
   // Reposition alternate feet on a pivot instead of spinning all four.
   const step=sin(4.5*yaw+(front?0:PI))
   const raised=max(0,s*step)*pivot
   const footY=mix(9+gait.lift*run+lift+raised*13+7*tuck+lean*(front?13:0)*(1-drop),clamp(((finger?.y??90)+elevation*(cs*headZ+46))/vertical,32,144)-9,catchFinger)
   const footZ=-wipe*22+rootZ+(front?6*knead-14*loaf:0)-belly*(front?18:37)+(front?9+7*(1-stand)+(67+6*s*dir)*reachForward+4*press:24*(1-stand))+hit*39+tap*31+reach*39+scratch*15-gait.x*run+lean*(sin(t*5+s)*5+(front?6:-11))-drift*dir*(front?20:28)+drop*(front?8:-6)-tuck*13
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
   // Project the contact back to a plane just in front of the chest.
   // Both wrists converge from opposite sides, even in a three-quarter view.
   const fingerX=clamp(finger?.x??0,pet.hx-31,pet.hx+31)+s*11
   const fingerZ=cs*headZ+46
   const footX=mix((px-world)*cs-pz*sn+s*(31*wipe+(front&&s===washSide?reachOut*7:0)),cs*fingerX-sn*fingerZ,catchFinger)
   const ankleZ=mix((px-world)*sn+pz*cs,sn*fingerX+cs*fingerZ,catchFinger)
   const kneeY=(y+footY)*.5+5+belly*8
   const fold=Math.sqrt(max(0,1-((y-footY)**2+(z-ankleZ)**2)/4900))
   const kneeZ=(z+ankleZ)*.5+(front?-9:9)*landing+belly*(front?6:-9)+(front?-12:19)*stand*fold+lift*.11
   const midX=mix(x,footX,.5)+s*6*wipe
   const foldBack=(1-stand)*(1-lean)*(1-tuck)*(1-low)
   const hockZ=mix(kneeZ,ankleZ,.54)-(9+3*fold)*stand-15*foldBack
   const hockY=mix(kneeY,footY,.52)
   const radius=front?14+2*foldBack:19-2*stand
   const knee=front?11+3*foldBack:14+3*foldBack
   const joint=kneeZ+(front?0:8*foldBack)
   limb([
    [x,y+radius*.8,z,1,1],
    [x,y+radius*.54,z,radius*.79,radius*.83],
    [x,y,z,radius,radius*1.12],
    [mix(x,midX,.55),mix(y,kneeY,.5),mix(z,joint,.6),radius*.97,radius*1.09],
    [midX,kneeY,joint,knee,knee*1.04],
    [mix(midX,footX,.5),hockY,front?mix(joint,ankleZ,.52):hockZ,9.3,10],
    [footX,mix(hockY,footY,.68),mix(front?joint:hockZ,ankleZ,.78),8.6,8.7],
    [footX,footY,ankleZ,8,7],
    [footX,footY-3,ankleZ,1,1]
   ])
   // Rotate the sole out during a swat, then curl the wrist back under.
   const wrist=front?follow('wristCurl'+s,hit,26):0
   const show=max(.64*hit+.36*wrist,reach*.76,belly*.88,scratch*.58,tap*.8)
   const flex=clamp(gait.x/22,-1,1)*gait.lift*run*.025-1.46*show-.32*lean
   const twist=-yaw*show*.76
   const cw=cos(twist),sw=sin(twist)
   const cf=cos(flex),sf=sin(flex),size=1-.12*tuck+.1*foldBack
   triangles(mesh.paw)
   for(const [a,b,c] of mesh.paw.v){
    const ny=b/10,nz=(c-4)/15
    const depth=b*sf+c*cf,normal=ny*sf+nz*cf
    body(footX+size*(a*cw+depth*sw),footY+size*(b*cf-c*sf),ankleZ+size*(depth*cw-a*sw),
      a,b,c,a/11*cw+normal*sw,ny*cf-nz*sf,normal*cw-a/11*sw,footY>11&&flex<-.16?11:7)
   }
  }
  state.lastYaw=yaw
  // Sweep a tapered tube along the tail. The tip tracks the turn last.
  const baseZ=hipZ-19
  let x=sn*baseZ+cs*pelvis,y=hipY-15+18*haunch+lean*19,z=cs*baseZ-sn*pelvis
  const trail=follow('tail',hips,5)
  const turnArc=cos(yaw)*stand
  // Propagate the flick from base to tip with a lag at each joint.
  const flick=dream*sin(28*t)+.65*rub+.72*pet.brush+.38*pet.comfort-.45*drop+micro.tip*.88+.35*happy+.32*hunt+.18*bow
  const wave=tailWave(state,dt,flick)
  const curlRest=follow('curlRest',loaf,9)
  const tailArc=follow('tailArc',turnArc,13)
  for(let i=0;i<=26;i++){
   const k=i/26
   const curlTip=wave[i]*k*k
   const quiet=1-.86*seated
   const a=1.32*sn*k*(1-tailLift)*(1-seated)+.33*o.sleep*k+drift*k*.72+curlTip*.58+mix(yaw,trail,k)+tailArc*k*1.25+.18*quiet*k*sin(t*1.64-3*k)+(5.55-1.42*curlRest)*k*seated+.19*run*sin(phase-k*3)
   const b=curlTip-.24*k*(1-stand)+.3*bow+.36*rub+mix(-.57+.91*k,.42+1.75*k,tailLift)+.16*quiet*k*sin(t*2.31-4*k)-.55*pace*run-.08*lean-.94*tailArc
   if(i){
    x-=sin(a)*cos(b)*4.9;y=max(9,y+sin(b)*4.9);z-=cos(a)*cos(b)*4.9
   }
   const radius=i===26?.1:i===25?3.5:10-5.8*k
   const base=count
   for(const [u,v] of circle){
    const nx=u*cos(a)+v*sin(a)*sin(b),ny=v*cos(b),nz=-u*sin(a)+v*cos(a)*sin(b)
    point(x+radius*nx,y+radius*ny,z+radius*nz,k,u,v,nx-(i===26?sin(a)*cos(b):0),ny+(i===26?sin(b):0),nz-(i===26?cos(a)*cos(b):0),4)
   }
   if(i)join(base)
  }
  if(wear!==3){
   // Position the collar on the neck axis. The front sits under the chin.
   const pitch=.25+.64*stand+.96*low+.84*tuck-.06*lean
   const cp=cos(pitch),sp=sin(pitch)
   const cy=max(headY-35*cp,5+36*sp),cz=headZ-35*sp
   const radius=35+stand*1.5+max(low,tuck)
   triangles(mesh.collar)
   for(const [a,b,c] of mesh.collar.v){
    const x=a*radius/34,z=c*radius/34
    body(x,cy+b*cp-z*sp,cz+b*sp+z*cp,Math.atan2(a,c)/PI,b,c/34,
      a/34,b/6*cp-c/34*sp,b/6*sp+c/34*cp,5)
   }
   const hookY=cy-radius*sp,hookZ=cz+radius*cp
   const forward=stand*(6+2*sin(2*phase)*run)
   const sway=follow('bell',clamp(-.4*pet.lag+.16*swing+.13*sin(phase*2)*run-.2*cheek,-.45,.45),10)
   const hang=max(0,min(1,(hookY-6)/20))
   function detail(x,y,z,w,h,d,id,slant=0){
    triangles(mesh.joint)
    for(const [a,b,c] of mesh.joint.v){
     body(x+w*a,y+hang*(h*b+slant*a),z+d*c,a*cs+c*sn,b,c*cs-a*sn,a,b,c,id)
    }
   }
   if(wear===0){
    // Brass split ring in a vertical plane, pivoting from the lower hem.
    for(let i=0;i<=16;i++){
     const a=i*PI/8,base=count
     for(const [u,v] of circle){
      const r=4.4+1.6*u
      body(6*sway*(1-sin(a))+r*cos(a),hookY+(r*sin(a)-4)*hang,hookZ+2+forward*(1-sin(a))*.3+1.6*v,
       u,v,0,u*cos(a),u*sin(a),v,8)
     }
     if(i)join(base)
    }
    detail(12*sway,hookY-14*hang,hookZ+3+forward,9,9,9,6)
   }else if(wear===1){
    const base=count
    for(let i=0;i<5;i++){
     const k=i/4
     for(const [a,b] of circle){
      body(a*(22-21*k),hookY-(k*28-3)*hang,hookZ+3+b*4+5*k,a,k,b,a,-k,b,9)
     }
     if(i)join(base+i*ring)
    }
   }else{
    for(const s of [-1,1])detail(s*11,hookY-3*hang,hookZ+4,10,9,6,9,s*2)
    detail(0,hookY-3*hang,hookZ+9,6,6,5,5)
   }
  }
  gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STREAM_DRAW,0,count*10)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,faces,gl.STREAM_DRAW,0,index)
  gl.uniform3fv(uniforms.coat,rgb(coat))
  gl.uniform3fv(uniforms.iris,rgb(eyes))
  gl.uniform3fv(uniforms.band,rgb(collar))
  gl.uniform1i(uniforms.fur,['black','ginger','grey','siam','tortie','snow'].indexOf(fur))
  const closed=tuck>.5&&loaf<.1
  const squint=max(pet.comfort*1.35,landing*1.5,closed||blink?1:0,happy*2.2,chin*2,wash*2,bow*1.45,yawn*1.6,.36*loaf,.32*knead)
  const lid=max(micro.blink,follow('lid',min(1,squint),24))
  gl.uniform1f(uniforms.lid,lid)
  gl.uniform1f(uniforms.closeEye,closed?-1:1)
  gl.uniform1f(uniforms.focus,follow('focus',1.45*hunt+.45*lean,13))
  gl.uniform1f(uniforms.wash,wash)
  gl.uniform1f(uniforms.yawn,yawn)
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
