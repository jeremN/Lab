// Les coordonnées de la grille sont celles du .blend (Z vertical).
const T=THREE
export async function morning(){
 const grid=await new T.TextureLoader().loadAsync(new URL('soleil.png',import.meta.url).href)
 grid.flipY=false
 grid.generateMipmaps=false
 grid.minFilter=T.LinearFilter
 const state={probes:{value:grid},evening:{value:false},painted:{value:true}}
 return {state,apply(mat,color,cloth){
  const wood=['f8c88e','f4b77c','efaf78','ffce98','e99f65','f7cb92','8b492a'].includes(color)
  const textile=cloth||['789e7c','eed697'].includes(color)
  const brass=['ffb149','ffb436','383739'].includes(color)
  mat.roughness=brass?.28:textile?.98:wood?.6:.76
  if(brass)mat.metalness=.38
  mat.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,state)
   shader.uniforms.surface={value:textile?2:wood?1:0}
   shader.vertexShader='varying vec3 location3;\n'+shader.vertexShader.replace('#include <project_vertex>',`
    location3=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
    #include <project_vertex>`)
   shader.fragmentShader=finish+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
    if(painted) diffuseColor.rgb*=textureTint(location3);`)
    .replace('#include <opaque_fragment>',`
     if(painted){
      vec3 N=inverseTransformDirection(normal,viewMatrix);
      vec2 illumination=probe(location3+N*.072);
      float openSky=illumination.r;
      float sun=illumination.g*max(0.,dot(N,normalize(vec3(-1.,.61,-.32))));
      float bounce=max(0.,1.-openSky);
      vec3 tint=mix(vec3(.48,.32,.27),vec3(1.,.994,.983),smoothstep(.05,.97,openSky));
      outgoingLight*=mix(tint,vec3(1.),evening?.47:.09);
      vec3 daylight=vec3(1.,.65,.32)*(2.1*sun+.13*bounce);
      outgoingLight+=diffuseColor.rgb*(evening?vec3(.09,.12,.19)*sun:daylight);
      // Épaule douce pour conserver les détails dans les blancs et le lin.
      outgoingLight=outgoingLight/(1.+.34*outgoingLight)*1.24;
     }
     #include <opaque_fragment>`)
  }
 }}
}
const finish=`
uniform sampler2D probes;
uniform bool evening,painted;
uniform int surface;
varying vec3 location3;
vec2 layerAt(vec2 xy,float k){
 vec2 tile=vec2(mod(k,7.),floor(k/7.));
 return texture2D(probes,(tile*vec2(104.,88.)+xy)/vec2(728.,1056.)).rg;
}
vec2 probe(vec3 p){
 vec3 uvw=(vec3(p.x,-p.z,p.y)+vec3(3.25,2.75,.375))*16.;
 vec2 xy=clamp(uvw.xy,vec2(.5),vec2(103.5,87.5));
 float z=clamp(uvw.z-.5,0.,82.99);
 return mix(layerAt(xy,floor(z)),layerAt(xy,floor(z)+1.),fract(z));
}
float seedAt(vec2 v){
 vec3 a=fract(v.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
}
float fleck(vec2 q){
 vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
 return mix(mix(seedAt(i),seedAt(i+vec2(1,0)),f.x),mix(seedAt(i+vec2(0,1)),seedAt(i+1.),f.x),f.y);
}
vec3 textureTint(vec3 v){
 vec2 uv=vec2(v.x+.327*v.y,v.z-.68*v.y);
 float grain=fleck(uv*282.);
 if(surface==1){
  float warp=fleck(uv*vec2(5.,1.4));
  float line=uv.x*52.+3.*warp+.35*fleck(uv*18.);
  float fibre=fleck(vec2(line,uv.y*2.9));
  float rings=sin(9.*line)*exp(-fwidth(line)*2.);
  return vec3(1.)+vec3(.74,1.,1.24)*(.25*(fibre-.5)+.165*(warp-.5)+.063*rings+.07*(grain-.5));
 }
 if(surface==2){
  float weave=sin(uv.x*520.)*cos(uv.y*490.)*exp(-length(fwidth(uv))*121.);
  return vec3(.912+.15*grain+.095*weave+.06*fleck(uv*50.));
 }
 return vec3(.985+.03*grain);
}
`
