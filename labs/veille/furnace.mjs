import {mechanism} from './mechanism.mjs'
// The map is orthographic. A translucent veil above the rooftops projects
// each approaching front onto the same ground coordinates as the streets.
export function furnace(T,scene,add,box,drum,spire,calm){
 const moving=mechanism(T,scene)
 const tau=2*Math.PI
 const sectors=Array.from({length:6},()=>new T.Vector3())
 const clock={value:0}
 const dusk=new T.Mesh(new T.PlaneGeometry(61,61).rotateX(-Math.PI/2),new T.ShaderMaterial({
  transparent:true,depthTest:false,depthWrite:false,
  uniforms:{kind:{value:0},layers:{value:2},sectors:{value:sectors},clock},
  vertexShader:`varying vec2 p;
   void main(){p=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;uniform vec3 sectors[6];uniform int layers;uniform int kind;uniform float clock;
   void main(){
    float a=atan(p.x,-p.y)*.95492966+6.5;
    float r=length(p),edge=abs(fract(a)-.5);
    int i=int(mod(floor(a),6.));
    vec3 sector=sectors[i];
    float ripple=.35*sin(21.*a+clock*2.)+.17*sin(a*47.-clock*4.)+.18*sin(p.y*2.+clock);
    if(kind==1)ripple=1.6*sin(a*7.+clock*.6)+.4*sin(19.*a-clock);
    if(kind==2)ripple+=.9*sin(a*5.+clock*2.);
    if(kind==3)ripple=0.;
    float contour=1.-smoothstep(.09,.21,abs(r-sector.x));
    float rim=contour*step(.34,fract(a*15.))*.96;
    float d=r-sector.y-ripple-3.8*edge*edge;
    float darkness=smoothstep(-.4,1.3,d)*sector.z*(1.-smoothstep(22.,30.,r))*(1.-smoothstep(.32,.54,edge));
    float fog=0.;
    if(darkness>.001){
     for(int k=0;k<6;k++){
      if(k>=layers)break;
      float z=float(k)*.69;
      vec2 q=p*.71+vec2(z+clock*.33,z*.72-clock*.26);
      float billow=sin(q.x+sin(q.y*1.9))+cos(q.y+sin(q.x*1.6+z));
      fog+=(1.-fog)*smoothstep(-1.3,1.8,billow)*.48;
     }
     darkness*=.63+.48*fog;
    }
    float tip=darkness*exp(-abs(d-.54)*1.5);
    vec3 col=mix(vec3(.015,.006,.062)+fog*vec3(.23,.095,.34),vec3(.76,.27,1.),tip);
    if(darkness>.001){
     if(kind==0){
      float eye=length(vec2((edge-.087)*13.,(d-1.6)*2.));
      col=mix(vec3(.09,.021,.09)+fog*vec3(.31,.09,.06),vec3(1.,.51,.19),max(tip,1.-smoothstep(.15,.55,eye)));
     }else if(kind==1){
      col=mix(vec3(.12,.22,.38),vec3(.65,.93,1.),fog*.72+tip*.25);
      darkness*=.78;
     }else if(kind==2){
      float foam=smoothstep(.86,1.,sin(d*5.+clock*3.+fog*4.));
      col=vec3(.01,.02,.055)+vec3(.13,.74,.67)*(tip+.33*foam*exp(-abs(d)*.42));
     }else if(kind==3){
      col=vec3(.13,.16,.22)+vec3(.65,.74,.89)*exp(-abs(d-.68)*8.);
     }
    }
    // Rays from the furnace scatter only along the illuminated inner bank.
    float beam=.5+.5*sin(a*37.+sin(13.*a+clock*.45)+sin(71.*a));
    float glow=sector.z*smoothstep(-5.,-.2,d)*(1.-smoothstep(-.2,.9,d));
    glow*=.12+.32*beam*beam;
    vec3 light=vec3(1.,.62,.21);
    col=mix(col,light,glow/(glow+darkness+.001));
    gl_FragColor=vec4(mix(col,vec3(1.,.79,.38),rim),max(rim,darkness*.9+glow));
   }`
 }))
 dusk.renderOrder=8
 scene.add(dusk)
 const flare=new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  uniforms:{clock,tint:{value:new T.Color()}},
  vertexShader:`varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float clock;uniform vec3 tint;varying vec2 st;
   void main(){
    float y=st.y,x=st.x-.5-.085*y*sin(clock*4.+y*8.);
    float f=.0;
    for(int j=0;j<7;j++){
     float n=float(j)-3.;
     float h=.88-.14*abs(n)+.1*sin(clock*5.+n*9.);
     float d=abs(x-n*.082*(1.-y)+.038*sin(clock*6.+n+y*9.));
     f+=smoothstep(.0,.13,h-y)*max(0.,1.-d*10./max(.16,1.-y));
    }
    gl_FragColor=vec4(tint+vec3(.25,.12,.02)*f,min(1.,f*2.)*smoothstep(.0,.09,y));
   }`
 }))
 flare.rotation.x=-Math.atan2(44,32)
 scene.add(flare)
 const brass=0xd48836,iron=0x343448,copper=0x973b20
 const crown=new T.Group()
 scene.add(crown)
 const tooth=new T.BoxGeometry(.37,.33,.32),gear=new T.MeshLambertMaterial({color:brass})
 const teeth=new T.InstancedMesh(tooth,gear,30)
 const dummy=new T.Object3D()
 for(let j=0;j<30;j++){
  const a=j*tau/30
  dummy.position.set(2.07*Math.sin(a),0,2.07*Math.cos(a))
  dummy.rotation.y=a;dummy.updateMatrix();teeth.setMatrixAt(j,dummy.matrix)
 }
 crown.add(teeth)
 let current,previous,start=-Infinity,heat=1
 function update(s,fronts,power,place){
  moving.update(s)
  current=fronts;heat=power;start=-Infinity
  dusk.visible=!place
  const tier=s.tower,h=[0,3.8,5.6,7.2,8.75,10.5][tier]
  const hot=[0xff3710,0xff8325,0xffbd3b,0xffefb4][heat]
  const band=(y,r,d,col,lit=false)=>add(drum,0,y,0,r,d,r,col,0,lit)
  band(.42,3,.75,iron)
  band(1.09,2.65,1.16,copper)
  band(1.71,2.82,.18,brass)
  for(let i=0;i<24;i++){
   const a=tau*i/24
   add(box,2.63*Math.sin(a),1.11,2.63*Math.cos(a),.31,.84,.17,hot,a,true)
  }
  for(let i=0;i<tier;i++){
   const y=1.84+i*1.72,r=2-i*.19
   band(y+.84,r,1.72,copper)
   band(y+.19,r+.14,.26,iron);band(y+.29,r+.17,.075,brass)
   for(let j=0;j<12;j++){
    const a=tau*j/12
    add(drum,r*Math.sin(a),y+.86,r*Math.cos(a),.1,1.68,.1,brass)
   }
  }
  // Copper skirt, service steps and riveted access hatches.
  for(let i=0;i<12;i++){
   const a=tau*(i+.5)/12
   const radial=(r,y,w,d,h,c,glow=false)=>add(box,r*Math.sin(a),y,r*Math.cos(a),w,h,d,c,a,glow)
   radial(2.83,.77,.24,.53,1.41,iron)
   radial(2.89,1.49,.33,.57,.13,brass)
   radial(3.12,.87,.09,.04,.62,brass)
   if(i%2===0){
    radial(2.25,2.47,.76,.19,1.19,iron)
    for(const dy of [-.28,0,.28])radial(2.36,2.47+dy,.56,.05,.125,hot,true)
   }
  }
  if(tier>=2)for(const x of [-2.34,2.34]){
   add(drum,x,2.95,0,.57,4.92,.57,iron)
   for(const y of [1.5,2.6,4.6,5.39])add(drum,x,y,0,.63,.17,.63,brass)
   add(drum,x,5.55,0,.46,.12,.46,hot,0,true)
  }
  crown.visible=tier>=3;crown.position.y=h-.54
  band(h-.52,1.97,.34,iron)
  band(h,1.96,.21,brass);band(h+.13,1.64,.12,hot,true)
  flare.visible=tier<4
  flare.scale.set(4.8,3.3+heat*1.35,1)
  flare.position.set(0,h+flare.scale.y*.41,.6)
  flare.material.uniforms.tint.value.set(hot)
  if(tier===4){
   band(h+1.32,1.36,2.4,hot,true)
   for(let j=0;j<10;j++){
    const a=tau*j/10
    add(drum,1.51*Math.sin(a),h+1.33,1.51*Math.cos(a),.1,2.55,.1,iron)
   }
   for(let j=0;j<7;j++)band(h+.2+j*.37,1.42,.065,brass)
   band(h+2.55,1.96,.21,brass)
   add(spire,0,h+3.26,0,2,1.52,2,copper)
   band(h+4,.08,1.54,brass)
  }
  if(tier===5){
   for(let j=0;j<6;j++){
    const b=tau*(j+.5)/6
    for(const n of [-1,0,1]){
     const a=b+n*.091
     add(drum,2.06*Math.sin(a),3.48,2.06*Math.cos(a),.067,2.3-Math.abs(n)*.42,.067,hot,0,true)
    }
    const a=tau*j/6,x=2.38*Math.sin(a),z=2.38*Math.cos(a)
    const peak=j%2?7.2:8.5
    add(drum,x,peak/2,z,.49,peak,.49,iron)
    for(const y of [2.4,peak-2.6,peak])add(drum,x,y,z,.58,.21,.58,brass)
    add(spire,x,peak+1.38,z,.71,2.76,.71,copper)
    add(drum,x,peak+2.86,z,.052,1.5,.052,brass)
    for(const side of [-1,1]){
     const angle=a+side*.36
     add(drum,x+.47*Math.sin(angle),peak-1.42,z+.47*Math.cos(angle),.098,1.93,.098,hot,0,true)
    }
    for(let n=0;n<3;n++){
     const y=3.45+n*1.72
     add(box,1.97*Math.sin(a),y,1.97*Math.cos(a),.28,.19,1.2,brass,a)
    }
   }
   for(let j=0;j<12;j++){
    const a=tau*j/12
    add(drum,1.36*Math.sin(a),9.35,1.36*Math.cos(a),.115,1.88,.115,s.dawn?0x92fbff:hot,0,true)
   }
  }
  return {h,hot}
 }
 function tick(t,detail=1){
  dusk.material.uniforms.layers.value=[1,2,4,6][detail]||2
  if(!current)return
  clock.value=calm.matches?0:t
  moving.tick(clock.value)
  crown.rotation.y=calm.matches?0:t*.18
  const phase=calm.matches?1:Math.min(1,(t-start)/2.4)
  const fronts=phase<1?previous:current
  dusk.material.uniforms.kind.value=fronts[0].kind
  fronts.forEach(({reach,danger,guard,hit},i)=>{
   const stop=hit?Math.max(4,reach-1):guard==='lumière'?reach:16
   const radius=phase<1?22-(22-stop)*Math.min(1,phase*1.55):17.2
   const opacity=phase<1?1-Math.max(0,phase-.75)*4:.86
   sectors[i].set(reach,radius,danger?opacity:0)
  })
 }
 return {update,tick,surge(fronts){previous=fronts;start=performance.now()/1000}}
}
