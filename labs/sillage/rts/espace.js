import {refraction} from './refraction.js'
import {theatre} from './bataille.js'
import {hull as templeGeo,alloy} from './hegemonie/model.js?v=232'
import {stone,shape,finish} from './dunes.js'
import {mist} from '../brumes.mjs'
import {detected} from './galaxie.mjs?v=230'
import {mount} from './modules.js?v=220'
import {flags,relays} from './relais.js?v=220'
import {colors as factions} from './campagne.mjs'
import {shipyard,reef} from './chantier.js'
// Kilometres, Z up. The simulation's positive Y points down the tactical chart.
const T=window.THREE
const {cos,sin,PI,min,max,exp,abs}=Math
const vec=p=>new T.Vector3(p.x,-p.y,p.z||0)
const sun=new T.Vector3(-.84,.32,.49).normalize()
const vertexShader=`
varying vec3 N,P;
void main(){
 N=normal;
 P=(modelMatrix*vec4(position,1.)).xyz;
 gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
}`
const surface=`
varying vec3 N,P;
uniform vec3 sun;
uniform float time,kind,region;
uniform vec4 blockers[2];
float hash(vec3 p){
 p=fract(p*.1031);p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float noise(vec3 p){
 vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
 vec2 s=vec2(0.,1.);
 return mix(mix(mix(hash(i),hash(i+s.yxx),f.x),mix(hash(i+s.xyx),hash(i+s.yyx),f.x),f.y),
 mix(mix(hash(i+s.xxy),hash(i+s.yxy),f.x),mix(hash(i+s.xyy),hash(i+1.),f.x),f.y),f.z);
}
float fbm(vec3 p){
 float v=0.,a=.5;
 for(int i=0;i<5;i++){v+=a*noise(p);p=p.yzx*2.08+5.7;a*=.5;}
 return v;
}
void main(){
 vec3 n=normalize(N),eye=normalize(cameraPosition-P);
 float d=dot(sun,n),rim=1.-max(0.,dot(n,eye));
 float light=smoothstep(-.13,.37,d)*(.38+.62*max(d,0.));
 for(int i=0;i<2;i++){
  vec3 b=blockers[i].xyz-P;
  float t=dot(b,sun),r=blockers[i].w;
  if(t>0.)light*=mix(.04,1.,smoothstep(r-t*.012,r+t*.012,length(b-t*sun)));
 }
 vec3 p=n;float a=time*.00032;
 p.xy=mat2(cos(a),sin(a),-sin(a),cos(a))*p.xy;
 vec3 col;
 if(kind==0.){
  float cloud=fbm(p*5.);
  float bands=fbm(p*vec3(3.,3.,21.)+cloud*2.8);
  float lace=fbm(p*vec3(13.,13.,83.)+bands*5.);
  float t=smoothstep(.22,.74,bands*.67+lace*.33);
  col=mix(vec3(.026,.11,.24),vec3(.11,.62,.75),t);
  col=mix(col,vec3(.93,.95,.9),smoothstep(.48,.75,lace*.5+bands*.34+cloud*.16));
  col+=vec3(.1,.34,.58)*pow(rim,2.);
 }else{
  float rock=fbm(p*7.+kind*12.);
  col=mix(vec3(.19,.16,.18),kind<1.5?vec3(.91,.67,.45):vec3(.58,.8,.93),rock);
  col*=.52+.91*fbm(p*54.);
 }
 col*=vec3(.085,.12,.21)+light*vec3(1.13,1.02,.92);
 col+=vec3(.19,.52,.9)*pow(rim,4.)*(.22+light);
 if(kind==0.&&region==1.)col=col.bgr*vec3(1.3,1.,.72);
 if(kind==0.&&region==2.)col=mix(vec3(dot(col,vec3(.3,.48,.22))),col.brg,.56);
 if(kind==0.&&region>=3.){
  float lat=dot(n,normalize(vec3(cos(region),.4,sin(region))));
  float bands=.5+.5*sin(lat*(14.+region*3.)+fbm(p*8.)*8.);
  vec3 pigment=.58+.4*cos(vec3(.1,2.2,4.4)+region*1.82);
  col=mix(col,pigment*(.28+bands*.74)*(.1+light),.69);
  col+=smoothstep(.76,.97,abs(lat))*vec3(.62,.85,.98)*light;
  col+=pigment*pow(rim,5.)*.46;
 }
 gl_FragColor=vec4(col,1.);
}`
function globe(i){
 const uniforms={region:{value:0},sun:{value:sun},time:{value:0},kind:{value:i},
  blockers:{value:[new T.Vector4(),new T.Vector4()]}}
 const m=new T.Mesh(new T.SphereGeometry(1,80,48),new T.ShaderMaterial({vertexShader,fragmentShader:surface,uniforms}))
 if(!i){
  const air=new T.Mesh(m.geometry,new T.ShaderMaterial({vertexShader,uniforms,side:T.BackSide,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fragmentShader:`
   varying vec3 N,P;uniform vec3 sun;
   void main(){
    // Back-face exit, in planet radii. Intersect the other end of the chord.
    vec3 ray=normalize(P-cameraPosition);
    float R=length(P)/1.09;
    vec3 exitPoint=P/R;
    float span=min(length(P-cameraPosition)/R,max(0.,2.*dot(exitPoint,ray)));
    float mu=dot(ray,sun);
    float forward=pow(max(0.,mu),14.);
    vec3 sum=vec3(0.);
    for(int k=0;k<8;k++){
     vec3 q=exitPoint-ray*(float(k)+.5)*span/8.;
     float h=max(0.,length(q)-1.);
     float night=smoothstep(-.13,.14,dot(normalize(q),sun)+sqrt(2.*h));
     vec3 rayleigh=vec3(.12,.45,.95)*exp(-h*54.)*(1.+mu*mu);
     vec3 mist=vec3(1.,.52,.23)*(.07+forward*1.6)*exp(-h*95.);
     sum+=(rayleigh+mist)*(.06+.94*night);
    }
    gl_FragColor=vec4(1.-exp(-sum*span*.54),1.);
   }`}))
  air.scale.setScalar(1.09);m.add(air)
 }
 return m
}
function line(scene,color,opacity=1){
 const l=new T.Line(new T.BufferGeometry(),new T.LineBasicMaterial({color,opacity,transparent:true,depthWrite:false}))
 scene.add(l);return l
}
function orbit(scene,b){
 const l=line(scene,0x92b7e5,.29)
 l.geometry.setFromPoints(Array.from({length:193},(_,i)=>{
  const t=i*PI/96
  return new T.Vector3(b.R*cos(t),-b.R*sin(t)*cos(b.tilt),b.R*sin(t)*sin(b.tilt))
 }))
}
function glowMap(){
 const cv=document.createElement('canvas');cv.width=cv.height=64
 const c=cv.getContext('2d'),g=c.createRadialGradient(32,32,0,32,32,32)
 for(const [k,col] of [[0,'#fff'],[.11,'#ffffffcd'],[.38,'#ffffff38'],[1,'#ffffff00']])g.addColorStop(k,col)
 c.fillStyle=g;c.fillRect(0,0,64,64);return new T.CanvasTexture(cv)
}
// Exclude subpixel fittings at system scale. Both ships of a class share buffers.
function distant(g,length){
 const positions=g.attributes.position,index=g.index.array,faces=[]
 const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
 for(let i=0;i<index.length;i+=3){
  a.fromBufferAttribute(positions,index[i])
  b.fromBufferAttribute(positions,index[i+1]).sub(a)
  c.fromBufferAttribute(positions,index[i+2]).sub(a)
  if(b.cross(c).lengthSq()>length**4*1e-8)faces.push(index[i],index[i+1],index[i+2])
 }
 const lod=new T.BufferGeometry()
 for(const [name,attr] of Object.entries(g.attributes))lod.setAttribute(name,attr)
 lod.setIndex(faces);return lod
}
function drives(m,kind){
 const [span,radius,z]=({corvette:[.376,.138,-.124],cruiser:[.69,.154,-.095],tanker:[.54,.20,-.036]})[kind]||[.32,.1,0]
 const geo=new T.CylinderGeometry(.05,1,1,20,1,true)
 geo.translate(0,.5,0);geo.rotateZ(PI/2)
 const material=new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide,
  uniforms:{power:{value:0},t:{value:0}},
  vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 v;uniform float power,t;
  void main(){
   float pulse=.93+.07*sin(v.y*34.-t*8.+sin(v.x*6.28));
   vec3 col=mix(vec3(.79,.99,1.),vec3(.09,.47,1.),smoothstep(0.,.42,v.y));
   gl_FragColor=vec4(col,pulse*power*pow(1.-v.y,2.1)*.84);
  }`})
 for(const side of [-1,1]){
  const plume=new T.Mesh(geo,material)
  plume.position.set(-m.userData.length*.496,side*span,z)
  plume.scale.set(1,radius,radius);m.add(plume)
 }
}
function torpedo(){
 const root=new T.Group()
 const shell=new T.MeshStandardMaterial({color:0xc9d1da,metalness:.39,roughness:.48})
 const dark=new T.MeshStandardMaterial({color:0x475465,metalness:.6,roughness:.42})
 const band=new T.MeshStandardMaterial({color:0xd54d25})
 function section(y,r1,r2,length,mat){
  const piece=new T.Mesh(new T.CylinderGeometry(r1,r2,length,12),mat)
  piece.position.y=y;root.add(piece)
 }
 section(.37,.017,.065,.26,dark)
 section(.21,.066,.066,.06,band)
 section(-.055,.065,.065,.47,shell)
 section(-.318,.067,.067,.056,band)
 section(-.393,.069,.056,.094,dark)
 section(-.47,.038,.06,.06,dark)
 for(let j=0;j<4;j++){
  const fin=new T.Mesh(new T.BoxGeometry(.085,.18,.009),dark)
  const a=j*PI/2
  fin.rotation.set(0,a,.32,'YXZ')
  fin.position.set(.085*cos(a),-.325,-.085*sin(a));root.add(fin)
 }
 return root
}
import {paint} from './industrie.mjs?v=220'
export function space(renderer,world,models,load){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,1,100000)
 camera.up.set(0,0,1)
 const key=new T.DirectionalLight(0xffefd7,3.8)
 key.position.copy(sun);scene.add(key,new T.HemisphereLight(0xc0eaff,0x634737,1.65))
 const planets=[0,1,2].map(globe)
 scene.add(...planets)
 for(const b of world.slice(1,4))orbit(scene,b)
 const showRelays=relays(scene)
 const station=shipyard(),rocks=[reef(1),reef(5)]
 scene.add(station,...rocks)
 const temples=new Map()
 function request(k,low){
  const key=k*2+Number(low)
  if(!temples.has(key)){
   temples.set(key,null)
   templeGeo(k,low).then(geo=>{temples.set(key,geo);lastFrame=null}).catch(e=>{console.warn(e);temples.set(key,false)})
  }
  return temples.get(key)
 }
 const study=!new URLSearchParams(location.search).has('campagne')&&[1,2,3].includes(+new URLSearchParams(location.search).get('sel'))
 const starPositions=[]
 for(let i=0;i<4800;i++){
  const z=2*((i*.61803398875)%1)-1,r=Math.sqrt(1-z*z),a=i*i*.21
  starPositions.push(new T.Vector3(r*cos(a),r*sin(a),z).multiplyScalar(48000))
 }
 const stars=new T.Points(new T.BufferGeometry().setFromPoints(starPositions),new T.PointsMaterial({color:0xcddfff,size:1.35,sizeAttenuation:false,transparent:true,opacity:.7}))
 scene.add(stars)
 const fill=new T.DirectionalLight(0xffdfb5,0)
 fill.position.set(.56,-1,.37)
 const well={value:new T.Vector4()}
 stars.material.onBeforeCompile=shader=>{
  shader.uniforms.well=well
  shader.vertexShader='uniform vec4 well;\n'+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   if(well.z>0. && gl_Position.w>0.){
    vec2 d=gl_Position.xy/gl_Position.w-well.xy;
    float r=length(d*vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.))/well.z;
    gl_Position.xy+=d*gl_Position.w*well.w*exp(-16.*(r-1.)*(r-1.));
   }`)
 }
 scene.add(fill)
 const effects=theatre(scene),fields=refraction()
 let frameCost=.016
 const lods=new Map(),ships=new Map(),focus=new T.Vector3(),offset=new T.Vector3()
 const texture=glowMap()
 const pathLine=line(scene,0x73ffe1,.8),brake=line(scene,0xffc46d,.94)

 const particles=new T.InstancedMesh(new T.OctahedronGeometry(1),new T.MeshBasicMaterial({color:0xe9a46c}),256)
 particles.frustumCulled=false;scene.add(particles)
 const wreckage=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({color:0x80766e,roughness:.72,metalness:.43}),24*7+256)
 wreckage.frustumCulled=false;scene.add(wreckage)
 const streaks=new T.LineSegments(new T.BufferGeometry(),new T.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.97}))
 const xyz=new T.BufferAttribute(new Float32Array(2048*3),3),colors=new T.BufferAttribute(new Float32Array(2048*3),3)
 streaks.geometry.setAttribute('position',xyz);streaks.geometry.setAttribute('color',colors)
 streaks.frustumCulled=false;scene.add(streaks)
 const missile=torpedo(),axisY=new T.Vector3(0,1,0)
 scene.add(missile)
 const flashes=[]
 function glow(i){
  if(!flashes[i]){
   flashes[i]=new T.Sprite(new T.SpriteMaterial({map:texture,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
   scene.add(flashes[i])
  }
  return flashes[i]
 }
 const firstView=Number(new URLSearchParams(location.search).get('heg')??-1)
 let yaw=[1.11,1.04,2.61,2.18][firstView]??.21,elevation=[-.15,.1,.07,.13][firstView]??.84,radius=0,targetId='',W,H,focal,previous
 let lastFrame=null
 const shift=new T.Vector3()
 function pan(dx,dy){
  const u=radius/focal
  shift.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,0),-dx*u)
  shift.addScaledVector(new T.Vector3().setFromMatrixColumn(camera.matrixWorld,1),dy*u)
  shift.clampLength(0,20000)
  lastFrame=null
 }
 function center(){shift.set(0,0,0);lastFrame=null}
 const project=p=>{
  const v=vec(p).project(camera)
  return {x:(1+v.x)*W/2,y:(1-v.y)*H/2,out:v.z>1||v.z< -1}
 }
 function point(x,y){
  const ray=new T.Raycaster()
  ray.setFromCamera({x:2*x/W-1,y:1-2*y/H},camera)
  const p=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),0),new T.Vector3())
  return p&&p.length()<50000?{x:p.x,y:-p.y,z:0}:null
 }
 function occluded(v){
  const dir=v.clone().sub(camera.position),d=dir.length()
  dir.normalize()
  return planets.some(b=>{
   const delta=b.position.clone().sub(camera.position),t=delta.dot(dir)
   return t>0&&t<d&&delta.lengthSq()-t*t<b.scale.x*b.scale.x
  })
 }
 function rotation(dx,dy){
  yaw-=dx*.006;elevation=max(-1.54,min(1.54,elevation+dy*.006))
 }
 function home(){center();yaw=.21;elevation=.84}
 function draw({w,h,dt,sub=0,base,game,world,id,follow,chase,site,goal,path,visual,group,c,still}){
  W=w;H=h
  const onboard=controls.seat===id&&follow&&game.ships[id].hp
  focal=h/(2*Math.tan(43*PI/360))
  const selected=game.ships[id],shot=game.shots.find(m=>m.id===chase)
  const anchor=shot||(site&&world[site])||(follow?selected:null),target=anchor?vec(visual(anchor)):new T.Vector3()
  target.add(shift)
  const keyId=site?'site'+site:shot?'m'+shot.id:follow?'s'+id:'system'
  const desired=focal/(goal*base)
  if(keyId!==targetId){
   if(radius)offset.copy(focus).sub(target);else offset.set(0,0,0)
   if(radius)radius=max(radius,offset.length()*.33)
   targetId=keyId
  }
  if(!onboard&&abs(radius-desired)<desired*.0001&&offset.length()<desired*.0001&&
     lastFrame?.game===game&&game.time===lastFrame.time&&lastFrame.path===path&&lastFrame.key===keyId&&
     lastFrame.w===w&&lastFrame.h===h&&lastFrame.yaw===yaw&&lastFrame.elevation===elevation&&
     lastFrame.group===String([...group])&&lastFrame.ready&&
     lastFrame.static&&still)return focal/radius
  lastFrame={game,time:game.time,path,key:keyId,w,h,yaw,elevation,group:String([...group]),ready:models.size>=3&&[...models.values()].every(Boolean),static:still}
  offset.multiplyScalar(exp(-dt*12))
  focus.copy(target).add(offset)
  radius=radius?exp(Math.log(radius)+(Math.log(desired)-Math.log(radius))*(1-exp(-dt*4.7))):desired
  radius=max(radius,offset.length()*1.45,site?world[site].r*1.6:anchor&&!shot?selected.length*.76:.02)
  camera.position.set(sin(yaw)*cos(elevation),-cos(yaw)*cos(elevation),sin(elevation)).multiplyScalar(radius).add(focus)
  for(const b of world.slice(0,3)){
   const center=vec(b),delta=camera.position.clone().sub(center)
   if(delta.length()<b.r*1.03)camera.position.copy(center).add(delta.setLength(b.r*1.03))
  }
  camera.aspect=w/h;camera.near=max(.0005,radius*.00025)
  camera.updateProjectionMatrix();camera.lookAt(focus);camera.updateMatrixWorld()
  if(controls.piloting){
   const f=new T.Vector3(cos(selected.a)*cos(selected.pitch),-sin(selected.a)*cos(selected.pitch),sin(selected.pitch))
   const pos=vec(visual(selected))
   camera.position.copy(pos).addScaledVector(f,-selected.length*(w<h?2.45:1.75))
   camera.position.z+=selected.length*.34
   camera.lookAt(pos.addScaledVector(f,selected.length*3.5));camera.updateMatrixWorld()
  }
  if(onboard){
   const f=new T.Vector3(cos(selected.a)*cos(selected.pitch),-sin(selected.a)*cos(selected.pitch),sin(selected.pitch))
   camera.position.copy(vec(visual(selected))).addScaledVector(f,selected.length*.52)
   camera.position.z+=selected.length*.15
   camera.lookAt(camera.position.clone().add(f));camera.updateMatrixWorld()
  }
  stars.position.copy(camera.position)
  fill.intensity=game.empire?2.45:0
  well.value.set(0,0,0,0)
  if(selected.temple!=null&&selected.hp){
   const center=vec(visual(selected)),dist=center.distanceTo(camera.position)
   if(dist<15*selected.length){
    center.project(camera)
    if(Math.abs(center.z)<1)well.value.set(center.x,center.y,selected.length*.59*camera.projectionMatrix.elements[5]/dist,selected.fieldUntil>game.time+32?.44:.09)
   }
  }
  const unit=v=>max(.000001,v.distanceTo(camera.position)/focal)
  planets.forEach((m,i)=>{
   const b=world[i],u=m.material.uniforms
   m.position.copy(vec(b));m.scale.setScalar(b.r);u.time.value=game.time;u.region.value=game.front?.system||0
   world.slice(0,3).filter(a=>a!==b).forEach((a,j)=>u.blockers.value[j].set(a.x,-a.y,a.z,a.r))
  })
  showRelays(game,world,camera.position)
  station.position.copy(vec(visual(world[3])));station.scale.setScalar(max(1,unit(station.position)*5))
  station.userData.sync(game.yard.build,models,load)
  rocks.forEach((rock,i)=>{
   const b=world[4+i]
   rock.position.copy(vec(visual(b)));rock.rotation.set(game.time*.002,i,game.time*.001)
   rock.scale.setScalar(max(b.r,unit(rock.position)*4))
   rock.material.color.setScalar(game.yard.stock[i]?.99:.32)
  })
  for(const [key,mesh] of ships)if(!game.ships[key]||mesh.userData.temple!==game.ships[key].temple||mesh.userData.kind!==(game.ships[key].hull||game.ships[key].kind)){scene.remove(mesh);ships.delete(key)}
  station.rotation.set(.7,0,game.time*.007)
  if(path!==previous){
   previous=path
   const cut=path.findIndex(p=>p.phase==='Freinage')
   for(const [l,points] of [[pathLine,cut<0?path:path.slice(0,cut+1)],[brake,cut<0?[]:path.slice(cut)]]){
    l.geometry.dispose();l.geometry=new T.BufferGeometry().setFromPoints(points.map(vec));l.visible=points.length>1
   }
  }
  pathLine.visible=pathLine.geometry.attributes.position.count>1&&radius>5
  brake.visible=brake.geometry.attributes.position.count>1&&radius>5
  if(!still)frameCost+=(dt-frameCost)*.06
  const lean=w<700||frameCost>.035
  effects.begin(game,visual,q=>detected(game,q),camera,sub,lean)
  let lights=0,segments=0
  function flare(v,size,color,alpha=1){
   if(lights>=(lean?52:130))return
   const f=glow(lights++);f.visible=true;f.position.copy(v);f.scale.setScalar(size)
   f.material.color.setHex(color);f.material.opacity=alpha
  }
  function trace(a,b,color){
   if(segments>=2046)return
   for(const v of [a,b]){
    xyz.setXYZ(segments,v.x,v.y,v.z);colors.setXYZ(segments++, ...color)
   }
  }
  c.clearRect(0,0,w,h);c.font='11px monospace'
  mist(c,game,project,q=>1/unit(vec(q)),w,h,{tactical:true,low:w<600,flashes:game.events,pilots:game.ships.filter(b=>detected(game,b))})
  function tag(p,str,color,dx=10,dy=-10){
   if(p.out)return
   c.fillStyle=color;c.shadowColor='#030914';c.shadowBlur=5;c.fillText(str,p.x+dx,p.y+dy);c.shadowBlur=0
  }
  world.forEach((b,i)=>{
   if(i<6&&radius>450&&(i<3||radius<3800)&&!occluded(vec(b)))tag(project(b),b.name.toUpperCase(),'#ffe3b1')
  })
  for(const q of game.ships){
   const pos=visual(q),v=vec(pos),p=project(pos),u=unit(v)
   const hull=q.hull||q.kind
   let m=ships.get(q.id)
   const imperial=q.temple!=null,salt=study&&!q.team&&!imperial
   if(game.line&&q.id!==id&&q.length/u<(lean?6:3)){
    if(m)m.visible=false
    if(q.hp&&!p.out&&!occluded(v)){
     effects.far(q,v,max(q.length,u*(lean?8:11)))
     if(group.has(q.id)){c.strokeStyle='#89ffff';c.beginPath();c.arc(p.x,p.y,7,0,2*PI);c.stroke()}
    }
    continue
   }
   if(imperial&&!m){
    const geo=request(q.temple,true)
    if(geo){
     m=new T.Mesh(geo,alloy());m.userData={length:1,kind:hull,temple:q.temple}
     ships.set(q.id,m);scene.add(m)
    }
   }
   if(salt&&!m){
    m=new T.Mesh(stone(shape(hull),true),finish());m.userData.length=1;m.userData.kind=hull
    drives(m,hull);ships.set(q.id,m);scene.add(m)
   }
   if(!imperial&&!m&&models.get(hull)){
    m=models.get(hull).clone();m.material=m.material.clone();m.userData.kind=hull
    if(!lods.has(hull))lods.set(hull,distant(m.geometry,m.userData.length))
    drives(m,hull);ships.set(q.id,m);scene.add(m)
   }
   if(m)m.visible=false
   if(onboard&&q.id===id||!q.hp||!detected(game,q)||p.out||p.x< -w||p.x>2*w||p.y< -h||p.y>2*h||occluded(v))continue
   if(q.link!=null){
    const t=q.link<0?world[-q.link]:game.ships[q.link]
    const end=vec(visual(t))
    trace(v,end,q.order.mode==='mine'?[1,.58,.13]:[.17,1,.8])
    flare(end,unit(end)*20,0xffbb60)
   }
   if(!m&&!imperial)load(hull)
   const size=max(q.length,u*(w<650?21:34)*(q.kind==='corvette'?.78:1))

   if(m){
    if(imperial){
     const preview=request(q.temple,true)
     m.geometry=size/u>90?request(q.temple,false)||preview:preview
     const gate=m.material.userData.aperture
     const deployed=q.door>game.time||q.print>0||q.fieldUntil>game.time+32||q.temple===1&&q.radar
     gate.value+=((deployed?[.077,.018,.065,.09][q.temple]:0)-gate.value)*(1-exp(-dt*4))
    }else{
    m.material.color.setHex(paint[q.kit?.paint||0])
    m.geometry=salt?stone(shape(hull),size/u<92):size/u<76?lods.get(hull):models.get(hull).geometry
    mount(m,q.kit,size/u>=76)
    }
    m.visible=true;m.position.copy(v);m.rotation.set(0,-q.pitch,-q.a,'ZYX')
    m.scale.setScalar(size/m.userData.length)
    if(size/u>15)fields.add(q,m,game.time+sub)
   }
   const tint=factions[q.team],r=size/u*.54+5
   if(m&&!imperial)for(const plume of m.children){
    if(plume.name==="modules")continue
    plume.visible=q.thrust>.02
    if(!plume.visible)continue
    plume.scale.x=m.userData.length*(.12+.59*q.thrust)*(.3+.007*q.reactor)
    plume.material.uniforms.power.value=Math.sqrt(q.thrust)
    plume.material.uniforms.t.value=game.time
    flare(m.localToWorld(plume.position.clone()),size*.23,0x42caff,q.thrust)
   }
   if(m&&(q.leak>0||q.reactor<100))flare(m.localToWorld(new T.Vector3(-m.userData.length*.36,0,0)),size*.55,0xff6424)
   if(r<65&&!controls.piloting){
    c.strokeStyle=tint;c.beginPath();if(group.has(q.id))c.arc(p.x,p.y,r,0,2*PI)
    else{c.moveTo(p.x-4,p.y+r);c.lineTo(p.x+4,p.y+r)}
    c.stroke()
    if(q.id===id||w>650||radius<5000)tag(p,q.name,tint,q.team?-r-11:5,q.team?r+10:-r-2)
   }
  }
  effects.end()
  missile.visible=false
  for(const m of game.shots){
   const v=vec(visual(m)),u=unit(v),dir=new T.Vector3(m.vx,-m.vy,m.vz).normalize()
   if(m===shot){
    const length=max(.012,u*min(108,w*.21))
    missile.visible=true;missile.position.copy(v);missile.scale.setScalar(length)
    missile.quaternion.setFromUnitVectors(axisY,dir)
    const nozzle=v.clone().addScaledVector(dir,-.5*length)
    const tgt=game.ships[m.target],range=vec(tgt).distanceTo(v)
    if(m.fuel>0){
     for(let i=0;i<8;i++){
      flare(nozzle.clone().addScaledVector(dir,-length*i*.045),length*(.31-.018*i),i<3?0xffefb5:0xff7c28,1-i*.11)
     }
    }
    const p=project(visual(m))
    tag(p,'Δv '+m.fuel.toFixed(1)+' km/s','#ffd18a',-44,72)
    tag(p,tgt.name+' · '+range.toFixed(1)+' km','#d4e5ef',-53,-68)
    continue
   }
   trace(v,v.clone().addScaledVector(dir,-u*(m.rail?29:15)),m.rail?[1,.92,.6]:m.team?[1,.23,.09]:[.25,.84,1])
   if(!game.line||m.source===id)flare(v,12*u,m.rail?0xffddaa:m.team?0xff6038:0x88ddff)
  }
  for(const e of game.events){
   const v=vec(e),age=(game.time-e.time)/14
   if(e.type==='Voile'||e.type==='Égide'){flare(v,unit(v)*(game.line?10:26),0x86ddff,1-age);continue}
   if(e.type==='Explosion du réacteur'||e.type==='Rupture'){
    flare(v,Math.max(1,unit(v)*(game.line?48:250))*(1+age*2),0xffecb2,1-age)
    continue
   }
   if(e.end)trace(v,vec(e.end),[.5,1,.95])
   else flare(v,max(2,unit(v)*(game.line?18:92))*(1+age),0xff8b43,1-age)
   if(!game.line&&!occluded(v))tag(project(e),e.type,'#ffc177',8,-18-age*18)
  }
  const temp=new T.Object3D()
  particles.count=0
  wreckage.count=0
  for(const e of game.wrecks||[]){
   const pos=vec(e)
   if(occluded(pos))continue
   if(!game.line)tag(project(e),'◇ '+e.name,'#ffcd83')
   const span=max(unit(pos)*8,game.ships[e.id]?.length||.23)
   for(let j=0;j<7;j++){
    const a=game.time*.007+e.id+j*2.39
    temp.position.copy(pos).add(new T.Vector3((j-3)*span*.14,sin(a)*span*.095,cos(a)*span*.12))
    temp.rotation.set(a,e.id*.76+j*.3,.16*cos(a))
    temp.scale.set(span*.12,span*(j%3===0?.054:.16),span*.055)
    temp.updateMatrix();wreckage.setMatrixAt(wreckage.count++,temp.matrix)
   }
  }
  wreckage.instanceMatrix.needsUpdate=true
  for(const d of game.debris){
   temp.position.copy(vec(visual(d)));temp.rotation.set(d.life,d.vx,d.vy)
   if(d.section&&wreckage.count<wreckage.instanceMatrix.count){
    const l=max(d.section,unit(temp.position)*4)
    temp.scale.set(l,l*.43,l*.18);temp.updateMatrix()
    wreckage.setMatrixAt(wreckage.count++,temp.matrix);continue
   }
   if(particles.count>=particles.instanceMatrix.count)continue
   temp.scale.setScalar(max(.006,unit(temp.position)*1.8))
   temp.updateMatrix();particles.setMatrixAt(particles.count++,temp.matrix)
  }
  particles.instanceMatrix.needsUpdate=true
  xyz.needsUpdate=colors.needsUpdate=true;streaks.geometry.setDrawRange(0,segments)
  for(let i=lights;i<flashes.length;i++)flashes[i].visible=false
  if(selected.order.mode==='go')tag(project(selected.order),'⊕ CIBLE','#ffcf80',-4,2)
  flags(c,game,world,project,p=>!occluded(vec(p)))
  renderer.render(scene,camera)
  fields.render(renderer,camera)
  return focal/radius
 }
 function track(a,dt){yaw+=Math.atan2(sin(-a-1.42-yaw),cos(-a-1.42-yaw))*(1-exp(-dt*5))}
 function compose(mode,a){
  center()
  yaw=-a+[.34,-1.27,.64][mode]
  elevation=[.35,.17,1.08][mode]
  radius=0
  targetId=''
  offset.set(0,0,0)
 }
 const controls={track,compose,draw,project,point,rotation,pan,center,home,visible:p=>!occluded(vec(p)),invalidate:()=>{lastFrame=null}}
 return controls
}
