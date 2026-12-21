const T=THREE
// Local plate seams follow the hull, even with the inspection view exploded.
export function alloy(c,i){
 if(i===3)return new T.MeshBasicMaterial({color:c})
 const mat=new T.MeshStandardMaterial({color:c,roughness:i===5?.27:.45,metalness:i===5?.62:.32,flatShading:true,side:T.DoubleSide})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 panelPos;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n panelPos=position;')
  shader.fragmentShader='varying vec3 panelPos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 surface=vec2(panelPos.x+.47*panelPos.z,panelPos.y+.36*panelPos.z);
   vec2 plate=surface*vec2(4.,2.25);
   plate.x+=.45*mod(floor(plate.y),2.);
   vec2 uv=fract(plate);
   float dye=fract(sin(dot(floor(plate),vec2(47.23,31.72)))*1242.45);
   float line=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
   float aa=max(.002,length(fwidth(surface)));
   float joint=1.-smoothstep(.0,.012+aa,line);
   diffuseColor.rgb*=mix(.91+.16*dye-.31*joint,1.,smoothstep(.014,.064,aa));
  `)
 }
 return mat
}
