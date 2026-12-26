import {launch,sample} from './bond.mjs'
import {spring,approach} from './elan.mjs?v=80'
import {gesture,pose,wool} from './gestes.js'
import {plant,gait,depth} from './appuis.mjs?v=80'
const g=gait()
const T=window.THREE,canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const hint=document.querySelector('p'),buttons=document.querySelectorAll('[data-p]')
const [{count:n,frames},bin]=await Promise.all([fetch('poses.json?v=80').then(r=>r.json()),fetch('miso.bin?v=80').then(r=>r.arrayBuffer())])
const xyz=new Float32Array(bin,0,3*n),idx=new Uint8Array(bin,12*n,4*n),weights=new Float32Array(bin,16*n,4*n)
const geometry=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3)
geometry.setAttribute('position',pos);geometry.setIndex(new T.BufferAttribute(new Uint16Array(bin,32*n),1))
const render=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-225,225,225,-225,.1,1500)
camera.up.set(0,0,1);camera.position.set(0,-600,300);camera.lookAt(0,0,85)
// Keep the sticker mask on the GPU. Only the eyes use the overlay canvas.
const surface=render.domElement
surface.style.cssText='pointer-events:none;position:fixed;inset:auto;top:0;left:0'
const shadow=document.createElement('div')
shadow.style.cssText='position:fixed;background:radial-gradient(ellipse,#0002,transparent 70%);pointer-events:none'
canvas.before(shadow,surface)
const mask=new T.WebGLRenderTarget(1,1,{samples:render.capabilities.isWebGL2?2:0})
const compositing=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
const outline=new T.ShaderMaterial({
 uniforms:{ginger:{value:false},mask:{value:mask.texture}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D mask;uniform bool ginger;
 varying vec2 v;
 void main(){
  float a=texture2D(mask,v).a;
  float edge=a;
  if(a<.999){
   for(int i=0;i<12;i++){
    float angle=float(i)*.52359878;
    edge=max(edge,texture2D(mask,v+.015*vec2(cos(angle),sin(angle))).a);
   }
  }
  gl_FragColor=vec4(mix(vec3(.992,.988,.972),(ginger?texture2D(mask,v).rgb:vec3(.015,.015,.021)),a)*edge,edge);
 }`
})
compositing.add(new T.Mesh(new T.PlaneGeometry(2,2),outline))
const cat=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x09090a,side:T.DoubleSide}))
const fur=new Float32Array(3*n)
for(let i=0;i<3*n;i+=3){
 const a=xyz[i],b=xyz[i+1],z=xyz[i+2]
 const stripe=a>45&&z>110?Math.cos(b*.40)>.35&&Math.abs(b)<20:a<46&&Math.cos(.21*a+.052*z)>.45&&(a< -79||z>76+.49*Math.abs(b))
 fur.set(z<15||a>94&&z<90?[1,.87,.63]:stripe?[.81,.32,.11]:[1,.61,.22],i)
}
geometry.setAttribute('color',new T.BufferAttribute(fur,3))
cat.material.color.setHex(0xffffff);cat.material.vertexColors=true
const coat=document.querySelector('#fur')
coat.onclick=()=>{
 const u=outline.uniforms.ginger;u.value=!u.value
 coat.textContent=u.value?'Noir':'Roux'
 try{localStorage.setItem('miso.coat',u.value?'orange':'black')}catch{}
}
try{if(localStorage.getItem('miso.coat')==='orange')coat.click()}catch{}
cat.frustumCulled=false;scene.add(cat)
const {min,max,sin,cos,PI,exp}=Math
let heading=-1,jump=null,pauseUntil=0,roaming=false,settling=false,look=0,seat=-2.41
let W,H,size,dpr,x,y,goal=null,held=false,mode='sit',angle=-2.41,t=0,last=0
function resize(){
 W=innerWidth;H=innerHeight;size=min(W*.81,H*.49);dpr=min(devicePixelRatio,2)
 canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.scale(dpr,dpr)
 const pixels=Math.round(min(920,size*dpr))
 render.setSize(pixels,pixels,false);mask.setSize(pixels,pixels)
 surface.style.width=surface.style.height=size+'px'
 x=W*.5;y=H*.45;goal=null;jump=null;g.jump=null
}
resize();addEventListener('resize',resize)
const mix={sit:1,walk:0,run:0,rest:0},duration={sit:3.7,walk:.94,run:.54,rest:4.7}
function choose(p){if(mode===p&&buttons[0].hasAttribute("aria-pressed"))return;mode=p;buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===p))}
let previousGesture=null
let action='',started=0,gesturePose
const yarn=document.querySelector('#yarn'),play=wool(yarn,target)
function act(name){
 if(gesturePose)previousGesture={...gesturePose,roll:Math.atan2(sin(gesturePose.roll),cos(gesturePose.roll))}
 action=name;started=t;yarn.hidden=name!=='play'
 document.querySelectorAll('[data-act]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.act===name))
 hint.textContent=name==='play'?'Fais glisser la pelote pour la lancer':'Touche le sol pour le faire venir'
}
document.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{
 const a=b.dataset.act
 const next=action===a?'':a
 document.querySelector('[data-p='+(next==='stretch'?'walk':next==='play'||!next?'sit':'rest')+']').click()
 act(next)
})
buttons.forEach(b=>b.onclick=()=>{act('');goal=null;jump=null;g.jump=null;pauseUntil=0;roaming=false;settling=false;seat=cos(angle)>0?-.73:-2.41;g.speed=0;heading=cos(angle)>0?1:-1;choose(b.dataset.p)})
choose('sit')
hint.textContent='Touche le sol pour le faire venir'
function target(e){
 pauseUntil=0;roaming=true;settling=false
 goal={x:max(size*.215,min(W-size*.215,e.clientX)),y:max(55+size*.2,min(H-size*.14-110,e.clientY-size*.16))}
}
canvas.onpointerdown=e=>{act("");held=true;canvas.setPointerCapture(e.pointerId);target(e)}
canvas.onpointermove=e=>{if(held||(!action&&roaming&&e.pointerType==='mouse'))target(e)}
canvas.onpointerup=canvas.onpointercancel=()=>held=false
const M=new Float32Array(frames.sit[0].length)
function animate(dt){
 M.fill(0)
 for(const p in mix){
  mix[p]+=((mode===p?1:0)-mix[p])*(1-exp(-dt*(jump?18:6)))
  const f=((p==="walk"||p==="run")?g.phase:t/duration[p]%1)*20,i=Math.floor(f),k=f-i,a=frames[p][i],b=frames[p][(i+1)%20]
  for(let j=0;j<M.length;j++)M[j]+=mix[p]*(a[j]+(b[j]-a[j])*k)
 }
 // Transport steering down the tail one joint at a time.
 let turn=g.bend
 for(let i=0;i<10;i++){
  g.tail[i]+=(turn-g.tail[i])*(1-exp(-dt*30))
  turn=g.tail[i]
 }
 const bounce=spring(M,g,mix,seat,t)
 cat.position.z=g.jump?g.jump.height:bounce*g.effort
 plant(g,M,angle,mix,dt)
 // The head anticipates turns while the spine catches up.
 // Turn into the next step. Bias the profile toward the camera on both sides.
 const bias=.04*mix.sit-.88*gesturePose.curl-.26*cos(angle)*(mix.walk+mix.run)-1.10*mix.sit*Number(cos(angle)>0)
 look+=(bias+g.bend*.45-look)*(1-exp(-dt*9))
 const C=cos(look),S=sin(look)
 for(let j=0;j<3;j++){
  const a=M[24+j],b=M[28+j],u=C*a-S*b,v=S*a+C*b
  M[27]+=(a-u)*[65,0,93][j];M[31]+=(b-v)*[65,0,93][j]
  M[24+j]=u;M[28+j]=v
 }
 // Local roll about the face pivot keeps the projected eyes on the skull.
 const tilt=.11*g.bend+.045*mix.walk*sin(g.phase*2*PI+.5)+mix.sit*(seat< -1?1:-1)*(.165+.012*sin(t*1.6))
 for(let i=24;i<36;i+=4){
  const u=M[i+1],v=M[i+2]
  M[i+1]=u*cos(tilt)+v*sin(tilt)
  M[i+2]=v*cos(tilt)-u*sin(tilt)
  M[i+3]+=93*(v-M[i+2])
 }
 // Pitch the skull as a rigid unit about the neck. Eyes use this matrix too.
 const pitch=.052*mix.walk*sin(4*PI*g.phase-.6)-.19*(g.jump?.reach??0)
 for(let i=24;i<36;i+=4){
  const u=M[i],v=M[i+2]
  M[i]=u*cos(pitch)+v*sin(pitch)
  M[i+2]=v*cos(pitch)-u*sin(pitch)
  M[i+3]+=65*(u-M[i])+93*(v-M[i+2])
 }
 const dst=pos.array
 for(let i=0;i<n;i++){
  const j=i*3,a=xyz[j],b=xyz[j+1],c=xyz[j+2]
  let X=0,Y=0,Z=0
  for(let k=i*4;k<i*4+4;k++){
   const off=idx[k]*12,w=weights[k]
   X+=w*(M[off]*a+M[off+1]*b+M[off+2]*c+M[off+3])
   Y+=w*(M[off+4]*a+M[off+5]*b+M[off+6]*c+M[off+7])
   Z+=w*(M[off+8]*a+M[off+9]*b+M[off+10]*c+M[off+11])
  }
  // Delayed curvature from the shoulders through the lumbar region.
  const back=min(1,max(0,(36-a)/100))
  // Fold the hocks under the haunches. Keep the forepaws on the floor
  // while settling the pads and the base of the tail into the seated pose.
  const tuck=mix.sit*min(1,max(0,(100-Z)/52))
  const haunch=min(1,max(0,(35-a)/58))
  // Fold the feet into the seated silhouette.
  const paw=min(1,max(0,(49-c)/35))*mix.sit
  dst[j]=X+mix.sit*max(0,-a-79)*.09+tuck*haunch*1.5-paw*6
  dst[j+1]=Y*(1+tuck*.12-paw*.14)+g.bend*back*back*9*min(1,max(0,(c-14)/27))
  // Smooth shoulder motion toward the chest without moving the grounded pads.
  const chest=max(0,1-Math.abs(a-29)/32)*min(1,max(0,(c-24)/31))
  dst[j+1]+=chest*b*.056*mix.sit

  const tailDrop=mix.sit*min(1,max(0,(-a-66)/32))*10
  dst[j+2]=max(0,Z-tailDrop+paw*1.5+chest*2.7*mix.walk*sin(g.phase*PI*2)*(b/34)-tuck*(haunch*3+min(1,max(0,(c-20)/18))*3)*min(1,max(.38,(a+85)/35)))
 }
 if(previousGesture||action&&action!=="play")for(let j=0;j<dst.length;j+=3)pose(dst,j,gesturePose)
 pos.needsUpdate=true
}

// Seated chest in rig coordinates. Each row sets height, centre, depth and width.
const eye=new T.Vector3()
function frame(now){
 const dt=min(.085,(now-last)/1000);last=now;t+=dt
 if((action==='stretch'||action==='roll')&&t-started>3)buttons[0].click()
 gesturePose=gesture(action,t-started)
 if(previousGesture){
  const u=min(1,(t-started)/.46),f=u*u*(3-2*u)
  for(const key in gesturePose)gesturePose[key]=previousGesture[key]*(1-f)+gesturePose[key]*f
  if(u===1)previousGesture=null
 }
 play(dt,x,y+size*.14,size*.19)
 const unit=size/450
 const stroll=!roaming&&!action&&(mode==='walk'||mode==='run')
 if(!roaming&&!stroll){
  x+=(W*.5-x)*(1-exp(-dt*6))
  y+=(H*.45-y)*(1-exp(-dt*6))
 }
 if(!jump&&goal&&action!=='play'){
  jump=launch(x,y,angle,goal,unit,depth)
  if(!jump||jump.last)goal=null
  if(jump){
   choose('walk');g.phase=0;g.pads=[];g.speed=g.forward=g.effort=0
  }else{
   settling=true;pauseUntil=t+2.6;seat=cos(angle)>0?-.73:-2.41
  }
 }
 if(jump){
  const step=g.jump=sample(jump,dt)
  angle=Math.atan2(sin(step.angle),cos(step.angle))
  x=jump.x+step.dx*unit;y=jump.y-step.dy*unit*depth
  g.bend*=exp(-dt*15)
  if(step.done){
   jump=null;g.jump=null;g.pads=[]
   settling=!goal;pauseUntil=t+2.6;seat=cos(angle)>0?-.73:-2.41
  }
 }else{
  let yaw=settling||mode==='sit'?seat:cos(angle)>0?-.63:-2.51
  if(stroll){
   // Walk across the floor. Turn inwards at the edge, with the feet
   // following the same arc as the body rather than sliding in place.
   const margin=min(W*.36,unit*142)
   if(x<margin)heading=1
   else if(x>W-margin)heading=-1
   const slope=.26*heading+(y-H*.45)/(unit*90)
   yaw=Math.atan2(max(-.5,min(.5,slope)),heading)
  }
  const active=!!goal
  let distance=Infinity
  if(goal){
   const dx=(goal.x-x)/unit,dy=(y-goal.y)/unit/depth
   distance=Math.hypot(dx,dy)
   yaw=Math.atan2(dy,dx)
   if(distance<12){
    goal=null;settling=true;pauseUntil=t+1.15
    seat=cos(angle)>0?-.73:-2.41;choose('walk')
   }
   else choose(distance>(mode==='run'?49:112)?'run':'walk')
  }
  if(settling&&t<pauseUntil)yaw=angle
  const delta=Math.atan2(sin(yaw-angle),cos(yaw-angle))
  if(settling&&t>=pauseUntil&&Math.abs(delta)<.11){settling=false;choose('sit')}
  const rate=max(-5.3,min(5.3,delta*6))*min(1,.17+1.15*(mix.walk+mix.run)+mix.rest)
  angle+=rate*dt
  angle=Math.atan2(sin(angle),cos(angle))
  g.bend+=(rate*.14-g.bend)*(1-exp(-dt*5))
  const pace=settling||action==='stretch'?0:min(80*mix.walk+267*mix.run,Math.sqrt(1500*distance))
  if(!goal&&active)g.speed=0
  g.forward=approach(g,dt,delta,pace)
  const stride=min(distance,g.forward*dt)
  const effort=min(1,g.forward/62+Math.abs(rate)*.31)
  g.effort=(g.effort||0)+(effort-(g.effort||0))*(1-exp(-dt*12))
  const cadence=min(1,g.forward/(80+187*mix.run)+Math.abs(rate)*.25)
  if(action!=="stretch")g.phase=(g.phase+dt*cadence*(mix.walk/.94+mix.run/.54))%1
  const dx=cos(angle)*stride,dy=sin(angle)*stride
  g.x+=dx;g.y+=dy
  if(goal||stroll){x+=dx*unit;y-=dy*unit*depth}
 }
 cat.rotation.z=angle;cat.position.set(24*cos(angle),24*sin(angle),0)
 animate(dt)
 const fold=mix.sit*mix.sit*(3-2*mix.sit)
 const ox=x-24*cos(angle)*(1-fold)*unit,oy=y+24*depth*sin(angle)*unit-7*fold*unit
 surface.style.transform='translate3d('+(ox-size/2)+'px,'+(oy-size/2)+'px,0)'
 const rx=(72+38*Math.abs(cos(angle)))*unit
 shadow.style.opacity=String(max(.13,1-cat.position.z/52))
 shadow.style.width=rx*2+'px';shadow.style.height=36*unit+'px'
 shadow.style.transform='translate3d('+(x+24*cos(angle)*fold*unit-rx)+'px,'+(y+(68-7*fold)*unit)+'px,0)'
 render.setRenderTarget(mask);render.render(scene,camera)
 render.setRenderTarget(null);render.render(compositing,ortho)
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(ox,oy);ctx.scale(unit,unit)
 // Fine negative space between the forelegs, only in the settled three-quarter view.
 const seated=fold*Math.max(0,1-Math.abs(angle-seat)*3)
 if(seated>.1&&!action&&!previousGesture){
  ctx.save()
  ctx.globalAlpha=seated*seated
  ctx.scale(seat<-1?1:-1,1)
  ctx.fillStyle=outline.uniforms.ginger.value?'#6c351440':'#ffffff29'
  ctx.beginPath();ctx.moveTo(-19,26)
  ctx.quadraticCurveTo(-17,46,-22,64);ctx.quadraticCurveTo(-20,46,-19,26)
  ctx.fill();ctx.restore()
 }
 const facing=angle+gesturePose.curl*1.05+Math.atan2(M[28],M[24])
 const eyes=[],point=new Float32Array(3)
 for(const side of [-1,1]){
  const visible=-sin(facing)*.91-side*cos(facing)*.42
  if(visible<.02)continue
  for(let j=0;j<3;j++){
   const k=24+4*j
   point[j]=(M[k]*101+M[k+1]*side*18+M[k+2]*97+M[k+3])
  }
  pose(point,0,gesturePose);eye.fromArray(point)
  eye.applyMatrix4(cat.matrixWorld).project(camera)
  ctx.strokeStyle=outline.uniforms.ginger.value?'#421f14':'#ffbf1e';ctx.lineWidth=3*min(1,visible*3.5);ctx.beginPath()
  const ex=eye.x*225,ey=-eye.y*225,r=9.1*Math.sqrt(visible)*(1-.16*seated*Number(side*cos(facing)>0))
  eyes.push([ex,ey])
  if(mix.rest>.85||gesturePose.yawn>.3){
   ctx.moveTo(ex-r,ey);ctx.quadraticCurveTo(ex,ey+8,ex+r,ey)
  }else ctx.ellipse(ex,ey,r,max(.4,9.4*(1-mix.rest)-12*max(0,1-Math.abs(t%4-3)/.13)),0,0,PI*2)
  ctx.stroke()
 }
 // Short tapered fur highlights in the local eye frame, fading towards profile.
 if(eyes.length===2&&!outline.uniforms.ginger.value){
  const [[ax,ay],[bx,by]]=eyes
  ctx.save()
  ctx.translate((ax+bx)/2,(ay+by)/2)
  ctx.rotate(Math.atan2(by-ay,bx-ax))
  ctx.globalAlpha=.085*min(1,Math.abs(ax-bx)/30)*(1-mix.rest)
  ctx.fillStyle='#cec9c5'
  for(const s of [-1,1])for(let i=0;i<3;i++){
   ctx.beginPath()
   ctx.ellipse(s*(4+i*3),-20-i*4+s*1.5,1.65,2.7,-.85*s,0,2*PI)
   ctx.fill()
  }
  ctx.restore()
 }
 if(eyes.length===2&&gesturePose.yawn>.05){
  ctx.fillStyle='#752e36';ctx.beginPath()
  ctx.ellipse((eyes[0][0]+eyes[1][0])/2,(eyes[0][1]+eyes[1][1])/2+15,6,9*gesturePose.yawn,0,0,2*PI);ctx.fill()
 }
 ctx.restore();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
