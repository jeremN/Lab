import {progress} from './galaxie.mjs?v=101'
import {systems} from './capitaines.mjs?v=100'
const T=window.THREE
export function journey(models,load,speed){
 const panel=document.createElement('dialog')
 panel.id='crossing'
 panel.innerHTML='<button style="float:right">Fermer</button><h2></h2><canvas width="840" height="460"></canvas><progress max="1"></progress><p></p><button>Pause</button> <button>×1</button> <button>×5</button> <button>×20</button>'
 document.body.append(panel)
 const [close,...rates]=panel.querySelectorAll('button')
 const canvas=panel.querySelector('canvas'),status=panel.querySelector('p')
 let renderer
 return (a,f,finish)=>{
  if(!renderer)try{renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})}catch{status.textContent='WebGL indisponible'}
  const scene=new T.Scene(),eye=new T.PerspectiveCamera(42,840/460,.01,100)
  eye.up.set(0,0,1)
  const sun=new T.DirectionalLight(0xffe6bf,3.8)
  sun.position.set(1,-2,4)
  scene.add(sun,new T.HemisphereLight(0xaccaff,0x775763,1.9))
  const positions=new Float32Array(1800)
  for(let i=0;i<positions.length;i++)positions[i]=(Math.random()-.5)*36
  const dust=new T.Points(new T.BufferGeometry(),new T.PointsMaterial({color:0xb8deff,size:.032}))
  dust.geometry.setAttribute('position',new T.BufferAttribute(positions,3))
  scene.add(dust)
  const planet=new T.Mesh(new T.SphereGeometry(1,48,32),new T.ShaderMaterial({
   uniforms:{tone:{value:new T.Color().setHSL(f.j*.127,.64,.54)}},
   vertexShader:'varying vec3 n;void main(){n=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec3 n;uniform vec3 tone;void main(){vec3 u=normalize(n);float d=max(0.,dot(u,normalize(vec3(-.72,.54,.24))));float y=u.y+.1*u.x;float b=.76+.13*sin(y*55.+sin(16.*u.x))+.09*cos(y*137.);gl_FragColor=vec4(tone*(.1+d*b)+vec3(.39,.66,1.)*pow(1.-abs(u.z),3.),1.);}'
  }))
  planet.position.set(9,3,1);scene.add(planet)
  // The orbit plane belongs to the destination and stays fixed as the camera turns.
  const belt=new T.Mesh(new T.RingGeometry(1.25,2.13,112),new T.ShaderMaterial({
   transparent:true,depthWrite:false,side:T.DoubleSide,
   uniforms:{tone:planet.material.uniforms.tone},
   vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;uniform vec3 tone;
    void main(){
     float r=length(v.xy);
     float bands=.37+.12*sin(119.*r)+.06*cos(431.*r)+.13*sin(21.*r);
     float gap=smoothstep(.027,.043,abs(r-1.79))*smoothstep(.006,.01,abs(r-1.53));
     float edge=smoothstep(1.25,1.38,r)*(1.-smoothstep(1.95,2.13,r));
     gl_FragColor=vec4(mix(tone,vec3(.85,.89,1.),.61),bands*edge*gap);
    }`
  }))
  planet.add(belt);belt.rotation.x=.32+f.j*.17;belt.rotation.y=.26
  belt.visible=f.j%2===1
  let yaw=.66,tilt=.32
  canvas.onpointerdown=e=>canvas.setPointerCapture(e.pointerId)
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw+=e.movementX*.013;tilt=Math.max(-1.3,Math.min(1.3,tilt+e.movementY*.01))}}
  panel.querySelector('h2').textContent=systems[f.i]+' → '+systems[f.j]
  close.onclick=()=>panel.close()
  rates.forEach((b,i)=>b.onclick=()=>speed([0,1,5,20][i]))
  const units=f.ships.map((q,i)=>{
   const kind=q.hull==='drone'?'corvette':q.hull||q.kind
   load(kind)
   const group=new T.Group()
   if(i)group.position.set(-.42*Math.ceil(i/2),(i%2?1:-1)*.52*Math.ceil(i/2),-.1*i)
   scene.add(group)
   return {group,q,kind}
  })
  let frame
  function draw(){
   const u=progress(f)
   const left=a.flights.includes(f)
   const hit=f.contact!=null&&a.clock-f.contact<6
   const boost=Math.min(1,(1-u)*7,u*7)
   planet.scale.setScalar(1.1+u*u*3)
   eye.position.set(-Math.cos(yaw)*2.65,-Math.sin(yaw)*2.65,tilt*2.6)
   eye.lookAt(0,0,0)
   for(let i=0;i<positions.length;i+=3)positions[i]=((i*13.342-u*95+108)%36)-18
   dust.geometry.attributes.position.needsUpdate=true
   for(const unit of units){
    const {q,kind,group}=unit
    group.visible=f.ships.includes(q)
    if(!unit.ship&&models.get(kind)){
     const m=unit.ship=models.get(kind).clone()
     const length=(f.ships.length>1?1.12:1.75)*Math.sqrt(q.length/.448)
     m.scale.setScalar(length/m.userData.length);m.visible=true;group.add(m)
     const plume=unit.plume=new T.Mesh(new T.CylinderGeometry(.008,.043,1,18,8,true),new T.ShaderMaterial({
      transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
      uniforms:{phase:{value:0}},
      vertexShader:`varying vec2 v;void main(){v=uv;vec3 p=position;p.xz*=1.+.22*sin(uv.y*24.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader:`uniform float phase;varying vec2 v;
       void main(){
        float core=pow(1.-v.y,2.);
        float shock=pow(.5+.5*cos(30.*v.y),4.);
        float heat=.62+.28*shock+.1*sin(phase-v.y*34.+sin(31.416*v.x));
        gl_FragColor=vec4(mix(vec3(.08,.47,1.),vec3(.98,1.,1.),core),heat*(1.-v.y));
       }`
     }))
     plume.rotation.z=Math.PI/2;group.add(plume)
     unit.length=length
    }
    if(unit.ship){
     unit.plume.material.uniforms.phase.value=u*850
     unit.plume.scale.y=unit.length*(.06+(1-boost)*.48)
     unit.plume.scale.x=unit.plume.scale.z=unit.length*.84
     unit.plume.position.x=-unit.length*.46-unit.plume.scale.y*.5
     group.rotation.z=Math.PI*Math.min(1,Math.max(0,(u-.72)*10))
    }
   }
   sun.color.setHex(hit?0xff6530:0xffe6bf)
   panel.querySelector('progress').value=u
   status.textContent=!left?(f.ships.length?'Arrivée':'Escadre perdue'):(hit?'Interception':f.left>f.duration*.8?'Accélération':f.left<f.duration*.2?'Freinage':'Transit')+' · '+f.left+' s · '+f.ships.length+(f.ships.length===1?' bâtiment':' bâtiments')
   renderer?.render(scene,eye)
   if(left)frame=requestAnimationFrame(draw)
   else speed(0)
  }
  panel.onclose=()=>{
   cancelAnimationFrame(frame);speed(0)
   for(const obj of [planet,belt,dust,...units.map(u=>u.plume).filter(Boolean)]){
    obj.geometry.dispose();obj.material.dispose()
   }
   finish()
  }
  panel.showModal();speed(5);draw()
 }
}
