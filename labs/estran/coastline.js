'use strict'
const sandLooks={
 pearl:{name:'Nacre',color:0xffefcb,grain:13},
 honey:{name:'Miel',color:0xefad50,grain:8},
 coral:{name:'Corail',color:0xf7a997,grain:12},
 rust:{name:'Ocre',color:0xc46b40,grain:7},
 ash:{name:'Lave',color:0x625861,grain:6}
}
const waterLooks={
 postcard:{name:'Écume',shallow:0x9debd8,deep:0x168faa,far:0x075779,clarity:.89,lace:1},
 glass:{name:'Cristal',shallow:0xc0fff4,deep:0x46c9cc,far:0x1686aa,clarity:.59},
 jade:{name:'Jade',shallow:0x9ee0ac,deep:0x268673,far:0x145057},
 ink:{name:'Azur',shallow:0x78cff6,deep:0x2362bf,far:0x153366},
 lilac:{name:'Lilas',shallow:0xfebdd4,deep:0x957ac9,far:0x513e8a}
}
const shoreProps=['lantern','bluff','scrub','granite','sandstone','reef','duneGrass','kelp']
let look={}
function validLook(v){
 const key=(set,id)=>typeof id==='string'&&Object.hasOwn(set,id)?id:''
 return {sand:key(sandLooks,v?.sand),water:key(waterLooks,v?.water)}
}
function coastProp(g,kind,m){
 if(['lantern','bluff','scrub'].includes(kind))return gardenProp(g,kind,m)
 if(kind==='duneGrass'||kind==='kelp'){
  const kelp=kind==='kelp'
  const blade=geo('blade',()=>new T.ConeGeometry(1,1,4))
  for(let i=0;i<14;i++){
   const a=2.4*i,r=.074*Math.sqrt(i),h=(kelp ? .55:.39)+.13*sin(3*a)
   const leaf=part(g,blade,m((kelp?[0x17746b,0x33a175,0x88bf73]:[0x95ac41,0x638d37,0xc3ca54])[i%3]),r*sin(a),h*.36,r*cos(a),kelp ? .099:.049,h,.036)
   leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=r*2
  }
  return
 }
 const colors=kind==='sandstone'?[0xbb7658,0xe29d69,0xf5c181]:kind==='reef'?[0x474351,0x645665,0x797481]:[0x737584,0x96939a,0xb7afac]
 const stone=geo('crag',()=>new T.DodecahedronGeometry(1))
 for(let i=0;i<6;i++){
  const a=i*2.4,r=i===0?0:.78+.07*i,w=i===0?.97:.66-.08*i
  const h=w*(kind==='reef' ? .48:kind==='sandstone' ? .76:1.04)
  const slab=part(g,stone,m(colors[i%3]),r*sin(a),h*.25,r*cos(a),w,h,w*.83)
  slab.rotation.set(.16*sin(a),a,.19*cos(a))
 }
}
function coveScene(){
 const h=new Float32Array(N*N)
 for(let i=0;i<h.length;i++){
  const x=verts.getX(i),z=verts.getZ(i)
  const shore=1.35-.34*x+.53*sin(x*1.1)
  h[i]=clamp((shore-z)*.42,-1.09,.49+.046*sin(2*x+z)+.03*cos(3*z))
 }
 const items=demo().filter(o=>['tower','stairs','gate','wall'].includes(o.kind))
 for(const o of items){
  if(o.kind==='tower'){o.sides=o.x===0?8:6;if(o.z<0)o.roof=o.x?'spire':'keep'}
  o.x-=1.9;o.z-=1.6
 }
 function add(kind,x,z,size,angle=0){items.push({kind,x,z,size,angle})}
 add('granite',-6.7,1.3,1.25)
 add('sandstone',-5.7,2.1,.68)
 add('granite',5.7,-2.5,1.55)
 add('granite',4.35,-1.86,.89,2)
 add('granite',6.9,-1.3,1.05)
 add('reef',4.9,-.42,1.26)
 add('granite',-5.4,4.35,.86)
 add('palm',-5.6,-2,1.18,-.7)
 add('palm',-6.5,-1.4,.85,1.5)
 add('palm',3.65,-4.55,1.2,.9)
 add('parasol',1.8,-1.4,.8)
 for(const [x,z] of [[-5,.4],[-5.6,.7],[-6.9,2.6],[3.3,-1.9],[3.5,-2.5],[4.4,-3.3],[6.8,-3.4],[-4.3,-3.7],[-4.7,-3.3]])add('duneGrass',x,z,1+.32*sin(x*z))
 for(const [x,z] of [[-4.5,4.5],[4.2,.25],[5.5,.1],[6.3,-.17]])add('kelp',x,z,1)
 return {h,items,board:{margin:20,tint:'sand',background:'#f7ead0'},coast:'lagoon',look:{sand:'pearl',water:'postcard'},water:{mode:'hold',erosion:false}}
}
function customizeCoast(){
 const panel=$('#coastPanel')
 function refresh(){
  for(const b of panel.querySelectorAll('[data-look]'))b.setAttribute('aria-pressed',String(look[b.dataset.look]===b.value))
 }
 for(const [field,set] of [['sand',sandLooks],['water',waterLooks]]){
  for(const [id,p] of Object.entries({'':{name:'Auto'},...set})){
   const b=document.createElement('button')
   b.dataset.look=field;b.value=id;b.textContent=p.name
   const hex=n=>'#'+n.toString(16).padStart(6,'0')
   if(id)b.style.setProperty('--swatch',field==='sand'?hex(p.color):'linear-gradient('+hex(p.shallow)+','+hex(p.deep)+')')
   b.onclick=()=>{
    if(look[field]===id)return
    const before=snapshot()
    look={...look,[field]:id}
    applyCoast(coast);updateGround();refresh();remember(before)
   }
   $('#'+field+'Looks').append(b)
  }
 }
 for(const id of shoreProps){
  const b=document.createElement('button')
  b.innerHTML=sketch(id==='kelp'||id==='duneGrass'?'tuft':'rocks')
  b.dataset.prop=id
  b.append(palette.querySelector('[value="'+id+'"]').text)
  b.onclick=()=>{panel.close();choose(id)}
  $('#rockChoices').append(b)
 }
 // Keep the shoreline visible above the swatches on portrait screens.
 function framePalette(){
  if(!panel.open)return
  const top=panel.getBoundingClientRect().top
  if(innerWidth<=780&&innerHeight>innerWidth){
   camera.setViewOffset(innerWidth,innerHeight,0,(innerHeight-top)/2,innerWidth,innerHeight)
  }else camera.clearViewOffset()
 }
 window.addEventListener('resize',framePalette)
 panel.onclose=()=>camera.clearViewOffset()
 $('#personalize').onclick=()=>{refresh();panel.showModal();framePalette()}
 $('#cove').onclick=()=>{
  const before=snapshot()
  panel.close();restore(coveScene());remember(before)
  $('#home').click();choose('add')
  distance=innerWidth<innerHeight?29:26;yaw=.3;pitch=.72;cameraView()
 }
}

