'use strict'
const storagePrefix=typeof faubourgsLab!=='undefined'?'faubourgs-':typeof nextLab!=='undefined'?'clairiere-next-':'clairiere-'
const T=THREE,$=s=>document.querySelector(s),canvas=$('canvas')
const {sin,cos,hypot,PI,abs,max,min}=Math,tau=PI*2,clamp=(n,a,b)=>max(a,min(b,n))
let renderer
try{renderer=new T.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})}
catch(e){$('#error').hidden=false;throw e}
const scene=new T.Scene(),camera=new T.OrthographicCamera(-12,12,8,-8,.1,180)
scene.fog=new T.Fog(0xffedc7,50,78)
scene.background=new T.Color(0xfdeac0)
const sun=new T.DirectionalLight(0xffe6bc,2),ambient=new T.HemisphereLight(0xfffaff,0xffddb4,1.55)
scene.add(sun,ambient)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.5,far:90})
sun.shadow.mapSize.set(2048,2048)
sun.shadow.bias=-.0002;sun.shadow.normalBias=.027
sun.shadow.radius=4.2
renderer.shadowMap.type=T.PCFShadowMap
renderer.shadowMap.autoUpdate=false
const N=145,half=18,groundGeo=new T.PlaneGeometry(36,36,N-1,N-1).rotateX(-PI/2)
const ground=new T.Mesh(groundGeo,new T.MeshLambertMaterial({vertexColors:true}))
const colors=new T.BufferAttribute(new Float32Array(N*N*3),3)
groundGeo.setAttribute('color',colors)
ground.receiveShadow=true
const lake=new T.Mesh(new T.PlaneGeometry(36,36).rotateX(-PI/2),new T.MeshLambertMaterial({color:0x62b9b3}))
lake.material.transparent=true;lake.receiveShadow=true
scene.add(ground,lake)
// Continue the outer rim below the water plane to mask the far side of the lake.
const skirt=new T.BufferGeometry(),edge=new T.BufferAttribute(new Float32Array(4*(N-1)*18),3)
skirt.setAttribute('position',edge)
const rim=new T.Mesh(skirt,new T.MeshLambertMaterial({side:T.DoubleSide}))
rim.frustumCulled=false;scene.add(rim)
function closeRim(tint){
 rim.material.color.copy(tint)
 const top=groundGeo.attributes.position
 let j=0
 function wall(a,b){
  for(const k of [a,b,a,b,b,a]){
   const index=j%6
   edge.setXYZ(j++,top.getX(k),index===2||index>=4?-3:top.getY(k),top.getZ(k))
  }
 }
 for(let i=0;i<N-1;i++){
  wall(i,i+1);wall(N*N-1-i,N*N-2-i)
  wall(i*N,(i+1)*N);wall((i+2)*N-1,(i+1)*N-1)
 }
 edge.needsUpdate=true;skirt.computeVertexNormals()
}
const shapes={
 farPost:new T.CylinderGeometry(1,1,1,8),farRock:new T.IcosahedronGeometry(1,0),
 box:new T.BoxGeometry(),round:new T.IcosahedronGeometry(1,0),soft:new T.DodecahedronGeometry(1,0),
 post:new T.CylinderGeometry(1,1,1,16),cone:new T.ConeGeometry(1,1,16),
 pine:new T.ConeGeometry(1,1,7),rock:new T.IcosahedronGeometry(1,1)
}
for(let i=0;i<10;i++){
 const taper=(9-i)/(10-i)
 shapes['slate'+i]=new T.CylinderGeometry(taper*.94,1,1,20,1)
}
const material=new T.MeshLambertMaterial({flatShading:false}),glass=new T.MeshBasicMaterial()
const matrix=new T.Object3D(),color=new T.Color(),local=new T.Matrix4(),base=new T.Matrix4()
const groups={},targets=[],smoke=[]
let borderCounts=null,owner=-1,seed=1,low=false,dirty=true
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
function origin(x=0,y=0,z=0,a=0){
 base.makeRotationY(a);base.setPosition(x,y,z);owner=-1
}
// Write directly into recycled instance buffers. Picking uses the parallel owner list.
function reserve(key,type,amount){
 let g=groups[key]
 if(!g||g.mesh.count+amount>g.mesh.instanceMatrix.count){
  const old=g?.mesh,mesh=new T.InstancedMesh(shapes[type],key==='rill'?streamSurface:key==='windows'?glass:key==='tuft'?foliage:['leaves','crown'].includes(key)?bough:material,max(old?old.count*2:512,(old?.count||0)+amount))
  if(type==='track')mesh.visible=false
  mesh.count=old?.count||0;mesh.frustumCulled=false
  mesh.castShadow=!['windows','tuft','leaves','crown'].includes(key);mesh.receiveShadow=true
  mesh.setColorAt(0,color.set(0xffffff))
  if(old){
   mesh.instanceMatrix.array.set(old.instanceMatrix.array);mesh.instanceColor.array.set(old.instanceColor.array)
   scene.remove(old);old.dispose()
  }
  g=groups[key]={mesh,ids:g?.ids||[]};scene.add(mesh)
 }
 return g
}
function part(type,tint,x,y,z,w,h,d,az=0,ay=0,ax=0){
 if(bent)return curvedPart(type,tint,x,y,z,w,h,d,az,ay,ax)
 const key=tint==='lit'?'windows':type
 const g=reserve(key,type,1)
 const i=g.mesh.count++
 matrix.position.set(x,y,z);matrix.rotation.set(ax,ay,az,'YXZ');matrix.scale.set(w,h,d);matrix.updateMatrix()
 g.mesh.setMatrixAt(i,local.multiplyMatrices(base,matrix.matrix))
 g.mesh.setColorAt(i,color.set(tint==='lit'?0xffffff:tint))
 g.ids[i]=owner
}
// Earth paths are shaded on the terrain. Invisible boxes retain selection.
shapes.track=shapes.box
shapes.blossom=shapes.round
const box=(...args)=>part('box',...args),ball=(...args)=>part('soft',...args)
function meadow(x,z){return .57+.12*sin(x*.53+z*.28)+.09*cos(z*.84)+.06*sin(x*1.1-z*.6)+max(0,hypot(x,z)-8)*.21*(1+.58*sin(x*.38+z*.21))}
function height(x,z){
 const u=clamp((x+half)*4,0,N-1.001),v=clamp((z+half)*4,0,N-1.001),i=Math.floor(u)+Math.floor(v)*N,h=state.h
 const row=j=>h[j]+(h[j+1]-h[j])*(u%1)
 const y=row(i)+(row(i+N)-row(i))*(v%1)
 if(probes)probes.push([x,z,y])
 return y
}
function brush(x,z,r,mode,amount){
 for(let j=max(0,Math.floor((z-r+half)*4));j<=min(N-1,(z+r+half)*4);j++)
 for(let i=max(0,Math.floor((x-r+half)*4));i<=min(N-1,(x+r+half)*4);i++){
  const k=j*N+i,d=hypot(i/4-half-x,j/4-half-z)/r
  if(d>=1)continue
  const f=(1-d*d)**2
  if(mode==='Étang')state.h[k]=min(state.h[k],meadow(i/4-half,j/4-half)-f*1.8)
  else if(mode==='Aplanir')state.h[k]+=f*(amount-state.h[k])*.67
  else state.h[k]=clamp(state.h[k]+f*amount,-2,4.2)
 }
}
function terrain(){
 tunnelStamp=null
 borderCounts=null
 const pos=groundGeo.attributes.position
 const tint=new T.Color(state.season===3?0xf5f2e6:state.biome===1?0xc1b080:state.biome===2?0x8bad72:[0x89b870,0xa4b95d,0xd3ab56][state.season])
 seed=72
 for(let i=0;i<N*N;i++){
  const x=pos.getX(i),z=pos.getZ(i),h=state.h[i]
  bedDepth.image.data[i]=Math.round(255*clamp((.08-h)/1.35,0,1))
  pos.setY(i,state.outline?max(-.18,h):h)
  color.copy(tint).multiplyScalar(.91+.15*sin(x*1.6+sin(z*2))*cos(z*.68)+rand()*.12)
  if(h<.27)color.lerp(new T.Color(0xe4c181),clamp((.27-h)*5,0,1))
  colors.setXYZ(i,color.r,color.g,color.b)
 }
 bedDepth.needsUpdate=true
 cutLand();closeRim(tint)
 pos.needsUpdate=colors.needsUpdate=true
 groundGeo.computeVertexNormals();groundGeo.computeBoundingSphere()
 dirty=true
}
function fresh(demo=true){
 state={h:Array.from({length:N*N},(_,i)=>meadow(i%N/4-half,Math.floor(i/N)/4-half)),items:[],time:15.5,cycle:false,weather:0,season:0,biome:0}
 if(!demo)return
 const put=(kind,x,z,props={})=>state.items.push({kind,x,z,...props})
 for(let i=0;i<18;i++)brush(5.6+1.5*sin(i*.5),-2+i*.68,3.55,'Étang')
 brush(5.6,2,4.4,'Étang')
 put('Maison',-1.3,-1.1,{w:4.7,d:3.3,h:2.55,roof:0,a:0})
 put('Maison',1.97,-1.64,{w:1.75,d:2.2,h:1.85,roof:1,a:0,noChimney:true})
 put('Tour',-4.1,-1.75,{w:2.26,h:4.94,roof:1,a:0})
 put('Maison',4.6,-6.4,{w:3.1,d:2.5,h:1.9,roof:2,a:-.4})
 put('Chemin',0,0,{points:[[-1.3,.45],[-1.4,1.6],[-.6,2.7],[.1,4],[.4,6],[-1,8],[-1.4,11],[1,17]],w:1.15})
 put('Chemin',0,0,{points:[[0,4],[2,4.55],[4,4.6],[7,4.6],[9,4],[10,2],[9,-4],[5,-5]],w:.86})
 put('Mur',0,0,{points:[[-6,-1],[-6,1],[-5,3],[-3,3.9],[1.9,3.9]],h:1.32})
 for(const [x,z,w] of [[-5,-3,1.22],[-7,1,1.14],[-4.9,1.4,.62],[2.65,-2.8,.87],[3.6,-4.5,.87],[8,1,.85],[9,5,1.36],[-8,6,.83],[-8,-5,1.3]])put('Arbre',x,z,{w})
 for(const [x,z] of [[-2.8,1],[-3.4,2],[-5,4.5],[1,1.2],[1.5,3.3],[2,5.3],[-2.8,4.7],[-2,5],[7,5.6],[-5.8,2]])put('Fleurs',x,z,{w:1})
 for(const [x,z] of [[-3.7,6],[-5,5.6],[2,7]])put('Mouton',x,z,{w:1})
}
let state
function tree(x,z,w,pine=false){
 const h=height(x,z)
 if(h<0)return
 origin(x,h,z)
 const leaf=[0x98be63,0x72a04e,0xe9943d,0xc3d3cc][state.season]
 part('post',0x76513c,0,w,0,.146*w,2.2*w,.146*w,-.16*sin(x+z))
 if(!low&&hypot(x,z)<13)for(let k=0;k<5;k++){
  const a=k*1.257+x
  part('post',0x815b42,.25*w*sin(a),.04*w,.25*w*cos(a),.09*w,.64*w,.09*w,0,a,1.93)
 }
 if(pine||state.biome===2){
  for(let i=0;i<6;i++){
   const radius=w*(1.09-.133*i),y=(1.34+.42*i)*w
   const c=state.season===3?0xe4e9e7:[0x375f54,0x376b5b,0x447663,0x497e61,0x568b69,0x6a996d][i]
   part('pine',c,0,y,0,radius,1.93*w,radius,0,i)
   if(!low)for(let j=0;j<7;j++){
    const a=j*tau/7+i
    part('pine',c,radius*.61*cos(a),y-.48*w,radius*.61*sin(a),radius*.39,.82*w,radius*.39,0,-a,.45)
   }
  }
 }else{
  const pink=state.season===0&&rand()<.18
  const c=pink?0xf6b6ae:state.season<2&&rand()<.45?0x559861:leaf
  for(let i=0;i<4;i++){
   const a=i*2.39+sin(x+z+i)*.49
   part('post',0x815b42,.31*w*sin(a),1.29*w,.31*w*cos(a),.076*w,1.58*w,.076*w,0,a,.55)
  }
  for(let i=0;i<7;i++){
   const a=i*2.4+x*.59,r=i?.67+rand()*.44:0,s=w*(.71+rand()*.53)
   const tone=i===0&&state.season===3?0xffffff:i===0&&pink?0xffc7ba:c
   const u=r*w*cos(a)+w*.39*sin(x+z),v=w*(i?1.98+rand()*1.14:3.33+.36*sin(x+z)),offset=r*w*sin(a)
   const light=color.set(tone).multiplyScalar(i?.77+.28*sin(i*8):1.24).getHex()
   if(i&&!low){
    // Forks terminate inside the actual canopy, including asymmetric crowns.
    const a=Math.atan2(u,offset),len=hypot(u,offset),bend=.64*len
    const y=1.02*w,elbow=y+.54*(v-y)
    part('post',0x815b42,.32*u,(y+elbow)/2,.32*offset,w*.065,hypot(bend,elbow-y),w*.065,0,a,Math.atan2(bend,elbow-y))
    part('post',0x906346,.82*u,(v+elbow)/2,.82*offset,w*.041,hypot(len-bend,v-elbow),w*.041,0,a,Math.atan2(len-bend,v-elbow))
   }
   part('rock',light,u,v,offset,s*.69,s*.59,s*.69,0,a)
   part(low||hypot(x,z)>12?'leaves':'crown',tone,u,v,offset,s*1.11,s*(.84+.18*cos(a)),s,.34*sin(a),a)
  }
 }
}
function flowers(x,z,w,species,density=1){
 const petal={Coquelicots:0xed3f2a,Marguerites:0xfffdf3,Lavande:0xa886dc,'Boutons d’or':0xffba24}[species]
 origin()
 for(let i=0;i<34*density;i++){
  const a=rand()*tau,r=w*Math.sqrt(rand()),u=x+cos(a)*r,v=z+sin(a)*r,h=height(u,v)
  if(h<0)continue
  const s=.07+rand()*.17
  part('round',0x638d37,u,h+s*.44,v,.1,s,.09,rand()-.5)
  if((species==='Lavande'||!petal||species==='Prairie')&&i%(low?11:7)===0&&state.season!==3)
   foxglove(u,h,v,.37+s*1.5,i)
  if(i%2)ball(petal||[0xfffaf0,0xffbf21,0xef7371,0xbc8de5][i%4===1?Math.floor(rand()*4):0],u,h+s*1.35,v,.082,.065,.08)
 }
}
function border(){
 if(borderCounts){
  for(const [key,n] of Object.entries(borderCounts))groups[key].mesh.count=n
  return
 }
 seed=561
 origin()
 for(let i=0;i<130&&!state.outline;i++){
  const a=rand()*tau,r=24+rand()*11
  ball(state.season===3?0xe5ebec:0x8dac63,cos(a)*r,-4.8,sin(a)*r,7,3+rand()*2.9,7)
 }
 for(let i=0;i<185&&!state.outline;i++){
  const x=rand()*35-17.5,z=rand()*35-17.5
  if(hypot(x,z)>12.5&&!(z>7&&x>-5&&x<14))tree(x,z,.58+rand()*.64,i%3===0)
 }
 origin()
 for(let i=0;i<(low?1800:7000);i++){
  const x=rand()*30-15,z=rand()*30-15,y=height(x,z)
  if(!inside(x,z))continue
  if(y<0){
   if(y>-.38&&i%3===0){
    ball(0x82a34e,x,.023,z,.17,.028,.16)
    if(i%2)ball(0xffc3af,x,.075,z,.071,.06,.073)
   }else if(y>-.6&&i%7===0)ball(0x86a455,x,.016,z,.12,.018,.14)
  }
  else if(y<.3){
   if(i%3===0)ball(0xa6a090,x,y,z,.27,.25,.23)
   else for(let j=0;j<3;j++)part('pine',0x719042,x+.065*j,y+.14,z,.045,.36+rand()*.39,.062,(j-1)*.27)
  }
  else if(i%6===0&&state.season!==3){
   const flower=i%18===0?0xffce68:0xfff0d7
   part('blossom',flower,x,y+.065,z,.049,.057,.046)
   if(!low&&sin(x+z*.44)>.2)for(let k=1;k<=4;k++){
    const u=x+.34*cos(k*8+x),v=z+.3*sin(k*7+z)
    if(inside(u,v))part('blossom',flower,u,height(u,v)+.085,v,.044,.036,.045)
   }
  }
  else part('tuft',state.season===3?0xd4dedb:0x99b852,x,y-.02,z,.18,.2,.17,0,i)
 }
 borderCounts=Object.fromEntries(Object.entries(groups).map(([key,g])=>[key,g.mesh.count]))
}

// A tapering spire of bells nestled in a basal rosette.
function foxglove(x,y,z,h,k){
 const c=k%3?0x9762da:0xe9a1d3
 part('box',0x587641,x,y+h*.47,z,.027,h,.028)
 for(let j=0;j<5;j++){
  const a=j*2.39+k,s=.083-.009*j
  part('round',j===4?0xf9dae9:c,x+s*.54*cos(a),y+h*(.48+j*.13),z+s*.54*sin(a),s,.087,s,a)
 }
}
