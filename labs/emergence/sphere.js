import {launchSites} from './launch.js?v=311'
import {streetLens} from './descent.js'
import {adaptiveQuality,waterGLSL} from '../shared/lab.js'
import {elevation} from './relief.js'
import {terrainLOD} from './terrain-lod.js'
import {ocean,spillways} from './sea.js'
import {optics} from './optics.js'
import {structures} from './structures.js'
import {orbital} from './orbital.js'
import {forest} from './forest.js'
import {packSlices,weather,vapour,precipitation,streetSky} from './atmosphere.js?v=310'
import {landscape} from './landscape.js'
import {districts} from './districts.js?v=311'
const {sin,cos,PI,min,max,floor,round}=Math
const tau=2*PI
export const longitude=k=>k%96*PI/48,latitude=k=>((floor(k/96)+.5)/48-.5)*PI
const cell=(u,v)=>((round(u*96)%96+96)%96)+96*max(0,min(47,floor(v*48)))
function sample(h,u,v){
 const x=u*96,y=max(0,min(47,v*48-.5)),i=(floor(x)%96+96)%96,j=floor(y)*96
 const f=x-floor(x),b=y-floor(y),row=k=>h[k+i]*(1-f)+h[k+(i+1)%96]*f
 return row(j)*(1-b)+row(min(j+96,4512))*b
}
export function random(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
const vertexShader=`
 varying vec2 st;
 varying vec3 pos;
 varying vec3 norm;
 void main(){
  st=vec2(uv.x,1.-uv.y);
  pos=position;
  norm=normal;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const common=waterGLSL+`
 varying vec2 st;
 varying vec3 pos;
 varying vec3 norm;
 uniform sampler2D noiseMap;
 uniform vec3 lightDir,eye;
 uniform float time,zoom;
 float noiseAt(vec2 p){return texture2D(noiseMap,p).r;}
 ${weather}
`
const ground=common+`
 uniform sampler2D climate,terrain,waterTable,airMap;
 uniform float layer,shadows,cinema,tide;
 uniform sampler2D depthAtlas;
 uniform mat4 shadowProjection;
 // GGX normal distribution, Schlick Fresnel, Smith geometry term.
 float dielectric(vec3 n,vec3 v,vec3 l,float roughness){
  vec3 halfVector=normalize(v+l+.00001*n);
  float nv=max(.02,dot(n,v)),nl=max(.0,dot(n,l));
  float nh=max(.0,dot(n,halfVector));
  float fresnel=.035+.965*pow(1.-clamp(dot(v,halfVector),.0,1.),5.);
  float a=roughness*roughness;
  float term=nh*nh*(a*a-1.)+1.;
  float distribution=a*a/(3.14159265*term*term);
  float k=(roughness+1.)*(roughness+1.)*.125;
  float visibility=.25/max(.001,mix(nv,1.,k)*mix(nl,1.,k));
  return min(1.3,distribution*visibility*fresnel*nl);
 }
 float occlusion(){
  vec3 coord=(shadowProjection*vec4(pos,1.)).xyz;
  if(any(lessThan(coord,vec3(0.)))||any(greaterThan(coord,vec3(1.))))return 0.;
  float occ=0.;
  for(int j=0;j<4;j++){
   vec2 offset=vec2(mod(float(j),2.),floor(float(j)*.5))-.5;
   vec4 depth=texture2D(depthAtlas,coord.xy+offset*.0009);
   float value=dot(depth,vec4(1./16777216.,1./65536.,1./256.,1.))*(255./256.);
   occ+=step(value+.00018,coord.z);
  }
  return .25*occ;
 }
 void main(){
  vec3 radial=normalize(pos);
  vec3 sight=isOrthographic?eye:normalize(cameraPosition-pos);
  // Use whole longitudinal repetitions. The refined mesh can span UV 1
  // without resetting texture derivatives or placing a line in the ocean.
  vec2 p=vec2(st.x*2.,st.y);
  float grain=noiseAt(p*58.);
  float detail=.48*noiseAt(p*3.)+.31*noiseAt(p*9.)+.21*grain-.5;
  vec3 map=texture2D(climate,st+vec2(.5/96.,0.)).rgb;
  vec4 water=texture2D(waterTable,st+vec2(.5/96.,0.));
  float shore=(noiseAt(p*vec2(.5,.62))-.5)*.067+(noiseAt(p*vec2(2.5,2.7))-.5)*.026;
  float h=(map.r-.5)*3.+shore+detail*.019-tide;
  float nearby=smoothstep(3.,16.,zoom);
  vec2 bedrock=radial.xz+radial.y*vec2(.71,-.43);
  vec3 grit=vec3(.5);
  if(nearby>0.)grit=texture2D(noiseMap,bedrock*47.).rba;
  vec3 atlas=texture2D(terrain,st).rgb;
  float ridges=abs(noiseAt(p*vec2(.5,.28))-.5)*.8+abs(noiseAt(p*vec2(1.,.92))-.5)*.45;
  float rock=smoothstep(.32,.72,h+ridges*.41);
  float strata=abs(noiseAt(p*vec2(1.,.87)+detail*.002)-.5);
  float spine=pow(1.-strata*1.95,4.);
  float temp=map.g*100.-50.-detail*13.;
  float wet=map.b+detail*.36;
  vec4 air=texture2D(airMap,st+vec2(.5/96.,0.));
  float slope=1.-clamp(dot(radial,normalize(norm)),0.,1.);
  float scarp=smoothstep(.008,.066,slope+.011*detail);
  float exposed=(1.-smoothstep(.15,.43,water.w))*smoothstep(-2.,18.,temp);
  vec3 sand=vec3(.85,.72,.48);
  vec3 land=mix(vec3(.66,.49,.28),vec3(.45,.55,.31),smoothstep(.10,.39,wet));
  land=mix(land,vec3(.08,.32,.21),smoothstep(.37,.65,wet));
  land=mix(land,vec3(.105,.26,.17),atlas.g*smoothstep(.06,.68,water.w));
  // Persistent canopy tempers a single dry season. Along the coast the
  // same valley and flood masks that feed the river decide where reeds grow.
  float warmth=smoothstep(12.,28.,temp);
  float moisture=clamp(water.w*.68+wet*.32,.0,1.);
  float arid=warmth*(1.-smoothstep(.15,.43,moisture));
  float tundra=(1.-smoothstep(.0,12.,temp))*(1.-rock);
  float savanna=warmth*(1.-smoothstep(.36,.63,moisture));
  float marsh=smoothstep(.35,.76,moisture+water.g*.55+atlas.r*.51);
  marsh*=1.-smoothstep(.03,.16,h+detail*.07);
  land=mix(land,vec3(.45,.39,.29)+vec3(.16,.18,.05)*ridges,tundra*.77);
  land=mix(land,vec3(.71,.48,.28),exposed*.81);
  land=mix(land,vec3(.73,.58,.24),savanna*.6);
  if(arid>.01){
   float driftSand=volume(radial*36.);
   float dunePhase=dot(radial,vec3(139.,181.,-251.))+9.*driftSand+1.6*volume(radial*108.)+ridges;
   dunePhase+=2.4*sin(dot(radial,vec3(107.,-37.,83.)));
   float slip=sin(dunePhase+.61*sin(dunePhase)+.55*detail);
   float ripples=sin(dunePhase*9.+grain*3.)*nearby;
   vec3 dunes=mix(vec3(.74,.37,.15),vec3(.99,.81,.52),.53+.31*slip+.095*ripples);
   land=mix(land,dunes,arid*(.44+.53*driftSand));
  }
  land=mix(land,vec3(.26,.55,.21),air.a*water.w*(.57+.31*grain));
  land=mix(land,vec3(.39,.405,.42)*(1.2-ridges*.85),rock);
  land=mix(land,vec3(.76,.83,.88),rock*spine*smoothstep(.51,.89,h));
  land*=1.+rock*(spine*.31-.12);
  sand=mix(sand,vec3(.93,.88,.71),warmth);
  land=mix(sand,land,smoothstep(.0,.055,h));
  land=mix(land,mix(vec3(.12,.29,.19),vec3(.53,.57,.23),grain),marsh*.75);
  float terrace=sin(h*192.+detail*4.+radial.y*32.);
  vec3 cliff=mix(vec3(.31,.28,.26),vec3(.77,.68,.52),.45+.16*terrace+.39*grain);
  land=mix(land,cliff,scarp*(1.-smoothstep(.54,.89,h)));
  // Orthogonal fine grains pick out small ledges and pebbles under low sun.
  float gritSun=dot(grit.xy-.5,lightDir.xz);
  float cobbles=smoothstep(.70,.81,grit.x)*smoothstep(.41,.72,grain);
  float heath=(1.-rock)*(1.-scarp)*smoothstep(.047,.09,h);
  float talus=max(scarp,rock);
  float dryBank=(1.-smoothstep(.0,.045,h))*smoothstep(-.005,.014,h);
  land=mix(land,vec3(.37,.45,.24),heath*nearby*grain*.25);
  land*=1.+nearby*(gritSun*.24-.32*cobbles*(.28+talus)+.11*(grit.z-.5)*heath);
  land*=.88+.17*grain+detail*.39;
  land*=1.-.24*dryBank;
  vec3 sea=mix(vec3(.015,.095,.21),vec3(.025,.34,.52),smoothstep(-.85,-.10,h));
  sea=mix(sea,vec3(.11,.77,.78),smoothstep(-.16,.0,h));
  float shelf=smoothstep(-.32,-.03,h);
  float coral=smoothstep(.46,.79,air.g)*shelf*(1.-smoothstep(-.035,.0,h));
  float reef=smoothstep(.53,.72,ridges+detail*.6+.22*grain)*coral;
  sea=mix(sea,vec3(.07,.59,.56),reef);
  sea=mix(sea,vec3(.075,.29,.37),shelf*(1.-smoothstep(.07,.51,air.g))*.66);
  float silt=clamp(atlas.r+marsh*.44*water.z,.0,1.)*(1.-smoothstep(.0,.09,abs(h)));
  sea=mix(sea,vec3(.39,.54,.39),silt*.82);
  float foam=1.-smoothstep(.0,.006,abs(h+.009));
  sea+=foam*(.12+.14*grain);

  sea=mix(sea,vec3(.05,.46,.54),smoothstep(.25,.44,detail+.12*grain)*smoothstep(-.18,-.045,h)*.54);
  vec3 color=mix(sea,land,smoothstep(-.005,.005,h));
  float bank=smoothstep(.015,.14,atlas.r);
  float river=smoothstep(.29-.14*water.z,.75-.36*water.z,atlas.r);
  color=mix(color,vec3(.24,.37,.22),bank*smoothstep(.0,.06,h)*.56);
  float flooded=smoothstep(.47,.82,water.g+detail*.25);
  float snow=1.-smoothstep(-10.,-3.,temp+step(h,0.)*12.-rock*12.+ridges*6.);
  // Wind strips the sun-facing escarpments. Thaw leaves patches above
  // dark rocks, while drifts persist in the lee of alpine ridgelines.
  float drift=water.x+.16*detail+.062*(grit.z-.5)-.22*scarp;
  float pack=smoothstep(.06,.41,drift)*(1.-smoothstep(.0,12.,temp));
  float lee=clamp(dot(radial-norm,lightDir),-.4,.4);
  snow=max(snow,pack)*(1.-.47*scarp)*smoothstep(-.14,.11,snow+drift+lee);
  float exposedIce=1.-smoothstep(.03,.16,abs(h));
  vec3 ice=mix(vec3(.70,.80,.91),vec3(.97,.98,.99),smoothstep(.03,.72,drift+.25*grain+.15*spine));
  ice=mix(ice,vec3(.40,.66,.79),exposedIce*(.34+.23*detail));
  ice*=1.+nearby*(.12*gritSun-.28*cobbles*scarp);
  if(h<0.){
   // The current field encodes sea temperature in tenths of a degree.
   float brine=air.g*34.-2.;
   float cracks=1.-smoothstep(.0,.032,abs(strata-.17));
   float floe=1.-smoothstep(-1.57,-.39,brine+detail*2.+.96*cracks);
   snow=floe*(1.-smoothstep(-18.,-3.,temp));
   ice=mix(vec3(.39,.65,.76),ice,.77-.62*cracks);
  }
  color=mix(color,ice,snow);
  color=mix(color,vec3(.07,.40,.48),flooded);
  vec3 stream=mix(vec3(.05,.46,.52),vec3(.025,.25,.36),water.z*.77+.23*grain);
  color=mix(color,stream,river*smoothstep(-.025,.018,h)*(1.-snow));
  float rapids=river*max(scarp,smoothstep(.13,.5,h)*.44)*smoothstep(.05,.43,water.z);
  float broken=sin(h*280.+time*4.+detail*2.);
  color+=vec3(.55,.71,.72)*rapids*(.45+.37*broken+.24*grain)*(1.-snow);
  color*=1.-.12*abs(detail);
  color=mix(color,vec3(.69,.64,.50),smoothstep(.15,.83,atlas.b)*smoothstep(1.,3.,zoom)*.84);

  vec3 n=normalize(mix(radial,normalize(norm),smoothstep(.0,.08,h)*.91));
  float sun=dot(n,lightDir);
  float daylight=smoothstep(-.2,.26,dot(radial,lightDir));
  color*=.205+daylight*.25+max(0.,sun)*.72;
  color+=vec3(.13,.075,.025)*exp(-9.*abs(sun))*daylight;
  if(layer==0.&&nearby>0.&&h>0.){
   float wetSurface=max(dryBank,smoothstep(.49,.91,wet))*(1.-snow);
   vec3 east=normalize(vec3(radial.z+.00001,0.,-radial.x));
   vec3 south=cross(east,radial);
   vec3 pores=texture2D(noiseMap,bedrock*174.).rba-.5;
   vec2 slopeNoise=.19*(grit.xy-.5)+.32*pores.xy;
   float roughness=mix(.88,.63,talus)-wetSurface*.27+pores.z*.10;
   roughness=mix(roughness,.25,river);
   float relief=mix(.84,1.43,talus)*(1.-.78*river);
   vec3 normalDetail=normalize(n+relief*(east*slopeNoise.x+south*slopeNoise.y));
   float glint=dielectric(normalDetail,sight,lightDir,roughness);
   color*=1.-wetSurface*nearby*.115;
   color*=1.+daylight*nearby*(.61*(dot(normalDetail,lightDir)-sun)+.12*pores.z);
   color+=vec3(.87,.94,1.)*daylight*nearby*glint;
   float mossPatch=smoothstep(.46,.76,grain+grit.z*.24);
   color+=vec3(.043,.047,.021)*daylight*heath*nearby*mossPatch*(1.-snow)*(1.-river);
  }
  ${ocean}
  if(layer==1.)color=mix(vec3(.24,.65,.95),vec3(.97,.33,.13),smoothstep(-15.,34.,temp));
  if(layer==2.)color=mix(vec3(.84,.6,.28),vec3(.05,.35,.76),wet);
  if(layer==7.&&h>0.)color=mix(vec3(.78,.44,.17),vec3(.04,.53,.32),water.w);
  if(layer==4.){
   color=mix(color,vec3(.025,.56,.82),max(water.z,water.y)*.87);
   color=mix(color,vec3(.91,.97,1.),water.x*.75);
  }
  if(layer==0.){
   float moonlit=max(0.,dot(n,moonDirection(lightDir)))*(1.-daylight);
   color+=vec3(.039,.071,.117)*moonlit*(.69+.38*grain);
   float lowSun=exp(-9.*abs(dot(radial,lightDir)-.067));
   vec3 amber=vec3(1.34,.88,.69);
   color*=mix(vec3(1.),amber,lowSun*.67);
   float cloudCover=cloudShadow(pos)*(1.-smoothstep(5.,9.,zoom));
   color*=1.-.43*cloudCover*daylight;
   if(zoom<8.){
    float storm=stormField(radial);
    float pulse=pow(max(0.,sin(time*2.7+pos.z*25.)),48.);
    color+=vec3(.31,.44,.69)*storm*storm*pulse*(1.-daylight*.64);
   }
   if(h>0.){
    float fog=smoothstep(.56,.88,wet)*(1.-smoothstep(.09,.43,h));
    color=mix(color,vec3(.64,.74,.81)*daylight,fog*(.07+.15*lowSun+.09*cloudCover));
   }
  }
  if(layer==0.&&zoom<6.)color*=1.-stormField(radial)*.28;
  if(shadows>.5)color*=1.-.56*occlusion();
  // Building lights remain legible at orbital distance on the night side.
  float city=texture2D(climate,st+vec2(.5/96.,0.)).a;
  float night=(1.-daylight)*(1.-smoothstep(3.,10.,zoom));
  color+=vec3(1.,.61,.21)*smoothstep(.35,1.,city)*night*(.32+1.15*grain);
  color+=vec3(1.,.61,.21)*atlas.b*.42*(1.-daylight)*smoothstep(1.,5.,zoom);

  if(layer==0.&&night>.001&&city>.13){
   vec2 cityUV=st*vec2(96.,48.);
   vec2 grid=abs(fract(cityUV*vec2(13.,17.))-.5);
   float lanes=1.-smoothstep(.01,.13,min(grid.x,grid.y));
   float fog=texture2D(climate,st).b;
   color+=mix(vec3(1.,.52,.17),vec3(.38,.66,1.),fog)*night*city*(.09+.38*lanes*grain);
  }
  if(layer==10.&&h<0.)color=mix(vec3(.05,.29,.68),vec3(.99,.48,.21),air.g);
  if(layer==11.){
   vec3 base=mix(vec3(.035,.117,.2),vec3(.14,.37,.31),smoothstep(-.01,.01,h));
   color=mix(base+color*.29,vec3(1.,.30,.075),smoothstep(.0,.68,air.r+detail*.07));
  }
  if(layer==0.){
   float soot=air.r*(.68+.32*noiseAt(st*vec2(385.,192.)-vec2(time*.013,0.)));
   vec3 smog=mix(vec3(.41,.21,.08),vec3(.72,.57,.42),daylight);
   color=mix(color,smog,soot*(.25+.29*grain+.19*daylight));
   if(air.b>.02&&h>0.){
    float blaze=air.b*(.65+.35*sin(time*8.+grain*6.));
    color=mix(color,vec3(.13,.088,.054),smoothstep(.05,.42,air.b));
    color+=vec3(1.,.34,.04)*smoothstep(.1,.48,blaze+detail*.41);
   }
  }
  float rim=isOrthographic?pow(1.-clamp(dot(radial,sight),0.,1.),3.):0.;
  float polar=smoothstep(.73,.93,abs(radial.y))*(1.-daylight);
  float bands=sin(abs(radial.y)*158.+time*.56+6.*noiseAt(p*vec2(.5,.08)));
  color+=vec3(.07,.69,.52)*polar*pow(max(0.,bands),3.)*.52;
  // Approximate the longer path through aerosol at grazing angles.
  float path=1.-clamp(dot(radial,sight),0.,1.);
  float veil=path*path*(1.-smoothstep(5.,13.,zoom));
  float amberLight=exp(-6.*abs(dot(radial,lightDir)));
  vec3 airTint=mix(vec3(.067,.115,.22),vec3(.53,.73,.92),daylight);
  airTint=mix(airTint,vec3(1.,.51,.32),amberLight*.55);
  color=mix(color,airTint,veil*.46);
  float sunsetBand=exp(-8.*abs(dot(radial,lightDir)+.028));
  vec3 fringe=mix(vec3(.18,.48,.89),vec3(1.,.51,.27),sunsetBand);
  gl_FragColor=vec4(color+fringe*rim*(daylight+.22+sunsetBand*.32),1.);
  if(cinema>.5)gl_FragColor.rgb=pow(max(vec3(.0),gl_FragColor.rgb),vec3(2.2));
 }`
export function sphere(canvas,h,g,temp,seed,invalidate){
 const T=window.THREE
 let small=innerWidth<720||navigator.hardwareConcurrency<=4
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!small})
 const gl=renderer.getContext()
 const quality=adaptiveQuality(renderer,{small,targetFPS:24,maxRatio:small?1:1.6})
 quality.mount(document.getElementById('quality'))
 const {software}=quality
 small=quality.small
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.01,8)
 const vec=(a,b)=>new T.Vector3(sin(a)*cos(b),-sin(b),cos(a)*cos(b))
 const rng=random(seed),data=new Uint8Array(256*256*4)
 for(let i=0;i<data.length;i++)data[i]=rng()*256
 function texture(bytes,w,height){
  const t=new T.DataTexture(bytes,w,height)
  t.wrapS=T.RepeatWrapping;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true
  return t
 }
 packSlices(data)
 const {map:terrain,forests,connect,valley}=landscape(T,sample,h,random(seed+721),small)
 const noise=texture(data,256,256),bytes=new Uint8Array(4608*4),climate=texture(bytes,96,48)
 noise.wrapT=T.RepeatWrapping;noise.generateMipmaps=true;noise.minFilter=T.LinearMipmapLinearFilter
 const sun=new T.DirectionalLight(0xffe6bc,2.8)
 const ambient=new T.AmbientLight(0xafc9ed,.84)
 scene.add(sun,ambient)
 const wet=new Uint8Array(4608*4),waterTable=texture(wet,96,48)
 const air=new Uint8Array(4608*4),airMap=texture(air,96,48)
 const fronts=[new T.Vector4(),new T.Vector4()]
 const lens=renderer.capabilities.isWebGL2?optics(T,renderer):null
 const uniforms={tide:{value:0},cinema:{value:0},fronts:{value:fronts},airMap:{value:airMap},waterTable:{value:waterTable},terrain:{value:terrain},noiseMap:{value:noise},climate:{value:climate},time:{value:0},zoom:{value:1},layer:{value:0},
  depthAtlas:{value:noise},shadows:{value:0},shadowProjection:{value:sun.shadow.matrix},lightDir:{value:new T.Vector3()},eye:{value:new T.Vector3()}}
 function mesh(geometry,material){
  const m=new T.Mesh(geometry,material);scene.add(m);return m
 }
 const width=software?288:small?384:672
 const geo=new T.SphereGeometry(1,width,width/2,PI/2)
 const attr=geo.attributes.position,uv=geo.attributes.uv,v=new T.Vector3()
 function radius(u,y){
  const z=sample(h,u,y)
  return z<=0?1:elevation(u,y,z,valley(u,y))
 }
 let revision=-1
 function reshape(){
 revision=g.tectonics?.revision||0
 for(let i=0;i<attr.count;i++){
  v.fromBufferAttribute(attr,i).normalize()
  v.multiplyScalar(radius(uv.getX(i),1-uv.getY(i)))
  attr.setXYZ(i,v.x,v.y,v.z)
 }
 attr.needsUpdate=true
 geo.computeVertexNormals();geo.computeBoundingSphere()
 }
 connect(g.cities,g.tectonics?.revision||0)
 reshape()
 const falls=spillways(T,scene,vec,radius,uniforms)
 const showers=renderer.capabilities.maxVertexTextures>0?
  precipitation(T,scene,uniforms,random(seed+482),small,software):null
 const globe=mesh(geo,new T.ShaderMaterial({uniforms,vertexShader,fragmentShader:ground}))
 const terrainDetail=terrainLOD(T,geo,width,radius,small,software)
 const localSurface=mesh(terrainDetail.geometry,globe.material)
 localSurface.visible=false
 const clouds=mesh(new T.SphereGeometry(1.063,96,64,PI/2),new T.ShaderMaterial({uniforms,vertexShader,defines:{STEPS:software?4:small?6:11},fragmentShader:common+vapour,transparent:true,depthWrite:false}))
 const shell=mesh(new T.SphereGeometry(1.085,96,64),new T.ShaderMaterial({uniforms,vertexShader,transparent:true,depthWrite:false,side:T.BackSide,
  fragmentShader:common+`void main(){
   float a=abs(dot(eye,normalize(pos)));
   vec3 n=normalize(pos);
   // Evaluate sunlight at the tangent point of the view ray, not on
   // the back of the atmosphere. This aligns twilight with the terrain.
   vec3 tangent=n-eye*dot(n,eye);
   float altitude=dot(tangent,lightDir)/max(.001,length(tangent));
   float twilight=exp(-5.*abs(altitude+.028));
   float mu=dot(eye,lightDir);
   float rayleigh=.75*(1.+mu*mu);
   float mie=.36/pow(max(.08,1.64-1.6*mu),1.5);
   vec3 halo=mix(vec3(.19,.50,1.)*rayleigh,vec3(1.,.44,.2),twilight);
   float depth=smoothstep(.0,.41,a);
   float inner=pow(depth,6.);
   float litSide=smoothstep(-.26,.15,altitude);
   halo=mix(halo,vec3(1.,.72,.44),inner*twilight*.72);
   // Backlit veil outside the limb, with animated polar curtains.
   vec3 pole=normalize(tangent+vec3(.00001));
   float wave=sin(pole.x*28.+pole.z*15.+time*.42);
   float curtain=smoothstep(.43,.88,abs(pole.y))*(1.-litSide)
     *pow(.5+.5*sin(pole.x*130.+wave*4.+time*.6),2.);
   float glow=curtain*depth*(1.-.68*inner);
   float ribbon=sin(39.*pole.x+time*.23+3.*wave);
   glow+=.52*curtain*exp(-abs(depth-.71-.11*ribbon)*11.);
   halo+=vec3(.32,.54,.73)*inner*(litSide+.27);
   halo+=vec3(.78,.28,.46)*twilight*depth*(1.-inner);
   halo+=mix(vec3(.32,.08,.72),vec3(.03,1.,.61),depth)*glow*1.6;
   halo+=vec3(.95,.28,.14)*twilight*inner;
   gl_FragColor=vec4(halo+min(.28,mie*.04),(.35+.37*litSide)*depth*depth+.18*inner*twilight+glow*.52);
  }`}))
 const towns=districts(T,scene,vec,radius,random,small,temp,g,invalidate,quality)
 const network=structures(T,scene,g,vec,radius,small,random)
 const woods=forest(T,scene,vec,radius,random,forests,g,small,software,valley,temp)
 // Cache one local depth map while the close camera stays in its district.
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFShadowMap
 sun.shadow.autoUpdate=false
 sun.shadow.normalBias=.000045;sun.shadow.bias=-.000035
 sun.shadow.mapSize.setScalar(small?512:1024)
 Object.assign(sun.shadow.camera,{left:-.18,right:.18,top:.18,bottom:-.18,near:.02,far:2.1})
 sun.shadow.camera.updateProjectionMatrix()
 scene.add(sun.target)
 let shadowCenter=null
 localSurface.onBeforeRender=globe.onBeforeRender=()=>{
  uniforms.depthAtlas.value=sun.shadow.map?.texture||noise
  uniforms.shadows.value=sun.castShadow&&sun.shadow.map?1:0
 }
 const satellite=new T.Group()
 scene.add(satellite)
 function part(x,w,y,z,c){
  const m=new T.Mesh(new T.BoxGeometry(w,y,z),new T.MeshStandardMaterial({color:c,roughness:.5}))
  m.position.x=x;satellite.add(m)
 }
 part(0,.039,.026,.026,0xf1c475);part(0,.192,.005,.006,0xdbeeff)
 for(const dir of [-1,1])for(let i=0;i<4;i++)part(dir*(.035+i*.017),.016,.002,.036,0x4871ac)
 // Éphéméride de la sonde Aurore sur l'orbite inclinée.
 const track=[]
 for(let i=0;i<160;i++){
  const a=i*tau/160
  track.push(vec(a,-.42*sin(a)).multiplyScalar(1.155))
 }
 const path=new T.LineLoop(new T.BufferGeometry().setFromPoints(track),new T.LineBasicMaterial({color:0x9fe5ff,transparent:true,opacity:.38,depthWrite:false}))
 scene.add(path)
 const antenna=new T.Mesh(new T.SphereGeometry(.014,16,8,0,tau,0,PI*.42),new T.MeshStandardMaterial({color:0xfff6df,side:T.DoubleSide}))
 antenna.position.y=.019;satellite.add(antenna)
 const launches=launchSites(T,scene,vec,g,radius,invalidate,towns.pads)
 const fleet=orbital(T,scene,vec,g)
 const picker=new T.Raycaster()
 function update(){
  // Elevate the waterline visually without moving ports or rewriting saves.
  uniforms.tide.value=max(0,min(24,g.epoch?.sea||0))/3200
  for(const [i,front] of fronts.entries()){
   const storm=g.waterways?.storms[i]
   if(!storm){front.set(0,0,0,0);continue}
   const n=vec(storm.x*PI/48,((storm.y+.5)/48-.5)*PI)
   front.set(n.x,n.y,n.z,Number(storm.cyclone))
  }
  if(connect(g.cities,g.tectonics?.revision||0)||(g.tectonics?.revision||0)!==revision)reshape()
  for(let i=0;i<h.length;i++){
   const b=g.waterways
   air[4*i]=round((g.currents?.haze[i]||0)*2.55)
   air[4*i+1]=round(max(0,min(255,((g.currents?.heat[i]??temp(i)*10)+20)*.75)))
   air[4*i+2]=air[4*i+3]=0
   wet[4*i]=min(255,b?.snow[i]||0)
   wet[4*i+1]=min(255,(b?.lake[i]||0)*1.15)
   wet[4*i+2]=min(255,(b?.flow[i]||0)*2)
   wet[4*i+3]=min(255,(b?.cover[i]??54)*2.55)
   bytes[4*i]=round((.5+h[i]/3)*255)
   bytes[4*i+1]=round(max(0,min(1,.5+temp(i)/100))*255)
   bytes[4*i+2]=round(g.rain[i]*2.55)
   bytes[4*i+3]=0
  }
  for(const city of g.cities)if(city.pop){
   const offset=4*city.k
   bytes[offset+3]=min(255,182+city.pop*2)
   air[offset+2]=min(255,(city.region?.fire||0)*85)
   air[offset+3]=min(255,(city.reclaimed||0)*42)
  }
  airMap.needsUpdate=true;waterTable.needsUpdate=true;climate.needsUpdate=true
  falls.refresh(g.cities)
  network.refresh();woods.refresh();towns.refresh();shadowCenter=null
 }
 const walker=new T.PerspectiveCamera(67,1,.000055,.085)
 const mist=new T.FogExp2(0x9ec6e0,29)
 // The orbital shell intersects a low, wide-angle lens. Use a sky centred on
 // the observer instead, matching the fog colour at the visible horizon.
 const sky=mesh(new T.SphereGeometry(.064,32,18),new T.ShaderMaterial({
  uniforms:{horizon:{value:mist.color},up:{value:new T.Vector3()},lightDir:uniforms.lightDir,noiseMap:uniforms.noiseMap,time:uniforms.time,fronts:uniforms.fronts,climate:uniforms.climate,airMap:uniforms.airMap},
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 ray;
    void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:streetSky
 }))
 sky.visible=false
 const skyDay=new T.Color(0x98cceb),skyNight=new T.Color(0x0c1731),skySunset=new T.Color(0xe79e67)
 const lastSun=new T.Vector3()
 const sunset=new T.Color(0xff8645)
 function draw(s){
  const {w,height,r,lon,lat,zoom,layer,time}=s
  const ratio=quality.ratio
  if(canvas.width!==floor(w*ratio)||canvas.height!==floor(height*ratio))renderer.setSize(floor(w*ratio),floor(height*ratio),false)
  const incline=max(0,min(1,(zoom-1.15)/2.65))
  s.tilt=s.pitch*incline*incline*(3-2*incline)
  s.shift=sin(s.tilt)*radius(lon/tau,lat/PI+.5)
  const center=vec(lon,lat)
  const north=vec(lon,lat-PI/2).applyAxisAngle(center,s.bearing)
  const eye=uniforms.eye.value.copy(center).multiplyScalar(cos(s.tilt)).addScaledVector(north,-sin(s.tilt))
  camera.position.copy(eye).multiplyScalar(3)
  camera.up.copy(north).multiplyScalar(cos(s.tilt)).addScaledVector(center,sin(s.tilt))
  camera.lookAt(0,0,0)
  camera.right=-(camera.left=-w/(2*r));camera.top=-(camera.bottom=-height/(2*r))
  camera.top+=s.shift;camera.bottom+=s.shift
  camera.updateProjectionMatrix()
  const light=uniforms.lightDir.value.copy(vec(s.sun,-.4))
  if(s.lighting==='night')light.copy(center).negate()
  if(s.lighting==='day'||s.lighting==='dusk'){
   const altitude=s.lighting==='day'?.94:.117
   light.set(cos(lon),0,-sin(lon)).multiplyScalar(-cos(altitude)).addScaledVector(center,sin(altitude))
  }
  if(light.distanceToSquared(lastSun)>.00001){shadowCenter=null;lastSun.copy(light)}
  const day=max(0,min(1,(light.dot(center)+.15)*2.8))
  ambient.intensity=zoom>6?.19+.65*day:.84
  sun.color.setHex(0xffe6bc).lerp(sunset,zoom>6?min(1,max(0,1-2*light.dot(center))):0)
  uniforms.time.value=time;uniforms.zoom.value=zoom;uniforms.layer.value=layer===3||layer>4&&layer!==7&&layer!==10&&layer!==11?0:layer
  localSurface.visible=terrainDetail.update(lon,lat,zoom,quality.level)
  clouds.visible=zoom<9&&(layer===0||layer===3)
  falls.draw(zoom,uniforms.layer.value===0)
  showers?.(lon,lat,radius(lon/tau,lat/PI+.5),zoom,ratio,layer===0,quality.level)
  network.draw(center,zoom>4&&uniforms.layer.value===0,time,s.tracked)
  const changed=woods.draw(center,zoom,uniforms.layer.value===0,time,quality.level)
  towns.draw(g.cities,center,zoom,uniforms.layer.value===0,quality.level)
  sun.castShadow=zoom>7&&uniforms.layer.value===0&&light.dot(center)>.12
  const shadowSpan=s.descent>.5?.021:zoom>=30?.073:.18
  if(sun.shadow.camera.right!==shadowSpan){
   Object.assign(sun.shadow.camera,{left:-shadowSpan,right:shadowSpan,top:shadowSpan,bottom:-shadowSpan})
   sun.shadow.camera.updateProjectionMatrix();shadowCenter=null
  }
  if(sun.castShadow){
   if(changed||!shadowCenter||shadowCenter.distanceToSquared(center)>shadowSpan*shadowSpan*.10){
    shadowCenter=center.clone()
    sun.shadow.needsUpdate=true
   }
   sun.target.position.copy(shadowCenter)
  }else{
   shadowCenter=null;sun.target.position.set(0,0,0)
  }
  sun.position.copy(sun.target.position).add(light)
  path.visible=zoom<3&&uniforms.layer.value===0
  satellite.visible=zoom<6
  const a=(g.orbit.phase-37*(1-(s.progress??1)))*PI/48
  satellite.position.copy(vec(a,-.42*sin(a))).multiplyScalar(1.155)
  satellite.lookAt(0,0,0);satellite.rotateX(.76)
  fleet(s);launches(s,day)
  towns.animate(time,day)
  if(s.street&&s.ahead&&s.descent>0){
   const to=s.ahead
   const {lift,pitch,fov}=streetLens(s.descent,height,r,w)
   walker.aspect=w/height;walker.fov=fov
   walker.far=.085+lift
   sky.scale.setScalar(1+lift/.064)
   const floorRadius=radius(lon/tau,lat/PI+.5)
   walker.position.copy(center).multiplyScalar(floorRadius+(s.free?s.eyeHeight:.00083*s.descent)+lift)
   walker.up.copy(center)
   const front=vec(to.lon,to.lat)
   front.multiplyScalar(s.free?floorRadius+s.eyeHeight+s.eyeSlope:radius(to.lon/tau,to.lat/PI+.5)+.00129)
   // Rotate about the local street axis, avoiding the singularity
   // of a vertical camera whose up vector points along the view.
   walker.lookAt(front)
   if(pitch<1){
    const overhead=camera.quaternion.clone()
    walker.quaternion.copy(overhead.slerp(walker.quaternion,pitch))
   }
   walker.updateProjectionMatrix()
   mist.color.copy(skyNight).lerp(skyDay,day).lerp(skySunset,Math.exp(-12*Math.abs(light.dot(center)-.09)))
   // Street-level visibility follows local rain, haze and marine mist.
   const rain=sample(g.rain,lon/tau,lat/PI+.5)/100
   const smoke=g.currents?.haze?sample(g.currents.haze,lon/tau,lat/PI+.5)/100:0
   const vapor=max(0,1-(floorRadius-1)/.004)*rain
   mist.density=(23+max(0,rain-.44)*32+smoke*39+vapor*19)*s.descent
   sky.position.copy(walker.position);sky.material.uniforms.up.value.copy(center)
   sky.visible=true;shell.visible=false
   scene.background=mist.color;scene.fog=mist
   uniforms.cinema.value=0
   renderer.render(scene,walker)
   sky.visible=false;shell.visible=true
   scene.background=null;scene.fog=null
   quality.frame(performance.now(),s.paused?0:24)
   return
  }
  const close=lens&&zoom>8&&uniforms.layer.value===0&&ratio>.72
  uniforms.cinema.value=close?1:0
  if(close)lens.render(scene,camera,canvas.width,canvas.height,r*ratio,center.clone().multiplyScalar(radius(lon/tau,lat/PI+.5)),light.dot(center))
  else renderer.render(scene,camera)
  quality.frame(performance.now(),s.rotating||s.tracked!=null||s.inPort?24:0)
 }
 return {homesByCity:towns.homesByCity,pads:towns.pads,sites:towns.sites,spatial:true,software,draw,update,follow:network.follow,lower:quality.lower,radius,pick(x,y){
  picker.setFromCamera({x,y},camera)
  const hit=picker.intersectObjects(localSurface.visible?[globe,localSurface]:[globe])[0]
  return hit?cell(hit.uv.x,1-hit.uv.y):-1
 },dispose(){
  launches.dispose();towns.dispose()
  scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose();if(m.isInstancedMesh)m.dispose()})
  quality.dispose();lens?.dispose();sun.shadow.dispose();airMap.dispose();waterTable.dispose();terrain.dispose();noise.dispose();climate.dispose();renderer.dispose()
  if(!gl.isContextLost())renderer.forceContextLoss()
 }}
}
