// Quarter-by-quarter drift in the local cross-current. The renderer and
// the swept impact calculation share the same offset in pontoon units.
export function floe(g,w,miles=g.miles){
 return w.ice>.24||g.sea.id%6===3 ? 1.72*Math.sin(g.sea.id*2.7+miles*.41):0
}
export function breakLine(g,p,w,speed){
 if(p.reinforced||p.type==='breakwater'||speed<2)return false
 const edge=g.links.filter(e=>!e.broken&&!e.welded&&(e.a===p.id||e.b===p.id))
  .sort((a,b)=>b.stress-a.stress)[0]
 if(!edge||speed*2+w.ice*5+p.damage<10)return false
 edge.broken=true
 return true
}
export function dispatchDiver(g){
 if(g.end||g.recon||g.ruinsAt===g.sea.id||g.sea.fuel<2)return false
 g.sea.fuel-=2
 g.recon={left:3,site:g.sea.id}
 g.ruinsAt=g.sea.id
 return true
}
export function returnDiver(g,w,notes,deliver){
 const f=g.recon
 if(!f)return
 if(w.hurricane){notes.push('Expédition abritée sous les ponts');return}
 if(--f.left>0)return
 const n=deliver(g,1,3+f.site%4+(f.steel||0))
 g.knowledge+=2+(f.archives||0)
 notes.unshift('Archives de la cité '+(f.site+1)+' · +'+(2+(f.archives||0))+' savoir · +'+n+' métal')
 delete g.recon
}
export function shafts(T,scene){
 const group=new T.Group()
 const geometry=new T.CylinderGeometry(.31,3.8,25,16,1,true)
 const material=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{power:{value:0}},vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float power;void main(){
   float a=sin(3.14159*v.y)*pow(abs(cos(v.x*6.283)),2.);
   gl_FragColor=vec4(.71,.85,1.,power*a);
  }`})
 for(let i=0;i<5;i++){
  const mesh=new T.Mesh(geometry,material)
  mesh.rotation.z=.51;mesh.position.set(i*4-7,10,(i%3)*4-4);group.add(mesh)
 }
 scene.add(group)
 return (t,w,flash)=>{
  group.visible=w.fog||w.hurricane||w.swell>=4||flash>.05
  if(!group.visible)return
  material.uniforms.power.value=.034+.11*flash
  group.position.x=Math.sin(t*.12)*3
 }
}

// Instanced pontoon fragments keep the ruin to one draw call.
export function wreck(T,scene){
 const hull=new T.BoxGeometry(),iron=new T.MeshStandardMaterial({roughness:.87})
 const ruin=new T.InstancedMesh(hull,iron,120),m=new T.Object3D()
 let n=0
 function panel(x,y,z,w,h,d,c,tilt=0){
  m.position.set(x,y,z);m.scale.set(w,h,d);m.rotation.z=tilt;m.updateMatrix()
  ruin.setMatrixAt(n,m.matrix);ruin.setColorAt(n++,new T.Color(c))
 }
 for(let i=0;i<3;i++){
  const x=i*2.7-2.7,z=i%2*.85
  panel(x,0,z,2.52,.68,3.8,0x443636)
  for(const s of [-1,1]){
   panel(x+s*1.1,.23,z,.22,.38,3.6,0xb8613c)
   panel(x+s*.87,1.36,z,.14,2.32,.16,0x663929,s*.072)
  }
  for(let k=0;k<8-i;k++)panel(x+k*.23-.85,2.52-i*.29-k*.06,z,.21,.16,1.76,0x798986)
  panel(x,.58,z-1.11,2,.51,.7,0x99512c)
  for(let j=0;j<4;j++)panel(x-.9+j*.54,.47,z+1,.49,.17,1.5,0xa37e56)
 }
 panel(-1.6,2.61,-.95,.16,5.6,.15,0x9c5e40,.21)
 panel(-2.2,5.21,-.95,1.36,.1,.1,0x82412e,.21)
 ruin.count=n;scene.add(ruin)
 const boat=new T.Mesh(hull,new T.MeshStandardMaterial({color:0xe9aa36}))
 boat.scale.set(.86,.43,1.8);scene.add(boat)
 return (g,r,t)=>{
  boat.visible=ruin.visible=!!g.recon
  if(!ruin.visible)return
  const side=g.recon.site%2?1:-1
  ruin.position.set(side*(r+3),.15+.22*Math.sin(t*.9),-3)
  ruin.rotation.set(.05*Math.cos(t),-.26,.14)
  const k=[0,.44,.92,.6][g.recon.left]
  boat.position.set(side*(r-1+2*k),.32+.25*Math.sin(t*1.7),2-3.5*k)
  boat.rotation.set(.11*Math.sin(1.7*t),-side*.45,.09*Math.cos(t))
 }
}
