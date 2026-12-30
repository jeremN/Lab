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
  canvas.style.filter=v?'saturate(1.13) contrast(1.04) sepia(.045)':''
 }
 $('#wash').onchange=e=>{wash(e.target.checked);try{localStorage.setItem('clairiere.wash',String(e.target.checked))}catch{}}
 try{$('#wash').checked=localStorage.getItem('clairiere.wash')!=='false'}catch{}
 wash($('#wash').checked)
 return {index,crossing}
})()

// An editable round garden. Only the base and waterfall are display geometry.
{
 const radius=7.6,plinth=new T.Group()
 scene.add(plinth)
 for(const [top,bottom,h,y,tone] of [[7.93,8,.28,-.85,0x773f32],[8,7.86,.12,-1.05,0xe3aa58],[7.86,8.08,.41,-1.31,0x522f2a],[8.08,7.98,.14,-1.57,0xb46a3b],[7.65,7.88,.5,-.51,0x855234]]){
  const ring=new T.Mesh(new T.CylinderGeometry(top,bottom,h,96),new T.MeshStandardMaterial({color:tone,roughness:.7}))
  ring.position.y=y;ring.receiveShadow=true;plinth.add(ring)
 }
 const curtain=new T.PlaneGeometry(1.42,1,16,24),pos=curtain.attributes.position
 for(let i=0;i<pos.count;i++){
  const t=.5-pos.getY(i),x=pos.getX(i)
  pos.setXYZ(i,x*(1-.15*t),.025-2.45*t*t,7.25+1.23*t+.065*sin(17*x)*t)
 }
 const fall=new T.Mesh(curtain,new T.ShaderMaterial({
  uniforms:{clock:breeze},side:T.DoubleSide,transparent:true,depthWrite:false,
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 v;uniform float clock;
  void main(){
   float k=v.y*19.+clock*4.;
   float stream=sin(v.x*110.+sin(k)*.4)+.6*sin(v.x*41.+k*.38);
   float rim=smoothstep(.35,.5,abs(v.x-.5));
   float foam=smoothstep(.65,1.5,stream+.4*sin(k+v.x*30.)+rim);
   gl_FragColor=vec4(mix(vec3(.23,.71,.72),vec3(.98,1.,.91),foam),smoothstep(.0,.28,v.y+.07*stream)*.89);
  }`
 }))
 plinth.add(fall)
 const cut=cutLand
 cutLand=function(){
  cut();plinth.visible=!!(state.outline&&state.cascade)
  fall.visible=plinth.visible&&height(0,7.45)<0
 }
 plinth.visible=!!state?.cascade
 $('#jewel').onclick=()=>{
  const before=copy()
  fresh(false)
  Object.assign(state,{format:1,cascade:true,cliff:1,season:0,time:16.1,
   outline:Array.from({length:96},(_,i)=>[radius*cos(i*tau/96),radius*sin(i*tau/96)])})
  const river=z=>1.35*sin(.54*(z-7.5))*(1-.1*z)
  for(let i=0;i<N*N;i++){
   const x=i%N/4-half,z=Math.floor(i/N)/4-half
   state.h[i]=min(.46+.12*cos(x*1.1)+.09*sin(z)+.42*Math.exp(-((x+4)**2+(z+2)**2)/7),.9*(abs(x-river(z))-.75))
  }
  const add=(kind,x,z,w,props={})=>state.items.push({kind,x,z,w,a:0,...props})
  for(const [i,[x,z,a]] of [[-3.85,-2,.67],[3,-3,-.48],[3.96,1.12,-1.05],[-3.8,2.4,.51]].entries()){
   add('Maison',x,z,2.55,{d:2.1,h:i===1?3.37:2.16,roof:i%2,a,frame:true,age:.31,balcony:true})
   add('Lanterne',x+sin(a)*1.58,z+cos(a)*1.58,.65)
  }
  add('Tour',-1.42,-4.8,1.8,{h:3.74,roof:1})
  for(const z of [-.25,4.35])state.items.push({kind:'Chemin',points:[[river(z)-2.15,z],[river(z)+2.15,z]],w:1.04})
  for(let i=0;i<44;i++){
   const a=i*2.4,r=5.8+.95*abs(sin(i*12)),x=cos(a)*r,z=sin(a)*r
   if(height(x,z)<.18)continue
   add(z>3.1?'Fleurs':i%4===0?'Sapin':'Arbre',x,z,z>3.1?.77:.52+.31*abs(sin(i*37)))
  }
  for(const side of [-1,1])for(let i=0;i<30;i++){
   const z=-6+i*.44,x=river(z)+side*(1.02+.18*sin(i))
   if(abs(z+.25)<.62||abs(z-4.35)<.64||hypot(x,z)>7.19)continue
   add(i%4?'Fleurs':'Roseaux',x,z,.56,{petal:['Lavande','Coquelicots','Marguerites'][i%3]})
  }
  add('Arbre',2.52,4.97,.94);add('Mouton',-2.75,4.96,.79)
  $('#book').close();load();center();yaw=.13;pitch=.66;zoom=innerWidth<620?22.2:19.8;view()
  record(before);save()
 }
}
