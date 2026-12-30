import {random,noise} from './monde.mjs'
const T=THREE
export function heavens(scene,root,mobile){
 const rand=random(8923),sky=new T.Group();scene.add(sky)
 const starscape=new T.Mesh(new T.SphereGeometry(246,40,28),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 dir;
  void main(){
   vec3 p=normalize(dir);
   float path=p.y+.33*p.x+.32*p.z+.06*sin(p.x*11.+p.z*8.);
   float gas=exp(-abs(path)*4.);
   float dust=sin(p.x*51.+sin(p.y*68.))*sin(p.z*31.+p.y*43.);
   vec3 c=vec3(.012,.026,.067)+vec3(.063,.117,.164)*gas*(.92+.08*dust);
   c+=vec3(.12,.046,.069)*pow(max(0.,dot(p,normalize(vec3(.79,.2,-.63)))),6.);
   gl_FragColor=vec4(c,1.);
  }`}))
 starscape.renderOrder=-5;sky.add(starscape)
 const points=[],colors=[]
 for(let i=0;i<5100;i++){
  const y=rand()*2-1,r=Math.sqrt(1-y*y),a=rand()*6.283
  points.push(184*Math.sin(a)*r,y*184,184*Math.cos(a)*r)
  const l=.13+rand()**5
  colors.push(l*(.7+rand()*.45),l,l*(.87+rand()*.46))
 }
 const stars=new T.BufferGeometry()
 stars.setAttribute('position',new T.Float32BufferAttribute(points,3));stars.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 sky.add(new T.Points(stars,new T.PointsMaterial({vertexColors:true,size:1.22,sizeAttenuation:false,transparent:true,opacity:.8,depthWrite:false})))
 const geo=new T.SphereGeometry(1,80,54)
 const common={sun:{value:new T.Vector3()},time:{value:0},art:{value:0},sea:{value:1},center:{value:new T.Vector3()}}
 function layer(radius,fragment,opts={}){
  const m=new T.ShaderMaterial({uniforms:common,transparent:true,depthWrite:false,
   vertexShader:`varying vec3 wp;varying vec3 v;void main(){v=position;vec4 p=modelMatrix*vec4(position,1.);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:`varying vec3 wp;varying vec3 v;uniform vec3 sun,center;uniform float time,art,sea;`+fragment,...opts})
  const mesh=new T.Mesh(geo,m);root.add(mesh);mesh.scale.setScalar(radius);return mesh
 }
 const ocean=layer(1,`
 void main(){
  vec3 n=normalize(v),eye=normalize(cameraPosition-wp);
  float l=dot(n,sun),fr=1.-max(0.,dot(eye,n));
  float wave=sin(v.x*250.+time*2.+3.*sin(v.z*63.))+sin(v.y*312.-time+v.x*51.);
  float light=pow(max(0.,dot(reflect(-sun,n),eye)),53.+wave*12.);
  vec3 c=mix(vec3(.006,.055,.15),vec3(.02,.42,.55),.45+.32*l+art*.13);
  c*=.26+.73*smoothstep(-.23,.65,l);
  gl_FragColor=vec4(c+vec3(.23,.66,.82)*pow(fr,3.)+vec3(1.,.86,.56)*light*(.53+.22*wave),.55);
 }`)
 ocean.material.vertexShader='uniform float time;'+ocean.material.vertexShader.replace('vec4(position,1.)','vec4(position*(1.+.0014*sin(position.x*49.+time*1.8)*cos(position.z*39.-time)),1.)')
 ocean.renderOrder=1
 const haze=layer(1.16,`
 void main(){
  vec3 ray=normalize(wp-cameraPosition),dir=cameraPosition-center;
  vec3 nearest=dir-ray*dot(ray,dir);
  float h=length(nearest)-sea;
  float a=exp(-max(0.,h)*22.)* (1.-smoothstep(.08,.15,h));
  float angle=dot(normalize(nearest),sun);
  vec3 col=mix(vec3(.065,.25,.6),vec3(.42,.85,1.),smoothstep(-.6,.6,angle));
  col=mix(col,vec3(1.,.48,.21),.55*exp(-abs(angle)*5.));
  gl_FragColor=vec4(col,a*(.18+.65*smoothstep(-.6,.55,angle)));
 }`,{side:T.BackSide,blending:T.AdditiveBlending})
 const size=48,data=new Uint8Array(size**3)
 for(let i=0;i<data.length;i++)data[i]=rand()*255
 const volume=new T.Data3DTexture(data,size,size,size)
 volume.format=T.RedFormat;volume.minFilter=volume.magFilter=T.LinearFilter
 volume.wrapS=volume.wrapT=volume.wrapR=T.RepeatWrapping;volume.needsUpdate=true
 common.field={value:volume}
 const clouds=layer(1.115,`
 precision highp sampler3D;
 uniform sampler3D field;
 float cloud(vec3 p){
  p=vec3(p.x+.055*sin(p.y*10.+p.z*2.),p.y*1.6,p.z);
  p+=vec3(time*.0016,0.,time*.002);
  return texture(field,p*.119).r*.52+texture(field,p*.33).r*.28+texture(field,p*.86).r*.14+texture(field,p*2.9).r*.06;
 }
 void main(){
  vec3 dir=normalize(wp-cameraPosition),p=wp-center;
  float light=dot(normalize(v),sun);
  float alpha=0.;vec3 c=vec3(0.);
  for(int j=0;j<${mobile?5:9};j++){
   float h=length(p)-sea;
   float t=cloud(p);
   float density=smoothstep(.57,.76,t)*(1.-smoothstep(.005,.032,abs(h-.069)));
   float a=(1.-alpha)*density*.56;
   c+=mix(vec3(.095,.135,.21),vec3(1.,.974,.915),smoothstep(-.36,.53,light)*(.92-.36*density))*a;
   alpha+=a;
   p+=dir*.009/max(.28,-dot(dir,normalize(v)));
  }
  gl_FragColor=vec4(c/max(.001,alpha),alpha*(.94-art*.28));
 }`)
 clouds.material.vertexShader='attribute float vapor; varying float humidity;'+clouds.material.vertexShader.replace('v=position;', 'humidity=vapor;v=position;')
 clouds.material.fragmentShader='varying float humidity;'+clouds.material.fragmentShader.replace('float t=cloud(p);','float t=cloud(p)+clamp((humidity-.28)*.48,-.09,.16);')
 clouds.renderOrder=3
 const rings=new T.Mesh(new T.RingGeometry(1.32,2.13,192),new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:common,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
  fragmentShader:`varying vec3 v;uniform vec3 sun;
  void main(){
   float d=length(v);
   float grain=.095*sin(191.*d)+.06*cos(d*831.)+.12*cos(50.*d);
   float a=(.385+grain+.17*sin(d*22.))*smoothstep(1.32,1.55,d)*(1.-smoothstep(1.9,2.13,d))*smoothstep(.018,.024,abs(d-1.82))*smoothstep(.003,.007,abs(d-1.67));
   gl_FragColor=vec4(mix(vec3(.58,.65,.82),vec3(1.,.8,.54),.5+.45*cos(d*19.)),a);
  }`}))
 rings.rotation.set(1.32,.37,-.29);rings.renderOrder=2;root.add(rings)
 const core=new T.Mesh(new T.CircleGeometry(1,180),new T.ShaderMaterial({uniforms:common,
  vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(v,1.);}`,
  fragmentShader:`precision highp sampler3D;uniform sampler3D field;uniform float time;varying vec3 v;
  void main(){
   float r=length(v.xy);
   vec3 p=vec3(v.xy*.21,time*.0009);
   float a=texture(field,p).x,b=texture(field,p*3.+a*.04).x;
   float curl=texture(field,p*5.+vec3(a*.21,b*.16,0.)).r;
   float u=r+.042*(a-.5)+.024*(b-.5);
   float veins=sin((r+.125*a+.035*b)*46.+curl*2.);
   vec3 color=mix(vec3(1.,.8,.25),vec3(.91,.18,.024),smoothstep(.1,.77,r));
   color*=.48+.38*b+.26*veins+.32*curl;
   color+=vec3(.69,.24,.048)*pow(max(0.,veins),6.);
   if(u<.5)color=mix(vec3(1.,.96,.72),vec3(1.,.41,.03),r*1.8);
   if(u<.24)color=vec3(1.,.94,.72)*(.83+.17*b);
   if(u>.92)color=vec3(.33,.145,.081)*(.6+b);
   if(abs(u-.5)<.013||abs(u-.92)<.006)color=vec3(1.,.62,.12);
   gl_FragColor=vec4(color,1.);
  }`}))
 root.add(core);core.visible=false
 return {common,sky,clouds,rings,core,haze,ocean}
}
