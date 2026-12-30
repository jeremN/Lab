const T=THREE,$=id=>document.getElementById(id),models=await fetch('bourg.json').then(r=>r.json())
const renderer=new T.WebGLRenderer({antialias:true}),canvas=renderer.domElement,scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.1,480)
canvas.setAttribute('aria-label','Village en trois dimensions')
document.body.prepend(canvas)
const washButton=document.getElementById('wash')
washButton.onclick=()=>{
 const enabled=washButton.getAttribute('aria-pressed')!=='true'
 washButton.setAttribute('aria-pressed',String(enabled))
 washButton.classList.toggle('on',enabled)
 washButton.dispatchEvent(new Event('change'))
}
const pigment=document.createElement('script')
pigment.src='../shared/lavis.js'
document.head.append(pigment)
const mobile=innerWidth<740
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1.45:1.75))
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
onresize=resize;resize()
const sky=new T.HemisphereLight(0xfffaff,0x92755c,1.25),sun=new T.DirectionalLight(0xffe6bb,2)
sun.position.set(-48,60,26);sun.castShadow=true;sun.shadow.mapSize.setScalar(mobile?768:1536)
Object.assign(sun.shadow.camera,{left:-43,right:43,top:43,bottom:-43,near:1,far:170});sun.shadow.normalBias=.036
scene.add(sky,sun)
let seed=23
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const {sin,cos,hypot,abs,max,min}=Math,river=x=>16+6*sin(x*.085),height=(x,z)=>{
 const d=abs(z-river(x)),r=hypot(x,z)
 return min(1,max(-1,(d-3.1)*.52))*(1.38+min(1,r/40)*(.57*sin(.22*x)+.38*cos(.28*z)))+
 max(0,min(1,(d-6)/12))*max(0,r-29)*(.25+.115*sin(x*.18+z*.13)+.074*cos(z*.31))
}
const cube=new T.BoxGeometry(),stone=new T.DodecahedronGeometry(.5),pine=new T.ConeGeometry(.5,1,7)
let batches=new Map(),fixed=[],winter=false,dark=false,season=0
const mat=new T.MeshStandardMaterial({roughness:.92}),dummy=new T.Object3D()
// A meadow clump is a single instance. Roots stay fixed across gusts.
const meadow=new T.BufferGeometry(),grassMat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
{
 const p=[],t=[]
 for(let i=0;i<7;i++){
  const a=i*2.4,r=.46+.64*Math.abs(Math.sin(i*17)),u=Math.cos(a),v=Math.sin(a)
  for(const [w,h] of [[-.31,0],[.31,0],[0,.8+.5*Math.cos(a*2)]]){
   const d=r+.8*h*h
   p.push(d*u-v*w,h,d*v+u*w)
   t.push(.55+.84*h,.66+.58*h,.51+.42*h)
  }
 }
 meadow.setAttribute('position',new T.Float32BufferAttribute(p,3))
 meadow.setAttribute('color',new T.Float32BufferAttribute(t,3))
 meadow.setAttribute('normal',new T.Float32BufferAttribute(p.map((v,i)=>i%3===1?1:v*.08),3))
 grassMat.onBeforeCompile=s=>{
  s.uniforms.gustTime=clock
  s.vertexShader='uniform float gustTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec2 root=instanceMatrix[3].xz;
   float gale=sin(dot(root,vec2(.52,.38))+gustTime*1.35+.66*sin(root.y*.6));
   transformed.x+=position.y*position.y*(.38+.53*gale);
   transformed.z+=.17*position.y*sin(root.x+gustTime*1.7);
   vColor.rgb*=.91+.15*gale;
  `)
 }
}
function put(g,c,x,y,z,w=1,h=1,d=1,a=0){
 if(!batches.has(g))batches.set(g,[])
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,0);dummy.updateMatrix()
 batches.get(g).push([dummy.matrix.clone(),new T.Color(c)])
}
function box(...args){put(cube,...args)}
function flush(){
 for(let [g,arr] of batches){
 let m=new T.InstancedMesh(g,g===meadow?grassMat:g.attributes.color?paint:mat,arr.length)
 arr.forEach(([matrix,c],i)=>{m.setMatrixAt(i,matrix);m.setColorAt(i,c)})
 m.castShadow=g!==meadow;m.receiveShadow=true;fixed.push(m);scene.add(m)
 }batches.clear();renderer.shadowMap.needsUpdate=true
}
const paint=new T.MeshStandardMaterial({vertexColors:true})
let library={}
function building(kind,x,z,a,roof=0){
const key=kind+roof
 if(!library[key]){
 const g=new T.BufferGeometry(),p=[],colors=[],ar=models[kind],palette=[0x968a77,0xefd2a1,0x50311e,dark?0xffbe53:0x342f2c,winter?0xe9eff5:[0x884530,0x524847,0x445464,0xae5736][roof],0xa12f18,0xedb52d,0xc0ad8e,0x71442b,0xffbb44]
 for(let i=0;i<ar.length;i+=10){
 p.push(...ar.slice(i+1,i+10));const color=new T.Color(palette[ar[i]])
 if(ar[i]===3&&dark)color.multiplyScalar(22)
 for(let k=0;k<3;k++)colors.push(...color.toArray())
 }
 g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();library[key]=g
 }
 put(library[key],0xffffff,x,height(x,z)-.1,z,1,1,1,a)
}
const ground=new T.PlaneGeometry(240,240,212,212);ground.rotateX(-Math.PI/2)
const land=new T.Mesh(ground,paint);land.receiveShadow=true;scene.add(land)
const water=new T.Mesh(new T.PlaneGeometry(245,245),new T.MeshStandardMaterial({color:0x327f87,roughness:.29}))
water.rotation.x=-Math.PI/2;scene.add(water)
const clock={value:0}
function surface(material,code){
 material.customProgramCacheKey=()=>code
 material.onBeforeCompile=s=>{
 s.uniforms.tick=clock
 s.vertexShader='varying vec3 site;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 site=(instanceMatrix*vec4(position,1.)).xyz;
 #else
 site=(modelMatrix*vec4(position,1.)).xyz;
 #endif`)
 s.fragmentShader=`varying vec3 site; uniform float tick;
 float hash2(vec2 a){vec3 p=fract(a.xyx*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float grain(vec2 a){vec2 b=floor(a),u=smoothstep(0.,1.,fract(a));return mix(mix(hash2(b),hash2(b+vec2(1,0)),u.x),mix(hash2(b+vec2(0,1)),hash2(b+1.),u.x),u.y);}
 `+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n'+code)
 }
}
land.material=paint.clone()
surface(land.material,`
 vec2 q=site.xz;
 float fleck=grain(q*14.);
 float moss=grain(q*.56)*.56+grain(q*3.1)*.34+fleck*.31;
 diffuseColor.rgb*=.51+moss*.8;
 float r=min(abs(q.x),abs(q.y-2.*sin(q.x*.16)))+.14*(fleck-.5);
 float track=1.-smoothstep(.02,.12,abs(r-.64));
 diffuseColor.rgb*=1.-.33*track;
 vec2 cob=q*vec2(3.2,5.);cob.x+=mod(floor(cob.y),2.)*.5;
 vec2 edge=abs(fract(cob)-.5);
 float mortar=smoothstep(.35,.5,max(edge.x,edge.y));
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.31,.245,.18)*(.68+hash2(floor(cob))*.52-.39*mortar+.23*fleck),.86*(1.-smoothstep(6.,11.,length(q)))*(1.-smoothstep(1.35,2.1,r)));
`)
surface(paint,`
 vec2 p=vec2(site.x+site.z,site.y);
 float band=fract(site.y*4.8);
 float pat=grain(p*5.)*.26+grain(p*46.)*.19;
 diffuseColor.rgb*=.66+pat+.1*smoothstep(.0,.08,band);
`)
surface(water.material,`
 vec2 w=site.xz;float flow=grain(w*vec2(1.4,6.)+vec2(tick*.65,tick*.3));
 float bank=abs(w.y-16.-6.*sin(w.x*.085));
 diffuseColor.rgb=mix(vec3(.019,.12,.143),vec3(.14,.37,.31),smoothstep(.4,3.3,bank))*(.65+.65*flow)+.3*smoothstep(.79,.98,flow)+.32*smoothstep(2.94,3.33,bank+.52*flow);
`)
const key='faubourgs.couronnes.1'
let placed=[]
try{let p=JSON.parse(localStorage.getItem(key));if(Array.isArray(p))placed=p.slice(0,120)}catch{}
const villages=[[-29,-11],[26,1],[0,31]],owned=new Set()
let chapter=1
try{chapter=Math.min(3,Math.max(1,Number(localStorage.getItem(key+'.chapter'))||1))}catch{}
let siege=false,raised=false,goal=[0,7],troops=[],burn=[],wave=0,elapsed=0,health=100
const realmKey=key+'.realm'
let realm={gold:18,pacts:[],ruins:[],land:[]}
try{
 const a=JSON.parse(localStorage.getItem(realmKey))
 if(a&&Number.isFinite(a.gold)&&['ruins','pacts','land'].every(k=>Array.isArray(a[k])))realm=a
}catch{}
const record=()=>{try{localStorage.setItem(realmKey,JSON.stringify(realm))}catch{tip('Stockage local indisponible')}}
const hamlets=['Les Ormes','Belle-Rive','Port-Sud']
let trade=0,formation=0,region=0
function council(){
 $('domain').textContent=hamlets[region]+(realm.pacts.includes(region)?' · allié':realm.land.includes(region)?' · acquis':' · libre')
 $('treaty').disabled=realm.pacts.includes(region)||realm.gold<10
 $('repair').disabled=realm.gold<4||!realm.ruins.length||siege
}
$('domain').onclick=()=>{region=(region+1)%3;[tx,tz]=villages[region];distance=28;council()}
$('treaty').onclick=()=>{if(realm.gold<10||realm.pacts.includes(region))return;realm.gold-=10;realm.pacts.push(region);record();stats();tip('Traité signé · renforts au prochain siège et commerce accru')}
$('repair').onclick=()=>{if(realm.gold<4||!realm.ruins.length||siege)return;realm.gold-=4;realm.ruins.shift();record();rebuild()}
$('formation').onclick=()=>{formation=(formation+1)%3;$('formation').textContent=['Ligne','Colonne','Pointe'][formation]}
$('realm').onclick=()=>{$('council').hidden=!$('council').hidden;$('tip').hidden=true;council()}
const plots=[],damage=new Map(),falling=[]
function ruin(plot){
 realm.ruins.push(plot.id);record()
 for(let n=0;n<12;n++){
 let m=mesh(cube,n%3?0x604639:0x93806d)
 m.position.set(plot.x,2+n*.26,plot.z);m.scale.set(.55,.27,.39)
 falling.push({m,v:new T.Vector3(rand()*3-1.5,rand()*3,rand()*3-1.5),life:2})
 }
 rebuild()
}
function strike(dt){
 const breached=troops.filter(t=>t.red&&t.hp>0&&t.p.z<5)
 if(!breached.length)return
 const target=plots.filter(b=>!realm.ruins.includes(b.id)).sort((a,b)=>hypot(a.x,a.z-3)-hypot(b.x,b.z-3))[0]
 if(!target)return
 let n=(damage.get(target.id)||0)+dt*min(8,breached.length)
 if(!damage.has(target.id)){
 const m=mesh(pine,0xff6821);m.position.set(target.x,3.8,target.z);burn.push(m)
 }
 damage.set(target.id,n)
 if(n>6)ruin(target)
}
function rebuild(){
 plots.length=0
 seed=23
 for(const m of fixed){scene.remove(m);m.dispose()}fixed=[]
 Object.values(library).forEach(g=>g.dispose());library={}
 winter=season===2
 scene.background=new T.Color(dark?0x22334b:winter?0xd4e1f1:0xd9e4dc);scene.fog=new T.FogExp2(scene.background,dark?.009:.005)
 sky.intensity=dark?.29:1.31;sun.intensity=dark?.25:2.06;sky.color.set(dark?0x759cfa:0xfffaff)
 const pos=ground.attributes.position,colors=[]
 for(let i=0;i<pos.count;i++){
 let x=pos.getX(i),z=pos.getZ(i),y=height(x,z);pos.setY(i,y)
 let road=abs(x)<1.55||abs(z-2*sin(x*.16))<1.46||hypot(x,z)<4.4||placed.some(p=>p.k==='Maison'&&hypot(x-p.x,z-p.z)<3.1)
 let c=new T.Color(y>7?0x716e58:y<.92?0xab9d7c:road?0xb09268:[0x909850,0xab9043,0xe3edf3,0x86a854][season])
 if(winter&&y>7)c.set(0xbac7cd)
 c.multiplyScalar(.84+.19*rand()+.085*sin(x*.42+z*.19)+.07*cos(z*.87))
 colors.push(...c.toArray())
 }
 pos.needsUpdate=true;ground.setAttribute('color',new T.Float32BufferAttribute(colors,3));ground.computeVertexNormals()
 for(let i=0;i<(mobile?3650:6100);i++){
 let x=rand()*174-87,z=rand()*160-80,y=height(x,z),d=abs(z-river(x)),r=hypot(x,z)
 if(d<5.4&&d>2.65&&abs(x)>2){put(stone,0x827965,x,y,z,1+rand(),.4+rand(),.7+rand(),x);continue}
 if(d<6||r<17||abs(x)<3||abs(z)<4||villages.some(([a,b])=>hypot(a-x,b-z)<7)||placed.some(p=>hypot(p.x-x,p.z-z)<2))continue
 if(sin(x*.24)+cos(z*.34)+rand()<.52)continue
 let h=1.45+rand()*3.8,w=h*.52
 box(0x513829,x,y+h*.23,z,.23,h*.6,.23)
 let c=winter?0xbcd1c8:season===1?(rand()<.5?0xa64e18:0xc38d28):rand()<.5?0x475f26:0x688034
 if(rand()<.4){
   put(stone,c,x,y+h*.72,z,w*1.22,h*.72,w*1.19,x)
   if(r<(mobile?36:55))for(let j=0;j<4;j++){
    const a=j*2.4+x,b=w*(.3+.16*sin(a))
    const tone=new T.Color(c).multiplyScalar(.82+.16*j)
    put(stone,tone,x+b*cos(a),y+h*(.58+j*.12),z+b*sin(a),w*.84,h*.41,w*.88,a)
   }
  }
 else{put(pine,0x234933,x,y+h*.54,z,w,h*.88,w,x);put(pine,winter?c:0x37603b,x,y+h*.84,z,w*.78,h*.75,w*.78,x)}
 }
 for(let i=0;i<(mobile?2100:5200);i++){
 let x=rand()*65-32,z=rand()*49-23,y=height(x,z)
 if(y<.2||abs(x)<1.9||abs(z-2*sin(.16*x))<1.6)continue
 if(i%7===0)put(stone,0x817567,x,y,z,.42,.3,.38,x)
 else if(!winter&&!placed.some(p=>hypot(x-p.x,z-p.z)<1.65)){
   const tint=season===1?0xc79643:season===3?0x94b752:0x9ca74e
   put(meadow,i%8?tint:0xd9bf64,x,y-.036,z,.19,.24+rand()*.31,.19,x)
  }
 }
 building('mill',-19,4,Math.PI,0)
 building('farm',-22,2,Math.PI,3)
 for(let s of [-1,1])for(let i=-3;i<=3;i++)for(let row=0;row<2;row++){
 if(!i||row&&abs(i)===3)continue
 let x=i*3.13,z=s*(4.4+row*3.66)+sin(x*.16)*1.5
 const id=[i,row,s].join('/')
 plots.push({x,z,id})
 if(realm.ruins.includes(id)){
 for(let j=0;j<20;j++)put(stone,j%2?0x46382f:0x625e57,x+rand()*2-1,height(x,z)+rand()*.45,z+rand()*2-1,.88,.71,.83,j)
 continue
 }
 building(i===3&&!row?'inn':'home'+(!row&&abs(i)<3?2:Math.floor(rand()*2)),x,z,(s>0?0:Math.PI)+rand()*.16-.08,Math.floor(rand()*4))
 }
 for(let [x,z] of [[-11,7],[11,8],[-10,-10],[10,-10],[-3,9],[3,9]])building('spire',x,z,0,2)
 building('abbey',0,-6,Math.PI,2)
 for(let s of [-1,1])for(let i=-10;i<10;i++){
 if(abs(i)>3)box(0x948777,i,height(i,s*10)+1,s*10,1.03,2.4,.74)
 if(abs(i)>1)box(0x988b73,s*11,height(s*11,i)+1,i,.74,2.5,1.05)
 }
 for(let [x,z] of villages){
 for(let i=0;i<6;i++)building(i===2?'farm':i===4?'inn':'home0',x+4*sin(i*1.047),z+4*cos(i*1.047),i*1.047,i%4)
 building('spire',x,z,0,2)
 }
 for(let i=0;i<36;i++)for(let j=0;j<20;j++){
 let x=-27+i*.32,z=4+j*.34
 box(winter?0xdce9ec:i%3?0xdab45a:0xaa843b,x,height(x,z)+.1,z,.23,.3+rand()*.32,.4)
 }
 for(let i=0;i<14;i++){
 const z=10+i;box(0x93806a,0,1.34,z,3.2,.54,1.02)
 for(let s of [-1,1])box(0xac9f87,s*1.53,1.85,z,.24,.63,1)
 if(i%4===0)box(0x84796a,0,.2,z,3.3,2.4,.96)
 }
 for(let p of placed){
 let {x,z,k}=p,y=height(x,z)
 if(k==='Maison'||k==='Tour')building(k==='Tour'?'spire':'home1',x,z,Math.atan2(x,z),2)
 if(k==='Mur')building('wall',x,z,0)
 if(k==='Douve')box(0x20515a,x,y+.08,z,3,.28,2.4)
 if(k==='Pont')box(0x79502c,x,1.34,z,2.6,.57,3.1)
 if(k==='Garde')box(0x1d5688,x,y+1,z,.6,2,.6)
 }
 flush();stats()
}
let tx=0,tz=0,distance=53,angle=-.5,tool='',timer
function tip(msg){$('tip').hidden=false;$('tip').textContent=msg;clearTimeout(timer);timer=setTimeout(()=>$('tip').hidden=true,4100)}
function stats(){council();$('stats').textContent=realm.gold+' écus · Acte '+chapter+' · Fort '+Math.ceil(health)+' %   ·   '+owned.size+'/3 domaines   ·   '+(siege?'Vague '+wave+'   ·   '+troops.filter(t=>t.red&&t.hp>0).length+' assaillants':placed.length+'/120 sites')}
function mesh(g,c){let m=new T.Mesh(g,new T.MeshLambertMaterial({color:c}));scene.add(m);return m}
let gate=mesh(cube,0x603727);gate.scale.set(4,.3,4)
function bridge(){gate.position.set(0,raised?3.4:1.55,raised?9:10.4);gate.rotation.x=raised?Math.PI/2:0}
$('gate').onclick=()=>{raised=!raised;bridge();$('gate').textContent=raised?'Baisser le pont':'Lever le pont'}
function man(red,x,z,i,civil=false){
 let m=new T.Group()
 function part(g,c,w,h,d,y){let p=mesh(g,c);m.add(p);p.scale.set(w,h,d);p.position.y=y;return p}
 let cloth=civil?[0x693e31,0xb58135,0x646e47,0x733731,0x425369][i%5]:red?0xb52613:0x155695
 part(cube,cloth,.32,.42,.23,.49)
 part(cube,0x573b28,.34,.058,.24,.41)
 for(const side of [-1,1]){
 let arm=part(cube,cloth,.105,.35,.13,.51);arm.position.x=.205*side;arm.rotation.z=side*.16
 part(cube,0xcb996a,.10,.10,.11,.31).position.x=.234*side
 let leg=part(cube,0x473527,.123,.34,.153,.17);leg.position.x=side*.084
 }
 
 part(stone,0xd1ae83,.32,.35,.32,.82)
 part(stone,civil?0x57362a:0x444251,.37,.24,.37,.93)
 if(civil){if(i%2)part(pine,0xbb8b4a,.55,.13,.55,.99);return {p:m.position,m}}
 if(i%8===0){part(cube,0x443423,.06,2.4,.06,1.2);part(cube,red?0xdf270d:0x1964b3,.98,.59,.08,2.16).position.x=.5}
 else part(cube,0x735437,.04,1.66,.04,.86).position.x=.23
 m.position.set(x,height(x,z),z)
  const horse=i%8===1,bow=i%4===2
 if(horse){
  for(const p of m.children)p.position.y+=.46
  part(cube,0x714229,.43,.42,1.08,.61)
  part(cube,0x714229,.34,.61,.29,.88).position.z=.47
  part(cube,0x805034,.31,.29,.56,1.16).position.z=.58
  for(let x of [-.16,.16])for(let z of [-.36,.36])part(cube,0x423126,.1,.56,.11,.27).position.set(x,.27,z)
 }
 if(bow){for(let j of [-1,1]){let bowArm=part(cube,0xf5c071,.05,.48,.06,.65+j*.2);bowArm.position.x=-.26;bowArm.rotation.x=-.48*j}}
 return {red,m,i,horse,bow,hp:horse?16:10,p:m.position}
}
let folks=Array.from({length:20},(_,i)=>man(false,0,0,i+1,true))
// One dynamic batch per primitive for the entire town and both armies.
const actors=new Map()
for(const g of [cube,pine,stone]){
 const m=new T.InstancedMesh(g,mat,g===cube?8192:1800)
 m.frustumCulled=false;m.count=0;actors.set(g,m);scene.add(m)
}
function parade(){
 for(const batch of actors.values())batch.count=0
 for(const actor of [...folks,...troops]){
 const group=actor.m
 if(!group.visible)continue
 group.updateMatrixWorld(true)
 for(const p of group.children){
 const m=actors.get(p.geometry),j=m.count++
 m.setMatrixAt(j,p.matrixWorld);m.setColorAt(j,p.material.color)
 }
 }
 for(const m of actors.values()){
 m.instanceMatrix.needsUpdate=true
 if(m.instanceColor)m.instanceColor.needsUpdate=true
 }
}
function clean(){
 for(let {m} of troops){scene.remove(m);m.children.forEach(p=>p.material.dispose())}
 troops=[];burn.forEach(m=>{scene.remove(m);m.material.dispose()});burn=[]
}
function finish(msg){siege=false;clean();$('battle').textContent='Lancer le siège';tip(msg);stats()}
$('battle').onclick=()=>{
 if(siege)return finish('Siège interrompu')
 health=100;wave=0;elapsed=0;siege=true;damage.clear();owned.clear();realm.land.forEach(i=>owned.add(i));goal=[0,7];$('battle').textContent='Arrêter'
 for(let i=0;i<24+4*realm.pacts.length+placed.filter(p=>p.k==='Garde').length*3;i++)troops.push(man(false,(i%8-4)*.68,6+Math.floor(i/8)*.72,i))
 tip('Tiens trois vagues. Utilise Rallier pour déplacer les gardes et prendre les tours.')
}
function fight(dt){
 if(elapsed<=0&&wave<3){
 wave++;elapsed=29
 for(let i=0;i<12+wave*4+(chapter-1)*6;i++)troops.push(man(true,(i%4-2)*.6,24+Math.floor(i/4),i))
 }
 elapsed-=dt
 const friends=troops.filter(t=>!t.red&&t.hp>0)
 for(let [i,[x,z]] of villages.entries())if(friends.some(t=>hypot(t.p.x-x,t.p.z-z)<4))owned.add(i)
 for(let t of troops){
 if(t.hp<=0)continue
 let {p,red,i}=t,dx=(red?0:goal[0])+(i%6-2.5)*.57-p.x,dz=(red?0:goal[1]+(Math.floor(i/6)-2)*.7)-p.z
 if(!red&&formation===1){dx=goal[0]+(i%3-1)*.62-p.x;dz=goal[1]-Math.floor(i/3)*.65-p.z}
 if(!red&&formation===2)dz-=abs(i%6-2.5)*.8
 let close=t.bow?6.6:2.8,target
 for(let b of troops)if(b.red!==red&&b.hp>0){let d=p.distanceTo(b.p);if(d<close){close=d;target=b}}
 if(target){
 if(close<(t.bow?6.5:1.46)){t.m.rotation.y=Math.atan2(target.p.x-p.x,target.p.z-p.z);target.hp-=dt*(t.bow?.54:1)*(red?2.45+.32*chapter:3.25+owned.size);if(target.hp<=0)target.m.visible=false;continue}
 dx=target.p.x-p.x;dz=target.p.z-p.z
 }
 if(!t.horse){t.m.children[4].rotation.x=.54*sin(performance.now()*.012+i);t.m.children[7].rotation.x=-t.m.children[4].rotation.x}
 let speed=(red?1.38:3.9)*(t.horse?1.48:1);t.m.rotation.y=Math.atan2(dx,dz)
 if(red){
 if(raised&&p.z>8.6&&p.z<11){speed=.39;t.hp-=dt*.72}
 for(let b of placed){
 let d=hypot(p.x-b.x,p.z-b.z)
 if(b.k==='Tour'&&d<7)t.hp-=dt*1.72
 if((b.k==='Mur'||b.k==='Douve')&&d<2)speed*=.18
 }
 if(p.z<3){health=max(0,health-dt*1.8);if(burn.length<(100-health)/3){let f=mesh(pine,0xff6611);f.position.set(rand()*6-3,1.7,rand()*4-2);burn.push(f)}}
 }
 if(t.hp<=0){t.m.visible=false;continue}
 let k=min(1,dt*speed/max(.01,hypot(dx,dz)));p.x+=dx*k;p.z+=dz*k
 p.y=max(height(p.x,p.z),abs(p.x)<2?1.6:0)+.07*sin(i+performance.now()*.012)
 }
 strike(dt);for(let f of burn)f.scale.set(1,2+rand()*2,1)
 if(!health)finish('La place est tombée. Tes constructions sont conservées.')
 else if(wave===3&&!troops.some(t=>t.red&&t.hp>0)){
 realm.land=[...owned];realm.gold+=12;record();const won=chapter
 chapter=min(3,chapter+1)
 try{localStorage.setItem(key+'.chapter',chapter)}catch{}
 finish(won===3?'Victoire finale · Les Couronnes sont réunies !':'Siège repoussé · Acte '+chapter+' disponible')
 }
 stats()
}
function save(){try{localStorage.setItem(key,JSON.stringify(placed))}catch{tip('Sauvegarde locale indisponible')}rebuild()}
$('undo').onclick=()=>{placed.pop();save()}
$('night').onclick=()=>{dark=!dark;$('night').textContent=dark?'Jour':'Nuit';rebuild()}
$('season').onclick=()=>{season=(season+1)%4;$('season').textContent=['Été','Automne','Hiver','Printemps'][season];rebuild()}
$('near').onclick=()=>{tx=tz=0;distance=7;angle=1.28}
$('far').onclick=()=>{tx=tz=0;distance=112}
$('order').dataset.k='Rallier'
for(let b of document.querySelectorAll('[data-k]'))b.onclick=()=>{
 tool=tool===b.dataset.k?'':b.dataset.k
 document.querySelectorAll('[data-k]').forEach(n=>n.classList.toggle('on',n.dataset.k===tool))
 tip(tool?tool+' · Touche le terrain':'Exploration')
}
let taps=new Map(),drag=false
const clamp=(x,n)=>min(n,max(-n,x))
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);taps.set(e.pointerId,[e.clientX,e.clientY]);drag=taps.size>1}
canvas.onpointermove=e=>{
 const a=taps.get(e.pointerId);if(!a)return
 let x=e.clientX,y=e.clientY,dx=x-a[0],dy=y-a[1]
 if(!drag&&hypot(dx,dy)<4)return
 drag=true
 if(taps.size===2){
 let [u,v]=Array.from(taps.values()).find(b=>b!==a)
 distance*=max(5,hypot(a[0]-u,a[1]-v))/max(5,hypot(x-u,y-v))
 angle+=Math.atan2(y-v,x-u)-Math.atan2(a[1]-v,a[0]-u)
 }else if(e.buttons===2||e.shiftKey)angle+=dx*.009
 else{let k=distance/innerHeight;tx=clamp(tx-k*(dx*cos(angle)+dy*sin(angle)),47);tz=clamp(tz-k*(dy*cos(angle)-dx*sin(angle)),47)}
 taps.set(e.pointerId,[x,y])
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onwheel=e=>distance*=Math.exp(e.deltaY*.0012)
canvas.onpointercancel=e=>taps.delete(e.pointerId)
canvas.onpointerup=e=>{
 taps.delete(e.pointerId);if(drag||!tool)return
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 let hit=ray.intersectObject(land)[0];if(!hit)return
 let {x,z,y}=hit.point
 if(tool==='Rallier'){goal=[x,z];return tip(siege?'Ordre transmis':'Lance le siège pour mobiliser les gardes')}
 if(placed.length>=120||hypot(x,z)>50||(tool==='Pont'?y>1:y<.6)||placed.some(p=>hypot(x-p.x,z-p.z)<1.9)||abs(x)<12&&abs(z)<10&&abs(x)>2)return tip('Choisis un emplacement libre adapté')
 placed.push({k:tool,x,z});save()
}
const flakes=new T.BufferGeometry(),coords=new Float32Array(4200)
for(let i=0;i<coords.length;i+=3){coords[i]=rand()*90-45;coords[i+1]=rand()*31;coords[i+2]=rand()*90-45}
flakes.setAttribute('position',new T.BufferAttribute(coords,3))
const snow=new T.Points(flakes,new T.PointsMaterial({color:0xffffff,size:.115,transparent:true,opacity:.78}))
scene.add(snow)
const cart=new T.Group()
scene.add(cart)
for(let i=0;i<4;i++){
 let m=mesh(i<2?cube:stone,[0x75462c,0xcfa45e,0x382621,0x382621][i])
 cart.add(m);m.scale.set(...(i<2?[1,.42,1.35]:[.22,.77,.77]));m.position.set(i<2?0:i===2?-.52:.52,i===1?.92:.46,0)
}
function routes(dt){
 trade+=dt
 if(trade>=32){
 trade-=32
 const income=2+realm.land.length+realm.pacts.length+placed.filter(p=>p.k==='Maison').length
 realm.gold+=income;record();stats()
 if(!siege&&placed.length<120&&realm.gold>=25){
 const i=placed.filter(p=>p.auto).length
 const x=14+(i%3)*3.25,z=-6-3.1*Math.floor(i/3)
 if(i<9&&!placed.some(b=>hypot(b.x-x,b.z-z)<2.6)){
 realm.gold-=6;placed.push({k:'Maison',x,z,auto:true});record();save();tip('La caravane a financé une maison · 6 écus')
 }
 }
 }
 const z=5+23*abs(1-trade/16)
 cart.position.set(.5,max(1.63,height(.5,z)),z)
 for(let i=falling.length-1;i>=0;i--){
 const b=falling[i];b.v.y-=dt*10;b.m.position.addScaledVector(b.v,dt)
 if(b.m.position.y<1.6){b.m.position.y=1.6;b.v.y=abs(b.v.y)*.31}else b.m.rotation.z+=dt*2
 if((b.life-=dt)<0){scene.remove(b.m);b.m.material.dispose();falling.splice(i,1)}
 }
}
bridge();rebuild()
let last=0
function frame(t){
 requestAnimationFrame(frame)
 if(t-last<24)return;let dt=min(.12,(t-last)/1000);last=t
 distance=min(144,max(4,distance))
 let tilt=.14+min(.98,distance*.012),r=distance*cos(tilt),h=max(.5,height(tx,tz))
 let x=tx+r*sin(angle),z=tz+r*cos(angle)
 camera.position.set(x,max(height(x,z)+1.2,h+distance*sin(tilt)+1.23),z);camera.lookAt(tx,h+.88,tz)
 folks.forEach(({p,m},i)=>{m.rotation.y=cos(i*35+t*.00017)>0?1.38:-1.76;p.x=9*sin(i*35+t*.00017);p.z=sin(.16*p.x)*2+sin(i)*1.15;m.children[4].rotation.x=.38*sin(t*.01+i);m.children[7].rotation.x=-m.children[4].rotation.x;p.y=height(p.x,p.z)+.046*abs(sin(t*.01+i))})
 snow.visible=winter
 if(winter){for(let i=1;i<coords.length;i+=3)coords[i]=(coords[i]+31-dt*2.7)%31;flakes.attributes.position.needsUpdate=true;snow.position.x=sin(t*.001)*2}
 routes(dt);if(siege)fight(dt)
 parade();clock.value=t*.001;renderer.render(scene,camera)
}
requestAnimationFrame(frame);tip($('tip').textContent)
