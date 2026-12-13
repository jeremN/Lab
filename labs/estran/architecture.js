'use strict'
function towerRoof(g,o,m){
 if(o.roof==='spire'){
  cylinder(g,m(0x184854),0,1.92,0,.81,.12,.98)
  cylinder(g,m(0x237981),0,2.38,0,.8,.86,.12)
  cylinder(g,m(0x205d70),0,2.71,0,.32,.56,0)
  rock(g,m(0xffc15a),0,2.99,0,.073,.085,.073)
  return 2.96
 }
 if(o.roof==='keep'){
  cylinder(g,m(gold),0,2.14,0,.45,.65,.93)
  cylinder(g,m(cream),0,2.46,0,.49,.12)
  for(let i=0;i<4;i++){
   const a=i*PI/2
   box(g,m(0x704433),.41*sin(a),2.18,.41*cos(a),.1,.24,.08).rotation.y=a
  }
  return 2.51
 }
 return 1.85
}
function rampart(g,o,m,len){
 if(o.face==='braced'){
  const n=Math.ceil(len/1.1)
  for(let j=0;j<n;j++){
   const x=len*((j+.5)/n-.5)
   box(g,m(brick),x,.32,0,.19,1.08,.72)
   box(g,m(cream),x,.79,0,.24,.14,.78)
  }
 }else if(o.face==='slits'){
  box(g,m(brick),0,.29,0,len,.09,.499)
  const n=Math.ceil(len/.64)
  for(let i=0;i<n;i++)box(g,m(0x825131),len*((i+.5)/n-.5),.62,0,.075,.29,.48)
 }
}
// The first end of the drag is the pivot. Only the moving deck is unbatched.
function drawbridge(g,o,m){
 const len=o.len||3,pivot=new T.Group()
 pivot.position.set(-len/2,.21,0)
 g.add(pivot)
 const timber=m(0x804630),metal=m(0x244550)
 for(const s of [-1,1]){
  box(g,m(brick),s*len/2,-.37,0,.22,1.03,1.28)
  box(g,m(cream),s*len/2,.14,0,.28,.14,1.38)
  box(g,timber,-len/2,.74,s*.62,.155,1.29,.155)
  box(g,metal,-len/2,1.3,s*.62,.22,.15,.22)
  box(pivot,metal,len/2,0,s*.41,len,.12,.09)
 }
 box(g,timber,-len/2,1.43,0,.16,.13,1.45)
 const n=clamp(Math.ceil(len/.24),2,18)
 for(let i=0;i<n;i++)box(pivot,m(i%2?0xc27a40:0xd49755),len*(i+.5)/n,.085,0,len/n*.96,.095,1.05)
 const ropes=[-1,1].map(s=>box(g,metal,0,0,s*.55,1,.038,.038))
 for(const rope of ropes)rope.userData.moves=true
 const hinge=g.userData.hinge={target:o.open?1:0,value:o.open?1:0}
 hinge.set=value=>{
  hinge.value=value
  const a=value*1.28
  pivot.rotation.z=a
  const x=.94*len*cos(a),y=.94*len*sin(a)
  for(const rope of ropes){
   rope.position.x=(x-len)/2;rope.position.y=.21+(1.1+y)/2
   rope.rotation.z=Math.atan2(y-1.1,x)
   rope.scale.x=hypot(x,y-1.1)
  }
 }
 hinge.set(hinge.value)
}
const movingBridges=new Set()
function moveBridges(dt){
 if(!dt)return
 for(const h of movingBridges){
  h.set(h.value+clamp(h.target-h.value,-dt,dt))
  if(h.value===h.target)movingBridges.delete(h)
  renderer.shadowMap.needsUpdate=true
 }
}
function pieceIndex(mesh){
 while(mesh&&mesh.parent!==structures)mesh=mesh.parent
 return structures.children.indexOf(mesh)
}

