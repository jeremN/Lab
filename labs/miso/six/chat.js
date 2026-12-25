import {plant,gait,depth} from './appuis.mjs'
const g=gait()
const T=window.THREE,canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const hint=document.querySelector('p'),buttons=document.querySelectorAll('button')
const [{count:n,frames},bin]=await Promise.all([fetch('poses.json?v=64').then(r=>r.json()),fetch('miso.bin?v=64').then(r=>r.arrayBuffer())])
const xyz=new Float32Array(bin,0,3*n),idx=new Uint8Array(bin,12*n,4*n),weights=new Float32Array(bin,16*n,4*n)
const geometry=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3)
geometry.setAttribute('position',pos);geometry.setIndex(new T.BufferAttribute(new Uint16Array(bin,32*n),1))
const render=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-225,225,225,-225,.1,1500)
camera.up.set(0,0,1);camera.position.set(0,-600,225);camera.lookAt(0,0,85)
// Keep the sticker mask on the GPU. Only the eyes use the overlay canvas.
const surface=render.domElement
surface.style.cssText='pointer-events:none;position:fixed;inset:auto;top:0;left:0'
const shadow=document.createElement('div')
shadow.style.cssText='position:fixed;background:radial-gradient(ellipse,#0002,transparent 70%);pointer-events:none'
canvas.before(shadow,surface)
const mask=new T.WebGLRenderTarget(1,1,{samples:render.capabilities.isWebGL2?2:0})
const compositing=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,2)
const outline=new T.ShaderMaterial({
 uniforms:{mask:{value:mask.texture}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`uniform sampler2D mask;
 varying vec2 v;
 void main(){
  float a=texture2D(mask,v).a;
  float edge=a;
  if(a<.999){
   for(int i=0;i<12;i++){
    float angle=float(i)*.52359878;
    edge=max(edge,texture2D(mask,v+.01333*vec2(cos(angle),sin(angle))).a);
   }
  }
  gl_FragColor=vec4(mix(vec3(.992,.988,.972),vec3(.035,.035,.039),a)*edge,edge);
 }`
})
compositing.add(new T.Mesh(new T.PlaneGeometry(2,2),outline))
const cat=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x09090a,side:T.DoubleSide}))
cat.frustumCulled=false;scene.add(cat)
const {min,max,sin,cos,PI,exp}=Math
let settling=false,look=0,seat=-2.34
let W,H,size,dpr,x,y,goal=null,held=false,mode='sit',angle=-2.34,t=0,last=0
function resize(){
 W=innerWidth;H=innerHeight;size=min(W*1.08,H*1.03);dpr=min(devicePixelRatio,2)
 canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.scale(dpr,dpr)
 const pixels=Math.round(min(920,size*dpr))
 render.setSize(pixels,pixels,false);mask.setSize(pixels,pixels)
 surface.style.width=surface.style.height=size+'px'
 x=W*.5;y=H*.49;goal=null
}
resize();addEventListener('resize',resize)
const mix={sit:1,walk:0,run:0,rest:0},duration={sit:3.7,walk:.94,run:.54,rest:4.7}
function choose(p){if(mode===p&&buttons[0].hasAttribute("aria-pressed"))return;mode=p;buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===p))}
buttons.forEach(b=>b.onclick=()=>{goal=null;settling=false;seat=cos(angle)>0?-.9:-2.34;g.speed=0;choose(b.dataset.p)})
choose('sit')
hint.textContent='Touche le sol pour le faire venir'
function target(e){
 settling=false
 goal={x:max(size*.13,min(W-size*.13,e.clientX)),y:max(55+size*.2,min(H-size*.14-110,e.clientY-size*.15))}
}
canvas.onpointerdown=e=>{held=true;canvas.setPointerCapture(e.pointerId);target(e)}
canvas.onpointermove=e=>{if(held)target(e)}
canvas.onpointerup=canvas.onpointercancel=()=>held=false
const M=new Float32Array(frames.sit[0].length)
function animate(dt){
 M.fill(0)
 for(const p in mix){
  mix[p]+=((mode===p?1:0)-mix[p])*(1-exp(-dt*6))
  const f=((p==="walk"||p==="run")?g.phase:t/duration[p]%1)*20,i=Math.floor(f),k=f-i,a=frames[p][i],b=frames[p][(i+1)%20]
  for(let j=0;j<M.length;j++)M[j]+=mix[p]*(a[j]+(b[j]-a[j])*k)
 }
 plant(g,M,angle,mix,dt)
 // The head anticipates turns while the spine catches up.
 // Turn into the next step. Bias the profile toward the camera on both sides.
 const bias=-.49*cos(angle)*(mix.walk+mix.run)-.36*mix.sit*Number(cos(angle)>0)
 look+=(bias+g.bend*.36-look)*(1-exp(-dt*9))
 const C=cos(look),S=sin(look)
 for(let j=0;j<3;j++){
  const a=M[24+j],b=M[28+j],u=C*a-S*b,v=S*a+C*b
  M[27]+=(a-u)*[65,0,93][j];M[31]+=(b-v)*[65,0,93][j]
  M[24+j]=u;M[28+j]=v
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
  dst[j]=X+tuck*haunch*5
  dst[j+1]=Y*(1+tuck*.26)+g.bend*back*back*32*min(1,max(0,(c-14)/27))
  dst[j+2]=max(0,Z-tuck*(haunch*8+min(1,max(0,(c-20)/18))*9)*min(1,max(.38,(a+85)/35)))
 }
 pos.needsUpdate=true
}

