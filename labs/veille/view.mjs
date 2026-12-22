import {architecture} from '../shared/architecture.mjs'
import {trace} from './optics.mjs'
import {mistLayer} from '../shared/mist.mjs'
import {furnace} from './furnace.mjs'
import {solidarity,grid,risks,canBuild,wave,budget as supplies} from './vigil.mjs'
const T=window.THREE,tau=Math.PI*2
export function view(canvas){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-20,20,20,-20,.1,160)
 camera.position.set(0,44,32);camera.lookAt(0,0,0);camera.updateMatrixWorld()
 const budget=canvasBudget(30),rays=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0)
 const bank=mistLayer(T,90,32/44)
 scene.add(bank.layer)
 renderer.shadowMap.enabled=true
 renderer.shadowMap.autoUpdate=false
 const floor=new T.Group();scene.add(floor)
 scene.fog=new T.FogExp2(0x161b35,.005)
 scene.add(new T.HemisphereLight(0xc5d5ff,0x775569,1.3))
 const moon=new T.DirectionalLight(0x97beff,1.5)
 moon.castShadow=true
 Object.assign(moon.shadow.camera,{left:-22,right:22,top:22,bottom:-22,near:.1,far:65})
 moon.shadow.camera.updateProjectionMatrix();moon.shadow.bias=-.0006
 moon.position.set(-10,16,-14);scene.add(moon)
 const sun=new T.PointLight(0xff991e,4,14);sun.position.set(0,6,0);scene.add(sun)
 const lit=new T.MeshLambertMaterial(),flat=new T.MeshBasicMaterial()
 const painted=new T.MeshLambertMaterial({vertexColors:true,flatShading:true})
 // The shared importer reserves a red value above 2 for lit panes.
 painted.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'if(diffuseColor.r>2.) outgoingLight=vec3(1.,.51,.115);\n#include <opaque_fragment>')
 }
 const cache=new Map()
 let latest
 function load(file){
  if(cache.has(file))return cache.get(file)
  cache.set(file,null)
  architecture(T,file).then(models=>{
   cache.set(file,models)
   if(latest.file===file)update(...latest.args)
  }).catch(()=>console.warn('Architecture simplifiée conservée'))
 }
 const box=new T.BoxGeometry(),spire=new T.ConeGeometry(1,1,5),drum=new T.CylinderGeometry(1,1,1,32)
 // Ridge along the depth of the house. Use one mesh for every pitched roof.
 const end=new T.Shape()
 end.moveTo(-.5,0);end.lineTo(.5,0);end.lineTo(0,1);end.closePath()
 const roof=new T.ExtrudeGeometry(end,{depth:1,bevelEnabled:false}).translate(0,0,-.5)
 // A single, faceted glacial basin beneath the city. Keep its central pad flat
 // so the ground plane used for placement remains aligned with the buildings.
 const spruce=new T.LatheGeometry([[0,-.44],[1,-.44],[.44,-.13],[.83,-.2],[.33,.09],[.61,.03],[0,.54]]
  .map(([r,y])=>new T.Vector2(r,y)),6)
 const basin=new T.PlaneGeometry(84,84,156,156).rotateX(-Math.PI/2)
 const pos=basin.attributes.position,ice=[]
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),z=pos.getZ(i),r=Math.hypot(x,z),a=Math.atan2(x,z)
  const noise=Math.sin(i*168.37)*.5+.5
  const rim=20+1.4*Math.cos(6*a)+Math.sin(a*13)+noise
  const ridge=Math.max(0,1-Math.abs(r-rim)/4)
  const height=ridge*ridge*(1.9+noise*1.25+Math.cos(9*a))
  pos.setY(i,height-.18+noise*.09)
  const snow=Math.max(0,Math.min(1,.12+height*.45+noise*.22+.08*Math.sin(x*2+z)+.1*Math.cos(r*3)-(r>23?.15:0)))
  const tint=new T.Color(0x182338).lerp(new T.Color(0x96bad1),snow)
  ice.push(tint.r,tint.g,tint.b)
 }
 basin.setAttribute('color',new T.Float32BufferAttribute(ice,3))
 basin.computeVertexNormals()
 const glacier=new T.Mesh(basin,new T.MeshLambertMaterial({vertexColors:true,flatShading:true}))
 glacier.receiveShadow=true;scene.add(glacier)
 const m=new T.Object3D(),color=new T.Color(),groups=new Map()
 function add(shape,x,y,z,w,h,d,col,a=0,glow=false){
  const key=shape.id+'-'+glow
  if(!groups.has(key))groups.set(key,{shape,glow,blocks:[]})
  m.position.set(x,y,z);m.rotation.set(0,a,0);m.scale.set(w,h,d);m.updateMatrix()
  groups.get(key).blocks.push([m.matrix.clone(),col])
 }
 const halo=document.createElement('canvas');halo.width=halo.height=96
 const ctx=halo.getContext('2d'),g=ctx.createRadialGradient(48,48,0,48,48,48)
 for(const [t,col] of [[0,'#ffffff'],[.22,'#ffffff88'],[.65,'#ffffff22'],[1,'#ffffff00']])g.addColorStop(t,col)
 ctx.fillStyle=g;ctx.fillRect(0,0,96,96)
 const map=new T.CanvasTexture(halo)
 function mist(color,opacity){return new T.SpriteMaterial({map,color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending})}
 const vapor=mist(0xd0e7f2,.45)
 const arc=mist(0x74edff,.58)
 const fire=mist(0xff8c20,.68),fog=mist(0x514b9c,.27),ember=mist(0xffc475,.95)
 const sprite=(mat,x,y,z,w,h)=>{const v=new T.Sprite(mat);v.position.set(x,y,z);v.scale.set(w,h,1);floor.add(v);return v}
 const city=canvas.parentElement,people=new T.InstancedMesh(box,flat,36*4)
 let departure=-100
 people.frustumCulled=false
 scene.add(people)
 const drift=[],walk=[]
 let beamIndex,placing=false
 const marks=new T.InstancedMesh(new T.RingGeometry(.55,.72,24).rotateX(-Math.PI/2),
  new T.MeshBasicMaterial({color:0x9dfde2,depthTest:false,depthWrite:false,transparent:true}),48)
 marks.renderOrder=10;marks.frustumCulled=false
 scene.add(marks)
 const calm=matchMedia('(prefers-reduced-motion: reduce)')
 // The beacon rotates with its fan of light, above the inhabited rings.
 const beacon=new T.Group()
 scene.add(beacon)
 const raysMesh=new T.BufferGeometry()
 raysMesh.setAttribute('position',new T.Float32BufferAttribute([0,8,0, -3,.3,-17, 3,.3,-17],3))
 raysMesh.setAttribute('color',new T.Float32BufferAttribute([1,.65,.2, 0,0,0, 0,0,0],3))
 const fan=new T.Mesh(raysMesh,new T.MeshBasicMaterial({side:T.DoubleSide,transparent:true,opacity:.32,vertexColors:true,depthWrite:false,blending:T.AdditiveBlending}))
 beacon.add(fan)
 const sweep=new T.PointLight(0xffaf55,23,11)
 sweep.position.set(0,4,-10);beacon.add(sweep)
 const snowGeo=new T.BufferGeometry(),flakes=new Float32Array(1280*3)
 for(let i=0;i<flakes.length;i+=3){
  flakes[i]=Math.sin(i*17.73)*21;flakes[i+1]=(i*.137)%17;flakes[i+2]=Math.cos(i*13.53)*22
 }
 snowGeo.setAttribute('position',new T.BufferAttribute(flakes,3))
 const snow=new T.Points(snowGeo,new T.PointsMaterial({color:0xc9e7ff,size:.084,opacity:.62,transparent:true,depthWrite:false}))
 snow.frustumCulled=false;scene.add(snow)
 const tower=furnace(T,scene,add,box,drum,spire,calm)
 let eclipse=false,heat=1
 let width,height,scale,labels,last=0,seed=1
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let close=null
 const steam=[]
 function update(s,buttons,place,detail=null){
  close=place?null:detail
  const file=budget.detail>=2||close!==null&&budget.detail===1?'rues.bin':'rues-mini.bin'
  latest={file,args:[s,buttons,place,detail]}
  const kit=load(file)||cache.get('rues-mini.bin')
  canvas.dataset.architecture=kit?file:'base'
  steam.length=0
  function building(name,x,z,w,h,d,a,on){
   // Instanced batches have one bounding box for the whole city. Skip distant
   // buildings in close-up, retaining a margin for roofs and shadows.
   if(close===-1&&city.clientWidth<city.clientHeight&&Math.hypot(x,z)>12)return
   if(close!==null&&close!==-1){
    const aspect=city.clientWidth/city.clientHeight
    const extent=Math.max(6.6,6*aspect)
    const angle=close*tau/6
    if(Math.abs(x-11.6*Math.sin(angle))>extent+4||Math.abs(z+11.6*Math.cos(angle))>extent/aspect*1.25+6)return
   }
   add(kit[name+(on?'':'Dark')],x,.06,z,w,h,d,on?0xffffff:0x869cc9,a)
   if(name==='works'&&on){
    for(const side of [-1,1]){
     const dx=side*.29*w,dz=-.44*d
     const px=x+dx*Math.cos(a)+dz*Math.sin(a),pz=z-dx*Math.sin(a)+dz*Math.cos(a)
     steam.push([sprite(vapor,px,h*2.76,pz,1,1),px,h*2.76])
    }
   }
  }
  const shadowSize=[512,1024,1536,2048][budget.detail]
  if(moon.shadow.mapSize.x!==shadowSize){
   moon.shadow.map?.dispose()
   moon.shadow.map=null
   moon.shadow.mapSize.set(shadowSize,shadowSize)
  }
  const fronts=wave(s)
  heat=supplies(s).heat
  beamIndex=s.tower===3||s.tower>=4&&!s.sweep?s.aim:null
  labels=buttons; eclipse=s.day%5===0
  for(const o of [...floor.children]){floor.remove(o);if(o.isInstancedMesh)o.dispose()}
  placing=!!place
  marks.count=0
  if(place){
   for(let i=0;i<6;i++)for(const radius of [9,13.5])for(const step of [-1.5,-.5,.5,1.5]){
    const a=i*tau/6+step*.263,x=radius*Math.sin(a),z=-radius*Math.cos(a)
    if(canBuild(s,i,place,x,z))marks.setMatrixAt(marks.count++,new T.Matrix4().makeTranslation(x,0,z))
   }
   marks.instanceMatrix.needsUpdate=true
  }
  groups.clear();walk.length=drift.length=0;seed=s.seed
  const on=grid(s),targets=risks(s)
  const {paths,streets}=trace(s,on)
  for(const {a,b,distance,block,reflected} of paths){
   const angle=Math.atan2(b.x-a.x,b.z-a.z)
   const tint=reflected?0xa9ffe3:0xfff7bf
   add(box,(a.x+b.x)/2,3,(a.z+b.z)/2,.094,.094,distance,tint,angle,true)
   for(let j=0;j<distance;j+=.8){
    const t=j/distance
    sprite(reflected?arc:ember,a.x+(b.x-a.x)*t,3,a.z+(b.z-a.z)*t,1.3,1.3)
   }
   sprite(block?fire:arc,b.x,3,b.z,4,4)
  }
  glacier.visible=budget.detail>0
  add(drum,0,-1.3,0,42,2,42,0x101928)
  for(let i=0;i<760;i++){
   const a=rand()*tau,r=18+rand()*18,h=1+rand()*6
   const x=r*Math.sin(a),z=-r*Math.cos(a),w=.23+h*.09
   add(budget.detail?spruce:spire,x,h*.35,z,w,h,w,i%2?0x1d3242:0x101a2d,a)
   if(budget.detail&&i%3===0){
    add(spire,x,h*.69,z,w*.57,h*.42,w*.57,0x89a6bf,a)
   }
  }
  for(const r of [3.3,7.3,11.3,15.4]){
   for(let j=0;j<144;j++){
    const a=j*tau/144
    const x=r*Math.sin(a),z=-r*Math.cos(a)
    add(box,x,0,z,r*.045,.19,.56,0x453e40,-a)
    if(budget.detail&&j%3===0){
     add(box,x,.11,z,.11,.08,.61,0x92745d,-a)
     if(j%9===0){
      add(drum,x,.38,z,.055,.69,.055,0x2a2330)
      add(box,x,.78,z,.15,.22,.15,0xffcb70,0,true)
     }
    }
   }
  }
  s.wards.forEach((ward,i)=>{
   const a=i*tau/6,litHere=on[i],light=litHere?0xffbe61:0x58638a
   const xy=(r,b=a)=>[r*Math.sin(b),-r*Math.cos(b)]
   if(fronts[i].shade){
    const [x,z]=xy(streets[i].limit)
    sprite(fire,x,3,z,3,3)
   }
   if(budget.detail){
    // Steam mains, retaining collars and paired arc lamps.
    for(const side of [-1,1]){
     const dx=side*.37*Math.cos(a),dz=side*.37*Math.sin(a)
     const [mx,mz]=xy(9)
     add(box,mx+dx,.23,mz+dz,.14,.16,13,0x84472c,-a)
     add(box,mx+dx,.32,mz+dz,.055,.045,13,heat?0xff932d:0x673c33,-a,!!heat)
     for(let r=3;r<=15;r++){
      const [x,z]=xy(r)
      add(box,x+dx,.24,z+dz,.22,.24,.14,0x39333b,-a)
      if(r%4!==0)continue
      add(drum,x+dx,.71,z+dz,.06,1.36,.06,0x332935)
      add(box,x+dx,1.47,z+dz,.19,.34,.19,light,-a,true)
      add(spire,x+dx,1.75,z+dz,.22,.26,.22,0x332935)
      if(litHere&&side===1&&r<=fronts[i].reach)sprite(fire,x,1.45,z,2.4,2.4)
     }
    }
   }
   for(let r=3;r<16;r+=.62){
    const [x,z]=xy(r)
    add(box,x,.11,z,.58,.18,.59,place?0xffd36b:litHere&&r<=fronts[i].reach?0xc37840:0x4c5265,-a,true)
    if(Math.round(r*10)%3===0)add(box,x,.42,z,.14,.67,.14,light,0,true)
   }
   // Steam accumulators and the raised pipe that feeds the outer tramway.
   for(const side of [-1,1])for(let n=0;n<3;n++){
    const b=a+side*(.14+n*.12),[x,z]=xy(16.8,b),h=1.35+.46*((i+n)%4)
    add(drum,x,h/2,z,.79,h,.79,litHere?0x81523b:0x33394d)
    for(const y of [.34,h-.22])add(drum,x,y,z,.83,.11,.83,0xba8645)
    add(spire,x,h+.19,z,.88,.4,.88,0x243241)
    add(drum,x,h+.6,z,.16,1,.16,0x393038)
    add(drum,x,h+1.1,z,.17,.1,.17,light,0,true)
    const [u,v]=xy(16,b)
    add(box,u,.87,v,2.1,.16,.17,0xac6737,-b)
    add(box,u,.45,v,.14,.9,.14,0x263645)
   }
   const incoming=(s.convoys||[]).filter(c=>c.to===i).flatMap(c=>Array(Math.min(36,c.count)).fill(c.from))
   for(let j=0;j<ward.n;j++){
    const from=incoming[j]
    walk.push({a,r:4+j%10*1.08,on:litHere,delta:from==null?0:((from-i+9)%6-3)*tau/6,delay:j*.17})
   }
   const bond=solidarity(ward)
   // Riveted walkways over the outer ring, then a gated curtain wall.
   if(bond>=2){
    for(const side of [-1,1]){
     const b=a+side*.263,[x,z]=xy(11.45,b)
     add(box,x,1.38,z,4.62,.21,.76,0x775645,-b)
     for(const edge of [-.34,.34]){
      const [rx,rz]=xy(11.45+edge,b)
      add(box,rx,1.84,rz,4.6,.062,.07,0xd39860,-b)
     }
     for(const step of [-.17,0,.17]){
      const [px,pz]=xy(11.32,b+step)
      add(box,px,.91,pz,.16,1.82,.81,0x343542,-b)
      add(box,px,1.94,pz,.16,.19,.16,light,-b,true)
     }
    }
   }
   if(bond===3||ward.sites.some(q=>q.id==='wall')){
    for(let n=-8;n<=8;n++){
     if(!n)continue
     const b=a+n*.059,[x,z]=xy(15.85,b),h=Math.abs(n)===1?2.45:1.55
     add(box,x,h/2,z,1,h,.62,0x414655,-b)
     add(box,x,h,z,1,.14,.71,0xa8967e,-b)
     add(box,x,h+.19,z,.52,.33,.62,0x616d80,-b)
     add(box,x,h-.43,z,.126,.31,.64,light,-b,true)
    }
   }
   for(let j=0;j<17;j++){
    const b=a+((j%6)-2.5)*.148,r=[5.55,9.3,13.4][Math.floor(j/6)]+rand()*.65
    const [x,z]=xy(r,b),h=.9+rand()*1.7+(i===5?.65:0)
    if(ward.sites.some(q=>Math.hypot(x-q.x,z-q.z)<1.9))continue
    const w=Math.min(r*.125,1.32)
    if(kit){
     const factory=(i===0||i===2||ward.job!==0)&&j%4===0
     const name=factory?'works':bond===3&&j%2?'guild':'house'
     building(name,x,z,w,.61+h*.21,.98,-b,litHere)
     continue
    }
    const facade=litHere?[0x894637,0x557180,0x705349,0xa3704b,0x94613a,0x6f5364][i]:0x30374d
    add(box,x,h/2,z,w,h,1.55,facade,-b)
    add(box,x,h,z,w+.14,.14,1.69,0xb0beca,-b)
    const offset=(u,v)=>[x+u*Math.cos(b)-v*Math.sin(b),z+u*Math.sin(b)+v*Math.cos(b)]
    if(i===0||i===2||j%4===0){
     const [cx,cz]=offset(w*.29,-.47)
     add(drum,cx,h+.85,cz,.124,1.95,.124,0x46363a)
     add(drum,cx,h+1.79,cz,.17,.12,.17,0xc88b50)
     if(litHere){
      add(drum,cx,h+1.87,cz,.1,.07,.1,0xff9836,0,true)
      drift.push([sprite(fog,cx,h+2.42,cz,1.4,2.1),cx,.2])
     }
    }
    if(budget.detail&&j%3!==0){
     const peak=.46+w*.26
     add(roof,x,h,z,w+.14,peak,1.76,litHere?0x633f36:0x252d40,-b)
     add(roof,x,h+.09,z,w+.16,peak,1.7,0xbfd2db,-b)
     add(box,x,h+peak+.09,z,.09,.09,1.81,0xd39860,-b)
     for(const side of [-1,1]){
      const [px,pz]=offset(w*.49*side,0)
      add(box,px,h*.5,pz,.085,h,1.62,0x342f39,-b)
     }
     if(budget.detail===3){
      add(box,x,h+.26,z,w*.26,.24,1.78,light,-b,true)
      add(box,x,h+.26,z,.045,.27,1.8,0x453747,-b)
      for(let y=.22;y<h;y+=.64)add(box,x,y,z,w+.08,.075,1.64,0x433d48,-b)
     }
    }else add(spire,x,h+.68,z,w*.86,1.6,1.25,litHere?0x683222:0x1d263b,-b)
    if(j%3===0)add(box,x,h+1.6,z,.07,1.2,.07,0xd59d62)
    for(let k=.47;k<h;k+=.64)for(const d of [-1,1]){
     const [fx,fz]=offset(d*w*.23,0)
     add(box,fx,k,fz,.14,.29,1.59,light,-b,true)
     if(d===1)add(box,x,k,z,w+.035,.21,.23,light,-b,true)
    }
   }
   for(const q of ward.sites){
    const {x,z,id}=q,h={lamp:4,home:2,mill:3,wall:2.6,chapel:4.7}[id]
    add(drum,x,.15,z,1.06,.3,1.06,0x575163)
    if(kit&&(id==='home'||id==='mill')){
     building(id==='mill'?'works':'guild',x,z,1.62,1.48,1.16,-a,litHere)
    }else if(id==='spot'||id==='mirror'){
     const ray=paths.find(p=>p.a===q)
     const angle=ray?Math.atan2(ray.b.x-x,ray.b.z-z):-a
     add(drum,x,1.5,z,.18,3,.18,0x71452f)
     for(const y of [.4,1.3,2.4])add(drum,x,y,z,.32,.14,.32,0xc58a44)
     if(id==='mirror'){
      add(box,x,3,z,1.94,1.88,.3,0xbc8a53,angle)
      add(box,x,3,z,1.64,1.58,.35,ray?0xbdfff3:0x7d9bac,angle,true)
     }else{
      add(box,x,3,z,1.16,1.14,1.46,0x526279,angle)
      for(const d of [-.51,0,.51,.76])add(box,x+d*Math.sin(angle),3,z+d*Math.cos(angle),1.27,1.23,.12,0xc58844,angle)
      add(box,x+.85*Math.sin(angle),3,z+.85*Math.cos(angle),1,1,.15,ray?0xfff8b5:0x415270,angle,true)
     }
     if(ray)sprite(id==='mirror'?arc:ember,x,3,z,4,4)
    }else if(id==='wall'){
     add(drum,x,h*.5,z,.96,h,.96,0x626981)
     for(const y of [.45,h-.48,h])add(drum,x,y,z,1.04,.21,1.04,0x353747)
     for(let j=0;j<10;j++){
      const a=tau*j/10
      add(box,x+.86*Math.cos(a),h+.33,z+.86*Math.sin(a),.33,.61,.32,0xb0a698,-a)
      add(box,x+.97*Math.cos(a),h-.81,z+.97*Math.sin(a),.1,.36,.14,light,-a,true)
     }
     add(drum,x,h+.12,z,.57,.1,.57,litHere?0xff803c:0x332934,0,true)
    }else if(id==='lamp'){
     add(drum,x,h/2,z,.22,h,.22,0x705345)
     add(drum,x,h,z,.44,1.05,.44,light,0,true)
     for(const y of [h-.6,h+.6])add(drum,x,y,z,.69,.19,.69,0x864422)
     add(spire,x,h+1.12,z,.73,1,.73,0x483349)
     if(litHere)sprite(fire,x,h,z,5,5)
    }else if(id==='mill'){
     add(box,x,h*.42,z,1.65,h*.84,1.35,0x6b4240)
     for(const v of [-1,1]){
      const top=h+1.52+.45*v
      add(drum,x+v*.43,top/2,z,.26,top,.26,0x48343d)
      for(const y of [h,top])add(drum,x+v*.43,y,z,.31,.2,.31,0xb67c4f)
      add(box,x+v*.42,1.2,z,.4,1,1.42,light,0,true)
      if(litHere&&ward.n>=3)drift.push([sprite(fog,x+v*.43,top+.8,z,2.4,3),x+v*.43,.36])
     }
    }else{
     add(box,x,h/2,z,1.45,h,1.53,id==='home'?0x955a44:0x65657a)
     add(spire,x,h+.77,z,1.19,1.79,1.19,id==='home'?0xab4837:0x354e6e)
     for(const v of [-1,1])for(let y=.7;y<h;y+=.8){
      add(box,x+.34*v,y,z,.21,.4,1.56,light,0,true)
      add(box,x,y,z+.34*v,1.5,.4,.21,light,0,true)
     }
     if(id==='chapel'){
      add(drum,x,h+1.6,z,.075,1.88,.075,0xe8c58b)
      add(box,x,h+2.14,z,.88,.11,.11,0xffebbd,0,true)
     }
    }
   }
   for(let j=0;j<6;j++){
    const [x,z]=xy(7+rand()*7,a+(rand()-.5)*.74)
    if(litHere)sprite(fire,x,1.8,z,4.7,4.7)
   }
   if(s.tower===5&&s.dawn){
    for(let j=0;j<20;j++){
     const b=a+(j-9.5)*tau/120
     const [x,z]=xy(15.95,b)
     add(box,x,.68,z,.82,.16,.13,0x95fbff,-b,true)
     if(j%5===0)sprite(arc,x,1,z,4,3)
    }
   }
   if(s.beam===i){
    for(const r of [9,13.5,15.7]){
     for(let j=-12;j<=12;j++){
      const b=a+j*.04,[x,z]=xy(r,b)
      add(box,x,.65,z,r*.04,.12,.14,0xffce69,-b,true)
     }
    }
    for(const side of [-1,1]){
     const [x,z]=xy(15.55,a+side*.46)
     add(drum,x,1.6,z,.18,3.2,.18,0xffd980,0,true)
     sprite(ember,x,3.1,z,4,4)
    }
   }else if(targets.includes(i)){
    const [x,z]=xy(14.5,a)
    for(const v of [-1,1]){
     add(spire,x+v*.58,2,z,.49,4,.5,0x080816)
     add(box,x+v*.58,2.4,z+.24,.29,.12,.17,0xff4630,0,true)
    }
   }
   for(let j=0;j<7;j++){
    const [x,z]=xy((litHere?17:10)+rand()*6-ward.rot,a+(rand()-.5))
    drift.push([sprite(fog,x,1+rand()*4,z,10,7),x])
   }
  })
  const {h,hot}=tower.update(s,fronts,heat,place||close===-1)
  sun.color.set(s.dawn?0x9feaff:hot);sun.position.y=h+.5
  sun.distance=10+heat*3
  const glowSize=close===-1?2:close===null?7+heat*2:5
  const halo=sprite(fire,0,h+1,0,glowSize,glowSize)
  halo.scale.x*=1.22
  sprite(ember,0,h+.25,0,3+heat,3+heat)
  fan.visible=s.tower>=3&&close!==-1
  sweep.visible=fan.visible
  raysMesh.attributes.position.setY(0,s.tower>=4?h+1:h-.5)
  raysMesh.attributes.position.needsUpdate=true
  for(const {shape,glow,blocks} of groups.values()){
   const mesh=new T.InstancedMesh(shape,shape.userData.architecture?painted:glow?flat:lit,blocks.length)
   blocks.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color.set(col))})
   mesh.castShadow=mesh.receiveShadow=!glow;floor.add(mesh)
  }
  renderer.shadowMap.needsUpdate=true
  resize()
 }
 let dirty=true
 function resize(){
  dirty=true
  width=city.clientWidth;height=city.clientHeight
  const zoom=close!==null
  const central=close===-1
  const az=close*tau/6
  camera.position.set(zoom?11.6*Math.sin(az):0,44,32-(zoom?11.6*Math.cos(az):0))
  if(central){
   const y=2.2+latest.args[0].tower*.86
   camera.position.set(13,25+y,45)
   camera.lookAt(0,y,0)
  }else camera.lookAt(camera.position.x,0,camera.position.z-32)
  camera.updateMatrixWorld()
  const w=central?Math.max(5.3,(5.5+latest.args[0].tower*.78)*width/height):zoom?Math.max(6.6,6*width/height):placing?Math.max(16.3,13.4*width/height):Math.max(21,18*width/height),h=w*height/width
  Object.assign(camera,{left:-w,right:w,top:h,bottom:-h});camera.updateProjectionMatrix()
  scale=budget.ratio(width,height)
  renderer.setSize(width*scale,height*scale,false)
  labels.forEach((b,i)=>{
   const a=i*tau/6
   b.hidden=zoom
   b.style.left=Math.max(46,Math.min(width-46,width/2+width*.5*19*Math.sin(a)/w))+'px'
   b.style.top=height/2-height*.5*16*Math.cos(a)/h+'px'
  })
 }
 function loop(now){
  requestAnimationFrame(loop)
  if(document.hidden||now-last<30||(!dirty&&document.querySelector("dialog[open]")))return
  budget.sample((now-last)/1000,resize);last=now
  const t=now/1000
  bank.time.value=t
  bank.layer.visible=(budget.detail>=2||budget.ratio()>1.1)&&!calm.matches
  if(marks.count)marks.material.opacity=calm.matches?.88:.8+.17*Math.sin(t*3)
  if(beamIndex!=null)beacon.rotation.y=-beamIndex*tau/6
  else if(!calm.matches)beacon.rotation.y=t*.27
  fan.material.opacity=(beamIndex!=null?.78:.32)*(close===null?1:.3)
  sweep.intensity=(beamIndex!=null?75:23)*(close===null?1:.13)
  snow.visible=!calm.matches
  snowGeo.setDrawRange(0,(eclipse?[240,680,960,1280]:[100,280,420,600])[budget.detail])
  if(snow.visible){
   for(let i=0;i<snowGeo.drawRange.count*3;i+=3){
    flakes[i+1]=(17+(i*.137)%17-t*(eclipse?4:1.15)*(1+(i%7)*.09)%17)%17
    flakes[i]=Math.sin(i*17.73)*21+Math.sin(t+i)*.65-flakes[i+1]*(eclipse?.58:.1)
   }
   snowGeo.attributes.position.needsUpdate=true
  }
  tower.tick(t,budget.detail)
  sun.intensity=(16+heat*12+(calm.matches?0:2*Math.sin(t*7)))*(close===null?1:.57)
  drift.forEach(([v,x,width=1.6],i)=>v.position.x=x+Math.sin(t*.36+i)*width)
  steam.forEach(([v,x,y],i)=>{
   const u=calm.matches?.4:(t*.36+i*.31)%1
   v.position.x=x+u*.88
   v.position.y=y+u*2.15
   v.scale.setScalar(.6+1.6*Math.sin(u*Math.PI))
  })
  people.count=0
  m.rotation.set(0,0,0)
  walk.forEach(({a,r,on,delta,delay},i)=>{
   const u=calm.matches||!delta?1:Math.max(0,Math.min(1,(t-departure-delay)/6))
   const b=a+delta*(1-Math.min(1,u/.68)),phase=calm.matches?0:Math.sin(7*t+i)
   const d=u===1?r+(calm.matches?0:.65*Math.sin(t+i)):15.4+(r-15.4)*Math.max(0,(u-.68)/.32)
   const x=Math.sin(b)*d,z=-Math.cos(b)*d,y=.47+phase*.044
   function part(dx,dy,w,h,c){
    m.position.set(x+dx,y+dy,z);m.scale.set(w,h,w);m.updateMatrix()
    people.setMatrixAt(people.count,m.matrix);people.setColorAt(people.count++,color.set(c))
   }
   part(0,0,.26,.45,on?0xc47740:0x545e80)
   part(0,.29,.21,.19,0xfac193)
   part(0,.42,.26,.1,0x272339)
   part(.21,.08,u<1?.29:.12,.21,on?0xffe684:0x8192bc)
  })
  if(people.count)people.instanceMatrix.needsUpdate=people.instanceColor.needsUpdate=true
  renderer.render(scene,camera)
  dirty=false
 }
 requestAnimationFrame(loop);new ResizeObserver(()=>{
  if(close!==null&&latest)update(...latest.args)
  else resize()
 }).observe(city)
 return {update,surge(fronts){departure=performance.now()/1000;tower.surge(fronts)},settings(dialog,refresh){
  budget.panel(dialog,canvas,refresh)
 },point(e){
  const rect=canvas.getBoundingClientRect()
  rays.setFromCamera({x:(e.clientX-rect.left)/width*2-1,y:1-(e.clientY-rect.top)/height*2},camera)
  return rays.ray.intersectPlane(plane,new T.Vector3())
 }}
}
