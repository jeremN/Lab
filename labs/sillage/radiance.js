import {random} from './render.js'
const T=window.THREE
// Integrate a moving volume at a separate spatial and temporal resolution.
// The single scattering buffer is composited behind the opaque hulls.
export function atmosphere(renderer,small,quality){
 if(quality==='eco'||!renderer.capabilities.isWebGL2)return ()=>{}
 const rng=random(8421),size=64
 const noise=new T.Data3DTexture(Uint8Array.from({length:size**3},()=>rng()*256),size,size,size)
 noise.format=T.RedFormat
 noise.wrapS=noise.wrapT=noise.wrapR=T.RepeatWrapping
 noise.minFilter=noise.magFilter=T.LinearFilter
 noise.needsUpdate=true
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:false})
 const plane=new T.PlaneGeometry(2,2),camera=new T.Camera()
 const premium=quality==='film',steps=small?7:premium?18:12
 const u={field:{value:noise},phase:{value:0},aspect:{value:1},quasar:{value:false},flux:{value:0},
  flare:{value:new T.Vector4()},tint:{value:new T.Color()}}
 const vertexShader=`varying vec2 coord;
 void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`
 const volume=new T.Mesh(plane,new T.ShaderMaterial({
  uniforms:u,vertexShader,depthTest:false,depthWrite:false,
  fragmentShader:`
  varying vec2 coord;
  uniform highp sampler3D field;
  uniform float phase,aspect,flux;
  uniform bool quasar;
  uniform vec4 flare;
  uniform vec3 tint;
  float n(vec3 p){return texture(field,p/64.).r;}
  float clouds(vec3 p){
   float a=n(p);
   p+=a*1.35;
   return .5*a+.28*n(p*2.15)+.15*n(p*4.85)+.07*n(p*11.4);
  }
  void main(){
   vec2 uv=vec2(coord.x,1.-coord.y);
   vec2 jet=(uv-vec2(.29,.205))*vec2(aspect,1.);
   float height=abs(jet.y),width=.003+height*.205;
   float bend=(n(vec3(1.,jet.y*12.,phase*.24))-.5)*.51;
   jet.x+=bend*width;
   float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
   float opacity=0.;
   vec3 light=vec3(0.);
   vec2 offset=(uv-flare.xy)*vec2(aspect,1.);
   float radius=dot(offset,offset);
   float gain=flare.z*exp(-radius*flare.w);
   float lane=uv.x+.51*uv.y-1.08;
   for(int i=0;i<${steps};i++){
    float z=(float(i)+.29+.42*jitter)/${steps}.0-.5;
    vec3 p=vec3(uv*vec2(aspect,1.),z);
    float dust=clouds(p*vec3(4.,5.,3.)+vec3(phase*.028,-phase*.018,phase*.024));
    float layer=lane+z*.44+(dust-.5)*.24;
    float density=smoothstep(.31,.77,dust)*exp(-layer*layer*17.)*(quasar?.25:2.6);
    vec3 hue=quasar?vec3(.17,.24,.34):mix(vec3(.21,.041,.016),vec3(.97,.56,.37),smoothstep(.38,.75,dust));
    if(quasar&&abs(jet.x)<width*2.4){
     vec3 q=vec3(jet.x/width,height*29.-phase*1.34,z*3.+sign(jet.y)*.001);
     float f=clouds(q*vec3(3.2,.51,1.9)+vec3(phase*.09,sign(jet.y)*13.,0.));
     float r=length(q.xz)+.82*(f-.5);
     float stream=n(q*vec3(11.,.27,2.)+f*2.7);
     float plasma=(exp(-r*r*5.)+.63*exp(-abs(r-.76)*9.))*smoothstep(.23,.74,f);
     float hot=plasma*(.22+stream*1.3)*(1.+flux*.5)*exp(-height*1.35);
     light+=(1.-opacity)*hot*mix(vec3(.98,.61,.27),vec3(.63,.86,1.),exp(-height*17.))*6./${steps}.0;
     density+=plasma*1.8;
    }
    float scatter=(1.-opacity)*(1.-exp(-density/${steps}.0));
    light+=scatter*hue+(1.-opacity)*gain*tint*dust*dust*exp(-z*z*9.)*5./${steps}.0;
    opacity+=scatter;
   }
   gl_FragColor=vec4(light,opacity*.62);
  }`}))
 const blit=new T.Mesh(plane,new T.ShaderMaterial({vertexShader,uniforms:{fogMap:{value:target.texture}},
  fragmentShader:'varying vec2 coord;uniform sampler2D fogMap;void main(){gl_FragColor=texture2D(fogMap,coord);}',
  depthTest:false,depthWrite:false}))
 volume.frustumCulled=blit.frustumCulled=false
 let last=-1
 return (g,v,t,burst)=>{
  const limit=small?280:premium?900:580
  const factor=Math.min(.65,limit/Math.max(v.w,v.h))
  const width=Math.round(v.w*factor),height=Math.round(v.h*factor)
  if(t<last||t-last>=1/(small?15:30)||target.width!==width||target.height!==height||u.quasar.value!==!!g.ark){
   last=t;target.setSize(width,height)
   u.phase.value=t;u.aspect.value=v.w/v.h;u.quasar.value=!!g.ark;u.flux.value=g.flux
   const e=burst.reduce((best,a)=>!best||a.size>best.size?a:best,null)
   if(e){
    const [x,y]=v.project(e)
    u.flare.value.set(x/v.w,y/v.h,Math.min(v.cinema?.55:1.7,e.size*.6)*(1-(g.time-e.start)/.42),1/(.024+v.k*e.size*(v.cinema?1.26:3)/v.h)**2)
    u.tint.value.set(e.type==='pulse'?0x429bff:0xff9c47)
   }else u.flare.value.z=0
   renderer.setRenderTarget(target);renderer.render(volume,camera);renderer.setRenderTarget(null)
  }
  renderer.render(blit,camera)
 }
}

