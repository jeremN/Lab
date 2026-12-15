'use strict'
const domain=(()=>{
 const spans=[]
 const priorPath=path,priorRebuild=rebuild,priorAnimate=animate,priorGarden=garden
 const priorWalk=stepCamera
 stepCamera=function(dt){
  const beforeX=walkX,beforeZ=walkZ
  priorWalk(dt)
  for(const p of spans){
   const u=(walkX-p.x)*p.c+(walkZ-p.z)*p.s
   const v=(walkZ-p.z)*p.c-(walkX-p.x)*p.s
   if(u<0||u>p.d||abs(v)>p.w/2)continue
   if(p.angle>.25){walkX=beforeX;walkZ=beforeZ;priorWalk(0)}
   else{visitor.position.y=p.y+.065+Number($('#eye').value);visitor.updateMatrixWorld()}
   break
  }
 }
 const arm=new T.Matrix4(),hinge=new T.Matrix4(),turn=new T.Matrix4()
 rebuild=function(){spans.length=0;priorRebuild()}
 path=function(o,id){
  if(!o.drawbridge||o.kind!=='Pont'||o.points.length!==2)return priorPath(o,id)
  const [[x,z],[u,v]]=o.points,d=hypot(u-x,v-z),a=-Math.atan2(v-z,u-x)
  const y=max(.29,height(x,z),height(u,v))+.08
  origin(x,y,z,a);owner=id
  for(const s of [-1,1]){
   box(timber,0,.62,s*o.w*.55,.21,2.1,.21)
   box(0xe2ba78,0,1.56,s*o.w*.55,.26,.14,.26)
  }
  const first=groups.box.mesh.count,n=Math.ceil(d/.21)
  for(let i=0;i<n;i++)box(i%2?0xa35d37:0xb67448,d*(i+.5)/n,0,0,d/n-.008,.13,o.w)
  for(const s of [-1,1])box(timber,d*.5,-.076,s*o.w*.38,d,.17,.12)
  const parts=[]
  for(let i=first;i<groups.box.mesh.count;i++){
   const m=new T.Matrix4()
   groups.box.mesh.getMatrixAt(i,m)
   parts.push([i,m])
  }
  const axis=new T.Matrix4().makeRotationY(a).setPosition(x,y,z)
  spans.push({axis,inverse:axis.clone().invert(),parts,angle:0,x,z,y,d,w:o.w,c:(u-x)/d,s:(v-z)/d})
 }
 animate=function(t){
  priorAnimate(t)
  for(const span of spans){
   const goal=$('#raiseSpan').checked?1.19:0
   const dt=clamp(t-(span.last??t),0,.1)
   span.last=t
   span.angle=still.matches?goal:span.angle+clamp(goal-span.angle,-1.25*dt,1.25*dt)
   hinge.copy(span.axis).multiply(turn.makeRotationZ(span.angle)).multiply(span.inverse)
   for(const [k,m] of span.parts)groups.box.mesh.setMatrixAt(k,arm.multiplyMatrices(hinge,m))
   groups.box.mesh.instanceMatrix.needsUpdate=true
  }
 }
 garden=function(o,id){
  if(o.kind==='Verger'){
   for(const i of [-1,1])for(const j of [-1,1]){
    const x=o.x+i*o.w*.78,z=o.z+j*o.w*.78,w=o.w*.57
    const starts=new Map(Object.values(groups).map(g=>[g,g.mesh.count]))
    tree(x,z,w)
    for(const g of Object.values(groups))g.ids.fill(id,starts.get(g)||0,g.mesh.count)
    origin(x,height(x,z),z);owner=id
    if(state.season!==3)for(let k=0;k<12;k++){
     const a=k*2.4
     ball([0xffdbdb,0xb7d252,0xce502a][state.season],w*cos(a)*.83,w*(1.56+.53*sin(k*7)),w*sin(a)*.83,.085,.09,.08)
    }
   }
   return
  }
  if(['Blé','Potager'].includes(o.kind)){
   const size=o.w
   origin(o.x,height(o.x,o.z),o.z,o.a||0);owner=id
   box(0x926448,0,-.17,0,2*size,.52,1.9*size)
   for(let j=0;j<6;j++){
    const u=(j-2.5)*.31*size
    box(0x764d32,u,.09,0,.22*size,.09,1.78*size)
    if(state.season===3)continue
    for(let i=0;i<8;i++){
     const z=(i-3.5)*.215*size
     if(o.kind==='Blé')part('tuft',[0x8db240,0xe3b44e,0xb8874e][state.season],u,.13,z,.25*size,[.31,.86,.16][state.season]*size,.28,0,i)
     else ball(state.season===2&&j%2?0xea8831:0x679140,u,.15,z,.14*size,state.season===0?.09:.18,.14*size)
    }
   }
   return
  }
  priorGarden(o,id)
 }
 greens.push('Verger');tools.Jardin.push('Verger')
 const oldSettings=settings
 settings=function(){
  oldSettings()
  const o=state.items[selected]
  if(o?.kind!=='Pont'||o.points.length!==2)return
  const b=document.createElement('button')
  b.textContent='Pont-levis';b.setAttribute('aria-pressed',String(!!o.drawbridge))
  b.onclick=()=>{const before=copy();o.drawbridge=!o.drawbridge;record(before);rebuild();settings()}
  $('#settings').append(b)
 }
 function generate(seed,theme=''){
  const names=Object.keys(regionalGardens)
  const region=i=>theme==='mix'?names[i]:theme
  const before=copy()
  fresh(false)
  const put=(kind,x,z,w,props={})=>state.items.push({kind,x,z,w,a:0,...props})
  const road=(kind,w,points,props={})=>state.items.push({kind,w,points,...props})
  const bend=z=>sin(z*.42+seed*.18)*.78
  for(let k=0;k<N*N;k++){
   const x=k%N/4-half,z=Math.floor(k/N)/4-half
   const slope=max(0,abs(x)-12)
   const bank=abs(x-bend(z))
   state.h[k]=clamp(.46+.06*cos(x+z)+.085*sin(z*.53)+slope*.33*(1+.35*sin(z+seed))+
    max(0,-z-12)*.35-1.16*clamp((2.3-bank)*1.5,0,1),-.8,4)
  }
  for(const side of [-1,1]){
   const z=side*5,x=side*7.6
   for(let i=0;i<4;i++){
    const a=side<0?0:PI,u=x+(i%2?1:-1)*1.46,v=z+(i<2?0:side*3.35)
    const style=region(i)||(side<0?'Riviera':'Flandres')
    put('Maison',u,v,3.04,{a,h:2.46+.14*cos(seed+i),d:2.51,roof:regionalGardens[style]?.[2]??(side<0?0:1),style,frame:!theme&&side>0,age:.31,extra:i===2?'Aile':undefined})
    road('Chemin',.88,[[side*3.4,v],[u,v]])
    if(theme){
     const [tree,prop]=regionalGardens[style]
     put(tree,u,side*(i<2?2:11),.82)
     put(prop,u+.64,v-side*1.91,.65,{a})
    }else put('Lanterne',side*3.6,v+.47,.7)
   }
   road('Pavés',1.18,[[side*3.4,-12],[side*3.4,12]])
   put('Puits',side*5,z-side*2.5,1)
   put('Verger',side*10,z-side*3,1.2)
   put('Potager',side*11,z,1)
   put('Blé',side*11,z+side*3,1.28)
   put('Poule',x,z-side*2,.93)
   put('Mouton',side*6,z+side*5,1)
   for(let i=0;i<14;i++)put(i%3?'Arbre':'Sapin',side*(13+sin(i+seed)),i*2.17-14,.9+.28*cos(i))
  }
  road('Pont couvert',1.38,[[-3.4,-5],[3.4,-5]])
  road('Pont',1.34,[[-3.4,5],[3.4,5]])
  // Stone keep on its own island. The south road opens the gate.
  for(let i=0;i<36;i++){
   const a=i*tau/36
   const x=8+4.8*cos(a),z=-6+4.7*sin(a)
   for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
    const row=Math.round((z+18)*4)+j,col=Math.round((x+18)*4)+k
    if(hypot(j,k)<3.7)state.h[row*N+col]=-.37
   }
  }
  const corners=[[5,-9],[11,-9],[11,-3],[5,-3]]
  road('Mur',.6,[...corners,corners[0]],{h:1.55,fort:true})
  for(const [x,z] of corners)put('Tour',x,z,1.46,{h:2.93,roof:1,sides:8})
  put('Maison',8,-6.8,3.45,{h:3.58,d:2.8,roof:regionalGardens[theme]?.[2]??1,style:regionalGardens[theme]?theme:'Hauts plateaux',extra:'Tour intégrée',frame:true})
  road('Pont',1.45,[[8,-3.6],[8,.1]],{drawbridge:true})
  road('Pavés',1.14,[[8,.1],[3.4,.1]])
  const points=[]
  for(let i=0;i<=30;i++){
   const x=-16+i*.5,z=5+.76*sin(i*.27+seed)
   const level=.36+max(0,11-i)*.112+(i<9?.77:0)
   for(let j=-3;j<=3;j++)for(let k=-1;k<=1;k++){
    const index=Math.round((z+18)*4+j)*N+(x+18)*4+k
    state.h[index]=(i>27?min(state.h[index],level):level)+.025*abs(j)
   }
   points.push([x,z])
  }
  road('Ruisseau',.9,points)
  put('Moulin à eau',-7,points[18][1]-.7,1)
  road('Chemin',.92,[[-3.4,3.3],[-7,3.3],[-7,points[18][1]-.7]])
  for(const s of [-1,1]){
   const x=bend(1)+s*1.65
   road('Pont',1.1,[[s*3.4,1],[x,1]])
   put('Tonneau',s*3.1,1.89,.8)
   put('Roseaux',x,2,.63)
  }
  state.time=15.3
  $('#raiseSpan').checked=false
  load();center();zoom=innerWidth<600?34:27;pitch=.78;yaw=.22;view()
  record(before);save()
 }
 $('#region').onclick=()=>{generate(clamp(Math.round(Number($('#seedNext').value)),0,999999),$('#valleyStyle').value);$('#book').close()}
 $('#raiseSpan').onchange=()=>{dirty=true}
 rebuild()
 return {generate,spans}
})()
