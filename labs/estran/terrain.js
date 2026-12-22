'use strict'
// A board is a contiguous band of the original grid. The simulation and
// both indexed meshes share the same first and last row.
let board=null
function islandScene(state){
 const board={island:true,diorama:true,margin:20,tint:'sand',background:'#bfa58e'}
 return {...state,board,h:Float32Array.from(state.h,v=>Math.max(-1.1,v))}
}
function boardSettings(value){
 if(!value)return null
 if(![0,20,40].includes(value.margin)||!['sand','ivory','rose','lava'].includes(value.tint)||
    !/^#[0-9a-f]{6}$/i.test(value.background))throw Error('Plateau invalide')
 return {...(value.island===true?{island:true}:{}),diorama:value.diorama===true,margin:value.margin,tint:value.tint,background:value.background}
}
function makeBoard(kind,margin,seed,relief,width){
 const phase=(seed*2.39996)%TAU
 const h=new Float32Array(N*N)
 const half=8-margin*step
 const isles=kind==='chain'?islandChain(seed,width):[]
 for(let row=margin;row<N-margin;row++)for(let col=0;col<N;col++){
  const x=col*step-8,z=row*step-8,u=x/8,v=z/half
  const waves=.12*sin(5*u+phase)+.055*cos(10*v+phase*3)
  const ridge=.21*sin(u*6+phase)+.15*cos(v*5-phase)+.1*sin(10*u+7*v)
  let d
  switch(kind){
   case 'chain':
    d=-1
    for(const [a,b,r] of isles)d=Math.max(d,r-hypot(u-a,v-b)+waves*.3)
    break
   case 'cliffs':d=width-.46-u+waves;break
   case 'cove':d=Math.min(.91-hypot(u,v),hypot(u,Math.min(v-.12,0))-.52*width+waves*.42);break
   case 'mangrove':d=.62-hypot(u,v)+waves+.14*sin(16*u+phase+5*v);break
   case 'volcano':d=.46+width*.36-hypot(u,v)+waves*.36;break
   case 'solid':d=2;break
   case 'coast':d=width-.5-u+waves;break
   case 'river':d=Math.abs(v-.36*sin(5*u+phase)-.06*cos(11*u))-width*.24;break
   case 'strip':d=width*.6-Math.abs(v+waves);break
   case 'lagoon':d=Math.min(.91-hypot(u,v),hypot(u+.14,v)-width*.5+waves*.42);break
   case 'islands':d=width*.4-Math.min(hypot(u+.53,v+.26),hypot(u-.35,v+.4),hypot(u-.12,v-.45))+waves*.55;break
   case 'sea':d=-1;break
  }
  let y=clamp(d*3,-.88,.5+relief*ridge)
  if(kind==='cliffs')y=clamp(20*d,-.85,1.22+relief*ridge)
  if(kind==='mangrove')y=clamp(d*.88,-.6,.27+relief*.3*ridge)
  if(kind==='volcano')y=Math.min(y+Math.max(0,d)*2.1,hypot(u,v)*10-.32)
  h[row*N+col]=y
 }
 return h
}
function customEditor(load){
 const input=id=>$('#'+id),panel=input('editor')
 let state,image=null
 function preview(){
  const kind=input('shape').value
  const margin=Number(input('format').value)
  const seed=Math.floor(clamp(Number(input('seed').value),0,99999))
  const relief=Number(input('relief').value)/100
  input('breadth').disabled=['solid','sea'].includes(kind)
  input('relief').disabled=kind==='sea'
  input('importRow').hidden=kind!=='image'
  input('shareSeed').hidden=kind==='image'
  input('seedURL').hidden=true
  input('createBoard').disabled=kind==='image'&&!image
  input('breadth').disabled||=kind==='image'
  const landscape=window.littoral?.design(kind,margin,seed,relief,Number(input('breadth').value)/100)
  const h=landscape?landscape.h:kind==='image'?(image?reliefImage(image,margin,relief):new Float32Array(N*N)):makeBoard(kind,margin,seed,relief,Number(input('breadth').value)/100)
  const board={margin,tint:input('tint').value,background:input('backdrop').value}
  window.diorama?.sculpt(h,margin,kind)
  const items=input('trees').checked?(landscape?.decorate?.()??landscape?.items??beachDecor(h,seed+1).filter(o=>Math.abs(o.z)<7.6-margin*step)):[]
  if(landscape?.spring)items.push(landscape.spring)
  const water=terrainMatter(h,kind,input('soil').value,items,seed,margin)
  state={h,coast:input('habitat').value,board,items,water}
  if(landscape){
   state.vaults=landscape.vaults
   board.diorama=true
   if(landscape.channel)water.channel=landscape.channel
   Object.assign(water,{mode:'hold',waves:.07,direction:'east',erosion:false})
  }
  const wet=landscape?.connected?.()
  if(window.diorama?.preview(state,wet))return
  const map=document.createElement('canvas')
  map.width=N;map.height=N-2*margin
  const ctx=map.getContext('2d')
  const base=new T.Color(sands[board.tint])
  for(let z=margin;z<N-margin;z++)for(let x=0;x<N;x++){
   const y=h[z*N+x]
   ctx.fillStyle=landscape?.channel?.[z*N+x]>.85&&x>=14?'#439fa5':y<0&&(!wet||wet[z*N+x])?(y<-.48?'#168eae':y<-.1?'#36c1c1':'#a8f4e3'):base.clone().multiplyScalar(Math.max(.32,.69+y*.6)).getStyle()
   ctx.fillRect(x,z-margin,1,1)
  }
  if(landscape)for(const [i] of state.vaults){
   ctx.fillStyle='#bd854e';ctx.fillRect(i%N,Math.floor(i/N)-margin,1,1)
  }
  for(const item of state.items){
   ctx.fillStyle=['mangrove','palm'].includes(item.kind)?'#327858':'#ed6935'
   ctx.beginPath();ctx.arc(80+item.x*10,80-margin+item.z*10,3,0,TAU);ctx.fill()
  }
  input('plan').src=map.toDataURL()
  input('plan').parentElement.style.backgroundColor=board.background
 }
 input('habitat').onchange=()=>{
  const id=input('habitat').value
  input('tint').value={lagoon:'sand',bloom:'rose',basalt:'lava',boreal:'ivory'}[id]
  input('backdrop').value={lagoon:'#ebddbd',bloom:'#f7d9de',basalt:'#948795',boreal:'#ccdfe3'}[id]
  preview()
 }
 input('shape').onchange=()=>{
  const kind=input('shape').value
  if(['mangrove','volcano','cliffs','chain','cove'].includes(kind)){
   input('habitat').value=kind==='volcano'?'basalt':kind==='cliffs'?'boreal':'lagoon'
   input('soil').value=kind==='mangrove'?'mixed':kind==='cliffs'?'packed':'sand'
   input('habitat').onchange()
  }
  preview()
 }
 input('heightImage').onchange=async e=>{
  const file=e.target.files[0]
  if(!file)return
  image?.close();image=null;preview()
  try{
   const next=await createImageBitmap(file)
   if(file!==e.target.files[0]){next.close();return}
   image=next;preview()
   input('notice').textContent='Noir sous la mer, gris au niveau de l’eau, blanc en hauteur.'
  }catch{input('notice').textContent='Image illisible. Choisis un fichier PNG ou JPEG.'}
 }
 input('shareSeed').onclick=async()=>{
  const field=input('seedURL')
  field.value=seedLink();field.hidden=false;field.select()
  try{await navigator.clipboard.writeText(field.value);input('notice').textContent='Lien copié.'}
  catch{input('notice').textContent='Copie le lien sélectionné pour partager ce terrain.'}
 }
 panel.oninput=preview
 input('randomize').onclick=()=>{
  input('seed').value=Math.floor(Math.random()*100000)
  input('shape').selectedIndex=1+Math.floor(Math.random()*11)
  input('relief').value=Math.floor(Math.random()*90)
  input('shape').onchange()
  input('breadth').value=35+Math.floor(Math.random()*55)
  preview()
 }
 input('createBoard').onclick=()=>{
  preview()
  load(state,input('shape').selectedOptions[0].text+' · '+input('seed').value)
 }
 return preview
}
const sands={sand:0xf5cd91,ivory:0xffeac7,rose:0xf3b5a1,lava:0x857a79}
function boardSides(liquid){
 const geometry=new T.BufferGeometry()
 const positions=new T.BufferAttribute(new Float32Array(4*(N-1)*18),3)
 geometry.setAttribute('position',positions)
 const material=liquid?new T.MeshBasicMaterial({color:0x158eab,transparent:true,opacity:.67,side:T.DoubleSide,depthWrite:false}):
  new T.MeshStandardMaterial({side:T.DoubleSide,flatShading:true})
 const mesh=new T.Mesh(geometry,material)
 mesh.visible=false;mesh.frustumCulled=false
 scene.add(mesh)
 return ()=>{
  mesh.visible=!!board
  if(!board)return
  if(!liquid)material.color.copy(dry).multiplyScalar(.78)
  else material.color.set(waterLooks[look.water]?.deep??0x158eab)
  const a=board.margin,b=N-1-a
  let k=0
  function vertex(i,top){
   const h=heights[i]
   const y=liquid?h+(top?sea.depth[i]:0):(top?h:-1.17)
   positions.setXYZ(k++,verts.getX(i),y,verts.getZ(i))
  }
  function edge(i,j){
   if(liquid&&!sea.depth[i]&&!sea.depth[j])return
   vertex(i,false);vertex(j,false);vertex(j,true)
   vertex(i,false);vertex(j,true);vertex(i,true)
  }
  for(let i=0;i<N-1;i++){
   edge(a*N+i,a*N+i+1);edge(b*N+i+1,b*N+i)
   if(i>=a&&i<b){edge(i*N+N-1,(i+1)*N+N-1);edge((i+1)*N,i*N)}
  }
  positions.needsUpdate=true
  geometry.setDrawRange(0,k)
 }
}
function applyBoard(settings){
 board=boardSettings(settings)
 if(board?.diorama){
  baseShadow??=tableShadow()
  baseShadow.scale.set(20,(16-board.margin*2*step)*1.25,1)
 }
 if(baseShadow)baseShadow.visible=!!board?.diorama
 document.body.classList.toggle('onBoard',!!board)
 const margin=board?.margin||0
 sea.setBounds(margin,!!board?.diorama&&!board.island)
 for(const mesh of [surface,groundGeom])mesh.setDrawRange(margin*(N-1)*6,(N-1-2*margin)*(N-1)*6)
 for(let i=0;i<N*N;i++){
  const x=verts.getX(i),z=verts.getZ(i)
  waterVertices.setX(i,!board&&Math.abs(x)===8?x*12.5:x)
  waterVertices.setZ(i,!board&&Math.abs(z)===8?z*12.5:z)
 }
 dry.set(sands[board?.tint||'sand'])
 wet.copy(dry).multiplyScalar(.4)
 if(!board)wet.set(0xb57c53)
 for(const group of decor)group.visible=!board
}

function islandChain(seed,width){
 let s=seed+1
 const next=()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)
 return Array.from({length:6+seed%5},(_,i)=>{
  const a=i*2.4+next()*.8,r=.76*Math.sqrt(i/10)
  return [r*cos(a),r*sin(a),(.15+.2*next())*(.55+width)]
 })
}
function terrainMatter(h,kind,soil,items,seed,margin){
 const mud=new Float32Array(h.length),compaction=new Float32Array(h.length)
 for(let i=margin*N;i<h.length-margin*N;i++){
  const y=h[i]
  if(soil==='gravel'){
   const gravel=.5+.3*Math.sin(i%N*.22+seed)*Math.cos(Math.floor(i/N)*.31)+.2*Math.sin(i*84.13)
   compaction[i]=Math.min(.96,gravel**1.4)
   mud[i]=.15*(1-gravel)
  }
  if(soil==='mud'||soil==='mixed'&&y<.22)mud[i]=.87
  if(soil==='packed'||soil==='mixed'&&y>.38)compaction[i]=.95
 }
 if(kind==='mangrove'){
  for(let i=0;i<500&&items.length<29;i++){
   const x=6.9*sin(i*8.15+seed),z=(7-margin*step)*cos(i*3.71+seed)
   const y=height(x,z,h)
   if(y<-.065||y>.15||items.some(o=>hypot(o.x-x,o.z-z)<.81))continue
   items.push({kind:'mangrove',x,z,angle:i,size:.56+.15*cos(i)})
  }
 }
 return {mud,compaction}
}
function reliefImage(image,margin,relief){
 const canvas=document.createElement('canvas')
 canvas.width=N;canvas.height=N-2*margin
 const ctx=canvas.getContext('2d')
 ctx.drawImage(image,0,0,N,canvas.height)
 const pixels=ctx.getImageData(0,0,N,canvas.height).data
 const h=new Float32Array(N*N)
 for(let i=0;i<pixels.length;i+=4){
  const light=(.2126*pixels[i]+.7152*pixels[i+1]+.0722*pixels[i+2])/255
  h[margin*N+i/4]=(light-.5)*(1.6+2.4*relief)
 }
 return h
}
const seedFields=['shape','seed','format','habitat','tint','soil','breadth','relief','backdrop','trees']
if(typeof document!=='undefined'&&document.getElementById('cuts'))seedFields.push('cuts','shoreShift','springRate','bends')
function seedLink(){
 const url=new URL(location.href)
 const hash=new URLSearchParams()
 for(const key of seedFields){
  const el=$('#'+key)
  hash.set(key,key==='trees'?Number(el.checked):el.value)
 }
 url.hash=hash.toString()
 return url.href
}
function sharedBoard(){
 const params=new URLSearchParams(location.hash.slice(1))
 if(!params.has('seed')||params.get('shape')==='image')return
 for(const key of seedFields){
  const el=$('#'+key),value=params.get(key)
  if(value==null)continue
  if(key==='trees')el.checked=value==='1'
  else if(el.tagName==='SELECT'){
   if([...el.options].some(o=>o.value===value))el.value=value
  }else if(key==='backdrop'){if(/^#[0-9a-f]{6}$/i.test(value))el.value=value}
  else if(Number.isFinite(+value))el.value=clamp(Math.round(+value),+el.min,+el.max)
 }
 $('#beaches').click();$('#custom').click()
 history.replaceState(null,'',location.pathname+location.search)
}

// One small static alpha mask grounds the cut edges without another shadow pass.
function tableShadow(){
 const map=document.createElement('canvas')
 map.width=map.height=256
 const ctx=map.getContext('2d')
 ctx.filter='blur(8px)'
 ctx.fillStyle='#45251488'
 ctx.fillRect(26,26,204,204)
 const mask=new T.CanvasTexture(map)
 const shadow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({
  map:mask,transparent:true,depthWrite:false
 }))
 shadow.rotation.x=-PI/2
 shadow.position.set(.13,-1.19,.25)
 scene.add(shadow)
 return shadow
}
let baseShadow
