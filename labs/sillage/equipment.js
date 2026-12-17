import {assembly} from './assemblies.js'
export const slots=[
 ['Propulsion','Tuyère standard','Poussée normale','Injecteur haute pression','Poussée +20 % · cadence −5 %'],
 ['Protection','Cloison standard','Masse normale','Blindage composite','Coque +2 · poussée −8 %'],
 ['Armement','Cellule standard','Cadence normale','Condensateur rapide','Cadence +25 % · coque −1']
]
export function kit(kind){
 let bits=0
 try{bits=Number(localStorage.getItem('sillage-kit-'+kind))&7}catch{}
 return {bits,drive:(bits&1?1.2:1)*(bits&2?.92:1),hp:(bits&2?2:0)-(bits&4?1:0),rate:(bits&4?1.25:1)*(bits&1?.95:1)}
}
export function equip(p,kind){
 const k=kit(kind)
 p.baseDrive*=k.drive;p.hp+=k.hp;p.maxHp+=k.hp;p.rate=k.rate
}
export function inspection(T,body,canvas,request){
 const up=new T.Vector3(0,1,0),link=new T.Vector3()
 const $=id=>document.getElementById(id),root=new T.Group(),ray=new T.Raycaster()
 body.add(root)
 const cube=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16),parts=[]
 const mats=[0x243446,0xc3cbd1,0xda812d,0x68ddff,0x52667a,0xffcb5e].map(color=>new T.MeshStandardMaterial({color,metalness:.55,roughness:.36}))
 function piece(group,m,x,y,z,w,h,d,cylinder=false){
  const obj=new T.Mesh(cylinder?tube:cube,mats[m])
  obj.position.set(x,y,z);obj.scale.set(w,h,d);group.add(obj);return obj
 }
 // Keep hinge and piston transforms independent. Batch the fixed fittings.
 const fixedMaterial=new T.MeshStandardMaterial({metalness:.55,roughness:.36})
 function batch(group,exclude){
  for(const geo of [cube,tube]){
   const meshes=group.children.filter(o=>o.geometry===geo&&!exclude.has(o))
   if(meshes.length<2)continue
   const pack=new T.InstancedMesh(geo,fixedMaterial,meshes.length)
   meshes.forEach((m,i)=>{
    m.updateMatrix();pack.setMatrixAt(i,m.matrix);pack.setColorAt(i,m.material.color)
    group.remove(m)
   })
   group.add(pack)
  }
 }
 let spread=0
 let kind,index=-1,blend=0,focus=new T.Vector3(),start
 function select(i){
  if(i<0)spread=0
  index=i
  $('component').textContent=spread?'Touche une pièce pour identifier sa fonction.':''
  $('explode').textContent=['Vue éclatée','Extraire les modules','Remonter'][spread]
  $('explode').setAttribute('aria-pressed',String(!!spread))
  $('tech').hidden=i<0
  $('dockTools').hidden=i>=0
  document.body.classList.toggle('technical',i>=0)
  if(i>=0){
   const on=!!(kit(kind).bits&1<<i),s=slots[i]
   $('slot').value=i
   $('part').textContent=s[on?3:1]+' · '+s[on?4:2]
   $('replace').textContent='Monter '+s[on?1:3].toLowerCase()+' · '+s[on?2:4]
   $('result').textContent=''
  }
  request()
 }
 $('explode').onclick=()=>{spread=(spread+1)%3;select(index)}
 $('inspectTech').onclick=()=>select(0)
 $('slot').onchange=e=>select(+e.target.value)
 $('exitTech').onclick=()=>select(-1)
 $('replace').onclick=()=>{
  try{localStorage.setItem('sillage-kit-'+kind,kit(kind).bits^(1<<index))}
  catch{$('result').textContent='Stockage indisponible';return}
  refresh();select(index);$('result').textContent='Installé · prochain départ'
 }
 function refresh(){
  const bits=kit(kind).bits
  parts.forEach(({cells},i)=>cells.forEach(({trim})=>trim.forEach(m=>m.material=mats[bits&1<<i?5:3])))
 }
 function mount(mesh,id){
  kind=id
  root.traverse(o=>{if(o.isInstancedMesh)o.dispose()})
  root.clear();parts.length=0;index=-1;blend=0;focus.set(0,0,0)
  if(id==='halo'||id==='hive')return
  const p=mesh.geometry.attributes.position
  for(const [i,x] of [-1.12,-.42,.27].entries()){
   const y=id==='fork'&&i===2?.59:0
   let z=-1
   for(let j=0;j<p.count;j++)if(Math.abs(p.getX(j)-x)<.19&&Math.abs(p.getY(j)-y)<.24)z=Math.max(z,p.getZ(j))
   z=Math.min(.57,Math.max(.17,z))
   const group=new T.Group(),lid=new T.Group()
   group.position.set(x,y,z);root.add(group)
   piece(group,0,0,0,-.077,.41,.38,.19)
   for(const s of [-1,1]){
    piece(group,4,0,s*.175,.052,.408,.028,.1)
    piece(group,1,s*.19,0,.05,.03,.35,.095)
    piece(group,2,s*.128,.192,.105,.076,.044,.042)
   }
   const cells=assembly(T,group,i,id,piece)
   group.add(lid);lid.position.set(0,.176,.112)
   piece(lid,4,0,-.176,0,.406,.35,.028)
   for(let j=-2;j<=2;j++)piece(lid,0,j*.053,-.145,.017,.024,.153,.01)
   piece(lid,2,0,-.305,.017,.327,.023,.009)
   // Copper buses beneath the removable cartridges, with staggered contacts.
   piece(group,0,0,0,.022,.34,.29,.007)
   for(let j=-2;j<=2;j++){
    const x=j*.068
    piece(group,2,x,-.046,.028,.007,.16,.006)
    piece(group,2,x*.5,.035+j*.011,.029,Math.abs(x)+.008,.005,.006)
    piece(group,3,x,-.115,.033,.026,.018,.009)
    piece(group,1,x,.101,.034,.04,.027,.014)
   }
   piece(group,4,0,.03,.037,.086,.073,.018)
   // Recessed bolt heads, latch markings and a unique service number per lid.
   for(const a of [-1,1])for(const b of [-1,1]){
    const x=.172*a,y=-.176+.139*b
    piece(lid,0,x,y,.016,.027,.027,.009)
    piece(lid,1,x,y,.023,.016,.016,.007)
    piece(lid,4,x,y,.027,.014,.004,.002).rotation.z=a*b*.65
   }
   for(let j=0;j<=i;j++)piece(lid,1,-.114+j*.039,-.262,.017,.021,.042,.006)
   const arms=[]
   for(const side of [-1,1]){
    const x=side*.216
    piece(group,4,x,.035,.044,.036,.32,.067)
    piece(group,1,x,.176,.112,.024,.044,.024,true).rotation.z=Math.PI/2
    const base=piece(group,0,x,.102,.069,.047,.045,.045)
    const rod=piece(group,1,0,0,0,.009,1,.009,true)
    const caseTube=piece(group,2,0,0,0,.016,1,.016,true)
    arms.push({base,rod,caseTube})
    for(let j=0;j<2;j++){
     const hose=piece(group,j?2:0,x+side*.022*j,.012,.083,.007,.28,.007,true)
     hose.rotation.x=.06
     for(const k of [-1,1])piece(group,1,hose.position.x,k*.096,.086,.02,.014,.017)
    }
   }
   batch(group,new Set([...cells,...arms.flatMap(a=>[a.rod,a.caseTube])]))
   batch(lid,new Set())
   parts.push({group,lid,cells,arms})
  }
  refresh()
 }
 canvas.addEventListener('pointerdown',e=>start=[e.clientX,e.clientY])
 function tap(e,camera,mesh){
  if(kind==='halo'||kind==='hive'||!start||Math.hypot(e.clientX-start[0],e.clientY-start[1])>6||!mesh)return
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
  const hit=ray.intersectObjects([root,mesh],true)[0]
  if(!hit)return
  if(index>=0){
   const part=parts[index].cells.find(c=>c.node===hit.object.parent)
   if(part){$('component').textContent=part.label;return}
  }
  const x=body.worldToLocal(hit.point).x
  select(x<-.77?0:x<-.07?1:2)
 }
 function update(camera,dt,reduced){
  const f=reduced?1:1-Math.exp(-dt*7)
  const target=new T.Vector3()
  if(index>=0)parts[index].group.getWorldPosition(target)
  if(spread){target.y+=spread===1?.05:.12;target.z+=spread===1?.06:.17}
  focus.lerp(target,f);blend+=((index>=0?1:0)-blend)*f
  let moving=Math.abs(blend-(index>=0?1:0))>.001||focus.distanceTo(target)>.002
  parts.forEach(({lid,arms,cells},i)=>{
   const stage=index===i?spread:0
   cells.forEach(({node,poses})=>{
    const [x,y,z]=poses[stage]
    const v=node.position
    if(Math.abs(x-v.x)+Math.abs(y-v.y)+Math.abs(z-v.z)>.002)moving=true
    v.x+=(x-v.x)*f;v.y+=(y-v.y)*f;v.z+=(z-v.z)*f
   })
   const a=index===i?-1.98:0
   lid.rotation.x+=(a-lid.rotation.x)*f
   if(Math.abs(lid.rotation.x-a)>.002)moving=true
   // The piston follows the lug on the lid, measured in the bay frame.
   for(const {base,rod,caseTube} of arms){
    link.set(0,-.268,0).applyQuaternion(lid.quaternion).add(lid.position)
    link.x=base.position.x;link.sub(base.position)
    const length=link.length()
    rod.position.copy(base.position).addScaledVector(link,.5)
    rod.scale.y=length;rod.quaternion.setFromUnitVectors(up,link.normalize())
    caseTube.scale.y=.139;caseTube.quaternion.copy(rod.quaternion)
    caseTube.position.copy(base.position).addScaledVector(link,.0695)
   }
  })
  const r=(1.5+.18*spread)*Math.max(1,.8/camera.aspect)
  camera.position.lerp(new T.Vector3(-.36*r,r,.72*r).add(focus),blend)
  camera.lookAt(focus)
  return moving
 }
 return {mount,update,tap,select,overlay:on=>root.visible=on||index>=0||blend>.01,close:()=>{if(index>=0)select(-1)},get open(){return index>=0}}
}
