// One propagation coordinate is shared by the rendered breaker, spray,
// skiffs and deck probes. A 40 cm character represents a 1.6 m inhabitant.
const metres=.25
// One compact shadow field per arrival, derived from the exact per-hull
// residual energies used by the watch. Bilinear samples match the GPU.
const resolution=72
export function shieldField(T){
 const texture=new T.DataTexture(new Uint8Array(resolution*resolution*4),resolution,resolution)
 texture.magFilter=texture.minFilter=T.LinearFilter
 texture.needsUpdate=true
 return texture
}
export function shields(f,texture,docks){
 if(!f.w||f.mask)return
 const pixels=texture.image.data
 f.mask=pixels
 pixels.fill(0)
 for(const p of docks){
  if(p.away||!f.hits.has(p.id))continue
  const factor=f.hits.get(p.id)/(f.peak/5)/(p.defense===4?.57:1)
  if(factor>=.99)continue
  const x=p.x*4.65+(resolution-1)/2,z=p.z*4.65+(resolution-1)/2
  for(let j=Math.ceil(z-5);j<=z+5;j++)for(let i=Math.ceil(x-5);i<=x+5;i++){
   const k=4*(i+j*resolution),r=((x-i)**2+(z-j)**2)/9
   pixels[k]=Math.max(pixels[k],255*(1-factor)*Math.exp(-r))
  }
 }
 texture.needsUpdate=true
}
function shielding(x,z,data){
 if(!data||Math.abs(x)>35||Math.abs(z)>35)return 1
 x+=(resolution-1)/2;z+=(resolution-1)/2
 const dx=x%1,dz=z%1,k=4*(Math.floor(x)+resolution*Math.floor(z)),k2=k+4*resolution
 const a=data[k]*(1-dx)+data[k+4]*dx,b=data[k2]*(1-dx)+data[k2+4]*dx
 return 1-((1-dz)*a+dz*b)/255
}
const shieldGLSL=`
 uniform sampler2D shield;
 float shielding(vec2 p){return 1.-texture2D(shield,p/${resolution}.+.5).r;}
`
export function waveHeight(x,z,f){
 if(!f?.w)return 0
 const across=x*f.y-z*f.x
 const width=1.36+.56*f.w
 const q=(x*f.x+z*f.y-f.z-.43*Math.sin(across*.48)-.16*Math.sin(across*1.1))/width
 if(Math.abs(q)>6)return 0
 const top=Math.exp(-(q<0?.55:1.55)*q*q)
 const drawdown=Math.exp(-1.3*(q-1.6)**2)
 const tail=Math.exp(-.84*(q+3.1)**2)
 return shielding(x,z,f.mask)*f.w*(top-.17*drawdown+.22*tail)
}
export const breakerGLSL=`
 ${shieldGLSL}
 uniform vec4 front;
 varying vec2 breaker;
 void addBreaker(inout vec3 p,inout vec2 slope){
  breaker=vec2(0.);
  if(front.w<=0.)return;
  vec2 side=vec2(front.y,-front.x);
  float across=dot(p.xz,side);
  float width=1.36+.56*front.w;
  float q=(dot(p.xz,front.xy)-front.z-.43*sin(across*.48)-.16*sin(across*1.1))/width;
  if(abs(q)>6.)return;
  float falloff=q<0.?.55:1.55;
  float top=exp(-falloff*q*q);
  float drawdown=exp(-1.3*(q-1.6)*(q-1.6));
  float tail=exp(-.84*(q+3.1)*(q+3.1));
  float gain=shielding(p.xz);
  float h=gain*front.w*(top-.17*drawdown+.22*tail);
  float grad=front.w*(-2.*falloff*q*top+.442*(q-1.6)*drawdown-.3696*(q+3.1)*tail)/width;
  p.y+=h;
  slope+=gain*grad*(front.xy-side*(.2064*cos(across*.48)+.176*cos(across*1.1)));
  breaker=vec2(h,gain*(top+.23*tail));
 }
`

export function propagation(u){
 const f=u.front.value
 let previous
 return (wave,gap,still,radius=7)=>{
  u.flash.value=0
  if(!wave)previous=null
  if(wave&&previous!==wave.turn){
   previous=wave.turn
   f.set(Math.cos(wave.angle),Math.sin(wave.angle),0,wave.height*metres)
   f.mask=null
   f.speed=Math.max(1,wave.speed)*metres*2.5
   f.peak=f.w
   f.kind=wave.kind
   f.hits=new Map(wave.hits.map(h=>[h.id,h.energy]))
   f.reach=Math.max(7,radius)+3+.46*f.w
   f.z=-f.reach
  }
  if(!f.w)return
  if(still){
   // Static snapshot outside the city centre, without lightning.
   if(!wave)f.w=0
   else f.z=-Math.max(3,radius*.61)
   return
  }
  f.z+=f.speed*Math.max(0,Math.min(.22,gap))
  const width=1.36+.56*f.peak
  f.w=f.peak*Math.max(0,Math.min(1,(f.reach+5*width-f.z)/(2*width)))
  // A single short flash per event. Its light fades over the trailing water.
  const strike=(f.z+f.reach*.5)/f.speed
  if(strike>=0&&strike<1.6&&f.peak>=2)
   u.flash.value=Math.exp(-strike*4.8)*Math.min(1,strike*20)
 }
}

