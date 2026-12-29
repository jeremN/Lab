import {traverse} from './traverse.js'
// The same metres-to-world ratio as the active bay. Geometry stays unloaded
// during ordinary docking, including on browsers without DecompressionStream.
export function outerDocks(T,root,request,skin){
 const yard=new T.Group(),selector=document.getElementById('quays')
 const tour=traverse(T,yard,request,matchMedia('(pointer:coarse)').matches)
 const slots=[[1400,-1200,0,-1700],[380,0,0,1700],[8000,1600,0,-6900],[8000,1600,0,6900]]
 root.add(yard)
 yard.visible=false
 const focus=new T.Vector3()
 let started=false,ready=false
 const hulls=[]
 async function build(){
  const {hull,alloy}=await import('./rts/hegemonie/model.js')
  const mat=alloy()
  const box=new T.BoxGeometry(),steel=new T.MeshStandardMaterial({color:0x555361,metalness:.58}),gold=new T.MeshBasicMaterial({color:0xffbb60})
  // Metre-space UVs, so a four-metre joint keeps the same width on a
  // loading jaw and the entire transverse girder.
  steel.onBeforeCompile=shader=>{
   shader.uniforms.skin28=skin
   shader.vertexShader='varying vec3 yardP;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   yardP=(instanceMatrix*vec4(position,1.)).xyz;`)
   shader.fragmentShader='varying vec3 yardP; uniform sampler2D skin28;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 face28=abs(cross(dFdx(yardP),dFdy(yardP)));
   vec2 panel28=face28.x>max(face28.y,face28.z)?yardP.zy:face28.z>face28.y?yardP.xy:yardP.xz;
   vec3 finish28=texture2D(skin28,panel28*.0045).rgb;
   vec2 pitch28=panel28/vec2(23.,12.);
   vec2 joint28=abs(fract(pitch28)-.5);
   float blur28=length(fwidth(pitch28));
   float rail28=smoothstep(.435,.49,max(joint28.x,joint28.y))*(1.-smoothstep(.2,.8,blur28));
   float code28=fract(sin(dot(mod(floor(pitch28),64.),vec2(25.1,14.4)))*812.);
   diffuseColor.rgb*=.16+.63*finish28.r+.31*code28-.15*rail28;
   diffuseColor.rgb+=vec3(.076,.03,.019)*smoothstep(.49,.85,finish28.b);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=.31+.44*finish28.g;`)
  }
  const trusses=[],lamps=[],temp=new T.Object3D()
  function add(list,x,y,z,w,h,d){
   temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix();list.push(temp.matrix.clone())
  }
  add(trusses,2500,-1350,0,425,330,15400)
  for(const s of [-1,1]){
   add(trusses,2265,-1350+s*121,0,66,38,15400)
   add(trusses,2500+s*105,-1158,0,39,62,15400)
  }
  add(trusses,1250,-1350,0,2500,310,350)
  add(trusses,0,-785,0,175,1250,175)
  for(let i=-25;i<=25;i++){
   add(trusses,2500,-1350,i*300,513,425,48)
   add(trusses,2295,-1330,i*300,87,106,261)
   add(lamps,2243,-1326,i*300,20,12,105)
   add(lamps,2235,-1160,i*300,40,58,80)
  }
  await Promise.all(slots.map(async([length,x,y,z],i)=>{
   const g=await hull(i,true),m=new T.Mesh(g,mat)
   const size=g.boundingBox.getSize(new T.Vector3())
   m.rotation.x=-Math.PI/2
   m.scale.setScalar(length/Math.max(size.x,size.y,size.z))
   m.position.set(x,y,z)
   yard.add(m)
   // Only the requested close-up needs its full Blender mesh.
   m.userData.height=size.z*m.scale.x;m.userData.floor=g.boundingBox.min.z*m.scale.x
   hulls[i]=m
   m.userData.focus=i+2;m.userData.low=g
   const floor=m.userData.floor-32
   const cradle=length*.5*size.y/Math.max(size.x,size.y,size.z)+.037*length
   // Obélisque & Oracle occupy vertical drydocks with opposed lifting jaws.
   // The two eight-kilometre keels use flying gantries and a radial cradle.
   for(const side of [-1,1]){
    if(i<2){
     const sideZ=z+side*cradle
     add(trusses,x,floor,sideZ,length*.21,length*.055,cradle*1.04)
     const levels=i===0?8:5
     for(let row=0;row<levels;row++){
      const y=floor+length*(row+.5)/levels
      const reach=i===0?.046:.029
      add(trusses,x,y,sideZ,length*reach,length/levels,length*.038)
      add(trusses,x,y,sideZ,length*.23,length*.011,length*.048)
      add(lamps,x-length*.116,y,sideZ,length*.004,length*.006,length*.039)
      if(row%2===0)add(trusses,x,y,sideZ-side*length*.029,length*.16,length*.025,length*.065)
     }
    }else if(i===2){
     for(let j=-3;j<=3;j++){
      const dx=x+j*length*.137
      add(trusses,dx,floor+.21*length,z+side*cradle,.017*length,.47*length,.018*length)
      add(trusses,dx,floor+.443*length,z+side*cradle*.53,.023*length,.018*length,cradle)
      add(lamps,dx,floor+.43*length,z+side*cradle*.64,.012*length,.007*length,cradle*.5)
     }
    }else{
     for(let j=-8;j<=8;j++){
      const a=j*.173,cy=y-.533*length*Math.cos(a),cz=z+.533*length*Math.sin(a)
      add(trusses,x+side*length*.15,cy,cz,length*.035,length*.05,length*.085)
      add(lamps,x+side*length*.17,cy,cz,length*.009,length*.018,length*.028)
     }
    }
   }
   add(trusses,(x+2500)*.5,-1350,z,Math.max(180,2500-x),180,240)
   const stem=Math.abs(1350+floor),breadth=Math.min(180,length*.24)
   for(const a of [-1,1])for(const b of [-1,1]){
    add(trusses,x+a*breadth*.36,(floor-1350)/2,z+b*breadth*.36,breadth*.18,stem,breadth*.18)
   }
   for(let j=0;j<12;j++){
    const level=floor-(1350+floor)*j/12
    add(trusses,x,level,z,breadth,Math.min(14,stem*.025),breadth)
    add(lamps,x-breadth*.508,level,z,2,2,breadth*.72)
    if(j%2===0)add(trusses,x,level,z,breadth*.53,stem/13,breadth*.53)
   }
   for(let j=-4;j<=4;j++){
    const dx=x+j*length*.089
    add(trusses,dx,floor,z,.078*length,.016*length,.415*length)
    for(const s of [-1,1]){
     add(trusses,dx,floor-.02*length,z+s*.12*length,.087*length,.028*length,.046*length)
     add(lamps,dx,floor-.016*length,z+s*.145*length,.061*length,.006*length,.004*length)
     add(trusses,dx,floor+.015*length,z+s*.211*length,.012*length,.065*length,.023*length)
    }
    for(const s of [-1,1]){
     add(trusses,dx,floor+.022*length,z+s*.195*length,length*.03,length*.057,length*.024)
     add(lamps,dx,floor+.054*length,z+s*.195*length,length*.021,length*.005,length*.015)
    }
   }
  }))
  for(const [list,material] of [[trusses,steel],[lamps,gold]]){
   const mesh=new T.InstancedMesh(box,material,list.length)
   list.forEach((v,i)=>mesh.setMatrixAt(i,v));yard.add(mesh)
  }
  ready=true;selector.options[1].textContent='Ensemble · 15,4 km'
  request()
 }
 selector.onchange=()=>{
  if(selector.selectedIndex&&!started){
   started=true;selector.options[1].textContent='Chargement…'
   build().catch(()=>{selector.selectedIndex=0;selector.options[1].textContent='Quais indisponibles';selector.disabled=true;request()})
  }
  request()
 }
 function hide(){selector.selectedIndex=0;yard.visible=false}
 function frame(camera,metre,station,t,progress=1){
  const n=selector.selectedIndex
  if(!n)return false
  yard.visible=true;yard.position.copy(station.position);yard.scale.setScalar(metre)
  const detail=document.body.classList.contains("tour30")?4:n
  const [length,x,y,z]=slots[n-2]||[15900,0,0,0]
  for(const ship of yard.children){
   if(!ship.userData.low)continue
   ship.geometry=(detail===ship.userData.focus&&ship.userData.high)||ship.userData.low
   if(ship.userData.focus===detail&&!ship.userData.detailed){
    ship.userData.detailed=true
    import('./rts/hegemonie/model.js').then(api=>api.hull(detail-2)).then(g=>{ship.userData.high=g;request()}).catch(()=>{ship.userData.focus=0})
   }
  }
  // Construct courses from keel to crown. Never edit the cached RTS buffers.
  const selected=hulls[n-2]
  if(selected&&progress<1){
   const src=selected.geometry
   if(selected.userData.source!==src){
    selected.userData.course?.dispose()
    const ids=src.index.array,pos=src.attributes.position
    const tri=Array.from({length:ids.length/3},(_,i)=>i*3)
    const height=k=>pos.getZ(ids[k])+pos.getZ(ids[k+1])+pos.getZ(ids[k+2])
    tri.sort((a,b)=>height(a)-height(b))
    const ordered=new ids.constructor(ids.length)
    tri.forEach((v,i)=>ordered.set(ids.subarray(v,v+3),3*i))
    const course=src.clone()
    course.setIndex(new T.BufferAttribute(ordered,1))
    selected.userData.source=src
    selected.userData.course=course
   }
   selected.geometry=selected.userData.course
   selected.geometry.setDrawRange(0,3*Math.floor(src.index.count*progress/3))
  }
  const target=focus.set(x,y,z).multiplyScalar(metre).add(station.position)
  const portrait=Math.max(0,1-camera.aspect)
  const d=metre*length*(2.39+portrait*(n===1?.36:1.04))/Math.min(1,camera.aspect)
  target.y-=portrait*d*.041
  camera.near=d*.003;camera.far=d*6;camera.updateProjectionMatrix()
  camera.position.set(-.84,.49,.32+.1*Math.sin(t*.09)).multiplyScalar(d).add(target)
  camera.lookAt(target)
  return true
 }
 return {tour,hide,frame,focus,get ready(){return ready},prepare(){
  selector.selectedIndex=1;selector.onchange()
 }}
}
