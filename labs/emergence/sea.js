// Project waves onto a local tangent frame. The two wave trains travel at
// different speeds. Limit the fine ripples to views where they resolve.
export const ocean=`
 if(h<0. && layer==0.){
  float liquid=1.-snow;
  float local=smoothstep(2.,16.,zoom);
  float storm=stormField(radial);
  vec3 east=normalize(vec3(radial.z+.00001,0.,-radial.x));
  vec3 north=cross(radial,east);
  vec3 oceanBasis=normalize(vec3(.71,.02,.51));
  vec2 oceanUV=vec2(dot(radial,oceanBasis),dot(radial,vec3(-.25,.84,.42)));
  oceanUV+=vec2(radial.x*radial.y,radial.z*radial.y)*.36;
  vec2 swell=texture2D(noiseMap,oceanUV*.29+time*vec2(.0009,.0004)).rg-.5;
  float wave=dot(radial,vec3(186.,-251.,317.))+swell.x*4.+sin(dot(radial,vec3(89.,-44.,71.)))*1.61-time*1.35;
  wave+=.87*sin(dot(radial,vec3(54.,-131.,73.))+time*.33);
  float chop=dot(radial,vec3(765.,431.,-615.))+swell.y*5.+sin(wave*.89)*2.+time*2.15;
  vec2 slope=vec2(cos(wave),sin(chop))*(.024+.021*local)+swell*.16;
  if(local>.0){
   vec2 ripple=texture2D(noiseMap,oceanUV*4.7+swell*.013-time*vec2(.003,.001)).rg-.5;
   slope+=ripple*.29*local;
   // Expanding rings modulate the same normal used by the solar glitter.
   if(wet>.44){
    vec2 grid=oceanUV*1980.;
    vec2 scatter=texture2D(noiseMap,(floor(grid)+.5)/256.).ba;
    vec2 offset=fract(grid)-.5-(scatter-.5)*.49;
    float t=fract(time*1.72+scatter.y);
    float ring=length(offset)-.24*t;
    float height=sin(ring*105.)*exp(-abs(ring)*44.)*(1.-t);
    slope+=offset*height*local*smoothstep(.44,.9,wet);
   }
  }
  // Refract the short train towards the local depth contour on shoals.
  float shoal=smoothstep(-.19,-.01,h);
  float swellPhase=h*188.-time*1.76+swell.x*4.+.39*sin(wave*.26);
  if(shoal>.0&&nearby>.0){
   vec3 drift=texture2D(climate,st+vec2(.5/96.,0.)+vec2(.004,.0)).rgb;
   float down=texture2D(climate,st+vec2(.5/96.,.008)).r;
   vec2 coastDir=normalize(vec2(drift.r-map.r,map.r-down)+vec2(.0001));
   slope+=coastDir*cos(swellPhase)*shoal*nearby*.125;
  }
  vec3 surface=normalize(radial+(east*slope.x+north*slope.y)*(1.+storm));
  float fresnel=labFresnel(surface,sight);
  vec3 ray=reflect(-sight,surface);
  float sparkle=max(0.,dot(ray,lightDir));
  vec3 sky=mix(vec3(.86,.64,.41),vec3(.24,.56,.82),smoothstep(.0,.44,sun));
  if(local>.0){
   vec3 q=wind(radial+ray*.048);
   float cloudLight=smoothstep(.48,.75,coverage(q)+storm*.26);
   vec3 pale=mix(vec3(.91,.93,.97),vec3(.39,.52,.69),storm);
   sky=mix(sky,pale,cloudLight*local);
  }
  vec3 seaColor=mix(color,sky*daylight,.07+.43*fresnel);
  seaColor+=vec3(.06,.19,.16)*shoal*(.45+.32*sin(wave)+.21*sin(chop))*daylight;
  seaColor+=vec3(1.,.84,.61)*daylight*(.28*pow(sparkle,22.)+1.32*pow(sparkle,292.));
  float crest=sin(h*354.-time*2.35+swell.x*2.5);
  float wash=smoothstep(-.054,-.012,h)*smoothstep(.48,.98,crest)*(.43+.56*grain);
  if(shoal>.0&&nearby>.0){
   // Intersect two independently advected ripples on the shallow shelf.
   vec2 waterline=texture2D(noiseMap,oceanUV*2.7+.011*swell+time*vec2(.0006,-.00092)).ba;
   float lace=1.-smoothstep(.0,.086,abs(waterline.x-waterline.y));
   float fringe=smoothstep(-.036,-.006,h+.012*swell.y)*(1.-smoothstep(-.007,.0,h));
   wash=max(wash,fringe*(.29+.63*grain+.12*lace));
   seaColor+=vec3(.17,.18,.11)*shoal*nearby*daylight*lace*lace;
  }
  float breaker=smoothstep(.78,.97,sin(swellPhase))*shoal*shoal;
  float spray=storm*smoothstep(.72,1.,sin(wave)*.63+sin(chop)*.37);
  spray=max(spray,breaker*smoothstep(.31,.67,grain+swell.y*.61)*.68);
  float whitecaps=smoothstep(.82,.99,sin(wave)*.65+sin(chop)*.35);
  spray=max(spray,(.11+.58*storm)*whitecaps);
  seaColor=mix(seaColor,vec3(.87,.97,1.)*(.25+.75*daylight),max(wash,spray)*local);
  if(daylight<.64){
   float lunar=max(0.,dot(ray,moonDirection(lightDir)));
   float streak=.36*pow(lunar,36.)+.83*pow(lunar,183.);
   seaColor+=vec3(.42,.64,.91)*streak*(1.-daylight)*(1.-.56*storm);
   seaColor+=vec3(.023,.16,.17)*reef*(1.-daylight)*(.5+.5*sin(chop*.37));
  }
  color=mix(color,seaColor,liquid);
 }
`

