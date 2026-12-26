import {toe,clamp,smooth} from './motion.mjs'
const T=window.THREE
const {cos,sin,PI,hypot,max,min}=Math

// Cubic cross sections in a transported frame. The spine is sampled from
// hips to neck and the limbs from shoulder to toe, with rounded end caps.
function sweep(parent,material,count,sides=20){
 const geometry=new T.BufferGeometry(),indices=[]
 const pos=new T.BufferAttribute(new Float32Array(count*sides*3),3)
 const colors=new T.BufferAttribute(new Float32Array(count*sides*3).fill(1),3)
 geometry.setAttribute('position',pos);geometry.setAttribute('color',colors)
 const ring=Array.from({length:sides},(_,i)=>[cos(i*2*PI/sides),sin(i*2*PI/sides)])
 for(let a=1;a<count;a++)for(let b=0;b<sides;b++){
  const i=a*sides+b,j=a*sides+(b+1)%sides
  indices.push(i,j,i-sides,j,j-sides,i-sides)
 }
 geometry.setIndex(indices)
 const mesh=new T.Mesh(geometry,material)
 mesh.frustumCulled=false;parent.add(mesh)
 const tangent=new T.Vector3(),side=new T.Vector3(),normal=new T.Vector3()
 const rows=Array.from({length:count},()=>new Float32Array(5))
 return function update(nodes,vertical=false,paint=null){
  for(let i=0;i<count;i++){
   const f=i*(nodes.length-1)/(count-1),k=Math.min(nodes.length-2,Math.floor(f)),t=f-k
   const A=nodes[max(k-1,0)],B=nodes[k],C=nodes[k+1],D=nodes[min(k+2,nodes.length-1)]
   for(let j=0;j<5;j++){
    const a=A[j]??A[3],b=B[j]??B[3],c=C[j]??C[3],d=D[j]??D[3]
    rows[i][j]=b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)))
   }
  }
  side.set(0,1,0)
  for(let i=0;i<count;i++){
   const [x,y,z,w,h]=rows[i],a=rows[max(0,i-1)],b=rows[min(count-1,i+1)]
   tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize()
   if(vertical)tangent.set(0,0,1)
   normal.crossVectors(tangent,side).normalize()
   side.crossVectors(normal,tangent).normalize()
   for(let j=0;j<sides;j++){
    const u=w*ring[j][0],v=h*ring[j][1],k=i*sides+j
    pos.setXYZ(k,x+side.x*u+normal.x*v,y+side.y*u+normal.y*v,z+side.z*u+normal.z*v)
    if(paint)colors.setXYZ(k,...paint(i/(count-1),ring[j][0],ring[j][1]))
   }
  }
  pos.needsUpdate=true
  if(paint)colors.needsUpdate=true
 }
}

