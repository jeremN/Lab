const T=window.THREE,canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d')
const hint=document.querySelector('p'),buttons=document.querySelectorAll('button')
const [{count:n,frames},bin]=await Promise.all([fetch('poses.json').then(r=>r.json()),fetch('miso.bin').then(r=>r.arrayBuffer())])
const xyz=new Float32Array(bin,0,3*n),idx=new Uint8Array(bin,12*n,4*n),weights=new Float32Array(bin,16*n,4*n)
const geometry=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(n*3),3)
geometry.setAttribute('position',pos);geometry.setIndex(new T.BufferAttribute(new Uint16Array(bin,32*n),1))
const render=new T.WebGLRenderer({alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-225,225,225,-225,.1,1500)
camera.up.set(0,0,1);camera.position.set(0,-600,225);camera.lookAt(0,0,85)
const cat=new T.Mesh(geometry,new T.MeshBasicMaterial({color:0x09090a,side:T.DoubleSide}))
cat.frustumCulled=false;scene.add(cat)
const {min,max,sin,cos,PI,exp}=Math
let W,H,size,dpr,x,y,goal=null,held=false,mode='sit',angle=-2.19,t=0,last=0
function resize(){
 W=innerWidth;H=innerHeight;size=min(W*1.08,H*1.03);dpr=min(devicePixelRatio,2)
 canvas.width=W*dpr;canvas.height=H*dpr;canvas.style.width=W+'px';canvas.style.height=H+'px';ctx.scale(dpr,dpr)
 render.setSize(min(920,size*dpr),min(920,size*dpr));x=W*.5;y=H*.49;goal=null
}
resize();addEventListener('resize',resize)
const mix={sit:1,walk:0,run:0,rest:0},duration={sit:3.7,walk:.94,run:.54,rest:4.7}
function choose(p){mode=p;buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===p))}
buttons.forEach(b=>b.onclick=()=>{goal=null;choose(b.dataset.p)})
choose('sit')
hint.textContent='Touche le sol pour le faire venir'
function target(e){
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
  const f=t/duration[p]%1*20,i=Math.floor(f),k=f-i,a=frames[p][i],b=frames[p][(i+1)%20]
  for(let j=0;j<M.length;j++)M[j]+=mix[p]*(a[j]+(b[j]-a[j])*k)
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
  dst[j]=X;dst[j+1]=Y;dst[j+2]=Z
 }
 pos.needsUpdate=true
}
const sprite=document.createElement('canvas'),copy=sprite.getContext('2d')
const eye=new T.Vector3()
function frame(now){
 const dt=min(.055,(now-last)/1000);last=now;t+=dt
 let yaw=mode==='sit'?-2.19:-.65
 if(goal){
  const dx=goal.x-x,dy=goal.y-y,d=Math.hypot(dx,dy)
  if(d<3){goal=null;choose('sit')}
  else{
   choose(d>size*.4?'run':'walk')
   yaw=Math.atan2(-dy,dx)
   const step=min(d,dt*size*(.15*mix.walk+.47*mix.run)*max(0,cos(yaw-angle)))
   x+=dx/d*step;y+=dy/d*step
  }
 }
 angle+=Math.atan2(sin(yaw-angle),cos(yaw-angle))*(1-exp(-dt*7))
 cat.rotation.z=angle;cat.position.set(24*cos(angle),24*sin(angle),0)
 animate(dt);render.render(scene,camera)
 if(sprite.width!==render.domElement.width)sprite.width=sprite.height=render.domElement.width
 copy.globalCompositeOperation='copy';copy.drawImage(render.domElement,0,0)
 ctx.clearRect(0,0,W,H);ctx.save();ctx.translate(x,y);ctx.scale(size/450,size/450)
 ctx.translate(-24*cos(angle)*mix.sit,5*sin(angle)*mix.sit)
 const stamp=(dx,dy)=>ctx.drawImage(sprite,-225+dx,-225+dy,450,450)
 for(let i=0;i<12;i++)stamp(6*cos(i*PI/6),6*sin(i*PI/6))
 ctx.globalCompositeOperation='source-in';ctx.fillStyle='#fdfcf8';ctx.fillRect(-240,-240,480,480);ctx.globalCompositeOperation='source-over'
 stamp(0,0)
 ctx.globalCompositeOperation='destination-over';ctx.fillStyle='#0001';ctx.beginPath();ctx.ellipse(0,86,85,11,0,0,2*PI);ctx.fill();ctx.globalCompositeOperation='source-over'
 const facing=angle+Math.atan2(M[28],M[24])
 for(const side of [-1,1]){
  const visible=-sin(facing)*.91-side*cos(facing)*.42
  if(visible<.08)continue
  for(let j=0;j<3;j++){
   const k=24+4*j
   eye.setComponent(j,M[k]*100+M[k+1]*side*17+M[k+2]*90+M[k+3])
  }
  eye.applyMatrix4(cat.matrixWorld).project(camera)
  ctx.strokeStyle='#ffbf1e';ctx.lineWidth=3.1;ctx.beginPath()
  ctx.ellipse(eye.x*225,-eye.y*225,10*Math.sqrt(visible),max(.4,10*(1-mix.rest)-12*max(0,1-Math.abs(t%4-3)/.13)),0,0,PI*2);ctx.stroke()
 }
 ctx.restore();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
