
// Local plate seams follow the hull, even with the inspection view exploded.
export function alloy(c,i){
 const T=THREE
 if(i===3)return new T.MeshBasicMaterial({color:c})
 const mat=new T.MeshStandardMaterial({color:c,roughness:i===5?.27:.45,metalness:i===5?.62:.32,flatShading:true,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 panelPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n panelPos=position;')
  shader.fragmentShader='varying vec3 panelPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 face=abs(cross(dFdx(panelPos),dFdy(panelPos)));
   vec2 surface=face.z>=max(face.x,face.y)?panelPos.xy:face.x>face.y?panelPos.zy:panelPos.xz;
   vec2 plate=surface*vec2(5.,2.75);
   plate.x+=.45*mod(floor(plate.y),2.);
   vec2 uv=fract(plate);
   float dye=fract(sin(dot(floor(plate),vec2(47.23,31.72)))*1242.45);
   float line=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
   float aa=max(.002,length(fwidth(surface)));
   float joint=1.-smoothstep(.0,.012+aa,line);
   vec2 sub=fract(plate*vec2(2.,5.)+dye);
   float trim=1.-smoothstep(.02,.05+aa*4.,abs(uv.x-.14));
   float vent=step(.73,dye)*step(.23,uv.x)*step(uv.x,.83)*step(.28,uv.y)*step(uv.y,.82)*step(.51,sub.y);
   float rivet=1.-smoothstep(.019,.032+aa,length((abs(uv-.5)-.417)*vec2(1.,1.8)));
   float wear=fract(sin(dot(floor(surface*vec2(95.,43.)),vec2(37.1,17.4)))*7531.);
   float detail=.89+.23*dye-.44*joint-.14*trim+.34*rivet-.61*vent;
   diffuseColor.rgb*=mix(detail+.095*(wear-.5),1.,smoothstep(.009,.052,aa));
  `)
 }
 return mat
}
