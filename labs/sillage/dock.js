import {lensPass} from './focus30.js'
import {createPort} from './port.js?v=30'
import {serviceFinish,historyGLSL,sheetGLSL} from './service.js?v=4'
import {expose} from './nefs.js'
import {testJets} from './exhaust.js'
import {operate,recoil,bayFlight} from './flottille.js'
import {ship} from './render.js'
import {broodDisplay,openHive} from './hive.js'
import {aimBatteries} from './batteries.js'
import {scars} from './scars.js'
import {spinHabitat} from './habitat.js'
import {atlasSize,plating} from './plating.js'
import {starfield} from './starfield.js?v=2'
import {inspection} from './equipment.js'
import {articulate,syncRig,slideBays} from './mechanics.js'
import {flightCamera} from './cinema.js'
import {orbitalWorks} from './orbital.js'
import {exhibits} from './architecture.js'
import {openHold} from './mechanics.js'
import {fleet} from './sim.js'
const $=id=>document.getElementById(id)
let loading
export function loadDock(){
 if(!loading)loading=new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src='../clairiere/three.min.js'
  script.onload=()=>{try{resolve(createDock(window.THREE))}catch(e){reject(e)}}
  script.onerror=reject
  document.head.append(script)
 })
 return loading
}
function createDock(T){
 const canvas=$('dock'),renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
 const world=new T.Scene(),camera=new T.PerspectiveCamera(33,1,.04,70)
 const mobile=matchMedia('(pointer:coarse)').matches
 renderer.toneMapping=T.ACESFilmicToneMapping
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xffeed9,3.8)
 sun.position.set(1,5,2);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-3,right:3,bottom:-3,top:3,near:.1,far:12})
 sun.shadow.mapSize.setScalar(mobile?1024:2048)
 sun.shadow.bias=-.0002;sun.shadow.normalBias=.003
 const rim=new T.DirectionalLight(0x90d6ff,3.2)
 rim.position.set(-1,1,-3)
 world.add(sun,rim,new T.HemisphereLight(0xc8e1ff,0xa9907a,.86))
 const room=new T.Group(),body=new T.Group(),cube=new T.BoxGeometry()
 world.add(room,body)
 const updateWorks=orbitalWorks(T,world,cube,mobile)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let lens30
 let active=!reduced.matches,mode=0,lock=0,moored=false,length=80,timer
 const elapsed={value:0},hatch={value:0}
 let brood,swarm
 $('activity').setAttribute('aria-pressed',String(active))
 body.rotation.x=-Math.PI/2
 // A soft glow for the engine inserts. Depth testing hides the bloom
 // when the observer moves around to the bow.
 const glow=document.createElement('canvas')
 glow.width=glow.height=128
 const ctx=glow.getContext('2d'),ramp=ctx.createRadialGradient(64,64,1,64,64,63)
 ramp.addColorStop(0,'#e3fbff');ramp.addColorStop(.14,'#72cfff88');ramp.addColorStop(.45,'#4e8dff29');ramp.addColorStop(1,'#072d6200')
 ctx.fillStyle=ramp;ctx.fillRect(0,0,128,128)
 const flare=new T.SpriteMaterial({map:new T.CanvasTexture(glow),transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
 const runJets=testJets(T,body)
 const engines=[-1,1,-1,1].map(()=>{const lamp=new T.Sprite(flare);body.add(lamp);return lamp})
 let port
 const brakes=[-1,1].map(side=>{
 const m=flare.clone(),lamp=new T.Sprite(m)
 lamp.position.set(1.38,.26*side,0);lamp.visible=false;body.add(lamp);return lamp
 })
 const profiles=[['dock',0x132331,0xa6cce3,1.34],['dawn',0x080f26,0xfa8742,1.44],['ice',0x091c35,0x71d9ff,1.27],['yard',0x101833,0x82bdff,1.23],['stars',0x050810,0x88baff,1.03],['port',0x050810,0x94d8ff,1.14]]
 // Reflection probes are generated locally. A broad planetary limb, opposing
 // light banks and the horizon become increasingly diffuse with roughness.
 const generator=new T.PMREMGenerator(renderer)
 let spinning=false
 const toggle=$('toolsToggle')
 function tools(open){
  document.body.classList.toggle('cleanDock',!open)
  toggle.setAttribute('aria-expanded',String(open))
  toggle.textContent=open?'Masquer':'Réglages'
 }
 tools(true)
 toggle.onclick=()=>tools(toggle.getAttribute('aria-expanded')!=='true')
 function spin(on){
  spinning=on
  $('spin').setAttribute('aria-pressed',String(on))
  $('spin').textContent=on?'Arrêter la rotation':'Rotation auto'
 }
 spin(spinning)
 $('spin').onclick=()=>{spin(!spinning);request()}
 let probe,baseExposure,stars,violet,ember
 function environment(index){
  const [,bg,tint,exposure]=profiles[index]
  $('sky').style.filter=index===2?'hue-rotate(188deg) saturate(.72)':''
  renderer.shadowMap.needsUpdate=true
  mode=index
  room.visible=mode===0
  $('scaleInfo').hidden=mode!==3
  $('moor').disabled=mode!==0
  camera.far=mode===3||mode===5?410:70
  camera.updateProjectionMatrix()
  if(mode===3){angle=-.67;elevation=.57;zoom=1}
  sun.intensity=index===4?4.1:index?5.4:3.8
  rim.intensity=index?1.72:3.2
  baseExposure=exposure
  world.fog=index?null:new T.FogExp2(bg,.079)
  world.background=index>=4?(stars??=starfield(T)):index?null:new T.Color(bg)
  sun.color.set(index===1?0xffbd80:0xfff0dc);rim.color.set(tint)
  sun.position.set(index===1?-4:1,index?3:5,2)
  if(index===5){angle=-.65;elevation=.22;zoom=1;world.background=ember??=starfield(T,false,true);rim.intensity=3.1;sun.intensity=3.6;sun.position.set(-2,4,2)}
  if(index===4){
   if($('previewKind').value==='hive')world.background=violet??=starfield(T,true)
   angle=-.49;elevation=.37
   sun.position.set(1.7,3,-1.7);rim.position.set(-2,1.3,3);rim.intensity=1.94;rim.color.set(0xb1cbfc)
  }else rim.position.set(-1,1,-3)
  const texture=document.createElement('canvas')
  texture.width=512;texture.height=256
  const g=texture.getContext('2d')
  g.fillStyle='#081223';g.fillRect(0,0,512,256)
  if(index){
   const x=index===1?174:322
   const c=g.createRadialGradient(x,297,100,x,297,184)
   c.addColorStop(0,'#0b172b');c.addColorStop(.82,index===1?'#e78753':'#5288c6')
   c.addColorStop(.9,'#e1faff');c.addColorStop(.94,'#4573ac');c.addColorStop(1,'#081223')
   g.fillStyle=c;g.fillRect(0,0,512,256)
  }else{
   for(let j=0;j<12;j++){
    g.fillStyle=j%3?'#a1c8df':'#f1bc8a';g.fillRect(j*43,60,8,90)
    g.fillStyle='white';g.fillRect(j*43,32,36,14)
   }
  }
  const tex=new T.CanvasTexture(texture)
  tex.colorSpace=T.SRGBColorSpace
  probe?.dispose();probe=generator.fromEquirectangular(tex);tex.dispose()
  world.environment=probe.texture
 }
 const grey=new T.MeshStandardMaterial({color:0x344653,metalness:.69,roughness:.48})
 const dark=new T.MeshStandardMaterial({color:0x17232f,metalness:.45,roughness:.46})
 const amber=new T.MeshStandardMaterial({color:0xe98e36,metalness:.32})
 const strip=new T.MeshBasicMaterial({color:0xbceaff,toneMapped:false})
 const shuttle=new T.Group()
 body.add(shuttle);shuttle.visible=false
 const capsule=new T.Mesh(new T.CapsuleGeometry(.048,.146,4,10),amber)
 capsule.rotation.z=Math.PI/2;shuttle.add(capsule)
 for(const side of [-1,1]){
  const skid=new T.Mesh(cube,grey)
  skid.scale.set(.142,.026,.046);skid.position.set(-.023,.052*side,0);shuttle.add(skid)
  const light=new T.Mesh(cube,strip)
  light.scale.set(.036,.024,.024);light.position.set(-.108,.052*side,0);shuttle.add(light)
 }
 const red=new T.MeshBasicMaterial({color:0xff8247,toneMapped:false})
 // Cut away only the near side of the building when orbiting.
 const cutaway=new T.Plane()
 renderer.localClippingEnabled=true
 const batches=new Map()
 function block(mat,x,y,z,w,h,d,a=0){
  if(!batches.has(mat))batches.set(mat,[])
  const obj=new T.Object3D()
  obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.z=a;obj.updateMatrix()
  batches.get(mat).push(obj.matrix)
 }
 block(dark,0,-1.34,0,40,.1,40)
 for(let i=-8;i<=8;i++){
  for(let j=-5;j<=5;j++)block(grey,i*1.6,-1.283,j*1.2,1.58,.025,1.18)
  for(const s of [-1,1]){
   block(grey,i*1.6,-1.257,s*1.206,1.58,.015,.028)
   block(dark,i*1.6,-1.255,s*1.36,1.6,.04,.12)
   block(strip,i*1.6,-1.23,s*1.36,1.31,.012,.026)
   for(let k=0;k<8;k++)block(amber,i*1.6+k*.2,-1.26,s*1.51,.112,.025,.038)
  }
 }
 for(const s of [-1,1]){
  block(dark,0,1.7,s*5.7,30,7,.25)
  block(dark,s*9,1,0,.4,9,12)
  for(let i=-5;i<=5;i++){
   const x=i*1.58
   block(grey,x,1.52,s*5.4,.15,6,.37)
   block(strip,x+.18,1.88,s*5.18,.041,3.14,.043)
   block(grey,x+.78,.04,s*5.26,1.46,2.1,.09)
   for(const y of [-.6,.29,.88]){
    block(dark,x+.8,y,s*5.15,1.38,.14,.12)
    block(y<0?red:strip,x+.8,y,s*5.075,.74,.03,.044)
   }
   block(amber,x,3.36,0,.14,.16,10.8)
   block(strip,x,3.25,s*2.7,.1,.045,4.35)
  }
  for(const x of [-2.4,2.4]){
   block(grey,x,-1.11,s*.88,.24,.34,.23)
   block(red,x,-.92,s*.88,.22,.035,.21)
  }
 }
 for(const [mat,items] of batches){
  const wall=mat.clone()
  wall.clippingPlanes=[cutaway]
  const mesh=new T.InstancedMesh(cube,wall,items.length)
  items.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.receiveShadow=true;room.add(mesh)
 }
 // Painted docking grid and bay numbering on a single transparent plane.
 const markings=document.createElement('canvas')
 markings.width=2048;markings.height=1024
 const ink=markings.getContext('2d')
 ink.fillStyle='#bad0d9';ink.strokeStyle='#c8e3ee';ink.lineWidth=3
 ink.font='bold 76px monospace';ink.fillText('05',380,780)
 ink.font='bold 24px monospace';ink.fillText('SILLAGE   /   CALE ORBITALE',506,774)
 ink.fillStyle='#f9a735';ink.fillRect(366,722,8,61)
 for(let i=0;i<150;i++){
  const x=i*14
  ink.fillStyle=i%5?'#607786':'#c6def2'
  ink.fillRect(x,512,3,i%5?7:19)
  for(const z of [296,702])ink.fillRect(x,z,9,2)
 }
 for(const x of [430,1618]){
  ink.beginPath();ink.arc(x,512,65,0,2*Math.PI);ink.stroke()
  ink.fillRect(x-93,511,186,3);ink.fillRect(x-1,422,3,180)
 }
 const deck=new T.Mesh(new T.PlaneGeometry(10,5),new T.MeshBasicMaterial({map:new T.CanvasTexture(markings),transparent:true,opacity:.59,depthWrite:false,clippingPlanes:[cutaway]}))
 deck.rotation.x=-Math.PI*.5;deck.position.y=-1.263;room.add(deck)
 // Vertex attributes retain baked ambient visibility, surface class and
 // emissive inserts without splitting the hull into hundreds of draw calls.
 const material=new T.MeshStandardMaterial({vertexColors:true,metalness:1,roughness:1,side:T.DoubleSide})
 const condition={value:0},atlas={value:null},nacre={value:false}
 const relief={value:null},impact={value:new T.Vector2()}
 const service=serviceFinish(T,canvas,request)
 const loadAtlas=plating(T,atlas,relief,canvas,request)
 function finishFor(data){
  const size=atlasSize(data.authored,$('graphics').value,mobile)
  nacre.value=data.authored==='hive'
  service.select(data.authored,mobile?1024:size)
  loadAtlas(data.authored,Math.min(size,renderer.capabilities.maxTextureSize))
 }
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{serviceMap:service.serviceMap,rempart:service.rempart,impact,reliefMap:relief})
  shader.uniforms.platingMap=atlas;shader.uniforms.nacre=nacre;shader.uniforms.hatch=hatch
  shader.uniforms.condition=condition;shader.uniforms.elapsed=elapsed
  shader.vertexShader='attribute vec3 resting;varying vec3 bindPos;varying vec2 plateUV; attribute vec3 surface; varying vec3 finish; varying vec3 hullPos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nplateUV=uv;bindPos=resting;finish=surface;hullPos=position;')
  shader.fragmentShader=sheetGLSL+scars+'\nuniform sampler2D serviceMap; uniform bool rempart; uniform sampler2D reliefMap; varying vec2 plateUV; uniform sampler2D platingMap; uniform bool nacre; uniform float hatch; varying vec3 finish; varying vec3 hullPos; uniform float condition, elapsed;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`#include <color_fragment>
    vec3 ink=vec3(.5,0.,0.);
    if(plateUV.x>=0.)ink=texture2D(platingMap,plateUV).rgb;
    vec3 grooves=vec3(.5);
    if(plateUV.x>=0.&&!nacre)grooves=texture2D(reliefMap,plateUV).rgb;
    float scar=fractureMask(hullPos,condition);
    if(nacre&&scar>.965)discard;
    float etch=ink.r-.5;
    float stencil=ink.b;
    vec3 cell=floor(hullPos*vec3(19.,33.,36.));
    float lot=fract(sin(dot(cell,vec3(17.2,41.3,9.3)))*416.73);
    vec3 p=hullPos*vec3(5.,14.,14.);
    vec3 edge=abs(fract(p)-.5);
    vec3 mask=smoothstep(vec3(.472),vec3(.5),edge)*max(vec3(0.),1.-fwidth(p)*2.);
    float seam=max(mask.x,max(mask.y,mask.z));
    float scuff=sin(hullPos.y*1370.+sin(hullPos.x*23.))*sin(hullPos.z*831.+lot);
    vec2 mill=hullPos.yz*vec2(387.,419.);
    float brush=sin(mill.x+sin(7.*mill.x)+.72*sin(hullPos.x*18.))*
                cos(mill.y+.4*lot)*(1.-smoothstep(.65,3.,length(fwidth(mill))));
    float weld=seam*(.48+.38*sin(dot(hullPos,vec3(276.,183.,196.))));
    float abrasion=1.-smoothstep(.04,.31,length(hullPos-vec3(.39,.2,.29)));
    float wear=condition*clamp(.19+.32*lot+.12*scuff+.58*abrasion+.37*seam,0.,1.);
    float grain=fract(sin(dot(floor(hullPos*760.),vec3(73.3,19.7,52.3)))*416.73)-.5;
    grain*=1.-smoothstep(.4,2.,length(fwidth(hullPos*760.)));
    float chipped=smoothstep(.72,.97,lot+grain*.32)*seam*condition;
    if(rempart){seam=0.;weld=0.;brush=0.;chipped=0.;wear=0.;}
    if(finish.y>.90){
     // No etched plating or hull seams on an optical surface.
     grooves=vec3(.5);
     ink=vec3(.5,0.,0.);
     brush=weld=wear=chipped=grain=etch=0.;
     vec3 ray=reflect(-normalize(vViewPosition),normalize(vNormal));
     float glint=smoothstep(.22,.96,dot(ray,normalize(vec3(-.6,.35,.92))));
     diffuseColor.rgb=vec3(1.,.51,.086)*(.74+.26*glint);
    }else if(nacre){
     float rim=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.);
     diffuseColor.rgb*=mix(vec3(1.05,.99,.96),vec3(.69,.85,1.17),rim*ink.b);
     diffuseColor.rgb*=1.+etch*1.35;
     brush=weld=wear=chipped=0.;
    }else{
    if(finish.z<.5){
     float intact=1.-condition*smoothstep(.25,.87,lot+.24*scuff);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.095,.023),ink.g*intact);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.048,.056,.067),stencil*intact);
    }
    if(!rempart){
    diffuseColor.rgb*=1.+.89*etch+.085*brush+.18*weld+.21*grain+.54*chipped;
    // Reduce grain on flat ceramic plates, darken recessed seams and
    // catch the light on the shiny lip. Uses the existing packed map.
    float lip=smoothstep(.04,.22,etch);
    float cavity=smoothstep(.09,.32,-etch);
    diffuseColor.rgb*=1.+.14*lip-.32*cavity-.11*grain;
    float scorch=scar;
    diffuseColor.rgb*=1.-.25*seam-.25*wear-.79*scorch;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.39,.34,.29),wear*step(.91,lot)*.75);
    }
    }
    ${historyGLSL}
    diffuseColor.rgb*=1.-scar*.90;
    // Scorched cross section and exposed warm service conduits in model space.
    vec2 wound=hullPos.xy-impact;
    float rim=length(wound)+.009*sin(wound.y*205.)+.014*cos(wound.x*127.);
    float radius=.155*smoothstep(.22,.96,condition);
    float opening=(1.-smoothstep(radius-.013,radius+.005,rim))*smoothstep(.2,.41,condition);
    vec2 machinery=fract((wound+vec2(hullPos.z*.12,0.))*vec2(20.,36.));
    float rib=step(machinery.x,.18)+step(machinery.y,.13);
    vec3 compartment=vec3(.014,.019,.024)+.052*rib;
    diffuseColor.rgb=mix(diffuseColor.rgb,compartment,opening);
   `)
   .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
    vec3 dx=dFdx(-vViewPosition),dy=dFdy(-vViewPosition);
    vec2 ux=dFdx(plateUV),uy=dFdy(plateUV);
    vec3 sx=cross(dy,normal),sy=cross(normal,dx);
    vec3 tx=sx*ux.x+sy*uy.x,ty=sx*ux.y+sy*uy.y;
    float inv=inversesqrt(max(1.e-18,max(dot(tx,tx),dot(ty,ty))));
    normal=normalize(normal+inv*1.6*((grooves.r-.5)*tx+(grooves.g-.5)*ty));
    if(rempart){
      float det=dot(dx,sx);
      vec3 grad=dFdx(press)*sx+dFdy(press)*sy;
      normal=normalize(normal-.00083*sign(det)*grad/max(abs(det),1.e-10));
    }`)
   .replace('#include <roughnessmap_fragment>' ,'float roughnessFactor=clamp(finish.x+.73*(grooves.b-.5)+.28*scar-.48*etch+.1*ink.g+.1*grain-.16*chipped+.07*brush-.11*weld+.32*wear,.17,.98); if(rempart)roughnessFactor=clamp(roughnessFactor+.27*dirt-.17*polished-.09*bare+.1*hot-.34*satin,.18,.94);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=clamp(finish.y+.19*etch-.32*ink.g,0.,1.); if(rempart)metalnessFactor=mix(mix(metalnessFactor,.93,bare),.13,dirt*.69);')
   .replace('#include <emissivemap_fragment>',`float cabin=step(.85,diffuseColor.r)*step(.28,diffuseColor.g)*step(diffuseColor.b,.42);
    float cycle=sin(elapsed*.39+floor(hullPos.x*18.)*7.+sign(hullPos.y)*2.);
    totalEmissiveRadiance=finish.z*diffuseColor.rgb*mix(4.,.04+3.4*smoothstep(-.83,-.65,cycle),nacre?0.:cabin);
    if(finish.y>.90)totalEmissiveRadiance+=.34*diffuseColor.rgb;
    if(nacre){
     float wave=.5+.5*cos(5.*hullPos.x-2.8*elapsed);
     float power=.54+.35*wave+1.1*hatch;
     totalEmissiveRadiance*=vec3(1.,.51,.19)*power;
     float gill=abs(hullPos.y)-.665+.14*hullPos.x+.247*hullPos.x*hullPos.x;
     float rimGlow=exp(-34.*abs(hullPos.z)-11.*abs(gill));
     totalEmissiveRadiance+=vec3(.73,.126,.012)*rimGlow*power;
    }
    totalEmissiveRadiance*=1.-smoothstep(.08,.44,scar);
    float spark=(.7+.3*sin(elapsed*24.+hullPos.x*124.));
    totalEmissiveRadiance+=vec3(2.,.35,.04)*opening*spark*(.7*step(.91,machinery.y)+smoothstep(radius-.028,radius,rim));`)
 }
 let strokeStart=0,strokeFrom=0
 const industrialViews={
  dard:['dard','Écailles',.8,.46],
  hauler:['cabestan','Ouverture',.69,.67],salvager:['etau','Ouverture',.69,.67],
  miner:['basalte','Avance',.69,.67],fork:['elingue','Course',.69,.67],
  lab:['spectre','Angle',1.06,.33],survey:['prisme','Optique',1.06,.33],
  courier:['fleche','Éventail',.69,1.06],carrier:['essaim','Baies',.48,.34],
  frigate:['vigie','Repli radar',.76,.53],
  'vigie-a':['vigie-a','Évents',.57,.48],'vigie-c':['vigie-c','Obturateur',.54,.48],tanker:['atlas','Raccords',.54,.56],
  flagship:['citadelle','Hangars',.61,.39],corvette:['epervier','Flèche des ailes',.68,.78],
  supply:['noria','Fret',.53,.61],destroyer:['foudre','Recul',.69,.55],
  cistern:['soute','Conduites',.5,.4],tender:['nourrice','Bras',.45,.89]
 }
 const framing={dard:[1.26,1.2],'vigie-a':[1.27,1.21],'vigie-c':[1.32,1.21],frigate:[1.28,1.19],tanker:[1.36,1.26],flagship:[1.37,1.28],corvette:[1.43,1.32],supply:[1.28,1.19],destroyer:[1.2,1.12],cistern:[1.36,1.25],tender:[1.32,1.23],courier:[1.13,1.1],carrier:[1.36,1.28],lab:[1.21,.89],survey:[1.15,1.14],fork:[1.16,1.16],miner:[1.12,1.12],
  salvager:[1.24,1.24],hauler:[1.34,1.09]}
 let mesh,source,wings=[],angle=-.67,elevation=.57,zoom=1,deploy=0,desired=0,raf=0,visible=false,last=0
 function geometry(data){
  const geo=new T.BufferGeometry(),n=data.points.length/10
  const uv=new Float32Array(2*n).fill(-1)
  if(data.uv)uv.set(data.uv)
  const pos=new Float32Array(3*n),norm=new Float32Array(3*n),colors=new Float32Array(3*n),surface=new Float32Array(3*n),c=new T.Color()
  for(let i=0;i<n;i++){
   const a=i*10,b=i*3,v=data.points
   const ao=Math.hypot(v[a+3],v[a+4],v[a+5])
   for(let j=0;j<3;j++){pos[b+j]=v[a+j];norm[b+j]=v[a+j+3]/ao}
   c.setRGB(Math.abs(v[a+6]),Math.abs(v[a+7]),Math.abs(v[a+8]),T.SRGBColorSpace)
   const ceramic=c.r>.47&&c.b>.31,paint=c.r>c.b*1.7,metal=c.r<.1
   c.multiplyScalar(.34+.66*ao).toArray(colors,b)
   surface[b]=v[a+6]===Math.fround(18/255)&&v[a+7]===Math.fround(62/255)?.13:ceramic?.48:paint?.39:metal?.31:.33
   surface[b+1]=ceramic?.16:paint?.32:metal?.57:.76
   // The polished primary shares its alloy with the textured thermal blanket.
   // Only the forward, gold-coated facets get the optical finish.
   if(data.authored==='survey'&&v[a]>.58&&v[a]<.664&&Math.hypot(v[a+1],v[a+2])<.475&&v[a+6]===Math.fround(244/255)&&v[a+7]===Math.fround(178/255)){
    surface[b]=.17
    surface[b+1]=.93
   }
   surface[b+2]=v[a+9]
  }
  for(const [k,v] of Object.entries({position:pos,normal:norm,color:colors,surface}))geo.setAttribute(k,new T.BufferAttribute(v,3))
  geo.setAttribute('resting',['cruiser','dread','hive','tanker'].includes(data.authored)?new T.BufferAttribute(pos.slice(),3):geo.attributes.position)
  geo.setAttribute('uv',new T.BufferAttribute(uv,2))
  geo.setIndex(new T.BufferAttribute(data.faces,1))
  return geo
 }
 let openBay=location.hash==='#inspection',shownKind
 const tech=inspection(T,body,canvas,request)
 canvas.addEventListener('pointerup',e=>{if(visible)tech.tap(e,camera,mesh)})
 function put(data,kind){
  if(source===data)return
  renderer.shadowMap.needsUpdate=true
  source=data;length=exhibits[kind][1]
  const view=industrialViews[kind]
  const [sheet,label,yaw,pitch]=view||[kind,'Ouverture',kind==='cathedrale'?.43:.69,kind==='orque'?.33:.24]
  $('gripLabel').textContent=label
  $('gripControl').hidden=!view||!data.rig?.fitting
  $('grip').value=0
  $('serviceLink').hidden=kind!=='cruiser'
  const patina=document.getElementById('patina')
  patina.hidden=!['dread','hive','tanker','cruiser'].includes(kind)
  patina.textContent='Voir avant'
  patina.onclick=()=>{const show=patina.textContent==='Voir après';service.rempart.value=show&&!!service.serviceMap.value;patina.textContent=show?'Voir avant':'Voir après';request()}
  const hasSheet=!!view||['bastide','orque','cathedrale'].includes(kind)
  $('designLinks').hidden=!hasSheet
  if(hasSheet){
   $('sketch').href='concepts/'+sheet+'.png'
   $('elevations').href='planches/'+sheet+'.webp'
   if(shownKind!==kind){angle=yaw;elevation=pitch}
  }
  shuttle.visible=false
  $('deploy').textContent=(['vesper','palan','dard','courier','corvette','frigate','vigie-a','vigie-c'].includes(kind))&&data.authored?'Ouïes moteur':data.rig?.passage&&data.authored?'Blindage':'Radiateurs'
  $('salute').hidden=!data.rig?.passage&&!data.rig?.mounts&&!data.rig?.petals&&!data.rig?.bays&&!data.rig?.fitting
  $('salute').textContent=data.rig?.passage?'Transit et poussée':data.rig?.doors?'Soute et batteries':data.rig?.fitting?.label??(data.rig?.bays?'Ouvrir les hangars':data.rig?.petals?'Ouvrir la ruche':'Essai batteries')
  salute=-1;hatch.value=0
  if(swarm)swarm.visible=false
  canvas.dataset.drones='0'
  brood?.(0,0);canvas.dataset.larvae='0'
  const organic=kind==='hive',special=organic||kind==='halo'
  $('heal').hidden=!organic;healing=-1
  impact.value.set(-.42,-.51)
  for(const id of ['inspectTech','yard','finish7','deploy'])$(id).hidden=special
  if(mode===4)world.background=organic?(violet??=starfield(T,true)):stars
  $('sky').classList.toggle('organic',organic)
  if(special){deploy=desired=0;$('deploy').dataset.position='closed';$('deploy').setAttribute('aria-pressed','false')}
  engines.forEach((lamp,i)=>{
   lamp.visible=!special&&(i<(['vigie-c','palan','vesper'].includes(kind)?1:2)||kind==='flagship'&&!data.authored||kind==='dread'&&i===2)
   if(special)return
   lamp.position.set(-1.69,(i%2?1:-1)*(i<2?(data.rig?.fitting?.span??fleet[kind]?.span??.38):kind==='dread'?0:.23),0)
   lamp.scale.setScalar(i<2?.83:.44)
  })
  if(mesh){body.remove(mesh);mesh.geometry.dispose()}
  for(const parts of wings)body.remove(parts[0])
  wings=[]
  const geo=geometry(data)
  mesh=new T.Mesh(geo,material);mesh.castShadow=mesh.receiveShadow=true;body.add(mesh)
  const keepPanel=tech.open&&shownKind===kind
  const slot=Number($('slot').value)
  if(!keepPanel)tech.close()
  tech.mount(mesh,kind.startsWith('vigie-')?'frigate':kind);shownKind=kind
  if(keepPanel)tech.select(slot)
  if(special)return
  if(openBay){tech.select(0);openBay=false}
  // No ventral hinges below the cargo bay or scientific instruments.
  if(view&&!['hauler','salvager','miner'].includes(kind))return
  // Two articulated radiator leaves swing away from the ventral service spine.
  for(const sign of [-1,1]){
   const leaves=[]
   const h=({cruiser:.23,dread:.27,corvette:.22,courier:.21,survey:.23,salvager:.32,miner:.3,supply:.4})[kind]||.3
   for(let j=0;j<3;j++){
    const leaf=new T.Group()
    if(!j){leaf.position.set(-.65,.083*sign,-h-.105);body.add(leaf)}
    else{leaf.position.set(0,sign*.366,j%2?-.021:.021);leaves[j-1].add(leaf)}
    leaves.push(leaf)
    function part(mat,x,y,z,w,d,h){
     const piece=new T.Mesh(cube,mat)
     piece.position.set(x,sign*y,z);piece.scale.set(w,d,h);piece.castShadow=true;piece.receiveShadow=true;leaf.add(piece)
    }
    part(dark,0,.183,0,.79,.34,.026)
    part(grey,0,.183,-.016,.71,.3,.009)
    part(amber,0,0,0,.77,.019,.036)
    for(const s of [-1,1])part(grey,s*.366,.18,.016,.026,.354,.022)
   }
   wings.push(leaves)
  }
 }
 let salute=-1,healing=-1,cycle=0
 $('heal').onclick=()=>{
  healing=performance.now()
  $('wear').value=100;request()
 }
 $('grip').oninput=()=>{salute=-1;request()}
 $('salute').onclick=()=>{
  $('grip').value=0
  cycle=0;salute=performance.now()
  request()
 }
 function frame(time){
  raf=0
  if(!visible||document.hidden||document.getElementById('bay35'))return
  const dt=Math.min(.15,(time-last)/1000);last=time
  if(desired!==deploy||lock!==Number(moored))renderer.shadowMap.needsUpdate=true
  if(active)elapsed.value+=dt
  const target=Number(moored)
  lock+=Math.sign(target-lock)*Math.min(Math.abs(target-lock),dt*.64)
  const latch=mode===0?lock*lock*(3-2*lock):0
  updateWorks(mode,elapsed.value,latch,length,camera.aspect)
  body.position.y=-.05*latch
  for(const lamp of engines)lamp.material.opacity=1-.93*latch
  if(deploy!==desired){
   const progress=Math.max(0,(time-strokeStart)/1750)
   deploy=strokeFrom+Math.sign(desired-strokeFrom)*Math.min(Math.abs(desired-strokeFrom),progress)
   if(progress>=Math.abs(desired-strokeFrom))deploy=desired
  }
  if(deploy===desired)$('deploy').dataset.position=desired?'open':'closed'
  if(healing>=0){
   const f=Math.max(0,1-Math.max(0,time-healing-700)/3800)
   condition.value=f;$('wear').value=Math.round(f*100)
   if(!f)healing=-1
   renderer.shadowMap.needsUpdate=true
  }
  if(source.rig?.habitat){
   spinHabitat(source,elapsed.value*.19)
   renderer.shadowMap.needsUpdate=true
  }
  if(!source.rig?.passage)articulate(source,deploy)
  // Shader compilation can stall a frame on mobile. Preserve the release phase.
  if(salute<0)cycle=0
  else{
   cycle+=Math.min(.36,Math.max(0,(time-salute)/1000))
   salute=time
  }
  const duration=source.rig?.petals?4.1:3.4
  if(cycle>=duration)salute=-1
  const turn=salute<0?0:Math.min(1,cycle/.82,(duration-cycle)/.85)
  const opened=salute<0&&!$('gripControl').hidden?Number($('grip').value)/100:turn*turn*(3-2*turn)
  if(!$('gripControl').hidden)canvas.dataset.grip=String(Math.round(opened*100))
  else if(canvas.dataset.grip)delete canvas.dataset.grip
  let angleJet=0
  if(source.rig?.passage){
   const steer=opened*Math.sin(cycle*2.9)
   articulate(source,deploy,undefined,steer)
   expose(source,deploy)
   angleJet=source.rig.turn*.22||0
   engines.slice(0,2).forEach((lamp,i)=>lamp.position.set(-1.19-.5*Math.cos(angleJet),
    (i?1:-1)*source.rig.passage.span-.5*Math.sin(angleJet),0))
   shuttle.visible=salute>=0&&!tech.open
   shuttle.position.x=-2.32+4.64*cycle/duration
   canvas.dataset.transit=shuttle.visible?String(shuttle.position.x):''
   renderer.shadowMap.needsUpdate=true
  }else canvas.dataset.transit=''
  runJets(shownKind,source.rig?.fitting?.span??fleet[shownKind]?.span,elapsed.value,
    (fleet[shownKind]||source.rig?.fitting)&&!tech.open&&!latch?Math.max(opened*.74,mode===5?port?.thrust||0:0):0,angleJet)
  if(source.rig?.petals){
   hatch.value=opened
   if(opened&&!brood)brood=broodDisplay(T,body,()=>geometry(ship([255,154,56],false,true,'larva')))
   if(brood)canvas.dataset.larvae=String(brood(cycle,opened))
  }
  if(source.authored==='carrier'){
   if(opened&&!swarm){
    const drone=geometry(ship([255,146,62],false,true,'drone'))
    const finish=new T.MeshStandardMaterial({vertexColors:true,metalness:.45,roughness:.36})
    swarm=new T.Group()
    for(let i=0;i<6;i++)swarm.add(new T.Mesh(drone,finish))
    body.add(swarm)
   }
   let count=0
   if(swarm){
    swarm.visible=opened>0
    swarm.children.forEach((unit,i)=>{
     const side=i%2?1:-1,pair=Math.floor(i/2)
     const pose=bayFlight(pair,cycle)
     if(pose.flying)count++
     unit.position.set(pose.x,side*pose.y,pose.z)
     unit.rotation.set(side*pose.bank,-pose.bank*.56,side*(Math.PI/2-pose.turn))
     unit.scale.setScalar(.143)
    })
   }
   canvas.dataset.drones=String(count)
  }
  const travel=source.authored==='destroyer'&&salute>=0?Math.max(recoil(cycle-.35),recoil(cycle-1.42),recoil(cycle-2.49)):opened
  // Three complete drill revolutions with acceleration and braking in the dock.
  const phase=Math.min(1,cycle/duration)
  const toolTime=shownKind==='lab'?(salute<0?opened*duration:cycle):shownKind==='miner'?phase*phase*(3-2*phase)*6*Math.PI/5:cycle
  const moved=source.rig?.fitting?operate(source,travel,toolTime):
    source.rig?.bays?slideBays(source,opened):source.rig?.petals?openHive(source,opened,cycle-1.42):aimBatteries(source,m=>{
   const age=cycle-1.08-(m.side>0?.27:0)-(m.x<0?.55:0)
   return {bearing:m.side*opened*(m.x<0?1.12:.84),pitch:opened*.26,age}
  })
  if(openHold(source,opened)||moved)renderer.shadowMap.needsUpdate=true
  canvas.dataset.batteries=salute<0?'rest':'active'
  syncRig(source,mesh.geometry)
  const f=1-deploy*deploy*(3-2*deploy)
  wings.forEach(([a,b,c],i)=>{
   const s=i?1:-1
   a.rotation.x=-s*.18*f
   b.rotation.x=-s*3.085*f
   c.rotation.x=s*3.085*f
  })
  tech.overlay(mode!==4&&mode!==5)
  const rotating=spinning&&!tech.open&&!pointers.size
  if(rotating)angle+=dt*Math.PI/9
  const clearance=framing[shownKind]?.[camera.aspect>1?0:1]??1
  const radius=clearance*(mode===4?5.25:6.23)*Math.max(1,(mode===4?1.32:1.13)/camera.aspect)/zoom
  camera.position.set(Math.sin(angle)*Math.cos(elevation)*radius,Math.sin(elevation)*radius,Math.cos(angle)*Math.cos(elevation)*radius)
  cutaway.normal.copy(camera.position).normalize().negate()
  cutaway.constant=elevation<0?.65:1.55
  if(world.fog)world.fog.density=.32/radius
  // Meter the direct light against the current viewing angle.
  const keyFacing=-cutaway.normal.dot(sun.position)/sun.position.length()
  renderer.toneMappingExposure=baseExposure*(1.12-.2*keyFacing)
  const moving=tech.update(camera,dt,reduced.matches)
  if(moving)renderer.shadowMap.needsUpdate=true
  for(const lamp of brakes){
    const power=mode===5?port?.braking||0:0
    lamp.visible=power>.01;lamp.scale.setScalar(.54*power)
  }
  const transit=port?.update(camera,length,shownKind,elapsed.value,mode,source.points,active&&!tech.open)
  if(mode===5&&port)renderer.toneMappingExposure*=port.exposure
  if(mode===5&&port?.distance){
   renderer.shadowMap.needsUpdate=true
   renderer.toneMappingExposure*=.85+.22*Math.min(1,port.distance/15)
   ;(lens30??=lensPass(T,renderer))(world,camera,port.distance)
  }else renderer.render(world,camera)
  port?.after()
  if(transit)request()
  renderer.shadowMap.autoUpdate=false
  if(moving||healing>=0||salute>=0||desired!==deploy||lock!==target)request()
  else if(rotating)timer=setTimeout(request,mobile?24:12)
  else if(active)timer=setTimeout(request,mobile?65:32)
 }
 function request(){
  clearTimeout(timer)
  if(visible&&!raf&&!document.hidden)raf=requestAnimationFrame(frame)
 }
 $('activity').onclick=()=>{
  active=!active;$('activity').setAttribute('aria-pressed',String(active));request()
 }
 $('moor').onclick=()=>{
  moored=!moored
  $('moor').textContent=moored?'Larguer':'Amarrer'
  $('moor').setAttribute('aria-pressed',String(moored))
  renderer.shadowMap.needsUpdate=true
  if(reduced.matches)lock=Number(moored)
  request()
 }
 function resize(){
  if(!visible)return
  camera.aspect=innerWidth/innerHeight
  const aspect=camera.aspect/1.6
  for(const field of [stars,violet,ember])if(field){
   field.repeat.set(Math.min(1,aspect),Math.min(1,1/aspect))
   field.offset.set((1-field.repeat.x)/2,(1-field.repeat.y)/2)
  }
  camera.updateProjectionMatrix()
  const budget=({eco:650000,balanced:1300000,high:2200000,film:3600000})[$('graphics').value]||
    (renderer.capabilities.maxTextureSize<8192?850000:mobile?1450000:3200000)
  renderer.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt(budget/(innerWidth*innerHeight))))
  renderer.setSize(innerWidth,innerHeight,false);request()
 }
 const pointers=new Map()
 const gap=()=>{
  const [a,b]=pointers.values()
  return Math.max(12,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
 }
 canvas.onpointerdown=e=>{spin(false);canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,e)}
 canvas.onpointermove=e=>{
  const pointer=pointers.get(e.pointerId)
  if(!pointer)return
  if(pointers.size===2){
   const before=gap();pointers.set(e.pointerId,e)
   zoom=Math.max(.78,Math.min(2.4,zoom*gap()/before))
  }else{
   angle-=(e.clientX-pointer.clientX)*5/innerWidth
   elevation=Math.max(-1.35,Math.min(1.35,elevation+(e.clientY-pointer.clientY)*4/innerHeight))
   pointers.set(e.pointerId,e)
  }
  request()
 }
 canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
 canvas.onwheel=e=>{e.preventDefault();zoom=Math.max(.78,Math.min(2.4,zoom*Math.exp(-e.deltaY*.001)));request()}
 $('lighting').onchange=e=>{if(e.target.selectedIndex===5){port??=createPort(T,world,canvas,request,mobile,sun,rim);port.transition('arriving',null,true)}environment(e.target.selectedIndex);request()}
 $('deploy').onclick=()=>{renderer.shadowMap.needsUpdate=true;strokeStart=performance.now();strokeFrom=deploy;desired=1-desired;$('deploy').dataset.position='moving';if(reduced.matches)deploy=desired;$('deploy').setAttribute('aria-pressed',String(!!desired));request()}
 $('wear').oninput=e=>{healing=-1;condition.value=e.target.value/100;request()}
 addEventListener('resize',resize)
 document.addEventListener('visibilitychange',request)
 if(location.hash==='#chantier')$('lighting').selectedIndex=3
 environment($('lighting').selectedIndex)
 const cinema=flightCamera(T,renderer,canvas,material,geometry,flare)
 return {
  berth(inside){
   spin(false);tech.close()
   $('lighting').selectedIndex=5
   if(mode!==5)environment(5)
   port??=createPort(T,world,canvas,request,mobile,sun,rim)
   port.transition(inside?'arriving':'leaving',null,true)
  },
  transfer(direction,cb){
   spin(false);tech.close()
   if(mode!==5){$('lighting').selectedIndex=5;environment(5)}
   port.transition(direction,cb,reduced.matches)
  },
  armament(){if(!['halo','hive'].includes(shownKind))tech.select(2)},
  panel(){tools(false);toggle.hidden=false;request()},
  unberth(){
   tools(true)
   port?.reset()
   if(mode===5){$('lighting').selectedIndex=0;environment(0)}
  },
  tour(){
   $('lighting').selectedIndex=4
   environment(4);spin(!reduced.matches);tools(false);request()
  },
  flight(frame){
   finishFor(frame.player)
   impact.value.set(...(frame.position.scar||[-.42,-.51]))
   condition.value=frame.wear;elapsed.value=frame.time
   return cinema({...frame,env:probe.texture})
  },
  show(data,kind,close){
   impact.value.set(-.42,-.51)
   if(healing<0)condition.value=$('wear').value/100
   if(!visible||close!==this.close)zoom=close?1.52:1
   toggle.hidden=false;this.close=close;visible=true;canvas.hidden=false
   $('sky').style.filter=$('lighting').selectedIndex===2?'hue-rotate(188deg) saturate(.72)':''
   finishFor(data);put(data,kind);resize()
  },
  hide(){toggle.hidden=true;$('sky').classList.remove('organic');clearTimeout(timer);visible=false;tech.close();$("dockTools").hidden=true;canvas.hidden=true;$('sky').style.filter=''}
 }
}
