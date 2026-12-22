// Orthographic stage. The ground stays pixel-aligned with the tactical overlay.
// Blender's +Y points north. Each moving assembly shares a single indexed mesh.
const plateau=new Image()
plateau.src='plateau.webp'
let atelier=null
async function assemble(){
 const T=window.THREE
 if(!T)return
 const response=await fetch('kit.bin')
 if(!response.ok)return
 const bytes=await response.arrayBuffer(),view=new DataView(bytes)
 const size=view.getUint32(0,true)
 const [parts,models]=JSON.parse(new TextDecoder().decode(new Uint8Array(bytes,4,size)))
 const shapes=new Map()
 for(const [offset,n,count,material,rgb] of parts){
  const pos=4+size+offset
  shapes.set(offset,{vertices:new Float32Array(bytes.slice(pos,pos+12*n)),
   indices:new Uint16Array(bytes.slice(pos+12*n,pos+12*n+2*count)),material,rgb})
 }
 const renderer=new T.WebGLRenderer({alpha:true,antialias:true})
 const buffer=renderer.domElement,scene=new T.Scene(),camera=new T.OrthographicCamera(-320,320,220,-220,1,1000)
 camera.position.z=510
 let lost=false
 buffer.addEventListener('webglcontextlost',()=>lost=true)
 buffer.addEventListener('webglcontextrestored',()=>lost=false)
 const geometry={}
 for(const [name,group] of Object.entries(models)){
  const verts=[],colors=[],indices=[],finish=[]
  const v=new T.Vector3(),m=new T.Matrix4()
  for(const [id,...elements] of group){
   const {vertices,indices:faces,material,rgb}=shapes.get(id)
   const start=verts.length/3
   m.set(...elements)
   for(let i=0;i<vertices.length;i+=3){
    v.fromArray(vertices,i).applyMatrix4(m)
    verts.push(v.x,v.y,v.z)
    colors.push(...rgb)
    finish.push(material==='Verdigris'?1:material==='Furnace'||material==='Arc'?2:0)
   }
   for(const f of faces)indices.push(f+start)
  }
  const geo=geometry[name]=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
  geo.setAttribute('pigment',new T.Float32BufferAttribute(colors,3))
  geo.setAttribute('finish',new T.Float32BufferAttribute(finish,1))
  geo.setIndex(indices)
  geo.computeVertexNormals()
 }
 const materials=[0,1].map(side=>new T.ShaderMaterial({
  uniforms:{enamel:{value:new T.Color(side?0xff442a:0x00d6cf)},lift:{value:.62}},
  vertexShader:`
   attribute vec3 pigment;
   attribute float finish;
   uniform vec3 enamel;
   uniform float lift;
   varying vec3 n,base,local;
   void main(){
    n=normalMatrix*normal;
    local=position;
    base=finish>1.5?pigment*3.:finish>.5?enamel:pigment;
    vec4 p=modelViewMatrix*vec4(position,1.);
    p.y+=(p.z+510.)*lift;
    gl_Position=projectionMatrix*p;
   }`,
  fragmentShader:`
   varying vec3 n,base,local;
   void main(){
    vec3 N=normalize(n),L=normalize(vec3(-.6,.58,.72)),V=normalize(vec3(0.,-.58,1.));
    float speck=fract(sin(dot(floor(local*vec3(19.,59.,38.)),vec3(7.7,71.8,43.2)))*4134.);
    float edge=pow(1.-clamp(dot(N,V),0.,1.),3.);
    vec3 paint=base*(.94+.14*speck)+vec3(1.,.84,.56)*edge*(.1+.19*speck);
    vec3 lit=paint*(vec3(.39,.46,.56)+max(dot(N,L),0.)*vec3(1.11,1.,.85));
    lit+=vec3(.99,.88,.73)*pow(max(dot(N,normalize(L+V)),0.),23.)*.49;
    lit+=vec3(.14,.23,.27)*pow(max(dot(N,vec3(.91,.32,.24)),0.),6.);
    gl_FragColor=vec4(lit,1.);
    #include <colorspace_fragment>
   }`
 }))
 const pool=[]
 return function draw(s,ctx){
  if(lost||!budget.detail)return false
  if(buffer.width!==canvas.width||buffer.height!==canvas.height)renderer.setSize(canvas.width,canvas.height,false)
  const w=portrait?H:W,h=portrait?W:H
  camera.left=-w/2;camera.right=w/2;camera.top=h/2;camera.bottom=-h/2
  camera.updateProjectionMatrix()
  let used=0
  for(const mat of materials)mat.uniforms.lift.value=perspective?.83:.55
  for(const u of s.units){
   const {x,y,type,team,angle}=u
   const yaw=portrait?Math.PI/2:0
   function piece(name,k,a,z=0,kick=0){
    let mesh=pool[used]
    if(!mesh){mesh=new T.Mesh(geometry[name],materials[team]);scene.add(mesh);pool.push(mesh)}
    used++
    mesh.visible=true;mesh.geometry=geometry[name];mesh.material=materials[team]
    mesh.position.set((portrait?y-220:x-320)-kick*Math.cos(a+yaw),(portrait?x-320:220-y)-kick*Math.sin(a+yaw),z)
    mesh.scale.setScalar(k);mesh.rotation.z=a+yaw
   }
   const kick=Math.max(0,1-(stats[type].delay-u.cool)*5)*3
   if(type==='tank'){
    piece(type,5.4,-(u.hull??angle))
    piece('turret',5.4,-(u.aim??angle),0,kick)
   }else if(type==='air')piece(type,6.1,-angle,14+2*Math.sin(s.time*3+u.id))
   else{
    piece(type,type==='hq'?9:6.4,-.17-yaw)
    if(type==='gun')piece('gunner',5,-angle,11,kick)
   }
  }
  for(let i=used;i<pool.length;i++)pool[i].visible=false
  renderer.render(scene,camera)
  ctx.drawImage(buffer,0,0,w,h)
  return true
 }
}
assemble().then(draw=>atelier=draw).catch(e=>console.warn('Miniatures précalculées',e))
