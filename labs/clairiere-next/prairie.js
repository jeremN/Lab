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
 const prev=foliage.onBeforeCompile
 for(const mat of [foliage,bough]){
  mat.onBeforeCompile=shader=>{
   prev(shader)
   shader.vertexShader=shader.vertexShader.replace(/transformed\.x\+=.*gust.*;/,`
    vec3 grove=instanceMatrix[3].xyz;
    float heightFactor=${mat===foliage?'max(0.,position.y)':'(.45+.35*position.y)'};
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
