const {sin,cos,PI,min,max,floor,round}=Math
const tau=2*PI
export const longitude=k=>k%96*PI/48,latitude=k=>((floor(k/96)+.5)/48-.5)*PI
const cell=(u,v)=>((round(u*96)%96+96)%96)+96*max(0,min(47,floor(v*48)))
function sample(h,u,v){
 const x=u*96,y=max(0,min(47,v*48-.5)),i=(floor(x)%96+96)%96,j=floor(y)*96
 const f=x-floor(x),b=y-floor(y),row=k=>h[k+i]*(1-f)+h[k+(i+1)%96]*f
 return row(j)*(1-b)+row(min(j+96,4512))*b
}
function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const vertexShader=`
 varying vec2 st;
 varying vec3 pos;
 varying vec3 norm;
 void main(){
  st=vec2(uv.x,1.-uv.y);
  pos=position;
  norm=normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const common=`
 varying vec2 st;
 varying vec3 pos;
 varying vec3 norm;
 uniform sampler2D noiseMap;
 uniform vec3 lightDir,eye;
 uniform float time,zoom;
 float noiseAt(vec2 p){return texture2D(noiseMap,p).r;}
 float cloud(vec2 p){
  p+=vec2(time*.0011,0.);
  p.y+=.014*sin(p.x*37.+p.y*27.);
  p*=.085;
  return noiseAt(p)*.50+noiseAt(2.*p)*.28+noiseAt(p*5.)*.15+noiseAt(p*15.)*.07;
 }
