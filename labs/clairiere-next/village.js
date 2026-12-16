'use strict'
const district=(()=>{
 let wasm,lots,geometry,emit
 function ashlar(...args){emit(...args)}
 function lot(bank,i,x,z,w,d,h,a,roof,arc){
  lots.push({bank,i,x,z,w,d,h,a,roof,arc})
 }
 function portable(seed){
  const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  for(const bank of [-1,1]){
   let edge=-8.7
   for(let i=0;i<4;i++){
    const w=3+random()*1.75,d=2.4+random()*.8,h=2.1+random()*1.8
    lot(bank,i,bank*(3.4+d*.5+random()*.7),edge+w*.5,w,d,h,
     bank*-1.57079632679+(random()-.5)*.25,Math.floor(random()*2),i===1?random()*.85+.25:0)
    edge+=w+.45+random()*.95
   }
  }
 }
 function generate(seed,first=false){
  const before=copy()
  lots=[]
  ;(wasm||portable)(seed)
  fresh(false)
  const add=(kind,x,z,w,props={})=>state.items.push({kind,x,z,w,a:0,...props})
  const line=(kind,w,points)=>state.items.push({kind,w,points})
  const bend=z=>.48*sin(z*.46+seed*.15)
  for(let i=0;i<=60;i++){
   const z=-18+i*.6
   brush(bend(z),z,2.52,'Étang')
  }
  for(const {bank,i,...o} of lots){
   const {x,z,w}=o
   add('Maison',x,z,w,{...o,age:.31,frame:true,balcony:i!==3,extra:i===1&&bank<0?'Tour intégrée':undefined})
   add('Arbre',x+2.7*bank,z+1,1.08+.31*cos(seed+i))
   add('Fleurs',bank*3.1,z-w*.32,.94)
   add('Lanterne',bank*1.72,z,.78)
   add('Roseaux',bend(z)+bank*1.09,z+1,.63)
   line('Chemin',.8,[[bank*2.35,z],[x,z]])
  }
  for(const s of [-1,1]){
   line('Chemin',1.22,[[s*2.35,-10],[s*2.35,11]])
   for(let i=0;i<6;i++)add('Arbre',s*(4+i*1.18),-10+sin(seed+i),1.12+.4*sin(i))
  }
  for(const z of [-5,3.8])line(z<0?'Pont couvert':'Pont',1.36,[[-2.55,z],[2.55,z]])
  add('Mouton',-3.5,8,1);add('Mouton',-4.3,8.6,.87)
  state.time=15.8
  load();center();yaw=.52;pitch=.62;zoom=innerWidth<600?18:16;view()
  if(!first)record(before)
  save()
 }
 const ready=(async()=>{
  try{
   const bytes=await (await fetch('../clairiere-next/bourg.wasm')).arrayBuffer()
   geometry=(await WebAssembly.instantiate(bytes,{bourg:{lot,ashlar}})).instance.exports
   wasm=geometry.generate
  }catch{}
  const seed=$('#seedNext')
  function create(random){
   seed.value=random?Math.floor(Math.random()*1000000):clamp(Math.round(Number(seed.value)),0,999999)
   generate(+seed.value);$('#book').close()
  }
  $('#generate').onclick=()=>create(false)
  $('#shuffle').onclick=()=>create(true)
  $('#shuffle').disabled=$('#generate').disabled=false
  return wasm?'Rust / WASM':'JavaScript'
 })()
 return {ready,generate,get geometry(){return geometry},stones(width,rows,seed,fn){
  if(!geometry)return
  emit=fn
  try{geometry.masonry(width,rows,seed)}finally{emit=null}
 }}
})()
