'use strict'
// A board is a contiguous band of the original grid. The simulation and
// both indexed meshes share the same first and last row.
let board=null
function boardSettings(value){
 if(!value)return null
 if(![0,20,40].includes(value.margin)||!['sand','ivory','rose','lava'].includes(value.tint)||
    !/^#[0-9a-f]{6}$/i.test(value.background))throw Error('Plateau invalide')
 return {margin:value.margin,tint:value.tint,background:value.background}
}
function makeBoard(kind,margin,seed,relief,width){
 const phase=(seed*2.39996)%TAU
 const h=new Float32Array(N*N)
 const half=8-margin*step
 for(let row=margin;row<N-margin;row++)for(let col=0;col<N;col++){
  const x=col*step-8,z=row*step-8,u=x/8,v=z/half
  const waves=.12*sin(5*u+phase)+.055*cos(10*v+phase*3)
  const ridge=.21*sin(u*6+phase)+.15*cos(v*5-phase)+.1*sin(10*u+7*v)
  let d
  switch(kind){
   case 'solid':d=2;break
   case 'coast':d=width-.5-u+waves;break
   case 'river':d=Math.abs(v-.36*sin(5*u+phase)-.06*cos(11*u))-width*.24;break
   case 'strip':d=width*.6-Math.abs(v+waves);break
   case 'lagoon':d=Math.min(.91-hypot(u,v),hypot(u+.14,v)-width*.5+waves*.42);break
   case 'islands':d=width*.4-Math.min(hypot(u+.53,v+.26),hypot(u-.35,v+.4),hypot(u-.12,v-.45))+waves*.55;break
   case 'sea':d=-1;break
  }
  h[row*N+col]=clamp(d*3,-.88,.5+relief*ridge)
 }
 return h
}
function customEditor(load){
 const input=id=>$('#'+id),panel=input('editor')
 let state
 function preview(){
  const kind=input('shape').value
  const margin=Number(input('format').value)
  const seed=Math.floor(clamp(Number(input('seed').value),0,99999))
  const relief=Number(input('relief').value)/100
  input('breadth').disabled=['solid','sea'].includes(kind)
  input('relief').disabled=kind==='sea'
  const h=makeBoard(kind,margin,seed,relief,Number(input('breadth').value)/100)
  const board={margin,tint:input('tint').value,background:input('backdrop').value}
  const items=input('trees').checked?beachDecor(h,seed+1).filter(o=>Math.abs(o.z)<7.6-margin*step):[]
  state={h,coast:input('habitat').value,board,items}
  const map=document.createElement('canvas')
  map.width=N;map.height=N-2*margin
  const ctx=map.getContext('2d')
  const base=new T.Color(sands[board.tint])
  for(let z=margin;z<N-margin;z++)for(let x=0;x<N;x++){
   const y=h[z*N+x]
   ctx.fillStyle=y<0?(y<-.48?'#168eae':y<-.1?'#36c1c1':'#a8f4e3'):base.clone().multiplyScalar(.69+y*.6).getStyle()
   ctx.fillRect(x,z-margin,1,1)
  }
  for(const item of items){
   ctx.fillStyle=item.kind==='palm'?'#327858':'#ed6935'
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
 panel.oninput=preview
 input('randomize').onclick=()=>{
  input('seed').value=Math.floor(Math.random()*100000)
  input('shape').selectedIndex=1+Math.floor(Math.random()*5)
  input('relief').value=Math.floor(Math.random()*90)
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
  if(!liquid)material.color.set(sands[board.tint]).multiplyScalar(.78)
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
 const margin=board?.margin||0
 sea.setBounds(margin)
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
