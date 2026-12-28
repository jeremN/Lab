import {stone,finish,classes} from './dunes.js'
const T=THREE,canvas=document.querySelector('canvas'),r=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,1,.005,60)
camera.up.set(0,0,1)
scene.fog=new T.FogExp2(0xdeaa76,.069)
const sun=new T.DirectionalLight(0xffebc3,3.8)
sun.position.set(-1.6,1.3,1)
scene.add(sun,new T.HemisphereLight(0xffdfb8,0x704636,1.35))
const group=new T.Group(),material=finish(),ship=new T.Mesh(stone(1),material)
group.add(ship);scene.add(group)
const fleet=[]
const haze=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 transparent:true,depthTest:false,depthWrite:false,uniforms:{time:{value:0}},
 vertexShader:'varying vec2 p;void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`varying vec2 p;uniform float time;
 float h(vec2 a){return fract(sin(dot(mod(a,100.),vec2(57.31,46.21)))*5938.3);}
 float n(vec2 a){vec2 b=floor(a),u=fract(a);u=u*u*(3.-2.*u);return mix(mix(h(b),h(b+vec2(1.,0.)),u.x),mix(h(b+vec2(0.,1.)),h(b+1.),u.x),u.y);}
 void main(){
 vec2 a=p*vec2(4.,13.);float dust=0.,w=.52;
 for(int i=0;i<5;i++){dust+=n(a+vec2(time*.03,0.))*w;w*=.52;a*=2.16;}
 float cloud=smoothstep(.27,.96,dust)*smoothstep(.15,.55,1.-p.y);
 gl_FragColor=vec4(vec3(.94,.68,.39),cloud*.29+.05*h(gl_FragCoord.xy));}`
}))
haze.frustumCulled=false;haze.renderOrder=10;scene.add(haze)
for(let i=0;i<7;i++){
 const m=new T.Mesh(stone(0,true),material);group.add(m);fleet.push(m)
}
const dust=[]
for(let i=0;i<1900;i++)dust.push(Math.sin(i*21.41)*3,Math.sin(i*.381)*3,Math.cos(i*i)*2)
const motes=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(dust,3)),new T.PointsMaterial({color:0xffe6aa,size:.003,opacity:.43,transparent:true,depthWrite:false}))
scene.add(motes)
let yaw=-1.05,tilt=.32,index=1,zoom=1,drag,auto=true
function pick(k){
 index=k;ship.geometry=stone(k)
 const [title,type,length,desc]=classes[k]
 document.querySelector('h1').textContent=title
 document.querySelector('#size').textContent=type+'   /   '+length+' m'
 document.querySelector('p').textContent=desc+'   ·   Navettes de 9 m. Glisse pour tourner.'
 document.querySelectorAll('nav button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k))
}
classes.forEach(([name],i)=>{
 const b=document.createElement('button');b.textContent=name;b.onclick=()=>pick(i);document.querySelector('nav').append(b)
})
pick(1)
document.querySelector('#apply').onclick=()=>location.assign('./?sel='+(index+1))
canvas.onpointerdown=e=>{drag=e;auto=false;canvas.setPointerCapture(e.pointerId)}
canvas.onpointermove=e=>{if(!drag)return;yaw+=(e.clientX-drag.clientX)*.009;tilt=Math.max(-1.44,Math.min(1.44,tilt+(e.clientY-drag.clientY)*.008));drag=e}
canvas.onlostpointercapture=()=>drag=null
canvas.ondblclick=()=>zoom=zoom===1?.59:1
canvas.onwheel=e=>zoom=Math.min(2,Math.max(.38,zoom*Math.exp(e.deltaY*.001)))
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 r.setPixelRatio(Math.min(2,devicePixelRatio,Math.sqrt(2350000/innerWidth/innerHeight)))
 r.setSize(innerWidth,innerHeight,false)
}
resize();onresize=resize
let last=0
r.setAnimationLoop(ms=>{
 if(ms-last<32)return
 const dt=Math.min(.1,(ms-last)/1000);last=ms
 if(auto)yaw+=dt*.055
 haze.material.uniforms.time.value=ms*.001
 motes.rotation.z+=dt*.011
 const d=Math.max(1.54,1.94/camera.aspect)*zoom
 camera.position.set(Math.cos(yaw)*Math.cos(tilt),Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt)).multiplyScalar(d)
 camera.lookAt(0,0,-.045)
 fleet.forEach((m,i)=>{
  m.scale.setScalar(9/classes[index][2])
  m.position.set(-.35+i*.09+.06*Math.sin(ms*.0004+i),-.34-i*.014,-.15-(i%3)*.035)
 })
 r.render(scene,camera)
})
