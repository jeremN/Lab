'use strict'
function waterworks(g,o,m){
 const len=o.len||3
 if(o.kind==='spring'){
  for(let i=0;i<8;i++){
   const a=TAU*i/8
   rock(g,m(i%2?0x83695e:0x9b816d),.24*sin(a),.04,.24*cos(a),.13,.14+.05*cos(3*a),.13)
  }
  cylinder(g,m(o.off?0x945a3f:0x53cdd4),0,.1,0,.146,.24)
  if(!o.off)rock(g,m(0xb9f9ee),0,.285,0,.084,.137,.084)
 }else if(o.kind==='pump'){
  box(g,m(0x235661),0,.39,0,len,.1,.11)
  for(const s of [-1,1]){
   const x=s*len/2
   cylinder(g,m(0x235661),x,-.32,0,.082,1.58)
   cylinder(g,m(s<0?0x49bdd0:0xf9ae45),x,.41,0,.13,.16)
  }
  cylinder(g,m(0x257777),0,.32,0,.23,.54)
  cylinder(g,m(0xf0af45),0,.6,0,.25,.085)
  rock(g,m(o.off?0xe03020:0x70dc8c),0,.74,0,.12,.12,.12)
  for(const s of [-1,1])box(g,m(0xffcd6e),len*.33,.47,.075*s,.24,.046,.054).rotation.y=s*.75
 }else if(o.kind==='weir'){
  box(g,m(0xa5653e),0,-1.12,0,len,2.18,.47)
  box(g,m(cream),0,-.045,0,len,.09,.51)
  for(const s of [-1,1]){
   box(g,m(brick),s*len/2,-.33,0,.23,1.6,.59)
   box(g,m(cream),s*len/2,.49,0,.31,.16,.68)
  }
 }
}
// A straight river follows a descending bed and starts at a spring.
function river(a,b){
 const dx=b.x-a.x,dz=b.z-a.z,l=dx*dx+dz*dz
 if(l<.09)return false
 const start=height(a.x,a.z)-.13,end=Math.min(start-.2,height(b.x,b.z)-.24,-.18)
 const width=.48*size
 for(let j=sea.margin;j<N-sea.margin;j++)for(let i=0;i<N;i++){
  const k=j*N+i,x=verts.getX(k)-a.x,z=verts.getZ(k)-a.z
  const t=clamp((x*dx+z*dz)/l,0,1),d=hypot(x-dx*t,z-dz*t)/width
  if(d>=1)continue
  const bed=Math.max(-1.7,start+(end-start)*t)
  if(heights[k]>bed)sea.sculpt(k,heights[k]+Math.min(1,(1-d)*2.7)*(bed-heights[k]))
 }
 objects.push({kind:'spring',size,angle:0,x:a.x,z:a.z,rate:Number($('#rate').value)})
 updateGround()
 return true
}
// Pool waterfall ribbons and eddies in one dynamic buffer each.
function riverEffects(){
 const capacity=360
 const falls=new T.BufferGeometry(),eddy=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(capacity*18),3)
 const foam=new T.BufferAttribute(new Float32Array(capacity*3),3)
 falls.setAttribute('position',positions);eddy.setAttribute('position',foam)
 const sheet=new T.Mesh(falls,new T.MeshBasicMaterial({color:0x83e4ec,transparent:true,opacity:.74,depthWrite:false,side:T.DoubleSide}))
 const bubbles=new T.Points(eddy,new T.PointsMaterial({color:0xe9fffa,size:.047,transparent:true,opacity:.9,depthWrite:false}))
 for(const mesh of [sheet,bubbles]){mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=3;scene.add(mesh)}
 const sites=[]
 let count=0
 function ribbon(i,j,q,sill){
  if(count>=capacity||Math.abs(q)<.001)return
  if(q<0){const t=i;i=j;j=t}
  const a=heights[i]+sea.depth[i],b=heights[j]+sea.depth[j]
  if(sill==null&&a-b<.085)return
  const x=verts.getX(i),z=verts.getZ(i),u=verts.getX(j),v=verts.getZ(j)
  const d=hypot(u-x,v-z)||.1,w=.064*(v-z)/d,h=.064*(x-u)/d
  const y=Math.max(a+.026,(sill??-10)+.04),top=sill==null?0:.78
  const px=x+(u-x)*top,pz=z+(v-z)*top
  function strip(x1,z1,y1,x2,z2,y2){
   if(count>=capacity)return
   const k=count++*6
   positions.setXYZ(k,x1-w,y1,z1-h);positions.setXYZ(k+1,x1+w,y1,z1+h);positions.setXYZ(k+2,x2+w,y2,z2+h)
   positions.setXYZ(k+3,x1-w,y1,z1-h);positions.setXYZ(k+4,x2+w,y2,z2+h);positions.setXYZ(k+5,x2-w,y2,z2-h)
  }
  if(top)strip(x,z,y,px,pz,y)
  strip(px,pz,y,u,v,b+.018)
  if(sites.length<capacity)sites.push([u,b+.04,v,1])
 }
 function collect(){
  count=0;sites.length=0
  for(const link of sea.pipes)if(link.kind==='weir')ribbon(link.a,link.b,link.flow,link.sill)
  const limit=(N-1-sea.margin)*N
  for(let i=(sea.margin+1)*N+1;i<limit-1;i++){
   if(sea.depth[i]<.002||!i||i%N===0||i%N===N-1)continue
   const u=sea.east[i],v=sea.south[i]
   if(Math.abs(u)>.001)ribbon(i,i+1,u)
   if(Math.abs(v)>.001)ribbon(i,i+N,v)
   if(sites.length>=capacity||Math.abs(u)+Math.abs(v)<.001)continue
   const curl=sea.south[i+1]-sea.south[i-1]-sea.east[i+N]+sea.east[i-N]
   if(Math.abs(curl)>.002)sites.push([verts.getX(i),heights[i]+sea.depth[i]+.024,verts.getZ(i),Math.sign(curl)])
  }
  sheet.visible=count>0;falls.setDrawRange(0,count*6);positions.needsUpdate=true
 }
 function animate(t){
  let n=0
  for(const [x,y,z,sign] of sites){
   const angle=sign*t*4+n*2.4
   foam.setXYZ(n++,x+.074*sin(angle),y+.025*sin(2*angle),z+.074*cos(angle))
  }
  bubbles.visible=n>0;eddy.setDrawRange(0,n);foam.needsUpdate=true
 }
 return {collect,animate}
}

