'use strict'
// Reuse one leafy crown and one tuft across the meadow. The leaf normals
// follow the whole bough so that light reads as a mass through the canopy.
function sprig(crown,lightweight){
 const vertices=[],normals=[],tints=[],uv=[]
 function vertex(p,n,k,x=0,y=0){
  vertices.push(...p);normals.push(...n);tints.push(k,k,.92*k);uv.push(x,y)
 }
 const count=crown?(lightweight?72:164):7
 for(let i=0;i<count;i++){
  const a=i*2.39996+.12*sin(17*i),y=crown?1-2*(i+.5)/count:0,r=Math.sqrt(1-y*y)
  const n=[cos(a)*r,y,sin(a)*r],span=crown?.286+.065*sin(i*31):.16
  const p=n.map(v=>v*(crown?.88+.12*cos(i*24):.48))
  const u=[-sin(a)*span,0,cos(a)*span]
  const v=crown?[-y*cos(a)*span,r*span,-y*sin(a)*span]:[n[0]*.37,.78+.3*sin(i*7),n[2]*.37]
  const point=(s,t,b)=>p.map((x,j)=>x+u[j]*s+v[j]*t+n[j]*b)
  const normal=crown?[n[0],y+.5,n[2]]:[n[0]*.25,1,n[2]*.25]
  const k=1.04+.25*sin(i*2.1)+y*.29
  if(!crown){
   vertex(point(-1,0,0),normal,k*.76);vertex(point(1,0,0),normal,k)
   vertex(point(.4,1.3,.16),normal,k*1.35)
   continue
  }
  const theta=i*17.24
  for(const [x,y] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
   const f=x*2-1,g=y*2-1
   vertex(point(f*cos(theta)-g*sin(theta),f*sin(theta)+g*cos(theta),g*.055),normal,k*(.94+.16*y),x,y)
  }
 }
 const geo=new T.BufferGeometry()
 for(const [name,data] of Object.entries({position:vertices,normal:normals,color:tints}))geo.setAttribute(name,new T.Float32BufferAttribute(data,3))
 geo.setAttribute("uv",new T.Float32BufferAttribute(uv,2))
 return geo
}
shapes.crown=sprig(true,false);shapes.leaves=sprig(true,true);shapes.tuft=sprig(false)
const foliage=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
// Rounded leaf silhouettes in a single alpha-tested card.
const twig=document.createElement('canvas')
twig.width=twig.height=128
const pen=twig.getContext('2d')
pen.fillStyle='white'
for(let i=0;i<24;i++){
 const a=i*2.39996,r=49*Math.sqrt(i/24)
 pen.beginPath()
 pen.ellipse(64+r*cos(a),64+r*sin(a),13,7,a+.7*sin(i*6),0,tau)
 pen.fill()
}
const bough=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map:new T.CanvasTexture(twig),alphaTest:.32})
const breeze={value:0}
bough.onBeforeCompile=foliage.onBeforeCompile=shader=>{
 shader.uniforms.windTime=breeze
 shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
 #include <map_fragment>
 #ifdef USE_MAP
 diffuseColor.rgb/=max(.34,diffuseColor.a);
 diffuseColor.rgb*=mix(vec3(.64,.89,1.08),vec3(1.16,1.06,.96),smoothstep(.0,.97,vMapUv.y));
 #endif
 `)
 shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
 if(!gl_FrontFacing)normal=-normal;`)
 shader.vertexShader='uniform float windTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float gust=windTime+instanceMatrix[3].x*.91+instanceMatrix[3].z*.56;
 transformed.x+=(.055+.042*sin(gust*.49))*sin(gust+position.y)*(.5+position.y);
 `)
}
// Rounded arrises catch fine strips of sunlight on blocks, trim and tiles.
function bevel(){
 const g=new T.BoxGeometry(1,1,1,3,3,3),pos=g.attributes.position
 const radius=.072
 for(let i=0;i<pos.count;i++){
  const p=new T.Vector3().fromBufferAttribute(pos,i)
  const inner=p.clone()
  for(const axis of ['x','y','z'])inner[axis]=Math.sign(p[axis])*(.5-radius-(abs(p[axis])<.3?.002:0))
  const n=p.clone()
  for(const axis of ['x','y','z'])n[axis]=abs(n[axis])>.49?Math.sign(n[axis]):0
  n.normalize()
  const q=inner.addScaledVector(n,radius)
  pos.setXYZ(i,q.x,q.y,q.z);g.attributes.normal.setXYZ(i,n.x,n.y,n.z)
 }
 return g
}
shapes.block=bevel()
const grain=document.createElement('canvas')
grain.width=grain.height=512
const brushwork=grain.getContext('2d')
brushwork.fillStyle='#efece7';brushwork.fillRect(0,0,512,512)
for(let i=0;i<34000;i++){
 brushwork.fillStyle=i%2?'#ffffff66':'#80593227'
 brushwork.fillRect(rand()*512,rand()*512,rand()*4+1,rand()*2+1)
}
const paper=new T.CanvasTexture(grain)
paper.wrapS=paper.wrapT=T.RepeatWrapping
paper.repeat.set(6,6)
ground.material.map=paper
// Sample the same height grid as the terrain, including custom shorelines.
const bedDepth=new T.DataTexture(new Uint8Array(N*N),N,N,T.RedFormat)
bedDepth.minFilter=bedDepth.magFilter=T.LinearFilter
const rippleTime={value:0}
lake.material.onBeforeCompile=shader=>{
 shader.uniforms.rippleTime=rippleTime
 shader.uniforms.disturbance={value:disturbances}
 shader.uniforms.bedDepth={value:bedDepth}
 shader.vertexShader='varying vec2 shore;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nshore=position.xz;')
 shader.fragmentShader='varying vec2 shore; uniform float rippleTime; uniform sampler2D disturbance,bedDepth;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 float x=shore.x,z=shore.y,t=rippleTime;
 vec3 flow=texture2D(disturbance,shore/36.+.5).rgb;
 float level=texture2D(bedDepth,(shore*${N-1}./36.+${N/2})/${N}.).r;
 float wave=sin(x*2.7+z*4.8-t*1.6+sin(z*2.3+t*.53));
 float crossRip=cos(z*2.9-x*3.1+t*1.15);
 float pulse=sin(36.*flow.b-t*(3.7+flow.g*4.)+.64*wave);
 float wake=flow.r+flow.g;
 float w=.54*wave+.33*crossRip+.19*sin(z*31.+t*2.+wave)+wake*pulse*.92;
 float deep=smoothstep(.04,.77,level+.015*w);
 diffuseColor.rgb=mix(vec3(.32,.61,.49),vec3(.024,.185,.217),deep);
 diffuseColor.rgb*=.91+.085*sin(x+z+sin(x*2.))+.065*w;
 float lace=.5+.5*sin(x*23.+wave+t)*cos(z*27.-crossRip);
 float ring=abs(level-.091-.012*wave-.008*crossRip);
 float foam=(1.-smoothstep(.002,.021,ring))*(.19+.45*lace);
 foam+=wake*(.17+.84*smoothstep(.35,.99,pulse))*(.36+.64*lace);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.85,.96,.89),clamp(foam,0.,.86));
 diffuseColor.rgb+=vec3(.33,.41,.42)*smoothstep(.84,1.14,w);
 diffuseColor.a=clamp(.24+.73*(1.-exp(-3.6*level))+foam,.27,.99);
 `)
}
// Orthographic depth is linear. Opposite samples cancel the slope of a flat
// hillside, leaving soft contact shadows around objects and in crevices.
const painter=(()=>{
 const supported=renderer.capabilities.isWebGL2
 const pass=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,2)
 let target
 const u={island:{value:0},picture:{value:null},depthMap:{value:null},px:{value:new T.Vector2()},scale:{value:1},focus:{value:46},mist:{value:0},dof:{value:1},gold:{value:0},shift:{value:0}}
 const ink=new T.ShaderMaterial({
  uniforms:u,depthWrite:false,depthTest:false,
  vertexShader:'varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`
  varying vec2 st;
  uniform sampler2D picture,depthMap;
  uniform vec2 px;
  uniform float island,scale,focus,gold,shift,dof,mist;
  float depth(vec2 p){return texture2D(depthMap,p).x*179.9+.1;}
  float mask(float d,float r){
   return clamp(d/(r+.01),-1.,1.)*(1.-smoothstep(.35,1.6,abs(d)));
  }
  void main(){
   float z=depth(st);
   float defocus=abs(z-focus)*clamp(scale/50.,.85,1.65);
   float fuzz=clamp(smoothstep(3.6,12.,defocus)*dof,0.,1.);
   float ao=0.;
   vec3 col=texture2D(picture,st).rgb;
   vec3 blur=vec3(0.);
   float noise=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
   vec2 axis=vec2(cos(noise*.46),sin(noise*.46));
   for(int i=0;i<8;i++){
    float r=.048+.032*float(i);
    vec2 delta=axis*px*max(1.35,r*scale);
    float a=z-depth(st+delta),b=z-depth(st-delta);
    ao+=max(0.,mask(a,r)+mask(b,r)-.09);
    blur+=texture2D(picture,st+axis*px*(.85+fuzz*4.6)*(.45+.12*float(i))).rgb;
    axis=mat2(-.737,.675,-.675,-.737)*axis;
   }
   blur*=.125;
   col=mix(col,blur,.12+.84*fuzz);
   col*=1.-min(.55,ao*.10)*vec3(1.,.91,.73);
   float luma=dot(col,vec3(.2126,.7152,.0722));
   float shade=1.-smoothstep(.025,.35,luma);
   col*=mix(vec3(1.035,1.,.98),vec3(.82,.92,1.19),shade);
   col+=max(blur-.5,vec3(0.))*.24;
   col=pow(max(col,vec3(0.)),vec3(.997,.99,1.01));
   col+=vec3(.005,.009,.018)*(1.-col);
   col*=1.04-.28*dot(st-.5,st-.5);
   float ray=st.x+st.y*.46+shift;
   float shaft=pow(.5+.5*sin(ray*23.+sin(ray*39.)),5.)+.25*pow(.5+.5*sin(ray*84.),4.);
   // Integrate drifting haze along the visible portion of each ray.
   float veil=0.,shaftLight=0.;
   for(int i=0;i<5;i++){
    float f=(float(i)+noise)*.2;
    vec2 p=st*6.+vec2(.31,-.42)*f*max(z-31.,0.);
    float occ=texture2D(depthMap,st+vec2(-.046,.10)*f).r;
    shaftLight+=.2*smoothstep(-.012,.025,occ-texture2D(depthMap,st).r);
    veil+=.2*smoothstep(.15,.95,.6+.24*sin(p.x+shift*53.)+.23*cos(p.y+p.x*.7));
   }
   veil*=smoothstep(32.,53.,z);
   col+=vec3(1.,.78,.49)*(gold+.69*mist)*(.46*shaft+.73*shaftLight)*(.38+st.y)*(.06+.16*veil);
   col=mix(col,vec3(.98,.85,.77),mist*veil*(.25+.29*(1.-st.y)));
   col=mix(col,vec3(.98,.84,.71),mist*smoothstep(42.,54.,z)*.27);
   if(island>.5&&z>170.){
    vec3 sky=mix(vec3(1.,.84,.69),vec3(.39,.73,.81),smoothstep(.05,1.,st.y));
    float lightness=clamp(texture2D(picture,st).r,0.,1.);
    col=mix(vec3(.021,.036,.088),sky,lightness);
    col+=.044*lightness*shaft*gold;
   }
   gl_FragColor=vec4(col,1.);
   #include <colorspace_fragment>
   gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(1.,.852,.60),.054*pow(st.y,3.)*col.r);
   gl_FragColor.rgb+=(noise-.5)*.011;
  }`
 })
 if(typeof nextLab!=='undefined'){
  ink.uniforms.cinema={value:0}
  ink.fragmentShader='uniform float cinema;\n'+ink.fragmentShader
   .replace('blur*=.125;',`
    blur*=.125;
    if(cinema>.5){
     vec3 ring=vec3(0.);
     float sum=0.;
     for(int i=0;i<12;i++){
      float r=(5.+float(i)*.53)*fuzz;
      vec2 uv=st+px*r*axis;
      vec3 sampleColor=texture2D(picture,uv).rgb;
      float weight=(1.+dot(sampleColor,sampleColor))*(.2+.8*smoothstep(-1.,.2,depth(uv)-z));
      ring+=weight*sampleColor;sum+=weight;
      axis=mat2(-.737,.675,-.675,-.737)*axis;
     }
     blur=mix(blur,ring/max(.01,sum),.6*fuzz);
    }`)
   .replace('veil*=smoothstep',`
    if(cinema>.5){
     float lightPath=0.;
     for(int j=0;j<9;j++){
      float d=(float(j)+noise)/9.;
      float nearby=depth(st+d*vec2(-.112,.21));
      lightPath+=exp(-d*1.6)*smoothstep(-.4,.6,nearby-z+1.6*d);
     }
     col+=vec3(1.,.77,.41)*lightPath*.022*(gold+.6*mist)*(.37+shaft);
    }
    veil*=smoothstep`)
 }
 if(typeof nextLab!=='undefined'){
  u.worldRay={value:new T.Matrix4()}
  ink.fragmentShader='uniform mat4 worldRay;\n'+ink.fragmentShader.replace('veil*=smoothstep(32.,53.,z);',`
   if(mist>.02){
    vec3 surface=(worldRay*vec4(st*2.-1.,(z-.1)/89.95-1.,1.)).xyz;
    vec3 along=normalize(worldRay[2].xyz);
    float haze=0.;
    for(int k=0;k<8;k++){
     vec3 q=surface-along*(float(k)+noise)*.66;
     float layer=1.38+.48*sin(q.x*.74+shift*31.)+.32*sin(q.z*1.03-q.x*.41);
     haze+=.125*(1.-smoothstep(.0,2.1,q.y-layer));
    }
    veil=mix(veil,haze,.72);
    col=mix(col,vec3(.92,.9,.82),mist*haze*.38);
   }
   veil*=smoothstep(32.,53.,z);`)
 }
 pass.add(new T.Mesh(new T.PlaneGeometry(2,2),ink))
 return function draw(){
  if(walking&&window.hearth?.current)return window.hearth.current.draw()
  horizon.visible=walking
  reflectedScene()
  if(walking){
   scene.fog.near=state.weather===1?2:9;scene.fog.far=state.weather===1?24:42
   horizon.position.copy(visitor.position)
   horizon.material.uniforms.noon.value=clamp(sin((state.time-6)*PI/12)*2+.22,0,1)
   horizon.material.uniforms.cloudy.value=state.weather===0?0:1
   renderer.render(scene,visitor);return
  }
  if(!supported||low&&!window.cameraNext?.exporting){
   if(target){target.dispose();target=null}
   renderer.render(scene,camera);return
  }
  const w=canvas.width,h=canvas.height
  if(!target||target.width!==w||target.height!==h){
   target?.dispose()
   target=new T.WebGLRenderTarget(w,h,{depthTexture:new T.DepthTexture(w,h),samples:w*h>6000000?0:2})
   u.picture.value=target.texture;u.depthMap.value=target.depthTexture
   u.px.value.set(1/w,1/h)
  }
  u.island.value=state.outline?1:0
  u.scale.value=h/(camera.top*2)
  if(u.cinema)u.cinema.value=ultra?1:0
  u.focus.value=46+Number($("#focus").value)
  u.dof.value=Number($('#blur').value)
  if(window.cameraNext?.exporting){u.focus.value=46+cameraNext.focus;u.dof.value=cameraNext.blur}
  if(u.worldRay)u.worldRay.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  u.gold.value=state.weather===0?max(0,1-abs(abs(state.time-12)-4)/2.5):0
  u.shift.value=skyTime.value*.002
  u.mist.value=state.weather===1?.4:max(0,1-abs(state.time-6.45)/1.6)
  renderer.setRenderTarget(target);renderer.render(scene,camera)
  renderer.setRenderTarget(null);renderer.render(pass,eye)
 }
})()

// A small top-down map keeps paths clear and grounds the scenery, even
// on devices without a depth pass. The canvas is reused for the path mask.
const footprint=document.createElement('canvas')
footprint.width=footprint.height=512
const ink=footprint.getContext('2d',{willReadFrequently:true})
const shadeCanvas=footprint.cloneNode()
const shadeMap=new T.CanvasTexture(shadeCanvas)
shadeMap.generateMipmaps=false;shadeMap.minFilter=T.LinearFilter
ground.material.onBeforeCompile=shader=>{
 shader.uniforms.contactMap={value:shadeMap}
 shader.uniforms.lamplight=glowMaterial.uniforms.strength
 shader.vertexShader='varying vec2 lawn;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlawn=position.xz/36.+.5;')
 shader.fragmentShader='uniform sampler2D contactMap; uniform float lamplight; varying vec2 lawn;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 meadow=lawn*36.;
 float blades=sin(5.*meadow.x+sin(7.*meadow.y))*cos(4.*meadow.y+meadow.x);
 diffuseColor.rgb*=1.+blades*.074;
 vec3 lightMapSample=texture2D(contactMap,vec2(lawn.x,1.-lawn.y)).rgb;
 float speck=fract(dot(floor(meadow*23.),vec2(.754877,.569841)));
 float trail=smoothstep(.12,.77,lightMapSample.b+.23*blades+.18*(speck-.5));
 vec3 dust=vec3(.69,.46,.255)*(.89+.16*speck+.1*blades);
 diffuseColor.rgb=mix(diffuseColor.rgb,dust,trail*.94);
 diffuseColor.rgb*=mix(vec3(.22,.32,.41),vec3(1.),lightMapSample.r);
 totalEmissiveRadiance+=vec3(.62,.27,.078)*lamplight*lightMapSample.g;
 `)
}
let pathStamp,tuftStamp
function contacts(){
 const unit=512/36
 ink.setTransform(unit,0,0,unit,256,256);ink.clearRect(-18,-18,36,36)
 // R stores contact shadows, G evening light, B the footpath coverage.
 ink.fillStyle='#ff0000';ink.fillRect(-18,-18,36,36)
 function shade(x,z,w,d,a=0){
  ink.save();ink.translate(x,z);ink.rotate(-a);ink.scale(w,d)
  const gradient=ink.createRadialGradient(0,0,.22,0,0,1)
  gradient.addColorStop(0,'#000000ce');gradient.addColorStop(.55,'#00000069');gradient.addColorStop(1,'#00000000')
  ink.fillStyle=gradient;ink.fillRect(-1,-1,2,2);ink.restore()
 }
 for(const o of state.items){
  if(o.points){
   if(o.kind!=='Mur')continue
   ink.beginPath()
   for(const [x,z] of o.points)ink.lineTo(x,z)
   ink.lineWidth=.71;ink.strokeStyle='#00000039';ink.stroke()
  }else if(o.kind==='Maison')shade(o.x,o.z,o.w*.9+.5,o.d*.9+.5,o.a)
  else if(o.kind==='Moulin à eau'&&!millWall(o)){
   const a=o.a||0
   shade(o.x+o.w*(.46*cos(a)-2.14*sin(a)),o.z-o.w*(.46*sin(a)+2.14*cos(a)),3.6*o.w,2.4*o.w,a)
  }
  else if(o.kind==='Tour')shade(o.x,o.z,o.w,o.w)
  else if(['Arbre','Sapin'].includes(o.kind))shade(o.x,o.z,o.w*2,o.w*1.72)
  else shade(o.x,o.z,o.w*1.2,o.w*.9)
 }
 ink.save()
 ink.globalCompositeOperation='lighter'
 ink.lineCap='round';ink.lineJoin='round'
 for(const o of roadsNow)if(o.kind==='Chemin'){
  ink.beginPath()
  for(const [x,z] of o.points)ink.lineTo(x,z)
  for(const [size,alpha] of [[1.32,.19],[1.08,.29],[.84,.5]]){
   ink.lineWidth=o.w*size;ink.strokeStyle='rgba(0,0,255,'+alpha+')';ink.stroke()
  }
 }
 for(const o of state.items){
  if(o.kind!=='Lanterne'&&(o.kind!=='Maison'||o.closed||o.lift||o.onTop))continue
  const house=o.kind==='Maison',d=house?o.d/2+.24:0
  const x=o.x+sin(o.a)*d,z=o.z+cos(o.a)*d,r=house?1.35:2.1
  const spot=ink.createRadialGradient(x,z,0,x,z,r)
  spot.addColorStop(0,house?'#00ff0066':'#00ff00be')
  spot.addColorStop(.52,'#00ff0029');spot.addColorStop(1,'#00ff0000')
  ink.fillStyle=spot;ink.fillRect(x-r,z-r,2*r,2*r)
 }
 ink.restore()
 shadeCanvas.getContext("2d").drawImage(footprint,0,0)
 shadeMap.needsUpdate=true
 const tufts=groups.tuft?.mesh
 if(!tufts)return
 const stamp=JSON.stringify(roadsNow)
 if(pathStamp===stamp&&tuftStamp===borderCounts&&!state.items.some(o=>o.kind==='Hautes herbes'))return
 pathStamp=stamp;tuftStamp=borderCounts
 ink.clearRect(-18,-18,36,36)
 ink.lineCap='round';ink.lineJoin='round';ink.strokeStyle='black'
 for(const o of state.items)if(['Chemin','Pont','Pavés','Escalier'].includes(o.kind)){
  ink.beginPath()
  for(const [x,z] of o.points)ink.lineTo(x,z)
  ink.lineWidth=o.w;ink.stroke()
 }
 const mask=ink.getImageData(0,0,512,512).data
 const blooms=groups.blossom?.mesh
 if(blooms){
  const m=blooms.instanceMatrix.array
  for(let i=12;i<blooms.count*16;i+=16){
   const pixel=Math.floor(256+m[i]*unit)+512*Math.floor(256+m[i+2]*unit)
   m[i+1]=height(m[i],m[i+2])+(mask[pixel*4+3]>75?-.3:.078)
  }
 }
 const data=tufts.instanceMatrix.array
 for(let i=12;i<tufts.count*16;i+=16){
  const x=data[i],z=data[i+2]
  const pixel=Math.floor(256+x*unit)+512*Math.floor(256+z*unit)
  data[i+1]=height(x,z)-(mask[pixel*4+3]>100?.45:.02)
 }
}

