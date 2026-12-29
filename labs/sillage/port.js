// Port Nacre. The moving frame keeps the ship at the world origin.
const berths=[
 [70,98,'Baie intérieure'],[145,198,'Hangar industriel'],
 [420,550,'Cale sèche'],[Infinity,1050,'Chantier extérieur']
]
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function createPort(T,world,canvas,request,mobile){
 const root=new T.Group(),station=new T.Group(),planet=new T.Group()
 root.add(station,planet);world.add(root);root.visible=false
 const box=new T.BoxGeometry(),palette=[0x182439,0x405775,0x8195a5,0xf18a20,0x95edff,0xff481c,0xffba57]
 const mats=palette.map((color,i)=>i<4?new T.MeshStandardMaterial({color,roughness:.48,metalness:.59}):new T.MeshBasicMaterial({color,toneMapped:false}))
 // Stable local coordinates on moving doors and on repeating hull modules.
 const origin={value:station.position},unit={value:1}
 const metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.61,roughness:.42})
 for(const mat of [...mats.slice(0,4),metal]){
 mat.onBeforeCompile=shader=>{
 Object.assign(shader.uniforms,{origin,unit})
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
 uniform vec3 origin;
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
   shaft+=exp(-aperture/(.004+.044*h*h))*(.22-.21*h);
   sum+=.004+exp(-dot(cone,cone))*max(.0,.44-.53*h);
   pt+=delta;
  }
  return (vec3(.10,.24,.71)*sum+vec3(.58,.68,1.)*shaft)*length(delta);
 }
 float serial(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 axis=abs(cross(dFdx(fixture),dFdy(fixture)));
 vec2 q=axis.x>max(axis.y,axis.z)?fixture.zy:axis.y>axis.z?fixture.xz:fixture.xy;
 q*=vec2(6.,10.);
 vec2 cell=floor(q);
 float id=serial(cell);
 vec2 f=fract(q),aa=clamp(fwidth(q),.002,.45);
 vec2 border=min(f,1.-f);
 float seam=min(border.x,border.y);
 float blur=max(aa.x,aa.y);
 float gap=1.-smoothstep(.0,.008+blur*.65,seam);
 float lip=1.-smoothstep(.0,.01+blur*.45,abs(seam-.018));
 float wear=serial(floor(q*vec2(84.,127.)));
 float polish=serial(floor(q*vec2(14.,180.)));
 float rivet=1.-smoothstep(.007,.012+blur,length((border-vec2(.045,.065))*vec2(1.,.6)));
 float detail=1.-smoothstep(.04,.23,blur);
 diffuseColor.rgb*=(.68+.37*id+.18*(polish-.5)*detail)*(1.-.7*gap);
 diffuseColor.rgb+=detail*vec3(.074,.073,.071)*(rivet+lip*wear);
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor=clamp(roughnessFactor+.21*(id-.5)+detail*(.12*polish-.19*lip),.19,.9);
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
 outgoingLight+=mist(bay);
 #include <opaque_fragment>`)
 }
 }
 const rock=new T.SphereGeometry(1,64,40)
 const marble=new T.ShaderMaterial({vertexShader:`
 varying vec3 n;
 void main(){n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
 `,fragmentShader:`
 varying vec3 n;
 void main(){
 vec3 v=normalize(n);
 float lat=v.y+.038*sin(v.z*7.+v.x*3.)+.014*sin(22.*v.x+v.z*19.);
 float curl=lat+.012*sin(47.*v.z+sin(62.*v.x)+lat*95.)+.004*sin(179.*v.z+lat*354.);
 float bands=.37+.13*sin(curl*48.)+.16*sin(lat*17.+3.)+.056*sin(curl*207.)+.041*sin(curl*481.);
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
   float gap=smoothstep(.011,.022,abs(d-1.42));
   gl_FragColor=vec4(.52,.7,.95,bands*gap*smoothstep(1.16,1.29,d)*(1.-smoothstep(1.56,1.69,d)));
  }`
 }))
 rings.rotation.x=1.29;rings.rotation.y=.23;planet.add(rings)
 const slice=new T.Plane()
 const components={}
 for(const mat of [...mats,metal])mat.clippingPlanes=[slice]
 let lift,stopHeight,fitted,current='',scale=1,doors=[],arms=[],shuttles=[],beacons=[],index=0
 const anchor=new T.Vector3(),eye=new T.Vector3()
 fetch(new URL('port.json?v=3',import.meta.url)).then(r=>r.json()).then(data=>{
 for(const [key,a] of Object.entries(data)){
 const g=new T.BufferGeometry(),p=[],c=[]
 for(let i=0;i<a.length;i+=10){
 p.push(...a.slice(i+1,i+10));const color=new T.Color(palette[a[i]])
 for(let j=0;j<3;j++)c.push(...color.toArray())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();components[key]=g
 }
 current='';request()
 }).catch(()=>{canvas.dataset.portFallback='true'})
 function rebuild(length,kind){
 for(const child of station.children)child.dispose?.()
 station.clear();arms=[];doors=[];shuttles=[];beacons=[]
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
 if(index<2){
 const door=moving(box,mats[1],-.73,.04,0,.048,.73,.495)
 const rail=new T.Mesh(box,mats[4]);rail.scale.set(1.1,.88,.009);rail.position.z=-side*.48;door.add(rail)
 for(let row=0;row<5;row++){
  const p=new T.Mesh(box,mats[row%2?0:2]);door.add(p);p.scale.set(.36,.165,.041);p.position.set(-.63,(row-2)*.191,-side*.414)
  const light=new T.Mesh(box,mats[3]);door.add(light);light.scale.set(.4,.055,.039);light.position.set(-.84,(row-2)*.191,-side*.414)
 }
 doors.push({door,side})
 add(0,0,.447,0,1.57,.086,1.08)
 add(1,0,.066,.552*side,1.54,.8,.075)
 add(1,.75,.054,0,.07,.8,1.1)
 }
 if(index<2){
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
 const width=Math.min(.026,.11/scale)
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
 arms.push({arm,side,i})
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
 if(index<3){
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
 if(index<3){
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
 if(index<2){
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
 if(index<3){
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
 // Offset command island above the entrance
 if(index!==3){
 add(0,-.43,.523,0,.65,.165,.67)
 for(let i=0;i<6;i++){
 add(1,-.51+i*.029,.61+i*.035,0,.48-i*.046,.033,.46-i*.034)
 add(i%3?4:3,-.755+i*.052,.61+i*.035,0,.009,.01,.32-i*.03)
 }
 for(let i=0;i<7;i++)add(2,-.4,.84,(i-3)*.035,.007,.13+.07*Math.sin(i),.006)
 }
 for(const [k,list] of batches){
 const m=new T.InstancedMesh(components[k]||box,components[k]?metal:mats[k],list.length)
 list.forEach((v,i)=>m.setMatrixAt(i,v));station.add(m)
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
 const bots=[]
 for(let side of [-1,1]){
 const bot=new T.Group();root.add(bot);bots.push(bot)
 for(let [m,x,y,z,w,h,d] of [[3,0,0,0,.088,.064,.06],[0,0,0,.033,.062,.032,.01],[4,0,0,.04,.039,.017,.007],[2,-.057,0,0,.026,.098,.035],[2,.057,0,0,.026,.098,.035]]){
 const part=new T.Mesh(box,mats[m]);part.position.set(x,y,z);part.scale.set(w,h,d);bot.add(part)
 }
 }
 function service(t,lock,working){
 for(const [j,bot] of bots.entries()){
 bot.visible=lock>.86
 bot.position.set(1.23*Math.sin(.53*t+j*3),.65+.13*Math.cos(t+j),(.93+.08*Math.cos(t*.8))*(j?1:-1))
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
 let state='approach',p=0,done=null,launch=0,start=0
 function finish(){
 const cb=done;done=null
 if(state==='arriving'){state='berthed';p=1}
 if(state==='leaving'||state==='launch'){state='approach';p=0}
 canvas.dataset.phase=state
 document.getElementById('skipPort').hidden=true
 cb?.()
 }
 function transition(next,cb,instant){
 state=next;done=cb;launch=0;start=performance.now()
 canvas.dataset.phase=state
 document.getElementById('skipPort').hidden=instant
 if(instant)finish()
 request()
 }
 document.getElementById('skipPort').onclick=()=>{finish();request()}
 function update(camera,length,kind,t,mode,points,working){
 root.visible=mode===5
 if(!root.visible)return false
 if(current!==kind){rebuild(length,kind);current=kind;fitted=null}
 if(fitted!==points){fit(points);fitted=points}
 const flying=state==='launch'
 const travel=(performance.now()-start)/1000
 if(flying)launch=Math.min(1,travel/2.35)
 const inMotion=state==='arriving'||state==='leaving'
 if(inMotion){const step=Math.min(1,travel/4.2);p=state==='arriving'?step:1-step}
 const glide=smooth(.04,.84,p),pan=smooth(.56,1,p),lock=smooth(.81,1,p)
 const offset=1.89*(1-glide)
 if(lift)lift.position.y=-.232+(stopHeight+.232)*smooth(.75,.99,p)
 const pass=.5+.5*Math.cos((offset-.02)*Math.PI/.18)
 task.position.set((.14-.21*glide)*scale,.29*scale,-.054*scale)
 task.distance=.62*scale
 task.intensity=(.055+.29*pass)*scale*scale*smooth(.17,.48,p)
 station.position.set(offset*scale,-.095*scale*(1-glide),0)
 glow.position.copy(station.position);glow.scale.setScalar(scale)
 glow.material.size=.295*scale
 glow.visible=index<3&&!flying
 const open=(.37+.63*smooth(.07,.4,p))*(1-smooth(.91,1,p))
 doors.forEach(({door,side})=>door.position.z=side*(.25+.51*open))
 for(const {arm,side,end} of arms){
 const reach=(.46-(end?Math.abs(end.z):.27))*lock+.06*(1-lock)
 const rise=((end?.y??0)+.12)*lock
 arm.position.set(arm.position.x,-.12+rise*.33,side*(.46-reach*.33))
 arm.scale.z=Math.hypot(reach,rise)/1.32
 if(arm.userData.shoe)arm.userData.shoe.scale.set(.73,.73,.73*arm.scale.x/arm.scale.z)
 arm.rotation.x=side*Math.atan2(rise,reach)
 }
 service(t,lock,working)
 for(const {m,side} of shuttles)m.position.x=side*Math.sin(t*.33)*.46-.31
 beacons.forEach((m,i)=>m.visible=Math.sin(4*t+i*.82)>.1)
 const portrait=Math.min(1,camera.aspect)
 const r=scale*(2.15-1.20*smooth(0,.48,p)+1.03*(1-portrait)*(1-glide))
 const angle=(.038+.128*portrait)*(1-smooth(0,.48,p))+.035*Math.sin(t*.32)*(1-glide)
 eye.set(-r*Math.cos(angle),r*(.242-.165*glide),r*Math.sin(angle))
 anchor.set((.065+.465*portrait)*offset*scale,-(.147+.25*(1-portrait))*scale*(1-glide),0)
 if(pan<1){camera.position.lerp(eye,1-pan);camera.lookAt(anchor)}
 planet.scale.setScalar(3.92*scale);planet.position.set(9*scale,-6.67*scale,-7.12*scale)
 slice.normal.copy(camera.position).normalize().negate()
 slice.constant=scale*(8.-(7.69+.14*(1-portrait))*smooth(.37,.59,p))
 if(flying){
  station.position.x-=scale*4*launch*launch
  station.position.y-=scale*1.87*smooth(0,.52,launch)
  camera.position.z*=1-launch
  camera.lookAt(0,0,0)
 }
 if(flying&&launch===1||inMotion&&(p===0||p===1))finish()
 return inMotion||flying
 }
 return {update,transition,finish,get thrust(){return state==='launch'?launch*.89:state==='arriving'?.32*(1-smooth(.22,.65,p)):0},get braking(){return state==='arriving'?smooth(.43,.64,p)*(1-smooth(.66,.8,p)):0},reset(){state='approach';p=0;done=null;root.visible=false;document.getElementById('skipPort').hidden=true}}
}
