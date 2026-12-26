import {toe,clamp,smooth} from './motion.mjs?v=102'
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
 const up=new T.Vector3(0,0,1),tangent=new T.Vector3(),side=new T.Vector3(),normal=new T.Vector3()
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
   if(vertical)tangent.lerp(up,Number(vertical)).normalize()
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
 head([[1,0,-36,0],[4,0,-33,19,17],[4,0,-23,32,28],[3,0,-8,39,34],
  [0,0,7,40,35],[-2,0,20,39,33],[-3,0,28,30,26],[-3,0,32,0]],true,
  (t,u,v)=>t<.29&&v<-.6?cream:t>.63&&v<0&&Math.abs(u)<.53&&cos(17*u)>0?stripe:plain)
 const ears=[],eyes=[]
 for(const d of [-1,1]){
  const ear=new T.Group();ear.position.set(-2,d*19,12);face.add(ear)
  sweep(ear,fur,32)([[0,0,-11,0],[0,0,0,21,23],[0,d,14,21,21],
   [-1,2*d,23,18,17],[-2,4*d,34,14,12],[-3,5*d,44,8,7],
   [-4,6*d,49,5,4],[-4,6*d,51,0]],true)
  ears.push(ear)
  const eye=new T.Mesh(new T.TorusGeometry(8.1,1.39,8,40),iris)
  eye.position.set(34.6,d*16,3)
  eye.rotation.order='ZYX';eye.rotation.z=d*.37;eye.rotation.y=PI/2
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
  const [pelvis,hz,chest,cz,nose,nz,,,,,pitch,elevation]=s.pose
  const curl=s.curl,t=s.clock,walk=sin(s.phase*PI*2)*s.step
  root.rotation.order='ZYX';root.rotation.z=s.yaw;root.rotation.x=s.roll
  root.position.set(0,43*sin(s.roll),s.height+49*(1-cos(s.roll)))
  const rear=sin(t*2)*.7+walk*3-s.hips*12
  const shoulder=-walk*2.7+6*s.lead
  // Change the orientation of the same rib rings as the kitten sits.
  // Infer the blend from neck height, so a descending jump never folds the rump.
  const sit=smooth((nz-99)/17)
  const hip=pelvis+5*(1-sit)
  const dx=chest-hip,dz=cz-hz,L=hypot(dx,dz),ux=dx/L,uz=dz/L
  const spine=[
   [hip-ux*31,rear,hz-uz*31,0,0],
   [hip-ux*24,rear,hz-uz*24,20,20],
   [hip-ux*12,rear,hz-uz*12,28,26],
   [hip,rear,hz,30,28],
   [hip+dx*.42,-12*curl,hz+dz*.42+2,30,29],
   [chest,shoulder,cz,30,31],
   [chest+ux*15,shoulder,cz+uz*15,24,26],
   [chest+ux*30,0,cz+uz*30,0,0]]
  if(sit){
   const haunch=[[7,0,1,0,0],[7,0,4,33,38],[4,0,13,41,49],
    [1,0,31,44,53],[1,0,55,41,47],[9,0,75,36,39],
    [15,0,91,27,30],[22,0,106,0,0]]
   spine.forEach((v,i)=>{for(let k=0;k<5;k++)v[k]+=(haunch[i][k]-v[k])*sit})
  }
  body(spine,sit,
   (u,a,b)=>b>.42&&u>.25&&u<.72&&cos(44*u+2*a)>0?stripe:plain)
  face.position.set(nose-14*curl-4*(1-sit),shoulder*.83-s.face*14*curl,nz)
  face.rotation.order='ZYX';face.rotation.set(s.tilt*1.14,-pitch-.045,s.head-.81*s.face*curl)
  for(let i=0;i<2;i++){
   ears[i].rotation.y=-.13*s.turn-.18*s.ear-.22*max(0,cos((1.63+i*.18)*t+i))**60-.16*s.height/40
   const blink=1-smooth((Math.abs((t+.21*sin(.87*t))%4.1-2.85)-.017)/.079)
   eyes[i].scale.x=max(.08,1-max(blink,smooth((53-nz)/16)))
  }
  for(let i=0;i<4;i++){
   const front=i<2,d=i%2?1:-1
   const [px,py,lift]=toe(s,i)
   // Extend the hocks only while airborne. Zero offset at ground contact.
   const reach=front?0:smooth(s.height/25)*smooth((-px-42)/22)
   const z=lift-14*reach
   const x=px+(front?2*sit:4-8*sit)-14*reach,y=py*(1-.12*sit-.66*reach)
   const pad=front?13:14
   const swing=x-(front?31:-32)
   const ax=(front?chest:hip)+swing*(front?.32:.23)
   const ay=(front?shoulder:rear)+d*15,az=(front?cz:hz)+d*walk*2
   const fold=clamp(1-(az-z)/54),joint=front?-1:1
   const knee=.46*ax+.54*x+joint*(5+fold*9)*(1-reach),h=max(0,az-z)
   legs[i]([[ax,ay,az+10,0],[ax,ay,az,front?17:20],
    [knee,(ay+y)/2,z+.49*h,front?14:16],[x+joint*2,y,z+.23*h,pad],
    [x,y,z+2,pad,pad],[x+1,y,z-5,11,12],[x+1,y,z-10,0]],true,
    u=>u>.75?cream:plain)
  }
  const path=[]
  const rise=smooth(s.height/28)
  let x=hip-19,y=rear,z=hz-24*sit
  const segment=6.84-2.17*sit-1.26*rise
  for(let i=0;i<=18;i++){
   path.push([x,y,z,i===18?0:i===17?4:7.6-i*.17])
   const k=i/17
   const tip=elevation+(s.tailLift-elevation)*k
   const down=smooth((.53-tip)/.86)*(1-rise)
   const restAngle=i<5?-.44:-.1+.11*sin(t*2-i*.31)
   const high=tip*(.4+1.17*sin(k*2.08))+.12*sin(t*3-3*k)
   const a=down*restAngle+(1-down)*(high+(elevation+.12-high)*rise)
   const b=down*s.tailSide*(-.86+.84*cos(5*k)*(1-sit)-2.7*curl*k-.32*sit*cos(PI*k))
    +(1-down)*(.19*sin(3*t-k*4)-(s.hips*(1-k)+s.tailTurn*k)*(.45+k))
   x-=segment*cos(a)*cos(b);y-=segment*cos(a)*sin(b);z=max(6,z+segment*sin(a))
  }
  tail(path,false,u=>cos(u*39)>0?stripe:plain)
  renderer.setRenderTarget(rt);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(poster,flat)
 }
 return {resize,coat,draw}
}
