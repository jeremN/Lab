// Per-instance window spacing derives from the physical size of each facade.
// The glazing catches skylight by day and individual apartments light at night.
export function facade(T){
 const mat=new T.MeshStandardMaterial({roughness:.72})
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 pane; varying vec2 repeatCount; varying float seed;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
   seed=fract(dot(instanceMatrix[3].xyz,vec3(772.4,319.7,576.2)));
   pane=vec3(uv,abs(normal.y));
   repeatCount=max(vec2(2.,1.),floor(vec2(abs(normal.x)>.5?size.z:size.x,size.y)*vec2(2150.,1340.)));
  `)
  shader.fragmentShader='varying vec3 pane; varying vec2 repeatCount; varying float seed;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 f=pane.xy*repeatCount;
   vec2 grid=abs(fract(f)-.5);
   vec2 aa=min(vec2(.26),fwidth(f)*.38);
   vec2 mask=1.-smoothstep(vec2(.27,.29)-aa,vec2(.3,.31)+aa,grid);
   float windows=mask.x*mask.y*(1.-pane.z);
   float room=fract(sin(dot(floor(f),vec2(17.,111.))+seed*321.)*4678.);
   vec3 glass=mix(vec3(.028,.065,.09),vec3(.18,.34,.42),room*pane.y);
   diffuseColor.rgb*=smoothstep(-.26,.68,pane.y)*.55+.45;
   diffuseColor.rgb=mix(diffuseColor.rgb,glass,windows);
   diffuseColor.rgb*=1.-.24*step(.45,grid.y);
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=windows*step(.88-.38*afterDark,room)*vec3(.9,.48,.15)*(.23+.77*seed);
  `)
  glazing(shader,'windows')
 }
 return mat
}
// Merged hipped roof, with raised ridge and eaves. Local Y is up.
export function roof(T){
 const g=new T.BufferGeometry()
 const points=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[-.5,-.5,.5],[-.24,.5,0],[.24,.5,0]]
 g.setAttribute('position',new T.Float32BufferAttribute([0,4,5,0,5,1,1,5,2,2,5,4,2,4,3,3,4,0].flatMap(i=>points[i]),3))
 g.computeVertexNormals()
 return g
}
// Overlapping crowns, with a darker underside and an irregular silhouette.
export function crown(T){
 const geom=new T.IcosahedronGeometry(1,0),attr=geom.attributes.position
 const vertices=[],colors=[],normals=[]
 for(const [x,y,z,r] of [[0,.41,0,.84],[-.49,-.13,.14,.67],[.29,-.18,.5,.61],[.37,-.13,-.42,.74]]){
  for(let i=0;i<attr.count;i++){
   const height=attr.getY(i)*r+y
   vertices.push(attr.getX(i)*r+x,height,attr.getZ(i)*r+z)
   normals.push(attr.getX(i)+x*.45,attr.getY(i)+y*.5,attr.getZ(i)+z*.45)
   const light=.71+.32*height
   colors.push(light,light,light*.88)
  }
 }
 const result=new T.BufferGeometry()
 result.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 result.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 result.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 result.normalizeNormals()
 return result
}

// Chamfered floor plate. Continuous UVs around all eight sides keep the
// horizontal bands aligned at the corners, independently of building height.
export function plate(T){
 const shape=new T.BufferGeometry(),p=[],uv=[]
 const outline=[[-.34,-.5],[.34,-.5],[.5,-.34],[.5,.34],[.34,.5],[-.34,.5],[-.5,.34],[-.5,-.34]]
 for(let i=0;i<8;i++){
  const [x,z]=outline[i],[a,b]=outline[(i+1)%8]
  const u=Math.floor(i/2)+(i%2?.74:0),v=Math.floor((i+1)/2)+((i+1)%2?.74:0)
  p.push(x,-.5,z,x,.5,z,a,.5,b,x,-.5,z,a,.5,b,a,-.5,b,0,.5,0,a,.5,b,x,.5,z)
  uv.push(u,0,u,1,v,1,u,0,v,1,v,0,0,0,0,0,0,0)
 }
 shape.setAttribute('position',new T.Float32BufferAttribute(p,3))
 shape.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 shape.computeVertexNormals()
 return shape
}

