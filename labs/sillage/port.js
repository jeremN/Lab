// Port Nacre. The moving frame keeps the ship at the world origin.
const berths=[
 [70,98,'Baie intérieure'],[145,198,'Hangar industriel'],
 [420,550,'Cale sèche'],[Infinity,1050,'Chantier extérieur']
]
const smooth=(a,b,x)=>{const t=Math.max(0,Math.min(1,(x-a)/(b-a)));return t*t*(3-2*t)}
export function createPort(T,world,canvas,request,mobile){
 const root=new T.Group(),station=new T.Group(),planet=new T.Group()
 root.add(station,planet);world.add(root);root.visible=false
 const box=new T.BoxGeometry(),palette=[0x182439,0x405775,0x8195a5,0xe29b37,0x95edff,0xff481c]
 const mats=palette.map((color,i)=>i<4?new T.MeshStandardMaterial({color,roughness:.48,metalness:.59}):new T.MeshBasicMaterial({color,toneMapped:false}))
 // Stable local coordinates on moving doors and on repeating hull modules.
 for(const mat of mats.slice(0,4)){
 mat.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 fixture;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 fixture=(instanceMatrix*vec4(position,1.)).xyz;
 #else
 fixture=position;
 #endif`)
 shader.fragmentShader=`varying vec3 fixture;
 float serial(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
 `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
 vec3 axis=abs(cross(dFdx(fixture),dFdy(fixture)));
 vec2 q=axis.x>max(axis.y,axis.z)?fixture.zy:axis.y>axis.z?fixture.xz:fixture.xy;
 q*=vec2(12.,23.);q.x+=.43*floor(q.y);
 vec2 f=fract(q);
 vec2 aa=clamp(fwidth(q),.004,.45);
 vec2 grout=smoothstep(vec2(.0),aa+.014,min(f,1.-f));
 float id=serial(floor(q));
 float panel=grout.x*grout.y;
 float stripe=step(.73,id)*step(.81,f.y)*step(.24,f.x);
 float pin=1.-smoothstep(.028,.03+aa.x,length((f-vec2(.09,.15))*vec2(1.,.58)));
 diffuseColor.rgb*=.57+.32*id+.08*serial(floor(q*22.));
 diffuseColor.rgb*=.68+.32*panel;
 diffuseColor.rgb+=vec3(.039,.045,.053)*(pin+stripe);
 `)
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
 float bands=.52+.18*sin(lat*48.)+.14*sin(lat*17.+3.)+.04*sin(lat*207.);
 float phase=smoothstep(-.19,.33,dot(v,normalize(vec3(.48,.82,-.37))));
 vec3 c=mix(vec3(.025,.046,.09),mix(vec3(.11,.29,.49),vec3(.69,.85,.98),bands),phase);
 gl_FragColor=vec4(c,1.);
 }`})
 const haze=new T.Mesh(rock,new T.ShaderMaterial({
  transparent:true,blending:T.AdditiveBlending,depthWrite:false,side:T.BackSide,
  vertexShader:`varying float edge;void main(){vec4 p=modelViewMatrix*vec4(position,1.);edge=dot(normalize(normalMatrix*normal),normalize(p.xyz));gl_Position=projectionMatrix*p;}`,
  fragmentShader:`varying float edge;void main(){gl_FragColor=vec4(.19,.59,1.,.62*exp(-abs(edge-.185)*14.));}`
 }))
 haze.scale.setScalar(1.018);planet.add(haze)
 const globe=new T.Mesh(rock,marble);planet.add(globe)
 const rings=new T.Mesh(new T.RingGeometry(1.16,1.69,112),new T.MeshBasicMaterial({color:0x98b9fa,transparent:true,opacity:.27,side:T.DoubleSide,depthWrite:false}))
 rings.rotation.x=1.38;rings.rotation.y=.23;planet.add(rings)
 const slice=new T.Plane()
 const components={},metal=new T.MeshStandardMaterial({vertexColors:true,metalness:.41,roughness:.54})
 for(const mat of [...mats,metal])mat.clippingPlanes=[slice]
 let fitted,current='',scale=1,doors=[],arms=[],shuttles=[],beacons=[],index=0
 const anchor=new T.Vector3(),eye=new T.Vector3()
 fetch(new URL('port.json',import.meta.url)).then(r=>r.json()).then(data=>{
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
 scale=B/L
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
 // Service soffit and stacked octagonal pressure seals at the threshold.
 if(index<3){
 for(const s of [-1,1]){
 for(let j=0;j<3;j++){
 let x=-.82+j*.046
 for(let k=0;k<5;k++){
 const [y,z,w,d,a]=[[.039,.436,.393,.05,0],[.307,.36,.25,.053,.785],[-.222,.36,.246,.055,-.785],[.39,.148,.055,.31,0],[-.308,.146,.044,.302,0]][k]
 add([1,3,0][j],x,y,s*z,.048,w,d,s*a)
 if(j===0)add(4,x-.026,y,s*z,.004,k<3?w*.64:.007,k<3?.007:.15,s*a)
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
 const weld=new T.PointLight(0x5bddff,0,1.1);root.add(weld)
 const halo=document.createElement('canvas');halo.width=halo.height=64
 const c=halo.getContext('2d'),ramp=c.createRadialGradient(32,32,0,32,32,32)
 ramp.addColorStop(0,'#ffffff');ramp.addColorStop(.21,'#b5efff88');ramp.addColorStop(1,'#64b5ff00')
 c.fillStyle=ramp;c.fillRect(0,0,64,64)
 const beam=new T.SpriteMaterial({map:new T.CanvasTexture(halo),depthWrite:false,blending:T.AdditiveBlending})
 const arc=new T.Sprite(beam);root.add(arc);arc.scale.setScalar(.43)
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
 station.position.set(offset*scale,-.095*scale*(1-glide),0)
 const open=(.37+.63*smooth(.07,.4,p))*(1-smooth(.91,1,p))
 doors.forEach(({door,side})=>door.position.z=side*(.25+.51*open))
 for(const {arm,side,end} of arms){
 const reach=(.46-(end?Math.abs(end.z):.27))*lock+.06*(1-lock)
 const rise=((end?.y??0)+.12)*lock
 arm.position.set(arm.position.x,-.12+rise*.33,side*(.46-reach*.33))
 arm.scale.z=Math.hypot(reach,rise)/1.32
 arm.rotation.x=side*Math.atan2(rise,reach)
 }
 service(t,lock,working)
 for(const {m,side} of shuttles)m.position.x=side*Math.sin(t*.33)*.46-.31
 beacons.forEach((m,i)=>m.visible=Math.sin(4*t+i*.82)>.1)
 const portrait=Math.min(1,camera.aspect)
 const r=scale*(2.74-1.79*smooth(0,.48,p)+1.03*(1-portrait)*(1-glide))
 const angle=(.31+.38*portrait)*(1-smooth(0,.48,p))+.035*Math.sin(t*.32)*(1-glide)
 eye.set(-r*Math.cos(angle),r*(.344-.22*glide),r*Math.sin(angle))
 anchor.set((.065+.465*portrait)*offset*scale,-(.48+.19*(1-portrait))*scale*(1-glide),0)
 if(pan<1){camera.position.lerp(eye,1-pan);camera.lookAt(anchor)}
 planet.scale.setScalar(5.65*scale);planet.position.set(9*scale,-6.45*scale,-5.7*scale)
 slice.normal.copy(camera.position).normalize().negate()
 slice.constant=scale*(8.-7.69*smooth(.37,.59,p))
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