`
const ground=common+`
 uniform sampler2D climate;
 uniform float layer;
 void main(){
  vec3 radial=normalize(pos);
  vec2 p=st*vec2(2.,1.);
  float grain=noiseAt(p*58.);
  float detail=.48*noiseAt(p*3.)+.31*noiseAt(p*9.)+.21*grain-.5;
  vec3 map=texture2D(climate,st+vec2(.5/96.,0.)).rgb;
  float h=(map.r-.5)*3.+detail*.105;
  float temp=map.g*100.-50.-detail*13.;
  float wet=map.b+detail*.36;
  vec3 sand=vec3(.85,.72,.48);
  vec3 land=mix(vec3(.71,.55,.31),vec3(.48,.61,.27),smoothstep(.10,.39,wet));
  land=mix(land,vec3(.08,.32,.21),smoothstep(.37,.65,wet));
  land=mix(land,vec3(.43,.39,.33),smoothstep(.45,.8,h));
  land=mix(sand,land,smoothstep(.0,.055,h));
  land*=.82+.31*grain+detail*.46;
  vec3 sea=mix(vec3(.015,.095,.21),vec3(.025,.34,.52),smoothstep(-.85,-.10,h));
  sea=mix(sea,vec3(.19,.85,.82),smoothstep(-.16,.0,h));
  vec3 color=mix(sea,land,smoothstep(-.005,.005,h));
  color=mix(color,vec3(.89,.94,1.),1.-smoothstep(-11.,-5.,temp+step(h,0.)*9.));
  vec3 n=normalize(mix(radial,normalize(norm),smoothstep(.0,.18,h)*.82));
  float sun=dot(n,lightDir);
  float daylight=smoothstep(-.2,.26,dot(radial,lightDir));
  color*=.19+daylight*.32+max(0.,sun)*.73;
  if(h<0.)color+=vec3(.9,.89,.73)*pow(max(0.,dot(radial,normalize(lightDir+eye))),95.)*(.25+grain*.65);
  if(layer==1.)color=mix(vec3(.24,.65,.95),vec3(.97,.33,.13),smoothstep(-15.,34.,temp));
  if(layer==2.)color=mix(vec3(.84,.6,.28),vec3(.05,.35,.76),wet);
  if(layer==0.)color*=1.-.24*smoothstep(.54,.72,cloud(p+.007))*smoothstep(.0,.11,min(st.y,1.-st.y))/sqrt(zoom);
  float rim=pow(1.-clamp(dot(radial,eye),0.,1.),3.);
  gl_FragColor=vec4(color+vec3(.18,.48,.89)*rim*(daylight+.22),1.);
 }`
const vapour=common+`
 void main(){
  vec2 p=st*vec2(2.,1.);
  float density=0.;
  for(int i=0;i<4;i++){
   float d=cloud(p+vec2(.003,.002)*float(i));
   density+=(1.-density)*smoothstep(.55,.79,d)*.40;
  }
  float lit=smoothstep(-.23,.7,dot(normalize(pos),lightDir));
  gl_FragColor=vec4(mix(vec3(.14,.20,.33),vec3(1.),lit),density*.84*smoothstep(.0,.11,min(st.y,1.-st.y))/sqrt(zoom));
 }`

export function sphere(canvas,h,g,temp,seed){
 const T=window.THREE
 let small=innerWidth<720||navigator.hardwareConcurrency<=4
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!small})
 const gl=renderer.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info')
 const software=debug&&/swiftshader|llvmpipe/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL))
 small||=software
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,8)
 const vec=(a,b)=>new T.Vector3(sin(a)*cos(b),-sin(b),cos(a)*cos(b))
 const rng=random(seed),data=new Uint8Array(256*256*4)
 for(let i=0;i<data.length;i++)data[i]=rng()*256
 function texture(bytes,w,height){
  const t=new T.DataTexture(bytes,w,height)
  t.wrapS=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
  return t
 }
 const noise=texture(data,256,256),bytes=new Uint8Array(4608*4),climate=texture(bytes,96,48)
 noise.wrapT=T.RepeatWrapping;noise.generateMipmaps=true;noise.minFilter=T.LinearMipmapLinearFilter
 const sun=new T.DirectionalLight(0xffefd4,2.1)
 scene.add(sun,new T.AmbientLight(0xb9c9ee,1.05))
 const uniforms={noiseMap:{value:noise},climate:{value:climate},time:{value:0},zoom:{value:1},layer:{value:0},
  lightDir:{value:sun.position},eye:{value:new T.Vector3()}}
 function mesh(geometry,material){
  const m=new T.Mesh(geometry,material);scene.add(m);return m
 }
 const width=software?192:small?288:480
 const geo=new T.SphereGeometry(1,width,width/2,PI/2)
 const attr=geo.attributes.position,uv=geo.attributes.uv,v=new T.Vector3()
 function radius(u,y){
  const z=max(0,sample(h,u,y))
  return 1+.039*z*(.6+.4*z+.16*sin(tau*100*u)*sin(410*y))*min(1,y*32,(1-y)*32)
 }
 for(let i=0;i<attr.count;i++){
  v.fromBufferAttribute(attr,i)
  v.multiplyScalar(radius(uv.getX(i),1-uv.getY(i)))
  attr.setXYZ(i,v.x,v.y,v.z)
 }
 geo.computeVertexNormals()
 const globe=mesh(geo,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:ground}))
 const clouds=mesh(new T.SphereGeometry(1.055,96,64,PI/2),new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:vapour,transparent:true,depthWrite:false}))
 mesh(new T.SphereGeometry(1.085,96,64),new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,side:T.BackSide,
  fragmentShader:common+`void main(){
   float a=abs(dot(eye,normalize(pos)));
   gl_FragColor=vec4(.19,.53,1.,.52*pow(smoothstep(.0,.41,a),3.));
  }`}))
 const settlements=new T.Group()
 scene.add(settlements)
 function batch(shape,count,parent){
  const m=new T.InstancedMesh(shape,new T.MeshLambertMaterial(),count)
  m.count=0;m.frustumCulled=false;parent.add(m);return m
 }
 const trees=batch(new T.ConeGeometry(1,1,5),small?18000:42000,scene)
 const buildings=batch(new T.BoxGeometry(),5000,settlements)
 const plots=batch(new T.BoxGeometry(),1200,settlements)
 const roofs=batch(new T.ConeGeometry(.85,1,4,1,false,PI/4),5000,settlements)
 const obj=new T.Object3D(),up=new T.Vector3(0,1,0),color=new T.Color()
 function place(m,a,b,r,x,y,z,c){
  const n=vec(a,b)
  obj.position.copy(n).multiplyScalar(r)
  obj.quaternion.setFromUnitVectors(up,n)
  obj.scale.set(x,y,z);obj.updateMatrix()
  m.setColorAt(m.count,color.setHex(c));m.setMatrixAt(m.count++,obj.matrix)
 }
 for(let i=0;i<(small?41000:110000)&&trees.count<trees.instanceMatrix.count;i++){
  const u=rng(),y=.13+.74*rng(),k=cell(u,y),z=sample(h,u,y)
  if(z<.065||z>.59||temp(k)<-6||g.rain[k]<30)continue
  if(rng()>.22)continue
  for(let j=0;j<13&&trees.count<trees.instanceMatrix.count;j++){
   const x=u+(rng()-.5)*.003,b=y+(rng()-.5)*.006,size=.002+rng()*.004
   place(trees,x*tau,(b-.5)*PI,radius(x,b)+size*.21,size*.48,size*1.6,size*.48,[0x215d40,0x437535,0x194e3a,0x9d7829][floor(rng()*4)])
  }
 }
 const satellite=new T.Group()
 scene.add(satellite)
 function part(x,w,y,z,c){
  const m=new T.Mesh(new T.BoxGeometry(w,y,z),new T.MeshStandardMaterial({color:c,roughness:.5}))
  m.position.x=x;satellite.add(m)
 }
 part(0,.039,.026,.026,0xf1c475);part(0,.192,.005,.006,0xdbeeff)
 for(const dir of [-1,1])for(let i=0;i<4;i++)part(dir*(.035+i*.017),.016,.002,.036,0x4871ac)
 const picker=new T.Raycaster()
 function update(){
  for(let i=0;i<h.length;i++){
   bytes[4*i]=round((.5+h[i]/3)*255)
   bytes[4*i+1]=round(max(0,min(1,.5+temp(i)/100))*255)
   bytes[4*i+2]=round(g.rain[i]*2.55)
  }
  climate.needsUpdate=true
  buildings.count=roofs.count=plots.count=0
  for(const c of g.cities){
   const rand=random(c.k)
   if(!c.pop)continue
   const lon=longitude(c.k),lat=latitude(c.k)
   for(let i=0;i<8;i++){
    const a=lon+(i%4-1.5)*.009/cos(lat),b=lat+(i<4?-.018:.018)
    place(plots,a,b,radius(a/tau,b/PI+.5),.008,.0015,.008,
     c.water<25?0xac8450:[0xb6b55b,0x829740,0xe5bc67][(i+c.skill)%3])
   }
   for(let j=0;j<Math.ceil(c.pop*.44);j++){
    const angle=j*2.39996,dist=.0036*Math.sqrt(j)
    const a=lon+cos(angle)*dist/cos(lat),b=lat+sin(angle)*dist*.77
    const base=radius(a/tau,b/PI+.5),tower=j===0&&c.pop>=16
    const height=tower ? .015 : .003+.004*rand()
    place(buildings,a,b,base+height*.4,.0036,height+.001,.0035,tower?0xffdf8a:0xe9d8bd)
    place(roofs,a,b,base+height*.9+.001,.004,.003,.004,tower?0x58abdc:0xb44f2d)
   }
  }
  for(const m of [buildings,roofs,plots]){
   m.instanceMatrix.needsUpdate=true
   if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
 }
 let ratio=software ? .80 : small ? 1 : Math.min(devicePixelRatio,1.6)
 function draw(s){
  const {w,height,r,lon,lat,zoom,layer,time}=s
  if(canvas.width!==floor(w*ratio)||canvas.height!==floor(height*ratio))renderer.setSize(floor(w*ratio),floor(height*ratio),false)
  s.tilt=.68*max(0,min(1,(zoom-2)/8))
  s.shift=sin(s.tilt)*radius(lon/tau,lat/PI+.5)
  const eye=uniforms.eye.value.copy(vec(lon,lat+s.tilt))
  camera.position.copy(eye).multiplyScalar(3)
  camera.up.copy(vec(lon,lat+s.tilt-PI/2))
  camera.lookAt(0,0,0)
  camera.right=-(camera.left=-w/(2*r));camera.top=-(camera.bottom=-height/(2*r))
  camera.top+=s.shift;camera.bottom+=s.shift
  camera.updateProjectionMatrix()
  sun.position.copy(vec(s.sun,-.4))
  uniforms.time.value=time;uniforms.zoom.value=zoom;uniforms.layer.value=layer===3?0:layer
  clouds.visible=zoom<7&&(layer===0||layer===3)
  trees.visible=zoom>1.45&&uniforms.layer.value===0
  settlements.visible=zoom>1.5&&uniforms.layer.value===0
  const a=g.orbit.phase*PI/48
  satellite.position.copy(vec(a,-.42*sin(a))).multiplyScalar(1.155)
  satellite.lookAt(0,0,0);satellite.rotateX(.76)
  renderer.render(scene,camera)
 }
 return {software,draw,update,lower(){ratio=max(.66,ratio*.8)},radius,pick(x,y){
  picker.setFromCamera({x,y},camera)
  const hit=picker.intersectObject(globe)[0]
  return hit?cell(hit.uv.x,1-hit.uv.y):-1
 },dispose(){
  scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();if(m.isInstancedMesh)m.dispose()})
  noise.dispose();climate.dispose();renderer.dispose()
  if(!gl.isContextLost())renderer.forceContextLoss()
 }}
}