export function curtain(T){
 const mat=new T.MeshStandardMaterial({roughness:.27,metalness:.18})
 mat.onBeforeCompile=s=>{
  const vars='varying vec2 gridUV; varying float heightUV;\n'
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   heightUV=uv.y;
   gridUV=uv*vec2(8.,max(2.,floor(length(instanceMatrix[1].xyz)*1950.)));
  `)
  s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 edge=abs(fract(gridUV)-.5);
   vec2 blur=min(vec2(.29),fwidth(gridUV)*.32);
   vec2 frame=smoothstep(vec2(.453,.36)-blur,vec2(.48,.4)+blur,edge);
   float pane=(1.-frame.x)*(1.-frame.y);
   float office=fract(sin(dot(floor(gridUV),vec2(44.2,15.92)))*3231.);
   diffuseColor.rgb*=mix(.27,1.35,heightUV)*(.69+office*.34)*(.34+.66*pane);
   diffuseColor.rgb+=vec3(.11,.21,.26)*heightUV*heightUV*pane;
  `).replace('#include <emissivemap_fragment>',`
   #include <emissivemap_fragment>
   totalEmissiveRadiance+=pane*step(.91-.39*afterDark,office)*vec3(.62,.42,.18);
  `)
  glazing(s,'pane')
 }
 return mat
}

// Break up the canopy with small patches anchored to each tree.
export function foliage(T){
 const mat=new T.MeshLambertMaterial({vertexColors:true})
 mat.onBeforeCompile=s=>{
  const vars='varying vec3 twig;\n'
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   twig=position+fract(instanceMatrix[3].xyz*840.);
  `)
  s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 cell=floor(twig*8.);
   float variation=fract(sin(dot(cell,vec3(19.73,44.1,97.37)))*15461.);
   diffuseColor.rgb*=mix(vec3(.66,.75,.91),vec3(1.37,1.22,1.),variation);
  `)
 }
 return mat
}

