// The same travelling waves drive the vertex shader and the hull samples.
const waves=[[.68,1.08,1.57,.14],[1.84,-.61,2.1,.07],[-.49,2.4,2.69,.048],[3.77,1.38,3.3,.028]]
export function level(x,z,time,swell){
 let y=0
 for(const [a,b,f,h] of waves)y+=h*Math.sin(a*x+b*z-f*time)
 return y*swell
}
export function attitude(x,z,t,s,r){
 const left=level(x-r,z,t,s),right=level(x+r,z,t,s)
 const back=level(x,z-r,t,s),front=level(x,z+r,t,s)
 return [(left+right+front+back)*.25,Math.atan2(back-front,2*r),Math.atan2(right-left,2*r)]
}
export function ocean(T,small,city=false){
 const geo=new T.PlaneGeometry(city?120:64,city?120:54,small?128:256,small?108:216)
 geo.rotateX(-Math.PI/2)
 const uniforms={time:{value:0},swell:{value:1},storm:{value:0},skiff:{value:new T.Vector2()}}
 if(city){
  const grid=new T.DataTexture(new Uint8Array(49*4),7,7)
  grid.needsUpdate=true
  Object.assign(uniforms,{grid:{value:grid},night:{value:0},mist:{value:0},surge:{value:0}})
 }
 const material=new T.ShaderMaterial({uniforms,defines:city?{CITY:1}:{},
 vertexShader:`
 #ifdef CITY
 uniform float surge;
 #endif
 uniform float time,swell;
 varying vec3 p;
 varying vec2 slope;
 void main(){
  p=position;
  slope=vec2(0.);
  float phase;
  ${waves.map(([a,b,f,h])=>`
   phase=dot(vec2(${a},${b}),p.xz)-time*${f};
   p.y+=swell*${h}*sin(phase);
   slope+=vec2(${a},${b})*swell*${h}*cos(phase);`).join('')}
  #ifdef CITY
  float d=p.z-mod(time*3.,40.)+20.;
  p.y+=surge*exp(-d*d*.33);
  slope.y-=.66*surge*d*exp(-d*d*.33);
  #endif
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
 }`,
 fragmentShader:`
 uniform float time,swell,storm;
 uniform vec2 skiff;
 #ifdef CITY
 uniform sampler2D grid;
 uniform float night,mist;
 #endif
 varying vec3 p;
 varying vec2 slope;
 float hash(vec2 v){return fract(sin(dot(mod(v,200.),vec2(13.45,47.8)))*4375.32);}
 float noise(vec2 v){
  vec2 i=floor(v),f=fract(v);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec2 q=p.xz;
  float ripples=noise(q*vec2(7.,19.)-time*1.1);
  float detail=noise(q*vec2(18.,13.)+time*.76);
  vec3 n=normalize(vec3(-slope.x,1.,-slope.y)+vec3(ripples-.5,0.,detail-.5)*.24);
  vec3 view=normalize(cameraPosition-p);
  vec3 ray=reflect(-view,n);
  float shine=max(0.,dot(ray,normalize(vec3(-.42,.34,-.88))));
  float fres=pow(1.-max(0.,dot(view,n)),3.);
  vec3 water=mix(vec3(.021,.162,.209),vec3(.079,.44,.468),clamp(.52+p.y*.46+n.z*.48,0.,1.));
  water=mix(water,vec3(.118,.23,.294),storm*.58);
  water+=vec3(.4,.55,.61)*fres;
  water+=vec3(1.,.72,.38)*(pow(shine,20.)*.23+pow(shine,168.)*.79)*(1.-storm*.64);
  #ifdef CITY
  vec2 nearest=floor(q/4.65+.5);
  float dist=length(q-nearest*4.65);
  if(max(abs(nearest.x),abs(nearest.y))>3.||texture2D(grid,(nearest+3.5)/7.).r<.5)dist=99.;
  #else
  float dist=min(length(q-vec2(0.,-.75)),length(vec2(abs(q.x)-4.5,q.y-.55)));
  #endif
  float band=abs(dist-1.91+.13*(detail-.5)+.09*sin(time*2.+q.x*5.));
  float foam=(1.-smoothstep(.0,.32,band))*smoothstep(.26,.65,ripples);
  foam+=smoothstep(.17,.29,p.y/swell)*smoothstep(.45,.84,detail)*swell*.45;
  foam+=.65*(1.-smoothstep(.08,.27,abs(length((q-skiff)*vec2(.55,1.))-.37)))*ripples;
  water*=.34+.66*smoothstep(1.56,2.47,dist);
  water=mix(water,vec3(.84,.96,.89),clamp(foam,0.,1.));
  #ifdef CITY
  water=mix(water,vec3(.047,.16,.22),smoothstep(11.,40.,length(q)));
  water*=mix(vec3(1.),vec3(.27,.37,.56),night);
  water+=vec3(.95,.48,.12)*exp(-.65*dist)*(ripples+.2)*night;
  water=mix(water,vec3(.52,.67,.68),mist*smoothstep(3.,25.,length(q))*.47);
  #else
  water=mix(water,vec3(.042,.157,.186),smoothstep(8.,23.,length(q)));
  #endif
  gl_FragColor=vec4(water,1.);
 }`})
 return new T.Mesh(geo,material)
}