// Two levels connected by a narrow stream. Keep the banks stable for the demo.
function cascadeScene(){
 const h=original.slice(),items=[]
 const center=z=>.55*sin(z*1.3)
 for(let i=0;i<h.length;i++){
  const x=verts.getX(i),z=verts.getZ(i)
  const d=hypot(x*.94,z)-.14*sin(x*3+z)-.19*cos(2*z+x)
  const bank=.38+1.25*(1-T.MathUtils.smoothstep(z,-.95,-.53))+.05*sin(3*x-z)
  const channel=Math.max(Math.abs(x-center(z))-.49,-3.3-z)
  const bed=(z<-.74?1.26:-.05)-.035*(z+1)
  h[i]=Math.max(-1.1,Math.min(bank,(5.1-d)*.75,bed+Math.max(0,channel)*1.8))
 }
 const {board}=islandScene({h})
 const model=new Shore(N,h)
 model.setBounds(board.margin)
 model.reset({mode:'hold',erosion:false})
 for(let i=0;i<h.length;i++){
  const z=verts.getZ(i)
  if(z<-.74&&z>-3.4&&Math.abs(verts.getX(i)-center(z))<.56)
   model.depth[i]=Math.max(0,1.47-.04*(z+1)-h[i])
 }
 function add(kind,x,z,size,angle=0,len=0){items.push({kind,x,z,size,angle,len})}
 add('spring',center(-2.8),-2.8,1)
 items.at(-1).rate=.085
 add('bridge',center(1.7),1.7,.85,0,2.7)
 for(const [x,z,size] of [[-2,-1.7,1],[-2.65,-1.4,.74],[-1.4,-2.36,.71],[1.56,-2.3,.96],[2,-1.76,.66],[3.6,.68,1],[3.1,1.28,.78],[-3.4,1.65,.8]])add('pine',x,z,size)
 for(const [x,z,size] of [[-1.42,-.8,.58],[.62,-.9,.45],[1.15,-.65,.65],[-1.62,-.35,.72],[-2.1,-.28,.4],[3.55,1.55,.56]])add('basalt',x,z,size)
 for(const [x,z] of [[-2.5,0],[1.46,0],[2.8,1.7],[1.36,2.6],[-1.72,2.87],[-3.22,2.15],[-1.9,-2.7]])add('grass',x,z,.88)
 return {board,h,items,coast:'boreal',water:model.snapshot()}
}
