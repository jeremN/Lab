import {miniature} from './miniature.js'
import {relais} from './relais.js'
const T=THREE,canvas=document.querySelector('canvas'),svg=document.querySelector('svg')
const r=new T.WebGLRenderer({canvas}),scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,60)
const name=['#atelier','#chambre'].includes(location.hash)?location.hash.slice(1):'relais'
const interior=name!=='relais', workshop=name==='atelier'
document.querySelector('#scenes a[href="#'+name+'"]').setAttribute('aria-current','page')
window.onhashchange=()=>location.reload()
const split=document.querySelector('#split')
let open=false,amount=0,isolated=false
const detail=document.querySelector('#detail')
detail.hidden=!workshop
detail.onclick=()=>{
 isolated=!isolated
 room.userData.isolate(isolated)
 detail.textContent=isolated?'Tout le banc':'Turbine seule'
 detail.setAttribute('aria-pressed',isolated)
 r.shadowMap.needsUpdate=true
 reset()
}
split.hidden=!workshop
split.onclick=()=>{
 open=!open
 split.setAttribute('aria-pressed',open)
 split.textContent=open?'Réassembler':'Éclater la turbine'
}
let paint,room
if(interior){
 document.querySelector('small').textContent='ÉPREUVES / 0'+(workshop?2:3)
 document.querySelector('h1').textContent=workshop?'Banc d’essai':'Chambre du matin'
 document.title='Épreuves · '+document.querySelector('h1').textContent
 try{room=await miniature(name,true)}catch(e){document.querySelector('h1').textContent='Maquette indisponible';throw e}
 scene.add(room)
 paint=room.userData.shade
 paint(0,false)
}else paint=relais(scene)
const sun=new T.DirectionalLight(0xffedc4,2.52),sky=new T.HemisphereLight(0xfff9dd,0x93d9ed,1.96)
sun.position.set(interior?5:-5,11,6)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7,near:.1,far:28})
sun.shadow.mapSize.setScalar(interior&&innerWidth>550?2048:1024)
sun.shadow.normalBias=.015
sun.shadow.bias=-.0002
r.shadowMap.enabled=true
r.shadowMap.type=T.PCFSoftShadowMap
r.shadowMap.autoUpdate=false
scene.add(sun,sky)
const target=new T.WebGLRenderTarget(1,1,{depthTexture:new T.DepthTexture(1,1)})
const post=new T.Scene(),screenCam=new T.Camera()
const U={mechanic:{value:workshop},inside:{value:interior},tex:{value:target.texture},depth:{value:target.depthTexture},px:{value:new T.Vector2()},style:{value:0},night:{value:false},time:{value:0},inverseVP:{value:new T.Matrix4()},rot:{value:0}}
post.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:U,
 vertexShader:`varying vec2 p;
 void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
 fragmentShader:`varying vec2 p;
 uniform sampler2D tex,depth;
 uniform vec2 px;
 uniform float time,rot;
 uniform mat4 inverseVP;
 uniform int style;
 uniform bool night,inside,mechanic;
 float hash(vec2 q){
  vec3 a=fract(q.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
 }
 float n(vec2 q){
  vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 float cloud(vec2 q){return n(q)*.55+n(q*2.7)*.28+n(q*6.2)*.12+n(q*14.)*.05;}
 vec3 sea(vec2 q){
  float horizon=.73+max(0.,-normalize(inverseVP[2].xyz).y-.3)*.65;
  vec3 c;
  if(p.y>horizon){
   vec2 a=vec2(p.x*px.y/px.x+rot*.48+time*.007,p.y)*4.;
   float h=cloud(a);
   c=mix(vec3(.24,.74,.85),vec3(.94,1.,.98),smoothstep(.42,.66,h));
   c=mix(c,vec3(.97,.98,.89),.81*exp(-19.*(p.y-horizon)));
   if(night)c=c*vec3(.19,.21,.38)+step(.999,hash(floor(p/px/2.)));
  }else{
   vec2 a=vec2(dot(q,vec2(cos(rot),-sin(rot))),dot(q,vec2(sin(rot),cos(rot))))*vec2(1.,3.);
   a.x+=.12*sin(a.y*.75+time*.35);
   float w=cloud(a+time*.37)+.15*n(a*3.-time*.56);
   float d=length(q*vec2(.78,.89));
   c=mix(vec3(.058,.46,.54),vec3(.22,.78,.74),smoothstep(.22,.75,w));
   c=mix(c,vec3(.84,.95,.89),exp(-5.*(horizon-p.y)));
   c*=.53+.47*smoothstep(1.4,3.55,d+w*.89);
   float ring=length(abs(q)-vec2(1.76,1.3));
   c+=.33*smoothstep(.77,.85,w)+.55*(1.-smoothstep(.01,.033,abs(ring+.18*w-.42-.08*sin(time*2.))));
   vec2 uv=vec2(p.x+.09*(w-.54),2.*(.5-3.14*inverseVP[1].y/dot(inverseVP[1].xyz,inverseVP[1].xyz)*.5)-p.y+.09*(w-.53));
   float reflection=1.-step(.999,texture2D(depth,uv).r);
   c=mix(c,pow(texture2D(tex,uv).rgb,vec3(.45)),reflection*.23*exp(-.12*d));
   if(night)c=c*vec3(.28,.44,.61)+vec3(.83,.37,.09)*smoothstep(.6,.81,w)*exp(-abs(q.x)*.91);
  }
  return c;
 }
 float lum(vec3 c){return dot(c,vec3(.26,.64,.1));}
 float edge(vec2 a,float d,float l){
  return max(abs(texture2D(depth,a).x-d)*148.,abs(lum(texture2D(tex,a).rgb)-l)*1.88);
 }
 void main(){
  float d=texture2D(depth,p).x;
  vec3 v=(inverseVP*vec4(p*2.-1.,-1.,1.)).xyz;
  vec3 ray=inverseVP[2].xyz;
  vec2 q=v.xz-ray.xz*v.y/ray.y;
  bool bg=d>.9999 || !inside && (v.y+ray.y*2.*d<0.);
  vec3 c=texture2D(tex,p).rgb;
  float grain=hash(gl_FragCoord.xy)-.5;
  if(style==0){
   if(bg){
    if(inside){
     c=mix(night?vec3(.09,.102,.18):vec3(.56,.7,.66),night?vec3(.31,.22,.26):vec3(1.,.884,.714),1.-p.y);
     c*=1.-.24*exp(-dot(q,q)*.097);
    }else c=sea(q);
   }else{
    if(inside){
     // Grain solidaire de la surface (coordonnées monde reconstruites).
     vec3 at=v+2.*d*ray;
     vec2 st=vec2(at.x+.42*at.y,at.z+.32*at.y);
     float vein=cloud(st*vec2(23.,1.4)+.79*n(st*3.));
     float fibre=n(st*166.);
     float timber=smoothstep(.03,.24,c.r-c.b)*(1.-smoothstep(.38,.7,c.r-c.g));
     c*=.985+.068*fibre+.24*(vein-.54)*timber;
     float ao=0.;
     vec3 halo=vec3(0.);
     for(int i=1;i<=16;i++){
      float k=float(i);
      vec2 off=vec2(cos(k*2.4),sin(k*2.4))*k*px*1.4;
      vec3 light=texture2D(tex,p+off).rgb;
      halo+=max(vec3(0.),light-.81);
      float delta=(d-texture2D(depth,p+off).x)*60.;
      ao+=smoothstep(.013,.14,delta)*(1.-smoothstep(.2,.82,delta));
     }
     c*=1.-ao*.058;
     c+=halo*(night?.038:.009)*vec3(1.,.67,.31);
     c=mix(c,vec3(1.,.77,.5),.024);
    }
    c=pow(c,vec3(.4545));
   }
   c+=grain*.026;
  }else{
   float l=lum(c);
   vec2 b=px*(style==2?1.+grain:.92);
   float e=max(max(edge(p+vec2(b.x,0),d,l),edge(p+vec2(0,b.y),d,l)),
               max(edge(p-vec2(b.x,0),d,l),edge(p-vec2(0,b.y),d,l)));
   float ink=smoothstep(.24,1.,e);if(bg&&d<.9999)ink=0.;
   vec3 paper=vec3(.998,.991,.965);
   if(style==1)c=floor(pow(c,vec3(.42))*6.+.47)/6.;
   else{
    float f=clamp(sqrt(l)*1.16,.11,1.);
    if(style==2){
     vec2 a=gl_FragCoord.xy;
     float hatch=sin((a.x+.62*a.y)*1.8+3.*n(a*.085));
     f=.47+.52*f-.35*step(f+.08,hatch)-.22*step(f*2.,sin(a.x-a.y));
     ink*=.78+grain*.42;
    }
    c=paper*f;
   }
   if(bg)c=paper*(1.-.16*exp(-dot(q,q)*.19));
   c=mix(c,vec3(.096,.085,.075),ink*.83)+grain*(style==2?.115:.035);
  }
  if(mechanic&&style==1){
   // Contour sur la face proche uniquement. Les petites pièces gardent leur centre clair.
   float l=lum(texture2D(tex,p).rgb);float outer=0.,seam=0.,rim=0.;
   for(int i=0;i<8;i++){
    float a=float(i)*.785398;
    vec2 dir=vec2(cos(a),sin(a));
    vec2 tap=p+px*dir;
    float dz=texture2D(depth,tap).x-d;
    float contrast=l-lum(texture2D(tex,tap).rgb);
    outer=max(outer,smoothstep(.002,.012,dz));
    seam=max(seam,max(smoothstep(.00024,.003,dz),smoothstep(.12,.58,contrast)));
    rim=max(rim,smoothstep(.003,.009,-dz));
   }
   vec3 base=pow(texture2D(tex,p).rgb,vec3(.44));
   bool enamel=base.r>base.g*1.6;
   vec3 inkColor=vec3(.135,.102,.087);
   vec3 fill=enamel?mix(vec3(.76,.044,.02),vec3(1.,.24,.15),smoothstep(.14,.28,l)):
     mix(vec3(.134,.116,.097),vec3(.99,.979,.95),floor(clamp(sqrt(l)*1.13,0.,1.)*7.+.46)/7.);
   if(!enamel&&l>.36)fill=mix(vec3(.846,.825,.784),vec3(.995,.99,.967),smoothstep(.66,.8,l));
   fill+=rim*.098;
   c=bg?vec3(1.):mix(fill,inkColor,max(.94*outer,.78*seam));
   c+=.009*grain;
  }
  gl_FragColor=vec4(c,1.);
 }`
})))
let az,el,zoom,dirty=true,last=-100
function reset(){az=interior?(workshop?.71:.344):.59;el=interior?(workshop?.46:.337):.295;zoom=1;dirty=true}
reset()
function resize(){
 const w=innerWidth,h=innerHeight,k=Math.min(interior?Math.max(1.65,devicePixelRatio):devicePixelRatio,2,Math.sqrt(2350000/(w*h)))
 r.setPixelRatio(k);r.setSize(w,h,false)
 target.setSize(canvas.width,canvas.height)
 U.px.value.set(1/canvas.width,1/canvas.height)
 dirty=true
}
resize()
addEventListener('resize',resize)
const light=document.querySelector('#light'),buttons=[...document.querySelectorAll('nav button')]
function select(i,night=false){
 U.style.value=i;U.night.value=night
 light.hidden=i!==0
 light.setAttribute('aria-pressed',night)
 document.body.classList.toggle('dark',night)
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',i===j))
 sun.color.set(night?0xaac7ff:0xffedc4)
 sun.intensity=night?.84:name==='chambre'?2.22:2.52
 sky.intensity=night?.54:name==='chambre'?2.48:1.96
 paint(i,night)
 dirty=true
}
buttons.forEach((b,i)=>b.onclick=()=>select(i))
light.onclick=()=>select(0,!U.night.value)
document.querySelector('#home').onclick=reset
const touches=new Map()
function gap(){const [a,b]=touches.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);touches.set(e.pointerId,e)}
canvas.onlostpointercapture=e=>touches.delete(e.pointerId)
canvas.onpointermove=e=>{
 const a=touches.get(e.pointerId)
 if(!a)return
 const g=gap()
 touches.set(e.pointerId,e)
 if(g)zoom*=gap()/g
 else{az-=(e.x-a.x)*.009;el+=(e.y-a.y)*.006}
 dirty=true
}
canvas.onwheel=e=>{e.preventDefault();zoom*=Math.exp(-e.deltaY*.001);dirty=true}
canvas.onkeydown=e=>{
 if(e.key==='Home')reset()
 if(e.key==='ArrowRight')az+=.15
 if(e.key==='ArrowLeft')az-=.15
 if(e.key==='ArrowUp')el+=.08
 if(e.key==='ArrowDown')el-=.08
 if(e.key==='+')zoom*=1.1
 if(e.key==='-')zoom/=1.1
 dirty=true
}
function annotate(){
 svg.replaceChildren()
 if(U.style.value!==3)return
 const marks=workshop?[[0,3.53+amount*.88,.21,'01 Poignée',.32],[1.94+amount*1.14,2.49,.21,'02 Rotor',.49],[0,2.5,1.07+amount*.84,'03 Carter',.72]]:
 interior?[[-2.16,1.65,-1.48,'01 Lampe',.38],[1.2,3.09,-1.33,'02 Lit',.30],[1.38,2.79,-.025,'03 Radio',.73]]:[[-1.39,5.25,.35,'01 Balise',.23],[1.45,2.96,0,'02 Hublot',.45],[1.24,.75,1.89,'03 Accès',.79]]
 for(let [x,y,z,label,row] of marks){
  const v=new T.Vector3(x,y,z).project(camera)
  if(Math.abs(v.x)>.95||Math.abs(v.y)>.94)continue
  let X=(v.x+1)*innerWidth/2,Y=(1-v.y)*innerHeight/2
  const side=v.x>0?1:-1,end=side===1?innerWidth-15:15,H=innerHeight*row
  svg.insertAdjacentHTML('beforeend',`<path stroke="#333" fill="none" d="M${X} ${Y} L${end-side*108} ${H} H${end}"/><circle cx="${X}" cy="${Y}" r="3" fill="#222" stroke="white"/><text x="${end}" y="${H-5}" text-anchor="${side===1?'end':'start'}">${label}</text>`)
 }
}
r.shadowMap.needsUpdate=true
function draw(t){
 requestAnimationFrame(draw)
 if(workshop&&amount!==+open){
  const step=matchMedia('(prefers-reduced-motion: reduce)').matches?1:Math.min(.36,(t-last)/620)
  amount=open?Math.min(1,amount+step):Math.max(0,amount-step)
  room.userData.spread(amount);r.shadowMap.needsUpdate=true;dirty=true
 }
 if(!dirty&&(interior||U.style.value||t-last<40||matchMedia('(prefers-reduced-motion: reduce)').matches))return
 last=t
 if(dirty){
  el=T.MathUtils.clamp(el,.09,1.47);zoom=T.MathUtils.clamp(zoom,.65,3.6)
  const ratio=innerWidth/innerHeight,size=(isolated?Math.max(5.96,(5.25+1.65*amount)/ratio):interior?Math.max(workshop?10.6:9.8,8.35/ratio):Math.max(10.35,7.3/ratio))/zoom
  camera.top=size*.5;camera.bottom=-camera.top
  camera.right=size*ratio*.5;camera.left=-camera.right
  camera.updateProjectionMatrix()
  camera.position.setFromSphericalCoords(19,Math.PI/2-el,az);const center=isolated?2.77:interior?(workshop?1.92:2.16):3.14;camera.position.y+=center
  camera.lookAt(0,center,0);camera.updateMatrixWorld()
  U.inverseVP.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
  U.rot.value=az
  r.setRenderTarget(target);r.render(scene,camera);r.setRenderTarget(null)
  annotate()
  dirty=false
 }
 U.time.value=t*.001
 r.render(post,screenCam)
}
requestAnimationFrame(draw)

if(name==='chambre')select(0)
