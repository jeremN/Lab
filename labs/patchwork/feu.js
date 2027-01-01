import {island,dishes,order,serve,ready as canCook} from './ile.mjs'
import {cornea,straw,clay,bottleGlass} from './matieres.js'
import {atelier,random} from './fil.js?v=12'
import {duvet} from './feutre.js?v=13'
const T=THREE,$=s=>document.querySelector(s),{sin,cos,PI}=Math,rng=random(120)
const canvas=$('canvas'),out=$('output'),button=$('button')
const clamp=x=>Math.min(1,Math.max(0,x))
async function kitchen(){
 const [shapes,food]=await Promise.all([atelier('feu.bin?v=13'),atelier('camp.bin')])
 const save=island(),g=save.g
 let dish=Number(new URLSearchParams(location.search).get('plat'))
 if(!Number.isInteger(dish)||!dishes[dish]||!canCook(g,dish))dish=0
 function ingredient(i,hot){
   if(!dish)return shapes[hot?'pop':'mais']
   const k=dish===4&&i%2?1:dish
   return food[hot?dishes[k].cooked:dishes[k].shape]
 }
 function title(){
   $('#menu').textContent=dishes[dish].name+'  ›'
 }
 title()
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(26,1,.05,60)
 const renderer=new T.WebGLRenderer({canvas,antialias:true})
 renderer.shadowMap.enabled=true;renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xfff0de,1.93)
 sun.position.set(-4.9,6,1.22);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-4,right:4,bottom:-3,top:3,near:.1,far:16})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.004;sun.shadow.bias=-.0002;sun.shadow.radius=3
 const rim=new T.DirectionalLight(0xe0e5ff,2.48);rim.position.set(1,3,-4)
 const fire=new T.PointLight(0xff872d,1,2.2,1.8)
 scene.add(sun,rim,fire,new T.HemisphereLight(0xfff9ff,0xe1b094,1.01))
 const group=(parent,x=0,y=0,z=0)=>{
   const a=new T.Group();a.position.set(x,y,z);parent.add(a);return a
 }
 const wool=new T.MeshLambertMaterial({vertexColors:true})
 const enamel=new T.MeshStandardMaterial({vertexColors:true,metalness:.63,roughness:.36})
 const glass=bottleGlass()
 const gloss=new T.MeshStandardMaterial({vertexColors:true,roughness:.24})
 function model(parent,key,x=0,y=0,z=0,mat=wool){
   const o=new T.Mesh(shapes[key],mat)
   parent.add(o);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;return o
 }
 // Matte miniature dune. Keep the focal plane crisp around the paws.
 const bg=document.createElement('canvas');bg.width=1024;bg.height=768
 const ctx=bg.getContext('2d')
 const wash=ctx.createLinearGradient(0,0,0,768)
 wash.addColorStop(0,'#1b1d2b');wash.addColorStop(.33,'#414352');wash.addColorStop(.43,'#e4b687');wash.addColorStop(1,'#eed0aa')
 ctx.fillStyle=wash;ctx.fillRect(0,0,1024,768)
 ctx.filter='blur(11px)'
 for(let i=0;i<220;i++){
   ctx.fillStyle=['#12172233','#85879322','#11122044'][i%3]
   ctx.beginPath();ctx.arc(rng()*1024,rng()*237,rng()*88,0,2*PI);ctx.fill()
 }
 for(let i=0;i<28;i++){
   ctx.fillStyle=i%2?'#e7c39e':'#ffddaf'
   ctx.beginPath();ctx.ellipse(i*42,355+sin(i)*12,112,65,0,0,2*PI);ctx.fill()
 }
 const backdrop=new T.CanvasTexture(bg);backdrop.colorSpace=T.SRGBColorSpace;scene.background=backdrop
 scene.fog=new T.Fog(0xf0cdac,9.3,25)
 const map=document.createElement('canvas');map.width=map.height=1024
 const c=map.getContext('2d')
 c.fillStyle='#d9b795';c.fillRect(0,0,1024,1024)
 for(let i=0;i<171000;i++){
   const r=.42+2.6*rng()**8
   c.fillStyle=['#775642cc','#fff0c869','#603d3673','#fff5dcac'][i%4]
   c.fillRect(rng()*1024,rng()*1024,1.42*r,r*1.17)
 }
 // A separate sequence keeps the placement of stones independent of stippling.
 const grit=random(79)
 for(let i=0;i<1300;i++){
   const x=grit()*1024,y=grit()*1024,r=.63+grit()**3*3.1
   c.fillStyle=['#856244','#fff4d9','#703b23','#d17952','#593627'][i%5]
   c.beginPath();c.ellipse(x,y,r,r*.79,grit()*6.28,0,PI*2);c.fill()
   c.fillStyle='#ffedcabb';c.fillRect(x-r*.5,y-r*.6,r*.67,r*.5)
 }
 const sand=new T.CanvasTexture(map);sand.wrapS=sand.wrapT=T.RepeatWrapping;sand.repeat.set(5.1,5.1);sand.colorSpace=T.SRGBColorSpace
 const dune=new T.PlaneGeometry(26,22,130,110)
 const pos=dune.attributes.position
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getY(i)
   const f=clamp((Math.abs(z)-1.3)*.65)
   pos.setZ(i,f*(.053*sin(3*x+z)+.065*cos(1.87*z+x)+.037*rng())+
     clamp((z-3)/6)*(.072+.17*sin(x*1.35)+.071*sin(z*2.7+x)))
 }
 dune.computeVertexNormals()
 const floor=new T.Mesh(dune,new T.MeshStandardMaterial({map:sand,bumpMap:sand,bumpScale:.092}))
 // Offset the shadow lookups across a small disc, in shadow-map texels.
 floor.material.onBeforeCompile=shader=>{
   const chunk=T.ShaderChunk.shadowmap_pars_fragment
   shader.fragmentShader=shader.fragmentShader.replace('#include <shadowmap_pars_fragment>',
     chunk.replace('float getShadow(', 'float shadowTap(')+`
     float getShadow(sampler2D map,vec2 size,float bias,float radius,vec4 q){
       vec3 uv=q.xyz/q.w;
       if(uv.z>1.||any(greaterThan(abs(uv.xy-.5),vec2(.5))))return 1.;
       float visibility=0.;
       for(int i=0;i<12;i++){
         float a=float(i)*2.39996;
         vec2 tap=uv.xy+vec2(cos(a),sin(a))*sqrt(float(i))*1.28/size;
         visibility+=texture2DCompare(map,tap,uv.z+bias);
       }
       return visibility/12.;
     }`)
 }
 floor.rotation.x=-PI/2;floor.receiveShadow=true;scene.add(floor)
 const stones=new T.InstancedMesh(new T.DodecahedronGeometry(1,1),new T.MeshLambertMaterial(),960)
 const temp=new T.Object3D()
 for(let i=0;i<960;i++){
   const x=(rng()-.5)*12,z=(rng()-.74)*10
   const r=.008+.041*rng()**6+(Math.abs(x)>2.35?.25*rng()**7:0)
   temp.position.set(x,-.004,z);temp.scale.set(r*1.35,r*.88,r);temp.rotation.y=i;temp.updateMatrix()
   stones.setMatrixAt(i,temp.matrix);stones.setColorAt(i,new T.Color([0x846963,0xb38974,0xffdbaf,0xe4b688,0x927160][i%5]))
 }
 stones.receiveShadow=stones.castShadow=true;scene.add(stones)
 const grass=new T.InstancedMesh(new T.ConeGeometry(.032,.59,6),new T.MeshLambertMaterial(),180)
 for(let i=0;i<180;i++){
   const k=Math.floor(i/12),x=sin(k*79)*4.8
   temp.position.set(x+sin(i)*.07,.15,cos(i)*.09-(k<12?4+k%4: -2))
   temp.scale.setScalar(.68+rng()*.83);temp.rotation.set(sin(i)*.56,0,rng()*1.34-.67);temp.updateMatrix()
   grass.setMatrixAt(i,temp.matrix);grass.setColorAt(i,new T.Color([0x84834d,0x65774b,0xa59553][i%3]))
 }
 grass.castShadow=true;scene.add(grass)
 function shade(parent,w,d){
   const geo=new T.PlaneGeometry(w,d)
   const m=new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 v;void main(){gl_FragColor=vec4(.085,.028,.021,.84*pow(max(0.,1.-length(v-.5)*2.),1.45));}'})
   const o=new T.Mesh(geo,m);o.rotation.x=-PI/2;o.position.y=.006;parent.add(o);return o
 }
 const stove=group(scene)
 shade(stove,2.33,1.96)
 model(stove,'terre',0,0,0,clay())
 const pan=model(stove,'poele',0,.56,0,enamel)
 const bottle=group(stove,-.83,0,.39)
 model(bottle,'bouchon');model(bottle,'flacon',0,0,0,glass).castShadow=false;model(bottle,'huile',0,0,0,gloss);shade(bottle,.54,.53)
 const flameMat=new T.ShaderMaterial({
   transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`varying vec3 v;void main(){
     float heat=1.-smoothstep(-.86,.8,v.y);
     gl_FragColor=vec4(1.,.22+.57*heat,.05+heat*.26,(1.-v.y*v.y)*.86);
   }`
 })
 const flames=Array.from({length:11},(_,i)=>{
   const o=new T.Mesh(new T.SphereGeometry(1,10,8),flameMat)
   const a=o.geometry.attributes.position
   for(let j=0;j<a.count;j++){
     const y=a.getY(j)
     a.setXYZ(j,a.getX(j)*(1-y*.73)+.25*y*y,y,a.getZ(j)*(1-y*.73))
   }
   o.position.set(.195*sin(i*2.4),.246,.14+.117*cos(i*2.4));stove.add(o);return o
 })
 // Soft rising steam. The flared plume follows the hot side of the skillet.
 const puff=document.createElement('canvas');puff.width=puff.height=64
 const pen=puff.getContext('2d'),vapor=pen.createRadialGradient(32,32,1,32,32,32)
 vapor.addColorStop(0,'#fffae4');vapor.addColorStop(1,'#fffae400')
 pen.fillStyle=vapor;pen.fillRect(0,0,64,64)
 const puffMap=new T.CanvasTexture(puff)
 const steam=Array.from({length:12},()=>{
   const p=new T.Sprite(new T.SpriteMaterial({map:puffMap,transparent:true,depthWrite:false}))
   stove.add(p);return p
 })
 const furCache={},raffia=straw()
 const density=matchMedia('(pointer:coarse)').matches?1.24:1.76
 function fur(parent,key,count,len,x=0,y=0,z=0){
   const o=model(parent,key,x,y,z)
   if(!furCache[key])furCache[key]=duvet(o,Math.floor(count*density),len,424,true).clone()
   else o.add(furCache[key].clone())
   return o
 }
 // Bend the tips around a fixed root, including the strands on the ear.
 function whiskers(mesh,signal){
   mesh.traverse(o=>{
     const src=o.material,mat=o.material=src.clone()
     mat.customProgramCacheKey=()=> 'touch29-'+(o===mesh?'skin':'fibres')
     mat.onBeforeCompile=(shader,r)=>{
       src.onBeforeCompile(shader,r)
       shader.uniforms.reaction=signal
       shader.vertexShader='uniform vec3 reaction;\n'+shader.vertexShader.replace('#include <begin_vertex>', `
         #include <begin_vertex>
         float side=sign(position.x);
         float flick=mix(reaction.x,reaction.y,step(0.,side));
         float root=smoothstep(.327,.64,position.y);
         transformed.x+=side*root*flick*.089;
         transformed.y-=root*(.231+abs(flick)*.042);
         float bristle=smoothstep(.26,.64,abs(position.x))*smoothstep(.2,.3,position.z);
         transformed.y+=bristle*reaction.z*.087;
         transformed.z+=bristle*abs(reaction.z)*.074;
       `)
     }
   })
 }
 const cats=[-1,1].map(s=>{
   const base=group(scene),body=group(base)
   const shadow=shade(base,2.29,1.82)
   body.rotation.y=-s*.288
   base.scale.setScalar(s===1?.87:1)
   fur(body,'corps',13800,.084)
   const tail=fur(body,'queue',2500,.062,0,0,-.214);tail.scale.x=s
   const arms=[-1,1].map(d=>fur(body,'bras',1900,.039,d*.294,.62,.293))
   const head=group(body,0,.959,.055)
   const reaction={value:new T.Vector3()}
   whiskers(fur(head,'tete',16300,.054),reaction)
   whiskers(model(head,'visage'),reaction)
   const eyes=[-1,1].map(d=>{
     const eye=group(head,d*.176,.012,.386)
     eye.rotation.y=d*.31;eye.scale.x=.956
     const lens=cornea()
     model(eye,'oeil',0,0,0,lens)
     return {eye,iris:lens.uniforms}
   })
   const hat=model(head,'paille',0,.403,-.045,raffia)
   const ribbon=wool.clone();if(s===1)ribbon.color.setHex(0x82eafc)
   model(hat,'ruban',0,0,0,ribbon)
   if(g.look){
     const pin=new T.Mesh(food[['','noeud','fleur','couronne','etoile'][g.look]],wool)
     hat.add(pin);pin.scale.setScalar(.54)
     pin.position.set(.22*s,.1,.325)
     if(g.look===4)pin.rotation.x=Math.PI/2
   }
   return {s,body,base,arms,tail,eyes,hat,head,shadow,reaction,pet:-10}
 })
 // A narrow focus band around the cooking area, softened at both edges.
 const depth=new T.DepthTexture(1,1)
 const target=new T.WebGLRenderTarget(1,1,{depthTexture:depth,samples:renderer.capabilities.isWebGL2?2:0})
 const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const uniforms={photo:{value:target.texture},depth:{value:depth},pixel:{value:new T.Vector2()},band:{value:.3}}
 post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
   uniforms,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 v;
   uniform sampler2D photo,depth;uniform vec2 pixel;uniform float band;
   void main(){
     float z=3./(60.-texture2D(depth,v).x*59.95);
     float f=smoothstep(1.02,3.54,z-band)+smoothstep(1.13,2.39,band-z);
     vec3 col=texture2D(photo,v).rgb;
     if(f>.01){
       for(int i=1;i<=16;i++){
        float a=float(i)*2.39996;
        col+=texture2D(photo,v+vec2(cos(a),sin(a))*pixel*f*sqrt(float(i))*1.85).rgb;
       }
       col/=17.;
     }
     col*=1.08-.42*dot(v-.5,v-.5);
     gl_FragColor=vec4(col,1.);
     #include <colorspace_fragment>
   }`
 })))
 let portrait,shadowTime=-1
 function layout(){
   const w=canvas.clientWidth,h=canvas.clientHeight,aspect=w/h
   shadowTime=-1
   portrait=aspect<.94
   const width=Math.max(portrait?3.55:5.54,aspect*3.23)
   const z=7.6
   camera.fov=Math.atan(width/2/z/aspect)*360/PI;camera.aspect=aspect
   camera.position.set(0,portrait?3.65:2.52,z)
   camera.lookAt(0,portrait?.82:.653,0);camera.updateProjectionMatrix();camera.updateMatrixWorld()
   stove.position.z=portrait?.89:.28
   fire.position.set(0,.308,stove.position.z+.31)
   cats.forEach(({base,s})=>base.position.set(s*(portrait?.902:1.324),0,portrait?-.57:-.32))
   renderer.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(1410000/w/h)))
   renderer.setSize(w,h,false);target.setSize(canvas.width,canvas.height)
   uniforms.pixel.value.set(1/w,1/h);uniforms.band.value=portrait?8.19:7.77
 }
 layout();addEventListener('resize',layout)
 const grains=Array.from({length:9},(_,i)=>{
   const o=model(pan,'mais')
   o.geometry=ingredient(i,false)
   const a=i*2.4,r=.126*Math.sqrt(i)
   const x=r*cos(a),z=r*sin(a)
   o.position.set(x,.082,z);o.rotation.y=a
   return {o,x,z}
 })
 const key='patchwork.fourneau.v1'
 let score=0,local=true
 try{score=Math.max(0,parseInt(localStorage.getItem(key))||0)}catch{local=false}
 const count=$('#score span')
 count.textContent=score
 let time=0,last=0,phase='ready',owner=null,press=0,since=0,done=0,heat=0,good=false
 const quiet=matchMedia('(prefers-reduced-motion: reduce)').matches
 function hint(msg,label){
   if(out.textContent!==msg)out.textContent=msg
   if(button.firstElementChild.textContent!==label)button.firstElementChild.textContent=label
 }
 function ready(){
   phase='ready';heat=0
   hint(done?done+' / 3 · Encore une pincée !':'Relâche dans la zone verte','Maintenir pour chauffer')
 }
 function begin(e){
   if(owner!==null||!['ready','served'].includes(phase))return
   if(phase==='served'){
     done=0
     if(!canCook(g,dish)){dish=0;title()}
     grains.forEach(({o},i)=>o.geometry=ingredient(i,false))
   }
   phase='heating';owner=e.pointerId;press=e.timeStamp??performance.now()
   if(owner!==-1)e.currentTarget.setPointerCapture(owner)
 }
 function release(e){
   if(owner!==e.pointerId)return
   owner=null
   if(e.type!=='pointerup'){ready();return}
   heat=clamp(((e.timeStamp??performance.now())-press)/1650)
   phase='flip';since=time;good=heat>=.45&&heat<=.8
   hint(good?'Pop !':heat<.45?'Pas assez chaud · Maintiens un peu plus':'Trop chaud · Relâche plus tôt',good?'Les grains éclatent':'Essaie encore')
 }
 const ray=new T.Raycaster()
 canvas.onpointerdown=e=>{
   if(!e.isPrimary||owner!==null)return
   ray.setFromCamera({x:e.clientX/canvas.clientWidth*2-1,y:1-e.clientY/canvas.clientHeight*2},camera)
   for(const cat of cats){
     const center=cat.base.position.clone();center.y=.76
     if(ray.ray.distanceToPoint(center)<.696){
       cat.pet=time;g.visits[cat.s<0?0:1]++;save.save();return
     }
   }
   begin(e)
 }
 button.onpointerdown=begin
 for(const o of [button,canvas])o.onpointerup=o.onpointercancel=o.onlostpointercapture=release
 button.onkeydown=e=>{
   if((e.key===' '||e.key==='Enter')&&!e.repeat&&owner===null){
     e.preventDefault()
     begin({pointerId:-1,timeStamp:e.timeStamp})
   }
 }
 button.onkeyup=e=>{if(e.key===' '||e.key==='Enter')release({type:'pointerup',pointerId:-1,timeStamp:e.timeStamp})}
 function stop(){if(owner!==null){owner=null;ready()}}
 addEventListener('blur',stop);document.addEventListener('visibilitychange',stop)
 function tick(t){
   requestAnimationFrame(tick)
   if(document.hidden||t-last<(phase==='ready'||phase==='served'?29:15))return
   time+=Math.min(.13,(t-last)*.001);last=t
   const age=time-since
   if(phase==='heating'){
     heat=clamp((t-press)/1650)
     hint(heat<.45?'Le feu prend…':heat<=.8?'Maintenant !':'Trop chaud !','Relâcher pour faire sauter')
   }
   $('i').style.left='calc('+heat*100+'% - 3px)'
   const flip=phase==='flip',lift=flip?sin(PI*clamp(age/.41)):0
   const cheer=phase==='served'?sin(PI*clamp(age/.82)):0
   pan.position.y=.56+lift*.106;pan.rotation.x=-lift*.23
   pan.rotation.z=phase==='heating'?sin(time*19)*.024:0
   const burn=.42+heat*.86+.094*sin(time*19)
   fire.intensity=burn*.92
   steam.forEach((v,i)=>{
     const f=(i/12+time*.42)%1
     v.position.set(-.27+.102*sin(9*f+time)+.29*f,.73+f*1.65,-.18)
     v.scale.setScalar(.084+f*.43)
     v.material.opacity=quiet?0:burn*.18*sin(f*PI)
   })
   flames.forEach((f,i)=>f.scale.set(.044,.21*burn*(1.17+.28*sin(time*18+i)),.057))
   let high=0
   grains.forEach(({o,x,z},i)=>{
     const active=flip&&Math.floor(i/3)===done
     const f=active?clamp((age-i%3*.081)/.84):0
     const arch=4*f*(1-f)
     if(active&&good&&f>.38)o.geometry=ingredient(i,true)
     const popped=o.geometry===ingredient(i,true)
     o.scale.setScalar(dish?.66:1)
     o.position.y=(popped?.096:.082)+arch*(good?1.06+i%3*.152:.35)
     o.position.x=x+arch*.138*cos(i*17)
     o.position.z=z+arch*.1
     o.rotation.x=f*PI*2
     high=Math.max(high,arch)
   })
   for(const {s,body,head,tail,arms,eyes,hat,pet,shadow,reaction} of cats){
     const beat=(time+(s<0?.65:0))%10
     const social=quiet?0:Math.max(sin(PI*clamp((beat-3)/2.35)),sin(PI*clamp((time-cats[s<0?1:0].pet-.19)/1.3)))
     const surpriseEar=sin(PI*clamp((age-(s<0?.04:.17))/.52))
     const flick=quiet?0:Math.max(0,cos(time*2.15+s))**35
     const sniff=quiet?0:sin(time*6+s)*.22
     reaction.value.set(flick+surpriseEar*.76,flick*.34+high*.83,sniff+high*.64+social*.36)
     if(quiet)reaction.value.setScalar(0)
     const pat=sin(PI*clamp((time-pet)/1.07)),idle=quiet?0:time
     const surprise=good?high:high*.5
     const jump=quiet?0:cheer*(s>0?.51:.23)
     body.position.y=jump
     shadow.scale.setScalar(1-.39*jump)
     body.scale.y=1+.016*sin(idle*3+s)-.067*pat
     head.rotation.y=-s*(.089+.053*sin(idle*1.54)+.075*surprise-.54*pat+.54*social*(1-high))
     head.rotation.x=(portrait?-.17:.014)-.294*surprise-.246*pat+.027*sin(idle*1.8)
     head.rotation.z=s*(.038*sin(idle*1.59)+pat*.215)
     tail.rotation.z=s*(.26+.26*sin(idle*2.82+s)+.38*pat)
     hat.rotation.z=-s*(.122+.023*cos(idle*3)+.118*jump+.049*flick)
     hat.position.y=.432+.015*sin(idle*3)+.086*jump
     hat.rotation.x=-.139
     const blink=Math.max(pat,Math.max(0,cos(time*1.73+s))**188)
     for(const {eye,iris} of eyes){
       eye.scale.y=1-.94*blink
       iris.gaze.value.set(-s*(.126-.1*pat),-.018+.224*high)
       iris.width.value=.298-.105*heat+.099*surprise
       iris.ember.value=burn
     }
     arms.forEach((a,i)=>{
       const side=i?1:-1
       a.rotation.x=-.19-(side===-s?lift*1.14:0)
       a.rotation.z=side*(.107+.054*sin(idle*3)+2.26*cheer+.59*pat+social*(side===-s?.52:0))
     })
   }
   if(flip&&age>1.13){
     if(good)done++
     if(done===3){
       phase='served';since=time;heat=0;count.textContent=++score
       if(local)try{localStorage.setItem(key,score)}catch{local=false}
       const guest=order(g)
       const discovery=!g.book[dish]
       serve(g,dish)
       const ok=save.save()&&local
       const msg=guest.dish===dish?guest.cat+' adore ! +1 fruit arc-en-ciel':discovery?'Nouvelle recette au carnet !':'Bravo · Le goûter est prêt !'
       hint(ok?msg:'Score temporaire · Recharge la page',canCook(g,dish)?'Maintenir pour recommencer':'Maintenir pour du maïs')
     }else ready()
   }
   if(time-shadowTime>((flip||cheer) ? .05 : .32)){
     renderer.shadowMap.needsUpdate=true;shadowTime=time
   }
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   renderer.setRenderTarget(null);renderer.render(post,lens)
 }
 ready();button.disabled=false;requestAnimationFrame(tick)
}
kitchen().catch(e=>{console.error(e);out.textContent='Le fourneau n’a pas pu démarrer · Recharge la page'})
addEventListener('pageshow', e => { if (e.persisted) location.reload() })
