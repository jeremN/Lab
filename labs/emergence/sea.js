// Project waves onto a local tangent frame. The two wave trains travel at
// different speeds. Limit the fine ripples to views where they resolve.
export const ocean=`
 if(h<0. && layer==0.){
  float liquid=1.-max(snow,smoothstep(.07,.38,water.x+detail*.1));
  float local=smoothstep(2.,16.,zoom);
  float storm=stormField(radial);
  vec3 east=normalize(vec3(radial.z+.00001,0.,-radial.x));
  vec3 north=cross(radial,east);
  vec2 oceanUV=radial.xz+radial.y*vec2(.51,-.71);
  vec2 swell=texture2D(noiseMap,oceanUV*.29+time*vec2(.0009,.0004)).rg-.5;
  float wave=dot(radial,vec3(186.,-251.,317.))+swell.x*2.-time*1.35;
  float chop=dot(radial,vec3(765.,431.,-615.))+swell.y*3.+time*2.15;
  vec2 slope=vec2(cos(wave),sin(chop))*.045+swell*.16;
  if(local>.0){
   vec2 ripple=texture2D(noiseMap,oceanUV*4.7+swell*.013-time*vec2(.003,.001)).rg-.5;
   slope+=ripple*.29*local;
  }
  vec3 surface=normalize(radial+(east*slope.x+north*slope.y)*(1.+storm));
  float fresnel=pow(1.-clamp(dot(surface,eye),0.,1.),4.);
  vec3 ray=reflect(-eye,surface);
  float sparkle=max(0.,dot(ray,lightDir));
  vec3 sky=mix(vec3(.86,.64,.41),vec3(.24,.56,.82),smoothstep(.0,.44,sun));
  float shoal=smoothstep(-.19,-.01,h);
  vec3 seaColor=mix(color,sky*daylight,.07+.43*fresnel);
  seaColor+=vec3(.06,.19,.16)*shoal*(.45+.32*sin(wave)+.21*sin(chop))*daylight;
  seaColor+=vec3(1.,.84,.61)*daylight*(.28*pow(sparkle,22.)+1.32*pow(sparkle,292.));
  float crest=sin(h*354.-time*2.35+swell.x*2.5);
  float wash=smoothstep(-.054,-.012,h)*smoothstep(.48,.98,crest)*(.43+.56*grain);
  float spray=storm*smoothstep(.77,1.,sin(wave)*.63+sin(chop)*.37);
  seaColor=mix(seaColor,vec3(.87,.97,1.)*(.25+.75*daylight),max(wash,spray)*local);
  color=mix(color,seaColor,liquid);
 }
`
