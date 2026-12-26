'use strict'
{
 const islands=[[-9,-3,6.8],[8,-6,6.1],[5,9,5.8]]
 const piers=[[[-5,-4],[-1.9,-4]],[[4,-4],[1.2,-4]],[[7,-2],[7,1]],[[7,5],[7,2.7]]]
 $('#archipelago').onclick=()=>{
  const before=copy(),phase=Number($('#seedNext').value||0)*.05
  fresh(false);state.archipelago=true
  for(let i=0;i<N*N;i++){
   const x=i%N/4-half,z=Math.floor(i/N)/4-half
   state.h[i]=max(-1.55,...islands.map(([a,b,r])=>{
    const d=hypot(x-a,z-b)
    const rim=r-d+.34*cos(3*Math.atan2(z-b,x-a)+phase)+.23*sin(x+z)
    return min(.53+.09*sin(x+phase)+.05*cos(z),rim*.81)
   }))
  }
  const add=(kind,x,z,w,options={})=>state.items.push({kind,x,z,w,a:0,...options})
  const line=(kind,points,w=.8)=>state.items.push({kind,points,w})
  for(const [j,[x,z,r]] of islands.entries()){
   for(const side of [-1,1]){
    add('Maison',x+side*2,z-1.6,2.91,{h:2.5+.43*side,d:2.25,frame:true,age:.34,roof:j%2,balcony:true})
    add('Lanterne',x+side*2.7,z+.25,.7)
    add('Fleurs',x+side*1.25,z+.91,.89)
   }
   line('Pavés',[[x-3.6,z],[x,z+.4],[x+3.6,z]])
   line('Chemin',[[x,z-3.9],[x,z+.4],[x+.6,z+3.3]])
   for(const [u,v] of [[2.3,1.9],[3.3,2.1],[2.5,2.85]])add('Mouton',x+u,z+v,.72+.18*sin(u+j))
   add('Tour',x-2,z+2,1.8,{h:3.65,roof:1})
   for(let i=0;i<19;i++){
    const a=phase+i*2.4,u=x+cos(a)*(r-.92),v=z+sin(a)*(r-.92)
    if((abs(u-7)<1.9&&v> -5&&v<9)||(abs(v+4)<1.8&&u> -8&&u<7))continue
    add(i%4?'Arbre':'Rocher',u,v,.82+.29*sin(i))
   }
  }
  for(const [i,[start,end]] of piers.entries()){
   const [x,z]=islands[[0,1,1,2][i]]
   line('Chemin',[[x,z+.4],start])
   line('Pont',[start,end],1.16)
   add('Lanterne',end[0]-.48,end[1]+.45,.75)
  }
  for(const [x,z] of [[-8,3.8],[11,-.8],[1,13.4]]){
   add('Maison',x,z,2.38,{h:1.75,d:1.94,roof:0,frame:true,jetty:true,lift:.48})
   line('Pont',[[x,z],[x,z-2.95]],1.12)
  }
  state.time=15.4;$('#book').close();load();center()
  yaw=.19;pitch=.84;zoom=innerWidth<620?33:30;view();record(before);save()
 }
 // All boats, posts and pedestrians share one draw call.
 const batch=new T.InstancedMesh(shapes.box,new T.MeshLambertMaterial(),448)
 batch.frustumCulled=false;batch.castShadow=true;scene.add(batch)
 const temp=new T.Object3D(),tint=new T.Color()
 let routes=[],roads=[],posts=[]
 const previous=rebuild,prior=animate
 function survey(){
  roads=[];routes=[];posts=[]
  if(!state.archipelago)return
  const piers=[]
  for(const o of state.items){
   if(o.kind==='Maison'&&o.jetty)posts.push(o)
   if(o.kind==='Pont')piers.push(o.points.at(-1))
   if(!['Chemin','Pavés'].includes(o.kind))continue
   let length=0
   const edges=[]
   eachEdge(o,(x,z,c,s,l)=>{edges.push({x,z,c,s,l});length+=l})
   if(length>2)roads.push({edges,length,market:o.kind==='Pavés'})
  }
  for(const [a,b] of [[[-1.9,-4],[1.2,-4]],[[7,1],[7,2.7]]]){
   if(![a,b].every(v=>piers.some(q=>hypot(v[0]-q[0],v[1]-q[1])<.15)))continue
   const [x,z]=a,dx=b[0]-x,dz=b[1]-z
   let clear=true
   for(let i=1;i<20;i++)if(height(x+dx*i/20,z+dz*i/20)>.01)clear=false
   if(clear)routes.push({x,z,dx,dz})
  }
 }
 rebuild=function(){previous();survey()}
 survey()
 function piece(x,y,z,w,h,d,col,a=0,tilt=0){
  if(batch.count===448)return
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(tilt,a,0,'YXZ');temp.updateMatrix()
  batch.setColorAt(batch.count,tint.set(col));batch.setMatrixAt(batch.count++,temp.matrix)
 }
 function villager(x,y,z,a,k,coat){
  piece(x,y+.27,z,.2,.29,.16,coat,a)
  piece(x,y+.5,z,.16,.17,.16,0xf1ba8c,a)
  piece(x,y+.59,z,.23,.074,.21,0x714433,a)
  for(const s of [-1,1])piece(x+s*.055*cos(a)+k*s*sin(a),y+.08,z-s*.055*sin(a)+k*s*cos(a),.068,.17,.084,0x443335,a)
 }
 animate=function(t){
  prior(t);batch.visible=!!state.archipelago
  if(!batch.visible)return
  batch.count=0
  for(const o of posts)for(const u of [-1,1])for(const v of [-1,1])
   piece(o.x+u*o.w*.41,-.26,o.z+v*o.d*.39,.18,1.65,.18,0x684130)
  // Fish from the outside edge of each surviving pier. Reclaiming the
  // adjacent water or removing a pier also removes its fishing spot.
  if(state.time>=5&&state.time<19)routes.forEach(({x,z,dx,dz},i)=>{
   const a=Math.atan2(dx,dz)+Math.PI/2,c=sin(a),s=cos(a)
   const u=x-.36*dx+.39*c,v=z-.36*dz+.39*s
   if(height(u+c,v+s)>.01)return
   const catchPhase=Math.pow(max(0,sin(.71*t+i*3)),12)
   const rise=.27+catchPhase*.38
   villager(u,.36,v,a,0,0x334952)
   piece(u+.5*c,.71+rise*.5,v+.5*s,.035,.038,hypot(1,rise),0x6e3e1f,a,-Math.atan(rise))
   const bob=.045+.027*sin(t*4)+catchPhase*.42
   piece(u+c,bob,v+s,.088,.11,.088,0xd6442b)
   piece(u+c,(bob+.71+rise)*.5,v+s,.014,.71+rise-bob,.014,0xddd4aa)
   if(catchPhase>.31)piece(u+c,bob-.1,v+s,.08,.2,.08,0x77bcb3,a)
  })
  // The stalls follow paved squares, even after the player moves a road.
  const day=state.time>7&&state.time<18
  if(day)roads.filter(r=>r.market).slice(0,3).forEach(({edges},i)=>{
   const e=edges[0],x=e.x+e.c*e.l*.59,z=e.z+e.s*e.l*.59+.74,y=height(x,z)
   if(y<.1)return
   const color=[0xb04833,0x33797d,0xbc8339][i]
   piece(x,y+.34,z,1.27,.25,.58,0x945231)
   for(const s of [-1,1])piece(x+s*.56,y+.52,z,.052,1.04,.06,0x6a462e)
   for(let j=-3;j<=3;j++){
    piece(x+.2*j,y+1,z,.203,.09,.9,j%2?color:0xffe6bc)
    piece(x+.2*j,y+.92,z-.44,.2,.16,.05,j%2?color:0xffe6bc)
    piece(x+.165*j,y+.53,z,.13,.14,.18,j%3?0xe18d28:0x8eaa46,j)
   }
   villager(x,y,z+.38,Math.PI,0,color)
  })
  routes.forEach(({x,z,dx,dz},i)=>{
   const phase=t*.42+i*2,f=.5+.36*clamp(1.16*sin(phase),-1,1)
   const a=Math.atan2(dx,dz),u=x+dx*f,v=z+dz*f,y=.13+.028*sin(2*t+i)
   const part=(s,h,l,w,d,b,c)=>piece(u+s*cos(a)+l*sin(a),y+h,v-s*sin(a)+l*cos(a),w,d,b,c,a)
   for(let j=-3;j<=3;j++)part(0,0,j*.16,.66-.023*j*j,.24,.17,j%2?0x965233:0xb76e3d)
   for(const s of [-1,1]){
    part(.27*s,.15,0,.065,.13,.78,0xf0cd91)
    part(s*.23,.37,-.15,.048,.62,.045,0x522f26)
   }
   part(0,.71,-.15,.73,.11,.63,i?0x43888e:0xbe4f31)
   const direction=cos(phase)>0?1:-1
   const rowing=Math.abs(1.16*sin(phase))<1
   const pull=rowing?sin(t*4.2)*.34:0
   villager(u,y+.12,v,a+(direction<0?Math.PI:0),0,0x355d70)
   // During the stop the blades lift clear and a parcel changes hands.
   for(const side of [-1,1]){
    const lift=rowing?.1*max(0,cos(t*4.2)):.19
    const end=direction*pull
    const yaw=a+Math.atan2(side*.54,end)
    const span=hypot(.54,end)
    piece(u+side*.41*cos(a)+end*.5*sin(a),y+.15+lift*.5,v-side*.41*sin(a)+end*.5*cos(a),
          .043,.04,hypot(span,.46-lift),0x6d4325,yaw,Math.atan2(.46-lift,span))
    part(side*.68,-.08+lift,end,.115,.045,.18,0xedc687)
    if(rowing)for(let k=0;k<4;k++){
     const trail=(t*1.6+k/4)%1
     part(side*(.27+.26*trail),.015-y,-direction*(.36+.56*trail),.055*(1-trail),.02,.16,0xc0ebe0)
    }
   }
   const load=clamp((cos(phase)+.45)*1.12,0,1)
   if(load>.01){
    part(0,.22,.33,.31*load,.24*load,.25*load,0xbc743c)
    part(0,.23,.33,.062*load,.25*load,.26*load,0xf2cc81)
   }
  })
  if(state.time>5&&state.time<21)roads.slice(0,10).forEach(({edges,length},i)=>{
   const pause=day?2.6:.8,cycle=length+pause
   const time=(t*(.53+i*.018)+i*1.37)%(2*cycle)
   const f=time<cycle?min(length,time):length+min(length,time-cycle)
   const waiting=time%cycle>=length
   let r=min(f,2*length-f)
   for(const {x,z,c,s,l} of edges){
    if(r>l){r-=l;continue}
    const u=x+c*r,v=z+s*r
    const a=Math.atan2(c,s)+(f>length?Math.PI:0),y=height(u,v)+.07
    if(y<.05)break
    villager(u,y,v,a,waiting?0:.07*sin(t*9+i),[0xad482b,0x455483,0x38745c][i%3])
    if(day&&i%4===0){
     const x=u-.47*sin(a),z=v-.47*cos(a)
     piece(x,y+.24,z,.46,.18,.54,0x975734,a)
     for(const side of [-1,1]){
      piece(x+side*.26*cos(a),y+.15,z-side*.26*sin(a),.08,.29,.28,0x563324,a)
      piece(x+side*.12*cos(a),y+.4,z-side*.12*sin(a),.21,.17,.34,0xd39845,a)
     }
    }
    break
   }
  })
  batch.instanceMatrix.needsUpdate=true
  if(batch.instanceColor)batch.instanceColor.needsUpdate=true
 }
}
