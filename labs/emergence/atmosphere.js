// Neighbouring Z slices share a texel lookup, with the next slice in green.
export function packSlices(data){
 for(let y=0;y<256;y++)for(let x=0;x<256;x++)
  data[4*(x+y*256)+1]=data[4*(((x+37)&255)+((y+17)&255)*256)]
}

export const weather=`
 uniform vec4 fronts[2];
 vec3 moonDirection(vec3 sunDir){
  return normalize(-sunDir+vec3(.49,-.13,.37));
 }
 // Two pressure systems share centers and radii with seasonal rainfall.
 float stormField(vec3 p){
  float total=0.;
  for(int j=0;j<2;j++){
   vec3 axis=fronts[j].xyz;
   vec3 d=p-axis;
   float radius=length(d);
   if(radius>.28)continue;
   vec3 right=normalize(cross(vec3(0.,1.,0.),axis));
   float angle=atan(dot(d,right),dot(d,cross(axis,right))+.00001);
   float spiral=.64+.36*sin(angle*3.+radius*68.-time*.56);
   float inner=mix(.72,spiral*smoothstep(.018,.056,radius),fronts[j].w);
   total+=inner*(1.-smoothstep(.06,.27,radius));
  }
  return total;
 }
 float volume(vec3 p){
  float z=floor(p.z);
  vec2 slice=texture2D(noiseMap,(p.xy+vec2(37.,17.)*z+.5)/256.,-8.).rg;
  return mix(slice.r,slice.g,smoothstep(0.,1.,fract(p.z)));
 }
 vec3 wind(vec3 p){
  return p+vec3(time*.00135,.018*sin(9.*p.x+5.*p.z+time*.018),time*.0004);
 }
 float coverage(vec3 p){
  vec3 bend=vec3(.038,-.012,.045)*(volume(p*5.)-.5);
  return volume((p+bend)*8.)*.58+volume((p-bend)*19.)*.29+volume(p*43.)*.13;
 }
 float cloudShadow(vec3 p){
  // Project the weather onto the ground along the sunlight ray.
  float mu=max(.0,dot(normalize(p),lightDir));
  vec3 q=wind(normalize(p+lightDir*(sqrt(mu*mu+.072)-mu))*1.035);
  return smoothstep(.52,.72,coverage(q))*smoothstep(.0,.26,mu);
 }
`

// Integrate extinction through the outer atmosphere. The clipped chord is
// longer at grazing angles. A second sample towards the sun shades the bases.
export const vapour=`
 uniform sampler2D climate;
 void main(){
  vec3 start=normalize(pos)*1.063;
  float along=dot(start,eye);
  float nearSide=along*along-(1.063*1.063-1.012*1.012);
  float span=min(.33,along-sqrt(max(0.,nearSide)));
  float ds=span/float(STEPS);
  float moisture=texture2D(climate,st+vec2(.5/96.,0.)).b;
  float cell=.075*(moisture-.4);
  float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float daylight=smoothstep(-.23,.54,dot(normalize(pos),lightDir));
  float storm=stormField(normalize(pos));
  float solar=dot(normalize(pos),lightDir);
  float dusk=exp(-6.*abs(solar));
  float forwardScatter=pow(max(0.,dot(eye,lightDir)),6.);
  float flash=storm*storm*pow(max(0.,sin(time*2.7+pos.z*25.)),48.)*.55;
  // Ice crystals at altitude form a thinner, faster layer of cirrus.
  vec3 jet=wind(start+vec3(time*.0015,0.,0.));
  float wisps=volume(jet*vec3(9.,123.,13.)+volume(jet*8.)*3.);
  float cirrus=smoothstep(.59,.87,.61*wisps+.39*volume(jet*12.))*.28;
  float trans=1.;
  vec3 sum=vec3(0.);
  for(int i=0;i<STEPS;i++){
   vec3 p=start-eye*((float(i)+.43+.14*jitter)*ds);
   float height=(length(p)-1.012)/.051;
   vec3 q=wind(p);
   // Shear the anvil downwind of the denser rising column.
   q+=vec3(.019,.004,-.013)*storm*smoothstep(.46,.93,height);
   float field=coverage(q)+storm*.32+cell;
   float tower=smoothstep(.54,.87,field);
   float ceiling=.61+.34*tower+.05*storm;
   #if STEPS > 6
    field+=.11*(volume(q*69.)-.5);
   #endif
   if(field<.465)continue;
   float cap=smoothstep(.0,.23,height)*(1.-smoothstep(.37,ceiling,height));
   float billow=volume(q*94.);
   float density=smoothstep(.49,.74,field+.15*(billow-.5))*cap;
   float downpour=storm*smoothstep(.38,.83,moisture)*(1.-smoothstep(.0,.32,height));
   density=max(density,downpour*(.38+.48*billow));
   float a=1.-exp(-density*ds*74.);
   float shade=smoothstep(.48,.78,coverage(q+lightDir*.029))*(1.-height);
   float sunward=exp(-2.8*shade);
   #if STEPS > 6
    // High frequency erosion only on denser cloud banks.
    float fold=volume(q*174.+vec3(time*.03,0.,0.));
    sunward*=.85+.30*fold;
   #endif
   vec3 lit=mix(vec3(.29,.40,.56),vec3(1.,.99,.96),clamp(.16+.48*height+.5*sunward,0.,1.));
   lit+=vec3(.16,.18,.21)*sunward*billow;
   #if STEPS > 6
    float veil=smoothstep(.46,.79,coverage(q+lightDir*.014));
    lit*=1.-.29*veil*cap;
   #endif
   lit*=mix(vec3(1.),vec3(1.34,.68,.39),dusk);
   lit+=vec3(1.,.88,.67)*(.24+.72*forwardScatter)*(1.-density)*height;
   lit*=1.-.27*storm*(1.-height);
   lit=mix(lit,vec3(.16,.27,.39),downpour);
   // Sunlit edge of the cloud facing away from the viewer.
   float lining=(1.-density)*sunward*pow(max(0.,dot(-eye,lightDir)),4.);
   lit+=mix(vec3(.46,.54,.69),vec3(1.,.51,.19),dusk)*lining;
   sum+=trans*a*mix(vec3(.092,.16,.28)+vec3(.32,.14,.16)*dusk*height,lit,daylight)+trans*a*vec3(.44,.62,1.)*flash;
   trans*=1.-a;
   if(trans<.04)break;
  }
  vec3 silk=mix(vec3(.081,.135,.22),vec3(.92,.93,.97),daylight);
  silk=mix(silk,vec3(.95,.48,.28),dusk*.56);
  sum=mix(sum,silk,cirrus);
  float alpha=1.-trans*(1.-cirrus);
  // Thin foreground clouds above the inspected area without fading
  // the entire skyline as the camera approaches a city.
  float foreground=smoothstep(.25,.78,dot(normalize(pos),eye));
  float closeup=smoothstep(1.15,3.8,zoom);
  float veil=(1.-.69*foreground*closeup)*(1.-smoothstep(4.3,9.,zoom));
  gl_FragColor=vec4(sum/max(alpha,.001),alpha*veil*.91);
 }`

