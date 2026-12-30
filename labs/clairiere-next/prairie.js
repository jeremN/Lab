'use strict'
// Bent, tapered meadow blades. The root stays pinned during each gust.
{
 const position=[],normal=[],tint=[]
 for(let i=0;i<10;i++){
  const a=i*2.399963,c=cos(a),s=sin(a),r=.22+.53*abs(sin(i*3.79))
  const length=.68+.64*abs(cos(i*7.31))
  for(let j=0;j<2;j++)for(const [f,k] of [[0,-1],[0,1],[1,1],[0,-1],[1,1],[1,-1]]){
   const t=(j+f)*.5,w=.112*(1-t)*k,d=r+t*t*.57
   position.push(c*d-w*s,length*t,s*d+w*c)
   normal.push(c*(.17+.4*t),1,s*(.17+.4*t))
   tint.push(.56+.68*t,.67+.62*t,.46+.58*t)
  }
 }
 const blades=new T.BufferGeometry()
 for(const [name,values] of Object.entries({position,normal,color:tint}))blades.setAttribute(name,new T.Float32BufferAttribute(values,3))
 shapes.shortGrass=shapes.tuft;shapes.tuft=blades
 // Une impulsion locale sur le plan du sol, sans intercepter les outils.
 const souffle={value:new T.Vector3(0,0,-100)}
 const rayon=new T.Raycaster(), sol=new T.Plane(new T.Vector3(0,1,0),0), lieu=new T.Vector3()
 function frôler(e){
  const rect=canvas.getBoundingClientRect()
  rayon.setFromCamera({x:2*(e.clientX-rect.left)/rect.width-1,y:1-2*(e.clientY-rect.top)/rect.height},camera)
  if(rayon.ray.intersectPlane(sol,lieu))souffle.value.set(lieu.x,lieu.z,breeze.value)
 }
 canvas.addEventListener('pointermove',frôler)
 canvas.addEventListener('pointerdown',frôler)
 const prev=foliage.onBeforeCompile
 for(const mat of [foliage,bough]){
  mat.onBeforeCompile=shader=>{
   prev(shader)
   shader.uniforms.souffle=souffle
   shader.vertexShader='uniform vec3 souffle;\n'+shader.vertexShader
   shader.vertexShader=shader.vertexShader.replace(/transformed\.x\+=.*gust.*;/,`
    vec3 grove=instanceMatrix[3].xyz;
    float heightFactor=${mat===foliage?'max(0.,position.y)':'(.45+.35*position.y)'};
    vec2 deltaVent=grove.xz-souffle.xy;
    float forceVent=(1.-smoothstep(.0,1.35,windTime-souffle.z))*exp(-dot(deltaVent,deltaVent)*.48);
    transformed.xz+=deltaVent*forceVent*heightFactor*.58;
    float squall=sin(windTime*.48+grove.x*.52+grove.z*.36);
    float flutter=sin(windTime*2.37+dot(position,vec3(3.1,2.4,.75))+grove.z);
    transformed.x+=heightFactor*(.081+.087*squall+.042*flutter);
    transformed.z+=heightFactor*.069*cos(.72*gust+position.z);
    transformed.y-=heightFactor*.028*abs(squall);`)
  }
  mat.needsUpdate=true
 }
 const leaf=twig.getContext('2d')
 leaf.fillStyle='rgba(255,255,255,.82)'
 for(let i=0;i<5;i++){
  leaf.beginPath()
  leaf.ellipse(twig.width*(.27+.11*i),twig.height*(i%2?.28:.67),twig.width*.1,twig.height*.17,i*.97,0,tau)
  leaf.fill()
 }
 bough.map.needsUpdate=true
 plantView=''
}

// A shared wind field gives a broad travelling front to otherwise independent tufts.
{
 const old=foliage.onBeforeCompile
 foliage.onBeforeCompile=shader=>{
  old(shader)
  shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   vec2 root=instanceMatrix[3].xz;
   float pasture=sin(root.x*.77+sin(root.y*.91)*1.3)+cos(root.y*.64-root.x*.31);
   float crest=smoothstep(.15,.98,sin(windTime*1.1+root.x*.72+root.y*.47+pasture*.54));
   vColor.rgb*=mix(vec3(.64,.82,.79),vec3(1.19,1.08,.72),.5+.24*pasture);
   vColor.rgb*=.87+.28*crest*max(position.y,0.);
  `).replace('transformed.x+=heightFactor','transformed.x+=.43*crest*heightFactor*heightFactor;transformed.x+=heightFactor')
 }
 const wood=bough.onBeforeCompile
 bough.onBeforeCompile=shader=>{
  wood(shader)
  shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
   #include <color_vertex>
   float canopy=dot(normalize(normal),normalize(vec3(-.6,.85,.39)));
   float sunward=smoothstep(-.2,.65,canopy);
   vColor.rgb*=mix(vec3(.68,.75,.93),vec3(1.22,1.14,.86),sunward);
  `)
 }
 for(const m of [bough,foliage])m.needsUpdate=true
 const broad=tree
 tree=function(x,z,w,pine=false){
  if(!(pine||state.biome===2)||hypot(x,z)>13||low)return broad(x,z,w,pine)
  const h=height(x,z)
  if(h<0)return
  origin(x,h,z)
  part('post',0x604635,0,1.84*w,0,w*.13,3.8*w,w*.13)
  for(let i=0;i<7;i++){
   const r=(1-.112*i)*w,y=(1.03+.49*i)*w
   const c=state.season===3?0xe4eeed:[0x244643,0x275549,0x296153,0x387361,0x4c8059,0x639457,0x8eaf67][i]
   part('pine',c,0,y+.34*w,0,r*.78,w*1.48,r*.78,0,i)
   for(let j=0;j<4;j++){
    const a=1.57*j+i*2.39+x,reach=r*(.54+.15*sin(a*7))
    part('leaves',c,cos(a)*reach,y+.16*w*sin(a*5),sin(a)*reach,r*.48,w*(.43+.06*sin(a)),r*.64,0,1.57-a,-.31)
   }
  }
 }
 const edge=border
 border=function(){
  if(borderCounts||!(state.cascade&&state.outline))return edge()
  edge()
  origin()
  for(let i=0;i<(low?460:1550);i++){
   const r=7.39*Math.sqrt((i+.5)/(low?460:1550)),x=r*cos(i*2.4),z=r*sin(i*2.4),y=height(x,z)
   if(y<.08)continue
   const w=.12+.05*cos(z*2.4+x)
   part('tuft',state.season===3?0xe1e5de:state.season===2?0xce9742:0x9ebd54,x,y-.027,z,w,.16+.09*sin(x+z*.5),w,0,i)
  }
  if(groups.tuft)borderCounts.tuft=groups.tuft.mesh.count
 }
}