// A continuous coast, with optional examples built from editable pieces.
function shoreBoard(kind='bare'){
 const items=[],h=new Float32Array(N*N)
 const inlet=kind==='inlet',delta=kind==='delta'
 for(let i=0;i<h.length;i++){
  const x=verts.getX(i),z=verts.getZ(i)
  const shore=2.15+.48*sin(1.05*z)+.26*cos(1.9*z)-.15*z
  let d=shore-x
  if(delta)d=Math.min(d,Math.abs(z-1.42*sin(.82*x)-.22*x)-.56)
  if(inlet)d=Math.min(d,hypot(x+.9,z*.93)-3.36,Math.abs(z+.45)-1.12+Math.max(0,-x))
  const dune=.39+.035*cos(x*2+z)+.023*sin(z*3-x)+.32*clamp((-x-4)/3,0,1)
  h[i]=clamp(d*.41,-1.06,dune)
 }
 const add=(kind,x,z,size,angle=0)=>items.push({kind,x,z,size,angle})
 if(kind!=='bare'&&kind!=='compact'){
  for(let i=0;i<11;i++){
   const x=-7.18+i*.9,z=-5.25+.25*sin(i)
   if(height(x,z,h)>.2)add('bluff',x,z,1.04+.26*cos(i*1.14),i*.56)
  }
  for(let i=0;i<52;i++){
   const x=-7+1.93*sin(4.3*i)+.055*i,z=-4.5+9*(i%13)/12
   if(x< -7.52||height(x,z,h)<.29)continue
   add('scrub',x,z,.8+.32*cos(i),i)
   if(i%7===0)add(delta?'pine':'palm',x,z,1+.2*sin(i),i)
  }
  for(let i=0;i<28;i++){
   const x=-6.9+6.85*(i%14)/13,z=i<14?-4.1+.45*cos(i):4.65+.42*sin(i)
   if(height(x,z,h)>.31)add(i%3?'scrub':'duneGrass',x,z,.64+.16*sin(i),i)
  }
  for(let i=0;i<33;i++){
   const x=3.1+4*sin(17*i)**2,z=4.9*cos(i*2.39)
   add(i%4?'kelp':'reef',x,z,.45+.25*sin(i)**2,i)
  }
  for(const [x,z] of [[-3,-2.5],[1,-3.6],[-4.8,2.4],[.4,3.8]]){
   if(height(x,z,h)>.1)add('lantern',x,z,.88)
   else add('granite',x,z,.79)
  }
  if(kind==='garden'){
   for(let i=0;i<h.length;i++){
    const r=hypot(verts.getX(i)+3,verts.getZ(i)+2.5)
    if(r<2.1)h[i]+=.046*cos(17*r)*clamp((2.1-r)*4,0,1)
   }
  }
 }
 return {h,items,board:{margin:kind==='compact'?40:20,tint:'sand',background:'#bfa58e',diorama:true},
  coast:'lagoon',look:{water:'postcard'},water:{mode:'hold',erosion:false,waves:.07,direction:'east'}}
}
function gardenProp(g,kind,m){
 if(kind==='bluff'){
  const cliff=geo('headland',()=>new T.DodecahedronGeometry(1))
  for(let j=0;j<4;j++){
   const a=j*2.4,r=j?.58:0
   part(g,cliff,m([0x87644e,0x9b775e,0x785a4c,0xa88066][j]),r*cos(a),.44,r*sin(a),.75,1.16+.5*cos(j),.7).rotation.y=a
  }
 }else if(kind==='scrub'){
  const leaf=geo('bush',()=>new T.IcosahedronGeometry(1))
  for(let i=0;i<18;i++){
   const a=i*2.4,r=.17*Math.sqrt(i)
   part(g,leaf,m([0x355d37,0x578241,0x719139,0x9ea643][i%4]),r*sin(a),.17,r*cos(a),.21,.52-r*.35,.19).rotation.z=.48*sin(a)
   if(i%4===0)part(g,leaf,m(i%8?0xffbc53:0xffe6cc),r*sin(a),.66-r*.36,r*cos(a),.08,.09,.08)
  }
 }else{
  rock(g,m(0x675447),0,.14,0,.61,.49,.5)
  const wood=m(0x523528),lit=m(0xffbf55)
  if(m===mat){lit.emissive.set(0xff8711);lit.emissiveIntensity=1.6}
  box(g,wood,0,.62,0,.48,.12,.48)
  box(g,lit,0,.88,0,.31,.42,.31)
  for(const x of [-.17,.17])for(const z of [-.17,.17])box(g,wood,x,.88,z,.055,.47,.055)
  box(g,wood,0,.89,0,.4,.045,.4)
  part(g,geo('cap',()=>new T.ConeGeometry(.46,.29,4)),wood,0,1.22,0).rotation.y=PI/4
  rock(g,wood,0,1.38,0,.06,.09,.06)
 }
}