// A camera-sized volume of world-space particles. The weather is sampled
// at each particle's location, so a rain front can cross part of a city.
export function precipitation(T,scene,uniforms,random,small,software){
 const count=software?1100:small?1850:4200
 const seeds=Float32Array.from({length:count*3},random)
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.BufferAttribute(seeds,3))
 const focus={value:new T.Vector3()},pixels={value:1}
 const material=new T.ShaderMaterial({
  uniforms:{...uniforms,focus,pixels},transparent:true,depthWrite:false,
  vertexShader:`
   uniform sampler2D climate;
   uniform vec3 lightDir,focus;
   uniform float zoom,time,pixels;
   varying float opacity,flake,day;
   varying vec2 windAxis;
   void main(){
    float span=4.4/max(9.,zoom);
    vec2 grid=focus.xy;
    grid.x*=max(.15,cos(focus.y));
    vec2 d=(fract(position.xy-grid/span)-.5)*span;
    vec2 a=focus.xy+d/vec2(max(.15,cos(focus.y)),1.);
    vec2 uv=vec2(a.x/6.2831853+.5/96.,a.y/3.14159265+.5);
    vec3 sky=texture2D(climate,uv).rgb;
    float rain=smoothstep(.28,.92,sky.b);
    flake=1.-smoothstep(.48,.52,sky.g);
    float phase=fract(position.z-time*mix(.83,.179,flake)*(.82+.38*position.x));
    float gust=sin(time*1.3+position.y*135.);
    a.x+=((1.-phase)*.007+flake*gust*.0014)/max(.15,cos(a.y));
    vec3 up=vec3(sin(a.x)*cos(a.y),-sin(a.y),cos(a.x)*cos(a.y));
    vec3 east=vec3(cos(a.x),0.,-sin(a.x));
    vec3 fall=mat3(viewMatrix)*(.24*east-up);
    windAxis=normalize(vec2(fall.x,-fall.y)+vec2(.0001));
    float ground=mix(focus.z,1.+max(0.,sky.r-.5)*.084,.34);
    vec3 p=up*(ground+.031*phase);
    gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    opacity=rain*smoothstep(5.,12.,zoom)*smoothstep(.0,.13,phase)*(1.-smoothstep(.84,1.,phase));
    opacity*=1.-smoothstep(.34,.50,max(abs(d.x),abs(d.y))/span);
    day=smoothstep(-.16,.33,dot(up,lightDir));
    gl_PointSize=mix(4.5+8.*length(fall.xy),2.6+2.6*position.x,flake)*pixels;
   }`,
  fragmentShader:`
   varying float opacity,flake,day;
   varying vec2 windAxis;
   void main(){
    vec2 p=gl_PointCoord*2.-1.;
    float width=abs(dot(vec2(-windAxis.y,windAxis.x),p));
    float shaft=(1.-smoothstep(.015,.21,width))*(1.-smoothstep(.23,1.,length(p)));
    float crystal=1.-smoothstep(.12,1.,length(p));
    float alpha=mix(.48*shaft,.82*crystal,flake)*opacity;
    gl_FragColor=vec4(mix(vec3(.48,.67,.91),vec3(.87,.94,1.),day),alpha);
   }`
 })
 const drops=new T.Points(geometry,material)
 drops.frustumCulled=false;drops.renderOrder=5;scene.add(drops)
 return (lon,lat,radius,zoom,ratio,visible,quality=2)=>{
  drops.visible=visible&&zoom>5
  if(!drops.visible)return
  geometry.setDrawRange(0,Math.floor(count*Math.min(1,.54+.23*quality)))
  focus.value.set(lon,lat,radius)
  pixels.value=Math.max(.72,Math.min(1.5,ratio))*(.64+.36*Math.min(1,zoom/24))
 }
}