// A rolling lip projects beyond the height field, with a second layer of
// wind-blown droplets. Both use the same parametric crest and local chop.
export function weatherFX(T,scene,small,waveGLSL){
 const count=small?96:196
 const uniforms={shield:{value:null},front:{value:null},clockTime:{value:0},wind:{value:0},amount:{value:0},
  surgeHeight:{value:0},reach:{value:1},light:{value:1}}
 const vertexShader=`
  ${waveGLSL}
  ${shieldGLSL}
  uniform vec4 front;
  uniform float clockTime,wind,amount,surgeHeight,reach;
  varying vec2 uvLip;
  varying float fade;
  void main(){
   float a=position.x*reach;
   float t=clockTime;
   float age=position.y+.5;
   #ifdef MIST
   age=fract(position.y+t*(.75+position.z*.35));
   #endif
   float churn=.6*sin(a*1.7-t*1.8)+.4*sin(a*3.7+t*2.7);
   float shape=front.w*(1.+churn*.12);
   float d=front.z+.43*sin(a*.48)+.16*sin(a*1.1);
   vec2 base=front.xy*d+vec2(front.y,-front.x)*a;
   float gain=shielding(base);
   shape*=gain;
   float crest=gain*front.w+labWave(base,t,amount,vec2(cos(wind),sin(wind)),surgeHeight).x;
   float outward=shape*(.14+.43*sin(age*1.86));
   float height=shape*(.14*sin(age*3.7)-.35*age*age+.07*churn);
   #ifdef MIST
   outward+=age*(position.z-.65)*shape*.89;
   height+=age*(1.-age)*shape*(1.55+position.z);
   gl_PointSize=1.5+3.3*position.z;
   #endif
   vec2 p=base+front.xy*outward;
   uvLip=vec2(a*.81,age);
   fade=smoothstep(.15,.83,gain)*(1.-smoothstep(.76,1.,abs(position.x)))*smoothstep(.03,.85,front.w);
   gl_Position=projectionMatrix*viewMatrix*vec4(p.x,crest+height,p.y,1.);
  }`
 const fragmentShader=`
  varying vec2 uvLip;
  varying float fade;
  uniform float light,clockTime;
  void main(){
   float a=uvLip.x,s=uvLip.y;
   float swirl=sin(4.5*a-3.*s+clockTime*2.4);
   float crest=.5+.22*sin(14.*a+6.*s+swirl*4.)+.18*sin(39.*a-9.*s+clockTime*3.)+.1*swirl;
   float alpha=fade*(1.-smoothstep(.65+.25*crest,1.,s));
   vec3 tint=mix(vec3(.18,.71,.72),vec3(.94,1.,1.),smoothstep(.06,.68,s+.57*crest));
   #ifdef MIST
   alpha*=.72*(1.-smoothstep(.1,.5,length(gl_PointCoord-.5)));
   #endif
   gl_FragColor=vec4(tint*light,alpha*.89);
  }`
 const opts={uniforms,vertexShader,fragmentShader,transparent:true,side:T.DoubleSide,depthWrite:false}
 const lip=new T.Mesh(new T.PlaneGeometry(2,1,count,7),new T.ShaderMaterial(opts))
 const dots=new T.BufferGeometry(),p=[]
 for(let i=0;i<count*5;i++)p.push((i*.618033%1)*2-1,i*.123431%1,i*.763687%1)
 dots.setAttribute('position',new T.Float32BufferAttribute(p,3))
 const spray=new T.Points(dots,new T.ShaderMaterial({...opts,defines:{MIST:1}}))
 const bolts=[]
 function branch(x,y,z,length,steps,side){
  for(let i=0;i<steps;i++){
   const h=y+length/steps,dx=x+.39*Math.sin(i*53.92)+side,dz=z+.21*Math.sin(i*15.3)
   bolts.push(x,y,z,dx,h,dz)
   if(!side&&(i===6||i===11))branch(dx,h,dz,2.1,6,i===6?.31:-.39)
   x=dx;y=h;z=dz
  }
 }
 branch(0,0,0,15,24,0)
 const boltGeo=new T.BufferGeometry()
 boltGeo.setAttribute('position',new T.Float32BufferAttribute(bolts,3))
 const bolt=new T.LineSegments(boltGeo,new T.LineBasicMaterial({color:0xc9f0ff,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
 for(const m of [lip,spray,bolt]){
  m.visible=false;m.frustumCulled=false;scene.add(m)
 }
 return (u,t,still)=>{
  const f=u.front.value
  lip.visible=spray.visible=!!f.w&&!still&&!u.dive.value
  bolt.visible=lip.visible&&u.flash.value>.04
  if(!lip.visible)return
  uniforms.shield.value=u.shield.value
  uniforms.front.value=f;uniforms.clockTime.value=t
  uniforms.wind.value=u.wind.value;uniforms.amount.value=u.swell.value
  uniforms.surgeHeight.value=u.surge.value
  uniforms.light.value=.52+.57*u.light.value+u.flash.value*.44
  uniforms.reach.value=f.reach*1.62
  if(bolt.visible){
   bolt.material.opacity=Math.min(1,u.flash.value*2.2)
   bolt.position.set((-f.x*.5+f.y*.35)*f.reach,0,(-f.y*.5-f.x*.35)*f.reach)
  }
 }
}
