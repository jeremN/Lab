'use strict'
// Index only the cells touched by a stream. Recompute after each edit,
// including undo, so removing the water also removes the crossing.
window.islets=(()=>{
 const cells=new Map(),key=(x,z)=>Math.floor(x)*64+Math.floor(z)
 function index(){
  cells.clear()
  for(const item of state.items)if(item.kind==='Ruisseau'){
   eachEdge(item,(x,z,c,s,l)=>{
    const w=item.w/2+.24
    for(let i=Math.floor(min(x,x+c*l)-w);i<=max(x,x+c*l)+w;i++)
    for(let j=Math.floor(min(z,z+s*l)-w);j<=max(z,z+s*l)+w;j++){
     const k=key(i,j)
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push({x,z,c,s,l,w})
    }
   })
  }
 }
 function crossing(x,z){
  return cells.get(key(x,z))?.some(e=>{
   const dx=x-e.x,dz=z-e.z,t=clamp(dx*e.c+dz*e.s,0,e.l)
   return hypot(dx-t*e.c,dz-t*e.s)<e.w
  })
 }
 function create(empty){
  const before=copy(),phase=Number($('#seedNext').value||0)*.13
  fresh(false)
  const channel=z=>1.15*sin(z*.42+phase)
  for(let i=0;i<N*N;i++){
   const x=i%N/4-half,z=Math.floor(i/N)/4-half,a=Math.atan2(z,x)
   const edge=12.8+1.25*sin(3*a+phase)+.85*cos(5*a-phase)+.42*sin(x+z*.8)
   const shore=clamp((edge-hypot(x,z))*.62,-1.7,1.3)
   const hill=.58+.08*cos(x*.62)+.09*sin(z*.83)+1.2*Math.exp(-((x-5)**2+(z+8)**2)/14)
   state.h[i]=min(shore,hill,empty?2:(abs(x-channel(z))-.81)*.92)
  }
  const add=(kind,x,z,w,props={})=>state.items.push({kind,x,z,w,a:0,...props})
  const line=(kind,w,points)=>state.items.push({kind,w,points})
  if(!empty){
   for(const side of [-1,1]){
    const lane=[]
    for(let j=0;j<=32;j++){
     const z=-8+j*.5
     lane.push([channel(z)+side*2.2,z])
     if(j%4===0){
      add('Roseaux',channel(z)+side*.84,z,.67)
      add('Fleurs',channel(z)+side*2.92,z,.78)
     }
    }
    line('Chemin',.85,lane)
    for(let i=0;i<3;i++){
     const z=(i-1)*4.65+.55*side,x=channel(z)+side*5.25
     add('Maison',x,z,2.85+i*.25,{d:2.55,h:2.15+.62*i,roof:i%2,a:-side*1.57,frame:true,age:.31,balcony:i!==1,extra:i===1&&side===1?'Tour intégrée':undefined})
     line('Pavés',.83,[[x,z],[channel(z)+side*2.2,z]])
     add('Lanterne',channel(z)+side*2.62,z+.68,.72)
    }
   }
   for(const z of [-3,3])line('Chemin',1.17,[[channel(z)-2.4,z],[channel(z)+2.4,z]])
   for(let i=0;i<76;i++){
    const a=phase+i*2.4,r=8.65+3.3*(.5+.5*cos(i*7)),x=r*cos(a),z=r*sin(a)
    if(height(x,z)>.31&&abs(x)>3)add(i%5?'Arbre':'Rocher',x,z,.88+.39*cos(i))
   }
   add('Mouton',-4,7,1)
  }
  state.time=16.5
  $('#book').close();load();center();yaw=.38;pitch=.73;zoom=innerWidth<620?26:23;view()
  record(before);save()
 }
 $('#island').onclick=()=>create(false)
 $('#sandbank').onclick=()=>create(true)
 // Reuse the paper grain on a transparent wash over the scene only.
 const sheet=document.createElement('div')
 sheet.style.cssText='position:fixed;inset:0;pointer-events:none;mix-blend-mode:soft-light;opacity:.27;background-image:url('+grain.toDataURL()+')'
 canvas.after(sheet)
 function wash(v){
  sheet.hidden=!v
  canvas.style.filter=v?'saturate(.88) contrast(.92) sepia(.09)':''
 }
 $('#wash').onchange=e=>{wash(e.target.checked);try{localStorage.setItem('clairiere.wash',String(e.target.checked))}catch{}}
 try{$('#wash').checked=localStorage.getItem('clairiere.wash')!=='false'}catch{}
 wash($('#wash').checked)
 return {index,crossing}
})()
