// A small HDR lighting probe, prefiltered once per renderer by Three's PMREM.
// The warm strip, cool limb and compact key reflect at different widths on
// brushed liners, enamel, raw edges and oxidised copper.
let probe
function dockLight(){
 if(probe)return probe
 const T=THREE,w=256,h=128,data=new Uint16Array(w*h*4)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const lat=Math.PI*((j+.5)/h-.5),lon=2*Math.PI*((i+.5)/w-.5)
  const x=Math.cos(lat)*Math.cos(lon),y=Math.sin(lat),z=Math.cos(lat)*Math.sin(lon)
  const limb=Math.exp(-90*(z+.29)**2)*(.61-.45*y)
  const strip=Math.exp(-390*(z-.33)**2)*Math.max(0,-x)**4
  const key=60*Math.max(0,.37*x+.8*y+.47*z)**138
  const rim=27*Math.max(0,-.12*x-.94*y+.312*z)**64
  const sky=.042+.19*Math.max(0,z)
  const rgb=[sky+key+strip*4+limb*.45+rim*.45,
             sky+key*.77+strip*3+limb+rim*.72,
             sky+key*.49+strip*2+limb*1.95+rim]
  data.set([...rgb,1].map(T.DataUtils.toHalfFloat),4*(j*w+i))
 }
 probe=new T.DataTexture(data,w,h,T.RGBAFormat,T.HalfFloatType)
 probe.mapping=T.EquirectangularReflectionMapping
 probe.needsUpdate=true
 return probe
}
// One linear, mipmapped surface for the whole series. Coordinates are local to
// the rigid part, so exploded sections and flying debris keep their finish.
let loading,atlas,tooling
export function prepareFinish(){
 const loader=new THREE.TextureLoader()
 return loading??=Promise.all(['patina.webp','tooling.webp'].map(async file=>{
  const map=await loader.loadAsync(new URL(file,import.meta.url).href)
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.anisotropy=4
  return map
 })).then(maps=>{[atlas,tooling]=maps}).catch(()=>{loading=null})
}
export function machineFinish(mat,i,ceramic=false,dock=false){
 if(i===3)return mat
 mat.envMap=dockLight()
 mat.envMapIntensity=.74
 mat.roughness=[.48,.42,.33,1,.46,.32][i]
 mat.metalness=[.61,.29,.82,0,.24,.68][i]
 if(dock){
  mat.defines={...mat.defines,PORT_DOCK:1}
  if(i===2){mat.metalness=.22;mat.roughness=.43}
 }
 // A-731 uses actual raised plate edges. Reserve the tile for microdetail.
 if(ceramic){
  mat.defines={...mat.defines,A731:1}
  if(i===4||i===1){
   mat.defines.ENAMEL=1
   mat.metalness=.13
   mat.roughness=.53
   mat.envMapIntensity=.56
  }
 }
 mat.onBeforeCompile=shader=>{
  if(!atlas)return
  shader.uniforms.patina={value:atlas}
  shader.uniforms.tooling={value:tooling}
  shader.uniforms.toolScale={value:[.36,.27,.12,0,.24,.31][i]}
  const link='varying vec3 localPos; varying float exposureAO,lip;\n'
  shader.vertexShader=link+'attribute float clearance,bevelWear;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   localPos=position;exposureAO=clearance;lip=bevelWear;
  `)
  shader.fragmentShader=link+'uniform sampler2D patina,tooling;uniform float toolScale;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 dp=cross(dFdx(localPos),dFdy(localPos));
    vec3 face=abs(dp);
    vec2 st=face.z>=max(face.x,face.y)?localPos.yx:face.x>face.y?localPos.yz:localPos.xz;
    vec3 sheet=texture2D(patina,st*vec2(.39,.48)+.271).rgb;
    vec3 scuff=texture2D(patina,st.yx*.119+.42).rgb;
    vec3 abrasion=texture2D(patina,st*vec2(.57,1.42)+vec2(.951,.481)).rgb;
    // A cut pattern fixed in part space. Decode prefiltered slopes, which
    // fade to a neutral tangent as the panel passes below pixel size.
    vec2 millUV=st*vec2(.367,.448)+vec2(.12,.21)+toolScale;
    vec3 mill=texture2D(tooling,millUV).rgb-vec3(128./255.);
    float edge=smoothstep(.04,.77,lip)*smoothstep(.21,.76,abrasion.r);
    float metal=clamp(sheet.b*1.3+scuff.b*.31+.72*edge,0.,1.);
    float oil=(1.-exposureAO)*(.42+.51*scuff.r)+.19*(1.-abrasion.r);
    float soot=smoothstep(3.43,4.59,-localPos.y)*(1.-metal)*(.36+.51*abrasion.r);
    float tone=clamp((sheet.r*1.84-.087)*(.68+.52*scuff.r),.069,1.52);
    #ifdef A731
     // Keep the enamel broad and warm. Expose bright metal locally on the
     // beveled lips and darken the oxidised edges of recessed hardware.
     #ifdef ENAMEL
      tone=clamp(.99+.47*(sheet.r-.57)+.14*(scuff.r-.53),.52,1.15);
      oil*=.78;
      metal=clamp(.28*sheet.b+edge*.62,0.,1.);
      mill*=.58;
      soot*=.49;
     #else
      tone=clamp(.96+.94*(sheet.r-.57),.32,1.27);
      metal*=.72;
     #endif
    #endif
    #ifdef HEAT_FIN
     tone=.92+.35*(sheet.r-.5);metal*=.32;soot*=.21;mill*=.24;
    #endif
    diffuseColor.rgb*=max(.23,1.+mill.b*2.7*toolScale)*tone*mix(vec3(1.),vec3(.47,.35,.27),oil);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.46,.415),metal);
    diffuseColor.rgb*=mix(vec3(1.),vec3(.53,.58,.69),soot);
    float bloom=smoothstep(.35,.8,scuff.r)*smoothstep(.5,.8,abrasion.g);
    float worn=edge*smoothstep(.27,.73,scuff.r);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.49,.43),.48*worn);
    diffuseColor.rgb*=1.-.52*bloom*(1.-exposureAO);
    #ifndef A731
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.067,.027),.42*bloom*oil);
    #endif
    float relief=sheet.g+.32*scuff.g;
   `)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+.12*bloom-.19*worn-mill.b*.28+.19*(.94-tone)-.22*metal+.19*oil+.13*soot,.145,.84);
   `)
   .replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    metalnessFactor=mix(metalnessFactor,.88,metal);
   `)
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec3 du=dFdx(-vViewPosition),dv=dFdy(-vViewPosition);
    vec3 a=cross(dv,normal),b=cross(normal,du);
    float det=dot(du,a);
    vec3 slope=sign(det)*(dFdx(relief)*a+dFdy(relief)*b)/max(abs(det),.0000001);
    vec2 toolNormal=mill.rg*toolScale*1.63;
    vec3 machining=sign(det)*(dot(toolNormal,dFdx(millUV))*a+dot(toolNormal,dFdy(millUV))*b)/max(abs(det),.0000001);
    #ifdef ENAMEL
     normal=normalize(normal-slope*.0045+machining);
    #else
     normal=normalize(normal-slope*.008+machining);
    #endif

   `)
   .replace('#include <opaque_fragment>',`
    outgoingLight*=mix(.12,1.,exposureAO);
    #ifdef HEAT_FIN
     // The hot copper plates fade to dark metal at the supply headers.
     vec3 boom=localPos*(811./12.1);
     float bank=smoothstep(199.,205.,-boom.y)*(1.-smoothstep(336.,343.,-boom.y));
     float core=1.-smoothstep(5.,19.,abs(abs(boom.z)-34.));
     outgoingLight+=bank*(.56+.44*core)*vec3(.39,.115,.028)*(.35+.65*exposureAO);
    #endif
    #ifdef PORT_DOCK
     // Fixed work lamps in ship space. Fade across the opening and isolate
     // the port well without per-lamp shadow maps or additional draw calls.
     vec3 bay=localPos*(818./12.2);
     float well=smoothstep(30.,46.,-bay.x)*(1.-smoothstep(102.,129.,-bay.x))
                *(1.-smoothstep(96.,114.,abs(bay.y+122.)))
                *(1.-smoothstep(27.,36.,abs(bay.z+17.)));
     float lamp=abs(mod(bay.y+34.,16.)-8.);
     vec3 d=vec3((bay.x+82.)*.47,lamp,bay.z-10.);
     float glow=1./(1.+.014*dot(d,d));
     outgoingLight+=well*vec3(1.,.51,.19)*(.042+.65*glow)*(.28+diffuseColor.rgb);
    #endif
    #include <opaque_fragment>
   `)
 }
 return mat
}
