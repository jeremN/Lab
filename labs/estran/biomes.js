'use strict'
const coasts={
 lagoon:{name:'Lagon tropical',tree:'palm',sand:0xf5cd91,shallow:0x70e2cc,deep:0x0aa6b5,far:0x076397},
 boreal:{name:'Baie boréale',tree:'pine',sand:0xe1d6b7,shallow:0x95d5cb,deep:0x478b9e,far:0x234567},
 basalt:{name:'Côte volcanique',tree:'basalt',sand:0x99827b,shallow:0x93d6c1,deep:0x198484,far:0x163356},
 bloom:{name:'Anse fleurie',tree:'blossom',sand:0xf5c1a8,shallow:0x91e8e4,deep:0x41aec6,far:0x38559d}
}
let coast='lagoon'
function landscape(g,kind,m){
 if(kind==='pine'){
  cylinder(g,m(0x664332),0,.45,0,.115,1,.65)
  for(let j=0;j<4;j++){
   const crown=geo('needle',()=>new T.ConeGeometry(1,1,9))
   const r=.82-.13*j
   part(g,crown,m([0x165555,0x217167,0x328366,0x64a275][j]),0,.89+.45*j,0,r,1.42-.08*j,r).rotation.y=j
  }
 }else if(kind==='basalt'){
  for(let i=0;i<8;i++){
   const a=i*2.4,r=i===0?0:.58,h=i===0?1.68:.7+.42*cos(a)
   const prism=geo('prism',()=>new T.CylinderGeometry(.31,.36,1,6))
   part(g,prism,m([0x574958,0x716072,0x403b49][i%3]),r*sin(a),h*.5-.12,r*cos(a),1,h+.24,1)
  }
 }else if(kind==='blossom'){
  cylinder(g,m(0x754133),0,.63,0,.17,1.5,.52)
  for(let i=0;i<8;i++){
   const a=i*2.4
   const branch=cylinder(g,m(0x754133),.26*sin(a),1.2,.26*cos(a),.068,.92,.44)
   branch.rotation.order='YXZ';branch.rotation.y=a;branch.rotation.x=.84
   rock(g,m([0xffc7cf,0xe68c9e,0xffe1db][i%3]),.53*sin(a),1.54+.12*cos(3*a),.53*cos(a),.56,.46,.54)
  }
  rock(g,m(0xffcccb),0,1.97,0,.78,.55,.72)
 }else if(kind==='grass'){
  for(let i=0;i<11;i++){
   const a=i*2.4
   const leaf=rock(g,m(i%2?0x9dae49:0x62965a),.16*sin(a),.14,.16*cos(a),.055,.33,.049)
   leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.85
   if(i%3===0)rock(g,m(0xffedb5),.28*sin(a),.35,.28*cos(a),.095,.079,.095)
  }
 }
}
function applyCoast(id){
 coast=Object.hasOwn(coasts,id)?id:'lagoon'
 const profile=waterLooks[look.water]||coasts[coast]
 $('#climate').value=coast
 dry.set(sandLooks[look.sand]?.color??(board&&!board.island?sands[board.tint]:coasts[coast].sand))
 grain.repeat.setScalar(sandLooks[look.sand]?.grain||10)
 water.material.uniforms.clarity.value=profile.clarity??1
 water.material.uniforms.lace.value=profile.lace??0
 wet.copy(dry).multiplyScalar(.42)
 if(!look.sand&&(!board||board.island)&&coast==='lagoon')wet.set(0xb57c53)
 for(const name of ['shallow','deep','far']){
  water.material.uniforms[name].value.set(profile[name]).convertLinearToSRGB()
 }
}
function coastMenu(){
 for(const [id,p] of Object.entries(coasts)){
  $('#climate').add(new Option(p.name,id))
  $('#habitat').add(new Option(p.name,id))
 }
 $('#climate').value=coast
 $('#climate').onchange=e=>{
  const before=snapshot()
  applyCoast(e.target.value)
  updateWater();rebuild();remember(before)
 }
}
