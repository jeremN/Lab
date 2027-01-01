const T=THREE
// Pupil and iris lie under a single convex cornea. Coordinates stay attached
// to the globe as the head turns, while the reflected sky stays in view space.
export function cornea(){
 return new T.ShaderMaterial({
  uniforms:{gaze:{value:new T.Vector2()},width:{value:.3},ember:{value:.4}},
  vertexShader:`
    varying vec2 disc;
    varying vec3 N,eye;
    void main(){
      disc=position.xy/vec2(.107,.111);
      N=normalMatrix*normal;
      vec4 p=modelViewMatrix*vec4(position,1.);
      eye=-p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    uniform vec2 gaze;
    uniform float width,ember;
    varying vec2 disc;
    varying vec3 N,eye;
    void main(){
      vec3 n=normalize(N),v=normalize(eye);
      vec2 p=disc-gaze;
      float r=length(disc),a=atan(p.y,p.x);
      float fibers=.052*sin(a*79.+r*5.)+.047*cos(a*107.-r*2.)+.07*sin(a*39.);
      float light=clamp(.61-.31*disc.y+fibers,.0,1.);
      vec3 gold=mix(vec3(.30,.119,.022),vec3(.98,.758,.215),light);
      gold*=1.-.86*smoothstep(.78,1.,r);
      float aperture=length(p/vec2(width,.686));
      vec3 col=mix(vec3(.004,.003,.009),gold,smoothstep(.91,1.08,aperture));
      vec3 h=reflect(-v,n);
      col+=vec3(.045,.054,.084)*smoothstep(.05,.95,h.y);
      vec2 glint=(disc-gaze*.37-vec2(-.18,.32))*vec2(.88,1.);
      col+=vec3(.94,.97,1.)*(1.-smoothstep(.064,.119,length(glint)));
      col+=vec3(1.,.96,.8)*.97*pow(max(0.,dot(h,normalize(vec3(-.44,.63,.66)))),57.);
      col+=vec3(1.,.38,.05)*ember*.55*pow(max(0.,dot(h,normalize(vec3(.32,-.84,.5)))),28.);
      gl_FragColor=vec4(col,1.);
    }`
 })
}
export function straw(){
 const m=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.89})
 m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=position;')
   shader.fragmentShader='varying vec3 local;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
    #include <color_fragment>
    float a=atan(local.z,local.x);
    float r=length(local.xz);
    float grain=sin(r*540.+a*22.+local.y*257.);
    diffuseColor.rgb*=.91+.067*grain+.064*sin(413.*local.y+a*87.);
   `)
 }
 return m
}

// A soft strip of sky and two narrow highlights on the wall of the bottle.
export function bottleGlass(){
 return new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`
    varying vec3 N,V;
    void main(){
      vec4 p=modelViewMatrix*vec4(position,1.);
      N=normalMatrix*normal;
      V=-p.xyz;
      gl_Position=projectionMatrix*p;
    }`,
  fragmentShader:`
    varying vec3 N,V;
    void main(){
      vec3 n=normalize(N);
      float rim=pow(1.-abs(dot(n,normalize(V))),1.8);
      float stripe=pow(max(0.,1.-abs(n.x+.52)),22.)+.55*pow(max(0.,1.-abs(n.x-.65)),28.);
      gl_FragColor=vec4(vec3(.48,.33,.2)+stripe+rim,.24+.63*rim+.5*stripe);
    }`
 })
}
export function clay(){
 const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.88})
 m.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 local;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nlocal=position;')
   shader.fragmentShader='varying vec3 local;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
     #include <color_fragment>
     float soot=1.-smoothstep(.15,.43,length(local.xy-vec2(0.,.26)));
     float fleck=fract(sin(dot(floor(local*340.),vec3(19.2,38.52,71.19)))*3082.);
     diffuseColor.rgb*=(.73+.33*fleck)*(1.-.63*soot);
   `)
 }
 return m
}
