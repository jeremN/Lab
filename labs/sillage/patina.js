// One linear, mipmapped surface for the whole series. Coordinates are local to
// the rigid part, so exploded sections and flying debris keep their finish.
let loading,atlas
export function prepareFinish(){
 return loading??=new THREE.TextureLoader().loadAsync(new URL('patina.webp',import.meta.url).href).then(map=>{
  map.wrapS=map.wrapT=THREE.RepeatWrapping
  map.anisotropy=4
  atlas=map
 }).catch(()=>{loading=null})
}
export function machineFinish(mat,i){
 if(i===3)return mat
 mat.roughness=i===0?.6:i===5?.39:.49
 mat.metalness=i===2?.76:i===5?.57:.25
 mat.onBeforeCompile=shader=>{
  if(!atlas)return
  shader.uniforms.patina={value:atlas}
  const link='varying vec3 localPos; varying float exposureAO;\n'
  shader.vertexShader=link+'attribute float clearance;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   localPos=position;exposureAO=clearance;
  `)
  shader.fragmentShader=link+'uniform sampler2D patina;\n'+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec3 dp=cross(dFdx(localPos),dFdy(localPos));
    vec3 face=abs(dp);
    vec2 st=face.z>=max(face.x,face.y)?localPos.yx:face.x>face.y?localPos.yz:localPos.xz;
    vec3 sheet=texture2D(patina,st*vec2(.39,.48)+.271).rgb;
    vec3 scuff=texture2D(patina,st.yx*.119+.42).rgb;
    float metal=clamp(sheet.b*1.6+scuff.b*.61,0.,1.);
    float tone=clamp((sheet.r*1.84-.087)*(.68+.52*scuff.r),.069,1.52);
    diffuseColor.rgb=mix(diffuseColor.rgb*tone,vec3(.39,.36,.33),metal);
    float relief=sheet.g+.32*scuff.g;
   `)
   .replace('#include <roughnessmap_fragment>',`
    #include <roughnessmap_fragment>
    roughnessFactor=clamp(roughnessFactor+.3*(.94-tone)-.15*metal,.22,.85);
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
    normal=normalize(normal-slope*.012);
   `)
   .replace('#include <opaque_fragment>',`
    // Broad cool planetary reflection and the warm strip of the sunlit dock.
    vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    float cold=smoothstep(.43,.92,reflected.z);
    float warm=pow(max(0.,dot(reflected,normalize(vec3(.4,.8,.58)))),12.);
    float fresnel=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.);
    vec3 glint=vec3(.36,.51,.73)*cold+vec3(1.,.79,.58)*warm;
    outgoingLight+=glint*(.47*fresnel+.16*metalnessFactor+.23*metal)*(1.-roughnessFactor);
    outgoingLight*=mix(.17,1.,exposureAO*exposureAO);
    #include <opaque_fragment>
   `)
 }
 return mat
}