// A soft, depth-tested glow anchored to each window, rendered in one call.
const glowPlane=new T.PlaneGeometry(1,1)
const glowMaterial=new T.ShaderMaterial({
 transparent:true,blending:T.AdditiveBlending,depthWrite:false,
 uniforms:{strength:{value:0}},
 vertexShader:`
 varying vec2 spot; varying float lit;
 void main(){
  lit=smoothstep(.12,.85,instanceColor.r);
  spot=uv-.5;
  vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  p.xy+=position.xy*2.35;
  p.z+=.28;
  gl_Position=projectionMatrix*p;
 }`,
 fragmentShader:`
 varying vec2 spot; varying float lit;
 uniform float strength;
 void main(){
  float d=dot(spot,spot);
  gl_FragColor=vec4(1.,.47,.115,lit*strength*(.22*exp(-20.*d)+.32*exp(-80.*d)));
  #include <colorspace_fragment>
 }`
})
let halos
function windowsAtDusk(){
 const panes=groups.windows?.mesh
 if(!panes){if(halos)halos.count=0;return}
 if(!halos||halos.instanceMatrix!==panes.instanceMatrix){
  if(halos){scene.remove(halos);halos.dispose()}
  halos=new T.InstancedMesh(glowPlane,glowMaterial,1)
  halos.instanceMatrix=panes.instanceMatrix
  halos.instanceColor=panes.instanceColor
  halos.frustumCulled=false;scene.add(halos)
 }
 halos.count=panes.count
}

