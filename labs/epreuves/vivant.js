// Les poses historiques gardent leurs buffers originaux pour les archives.
async function patterns(name){
 const r=await fetch(name+'.patron')
 if(!r.ok)throw Error('Patron indisponible')
 const w=new Int16Array(await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
 let i=0
 const cuts={}
 for(const key of ['','course','revers','appui','elan']){
  const n=w[i++]
  cuts[key]=w.subarray(i,i+n*4);i+=n*4
 }
 if(i!==w.length)throw Error('Patron incomplet')
 return cuts
}
function applyCut(p,key,v){
 const w=p.cuts[key]
 if(w)for(let i=0;i<w.length;i+=4){
  const at=3*(w[i]&65535)
  for(let j=0;j<3;j++)v[at+j]+=w[i+j+1]/5000
 }
 return v
}
// Déborder les lisières des rubans Blender avec une brosse à poils séparés.
function wisps(p){
 const {position,uv}=p.cheveux.geometry.attributes
 const xyz=[],coords=[],idx=[]
 for(let i=0;i<uv.count-60;i++){
  if(uv.getY(i)!==0||uv.getY(i+1)!==0)continue
  let cols=1
  while(cols<20&&uv.getY(i+cols)===0)cols++
  if(cols<7||cols>=20)continue
  let rows=1
  while(rows<60&&i+(rows+1)*cols<=uv.count&&uv.getY(i+rows*cols)>uv.getY(i+(rows-1)*cols)&&uv.getY(i+rows*cols)===uv.getY(i+(rows+1)*cols-1))rows++
  if(rows<10)continue
  for(const side of [0,cols-1]){
   for(let j=0;j<rows;j++){
    const t=j/(rows-1),k=i+j*cols+side,a=xyz.length/3
    const edge=new T.Vector3().fromBufferAttribute(position,k)
    const dir=edge.clone().sub(new T.Vector3().fromBufferAttribute(position,k+(side?-2:2))).normalize()
    const size=.024*Math.sin(Math.PI*t)*(.95+.38*Math.cos(i+t*6))
    for(const u of [0,1]){
     xyz.push(...edge.clone().addScaledVector(dir,size*(u*1.6-.42)).toArray())
     coords.push(u,t)
    }
    if(j)idx.push(a-2,a-1,a,a,a-1,a+1)
   }
  }
  i+=cols*rows-1
 }
 if(!idx.length)return
 const c=document.createElement('canvas'),ctx=c.getContext('2d')
 c.width=128;c.height=512
 for(let j=0;j<34;j++){
  const x=126*(j/34)**1.8
  const g=ctx.createLinearGradient(0,0,0,512)
  const tint=p.rune?(j%3?'61,32,49':'143,78,79'):(j%3?'146,62,33':'244,159,85')
  for(const [t,a] of [[0,0],[.26,.59],[.62,.93],[1,0]])g.addColorStop(t,'rgba('+tint+','+a*(1-x/150)+')')
  ctx.strokeStyle=g;ctx.lineWidth=1+j%4;ctx.beginPath();ctx.moveTo(x,0);ctx.bezierCurveTo(x+18,200,x-13,320,x+6,512);ctx.stroke()
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('uv',new T.Float32BufferAttribute(coords,2));g.setIndex(idx);g.computeVertexNormals()
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace
 const mat=manga(new T.MeshStandardMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,alphaTest:.03}),false,'cheveux',p.rune)
 mat.sway=p.sway
 const m=new T.Mesh(g,mat);m.name='lisières';p.group.add(m)
}
function initLife(p){
 p.sway={value:new T.Vector2()};p.speed=0
 p.cheveux.material.sway=p.body.material.sway=p.sway
 wisps(p)
 for(const m of p.parts){
  const g=m.geometry,keys=g.morphAttributes.position
  if(!keys)continue
  const a=g.attributes.position,s=T.MathUtils.smoothstep
  // Fermeture locale des paupières pour chaque expression, sans sourire associé.
  for(let j=0;j<4;j++){
   const v=new Float32Array(a.count*3)
   for(let i=0;i<a.count;i++){
    const y=a.getY(i),w=s(y,-.38,-.275)*(1-s(y,-.053,.004))*s(a.getZ(i),.38,.58)
    for(let k=i*3;k<i*3+3;k++)v[k]=w*(keys[0].array[k]-(j?keys[j].array[k]:0))
   }
   keys.push(new T.BufferAttribute(v,3))
  }
  m.updateMorphTargets()
 }
}
function life(p,dt){
 const t=time+(p.rune?1.63:0),phase=t%7.7
 const blink=Math.max(...[2.2,5.91,6.21].map(x=>Math.exp(-(((phase-x)/.071)**2))))
 p.blink=pause?0:blink
 if(!pause)p.look+=.012*Math.tanh(6*Math.sin(t*1.37))*(1-blink)
 const a=p.sway.value
 if(pause)return
 const tilt=p.settings.tilt/50-1
 const dir=tilt*.35+p.group.position.x
 p.speed+=Math.max(-2,Math.min(2,((p.lastDir??dir)-dir)*8))
 p.lastDir=dir
 const target=.33*Math.sin(t*2.7)+.21*Math.sin(t*4.3)
 for(let left=dt;left>0;left-=.01){
  const h=Math.min(.01,left)
  p.speed+=h*(42*(target-a.x)-6*p.speed)
  a.x+=h*p.speed;a.y+=h*(a.x-a.y)*5
 }
}