// Analytic sky reflection in view space. Each district has its own vertical
// on the globe. This avoids a cube camera and extra scene passes.
export function glazing(s,mask){
 const vars='varying vec3 districtUp;\n'
 s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  districtUp=normalize(mat3(viewMatrix)*instanceMatrix[1].xyz);
 `)
 s.fragmentShader=vars+s.fragmentShader
 .replace('#include <roughnessmap_fragment>',`
  #include <roughnessmap_fragment>
  float glazed=${mask};
  roughnessFactor=mix(roughnessFactor,.18,glazed);
 `)
 .replace('#include <metalnessmap_fragment>',`
  #include <metalnessmap_fragment>
  metalnessFactor=mix(metalnessFactor,.32,glazed);
 `)
 .replace('#include <emissivemap_fragment>',`
  #include <emissivemap_fragment>
  float afterDark=0.;
  #if NUM_DIR_LIGHTS > 0
   afterDark=1.-smoothstep(-.12,.25,dot(normalize(districtUp),directionalLights[0].direction));
  #endif
  vec3 eyeDir=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
  vec3 ray=reflect(-eyeDir,normal);
  vec3 upDir=normalize(districtUp);
  float elevation=dot(ray,upDir);
  vec3 horizon=mix(vec3(.045,.087,.107),vec3(.62,.81,.89),smoothstep(-.65,.05,elevation));
  horizon=mix(horizon,vec3(.08,.31,.54),smoothstep(.05,.95,elevation));
  float fresnel=pow(1.-clamp(dot(normal,eyeDir),0.,1.),3.);
  #if NUM_DIR_LIGHTS > 0
   vec3 sunDir=directionalLights[0].direction;
   horizon+=vec3(1.,.79,.49)*pow(max(0.,dot(ray,sunDir)),48.)*2.;
   horizon*=.07+.93*smoothstep(-.2,.36,dot(upDir,sunDir));
  #endif
  totalEmissiveRadiance+=glazed*horizon*(.42+.58*fresnel);
 `)
}

// One tileable aggregate sample per fragment. Adjacent grains have a
// common tonal bias so the asphalt keeps larger worn patches at distance.
function aggregate(T,mat){
 const data=new Uint8Array(256*256*4)
 let seed=217
 for(let y=0;y<256;y++)for(let x=0;x<256;x++){
  const i=4*(x+y*256),u=x*Math.PI/128,v=y*Math.PI/128
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  data[i]=Math.round(128+118*(rand()-.5)+34*Math.sin(6*u+2*Math.cos(v*9))*Math.cos(v*7+Math.sin(u*3)))
  data[i+1]=Math.round(255*rand())
  data[i+2]=Math.round(255*rand())
  data[i+3]=255
 }
 const tex=new T.DataTexture(data,256,256)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.generateMipmaps=true
 tex.needsUpdate=true
 mat.addEventListener('dispose',()=>tex.dispose())
 return tex
}

export function pavement(T){
 const mat=new T.MeshStandardMaterial({roughness:.82})
 const grit=aggregate(T,mat)
 mat.onBeforeCompile=s=>{
  s.uniforms.gritTile={value:grit}
  const vars='varying vec3 yard; varying vec2 edging;\n'
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec2 dims=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[2].xyz));
   yard=vec3(position.xz*dims*1000.,max(normal.y,0.));
   edging=vec2(dot(position.xz*dims,abs(normal.zx)),(position.y-.5)*length(instanceMatrix[1].xyz))*1000.;
  `)
  s.fragmentShader=vars+'uniform sampler2D gritTile;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 grains=texture2D(gritTile,yard.xy*.93).rgb-.5;
   vec2 tile=yard.xy*vec2(4.,6.);
   tile.x+=mod(floor(tile.y),2.)*.5;
   vec2 cell=floor(tile);
   float variation=fract(sin(dot(cell,vec2(178.26,9.813)))*1321.);
   vec2 bevel=min(fract(tile),1.-fract(tile));
   vec2 viewWidth=fwidth(yard.xy)*vec2(4.,6.);
   vec2 rim=vec2(1.)-smoothstep(vec2(.005),.033+viewWidth,bevel);
   float mortar=max(rim.x,rim.y);
   float cut=dot((fract(tile)-.5)*rim,vec2(.48,.62));
   float nearSlab=1.-smoothstep(.16,.76,max(viewWidth.x,viewWidth.y));
   // Retaining courses at sloping street edges, with staggered limestone joints.
   vec2 ashlar=edging*vec2(4.,15.);
   ashlar.x+=mod(floor(ashlar.y),2.)*.5;
   vec2 face=min(fract(ashlar),1.-fract(ashlar));
   vec2 seams=smoothstep(vec2(.016,.038),vec2(.029,.059)+fwidth(ashlar),face);
   float stone=fract(sin(dot(floor(ashlar),vec2(93.,121.)))*1761.);
   float blocks=(1.-yard.z)*(1.-smoothstep(.15,.83,max(fwidth(ashlar.x),fwidth(ashlar.y))));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.64,.45)*(.56+.36*seams.x*seams.y+.15*stone),blocks);
   float hardscape=1.-smoothstep(.01,.08,diffuseColor.g-diffuseColor.r);
   float paved=hardscape*nearSlab*yard.z;
   diffuseColor.rgb*=1.+grains.r*.23+paved*(.13*(variation-.5)-.33*mortar+cut);
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor+paved*(.17*mortar-.12)+grains.b*.2,.36,.97);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+vec3(grains.gb*.09,0.)+vec3(cut*.34*paved,0.,0.));
  `)
 }
 return mat
}

// Physical distances in thousandths of globe radius keep paint and kerbs
// the same width across the curved street segments and longer port roads.
export function asphalt(T){
 const mat=new T.MeshStandardMaterial({roughness:.89})
 const grit=aggregate(T,mat)
 mat.onBeforeCompile=s=>{
  s.uniforms.gritTile={value:grit}
  const vars='varying vec3 localUp; varying vec4 street;\n'
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   localUp=normalize(mat3(viewMatrix)*instanceMatrix[1].xyz);
   float width=length(instanceMatrix[2].xyz)*1000.;
   street=vec4(position.x*length(instanceMatrix[0].xyz)*1000.,position.z*width,width,normal.y);
  `)
  s.fragmentShader=vars+'uniform sampler2D gritTile;\n'+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   float margin=street.z*.5-abs(street.y);
   vec2 blur=max(fwidth(street.xy)*.5,vec2(.01));
   float curb=1.-smoothstep(.108-blur.y,.12+blur.y,margin);
   float stripe=1.-smoothstep(.033-blur.y,.04+blur.y,abs(street.y));
   float dash=1.-smoothstep(.27-blur.x,.31+blur.x,abs(fract(street.x)-.5));
   float paint=isOrthographic?stripe*dash*step(1.,street.z)*(1.-smoothstep(.14,.46,blur.y)):0.;
   float joint=smoothstep(.38,.49,abs(fract(street.x*1.6)-.5));
   vec3 grit=texture2D(gritTile,street.xy*1.12).rgb-.5;
   float wheel=abs(abs(street.y)-street.z*.229);
   float tracks=(1.-smoothstep(.018,.083,abs(wheel-street.z*.088)))*(1.-smoothstep(.016,.099,blur.y));
   vec3 tar=diffuseColor.rgb*(1.+grit.r*.79+grit.g*.16-.21*tracks);
   float drain=step(.51,abs(street.y))*smoothstep(.097,.107,margin)*(1.-smoothstep(.113,.145,margin));
   tar+=vec3(.013,.014,.015)*(1.+grit.b);
   vec3 paving=mix(tar,vec3(.45,.44,.39)*(1.-.33*joint+grit.r*.21),curb);
   paving*=1.-.58*drain;
   paving=mix(paving,vec3(.93,.81,.51)*(.92+grit.g*.27),paint);
   diffuseColor.rgb=mix(diffuseColor.rgb,paving,max(street.w,0.));
   #if NUM_DIR_LIGHTS > 0
    float lamp=1.-smoothstep(-.12,.2,dot(normalize(localUp),directionalLights[0].direction));
    float pool=exp(-1.6*street.x*street.x-4.*margin*margin);
    totalEmissiveRadiance+=vec3(.48,.195,.037)*lamp*max(0.,street.w)*(.056+.36*pool+.57*paint);
   #endif
  `).replace('#include <roughnessmap_fragment>',`
   #include <roughnessmap_fragment>
   roughnessFactor=clamp(roughnessFactor-.28*tracks-.24*paint+.25*grit.b,.39,.99);
  `).replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   normal=normalize(normal+vec3(grit.bg*(.14-.09*paint),0.));
  `)
 }
 return mat
}

// One field per instance. Fade the furrows before they become subpixel.
export function crops(T){
 const mat=new T.MeshLambertMaterial()
 mat.onBeforeCompile=s=>{
  const vars='varying vec3 plot;\n'
  s.vertexShader=vars+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   plot=vec3(position.xz,fract(dot(instanceMatrix[3].xyz,vec3(856.,192.,422.))));
  `)
  s.fragmentShader=vars+s.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec2 bed=mix(plot.xy,plot.yx,step(.52,plot.z));
   float row=bed.x*(14.+floor(plot.z*7.))+.07*sin(bed.y*11.);
   float scale=1.-smoothstep(.24,.83,fwidth(row));
   float ridge=cos(row*6.283)*scale;
   float border=smoothstep(.454,.484,max(abs(bed.x),abs(bed.y)));
   float tracks=1.-smoothstep(.008,.025,abs(abs(bed.x)-.24));
   diffuseColor.rgb*=1.+ridge*.26+.081*sin(bed.y*18.+plot.z*12.+bed.x*5.);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.195,.126,.068),.63*max(border,tracks*.64));
  `)
 }
 return mat
}