// Pigment in world space keeps neighbouring blocks on the same wash.
material.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 pigment;\n'+shader.vertexShader.replace('#include <project_vertex>',`
 #include <project_vertex>
 pigment=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;`)
 shader.fragmentShader='varying vec3 pigment;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec3 cell=floor(pigment*29.);
 float fleck=fract(52.982*fract(dot(cell,vec3(.06711,.005837,.093))));
 float wash=sin(9.*pigment.y+sin(3.*pigment.x+pigment.z));
 float band=sin(dot(pigment,vec3(3.,.8,2.))+wash);
 diffuseColor.rgb*=.98+.11*(fleck-.5)+.041*wash+.042*band;
 diffuseColor.rgb*=mix(vec3(.78,.82,.83),vec3(1.),smoothstep(.15,1.45,pigment.y+.09*wash));
 diffuseColor.rgb+=vec3(.026,.015,.007)*max(0.,-normalize(vNormal).y);`)
}

// A leaded diamond lattice fades into plain glass below pixel resolution.
glass.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec2 panesUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 panesUV=uv*vec2(2.,3.);
 `)
 shader.fragmentShader='varying vec2 panesUV;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
 #include <color_fragment>
 vec2 grid=vec2(panesUV.x+panesUV.y,panesUV.x-panesUV.y);
 vec2 seam=abs(fract(grid)-.5);
 float px=clamp(fwidth(grid.x),.008,.5);
 float lead=1.-smoothstep(.028,.048+.55*px,min(seam.x,seam.y));
 diffuseColor.rgb*=1.-lead*.84*(1.-smoothstep(.15,.43,px));
 diffuseColor.rgb+=vec3(.039,.068,.084)*pow(panesUV.y/3.,2.);
 `)
}

