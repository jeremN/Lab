'use strict'
const sketch=$('#sketch'),mapPen=sketch.getContext('2d')
let contour=[],filming=null
function polygon(points,x,z){
 let hit=false
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [a,b]=points[i],[c,d]=points[j]
  if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
function inside(x,z){return !state.outline||polygon(state.outline,x,z)}
function plot(){
 mapPen.clearRect(0,0,300,216)
 mapPen.beginPath()
 for(const [x,z] of contour)mapPen.lineTo(x*7.5+150,z*7.5+108)
 mapPen.closePath();mapPen.fillStyle='#bad38e';mapPen.strokeStyle='#44775d';mapPen.lineWidth=3
 mapPen.fill();mapPen.stroke()
}
function vertex(e){
 const r=sketch.getBoundingClientRect()
 const x=clamp(((e.clientX-r.left)/r.width-.5)*40,-17,17),z=((e.clientY-r.top)/r.height-.5)*28.8
 if(contour.length&&hypot(x-contour.at(-1)[0],z-contour.at(-1)[1])<.56)return
 if(contour.length>=128)contour=contour.filter((_,i)=>!(i%2))
 contour.push([x,z]);plot()
}
sketch.onpointerdown=e=>{sketch.setPointerCapture(e.pointerId);contour=[];vertex(e)}
sketch.onpointermove=e=>{if(sketch.hasPointerCapture(e.pointerId))vertex(e)}
$('#shape').onchange=()=>{
 $('#outline').hidden=$('#shape').selectedIndex!==2
 $('#cliff').parentElement.hidden=!$('#shape').selectedIndex
}
$('#atlas').onclick=()=>{
 $('#book').close()
 if(state.code){
  $('#code').value=state.code;$('#theme').selectedIndex=state.theme
  $('#shape').selectedIndex=state.outline?(state.format===1?1:2):0
  contour=state.outline?.slice()||[];$('#cliff').value=state.cliff||3;plot()
 }
 $('#shape').onchange();$('#land').showModal()
}
$('#roll').onclick=()=>$('#code').value=Math.random().toString(36).slice(2,9)
$('#land').querySelector('#createLandscape,#generate').onclick=()=>{
 const before=copy(),theme=$('#theme').selectedIndex,shape=$('#shape').selectedIndex
 const code=$('#code').value.trim()||'Bruyère'
 let hash=31
 for(const c of code)hash=(Math.imul(hash,31)+c.charCodeAt(0))>>>0
 const random=()=>((hash=Math.imul(hash,1664525)+1013904223>>>0)/4294967296)
 const phase=random()*tau
 const outline=shape===2?contour.slice():shape?Array.from({length:56},(_,i)=>{
  const a=i*tau/56,r=1+.09*sin(3*a+phase)+.04*cos(7*a)
  return [12.4*r*cos(a),10.7*r*sin(a)]
 }):null
 if(outline){
  let area=0
  for(let x=-17;x<18;x++)for(let z=-14;z<15;z++)if(polygon(outline,x,z))area++
  if(area<22){$('#landNote').textContent='Dessine une île un peu plus grande.';return}
 }
 fresh(false)
 Object.assign(state,{theme,code,format:shape,outline,cliff:+$('#cliff').value,season:[1,3,0,0,2][theme],biome:[1,2,0,0,2][theme],time:[16,14,15,16.3,16][theme],weather:theme===3?1:0})
 const coast=z=>4.8+1.6*sin(z*.49+phase)
 for(let i=0;i<state.h.length;i++){
  const x=i%N/4-half,z=Math.floor(i/N)/4-half
  const waves=.19*cos(.61*x+phase)+.14*sin(z*.8+phase*2)+.07*sin(1.7*x-z)
  let h=.68+waves+max(0,hypot(x,z)-6)*.12
  if(theme===1)h+=max(0,abs(x)-4.5)*(.56+.24*sin(.68*z+phase))
  if(theme===2)h=min(h,(coast(z)-x)*.41)
  if(theme===3||theme===1)h=min(h,abs(x-3.1-sin(z*.54+phase))-.83)
  if(theme===4)h=.09+waves+.24*cos(x*.69+phase)
  state.h[i]=clamp(h,-1.7,5)
 }
 const put=(kind,x,z,w,props={})=>state.items.push({kind,x,z,w,a:0,...props})
 const clear=(x,z,r)=>inside(x,z)&&[0,1,2,3,4,5,6,7].every(k=>inside(x+r*cos(k*PI/4),z+r*sin(k*PI/4)))
 const cottages=[]
 for(let i=0;i<60&&cottages.length<4;i++){
  const x=i?random()*14-8:-1.6,z=i?random()*11-6:-1.7
  if(!clear(x,z,2.4)||theme!==4&&height(x,z)<.31||cottages.some(([u,v])=>hypot(u-x,v-z)<4.4))continue
  cottages.push([x,z])
  put('Maison',x,z,2.8+random()*1.32,{d:2.6,h:2.2+random(),roof:[0,1,2,3,2][theme],style:['Toscane','Alpes','Littoral','Vallon','Littoral'][theme],
   lift:theme===4?1.12:0,frame:theme===1||theme===3,deck:theme===4,gallery:theme===0,age:.25+random()*.33,
   form:['Quatre pans','Deux pans','Mansarde','Deux pans','Deux pans'][theme]})
  const home=state.items.at(-1),order=cottages.length
  if(order===1){
   home.levels=1;home.balcony=true
   if(theme!==4)home.gallery=false
  }
  if(order===3){
   home.w*=.84;home.form='Deux pans';home.roof=theme===2?0:1;home.frame=true
  }
  if(order===4){home.h=1.96;home.noChimney=true;home.a=-.22}
  if(clear(x,z+2,.85))put('Lanterne',x+.6,z+1.97,.78)
 }
 for(const [x,z] of cottages){
  const points=[]
  for(let k=0;k<15;k++){
   const u=x*(1-k/14),v=z+1.31+(4-z-1.31)*k/14
   if(!clear(u,v,.44))break
   points.push([u,v])
  }
  if(points.length>1)state.items.push({kind:theme===4?'Pont':'Chemin',w:.83,points})
 }
 for(let i=0;i<(theme===3?170:98);i++){
  const x=random()*25-12.5,z=random()*22-11
  if(!clear(x,z,.63)||cottages.some(([u,v])=>hypot(u-x,v-z)<2.78)||abs(x)<3&&z>0)continue
  const h=height(x,z)
  if(h<.08){
   if(h>-.39&&theme!==2)put(i%2?'Roseaux':'Nénuphar',x,z,.76)
  }else if(i%3===0&&z<6)put(theme===1?'Sapin':'Arbre',x,z,.64+random()*.64)
  else put(i%5?'Fleurs':'Rocher',x,z,.5+random()*.45,{petal:theme===0?'Lavande':'Prairie'})
 }
 for(const [x,z] of [[-6,1],[1,-5],[-5,-4],[4,-4]]){
  if(clear(x,z,1.5)&&height(x,z)>.25&&cottages.every(([u,v])=>hypot(u-x,v-z)>3.4)){
   put(theme===2?'Tour':'Moulin à vent',x,z,theme===2?2.36:1.04,theme===2?{h:4.7,roof:0,sides:8}:{a:.34})
   break
  }
 }
 for(const [kind,x,z] of [['Poule',-2,3],['Cheval',2,5],['Linge',-4,4]])if(clear(x,z,1.5)&&height(x,z)>.25)put(kind,x,z,.88)
 load();center();record(before);$('#land').close()
}

// Share the terrain grid between the shore mask and the floating island.
const fullIndex=groundGeo.index,sea=lake.geometry,waterGrid=new T.PlaneGeometry(36,36,N-1,N-1).rotateX(-PI/2)
const cliffs=new T.Mesh(new T.BufferGeometry(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
scene.add(cliffs)
let lastOutline,coastEdges=[]
function cutLand(){
 const outline=state.outline
 rim.visible=!outline;cliffs.visible=!!outline
 if(!outline){groundGeo.setIndex(fullIndex);lake.geometry=sea;lastOutline=null;return}
 if(outline!==lastOutline){
  const indices=[],edges=new Map()
  function side(a,b){
   const key=min(a,b)*N*N+max(a,b)
   if(edges.has(key))edges.delete(key);else edges.set(key,[a,b])
  }
  for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){
   if(!inside((i+.5)/4-half,(j+.5)/4-half))continue
   const a=j*N+i,b=a+N
   indices.push(a,b,a+1,b,b+1,a+1)
   side(a,b);side(b,b+1);side(b+1,a+1);side(a+1,a)
  }
  coastEdges=[...edges.values()]
  groundGeo.setIndex(indices);lastOutline=outline
 }
 // Skip dry triangles so the horizontal lake cannot slice through the cliffs.
 const mask=groundGeo.index.array,wet=waterGrid.index.array
 let count=0
 for(let i=0;i<mask.length;i+=3){
  const a=mask[i],b=mask[i+1],c=mask[i+2]
  if(min(state.h[a],state.h[b],state.h[c])>0)continue
  wet[count++]=a;wet[count++]=b;wet[count++]=c
 }
 waterGrid.index.needsUpdate=true;waterGrid.setDrawRange(0,count)
 lake.geometry=waterGrid
 const xyz=[],rgb=[],pos=groundGeo.attributes.position
 for(const [a,b] of coastEdges)for(let band=0;band<3;band++){
  const c=color.set([0x867354,0xba835b,0x815651][band]).multiplyScalar(1+.09*sin(a*12))
  for(const [k,l] of [[a,0],[b,0],[b,1],[a,0],[b,1],[a,1]]){
   const f=band+l,x=pos.getX(k),z=pos.getZ(k)
   const wave=sin(x*1.35+z)+.5*cos(z*3.1-x)
   const r=[1,1.015+.009*wave,1.026+.014*wave,.69+.087*wave][f]
   const top=max(0,pos.getY(k)),depth=state.cliff
   xyz.push(x*r,[top,top*.75-.27+.075*wave,-depth*.56+.13*wave,-depth-.32*wave][f],z*r)
   rgb.push(c.r,c.g,c.b)
  }
 }
 cliffs.geometry.dispose()
 const geo=cliffs.geometry=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.computeVertexNormals()
}
$('#cinema').onclick=()=>{
 $('#book').close();choose('Vue')
 filming={yaw,pitch,zoom,cx,cz,season:state.season,t:0}
 document.body.classList.add('cinema');$('#stopFilm').hidden=false
}
function islandZoom(){
 const extent=state.outline.reduce((r,[x,z])=>max(r,hypot(x,z)),0)
 const span=max(.83,innerWidth/innerHeight)
 return min(42,max(23,extent*2.08/span,extent*1.82))
}
function panorama(dt){
 const f=filming;f.t+=dt
 yaw=f.yaw+f.t*.12;pitch=.53+.13*cos(f.t*.24)
 zoom=(state.outline?islandZoom()+1:18)+3*sin(f.t*.29)
 const next=(f.season+Math.floor(f.t/14))%4
 if(state.season!==next){state.season=next;terrain();rebuild();$('#season').selectedIndex=next}
 view()
}
function stopPanorama(){
 const f=filming;if(!f)return
 yaw=f.yaw;pitch=f.pitch;zoom=f.zoom;cx=f.cx;cz=f.cz
 state.season=f.season;$('#season').selectedIndex=f.season
 filming=null;terrain();rebuild();view()
 document.body.classList.remove('cinema');$('#stopFilm').hidden=true
}
$('#stopFilm').onclick=stopPanorama