// A narrow moving sheet over each working spillway. Positions share the
// tangent frame and distance used to place the physical dam in districts.
export function spillways(T,scene,vec,radius,uniforms){
 const {PI,sin,cos,floor,min,max}=Math
 const material=new T.ShaderMaterial({
  uniforms,side:T.DoubleSide,
  vertexShader:`
   varying vec2 sheet;
   varying float day;
   uniform vec3 lightDir;
   void main(){
    sheet=uv;
    day=.24+.76*smoothstep(-.2,.35,dot(normalize(position),lightDir));
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
   }`,
  fragmentShader:`
   uniform float time;
   uniform sampler2D noiseMap;
   varying vec2 sheet;
   varying float day;
   void main(){
    float foam=texture2D(noiseMap,vec2(sheet.x*.045,sheet.y*.017-time*.029)).r;
    float base=smoothstep(.71,.96,sheet.y);
    vec3 col=mix(vec3(.09,.55,.69),vec3(.88,1.,1.),min(1.,foam*foam+.65*base));
    gl_FragColor=vec4(col*day,1.);
   }`
 })
 const mesh=new T.Mesh(new T.BufferGeometry(),material)
 scene.add(mesh)
 function refresh(cities){
  const pos=[],uv=[],indices=[]
  for(const c of cities){
   if(!c.pop||!c.dam||!c.runoff)continue
   const lon=c.k%96*PI/48,lat=(floor(c.k/96)-23.5)*PI/48
   const a=c.spillway||0,dx=cos(a),dy=sin(a)
   const level=radius((lon+.037*dx/cos(lat))/(PI*2),(lat+.037*dy)/PI+.5)
   if(level<1.00012)continue
   const volume=min(1,c.runoff/90)
   for(let j=0;j<=8;j++){
    const t=j/8,x=.037+.0057*t
    for(const sign of [-1,1]){
     const y=sign*(.00085+.0012*volume)*(.86+.6*t*t)
     const u=lon+(dx*x-dy*y)/cos(lat),v=lat+dy*x+dx*y
     const floor=radius(u/(PI*2),v/PI+.5)
     const height=max(floor+.00023,level+.00304-.0036*t*t)
     const p=vec(u,v).multiplyScalar(height)
     const i=pos.length/3
     if(j&&sign<0)indices.push(i-2,i-1,i,i,i-1,i+1)
     pos.push(p.x,p.y,p.z);uv.push(sign,t)
    }
   }
  }
  mesh.geometry.dispose()
  const geo=mesh.geometry=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices)
 }
 return {refresh,draw(zoom,visible){mesh.visible=visible&&zoom>3&&mesh.geometry.index?.count>0}}
}