// Triplanar surface coordinates follow each moving part, including instanced drums.
export function finish(material,stone=false){
 material.customProgramCacheKey=()=>stone?'regolith':'alloy'
 material.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 localPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   localPos=position;
   #ifdef USE_INSTANCING
    localPos=(instanceMatrix*vec4(position,1.)).xyz;
   #endif`)
  shader.fragmentShader=`varying vec3 localPos;
   float grain(vec3 p){
    p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);
   }
   float strata(vec3 p){
    vec3 f=fract(p);f=f*f*(3.-2.*f);p=floor(p);
    vec3 i=vec3(1.,0.,0.);
    return mix(mix(mix(grain(p),grain(p+i),f.x),mix(grain(p+i.yxy),grain(p+i+i.yxy),f.x),f.y),
     mix(mix(grain(p+i.yyx),grain(p+i+i.yyx),f.x),mix(grain(p+i.yxy+i.yyx),grain(p+1.),f.x),f.y),f.z);
   }
  `+shader.fragmentShader
  const surface=stone?`
    float ridges=abs(strata(localPos*6.)-.5);
    float grit=strata(localPos*23.);
    float pores=strata(localPos*58.);
    float relief=ridges*.55+grit*.22+pores*.11;
    diffuseColor.rgb*=mix(vec3(.23,.18,.21),vec3(1.36,1.26,1.18),smoothstep(.08,.47,relief));
    roughnessFactor=.88;
  `:`
    vec3 m=localPos;
    #ifdef USE_INSTANCING
      m*=.42;
    #endif
    vec3 grid=m*vec3(9.,19.,14.);
    vec3 f=abs(fract(grid)-.5);
    vec3 weights=abs(cross(dFdx(m),dFdy(m)));
    weights/=max(dot(weights,vec3(1.)),.00000001);
    vec3 mask=1.-smoothstep(vec3(.39),vec3(.5),f);
    float seam=1.-dot(mask.yzx*mask.zxy,weights);
    float plate=grain(floor(grid));
    float scuff=strata(m*vec3(13.,110.,84.));
    float detail=1.-smoothstep(.25,1.35,length(fwidth(grid)));
    float paint=smoothstep(.18,.61,diffuseColor.r);
    float relief=(scuff*.12-seam*.16)*detail;
    diffuseColor.rgb*=1.+detail*((plate-.5)*.23-seam*.54+(scuff-.5)*.27);
    metalnessFactor=mix(.63,.19,paint);
    roughnessFactor=clamp(.27+.18*paint+.18*plate+.2*seam*detail,.24,.81);
  `
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',`#include <normal_fragment_begin>
   ${surface}
   normal=normalize(normal+vec3(-dFdx(relief),-dFdy(relief),0.)*${stone?'1.75':'0.68'});`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float edge=pow(1.-min(1.,abs(normal.z)),3.);
    totalEmissiveRadiance+=edge*mix(vec3(.038,.073,.12),vec3(.21,.105,.068),.5+.5*normal.x);
    ${stone?'':'vec3 env=reflect(vec3(0.,0.,-1.),normal);float strip=exp(-abs(env.y+.28*env.x-.18)*9.);totalEmissiveRadiance+=metalnessFactor*(.024+strip*.22)*mix(vec3(.33,.63,1.),vec3(1.,.61,.37),smoothstep(-.4,.4,env.x))+max(diffuseColor.rgb-.95,vec3(0.))*.65;'}`)
 }
 return material
}
