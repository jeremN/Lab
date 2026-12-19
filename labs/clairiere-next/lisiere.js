'use strict'
// Free-ranging wildlife is separate from the player's placed animals.
const lisiere=(()=>{
 const prior=animate,mesh=new T.InstancedMesh(shapes.soft,fleeceMaterial.clone(),24*19)
 mesh.material.vertexColors=false
 mesh.count=0;mesh.frustumCulled=false;life.add(mesh)
 const pose=new T.Object3D(),tint=new T.Color(),status=$('#wildCount')
 const labels=['Lapins','Chevreuils','Renards']
 const near=(a,b)=>hypot(a.x-b.x,a.z-b.z)
 const dry=o=>inside(o.x,o.z)&&height(o.x,o.z)>.03
 let habitatKey,drink=[],food=[],shelter=[],last=0,tick=0
 function habitats(){
  habitatKey=waterSites
  drink=[]
  for(const [x,z] of waterSites.slice(0,100)){
   for(const [i,j] of [[1,0],[0,1],[-1,0],[0,-1]]){
    const q={x:x+i,z:z+j}
    if(dry(q)){drink.push(q);break}
   }
  }
  food=state.items.filter(o=>['Jardin fleuri','Potager','Verger','Fleurs','Hautes herbes','Blé'].includes(o.kind)&&dry(o))
  shelter=groves.filter(dry)
 }
 function settle(){
  const herd=[]
  for(const k of [0,0,1,1,2]){
   const o=(k?shelter:food)[herd.length%(k?shelter:food).length]
   if(o)herd.push({k,x:o.x,z:o.z,age:40,hunger:0,thirst:0,a:herd.length})
  }
  return herd
 }
 function move(herd,dt,t){
  const births=[]
  for(const [i,a] of herd.entries()){
   a.age+=dt;a.hunger+=dt*(state.season===3?1.4:1);a.thirst+=dt
   if(state.weather===2)a.thirst=0
   const hunter=a.k===2,water=a.thirst>26,feed=a.hunger>19
   const targets=water?drink:feed?hunter?herd.filter(o=>!o.k&&o.age>20):food:shelter
   const goal=targets.reduce((b,o)=>!b||near(o,a)<near(b,a)?o:b,null)
   const fox=!a.k&&herd.find(o=>o.k===2&&near(a,o)<2)
   const flee=fox||walking&&hypot(walkX-a.x,walkZ-a.z)<2&&{x:walkX,z:walkZ}
   if(flee)a.a=Math.atan2(a.z-flee.z,a.x-flee.x)
   else if(goal&&(feed||water||near(goal,a)>4)){
    a.a=Math.atan2(goal.z-a.z,goal.x-a.x)
    if(near(goal,a)<.55){
     if(water)a.thirst=0
     else if(feed){a.hunger=0;if(hunter)goal.caught=true}
    }
   }else a.a+=sin(t*.72+i*3.4)*dt
   const d=dt*(flee?1.8:feed||water?hunter?1.1:.76:.29)
   const q={x:a.x+cos(a.a)*d,z:a.z+sin(a.a)*d}
   if(dry(q)&&!volumes.some(o=>hypot(o.x-q.x,o.z-q.z)<.48*max(o.w,o.d||0)))Object.assign(a,q)
   else a.a+=2.1
   if(!hunter&&a.age>55&&a.hunger<12&&a.thirst<19&&state.season===0&&t>(a.next||0)&&herd.some(b=>a!==b&&b.k===a.k&&b.age>40&&near(a,b)<4)){
    a.next=t+180;births.push({...a,age:0,a:a.a+1})
   }
  }
  return herd.filter(o=>!o.caught&&o.hunger<115&&o.thirst<90&&o.age<600).concat(births).slice(0,24)
 }
 function draw(a,t){
  const deer=a.k===1,fox=a.k===2,bunny=!a.k
  const shade=deer?0xb87a46:fox?0xd4672f:0xb69b87
  const size=(deer?1.35:fox?.86:.53)*(a.age<32?.6:1),stride=sin(t*8+a.x)
  const h=deer?.56:.26,base=height(a.x,a.z)+(bunny?.085*max(0,stride):0)
  function part(c,x,y,z,w,v,d,r=0){
   pose.position.set(a.x+size*(x*cos(a.a)-z*sin(a.a)),base+y*size,a.z+size*(x*sin(a.a)+z*cos(a.a)))
   pose.rotation.set(0,-a.a,r,'YXZ');pose.scale.set(w*size,v*size,d*size);pose.updateMatrix()
   mesh.setMatrixAt(mesh.count,pose.matrix);mesh.setColorAt(mesh.count++,tint.set(c))
  }
  part(shade,0,h,0,.4,.21,.17)
  const head=h+(deer?.41:.15)
  part(shade,.27,(h+head)/2,0,.13,deer?.31:.17,.13,-.41)
  part(shade,.38,head,0,.17,.15,.14)
  part(0x342820,.55,head-.04,0,.06,.05,.06)
  for(const s of [-1,1]){
   part(shade,.34,head+(bunny?.25:.14),s*.085,.054,bunny?.21:.103,.052,.25)
   part(0x2d2220,.46,head+.04,s*.108,.028,.031,.028)
   for(const j of [-1,1])part(fox?0x573632:shade,j*.224,h*.47,s*.09,.061,h*.54,.054,.36*s*j*stride)
  }
  if(fox)part(shade,-.49,h,.02,.28,.105,.1,-.28)
  part(0xffefd2,fox?-.72:-.36,h+.07,0,.083,.074,.081)
 }
 animate=function(t){
  prior(t)
  const dt=clamp(t-last,0,.3);last=t
  if(habitatKey!==waterSites)habitats()
  if(!$('#wild').checked){mesh.count=0;status.textContent='';return}
  let herd=state.wildlife??=settle()
  tick+=dt
  if(tick>.18&&!action&&!filming){
   herd=state.wildlife=move(herd,min(.3,tick),t);tick=0
   status.textContent=labels.map((s,k)=>s+' '+herd.filter(a=>a.k===k).length).join(' · ')
  }
  mesh.count=0
  for(const a of herd)draw(a,t)
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
 $('#wild').onchange=()=>{
  if($('#wild').checked&&!state.wildlife?.length)state.wildlife=settle()
  dirty=true
 }
 return {settle,move}
})()