// In street view the camera sits below the cloud layer. Integrate its
// underside instead of reusing the orbital sphere from outside the planet.
export const streetSky=`
 varying vec3 ray;
 uniform vec3 up,horizon,lightDir;
 uniform sampler2D climate,airMap;
 uniform sampler2D noiseMap;
 uniform float time;
 ${weather}
 void main(){
  vec3 n=normalize(ray);
  float altitude=dot(n,up);
  float elevation=smoothstep(.0,.82,altitude);
  float mu=max(0.,dot(n,lightDir));
  float solar=dot(up,lightDir);
  float day=smoothstep(-.19,.47,solar);
  float red=exp(-10.*abs(solar-.066));
  vec2 site=vec2(atan(up.x,up.z)/6.2831853+.5/96.,.5-asin(clamp(up.y,-1.,1.))/3.14159265);
  float haze=texture2D(airMap,site).r;
  float rain=texture2D(climate,site).b;
  float shower=smoothstep(.41,.89,rain);
  vec3 sky=mix(horizon,horizon*vec3(.078,.32,.72),elevation);
  sky=mix(sky,vec3(.65,.39,.19),haze*day*(1.-elevation)*.72);
  sky=mix(sky,vec3(.35,.47,.59),day*shower*.39);
  sky+=vec3(.41,.119,.034)*red*pow(mu,2.)*(1.-elevation);
  float sun=pow(mu,54.)*.24+pow(mu,317.)*.53+smoothstep(.99944,.99986,mu)*1.6;
  sky+=vec3(1.,.79,.51)*sun;
  if(altitude>.0){
   float night=1.-smoothstep(-.36,-.03,solar);
   vec2 stars=(n.xz+vec2(.55,-.19)*n.y)*2.1;
   sky+=vec3(.71,.81,1.)*pow(texture2D(noiseMap,stars).a,101.)*night*elevation;
   float moonDot=max(0.,dot(n,moonDirection(lightDir)));
   float halo=pow(moonDot,108.)*.15+pow(moonDot,837.)*.32;
   sky+=vec3(.57,.74,.91)*night*(halo+smoothstep(.99934,.99953,moonDot));
   float storm=min(1.,stormField(up)+.57*shower);
   vec3 base=wind(up);
   vec3 pathRay=n/max(.17,altitude);
   float through=1.;
   vec3 light=vec3(0.);
   for(int i=0;i<4;i++){
    vec3 q=base+pathRay*(.074+.014*float(i));
    float field=.84*coverage(q)+.16*volume(pathRay*6.+base*19.)+.23*storm+.09*(volume(q*94.)-.5);
    float density=smoothstep(.427,.76,field)*.63;
    float rim=1.-smoothstep(.46,.76,volume(q*8.+lightDir*.19));
    vec3 shade=mix(vec3(.025,.037,.066),vec3(.54,.65,.76),day);
    shade=mix(shade,vec3(.99,.53,.27),red*.66);
    shade+=(.14+.66*pow(mu,15.))*rim*day;
    shade+=vec3(.12,.21,.39)*night*rim*pow(moonDot,8.);
    light+=density*through*shade*(1.-.33*storm);
    through*=1.-density;
   }
   float cirrus=smoothstep(.58,.93,volume(pathRay*vec3(3.,16.,6.)+base*32.));
   sky=mix(sky,vec3(.69,.78,.85),cirrus*day*.21*elevation);
   sky=mix(sky,light+sky*through,smoothstep(.03,.24,altitude));
  }
  if(shower>.0){
   float shaft=volume(normalize(n-up*altitude+up*.0001)*56.+time*.018);
   float veil=(1.-smoothstep(.01,.43,altitude))*shower;
   sky=mix(sky,horizon*(.61+.28*shaft),veil*.74);
  }
  gl_FragColor=vec4(sky,1.);
  #include <colorspace_fragment>
 }`
