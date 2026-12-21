// Orthographic view: integrate a shallow moving fog bank along parallel rays.
export function mistLayer(T,extent,slope){
 const time={value:0}
 const material=new T.ShaderMaterial({
  uniforms:{time,slope:{value:slope}},transparent:true,depthWrite:false,
  vertexShader:`varying vec3 world;
   void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`,
  fragmentShader:`varying vec3 world;uniform float time,slope;
   float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
   float haze(vec2 p){
    vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
   }
   void main(){
    float opacity=0.;
    for(int i=0;i<8;i++){
     float y=float(i)*.78;
     vec2 q=world.xz-vec2(0.,y*slope);
     float n=haze(q*.2+vec2(time*.055,y*.13))+.33*haze(q*.56-time*.1);
     float density=smoothstep(.35,1.18,n)*smoothstep(8.,22.,length(q));
     opacity+=(1.-opacity)*density*.19;
    }
    gl_FragColor=vec4(.31,.38,.55,opacity*.66);
   }`
 })
 const layer=new T.Mesh(new T.PlaneGeometry(extent,extent),material)
 layer.rotation.x=-Math.PI/2;layer.position.y=6.5
 return {layer,time}
}