const plansKey='estran-plans-v1'
let template=null,planAngle=0
function openPlans(selection=null){
 const dialog=$('#plansDialog'),list=$('#plansList'),notice=$('#plansNotice')
 let plans=[]
 list.replaceChildren()
 try{
  const stored=JSON.parse(localStorage.getItem(plansKey)||'[]')
  plans=stored.map(({name,items})=>({name,items:items.map(cleanPiece)}))
 }catch{notice.textContent='Plans locaux indisponibles.';dialog.showModal();return}
 function write(next){
  try{localStorage.setItem(plansKey,JSON.stringify(next));return true}
  catch{notice.textContent='Stockage local indisponible.';return false}
 }
 function load(plan){
  template=plan.items;dialog.close();choose('plans');planAngle=0
  $('#hint').textContent='Pose le plan · '+template.length+' pièces'
 }
 $('#planForm').hidden=!selection
 $('#selectArea').onclick=()=>{
  template=null;dialog.close();choose('plans')
  $('#hint').textContent='Glisse autour des pièces'
 }
 notice.textContent=selection?selection.length+' pièce(s) sélectionnée(s)':'Les plans restent sur cet appareil.'
 $('#planName').value='Plan '+(plans.length+1)
 $('#planForm').onsubmit=e=>{
  e.preventDefault()
  const name=$('#planName').value.trim()
  if(!name)return
  const plan={name,items:selection}
  if(write([...plans,plan]))load(plan)
 }
 for(const plan of plans){
  const row=document.createElement('div'),use=document.createElement('button'),remove=document.createElement('button')
  use.textContent=plan.name+' · '+plan.items.length
  use.onclick=()=>load(plan)
  remove.textContent='Supprimer'
  remove.onclick=()=>{
   if(remove.textContent==='Supprimer'){remove.textContent='Confirmer';return}
   const next=plans.filter(item=>item!==plan)
   if(write(next)){plans=next;row.remove()}
  }
  row.append(use,remove);list.append(row)
 }
 dialog.showModal()
}
function capturePlan(a,b){
 const items=objects.filter(o=>Math.abs(o.x-(a.x+b.x)/2)<=Math.abs(a.x-b.x)/2+.05&&
  Math.abs(o.z-(a.z+b.z)/2)<=Math.abs(a.z-b.z)/2+.05)
 if(!items.length){$('#hint').textContent='Aucune pièce · Glisse pour sélectionner';return}
 openPlans(items.map(o=>({...o})))
}
function projectPlan(p){
 const xs=template.map(o=>o.x),zs=template.map(o=>o.z)
 const cx=(Math.min(...xs)+Math.max(...xs))/2,cz=(Math.min(...zs)+Math.max(...zs))/2
 return template.map(o=>{
  const u=o.x-cx,v=o.z-cz
  return {...o,x:p.x+u*cos(planAngle)+v*sin(planAngle),z:p.z-u*sin(planAngle)+v*cos(planAngle),angle:o.angle+planAngle}
 })
}
// A single instanced footprint keeps even large plans cheap while dragging.
let footprint
function planPreview(p){
 if(template){
  if(!footprint||footprint.instanceMatrix.count<template.length){
   if(footprint){scene.remove(footprint);footprint.dispose()}
   footprint=new T.InstancedMesh(cube,previewMat,template.length)
   footprint.frustumCulled=false;scene.add(footprint)
  }
  const tile=new T.Object3D()
  let n=0
  for(const o of projectPlan(p)){
   const h=(o.kind==='tower'?1.85:o.kind==='wall'?.96:.32)*o.size*(o.rise||1)
   tile.position.set(o.x,height(o.x,o.z)+h/2,o.z)
   tile.scale.set((o.len||1)*o.size,h,(o.kind==='wall'?.47*(o.thick||1):1)*o.size)
   tile.rotation.y=o.angle;tile.updateMatrix()
   footprint.setMatrixAt(n++,tile.matrix)
  }
  footprint.count=n;footprint.instanceMatrix.needsUpdate=true;footprint.visible=true
 }else if(action?.start){
  if(ghost)scene.remove(ghost)
  ghost=new T.Group()
  const a=action.start
  const inside=box(ghost,previewMat,(p.x+a.x)/2,Math.max(a.y,p.y)+.08,(p.z+a.z)/2,Math.abs(a.x-p.x),.04,Math.abs(a.z-p.z))
  inside.castShadow=false;scene.add(ghost)
 }
}
