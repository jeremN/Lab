import {toe,clamp,smooth} from './motion.mjs?v=180'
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
 return function update(nodes,vertical=false,paint=null,axis=up,rollTwist=0){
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
   if(vertical)tangent.lerp(axis,Number(vertical)).normalize()
   normal.crossVectors(tangent,side).normalize()
   side.crossVectors(normal,tangent).normalize()
   const turn=rollTwist*(2*smooth((i/(count-1)-.32)/.46)-1)
   const cs=cos(turn),sn=sin(turn)
   for(let j=0;j<sides;j++){
    const a=w*ring[j][0],b=h*ring[j][1],k=i*sides+j
    const u=cs*a-sn*b,v=sn*a+cs*b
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
 const mouth=new T.Vector3()
 const root=new T.Group(),face=new T.Group()
 scene.add(root);root.add(face)
 const fur=new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true})
 const iris=new T.MeshBasicMaterial({side:T.DoubleSide})
 const cream=[1,1.48,2.1],stripe=[.69,.48,.42],plain=[1,1,1]
 const body=sweep(root,fur,36,32),tail=sweep(root,fur,43,14)
 const limbAxis=new T.Vector3()
 const legs=Array.from({length:4},()=>sweep(root,fur,26))
 const head=sweep(face,fur,38,44)
 head([[1,0,-36,0],[4,0,-33,19,17],[4,0,-23,32,28],[3,0,-8,39,34],
  [0,0,7,40,35],[-2,0,20,39,33],[-3,0,28,30,26],[-3,0,32,0]],true,
  (t,u,v)=>t<.29&&v<-.6?cream:t>.63&&v<0&&Math.abs(u)<.53&&cos(17*u)>0?stripe:plain)
 const jaw=new T.Mesh(new T.SphereGeometry(1,16,10),new T.MeshBasicMaterial({color:0xab5454}))
 face.add(jaw);jaw.position.set(39,0,-10)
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
 // Sample the existing depth buffer for short overlap lines. Keep
 // the silhouette-only pass on older WebGL implementations.
 const detail=renderer.capabilities.isWebGL2
 if(detail)rt.depthTexture=new T.DepthTexture(1,1,T.UnsignedIntType)
 const poster=new T.Scene(),flat=new T.OrthographicCamera(-1,1,1,-1,0,2)
 const finish=new T.ShaderMaterial({defines:detail?{OVERLAPS:1}:{},
 uniforms:{picture:{value:rt.texture},depthMap:{value:rt.depthTexture},offset:{value:0},ink:{value:0}},
 vertexShader:'varying vec2 p; void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 p;uniform sampler2D picture;
 #ifdef OVERLAPS
 uniform sampler2D depthMap;
 uniform float offset,ink;
 float crease(vec2 uv,float z){
  float gap=(texture2D(depthMap,uv).r-z)*1299.;
  return smoothstep(5.,17.,gap)*(1.-smoothstep(100.,140.,gap));
 }
 #endif
 void main(){
  vec4 c=texture2D(picture,p);float a=c.a;
  if(a<.999)for(int i=0;i<16;i++){
   float b=float(i)*.39269908;
   a=max(a,texture2D(picture,p+.013*vec2(cos(b),sin(b))).a);
  }
  #ifdef OVERLAPS
  if(c.a>.999 && ink>0. && c.r<.1){
   float z=texture2D(depthMap,p).r;
   vec2 d=vec2(offset,0.);
   float line=max(max(crease(p+d,z),crease(p-d,z)),max(crease(p+d.yx,z),crease(p-d.yx,z)));
   c.rgb+=vec3(ink*line);
  }
  #endif
  gl_FragColor=vec4(c.rgb+vec3(1.,.993,.98)*(a-c.a),a);
 }`})
 poster.add(new T.Mesh(new T.PlaneGeometry(2,2),finish))
 function resize(px){
  const n=Math.min(850,Math.ceil(px*devicePixelRatio))
  renderer.setSize(n,n,false);rt.setSize(n,n)
  finish.uniforms.offset.value=max(1/n,.0037)
 }
 function coat(orange){
  finish.uniforms.ink.value=orange?0:.14
  fur.color.setRGB(...(orange?[1,.54,.22]:[.012,.013,.017]))
  iris.color.setRGB(...(orange?[.24,.105,.065]:[1,.74,.07]))
 }
 function draw(s){
  const [pelvis,hipHeight,chest,chestHeight,nose,nz,,,,,pitch,elevation]=s.pose
  const curl=s.curl,t=s.clock,walk=sin(s.phase*PI*2)*s.step
  root.rotation.order='ZYX';root.rotation.z=s.yaw;root.rotation.x=s.roll
  // Pivot around the rib cage in the cat's frame, not the world origin.
  const angle=s.roll,c=cos(angle),sn=sin(angle),weight=1-c
  const localY=31*sn
  root.position.set(-sin(s.yaw)*localY,cos(s.yaw)*localY,s.height+31*weight)
  const tuck=smooth(Math.abs(angle)/1.65)
  const rear=s.wiggle+sin(t*2)*.7+walk*2.7-s.hips*9-3*s.bank+s.loin*.48
  const shoulder=s.ribs
  const cz=chestHeight-3*s.compression-2*smooth(s.height/28)
  const blades=s.blades
  const crest=(blades[0].lift+blades[1].lift)*.34
  const twist=(blades[1].slide-blades[0].slide)*.18
  // Change the orientation of the same rib rings as the kitten sits.
  // Infer the blend from neck height, so a descending jump never folds the rump.
  const sit=smooth((nz-99)/17)
  // Arch in compression and flatten the lumbar section on extension.
  const air=smooth(s.height/28)
  const extend=smooth((-s.pose[8]-41)/29)
  const hz=hipHeight-5*extend-3*s.compression
  const arch=3*smooth((56-hz)/13)*(1-sit)*(1-curl)*smooth((nz-44)/24)
  const hip=pelvis+5*(1-sit)+3*extend
  const dx=chest-hip,dz=cz-hz,L=hypot(dx,dz),ux=dx/L,uz=dz/L
  const spine=[
   [hip-ux*31,rear,hz-uz*31,0,0],
   [hip-ux*24,rear,hz-uz*24,20,20],
   [hip-ux*12,rear,hz-uz*12,28,26-3*extend],
   [hip,rear,hz,30,28-4*extend],
   [hip+dx*.32,rear*.53+s.loin*.47-10*curl,hz+dz*.32+2+arch+.83*s.flex,30-2*extend,29-3*extend],
   [hip+dx*.68,shoulder*.48+s.waist*.52-9*curl, hz+dz*.68+2+.58*s.flex+.6*crest,30,30-2*extend],
   [chest,shoulder+twist,cz+crest,30,31],
   [chest+ux*15,shoulder,cz+uz*15,24,26],
   [chest+ux*30,0,cz+uz*30,0,0]]
  if(sit){
   const haunch=[[7,0,1,0,0],[7,0,4,33,38],[4,0,13,41,49],
    [1,0,31,44,53],[1,0,55,41,47],[5,0,65,39,44],[9,0,75,36,39],
    [15,0,91,27,30],[22,0,106,0,0]]
   spine.forEach((v,i)=>{for(let k=0;k<5;k++)v[k]+=(haunch[i][k]-v[k])*sit})
  }
  body(spine,sit,
   (u,a,b)=>b>.42&&u>.25&&u<.72&&cos(44*u+2*a)>0?stripe:plain,undefined,s.rollTwist)
  const dive=air*extend
  face.position.set(nose-14*curl-4*(1-sit),shoulder*.65-s.face*14*curl,nz+3*s.compression+.35*crest-7*dive)
  // Let the cheek rest on the ground while the shoulders turn underneath.
  const cheek=tuck*(39-(31+sn*face.position.y+c*(face.position.z-31)))
  face.position.y+=sn*cheek
  face.position.z+=c*cheek
  jaw.visible=s.yawn>.03
  if(jaw.visible)jaw.scale.set(3.2,5.6,8*s.yawn)
  face.rotation.order='ZYX';face.rotation.set(s.tilt*1.14-.54*sn+s.rollTwist,-pitch-.045+.16*dive,s.head-.81*s.face*curl)
  for(let i=0;i<2;i++){
   ears[i].rotation.x=-.26*sn+(i?1:-1)*.52*weight
   ears[i].rotation.y=.22*s.lean*s.pet*(i?1:-1)+-.13*s.turn-.18*s.ear-.22*max(0,cos((1.63+i*.18)*t+i))**60-.16*s.height/40
   const blink=1-smooth((Math.abs((t+.21*sin(.87*t))%4.1-2.85)-.017)/.079)
   eyes[i].scale.x=max(.08,1-max(s.yawn||0,s.pet,blink,smooth((53-nz)/16)*(1-.89*tuck)))
  }
  for(let i=0;i<4;i++){
   const front=i<2,d=i%2?1:-1
   const [px,py,lift]=toe(s,i)
   // Extend the hocks only while airborne. Zero offset at ground contact.
   const reach=front?0:smooth((-px-44)/34)
   const z=lift-11*air*reach
   const x=px+(front?2*sit:4-8*sit),y=py*(1-.12*sit)
   const pad=front?13:14
   const swing=x-(front?31:-32)
   const ax=front?chest+blades[i].slide+.08*swing:hip+.16*swing
   const rotation=front?s.rollTwist:-s.rollTwist
   const radius=d*(front?17+5*air:15)
   const ay=(front?shoulder:rear)+radius*cos(rotation)
   const az=(front?cz+blades[i].lift:hz+d*walk*2)+radius*sin(rotation)
   const joint=front?-1:1,h=max(0,az-z)
   const span=smooth((Math.abs(x-ax)-9)/22)
   const straight=span*(front?air:reach)
   const tuck=front?0:smooth((lift-10)/19)*(1-reach)
   const bend=joint*(5+clamp(1-h/54)*9+8*tuck)*(1-straight)
   // Tilt the section plane along the shin. Blend back to a flat sole
   // before touchdown so the toe never pivots through the ground.
   const tilt=span*(front?air:max(air,reach*smooth((lift-10)/7)))
   limbAxis.set((ax-x)*tilt,(ay-y)*tilt,max(20,h)).normalize()
   const {x:lx,y:ly,z:lz}=limbAxis
   legs[i]([[ax-(front?12:0),ay,az+(front?26:10),0],[ax,ay,az,front?18:20],
    [.46*ax+.54*x+bend,(ay+y)/2,z+.49*h,front?14:16],
    [x+.2*(ax-x)+.32*bend-6*tuck,y+.2*(ay-y),z+.2*h,pad],
    [x+2*lx,y+2*ly,z+2*lz,pad,pad],
    [x-6*lx,y-6*ly,z-6*lz,10,11],[x-10*lx,y-10*ly,z-10*lz,0]],true,
    u=>u>.75?cream:plain,limbAxis)
  }
  const path=[]
  const rise=air
  let x=hip-19,y=rear,z=hz-24*sit
  const segment=6.84-2.17*sit-1.52*rise
  for(let i=0;i<=18;i++){
   path.push([x,y,z,i===18?0:i===17?4:7.6-i*.17])
   const k=i/17
   const tip=elevation+(s.tailLift-elevation)*k
   const down=smooth((.53-tip)/.86)*(1-rise)
   const restAngle=i<5?-.44:-.1+.11*sin(t*2-i*.31)
   const high=tip*(.4+1.17*sin(k*2.08))+.12*sin(t*3-3*k)
   const a=down*restAngle+(1-down)*(high+(elevation+.07-high)*rise)
   const b=.69*k*((1-k)*s.tailSweep+k*s.tailTip)+down*s.tailSide*(-.86+.84*cos(5*k)*(1-sit)-2.7*curl*k-.32*sit*cos(PI*k))
    +(1-down)*(.19*sin(3*t-k*4)-(s.hips*(1-k)+s.tailTurn*k)*(.45+k)-.18*s.bank*k)
   x-=segment*cos(a)*cos(b);y-=segment*cos(a)*sin(b);z=max(6,z+segment*sin(a))
  }
  // Counter-rotate the relaxed tail about its base so it stays on the floor.
  if(angle){
   for(const node of path){
    const dy=node[1]-rear,dz=node[2]-hz
    node[1]=rear+c*dy+sn*dz
    node[2]=hz-sn*dy+c*dz
   }
  }
  tail(path,false,u=>cos(u*39)>0?stripe:plain)
  renderer.setRenderTarget(rt);renderer.render(scene,camera)
  if(s.mode==="carry")mouth.set(40,0,-40).applyMatrix4(face.matrixWorld).project(camera)
  renderer.setRenderTarget(null);renderer.render(poster,flat)
 }
 return {resize,coat,draw,mouth}
}
