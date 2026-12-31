import {kinds,initial,water,frontier,fits,progress,roads} from './rules.mjs?v=4'
const T=THREE,$=s=>document.querySelector(s),canvas=$('#map'),msg=$('output')
const assets=await fetch('vallee.json?v=4').then(r=>r.json())
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,120)
renderer.setPixelRatio(Math.min(2,devicePixelRatio))
renderer.shadowMap.enabled=true
renderer.shadowMap.type=T.PCFSoftShadowMap
renderer.shadowMap.autoUpdate=false
const light=new T.DirectionalLight(0xffefd0,2.52)
light.position.set(-5,9,3)
light.castShadow=true
light.shadow.mapSize.set(2048,2048)
light.shadow.normalBias=.008
light.shadow.bias=-.0002
scene.add(light,light.target,new T.HemisphereLight(0xfffaff,0xf7cfbc,1.35))
const D=Math.PI/3,L=Math.sqrt(3),world=(q,r)=>new T.Vector3((q+r/2)*L,0,r*1.5)
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,flatShading:true,side:T.DoubleSide})
const cache=new Map()
function geometry(k,variant,node){
 const lanes=node.links.map(l=>l.local).sort(),level=node.level
 const key=[k,variant,level,...lanes].join()
 if(cache.has(key))return cache.get(key)
 let seed=459+k*81+variant*71
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 const pos=[],rgb=[],colors={}
 function tri(c,...p){
   const col=colors[c]??=new T.Color('#'+c).toArray()
   pos.push(...p.flat());rgb.push(...col,...col,...col)
 }
 function model(id,x,z,s=1,a=0,y=0){
   const radius={pin:.17,meleze:.16,chalet:.323,grange:.32,moulin:.21,beffroi:.195,marche:.197,roc:.09}[id]
   if(radius){
     for(let i=0;i<9;i++){
       const edge=t=>[x+radius*s*Math.cos(t),.002,z+radius*s*.83*Math.sin(t)]
       tri(k===4?'689139':'92ac42',[x,.002,z],edge((i+1)*Math.PI*2/9),edge(i*Math.PI*2/9))
     }
   }
   const [verts,faces]=assets[id],cs=Math.cos(a),sn=Math.sin(a)
   const v=verts.map(([i,j,l])=>[x+s*(i*cs-l*sn),y+j*s,z+s*(l*cs+i*sn)])
   for(const [i,j,l,c] of faces)tri(c,v[i],v[j],v[l])
 }
 function quad(c,a,b,d,e){tri(c,a,b,d);tri(c,d,e,a)}
 const p=(a,r,h=0)=>[Math.cos(a)*r,h,Math.sin(a)*r]
 const grass=['b0cd55','acc950','c2d65f','b8d659','8ebb51','abcd69','acc858','c7d85a'][k]
 for(let i=0;i<6;i++){
   let a=(i-.5)*D,b=a+D
   tri(grass,[0,0,0],p(b,1),p(a,1))
   for(const [y,h,r,c] of [[0,-.055,1,'92af47'],[-.055,-.26,1,'b37a52'],[-.26,-.33,.94,'84553f']])
     quad(c,p(a,1,y),p(b,1,y),p(b,r,h),p(a,r,h))
 }
 const exits=water(k,0)
 function strip(a,x1,x2,w,h,c,w2=w){
   const at=(x,z)=>[x*Math.cos(a)-z*Math.sin(a),h,x*Math.sin(a)+z*Math.cos(a)]
   quad(c,at(x1,-w),at(x1,w),at(x2,w2),at(x2,-w2))
 }
 function lake(r,c,h,x=0){
   for(let j=0;j<20;j++){
     let a=j*Math.PI/10,b=a+Math.PI/10
     const edge=t=>[x+r*Math.cos(t),h,r*Math.sin(t)]
     tri(c,[x,h,0],edge(b),edge(a))
   }
 }
 if(exits.length){
   const center=k===6?.26:0
   for(const [w,h,c] of [[.244,.003,'eed28c'],[.205,.006,'58dccc'],[.17,.009,'1ab3cb'],[.119,.012,'199bc2']]){
     lake(w+(k===2?.29:.018),c,h,center)
     exits.forEach(d=>strip(d*D,center,L/2,w,h,c))
   }
   for(const d of exits)for(let i=0;i<9;i++){
     let x=.44+rand()*.32,z=(rand()-.5)*.33,a=d*D
     const v=t=>[t*Math.cos(a)-z*Math.sin(a),.015,t*Math.sin(a)+z*Math.cos(a)]
     const m=v(x);m[2]+=.009
     tri('c0ffff',v(x),v(x+.064),m)
   }
 }
 // A narrow shoulder and a worn centre. Local spokes meet at the edge midpoint.
 for(const j of lanes){
   const a=j*D,from=k===2?.534:k===0?.292:0
   strip(a,from,L/2,.081,.004,'bd9156')
   strip(a,from,L/2,.068,.005,'efd191')
   strip(a,from,L/2,.032,.006,'f9dc9d')
   for(const side of [-1,1]){
     const x=.72,z=side*.095
     model('roc',x*Math.cos(a)-z*Math.sin(a),x*Math.sin(a)+z*Math.cos(a),.21,side)
   }
   if(k===0)quad('bc7942',p(a-.19,.313,.088),p(a+.19,.313,.088),p(a+.15,.435,.008),p(a-.15,.435,.008))
 }
 if(k===0&&(!variant||lanes.length))model('pont',0,0,1,-D/2)
 if(k===7){
   model('moulin',0,-.52,.98)
   model('ble',.493,.289,.89,.52)
   model('ble',-.493,.289,.89,-.52)
   model('grange',-.474,-.28,.6,-.52)
   model('cloture',.558,.43,.65,.52)
   model('pin',.51,-.26,.84);model('meleze',.36,-.22,.55)
   model('panneau',-.117,.24,.8)
   lake(.105,'f4d396',.007)
 }
 if(k===6||k===5){
   model('cime',k===6?-.24:0,-.09,.94)
   if(k===6)for(let i=-2;i<=2;i++){
     let z=i*.037+.065
     quad(i%2?'bcffff':'42c6e1',[.185,.68,z],[.185,.68,z+.038],[.39,.02,z+.038],[.39,.02,z])
     lake(.108,'d6ffff',.018,.395)
   }
 }
 if(k===2){
   model('pin',-.45,-.49,.78);model('meleze',-.25,-.63,.88);model('pin',.43,.5,.75);model('roc',-.42,.42);model('cloture',.15,-.69)
   model('quai',-.595,0,.56,D*1.5,.01)
   model('phare',-.6,-.258,.83)
   model('quai',.04,.52,.94,0,.01)
   model('grange',.02,.716,.53)
 }
 if(k===3){
   lake(.153,'b99367',.007)
   lake(.135,'ffdfa0',.008)
   for(let j=0;j<6;j++){
     let a=(j+.5)*D
     const place=(id,r,s)=>model(id,r*Math.cos(a),r*Math.sin(a),s,a+Math.PI/2)
     if(j===1){
       if(level)place('marche',.51,1)
       else place('panneau',.35,.96)
       place('cloture',.748,.69)
     }else if(j===4&&level===2){
       place('beffroi',.5,.9)
     }else if((j===3&&!level)||(j===4&&level<2)){
       place('meleze',.475,.92);place('pin',.759,.6)
     }else{
       place((j+variant)%2?'grange':'chalet',.542,.54+rand()*.16)
       place('cloture',.756,.75)
     }
     place('roc',.24,.26)
   }
 }
 // Small wildflower clusters on the unused verges.
 for(let i=0;i<46;i++){
   let a=rand()*6*D,r=.32+rand()*.515
   if(k===2||exits.some(d=>Math.cos(a-d*D)>0&&Math.abs(Math.sin(a-d*D)*r)<.249))continue
   if(lanes.some(d=>Math.cos(a-d*D)>0&&Math.abs(Math.sin(a-d*D)*r)<.095))continue
   let x=r*Math.cos(a),z=r*Math.sin(a)
   tri('739944',[x-.02,.001,z],[x,.049,z+.008],[x+.014,.001,z])
   tri(i%3?'fff0a1':'ff9067',[x-.017,.03,z],[x,.047,z+.017],[x+.014,.03,z])
 }
 for(let i=0;i<125;i++){
   const x=rand()*1.7-.85,z=rand()*1.9-.95,r=Math.hypot(x,z)
   if(r>.82)continue
   if(lanes.some(d=>x*Math.cos(d*D)+z*Math.sin(d*D)>-.1&&Math.abs(z*Math.cos(d*D)-x*Math.sin(d*D))<.173))continue
   if(exits.some(j=>x*Math.cos(j*D)+z*Math.sin(j*D)>-.23&&Math.abs(z*Math.cos(j*D)-x*Math.sin(j*D))<.28))continue
   if(k===7||k===2||k===3||((k===5||k===6)&&r<.61))continue
   if(i<(k===4?49:18)){
     model(i%5===1?'roc':rand()<.21?'meleze':'pin',x,z,.39+rand()*(k===4?.92:.52),rand()*6)
   }else{
     let s=.009+rand()*.024
     tri(i%4?'86b348':'fff2a1',[x,.003,z],[x+s,.013,z+s],[x-s,.003,z+s])
   }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.computeVertexNormals()
 cache.set(key,g)
 return g
}
function tile([q,r,k,a],node){
 const m=new T.Mesh(geometry(k,Math.abs(3*q+r)%2,node),mat)
 m.rotation.y=-a*D;m.position.copy(world(q,r));m.castShadow=m.receiveShadow=true
 return m
}
const key='ilot.vallee.1'
let board=initial.slice()
try{
 const moves=JSON.parse(localStorage.getItem(key)||'[]')
 for(const [q,r,k,a] of moves){
   if(board.length>=61||!Number.isInteger(k)||(!kinds[k]||k===6)||!Number.isInteger(a)||!fits(frontier(board).find(c=>c.q===q&&c.r===r),k,a))break
   board.push([q,r,k,a])
 }
}catch{}
const group=new T.Group(),markers=new T.Group()
scene.add(group,markers)
let levels=[],low=false,kind=0,angle=0,selected,preview,zoom=68,yaw=.34,center=new T.Vector3(),cells=[],boat
function view(){
 const w=innerWidth,h=innerHeight
 camera.left=-w/zoom/2;camera.right=-camera.left;camera.top=(h/2-36)/zoom;camera.bottom=camera.top-h/zoom
 camera.position.copy(center).add(new T.Vector3(24*Math.sin(yaw),low?10:23,24*Math.cos(yaw)))
 camera.lookAt(center);camera.updateProjectionMatrix();camera.updateMatrixWorld()
 renderer.render(scene,camera)
}
function fit(){
 renderer.setSize(innerWidth,innerHeight,false)
 const box=new T.Box3()
 for(const {q,r} of cells)box.expandByPoint(world(q,r))
 box.getCenter(center)
 yaw=.21
 const size=box.getSize(new T.Vector3())
 zoom=Math.max(9,Math.min(innerWidth/(size.x+2.2),(innerHeight*.71)/(size.z*.74+2.6),145))
 view()
}
function shadow(){
 const b=new T.Box3().setFromObject(group),p=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()).length*.57
 light.position.copy(p).add(new T.Vector3(-10,18,6));light.target.position.copy(p)
 Object.assign(light.shadow.camera,{left:-s,right:s,top:s,bottom:-s,far:65})
 light.shadow.camera.updateProjectionMatrix()
 renderer.shadowMap.needsUpdate=true
}
const marker=new T.CircleGeometry(.962,6,Math.PI/6)
marker.rotateX(-Math.PI/2)
const plus=new T.BoxGeometry(.265,.012,.046)
const basic=(color,opacity=1)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false})
const clear=basic(0xfffde3,.39),valid=basic(0xfffbc3,.83),bad=basic(0xeb7253,.72),ink=basic(0x397969)
function deck(){
 $('#deck').replaceChildren()
 const land=kind>=3
 $('#switch').textContent=land?'Rivière':'Terres'
 for(let i=land?3:0;i<(land?7:3);i++){
   const id=i===6?7:i;const b=document.createElement('button')
   b.innerHTML='<img alt="" src="tuile'+id+'.webp?v=4">'+kinds[id]
   if(id===kind)b.className='active'
   b.onclick=()=>choose(id)
   $('#deck').append(b)
 }
}
function choose(k){kind=k;angle=0;deck();select(selected)}
function select(c){
 selected=c
 if(c)for(let i=0;i<6;i++)if(fits(c,kind,(angle+i)%6)){angle=(angle+i)%6;break}
 refresh()
}
function refresh(){
 if(preview)scene.remove(preview)
 const ok=fits(selected,kind,angle)
 const early=kind===2&&board.filter(t=>t[2]<2).length<4
 const full=board.length>=61
 for(const m of markers.children){
   const c=m.userData,active=c===selected,possible=[0,1,2,3,4,5].some(a=>fits(c,kind,a))
   m.position.y=active?-.09:0
   m.material=active?(ok?valid:bad):possible?valid:clear
   m.children.forEach(o=>o.visible=possible&&!active&&!full)
 }
 let impact=''
 if(selected){
   const move=[selected.q,selected.r,kind,angle]
   const forecast=roads([...board,move])
   if(forecast.some((n,i)=>n.level===2&&levels[i]!==2))impact='Un beffroi va s’élever'
   else if(forecast.some((n,i)=>n.level===1&&!levels[i]))impact='Un marché va ouvrir'
   else if(forecast.at(-1).links.length)impact='Chemin raccordé'
   preview=tile(move,forecast.at(-1))
   if(kind===7)part('ailes',preview,0,.396,-.52)
   preview.position.y=.21;preview.castShadow=false;scene.add(preview)

 }
 $('#rotate').disabled=!selected||full
 $('#place').disabled=!ok||early||full
 $('#undo').disabled=board.length===initial.length
 $('#goal').textContent=progress(board)
 $('#stage').textContent='Vallée des mélèzes  ·  '+board.length+' / 61'
 msg.textContent=full?'Plateau complet':early?'Ajoute trois tronçons avant le port':!selected?
 (markers.children.some(m=>m.material===valid)?'Touche un + pour essayer la tuile':kind<3?'Choisis Terres ou annule la dernière pose':'Essaie une autre tuile'):
 ok?(impact||'Raccord possible · Confirme la pose'):'Raccord impossible · Tourne ou déplace'
 view()
}
function build(){
 group.clear();markers.clear();boat=null
 walkers.length=mills.length=plumes.length=0
 const nodes=roads(board)
 nodes.forEach((n,i)=>{
   const m=tile(board[i],n);group.add(m);populate(n,m)
 })
 life(performance.now())
 levels=nodes.map(n=>n.level)
 const villages=nodes.filter(n=>n.level===1).length,towns=nodes.filter(n=>n.level===2).length
 const label=(count,name)=>count+' '+name+(count>1?'s':'')
 $('#stats').textContent=[label(nodes.reduce((sum,n)=>sum+n.links.length,0)/2,'chemin'),label(villages,'village'),label(towns,'bourg')].join(' · ')
 cells=frontier(board)
 for(const c of cells){
   let m=new T.Mesh(marker,clear);m.position.copy(world(c.q,c.r));m.userData=c
   for(let i=0;i<2;i++){let p=new T.Mesh(plus,ink);p.rotation.y=i*Math.PI/2;p.position.y=.02;m.add(p)}
   markers.add(m)
 }
 shadow();selected=null;deck();refresh()
 const used=new Set(group.children.map(m=>m.geometry))
 for(const [id,g] of cache)if(!used.has(g)){g.dispose();cache.delete(id)}
 try{localStorage.setItem(key,JSON.stringify(board.slice(initial.length)))}catch{msg.textContent='Sauvegarde locale indisponible'}
}
const foam=new T.InstancedMesh(new T.IcosahedronGeometry(.019,0),new T.MeshBasicMaterial({color:0xe9fffb}),24)
foam.frustumCulled=false
scene.add(foam)
const drop=new T.Object3D()
const parts=new Map(),walkers=[],mills=[],plumes=[]
function part(id,parent,x=0,y=0,z=0){
 if(!parts.has(id)){
   const [v,f]=assets[id],g=new T.BufferGeometry()
   g.setAttribute('position',new T.Float32BufferAttribute(f.flatMap(([a,b,c])=>[...v[a],...v[b],...v[c]]),3))
   g.setAttribute('color',new T.Float32BufferAttribute(f.flatMap(t=>Array(3).fill(new T.Color('#'+t[3]).toArray()).flat()),3))
   g.computeVertexNormals();parts.set(id,g)
 }
 const obj=new T.Mesh(parts.get(id),mat)
 obj.position.set(x,y,z);parent.add(obj)
 return obj
}
const puffGeo=new T.IcosahedronGeometry(.034,0),puffMat=basic(0xfff9df,.59)
function populate(n,m){
 if(n.k===2){boat=part('bac',m,0,.035,.15)}
 if(n.k===7){
   const rotor=part('ailes',m,0,.404*.98,-.52)
   rotor.scale.setScalar(.98);mills.push(rotor)
 }
 if(n.k===3&&plumes.length<24){
   for(let i=0;i<4;i++){
     const puff=new T.Mesh(puffGeo,puffMat);m.add(puff)
     plumes.push({puff,offset:i*.25+Math.abs(n.q*.237+n.r*.44)})
   }
 }
 for(const {local,other} of n.links){
   if(walkers.length>=12||n.q>other.q||(n.q===other.q&&n.r>other.r))continue
   const walker=new T.Group();group.add(walker)
   part(walkers.length%2?'guide':'facteur',walker)
   const left=part('botte',walker,-.011,.036),right=part('botte',walker,.011,.036)
   const start=world(n.q,n.r),end=world(other.q,other.r)
   walkers.push({walker,left,right,start,end,a:Math.atan2(end.x-start.x,end.z-start.z),n,other})
 }
}
function life(t){
 // Water falling over the permanent spring, followed by spray at its foot.
 for(let i=0;i<24;i++){
   const u=(i*.217+t*.0015)%1
   const z=.083+.079*Math.sin(i*15)
   if(i<14){
     drop.position.set(-L+.187+.205*u,.685-.66*u,z)
     drop.scale.set(.4,1.85,.49);drop.rotation.z=.301
   }else{
     drop.position.set(-L+.39+.135*u,.022+.067*Math.sin(u*Math.PI),z*(1+u*.36))
     drop.scale.setScalar(1-u*.77);drop.rotation.z=0
   }
   drop.updateMatrix();foam.setMatrixAt(i,drop.matrix)
 }
 foam.instanceMatrix.needsUpdate=true
 mills.forEach((m,i)=>m.rotation.z=-t*.00081-i)
 plumes.forEach(({puff,offset})=>{
   const f=(t*.00042+offset)%1
   puff.position.set(.474+f*f*.26,.345+.48*f,.37+.024*Math.sin(f*7))
   puff.scale.setScalar(.25+1.35*Math.sin(f*Math.PI))
 })
 walkers.forEach(({walker,left,right,start,end,a,n,other},i)=>{
   const phase=(i*.39+t*(.000092+.00001*(i%3)))%1
   const margin=k=>k===2?.56:.086
   const u=margin(n.k),v=margin(other.k)
   const dist=u+(L-u-v)*Math.abs(phase*2-1)
   const rise=(k,x)=>k===0?.09*T.MathUtils.clamp((.44-x)/.13,0,1):0
   const step=Math.sin(t*.019+i)
   walker.position.lerpVectors(start,end,dist/L)
   walker.position.y=.009+rise(n.k,dist)+rise(other.k,L-dist)+.005*Math.abs(step)
   walker.rotation.y=a+(phase<.5?Math.PI:0)
   left.rotation.x=step*.65;right.rotation.x=-step*.65
 })
}
function follow(){
 const next=cells.find(c=>c.edges.some(e=>e[1]))
 if(!next)return
 const p=world(next.q,next.r),ndc=p.clone().project(camera)
 if(Math.abs(ndc.x)>.72||Math.abs(ndc.y)>.46){
   center.lerp(p,.68);view()
 }
}
build();fit()
if(board.length===initial.length){zoom*=innerWidth<600?1.39:1.13;view()}
if(boat){kind=3;deck();refresh()}
$('#switch').onclick=()=>choose(kind<3?3:0)
$('#place').onclick=()=>{
 board.push([selected.q,selected.r,kind,angle])
 const river=kind<2
 if(kind===2)kind=3
 build()
 if(river)follow()
 else if(boat&&board.at(-1)[2]===2)fit()
}
$('#rotate').disabled=true
$('#rotate').onclick=()=>{angle=(angle+1)%6;refresh()}
$('#undo').onclick=()=>{kind=board.pop()[2];build()}
$('#fit').onclick=fit
$('#menu').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
$('#reset').onclick=()=>{if(confirm('Effacer la vallée actuelle ?')){board=initial.slice();kind=angle=0;build();fit();$('dialog').close()}}
const fingers=new Map(),ray=new T.Raycaster()
let moved,start
const pt=e=>new T.Vector2(e.clientX,e.clientY)
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,pt(e))
 start=pt(e);moved=fingers.size>1||e.button!==0
}
function scale(f){zoom=Math.max(9,Math.min(340,zoom*f))}
canvas.onpointermove=e=>{
 const prev=fingers.get(e.pointerId)
 if(!prev)return
 const p=pt(e),other=[...fingers].find(([id])=>id!==e.pointerId)?.[1]
 if(!moved&&p.distanceTo(start)<6)return
 moved=true
 if(other){
   scale(Math.max(1,p.distanceTo(other))/Math.max(1,prev.distanceTo(other)))
   yaw+=prev.clone().sub(other).angle()-p.clone().sub(other).angle()
 }else if(e.buttons===2)yaw-=(p.x-prev.x)*.008
 else center.add(new T.Vector3(prev.x-p.x,0,(prev.y-p.y)*(low?2.6:1.445)).applyAxisAngle(new T.Vector3(0,1,0),yaw).divideScalar(zoom))
 fingers.set(e.pointerId,p);view()
}
canvas.onpointercancel=e=>{moved=true;fingers.delete(e.pointerId)}
canvas.onpointerup=e=>{
 fingers.delete(e.pointerId)
 if(moved||!markers.visible)return
 ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 select(ray.intersectObjects(markers.children,false)[0]?.object.userData)
}
canvas.onwheel=e=>{e.preventDefault();scale(Math.exp(-e.deltaY*.001));view()}
window.onresize=fit
$('#visit').onclick=()=>{
 $('dialog').close()
 select(null)
 markers.visible=false
 document.body.classList.add('visit')
 view()
}
$('#low').onclick=()=>{
 low=!low
 $('#low').textContent=low?'Vue aérienne':'Vue au sol'
 view()
}
$('#back').onclick=()=>{
 low=false;$('#low').textContent='Vue au sol'
 markers.visible=true
 document.body.classList.remove('visit')
 view()
}
let last=0,interval=40
function animate(t){
 if(t-last>Math.max(interval,board.length>32?66:40)&&!document.hidden&&!$('dialog').open&&!fingers.size){
   life(t)
   if(boat){
   boat.position.x=.21*Math.sin(t*.0008);boat.rotation.y=.18*Math.cos(t*.0016);boat.rotation.x=.043*Math.sin(t*.003)
   }
   const begin=performance.now()
   view()
   interval=Math.min(300,Math.max(40,(performance.now()-begin)*2.5,interval*.94))
   last=performance.now()
 }
 requestAnimationFrame(animate)
}
if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(animate)