// The sky is only visible from the perspective camera, beyond the fog.
const horizon=new T.Mesh(new T.SphereGeometry(76,32,20),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 uniforms:{haze:{value:scene.fog.color},noon:{value:1},cloudy:{value:0},clock:rippleTime},
 vertexShader:`
 varying vec3 direction;
 void main(){
  direction=position;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
 fragmentShader:`
 varying vec3 direction;
 uniform vec3 haze;
 uniform float noon,cloudy,clock;
 void main(){
  vec3 v=normalize(direction);
  float h=smoothstep(-.05,.68,v.y);
  vec3 zenith=mix(vec3(.005,.011,.078),vec3(.147,.477,.77),noon);
  vec3 sky=mix(haze,zenith,h*(1.-.72*cloudy));
  vec2 p=v.xz/max(.11,v.y)*2.+vec2(clock*.013,0.);
  float cloud=sin(p.x+sin(p.y))+sin(p.y*1.7)+.42*cos(4.*p.x+p.y)+.22*sin(8.*p.y);
  sky=mix(sky,mix(haze,vec3(1.,.945,.84),.69),smoothstep(.78,2.1,cloud)*h*noon*.65);
  vec3 cell=floor(v*178.);
  float spark=fract(52.982*fract(dot(cell,vec3(.06711,.005837,.093))));
  sky+=step(.998,spark)*h*(1.-noon)*(1.-cloudy)*.55;
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
 }`
}))
horizon.visible=false;horizon.renderOrder=-2;scene.add(horizon)