const eye=new T.Vector3()
function frame(now){
 const dt=min(.055,(now-last)/1000);last=now;t+=dt
 const unit=size/450
 let yaw=settling||mode==='sit'?seat:-.65
 const active=!!goal
 let distance=Infinity
 if(goal){
  const dx=(goal.x-x)/unit,dy=(y-goal.y)/unit/depth
  distance=Math.hypot(dx,dy)
  yaw=Math.atan2(dy,dx)
  if(distance<4){goal=null;settling=true;seat=cos(angle)>0?-.90:-2.34;choose('walk')}
  else choose(distance>(mode==='run'?140:205)?'run':'walk')
 }
 const delta=Math.atan2(sin(yaw-angle),cos(yaw-angle))
 if(settling&&Math.abs(delta)<.11){settling=false;choose('sit')}
 const rate=max(-3.2,min(3.2,delta*4.8))*min(1,.17+1.15*(mix.walk+mix.run)+mix.rest)
 angle+=rate*dt
 g.bend+=(rate*.25-g.bend)*(1-exp(-dt*5))
 const targetSpeed=settling?0:min(82*mix.walk+214*mix.run,Math.sqrt(650*distance))*max(0,cos(delta))
 g.speed+=max(-480*dt,min(340*dt,targetSpeed-g.speed))
 if(!goal&&active)g.speed=0
 const stride=min(distance,g.speed*dt)
 g.phase=(g.phase+dt*(mix.walk/.94+mix.run/.54))%1
 const dx=cos(angle)*stride,dy=sin(angle)*stride
 g.x+=dx;g.y+=dy
 if(goal){x+=dx*unit;y-=dy*unit*depth}
 cat.rotation.z=angle;cat.position.set(24*cos(angle),24*sin(angle),0)
 animate(dt)
 const ox=x-24*cos(angle)*unit,oy=y+24*depth*sin(angle)*unit
 surface.style.transform='translate3d('+(ox-size/2)+'px,'+(oy-size/2)+'px,0)'
 const rx=(72+38*Math.abs(cos(angle)))*unit
 shadow.style.width=rx*2+'px';shadow.style.height=36*unit+'px'
 shadow.style.transform='translate3d('+(x-rx)+'px,'+(y+68*unit)+'px,0)'
 render.setRenderTarget(mask);render.render(scene,camera)
 render.setRenderTarget(null);render.render(compositing,ortho)
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(ox,oy);ctx.scale(unit,unit)
 const facing=angle+Math.atan2(M[28],M[24])
 for(const side of [-1,1]){
  const visible=-sin(facing)*.91-side*cos(facing)*.42
  if(visible<.02)continue
  for(let j=0;j<3;j++){
   const k=24+4*j
   eye.setComponent(j,M[k]*94+M[k+1]*side*16+M[k+2]*90+M[k+3])
  }
  eye.applyMatrix4(cat.matrixWorld).project(camera)
  ctx.strokeStyle='#ffbf1e';ctx.lineWidth=2.9*min(1,visible*3.5);ctx.beginPath()
  ctx.ellipse(eye.x*225,-eye.y*225,9.6*Math.sqrt(visible),max(.4,10*(1-mix.rest)-12*max(0,1-Math.abs(t%4-3)/.13)),0,0,PI*2);ctx.stroke()
 }
 ctx.restore();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
