// Three finishes share the same camera, geometry and expression weights.
const lamp={value:-.48},finish={value:0},gust={value:0}
function manga(mat,cloth=false,part='',rune=false){
 const kind=(cloth?'tissu':part)+(rune?'R':'M')
 mat.customProgramCacheKey=()=>kind
 mat.onBeforeCompile=s=>{
  const skin=part==='visage',hair=part==='cheveux'
  Object.assign(s.uniforms,{sway:mat.sway,finish,gust,lamp})
  s.vertexShader=(hair?'varying vec2 fibre; ':'')+'varying vec3 paperPoint; uniform float gust; uniform vec2 sway; '+(cloth?'attribute float hem;attribute vec2 crease;varying vec2 fold;':'')+'\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    paperPoint=position;
    ${hair?'fibre=uv;':''}
    ${cloth?`
     fold=crease;
     transformed.x+=.084*hem*sway.y+.039*hem*sin(gust+position.z*3.);
     transformed.y+=.028*hem*cos(gust+position.z*5.+position.x*2.);`:hair?`
     float w=smoothstep(.04,1.58,-position.y);
     transformed.x+=.091*w*sway.x+.052*w*sin(gust+position.y*1.65+position.x);
     transformed.z+=.029*w*cos(gust*.84+position.y*2.1);`:''}`)
  s.fragmentShader=`${cloth?'varying vec2 fold;':''}${hair?'varying vec2 fibre;':''}varying vec3 paperPoint;uniform float finish;uniform float lamp;
    float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711,.005837))));}
    float paper(vec2 p){
     vec2 a=floor(p),f=smoothstep(vec2(0.),vec2(1.),fract(p));
     return mix(mix(grain(a),grain(a+vec2(1.,0.)),f.x),mix(grain(a+vec2(0.,1.)),grain(a+1.),f.x),f.y);
    }
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
    float facing=abs(normal.z);
    vec3 n=normal*sign(normal.z);
    float lit=dot(n,normalize(vec3(sin(lamp),.67,.67*cos(lamp))));
    vec2 uvp=paperPoint.xy+paperPoint.z*vec2(.32,.68);
    float wash=paper(uvp*23.)*.53+paper(uvp*80.)*.26+paper(uvp*7.)*.21-.5;
    ${skin?`
      // Ombre de la frange et demi-ton de la joue opposée.
      float fringe=smoothstep(.03,.18,paperPoint.y+.06*cos(14.*paperPoint.x+lamp)+.09*wash);
      float cheek=smoothstep(.02,.42,-n.x*sin(lamp))*(1.-smoothstep(-.32,-.12,paperPoint.y));
      lit-=.44*fringe+.49*cheek+.27*smoothstep(.62,.85,-paperPoint.y);
    `:''}
    float light=lit+wash*.19;
    vec3 dye=diffuseColor.rgb;
    ${hair?`
      float streak=paper(uvp*vec2(188.,11.))-.5;
      float gloss=exp(-pow(abs((paperPoint.y-.55+wash*.08+sin(uvp.x*6.)*.07)*10.),2.));
      float fine=paper(uvp*vec2(460.,22.)+vec2(4.*sin(uvp.y*7.),0.))-.5;
      dye*=1.+.31*streak+.23*gloss+.22*fine;
      if(finish>.5&&dye.r>.105){
       float value=dot(dye,vec3(.3,.6,.1));
       dye=mix(dye,vec3(.86,.43,.171)*(.29+.92*value),.44);
      }`:''}
    ${cloth?`
      vec2 thread=vec2(paperPoint.x+.29*paperPoint.y,paperPoint.z);
      dye*=1.+.07*cos(thread.x*612.)*cos(thread.y*527.)*(1.-smoothstep(.002,.012,length(fwidth(thread))));`:''}
    vec3 shadow=vec3(.54,.39,.52);
    vec3 key=vec3(1.13,1.025,.977);
    float contour=1.-smoothstep(.04,.31,facing);
    vec3 ink=vec3(.036,.012,.024);
    if(finish<.5){
      vec3 base=mix(shadow,key,smoothstep(-.4,.78,light));
      outgoingLight=dye*mix(base,key,${skin?'.42':'.22'})*(1.+wash*.33);
      ${hair?`
       // Pigment is dragged along each curved strip rather than the screen axes.
       float line=fibre.x*8.;
       float u=line+.024*sin(fibre.y*9.+line*3.)+.013*wash;
       float width=fwidth(u);
       float stroke=paper(vec2(u*19.,fibre.y*3.));
       float broken=paper(vec2(u*54.,fibre.y*5.));
       float dry=(stroke-.5)*.57+(broken-.5)*.48*(1.-smoothstep(.01,.055,width));
       float value=dot(dye,vec3(.3,.56,.14));
       float sheen=exp(-pow(abs((paperPoint.y-.57+.059*sin(paperPoint.x*5.)+.087*wash)*8.),2.));
       vec3 under=${rune?`
        mix(vec3(.02,.009,.025),vec3(.272,.111,.151),smoothstep(.009,.223,value));
        under+=vec3(.124,.043,.059)*sheen*(.47+dry);
        under*=.88+.12*smoothstep(-.3,.52,light);`:`
        mix(vec3(.16,.049,.021),vec3(1.,.544,.264),smoothstep(.025,.51,value));
        if(dye.b>dye.g*.86)under=dye*vec3(.68,.56,.65);
        under+=vec3(.141,.087,.033)*sheen*(.44+dry);
        under*=.77+.23*smoothstep(-.51,.71,light);`}
       float root=1.-smoothstep(.005,.102,fibre.y);
       outgoingLight=under*(1.+dry+.34*wash-.11*root);
       outgoingLight*=1.-.29*(1.-smoothstep(.03,.16,stroke));
      `:''}
      ${cloth||part==='col'||part==='beret'?`
       float pool=1.-smoothstep(-.3,.24,lit+wash*.27);
       outgoingLight=mix(outgoingLight,vec3(.13,.062,.054),.066);
       outgoingLight*=vec3(1.09,.92,.89)*(1.+wash*.38-.18*pool);
       outgoingLight+=vec3(.022,.014,.013)*paper(uvp*125.);
      `:''}
      ${cloth?`
       float valley=smoothstep(.04,.77,fold.x+wash*.19);
       float raised=smoothstep(.12,.83,fold.y+wash*.21);
       outgoingLight*=mix(vec3(1.),vec3(.55,.41,.42),valley);
       outgoingLight+=vec3(.042,.026,.014)*raised;
       if(dye.r>.31&&dye.g>.2&&dye.b<.13)outgoingLight*=vec3(1.26,.934,.894);
       outgoingLight+=vec3(.014,.009,.012)*smoothstep(.2,.6,fold.x+fold.y);`:''}
      ${part==='traits'?'outgoingLight*=.52;':''}
      outgoingLight=mix(outgoingLight,vec3(1.,.876,.692),.016);
      outgoingLight=mix(outgoingLight,ink,${hair?'.33':'.68'}*contour);
    }else if(finish<1.5){
      float split=smoothstep(.105,.14,lit);
      ${skin?'split=.34+.66*split;':''}
      outgoingLight=dye*mix(vec3(.48,.38,.59),vec3(1.19,1.04,.92),split);
      outgoingLight+=vec3(.55,.29,.145)*smoothstep(.72,.92,n.x)*(1.-facing);
      outgoingLight=mix(outgoingLight,ink,.87*(1.-smoothstep(.06,.17,facing)));
    }else{
      outgoingLight=mix(outgoingLight,dye*mix(shadow,key,smoothstep(-.5,.72,lit)),.44);
      outgoingLight+=vec3(.125,.057,.043)*pow(1.-facing,3.)*max(n.x,0.);
      outgoingLight*=1.+wash*.13;
    }
    ${part==='verre'?`
     float sheen=1.-smoothstep(.0,.034,abs(paperPoint.y+.35*paperPoint.x+.11+.16*sin(lamp)));
     diffuseColor.a+=.135*sheen+.09*(1.-facing);
     outgoingLight=mix(vec3(.58,.68,.85),vec3(1.),sheen);`:''}
    #include <opaque_fragment>`).replace('#include <colorspace_fragment>',`
    #include <colorspace_fragment>
    gl_FragColor.rgb+=(finish<.5?.066:.018)*(grain(gl_FragCoord.xy)-.5);`)
 }
 return mat
}
const paints=new Map()
function imageMap(id){
 if(!paints.has(id))paints.set(id,new THREE.TextureLoader().loadAsync(id+'.webp').then(t=>{t.colorSpace=THREE.LinearSRGBColorSpace;return t}))
 return paints.get(id)
}
async function head(name){
 const rune=name==='rune',group=new T.Group(),root=new T.Group()
 root.add(group)
 const p={group,root,name,rune,expression:0,mood:expressions[0].slice(),parts:[],blink:0}
 const response=await fetch(name+'.portrait?v=51')
 if(!response.ok)throw Error('Modèle indisponible')
 const raw=await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const maps=[]
 let off=0
 function read(type,length){
  const n=off;off+=length*type.BYTES_PER_ELEMENT
  return n%type.BYTES_PER_ELEMENT?new type(raw.slice(n,off)):new type(raw,n,length)
 }
 while(off<raw.byteLength){
  const key=new TextDecoder().decode(read(Uint8Array,12)).replaceAll('\0','')
  const [n,count,uv,poses]=read(Uint32Array,4)
  const pos=Float32Array.from(read(Int16Array,3*n),a=>a/7000)
  const rgb=Float32Array.from(read(Uint8Array,3*n),a=>(a/255)**2)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('color',new T.BufferAttribute(rgb,3))
  g.setIndex(new T.BufferAttribute(read(n>65535?Uint32Array:Uint16Array,count),1))
  g.computeVertexNormals()
  const mat=manga(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.88}),false,key,rune)
  if(key==='verre'){
   mat.transparent=true;mat.opacity=.054;mat.depthWrite=false;mat.roughness=.13
  }
  if(uv){
   g.setAttribute('uv',new T.BufferAttribute(Float32Array.from(read(Int16Array,2*n),v=>v/32000),2))
   if(key!=='cheveux')maps.push(imageMap(key==='visage'?'peau':key).then(map=>mat.map=map))
  }
  if(poses){
   g.morphTargetsRelative=true
   g.morphAttributes.position=Array.from({length:poses},()=>new T.BufferAttribute(Float32Array.from(read(Int16Array,3*n),a=>a/40000),3))
  }
  const m=new T.Mesh(g,mat);m.name=key;p.parts.push(m);p[key]=m;group.add(m)
  if(key.startsWith('iris')&&rune)mat.color.setRGB(1.68,1.05,.34)
 }
 await Promise.all(maps)
 group.scale.setScalar(.355);group.position.y=4.83
 return p
}
