'use strict'
// Shared bucket moulds. Keep the centre of each face broad, concentrating
// the extra vertices on the worn lip, where the silhouette changes.
function pressedBlock(profile,coarse=false){
 const long=profile==='wall'||profile==='rim',step=profile==='step'
 const bevel=profile==='tooth' ? .24 : .155
 const rx=long?.024:step?.055:bevel,ry=profile==='wall'?.049:step?.09:bevel,rz=bevel
 const n=coarse?3:5
 const g=new T.BoxGeometry(1,1,1,long&&!coarse?9:n,n,n)
 const {position:p,normal}=g.attributes
 const v=new T.Vector3(),centre=new T.Vector3()
 function edge(x,r,count){
  const k=Math.round((x+.5)*count)
  if(k===0||k===count)return x
  if(!coarse&&(k===1||k===count-1))return Math.sign(x)*(.5-r*.32)
  const inner=coarse?1:2
  return ((k-inner)/(count-2*inner)-.5)*(1-2*r)
 }
 for(let i=0;i<p.count;i++){
  v.set(edge(p.getX(i),rx,g.parameters.widthSegments),edge(p.getY(i),ry,n),edge(p.getZ(i),rz,n))
  centre.set(clamp(v.x,rx-.5,.5-rx),clamp(v.y,ry-.5,.5-ry),clamp(v.z,rz-.5,.5-rz))
  v.sub(centre);v.set(v.x/rx,v.y/ry,v.z/rz).normalize()
  normal.setXYZ(i,v.x,v.y,v.z)
  const y=centre.y+v.y*ry
  let x=centre.x+v.x*rx,z=centre.z+v.z*rz
  if(profile==='tooth'){x*=1.02-.36*y;z*=1.04-.29*y}
  if(profile==='wall'){
   // The foot slumps outwards. Keep the two end sections intact at joins.
   const middle=Math.max(0,1-4*x*x)
   z*=1.09-.22*y+middle*(.164*Math.pow(.5-y,4)+.035*sin(29*x+3*y))
  }
  if(profile==='tooth')z+=.035*sin(11*x+5*y+z*2)
  if(profile==='rim')z+=.019*sin(21*x+3*y)
  const worn=profile==='tooth'?.053:profile==='rim'?.039:profile==='wall'?.019*Math.max(0,1-4*x*x):0
  p.setXYZ(i,x,y+worn*sin(16*x+4*z)*(.5+y),z)
 }
 return g
}
function bucket(n,ratio,coarse=false){
 // A flared foot and a rolled top. Subdivide polygon faces near each
 // corner to soften their edges without changing the chosen side count.
 const round=n===32,count=round?(coarse?12:32):n
 const outline=[]
 for(let j=0;j<count;j++){
  const a=TAU*j/count
  if(round)outline.push([sin(a),cos(a)])
  else for(const f of [.12,0,-.12]){
   const b=a-Math.sign(f)*TAU/count,k=Math.abs(f)
   const rounding=f===0?1-.032*(1-cos(TAU/count)):1
   outline.push([(sin(a)*(1-k)+sin(b)*k)*rounding,(cos(a)*(1-k)+cos(b)*k)*rounding])
  }
 }
 const lip=ratio<.9?.036:.13
 const rings=[[0,-.5],[.9,-.5],[1,-.5+lip],[ratio+.016,.5-lip],
  [ratio-.012,.5-.25*lip],[ratio-.076,.5],[0,.5]]
 if(!coarse&&ratio<.9){
  // Use the actual taper at each elevation so thin turrets keep their shape.
  const taper=y=>1+(ratio-1)*(y+.5)
  rings.splice(3,0,[taper(-.396)+.039,-.396],[taper(-.29),-.29],
   [taper(.02)-.014,.02],[taper(.31),.31])
 }
 const p=[],indices=[],m=outline.length
 for(const [j,[r,y]] of rings.entries())for(let k=0;k<m;k++){
  const [x,z]=outline[k]
  const scale=r*(1+.012*sin(9*x+7*z+4*y)+.009*cos(16*z-6*y))
  const runnel=Math.pow(Math.max(0,cos(14*x+10*z+.68*sin(7*y))),6)
  const erosion=ratio<.9?.034*runnel*Math.max(0,1-4*y*y):0
  const lipDrop=.018*runnel*Math.max(0,2*y)*Math.min(1,r*2)
  p.push(x*scale*(1-erosion),y-lipDrop,z*scale*(1-erosion))
  if(!j)continue
  const i=j*m+k,l=j*m+(k+1)%m
  indices.push(i-m,l-m,i,i,l-m,l)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(p,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}
function castGeometry(profile,coarse=false){
 const shape=geo('cast/'+profile+'/'+coarse,()=>{
  const [type,n,ratio]=profile.split('/')
  return type==='bucket'?bucket(+n,+ratio,coarse):pressedBlock(type,coarse)
 })
 shape.userData.profile=profile
 return shape
}
// Bed elevation and moisture share one small texture with all the casts.
// Packing height in two bytes preserves fine wet lines on shallow steps.
function sandContactMap(){
 const map=new T.DataTexture(new Uint8Array(N*N*4),N,N)
 map.minFilter=map.magFilter=T.LinearFilter
 return map
}
function sandCast(material,tint){
 material.flatShading=false
 material.userData.cast=true
 material.color.setScalar(tint===gold?.86:tint===brick?.74:.97)
 material.onBeforeCompile=shader=>{
  Object.assign(shader.uniforms,{
   sandHue:{value:dry},castBed:{value:castBed},seeds:{value:grain},grade:water.material.uniforms.tier
  })
  shader.vertexShader='varying vec3 site;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vec4 castPos=vec4(position,1.);
   #ifdef USE_INSTANCING
    castPos=instanceMatrix*castPos;
   #endif
   site=(modelMatrix*castPos).xyz;`)
  shader.fragmentShader=`varying vec3 site;
   uniform sampler2D castBed,seeds;
   uniform vec3 sandHue;
   uniform float grade;
   vec3 grains(vec3 p,vec3 w){
    return texture2D(seeds,p.zy).rgb*w.x+texture2D(seeds,p.xz).rgb*w.y+texture2D(seeds,p.xy).rgb*w.z;
   }
   `+shader.fragmentShader
   .replace('#include <color_fragment>',`
    #include <color_fragment>
    vec4 bed=texture2D(castBed,(site.xz*${(1/step).toFixed(6)}+${N/2})/${N}.);
    float base=dot(bed.rg,vec2(255.,.99609375))/32.-3.;
    float level=site.y-base;
    vec3 slope=abs(cross(dFdx(site),dFdy(site)));
    slope/=max(dot(slope,vec3(1.)),1.e-10);
    vec3 dust=grains(site*.32,slope);
    float grit=(dust.r-.872)*3.94;
    float stain=grains(site*.014,slope).g-.872;
    float wick=1.-smoothstep(.0,.21+.18*bed.b,level+stain*.39);
    float damp=wick*(.27+.66*bed.b);
    vec3 pigment=sandHue*vec3(.99,.905,.815);
    float layers=sin(21.*site.y+sin(site.x*3.1+site.z*2.)+.82*stain);
    float flecks=1.+grit*.42+stain*.68+layers*.029;
    if(grade>1.5){
     vec3 clumps=grains(site*.091,slope);
     flecks+=(clumps.b-.872)*.82;
     flecks-=.34*smoothstep(.964,.995,clumps.r);
     flecks+=.38*smoothstep(.95,.995,dust.g);
    }
    diffuseColor.rgb*=pigment*flecks*mix(vec3(1.),vec3(.52,.41,.32),damp);`)
   .replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    if(grade>0.5){
     vec3 lumps=grains(site*.044,slope)-.872;
     normal=normalize(normal+mat3(viewMatrix)*(lumps*.68+(dust-.872)*.51));
    }`)
 }
}

// A single draw call for loose sand fallen from the sides of the mould.
// These deposits are cosmetic. Neither picking nor hydraulics sees them.
function looseSand(){
 const capacity=1800,sites=[]
 const mound=new T.IcosahedronGeometry(1,1)
 const p=mound.attributes.position
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  const k=1-.49*y+.11*sin(8*x+5*z)
  p.setXYZ(i,x*k,y,z*k)
 }
 mound.computeVertexNormals()
 const mesh=new T.InstancedMesh(mound,mat(cream),capacity)
 mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.count=0
 scene.add(mesh)
 const piece=new T.Object3D()
 function refresh(force=false){
  if(!mesh.visible)return
  let changed=force
  for(const s of sites){
   const y=height(s.x,s.z)
   const top=height(s.x,s.z,sea.depth)>.055||Math.abs(y-s.base)>.34?null:y
   if(top!==s.top){s.top=top;changed=true}
  }
  if(!changed)return
  mesh.count=0
  for(const s of sites){
   if(s.top==null)continue
   piece.position.set(s.x,s.top-s.h*.14,s.z)
   piece.rotation.y=s.a
   piece.scale.set(s.r,s.h,s.r*.77)
   piece.updateMatrix()
   mesh.setMatrixAt(mesh.count++,piece.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true
 }
 function scatter(){
  sites.length=0
  for(const o of objects){
   if(sites.length>=capacity)break
   const c=cos(o.angle),s=sin(o.angle)
   function deposit(u,v,angle,j){
    const seed=13*o.x+7*o.z+j*5.47
    const radius=.20+.105*sin(seed)+.046*cos(seed*3)
    const outward=angle-o.angle
    const x=o.x+(u*c+v*s)*o.size,z=o.z+(v*c-u*s)*o.size
    const base=height(x,z)
    for(let i=0;i<5&&sites.length<capacity;i++){
     const a=outward+(i===0?0:sin(seed+i*11)*.85)
     const t=o.size*(i===0?0:radius*(.75+.15*i))
     const r=o.size*radius*(i===0?1:.24+.15*cos(i+seed))
     const X=x+cos(a)*t,Z=z+sin(a)*t
     if(Math.abs(X)>7.98||Math.abs(Z)>7.98-sea.margin*step)continue
     sites.push({x:X,z:Z,a:PI/2-outward,r,h:r*(.54+.15*cos(seed)),base})
    }
   }
   if(o.kind==='tower'){
    const n=o.sides||32
    for(let j=0;j<15;j++){
     const a=j*TAU/15
     const r=.75*(n===32?1:cos(PI/n)/cos(a-Math.round(a*n/TAU)*TAU/n))
     deposit(r*sin(a),r*cos(a),PI/2-a,j)
    }
   }else if(o.kind==='wall'||o.kind==='gate'){
    const len=o.len||1.8,num=Math.ceil(len/.36)
    const gaps=sea.passages.get(o)||[]
    for(let j=0;j<num;j++){
     const u=len*((j+.5)/num-.5)
     if(o.kind==='gate'&&Math.abs(u)<.61||gaps.some(([l,r])=>u>l-.13&&u<r+.13))continue
     for(const side of [-1,1])deposit(u,side*.26*(o.thick||1),side*PI/2,side*(j+1))
    }
   }
  }
  refresh(true)
 }
 function enable(active){
  mesh.visible=active
  if(active)refresh(true)
 }
 return {mesh,scatter,refresh,enable}
}