export function model(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-212,212,212,-212,1,1300)
 camera.up.set(0,0,1);camera.position.set(0,-600,352);camera.lookAt(0,0,86)
 const root=new T.Group(),face=new T.Group()
 scene.add(root);root.add(face)
 const fur=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const iris=new T.MeshBasicMaterial({side:T.DoubleSide})
 const cream=[1,1.48,2.1],stripe=[.69,.48,.42],plain=[1,1,1]
 const body=sweep(root,fur,36,32),tail=sweep(root,fur,43,14)
 const legs=Array.from({length:4},()=>sweep(root,fur,26))
 const head=sweep(face,fur,38,44)
 head([[0,0,-38,0,0],[4,0,-34,22,18],[4,0,-24,36,31],[2,0,-10,43,37],
  [0,0,7,44,38],[-2,0,22,39,34],[-3,0,33,27,24],[-3,0,38,0,0]],true,
  (t,u,v)=>t<.29&&v<-.6?cream:t>.63&&v<0&&Math.abs(u)<.53&&cos(17*u)>0?stripe:plain)
 const ears=[],eyes=[]
 for(const d of [-1,1]){
  const ear=new T.Group();ear.position.set(-2,d*22,13);face.add(ear)
  sweep(ear,fur,24)([[0,0,-12,0],[0,0,0,22,21],[0,d,14,20,19],[-2,4*d,29,14,13],
   [-4,6*d,42,8,7],[-5,7*d,48,4],[-6,7*d,49,0]],true)
  ears.push(ear)
  const eye=new T.Mesh(new T.TorusGeometry(8,1.52,8,36),iris)
  eye.position.set(36.8,d*16,-5)
  eye.rotation.order='ZYX';eye.rotation.z=d*.34;eye.rotation.y=PI/2
  face.add(eye);eyes.push(eye)
 }
 // Isolate the outline from internal intersections.
 const rt=new T.WebGLRenderTarget(1,1,{samples:2})
 const poster=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const finish=new T.ShaderMaterial({uniforms:{picture:{value:rt.texture}},
 vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 p;uniform sampler2D picture;
 void main(){
  vec4 c=texture2D(picture,p);float a=c.a;
  if(a<.999)for(int i=0;i<16;i++){
   float b=float(i)*.39269908;
   a=max(a,texture2D(picture,p+.013*vec2(cos(b),sin(b))).a);
  }
  gl_FragColor=vec4(c.rgb+vec3(1.,.993,.98)*(a-c.a),a);
 }`})
 poster.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
 function resize(px){
  const n=Math.min(850,Math.ceil(px*devicePixelRatio))
  renderer.setSize(n,n,false);rt.setSize(n,n)
 }
 function coat(orange){
  fur.color.setRGB(...(orange?[1,.54,.22]:[.012,.013,.017]))
  iris.color.setRGB(...(orange?[.24,.105,.065]:[1,.74,.07]))
 }
 function draw(s){
  const [hip,hz,chest,cz,nose,nz,,,,,pitch,tip]=s.pose
  const curl=s.curl,t=s.clock,walk=sin(s.phase*PI*2)*s.step
  root.rotation.order='ZYX';root.rotation.z=s.yaw;root.rotation.x=s.roll
  root.position.set(0,43*sin(s.roll),s.height+49*(1-cos(s.roll)))
  const rear=sin(t*2)*.7+walk*2-s.turn*8
  const sit=smooth((cz-hz-6)/35)
  const arc=4+3*sit
  const r=33+5*sit
  const dx=chest-hip,dz=cz-hz,L=hypot(dx,dz),ux=dx/L,uz=dz/L
  body([[hip-ux*r,rear,hz-uz*r,0],[hip-ux*26,rear,hz-uz*26,23+sit*6],
   [hip-ux*13,rear,hz-uz*13,r],[hip,rear,hz,r+2,r+2],
   [hip+dx*.42,-12*curl,hz+dz*.42+arc,32,34],[chest,-walk*2,cz,31,32],
   [chest+ux*15,0,cz+uz*15,26],[chest+ux*30,0,cz+uz*30,0]],false,
   (u,a,b)=>b>.42&&u>.25&&u<.72&&cos(44*u+2*a)>0?stripe:plain)
  face.position.set(nose-14*curl,-walk*1.6-s.face*14*curl,nz)
  face.rotation.order='ZYX';face.rotation.set(s.tilt,-pitch,s.head-.81*s.face*curl)
  for(let i=0;i<2;i++){
   ears[i].rotation.y=-.12*s.turn-.23*max(0,cos(1.7*t+i))**48-.16*s.height/40
   const blink=1-smooth((Math.abs(t%3.8-2.85)-.025)/.083)
   eyes[i].scale.x=max(.08,1-max(blink,smooth((53-nz)/16)))
  }
  for(let i=0;i<4;i++){
   const front=i<2,d=i%2?1:-1
   const [x,y,z]=toe(s,i)
   const ax=(front?chest:hip)+.2*(x-(front?31:-32)),ay=(front?-walk:rear)+d*15,az=(front?cz:hz)
   const fold=clamp(1-(az-z)/54),joint=front?-1:1
   const knee=.46*ax+.54*x+joint*(5+fold*9),h=max(0,az-z)
   legs[i]([[ax,ay,az+10,0],[ax,ay,az,front?15:19],
    [knee,(ay+y)/2,z+.49*h,front?12:15],[x+joint*3,y,z+.23*h,10.6],
    [x,y,z+1,11,12],[x+2,y,z-6,9,10],[x+2,y,z-10,0]],true,
    u=>u>.75?cream:plain)
  }
  const path=[]
  let x=hip-19,y=rear,z=hz-12*sit
  for(let i=0;i<=18;i++){
   path.push([x,y,z,i===18?0:i===17?4:7.6-i*.17])
   const k=i/17
   const down=smooth((.53-tip)/.86)
   const restAngle=i<5?-.44:.018*sin(t*2-i*.31)
   const a=down*restAngle+(1-down)*(tip*(.22+1.31*sin(k*1.93))+.12*sin(t*3-3*k))
   const b=down*(s.tailSide)*(-.86+.84*cos(5*k)+-2.7*curl*k)
    +(1-down)*(.19*sin(3*t-k*4)-s.turn*(.45+k))
   x-=7*cos(a)*cos(b);y-=7*cos(a)*sin(b);z=max(6,z+7*sin(a))
  }
  tail(path,false,u=>cos(u*39)>0?stripe:plain)
  renderer.setRenderTarget(rt);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(poster,flat)
 }
 return {resize,coat,draw}
}
