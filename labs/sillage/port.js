import {photoRig} from './port-photo.js?v=30'
import {outerDocks} from './outer.js?v=30'
// Port Nacre. The moving frame keeps the ship at the world origin.
const berths=[
 [70,98,'Baie intérieure'],[145,198,'Hangar industriel'],
 [420,550,'Cale sèche'],[Infinity,1050,'Chantier extérieur']
]
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function createPort(T,world,canvas,request,mobile,sun,rim){
 const photo=photoRig(T,canvas,request)
 const root=new T.Group(),station=new T.Group(),planet=new T.Group()
 root.add(station,planet);world.add(root);root.visible=false
 const sites=[
 [0x191b25,0x514f50,0x978c7e,0x95432a,0xfff6df,0xe34922,0xffbc68,0xffc694,0x90b9ef],
 [0x100e13,0x302a31,0x56434a,0x711717,0xff503e,0xff1717,0xf33a1a,0xee8772,0xa6a7cc],
 [0x33231e,0x966347,0xc69b6b,0xc1722c,0xffeeaf,0xff9538,0xffdba4,0xffce84,0xeb9669],
 [0x202534,0x666981,0xd5d3d4,0xaf8643,0xe9feff,0xffb66b,0xffe7c9,0xfff5e1,0xaccaff],
 [0x13181f,0x394244,0x85848a,0xc46822,0xa7ecff,0xff4125,0xff981d,0xffac7c,0x66c8ff]]
 const pick=document.getElementById('site')
 let site=0,traffic=[],elevators=[],crew=[],cranes=[],overview=false
 const box=new T.BoxGeometry(),palette=[0x182439,0x405775,0x8195a5,0xf18a20,0x95edff,0xff481c,0xffba57]
 const mats=palette.map((color,i)=>i<4?new T.MeshStandardMaterial({color,roughness:.48,metalness:.59}):new T.MeshBasicMaterial({color,toneMapped:false}))
 // Stable local coordinates on moving doors and on repeating hull modules.
 // Packed surface maps and a Blender diffuse-light field. Neutral texels
 // keep the port usable while loading and when a request fails.
 const loader=new T.TextureLoader()
 function field(file,neutral,repeat){
 const seed=new T.DataTexture(new Uint8Array([...neutral,255]),1,1)
 seed.needsUpdate=true
 const uniform={value:seed}
 loader.load(new URL(file,import.meta.url).href,tex=>{
 if(repeat)tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=mobile?1:4
 uniform.value=tex;seed.dispose();request()
 },undefined,()=>{canvas.dataset.surfaceFallback='true'})
 return uniform
 }
 const mineral=field(mobile?'mineral-lite.webp':'mineral.webp',[128,128,96],true)
 const outer=outerDocks(T,root,request,mineral)
 document.getElementById('tour30').onclick=()=>{
  outer.prepare();photo.guide();outer.tour.start();request()
 }
 document.getElementById('portCamera').addEventListener('close',()=>{outer.tour.play(false);request()})
 const bounce=field('deck-light.png',[61,61,61],false)
 const clock28={value:0}
 const fogHue={value:new T.Color()},origin={value:station.position},unit={value:1}
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.42})
 for(const mat of [...mats.slice(0,4),metal]){
 mat.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{origin,unit,fogHue,mineral,bounce,clock28})
 shader.vertexShader='varying vec3 fixture,portPoint;uniform vec3 origin;uniform float unit;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 fixture=(instanceMatrix*vec4(position,1.)).xyz;
 #else
 fixture=position;
 #endif
 portPoint=((modelMatrix*vec4(fixture,1.)).xyz-origin)*unit;
 #ifndef USE_INSTANCING
 // Restore dock-space panel pitch on articulated parts, including the lift.
 fixture*=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),length(modelMatrix[2].xyz))*unit;
 #endif`)
 shader.fragmentShader=`varying vec3 fixture,portPoint;
 uniform vec3 origin,fogHue;
 uniform sampler2D mineral,bounce;
 uniform float clock28;
 uniform float unit;
 // Integrate light scattered between the camera and the visible surface.
 // Clip the ray to the bay before sampling, even on distant approaches.
 vec3 mist(vec3 pos){
  vec3 ray=(cameraPosition-origin)*unit-pos;
  vec3 inv=sign(ray)/max(abs(ray),vec3(.00001));
  vec3 a=(vec3(-.92,-.31,-.48)-pos)*inv,b=(vec3(.72,.39,.48)-pos)*inv;
  vec3 lo=min(a,b),hi=max(a,b);
  float nearT=max(0.,max(lo.x,max(lo.y,lo.z))),farT=min(1.,min(hi.x,min(hi.y,hi.z)));
  if(farT<=nearT)return vec3(0.);
  const int steps=${mobile?7:14};
  vec3 delta=ray*((farT-nearT)/float(steps));
  vec3 pt=pos+ray*nearT+delta*.5;
  float sum=0.,shaft=0.;
  for(int i=0;i<steps;i++){
   float h=.35-pt.y;
   vec2 cone=vec2(mod(pt.x+.20,.36)-.18,abs(pt.z)-.31+.32*h);
   cone/=.038+.155*h;
   float aperture=dot(pt.xz,pt.xz);
   vec2 beam28=vec2(mod(pt.x+.178+.25*h,.36)-.18,abs(pt.z)-.23+.355*h);
   shaft+=.155*exp(-dot(beam28,beam28)/(.00092+.012*h*h))*(.84+.16*sin(47.*pt.x+25.*pt.z+clock28*.63));
   shaft+=exp(-aperture/(.004+.044*h*h))*(.22-.21*h);
   sum+=.004+exp(-dot(cone,cone))*max(.0,.44-.53*h);
   pt+=delta;
  }
  return (fogHue*sum+mix(fogHue,vec3(.83),.54)*shaft)*length(delta);
 }
 float serial(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 axis=abs(cross(dFdx(fixture),dFdy(fixture)));
 vec2 q=axis.x>max(axis.y,axis.z)?fixture.zy:axis.y>axis.z?fixture.xz:fixture.xy;
 vec2 uv28=q;
 vec3 micro=texture2D(mineral,uv28*1.41).rgb;
 vec3 weather=texture2D(mineral,vec2(q.x*.68+q.y*.11,q.y*.59)+.31).rgb;
 float wind=weather.b*.67+micro.b*.33;
 q*=vec2(5.,8.);
 q.x+=.51*floor(q.y);
 vec2 cell=floor(q);
 float id=serial(cell);
 vec2 f=fract(q),aa=clamp(fwidth(q),.002,.45);
 vec2 border=min(f,1.-f);
 float seam=min(border.x,border.y);
 float blur=max(aa.x,aa.y);
 float gap=1.-smoothstep(.0,.008+blur*.65,seam);
 float lip=1.-smoothstep(.0,.01+blur*.45,abs(seam-.018));
 float wear=smoothstep(.22,.65,micro.r);
 float polish=micro.g;
 float rivet=1.-smoothstep(.007,.012+blur,length((border-vec2(.045,.065))*vec2(1.,.6)));
 float bead=(1.-smoothstep(.002,.006+blur,abs(seam-.031)))*step(.72,id);
 bead*=.76+.24*sin((f.x+f.y)*237.)*(1.-smoothstep(.01,.05,blur));
 float detail=1.-smoothstep(.04,.23,blur);
 float up28=axis.y/max(.000000001,length(axis));
 float dust28=smoothstep(.37,.84,weather.r)*up28;
 float runoff=smoothstep(.35,.78,wind)*(1.-up28);
 float plate28=step(.24,diffuseColor.r);
 diffuseColor.rgb*=.57+.59*weather.r+.32*micro.r;
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.077,.034),runoff*(.29+.17*plate28));
 diffuseColor.rgb+=dust28*vec3(.073,.057,.032);
 diffuseColor.rgb*=(.68+.37*id+.18*(polish-.5)*detail)*(1.-.7*gap);
 diffuseColor.rgb+=detail*vec3(.074,.073,.071)*(rivet+lip*wear+bead);
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor-.075+.25*dust28+.14*runoff+.16*(micro.r-.5)+.21*(id-.5)+detail*(.12*polish-.19*lip),.19,.9);
 `).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
 float h28=(micro.r*.33+micro.g*.18-gap*.38+lip*.13+bead*.23+rivet*.19)*detail;
 normal=normalize(normal-vec3(dFdx(h28),dFdy(h28),0.)*.83);
 `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
 metalnessFactor*=clamp(1.13-.49*dust28-.58*runoff-.34*plate28,.09,1.);
 `).replace('#include <opaque_fragment>',`
 vec3 bay=portPoint;
 float z=abs(bay.z);
 float inside=smoothstep(-.92,-.66,bay.x)*(1.-smoothstep(.44,.55,z));
 float pool=exp(-92.*pow(abs(mod(bay.x+.20,.36)-.18),2.));
 outgoingLight*=mix(vec3(.64,.69,.8),vec3(.06,.081,.15)+vec3(.105,.146,.26)*pool,inside);
 float strip=exp(-42.*abs(z-.124))+exp(-50.*abs(z-.406));
 outgoingLight+=vec3(.018,.087,.19)*strip*exp(-115.*abs(bay.y+.302))*(.2+.8*pool);
 // Warm reflected light under the catwalks and around the bearing.
 vec2 wall=vec2(z-.343,bay.y+.12);
 float amber=exp(-134.*dot(wall,wall))*inside*(.22+.78*pool);
 float radial=length(bay.xz);
 float bearing=exp(-190.*(radial-.147)*(radial-.147))*step(bay.y,-.087);
 outgoingLight+=vec3(.24,.092,.019)*(amber+.59*bearing)*(.25+diffuseColor.rgb);
 float topLight=(1.-smoothstep(.10,.18,radial))*smoothstep(-.28,-.17,bay.y)*(1.-smoothstep(.08,.2,bay.y));
 outgoingLight+=topLight*(.42+.58*abs(normal.y))*vec3(.59,.71,.96)*diffuseColor.rgb;
 float reflected=exp(-92.*abs(z-.31))*exp(-16.*abs(bay.y+.27));
 outgoingLight+=vec3(.29,.11,.027)*reflected*inside*pool;
 float occlusion=1.-.52*inside*exp(-65.*abs(bay.y+.295))*smoothstep(.21,.39,z);
 float patina=serial(floor(q*vec2(48.,11.)));
 outgoingLight*=occlusion*(.95+.09*patina);
 // Local mirror projections of the work strips on the polished aisle.
 vec3 indirect=texture2D(bounce,(bay.xz+vec2(1.8,.55))/vec2(2.55,1.1),1.25).rgb;
 indirect=mix(vec3(.214),indirect,.69);
 float pavement=up28*(1.-smoothstep(.022,.061,abs(bay.y+.307)));
 vec3 ray28=normalize((cameraPosition-origin)*unit-bay);
 vec2 reflection=bay.xz-ray28.xz*.55/max(.12,abs(ray28.y));
 float streak=abs(mod(reflection.x+.2,.36)-.18);
 float lobe=exp(-19.*abs(abs(reflection.y)-.3)-7.*streak);
 float fresnel28=pow(1.-abs(ray28.y),3.);
 vec3 deck28=(indirect-.22)*(.16+.48*diffuseColor.rgb);
 deck28+=vec3(.79,.66,.54)*lobe*(.12+.37*fresnel28)*(.3+micro.r);
 outgoingLight=mix(outgoingLight,max(vec3(.002),outgoingLight*(.3+2.7*indirect)+deck28),pavement);
 outgoingLight*=1.-.52*exp(-37.*radial*radial)*pavement;
 outgoingLight+=mist(bay);
 outgoingLight+=vec3(.002)*(serial(gl_FragCoord.xy)-.5);
 #include <opaque_fragment>`)
 }
 }
 const rock=new T.SphereGeometry(1,64,40)
 const marble=new T.ShaderMaterial({uniforms:{cloud30:mineral},vertexShader:`
 varying vec3 n;
 void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 uniform sampler2D cloud30;varying vec3 n;
 void main(){
 vec3 v=normalize(n);
 float lat=v.y+.038*sin(v.z*7.+v.x*3.)+.014*sin(22.*v.x+v.z*19.);
 float curl=lat+.012*sin(47.*v.z+sin(62.*v.x)+lat*95.)+.004*sin(179.*v.z+lat*354.);
 float bands=.37+.13*sin(curl*48.)+.16*sin(lat*17.+3.)+.056*sin(curl*207.)+.041*sin(curl*481.);
 vec2 lane=vec2(atan(v.z,v.x)/6.283185,curl);
 vec2 swirl=texture2D(cloud30,lane*vec2(2.,.42)).rg-.5;
 bands+=.18*swirl.x+.24*(texture2D(cloud30,lane*vec2(4.,2.)+.013*swirl).r-.5);
 float phase=smoothstep(-.10,.54,dot(v,normalize(vec3(.48,.82,-.37))));
 vec3 c=mix(vec3(.025,.046,.09),mix(vec3(.026,.079,.13),vec3(.45,.61,.8),bands),phase);
 gl_FragColor=vec4(c,1.);
 }`})
 const haze=new T.Mesh(rock,new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
  vertexShader:`varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=dot(normalize(normalMatrix*normal),normalize(p.xyz));gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying float edge;void main(){gl_FragColor=vec4(.19,.59,1.,.62*exp(-abs(edge-.185)*14.));}`
 }))
 haze.scale.setScalar(1.018);planet.add(haze)
 const globe=new T.Mesh(rock,marble);planet.add(globe)
 const rings=new T.Mesh(new T.RingGeometry(1.16,1.69,112),new T.ShaderMaterial({
  transparent:true,side:T.DoubleSide,depthWrite:false,
  vertexShader:`varying vec2 plane;void main(){plane=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 plane;void main(){
   float d=length(plane);
   float bands=.24+.072*sin(130.*d)+.075*sin(418.*d)+.042*sin(841.*d);
   float gap=smoothstep(.011,.022,abs(d-1.42))*smoothstep(.001,.005,abs(d-1.52));
   gl_FragColor=vec4(.52,.7,.95,bands*gap*smoothstep(1.16,1.29,d)*(1.-smoothstep(1.56,1.69,d)));
  }`
 }))
 rings.rotation.x=1.29;rings.rotation.y=.23;planet.add(rings)
 const slice=new T.Plane()
 const components={}
 function tint(){
 site=pick.selectedIndex
 mats.forEach((m,i)=>m.color.set(sites[site][i]))
 fogHue.value.set([0x8299bd,0xb7352c,0xf4bc75,0xddeaff,0x7894ac][site])
 for(const g of Object.values(components)){
 const c=g.attributes.color,color=new T.Color()
 g.userData.indices.forEach((k,i)=>{
 color.set(sites[site][k])
 for(let v=0;v<3;v++)c.setXYZ(3*i+v,color.r,color.g,color.b)
 })
 c.needsUpdate=true
 }
 current='';request()
 }
 pick.onchange=tint
 for(const mat of [...mats,metal])mat.clippingPlanes=[slice]
 let lift,stopHeight,fitted,current='',scale=1,doors=[],arms=[],shuttles=[],beacons=[],index=0
 tint()
 const anchor=new T.Vector3(),eye=new T.Vector3()
 fetch(new URL('port.json?v=27',import.meta.url)).then(r=>r.json()).then(data=>{
 for(const [key,a] of Object.entries(data)){
 const g=new T.BufferGeometry(),p=[],c=[];g.userData.indices=[]
 for(let i=0;i<a.length;i+=10){
 g.userData.indices.push(a[i]);p.push(...a.slice(i+1,i+10));const color=new T.Color(palette[a[i]])
 for(let j=0;j<3;j++)c.push(...color.toArray())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();components[key]=g
 }
 tint()
 }).catch(()=>{canvas.dataset.portFallback='true'})
 function rebuild(length,kind){
 for(const child of station.children)child.dispose?.()
 station.clear();traffic=[];elevators=[];crew=[];cranes=[];arms=[];doors=[];shuttles=[];beacons=[]
 index=kind==='tanker'?2:berths.findIndex(b=>length<=b[0])
 const [,B,label]=berths[index]
 const L=length/3.38
 scale=B/L;unit.value=1/scale
 station.scale.setScalar(scale)
 canvas.dataset.berth=label
 document.getElementById('berth').textContent=label+' · '+B+' m'
 const batches=new Map(),tmp=new T.Object3D()
 function add(k,x,y,z,w,h,d,roll=0,turn=0){
 if(!batches.has(k))batches.set(k,[])
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(roll,turn,0);tmp.updateMatrix()
 batches.get(k).push(tmp.matrix.clone())
 }
 function prop(k,x,y,z,s,a=0){if(components[k])add(k,x,y,z,s,s,s,0,a)}
 function moving(g,m,x,y,z,w,h=w,d=w){
 const o=new T.Mesh(g,m);o.scale.set(w,h,d);o.position.set(x,y,z);station.add(o);return o
 }
 // Cross-traffic flies behind the entrance, clear of the main approach.
 if(components.tug)for(let i=0;i<(mobile?3:6);i++){
 const tug=moving(components.tug,metal,0,0,0,Math.min(.018,2/B))
 tug.rotation.y=i%2?Math.PI/2:-Math.PI/2
 const pod=new T.Mesh(box,mats[1]);pod.position.set(-1,1.58,0);pod.scale.set(2.6,1.43,2.24);tug.add(pod)
 const tail=new T.Mesh(box,mats[4]);tail.position.set(-2.41,.7,0);tail.scale.set(.32,.33,1.91);tug.add(tail)
 traffic.push(tug)
 }
 // Apron, recessed guideway and runway markings
 const deck=-.314
 add(0,-.53,deck-.078,0,2.52,.14,1.09)
 for(let i=0;i<41;i++){
 let x=-1.73+i*.059
 for(let s of [-1,1]){
 add(1,x,deck,s*.29,.057,.014,.45)
 add(2,x,deck+.009,s*.162,.054,.005,.009)
 add(i%4?4:3,x,deck+.012,s*.124,.029,.006,.005)
 add(3,x,deck+.009,s*.34,.021,.005,.012,0,s*.49)
 if(i%3===0)add(0,x,deck+.015,s*.406,.148,.026,.076)
 if(i%2===0)add(4,x,deck+.03,s*.406,.073,.004,.004)
 }}
 for(let side of [-1,1]){
 // Enclosed ships pass through a pair of retracting blast doors.
 if(index<2&&site!==4){
 const door=moving(box,mats[1],-.73,.04,0,.048,.73,.495)
 const rail=new T.Mesh(box,mats[4]);rail.scale.set(1.1,.88,.009);rail.position.z=-side*.48;door.add(rail)
 for(let row=0;row<5;row++){
  const p=new T.Mesh(box,mats[row%2?0:2]);door.add(p);p.scale.set(.36,.165,.041);p.position.set(-.63,(row-2)*.191,-side*.414)
  const light=new T.Mesh(box,mats[3]);door.add(light);light.scale.set(.4,.055,.039);light.position.set(-.84,(row-2)*.191,-side*.414)
 }
 for(let j=0;j<3;j++){
 const plate=new T.Mesh(box,mats[j===0?3:0]);door.add(plate)
 plate.scale.set(.43,.977,.043);plate.position.set(-.67,0,-side*(.303-j*.074))
 }
 doors.push({door,side})
 add(0,0,.447,0,1.57,.086,1.08)
 add(1,0,.066,.552*side,1.54,.8,.075)
 add(1,.75,.054,0,.07,.8,1.1)
 }
 if(index<2&&site!==4){
 // Armoured service lock at the end of the guideway.
 add(0,.69,.02,side*.174,.055,.576,.344)
 for(let row=0;row<6;row++){
 const y=-.204+row*.09
 add(1,.659,y,side*.158,.014,.083,.30)
 add(0,.646,y,side*.16,.014,.056,.245)
 for(let j=0;j<4;j++)add(1,.637,y-.019+j*.013,side*.16,.01,.006,.218)
 add(row===4?5:3,.638,y,side*.026,.018,.024,.011)
 }
 for(let j=0;j<2;j++){
 add(2,.637,.018,side*(.316+.039*j),.043,.56,.024)
 for(let k=0;k<6;k++)add(0,.627,-.21+k*.09,side*(.316+.039*j),.062,.019,.032)
 }
 for(let j=0;j<7;j++){
 add(1,.64,.303,side*(.024+j*.048),.099,.067,.042)
 add(j%3?3:4,.586,.306,side*(.024+j*.048),.009,.008,.032)
 }
 }
 // Cantilevered side docks with tanks, plated spine and amber counterweights
 add(0,-.27,-.245,side*.73,2.13,.37,.53)
 for(let j=0;j<11;j++){
 let x=j*.18-1.22
 add(1,x,-.054,side*.73,.166,.067,.46)
 add(0,x,.006,side*.75,.151,.078,.28)
 for(let l=0;l<5;l++)add(l===1?3:2,x,.052,side*(.66+l*.046),.131,.013,.024)
 add(4,x,-.13,side*1.003,.097,.012,.008)
 }
 for(let i=0;i<9;i++){
 const x=-.74+i*.18
 add(1,x,.04,.5*side,.045,.78,.063)
 add(3,x,.26,.458*side,.048,.041,.025)
 add(4,x,.04,.463*side,.012,.25,.016)
 if(index<3||i%4===0){
 add(2,x,.34,.408*side,.047,.061,.266,side*.74)
 add(4,x,.305,.38*side,.027,.009,.124,side*.74)
 if(index<2||i%4===0)add(1,x,.433,.155*side,.055,.061,.351)
 }
 prop('rib',x,.031,side*.45,.042,side<0?Math.PI:0)
 }
 for(let i=0;i<6;i++){
 const x=-.55+i*.19
 add(0,x,-.184,side*.406,.18,.091,.106)
 for(let j=0;j<8;j++)add(4,x+j*.019-.074,-.162,side*.351,.01,.009,.004)
 add(3,x,-.133,side*.39,.167,.006,.006)
 }
 // The workers and tugs retain their size across all berths.
 for(let i=0;i<22;i++)prop('crew',-.52+i*.045,-.137,side*(.382+.012*Math.sin(i*37)),1/B,i*.81)
 if(components.tug)shuttles.push({m:moving(components.tug,metal,0,deck+.008,.224*side,1/B),side})
 for(let i=0;i<3;i++){
 const x=(i-1)*.245
 const width=Math.min(.024,.146/scale)
 const arm=moving(box,mats[3],x,-.12,.36*side,width,width,.2)
 const rod=new T.Mesh(box,mats[2]);arm.add(rod);rod.scale.set(.55,.65,.79);rod.position.z=-side*.62
 // Black guide collars, paired hydraulic rams and toothed clamp.
 for(const j of [-1,1]){
 const tube=new T.Mesh(box,mats[2]);arm.add(tube);tube.scale.set(.18,.22,.93);tube.position.set(j*.55,0,.03*side)
 const claw=new T.Mesh(box,mats[3]);arm.add(claw);claw.scale.set(.15,.83,.09);claw.position.set(j*.62,.3,-side*1.04)
 }
 for(let j=0;j<4;j++){
 const ring=new T.Mesh(box,mats[j===2?4:0]);arm.add(ring);ring.scale.set(1.11,1.08,.035);ring.position.z=side*(.4-j*.26)
 }
 if(components.shoe){
 const shoe=new T.Mesh(components.shoe,metal)
 shoe.position.z=-side*.86;arm.add(shoe)
 shoe.rotation.y=side<0?Math.PI:0
 arm.userData.shoe=shoe
 }
 const pad=new T.Mesh(box,mats[0]);arm.add(pad);pad.scale.set(1.6,1.5,.15);pad.position.z=-side*.99
 const boom=components.boom?moving(components.boom,metal,x,0,0,width*1.6):null
 arms.push({arm,side,i,boom})
 prop('motor',x,deck,.35*side,.04,side*1.57)
 }
 for(let i=0;i<4;i++){
 let x=-1.64+i*.224
 add(1,x,deck+.08,.45*side,.036,.16,.03)
 beacons.push(moving(box,mats[5],x,deck+.164,side*.45,.022,.016,.018))
 }
 }
 // Telescoping cradle and a segmented outer service ring.
 prop('jack',0,deck+.01,0,.033)
 lift=components.cradle?moving(components.cradle,metal,0,deck+.082,0,.033):null
 if(index<3&&site!==4){
 for(let i=0;i<80;i++){
 const a=i*Math.PI/40
 const rim=(k,r,y,w,h,d)=>add(k,-.76+r*Math.sin(a),y,r*Math.cos(a),w,h,d,0,a)
 if(Math.sin(a)<0&&Math.abs(Math.cos(a))<.43)continue
 rim(0,1.22,-.406,.098,.195,.19)
 rim(1,1.235,-.302,.096,.042,.149)
 rim(2,1.293,-.274,.099,.017,.024)
 rim(0,1.235,-.275,.076,.018,.065)
 if(i%5===0){
 rim(3,1.317,-.396,.061,.194,.034)
 rim(6,1.235,-.26,.051,.011,.036)
 rim(1,1.073,-.408,.074,.108,.323)
 }
 }
 }
 for(const s of [-1,1]){
 // Twin mooring outriggers and service traffic.
 if(index<3&&site!==4){
 add(0,-1.524,-.271,s*.738,.351,.241,.494)
 add(1,-1.52,-.154,s*.738,.369,.052,.514)
 add(3,-1.707,-.16,s*.738,.012,.026,.478)
 prop('jack',-1.511,-.133,s*.734,.031)
 // Supply pods with paired umbilicals, anchor teeth and landing beacons.
 add(0,-1.511,-.036,s*.734,.252,.038,.129)
 add(2,-1.487,-.007,s*.734,.165,.029,.109)
 for(let j=0;j<6;j++){
 const x=-1.613+j*.039
 add(1,x,.015,s*.734,.031,.023,.128)
 add(3,x,.022,s*.784,.022,.021,.017)
 }
 for(let d of [-1,1]){
 add(2,-1.516,-.029,s*.734+d*.077,.228,.018,.021)
 add(0,-1.595,-.029,s*.734+d*.077,.037,.036,.038)
 add(4,-1.618,-.029,s*.734+d*.077,.009,.014,.021)
 add(3,-1.61,-.116,s*.734+d*.13,.14,.012,.02)
 }
 add(0,-1.805,-.409,s*.598,.122,.216,.135)
 for(let j=0;j<5;j++)add(j===1?6:1,-1.872,-.342-j*.033,s*.598,.016,.018,.111)
 add(1,-1.829,-.293,s*.59,.101,.027,.161)
 for(let j=0;j<4;j++){
 const z=s*(.555+j*.122)
 add(0,-1.703,-.266,z,.029,.127,.106)
 for(let k=0;k<5;k++)add(k===1?6:1,-1.725,-.216-k*.021,z,.024,.009,.089)
 }
 prop('walkway',-1.532,-.112,s*.922,.044)
 }
 for(let j=0;j<6;j++){
 const x=-.51+j*.188
 prop('walkway',x,-.135,s*.325,.0235)
 if(j%2===0)prop('tug',x,-.126,s*.367,1/B,s*1.57)
 add(0,x,-.095,s*.43,.095,.055,.042)
 add(6,x,-.088,s*.406,.062,.007,.004)
 }
 // Chamfered keel braces and two rows of inset approach lamps.
 if(index<3)for(let i=0;i<5;i++){
 const x=-.74+i*.36
 if(i===2)continue // clearance beside central ram
 add(1,x,-.243,s*.329,.124,.054,.235,-s*.75)
 add(0,x,-.222,s*.311,.111,.024,.19,-s*.75)
 for(let j=-3;j<=3;j++)add(4,x,-.211+j*.018,s*(.299+j*.019),.048,.008,.015,-s*.75)
 }
 }
 if(index<2&&site!==4){
 for(let j=0;j<7;j++){
 const x=-.62+j*.19
 add(1,x,.389,0,.17,.061,.51)
 add(0,x,.352,0,.124,.017,.406)
 for(let k=-2;k<=2;k++)add(2,x+k*.023,.341,0,.009,.008,.367)
 for(const s of [-1,1]){
 add(3,x,.347,s*.215,.142,.024,.026)
 add(4,x,.332,s*.215,.089,.006,.008)
 }
 }
 }
 // Recessed turntable, radial locks and sector markings.
 for(let i=0;i<48;i++){
 const a=i*Math.PI/24
 const sector=(k,r,y,w,h,d)=>add(k,r*Math.sin(a),deck+y,r*Math.cos(a),w,h,d,0,a)
 sector(0,.224,.017,.030,.021,.081)
 sector(1,.224,.032,.028,.009,.061)
 sector(i%6?2:3,.248,.037,.026,.004,.006)
 if(i%3===0){
 sector(4,.203,.038,.019,.004,.004)
 sector(0,.27,.024,.021,.032,.045)
 sector(3,.271,.041,.013,.004,.023)
 }
 }
 for(const s of [-1,1]){
 for(let i=0;i<5;i++){
 const x=-.74+i*.36
 if(index<3||i%2===0){
 add(1,x,.354,s*.327,.095,.138,.074)
 add(0,x,.304,s*.323,.129,.054,.124,s*.74)
 add(1,x,.285,s*.302,.122,.012,.102,s*.74)
 for(let j=-2;j<=2;j++)add(4,x+.022*j,.276,s*.293,.012,.006,.064,s*.74)
 }
 }
 for(let i=0;i<4;i++){
 prop('accumulator',-.55+.36*i,.051,s*.46,.034,s>0?0:Math.PI)
 prop('accumulator',-1.397,-.172,s*(.572+i*.118),.029,Math.PI/2)
 }
 for(let j=0;j<13;j++){
 const x=-1.24+j*.145
 add(1,x,-.246,s*1.004,.132,.224,.046)
 add(0,x,-.24,s*1.031,.109,.19,.018)
 for(let k=0;k<6;k++)add(k===1?3:1,x,-.16-k*.03,s*1.048,.101,.012,.026)
 }
 }
 // Service soffit and stacked octagonal pressure seals at the threshold.
 if(index<3&&site!==4){
 for(const s of [-1,1]){
 for(let j=0;j<3;j++){
 let x=-.82+j*.046
 for(let k=0;k<5;k++){
 const [y,z,w,d,a]=[[.04,.45,.33,.079,0],[.295,.355,.27,.079,-.785],[-.215,.355,.27,.079,.785],[.39,.13,.079,.26,0],[-.31,.13,.079,.26,0]][k]
 add([1,3,0][j],x,y,s*z,.048,w,d,s*a)
 if(j===0){
 add(3,x-.026,y,s*z,.005,k<3?w:.014,k<3?.014:d,s*a)
 for(let n=-4;n<=4;n++){
 const u=n*.026
 add(4,x-.03,y+(k<3?u*Math.cos(a):.022),s*(z+(k<3?u*Math.sin(a)+.022:u)),.006,k<3?.015:.009,k<3?.009:.015,s*a)
 }
 }
 }
 }
 for(let j=0;j<5;j++){
 const z=s*(.096+j*.084)
 add(1,-.825,.447,z,.071,.093,.076)
 add(j%2?3:2,-.862,.451,z,.014,.026,.067)
 }
 for(let j=0;j<4;j++){
 const y=-.231+j*.178
 add(1,-.814,y,.521*s,.132,.155,.091)
 add(0,-.896,y,.521*s,.043,.115,.076)
 for(let k=0;k<5;k++)add(k===0?3:2,-.92,y+.04-k*.021,.521*s,.009,.009,.062)
 }
 }
 }
 for(let s of [-1,1]){
 for(let j=0;j<7;j++){
 let z=s*(.55+j*.064)
 add(1,-1.34,-.16,z,.09,.282,.059)
 add(0,-1.393,-.16,z,.018,.245,.045)
 add(j%3===0?3:2,-1.411,-.169,z,.029,.141,.032)
 add(4,-1.43,-.082,z,.013,.008,.024)
 }
 for(let j=0;j<4;j++){
 const x=-1.24+j*.39
 add(1,x,.055,s*.932,.31,.16,.17)
 add(0,x,.12,s*.936,.34,.037,.19)
 add(2,x,.154,s*.936,.28,.021,.14)
 for(let k=0;k<5;k++)add(4,x-.136+k*.066,.118,s*.835,.039,.015,.006)
 if(j%2===0){
 add(0,x,.248,s*.94,.054,.21,.057)
 add(3,x,.347,s*.94,.083,.05,.077)
 add(2,x,.43,s*.94,.009,.181,.009)
 add(5,x,.527,s*.94,.013,.015,.013)
 }
 }
 for(let j=0;j<9;j++){
 const x=-1.68+j*.099
 add(2,x,deck+.016,.279*s,.083,.005,.006)
 add(3,x,deck+.016,.297*s,.053,.005,.015,0,s*.49)
 }
 }
 // Maintenance galleries, cable trays and paired navigation masts.
 for(const s of [-1,1]){
 for(let j=0;j<3;j++){
 const z=s*(.869+j*.061)
 add(2,-.63,.19,z,1.27,.009,.009)
 for(let i=0;i<11;i++)add(0,-1.23+i*.12,.174,z,.014,.045,.02)
 }
 for(let i=0;i<5;i++){
 const x=-1.05+i*.244
 add(1,x,.149,s*.76,.178,.168,.132)
 add(0,x,.228,s*.76,.191,.021,.148)
 for(let k=0;k<6;k++)add(k===4?3:2,x-.069+k*.028,.245,s*.76,.015,.018,.112)
 for(let k=0;k<3;k++)add(4,x-.099,.123+k*.018,s*.76,.004,.006,.087)
 }
 for(let i=0;i<3;i++){
 const z=s*(.56+.087*i)
 add(1,-.632,.342,z,.268,.195,.079)
 add(0,-.644,.442,z,.31,.022,.085)
 add(3,-.799,.35,z,.018,.029,.08)
 for(let j=0;j<5;j++)add(2,-.785,.416-j*.014,z,.017,.007,.062)
 add(2,-.68,.478,z,.029,.06,.034)
 add(1,-.68,.527,z,.009,.14+i*.055,.009)
 add(5,-.68,.597+i*.0275,z,.013,.012,.013)
 }
 }
 // Recessed windows and horizontal lighting galleries above the service deck.
 for(const s of [-1,1]){
 for(let j=0;j<3;j++){
 const y=.023+j*.084
 add(0,.01,y,s*.311,1.31,.068,.025)
 add(1,.01,y-.027,s*.294,1.31,.017,.024)
 for(let k=0;k<32;k++){
 const x=k*.04-.61
 if((k+j)%7<4)add((k+j)%5?6:2,x,y,s*.297,.018,.006,.003)
 }
 }
 for(let j=0;j<5;j++){
 const x=-.62+j*.30
 add(1,x,.116,s*.296,.033,.257,.034)
 add(2,x,.076,s*.276,.012,.14,.012)
 }
 }
 // Set-back facade with a continuous slit gallery behind raked armour.
 if(index<3&&site!==4){
 for(const s of [-1,1]){
 const count=site===3?7:5
 for(let i=0;i<count;i++){
 const z=s*(.624+i*.296),h=site===3?1.26-.055*i:site===1?1.04-.092*i:.79-.057*i
 add(0,-.372,h*.5-.275,z,.774,h,.3)
 for(let row=0;row<3;row++){
 const y=-.18+row*h*.34
 add(1,-.77,y,z,.098,h*.213,.291)
 add(2,-.81,y+.10*h,z,.036,.012,.287)
 for(let j=0;j<7;j++)if((i*3+j+row)%4)add(6,-.764,y+.153*h,z+j*.03-.09,.019,.006,.014)
 }
 if(components.bastion)add('bastion',-.847,-.299,z-.12*s,.088,h/7.6,site===3?.052:.071)
 if(site===1){
 add(0,-.91,h*.48-.26,z,.11,h,.12)
 add(5,-.969,h*.48-.26,z,.007,h*.75,.009)
 }
 if(site===3){
 add(2,-.75,h-.13,z,.127,.361,.129)
 add(4,-.819,h-.08,z,.004,.183,.017)
 }
 if(site===2)for(let k=0;k<6;k++)add(3,-.56,h-.18+k*.019,z,.43-k*.045,.019,.263)
 }
 add(0,-.08,-.28,s*2.08,.7,.278,2.1)
 for(let i=0;i<14;i++){
 const z=s*(1.55+i*.115)
 add(1,-.211,-.125,z,.561,.034,.1)
 add(6,-.502,-.122,z,.012,.008,.077)
 }
 }
 }else{
 for(const s of [-1,1])for(let i=0;i<9;i++){
 const x=-1.24+i*.24
 add(0,x,.176,s*.664,.073,.864,.084)
 add(3,x,.605,s*.664,.106,.08,.113)
 add(6,x,.652,s*.664,.048,.019,.054)
 add(1,x,.385,s*.784,.042,.597,.049,-s*.54)
 add(1,x,.445,s*.609,.232,.021,.022)
 }
 }
 // Gantry rails, hoist carriage and variable length cables
 for(const s of [-1,1]){
 add(1,-.01,.285,s*.231,1.323,.041,.046)
 add(3,-.01,.275,s*.206,1.31,.009,.006)
 if(components.hoist){
 const hoist=moving(components.hoist,metal,.36,.25,s*.23,.026)
 const crate=moving(box,mats[3],.36,.171,s*.23,.074,.036,.059)
 const lines=[-1,1].map(j=>moving(box,mats[0],.36,.201,s*.23+j*.021,.003,.1,.003))
 cranes.push({hoist,crate,lines,s})
 }
 }
 // Triple outer collar with overlapping bevel plates and inset lights
 if(index<3&&site!==4)for(const s of [-1,1]){
 for(const [y,z,w,d,a] of [[.04,.45,.33,.079,0],[.295,.355,.27,.079,-.785],[-.215,.355,.27,.079,.785],[.39,.13,.079,.26,0],[-.31,.13,.079,.26,0]]){
 for(let j=0;j<3;j++){
 const u=.047+j*.032
 const yy=y+(a?-Math.sin(a):z<.2?Math.sign(y):0)*u,zz=z+(z<.2?0:Math.cos(a))*u
 add([2,3,1][j],-.854+j*.017,yy,s*zz,.077,z<.2?.034:w+u*.86,z<.2?d+.012:.034,s*a)
 }
 }
 }
 // Offset command island above the entrance
 if(index!==3&&site!==4){
 add(0,-.43,.523,0,.65,.165,.67)
 for(let i=0;i<6;i++){
 add(1,-.51+i*.029,.61+i*.035,0,.48-i*.046,.033,.46-i*.034)
 add(i%3?4:3,-.755+i*.052,.61+i*.035,0,.009,.01,.32-i*.03)
 }
 for(let i=0;i<7;i++)add(2,-.4,.84,(i-3)*.035,.007,.13+.07*Math.sin(i),.006)
 }
 // Recessed gallery ribs and elevated coolant mains
 for(const s of [-1,1]){
 for(let row=0;row<2;row++){
 const z=s*(.307+row*.012)
 for(let j=0;j<3;j++)add(j===1?3:2,0,-.085-row*.021+j*.006,z,1.31,.004,.004)
 for(let j=-7;j<=7;j++)add(0,j*.087,-.079-row*.021,z,.009,.023,.013)
 }
 if(site!==4&&index<2)for(let i=-2;i<=2;i++){
 const x=.296*i
 for(let k=0;k<8;k++){
 const a=(k+.5)*Math.PI/16
 add(k===0?3:1,x,.125+.216*Math.sin(a),s*(.071+.216*Math.cos(a)),.044,.045,.031,-s*a)
 add(2,x-.024,.125+.213*Math.sin(a),s*(.071+.213*Math.cos(a)),.008,.043,.017,-s*a)
 if(k%2===0)add(6,x,.125+.198*Math.sin(a),s*(.071+.198*Math.cos(a)),.021,.028,.004,-s*a)
 }
 add(1,x,.34,0,.045,.035,.15)
 }
 // Lift towers and enclosed landing galleries
 for(const x of [-.478,.476]){
 for(const j of [-1,1])add(2,x+j*.038,.042,s*.283,.006,.42,.009)
 const cage=moving(box,mats[1],x,-.11,s*.28,.064,.06,.044)
 const window=new T.Mesh(box,mats[6]);cage.add(window);window.position.z=-s*.51;window.scale.set(.84,.24,.05)
 elevators.push(cage)
 }
 if(index<3&&site!==4){
 for(let j=0;j<4;j++){
 const z=s*(.78+j*.296)
 for(let k=0;k<4;k++){
 const x=-.93+k*.047
 add(1,x,.37-j*.055+k*.012,z,.052,.082,.23)
 add(2,x,.416-j*.055+k*.012,z,.047,.009,.242)
 }
 for(let k=0;k<12;k++){
 const y=-.18+k*.041
 add(k%4?1:0,-.941,y,z,.092,.038,.209)
 if(k%4===0)for(let n=-3;n<=3;n++)add(n%3?6:2,-.99,y,z+n*.027,.006,.006,.015)
 }
 }
 }
 }
 for(const [k,list] of batches){
 const m=new T.InstancedMesh(components[k]||box,components[k]?metal:mats[k],list.length)
 list.forEach((v,i)=>m.setMatrixAt(i,v));station.add(m)
 if(k==='crew'){crew=[m,list];m.frustumCulled=false}
 }
 }
 // Contact points come from the ship in its rest pose, not the bay walls.
 function fit(points){
 // Keep the lift clear of fins crossing the bearing footprint.
 let keel=0
 for(let k=0;k<points.length;k+=10){
 if(Math.hypot(points[k],points[k+1])<.145*scale)keel=Math.min(keel,points[k+2]/scale)
 }
 stopHeight=Math.max(-.232,Math.min(-.109,keel-.073))
 for(const a of arms){
 let best=Infinity
 for(let k=0;k<points.length;k+=10){
 const x=points[k]/scale,y=points[k+2]/scale,z=-points[k+1]/scale
 if(z*a.side<=0)continue
 const cost=Math.abs(x-(a.i-1)*.86/scale)+Math.abs(y+.065)*.68-z*a.side*.59
 if(cost<best){best=cost;a.arm.position.x=x;a.end=new T.Vector3(x,y,z)}
 }
 }
 }
 const feed=new T.BufferAttribute(new Float32Array(6*24*3),3)
 const hoseGeo=new T.BufferGeometry();hoseGeo.setAttribute('position',feed)
 const hoses=new T.LineSegments(hoseGeo,new T.LineBasicMaterial({color:0x101018,clippingPlanes:[slice]}))
 hoses.frustumCulled=false;root.add(hoses)
 const dustCount=mobile?80:320
 const grains=new T.BufferGeometry(),grit=new Float32Array(3*dustCount)
 for(let i=0;i<grit.length;i++)grit[i]=Math.sin(i*482.41)*.32
 grains.setAttribute('position',new T.BufferAttribute(grit,3))
 const hues=new T.BufferAttribute(new Float32Array(grit.length),3)
 grains.setAttribute('color',hues)
 const motes=new T.Points(grains,new T.PointsMaterial({vertexColors:true,color:0xffe2bf,transparent:true,opacity:.43,depthWrite:false,blending:T.AdditiveBlending}))
 root.add(motes)
 const sparks=new Float32Array((mobile?28:82)*3),dust=new T.BufferGeometry()
 dust.setAttribute('position',new T.BufferAttribute(sparks,3))
 const shower=new T.Points(dust,new T.PointsMaterial({color:0xffb24e,size:.017,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 shower.frustumCulled=false;root.add(shower)
 // A moving pool of work light on the hull, strongest beneath each bank.
 const task=new T.PointLight(0xc9e3ff,0)
 root.add(task)
 const weld=new T.PointLight(0x5bddff,0,1.1);root.add(weld)
 const halo=document.createElement('canvas');halo.width=halo.height=64
 const c=halo.getContext('2d'),ramp=c.createRadialGradient(32,32,0,32,32,32)
 ramp.addColorStop(0,'#ffffff');ramp.addColorStop(.21,'#b5efff88');ramp.addColorStop(1,'#64b5ff00')
 c.fillStyle=ramp;c.fillRect(0,0,64,64)
 const beam=new T.SpriteMaterial({map:new T.CanvasTexture(halo),depthWrite:false,blending:T.AdditiveBlending})
 const arc=new T.Sprite(beam);root.add(arc);arc.scale.setScalar(.43)
 // Single draw for the soft bloom around lamps. Depth-test the emitter
 // centres and discard those on the removed side of the inspection cut.
 const lights=new T.BufferGeometry(),lamps=[]
 for(const s of [-1,1]){
 for(let i=0;i<5;i++)lamps.push(-.74+i*.36,.266,s*.29)
 for(let i=0;i<5;i++)if(i!==2)lamps.push(-.76+i*.36,-.194,s*.281)
 for(let i=0;i<8;i++)lamps.push(-1.68+i*.119,-.288,s*.124)
 for(let i=0;i<5;i++)lamps.push(-.86,-.14+i*.09,s*.45)
 }
 lights.setAttribute('position',new T.Float32BufferAttribute(lamps,3))
 const glow=new T.Points(lights,new T.PointsMaterial({map:beam.map,color:0x68baff,opacity:.57,depthWrite:false,transparent:true,blending:T.AdditiveBlending,clippingPlanes:[slice]}))
 root.add(glow)
 // Six short bursts of coolant from the locking ring, with soft edges.
 const steamGeo=new T.BufferGeometry()
 const steamP=new T.BufferAttribute(new Float32Array((mobile?24:60)*3),3)
 steamGeo.setAttribute('position',steamP)
 const steam=new T.Points(steamGeo,new T.PointsMaterial({map:beam.map,transparent:true,opacity:.08,blending:T.AdditiveBlending,depthWrite:false,color:0xbad7ff}))
 steam.frustumCulled=false;root.add(steam)
 const bots=[]
 for(let side of [-1,1]){
 const bot=new T.Group();root.add(bot);bots.push(bot)
 for(let [m,x,y,z,w,h,d] of [[3,0,0,0,.088,.064,.06],[0,0,0,.033,.062,.032,.01],[4,0,0,.04,.039,.017,.007],[2,-.057,0,0,.026,.098,.035],[2,.057,0,0,.026,.098,.035]]){
 const part=new T.Mesh(box,mats[m]);part.position.set(x,y,z);part.scale.set(w,h,d);bot.add(part)
 }
 }
 // Flexible fuel line from the starboard pump to the aft service shoe.
 const pipe=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,8),mats[0],18)
 const ferrules=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,10),mats[3],7)
 const pulse=new T.Mesh(new T.SphereGeometry(.027,10,6),mats[6])
 const guide=new T.Object3D(),axis28=new T.Vector3(0,1,0),delta28=new T.Vector3()
 const line28=new T.CubicBezierCurve3()
 root.add(pipe,ferrules,pulse)
 pipe.frustumCulled=ferrules.frustumCulled=false
 function refuel(t,lock){
 const end=arms.find(a=>a.side===1&&a.i===0)?.end
 const connected=!!end&&lock>.02
 pipe.visible=ferrules.visible=pulse.visible=connected
 if(!connected)return
 line28.v0.set(-.31,-.129,.32).multiplyScalar(scale)
 line28.v1.set(-.36,-.043,.31).multiplyScalar(scale)
 line28.v3.copy(end).multiplyScalar(scale).lerp(line28.v0,1-lock)
 line28.v2.copy(line28.v3);line28.v2.y-=.088*scale*lock;line28.v2.z+=.076*scale*lock
 const radius=Math.min(.025,.0038*scale)
 let from=line28.v0
 for(let j=0;j<18;j++){
 const to=line28.getPoint((j+1)/18)
 delta28.subVectors(to,from)
 const size=delta28.length()
 guide.quaternion.setFromUnitVectors(axis28,delta28.normalize())
 guide.position.lerpVectors(from,to,.5)
 guide.scale.set(radius,size*1.08,radius)
 guide.updateMatrix();pipe.setMatrixAt(j,guide.matrix)
 if(j%3===0||j===17){
 guide.scale.set(radius*1.38,j===17?.066:.032,radius*1.38)
 guide.updateMatrix();ferrules.setMatrixAt(j===17?6:j/3,guide.matrix)
 }
 from=to
 }
 pipe.instanceMatrix.needsUpdate=ferrules.instanceMatrix.needsUpdate=true
 pulse.position.copy(line28.getPoint((t*.54)%1))
 }
 function service(t,lock,working){
 refuel(t,lock)
 steam.visible=lock>.04&&working&&t%7<2.1
 if(steam.visible){
 steam.material.size=scale*.116
 steam.material.opacity=.108*Math.sin(Math.PI*(t%7)/2.1)
 for(let j=0;j<steamP.count;j++){
 const u=(t*.82+j*.381)%1,a=j*Math.PI/3
 steamP.setXYZ(j,scale*(.195*Math.cos(a)+u*.045*Math.sin(j)),scale*(-.26+.23*u),scale*.19*Math.sin(a))
 }
 steamP.needsUpdate=true
 }
 for(const [j,bot] of bots.entries()){
 bot.visible=lock>.86
 // Inspect aft drive and forward mount in alternating passes.
 const target=arms[j?5:0].end
 if(target){
 bot.position.copy(target).multiplyScalar(scale)
 bot.position.x+=.26*Math.sin(.93*t+j*3)
 bot.position.y+=.21+.115*Math.cos(t+j)
 bot.position.z+=(j?1:-1)*(.27+.13*Math.cos(t*.8))
 }
 bot.rotation.y=j?Math.PI:0
 }
 const a=arms[Math.floor(t*.65)%arms.length]
 shower.visible=!!(working&&a.end&&lock>.98&&t%1.54<.85)
 weld.intensity=shower.visible?.42+.28*Math.sin(t*84):0
 arc.visible=shower.visible
 if(!shower.visible)return
 shower.position.copy(a.end).multiplyScalar(scale)
 weld.position.copy(shower.position);weld.position.z+=a.side*.12;arc.position.copy(weld.position)
 for(let i=0;i<sparks.length;i+=3){
 let u=(t*3+i*.618)%1
 sparks[i]=.18*u*Math.sin(i*12)
 sparks[i+1]=u*.19*Math.cos(i)-.47*u*u
 sparks[i+2]=a.side*u*(.13+.16*Math.sin(i*.68))
 }
 dust.attributes.position.needsUpdate=true
 }
 let sequence=false
 const origin28=new T.Vector3(),homeEye=new T.Vector3()
 let state='approach',p=0,done=null,launch=0,start=0
 function finish(){
 const cb=done;done=null;sequence=false;outer.hide()
 if(state==='arriving'){state='berthed';p=1}
 if(state==='leaving'||state==='launch'){state='approach';p=0}
 canvas.dataset.phase=state
 document.getElementById('skipPort').hidden=true
 cb?.()
 }
 function transition(next,cb,instant){
 sequence=next==='orbital'&&!instant
 if(sequence)outer.prepare()
 state=next==='orbital'?'arriving':next;done=cb;launch=0;start=performance.now()
 canvas.dataset.phase=state
 document.getElementById('skipPort').hidden=instant
 if(instant)finish()
 request()
 }
 document.getElementById('skipPort').onclick=()=>{finish();request()}
 function update(camera,length,kind,t,mode,points,working){
 clock28.value=t
 root.visible=mode===5
 if(overview){camera.far=mode===5||mode===3?410:70;camera.near=.04;camera.updateProjectionMatrix();overview=false}
 if(!root.visible){outer.hide();return false}
 if(current!==kind){rebuild(length,kind);current=kind;fitted=null}
 if(fitted!==points){fit(points);fitted=points}
 const flying=state==='launch'
 const travel=(performance.now()-start)/1000
 const approach=sequence?smooth(.38,6.45,travel):1
 if(flying)launch=Math.min(1,travel/2.35)
 const inMotion=state==='arriving'||state==='leaving'
 if(inMotion){const step=Math.min(1,sequence?Math.max(0,travel-6.45)/7:travel/4.2);p=state==='arriving'?step:1-step}
 const glide=smooth(.04,.84,p),pan=smooth(.52,.96,p),lock=smooth(.81,1,p)
 const offset=1.89*(1-glide)
 sun.color.set(sites[site][7]);rim.color.set(sites[site][8])
 sun.position.set(-2,2.4,-3.6+glide*5)
 sun.intensity=6.9-4.65*glide;rim.intensity=1.84+glide*.74
 motes.position.set(offset*scale,-.095*scale*(1-glide),0);motes.scale.setScalar(scale)
 motes.rotation.x=t*.037;motes.material.size=.0045*scale
 motes.visible=glide>.67&&site!==4
 if(motes.visible){
  for(let i=0;i<dustCount;i++){
   const h=grit[3*i+1]*Math.cos(t*.037)-grit[3*i+2]*Math.sin(t*.037)
   const light=.16+2.6*Math.exp(-300*(h-.29*grit[3*i])**2)
   hues.setXYZ(i,light,.87*light,.33+.41*light)
  }
  hues.needsUpdate=true
 }
 if(lift)lift.position.y=-.232+(stopHeight+.232)*smooth(.75,.99,p)
 const pass=.5+.5*Math.cos((offset-.02)*Math.PI/.18)
 task.position.set((.14-.21*glide)*scale,.29*scale,-.054*scale)
 task.distance=.62*scale
 task.intensity=(.055+.29*pass)*scale*scale*smooth(.17,.48,p)
 station.position.set(offset*scale,-.095*scale*(1-glide),0)
 glow.position.copy(station.position);glow.scale.setScalar(scale)
 glow.material.size=.295*scale
 glow.visible=index<3&&!flying
 const open=(.62+.38*smooth(.07,.4,p))*(1-smooth(.91,1,p))
 doors.forEach(({door,side})=>door.position.z=side*(.25+.51*open))
 for(const {hoist,lines,crate,s} of cranes){
 const x=s*(.343+.087*Math.cos(t*.32+s))
 hoist.position.x=crate.position.x=x
 crate.position.y=.137+.043*Math.sin(t*.51+s)
 for(const line of lines){
 line.position.x=x;line.position.y=(.245+crate.position.y)/2;line.scale.y=.245-crate.position.y
 }
 }
 for(const {arm,side,end,i,boom} of arms){
 const lock=smooth(.74+i*.041,.912+i*.041,p)
 // The elbow moves away from the hull as the shoe descends.
 const py=-.061+lock*(i===1?.108:.161)
 const pz=side*(.376-lock*.082)
 const ey=-.078+(end?.y+.078||0)*lock
 const ez=side*(.346*(1-lock)+Math.abs(end?.z??.19)*lock)
 arm.position.set(arm.position.x,py+(ey-py)/3,pz+(ez-pz)/3)
 arm.scale.z=Math.hypot(ey-py,ez-pz)/1.49
 if(arm.userData.shoe)arm.userData.shoe.scale.set(.73,.73,.73*arm.scale.x/arm.scale.z)
 arm.rotation.x=side*Math.atan2(ey-py,Math.abs(ez-pz))
 if(boom){
 const dy=py+.141,dz=pz-.36*side
 boom.position.set(arm.position.x,-.141+dy*.5,side*.36+dz*.5)
 boom.scale.z=Math.hypot(dy,dz)/4
 boom.rotation.x=-Math.atan2(dy,dz)
 }
 const hose=(i+(side>0?3:0))*24
 for(let j=0;j<24;j++){
 const u=(Math.floor(j/2)+j%2)/12
 feed.setXYZ(hose+j,arm.position.x+.017,py+(ey-py)*u-.066*Math.sin(u*Math.PI),pz+(ez-pz)*u)
 }
 }
 hoses.visible=true;feed.needsUpdate=true
 hoses.scale.setScalar(scale);hoses.position.copy(station.position)
 service(t,lock,working)
 traffic.forEach((v,i)=>{
 const sign=i%2?-1:1
 v.position.set(-1.07-.09*(i%3),.65+.083*(i%3),sign*((t*.17+i*1.72)%6-3))
 v.visible=glide<.68&&!flying
 })
 elevators.forEach((c,j)=>c.position.y=.044+.132*Math.sin(t*.43+j*2.7))
 if(crew.length&&working){
 const [group,rest]=crew
 for(let i=0;i<rest.length;i+=3){
 const a=t*.58+i
 group.instanceMatrix.array[i*16+12]=rest[i].elements[12]+.082*Math.sin(a)
 group.instanceMatrix.array[i*16+13]=rest[i].elements[13]+.0007*Math.abs(Math.sin(t*7+i))
 }
 group.instanceMatrix.needsUpdate=true
 }
 for(const {m,side} of shuttles)m.position.x=side*Math.sin(t*.33)*.46-.31
 beacons.forEach((m,i)=>m.visible=Math.sin(4*t+i*.82)>.1)
 const portrait=Math.min(1,camera.aspect)
 const r=scale*(2.58-1.63*smooth(0,.48,p)+1.03*(1-portrait)*(1-glide))
 const angle=(.021+.075*portrait)*(1-smooth(0,.48,p))+.035*Math.sin(t*.32)*(1-glide)
 eye.set(-r*Math.cos(angle),r*(.169-.098*glide),r*Math.sin(angle))
 anchor.set((.065+.465*portrait)*offset*scale,-(.147+.25*(1-portrait))*scale*(1-glide),0)
 if(pan<1){
 // Continuous turn around the keel, without cutting through the hull.
 const distance=r+(camera.position.length()-r)*pan
 const yaw=angle+(Math.atan2(camera.position.z,-camera.position.x)-angle)*pan
 camera.position.set(-distance*Math.cos(yaw),eye.y+(camera.position.y-eye.y)*pan,distance*Math.sin(yaw))
 camera.lookAt(anchor.multiplyScalar(1-pan))
 }
 planet.scale.setScalar(3.92*scale);planet.position.set(9*scale,-6.67*scale,-7.12*scale)
 slice.normal.copy(camera.position).normalize().negate()
 slice.constant=scale*(8.-(7.69+.14*(1-portrait))*smooth(.37,.59,p))
 if(approach<1){
  homeEye.copy(camera.position)
  outer.frame(camera,3.38/length,station,t)
  const focus=outer.focus.clone().lerp(anchor,approach)
  const dist=camera.position.distanceTo(outer.focus)
  const d=dist*Math.pow(homeEye.distanceTo(anchor)/dist,approach)
  camera.position.sub(outer.focus).normalize().lerp(homeEye.sub(anchor).normalize(),approach).normalize().multiplyScalar(d).add(focus)
  camera.near=Math.max(.04,d*.002)
  camera.far=Math.max(410,d*5)
  camera.updateProjectionMatrix();camera.lookAt(focus)
  overview=true
 }else if(state!=='approach'||!document.getElementById('quays').selectedIndex)outer.hide()
 else overview=outer.frame(camera,3.38/length,station,t,photo.progress)
 planet.visible=!overview
 if(overview)slice.constant=scale*100
 if(overview)outer.tour.update(t,photo.guided,outer.ready,camera,station.position,3.38/length)
 if(photo.open&&!photo.guided){
  photo.frame(camera,overview?outer.focus:state==='berthed'?origin28:anchor)
  slice.normal.copy(camera.position).normalize().negate()
 }
 if(flying){
  hoses.visible=false
  station.position.x-=scale*4*launch*launch
  station.position.y-=scale*1.87*smooth(0,.52,launch)
  camera.position.z*=1-launch
  camera.lookAt(0,0,0)
 }
 if(flying&&launch===1||inMotion&&(p===0||p===1))finish()
 return inMotion||flying||(photo.guided&&outer.tour.moving)
 }
 return {update,get distance(){return photo.guided?outer.tour.focus:0},after:photo.after,get exposure(){return overview?1:1.04-.25*smooth(.25,.5,p)+.19*smooth(.51,.91,p)},transition,finish,get thrust(){return state==='launch'?launch*.89:state==='arriving'?.32*(1-smooth(.22,.65,p)):0},get braking(){return state==='arriving'?smooth(.43,.64,p)*(1-smooth(.66,.8,p)):0},reset(){sequence=false;outer.hide();state='approach';p=0;done=null;root.visible=false;document.getElementById('skipPort').hidden=true}}
}
