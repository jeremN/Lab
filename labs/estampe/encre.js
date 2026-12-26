// A dry nib deposits uneven parallel fibres. Spatter is baked once per hit.
export function inkLayer(T,scene,side,y){
 const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d')
 sheet.width=sheet.height=side
 const map=new T.CanvasTexture(sheet)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const plane=new T.Mesh(new T.PlaneGeometry(18,18),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
 plane.rotation.x=-Math.PI/2;plane.position.y=y;plane.visible=false;plane.renderOrder=y*100
 scene.add(plane)
 ctx.translate(side/2,side/2);ctx.scale(side/18,side/18)
 function clear(){ctx.clearRect(-9,-9,18,18)}
 function show(){map.needsUpdate=true;plane.visible=true;plane.material.opacity=1}
 function blot(x,z,r,color){
  ctx.fillStyle=color;ctx.beginPath();ctx.arc(x,z,r,0,7);ctx.fill()
 }
 function splash({x,z},radius,color){
  ctx.save();ctx.translate(x,z);ctx.scale(radius,radius)
  for(let i=0;i<64;i++){
   ctx.rotate(2.4)
   const d=Math.random()**3
   ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(-.11,0)
   ctx.quadraticCurveTo(-.02,.29,0,.39+d*.73)
   ctx.quadraticCurveTo(.03,.32,.11,0);ctx.fill()
   blot(0,.37+d*1.02,.014+Math.random()**3*.066,color)
   if(i%4===0)blot(.12,.7+d*.67,.02,'#fff6bb')
  }
  ctx.restore();show()
 }
 function draw(points,crane){
  clear()
  const color=crane?'#093942':'#100e20'
  let total=0
  const ends=points.map(({x,z},i)=>total+=i?Math.hypot(x-points[i-1].x,z-points[i-1].z):0)
  blot(points[0].x,points[0].z,.21,color)
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],len=ends[i]-ends[i-1]
   if(!len)continue
   ctx.save();ctx.translate(a.x,a.z);ctx.rotate(Math.atan2(b.z-a.z,b.x-a.x))
   const steps=Math.ceil(len/.068)
   for(let j=0;j<=steps;j++){
    const u=j*len/steps,s=ends[i-1]+u,t=s/total
    const radius=(.21+.135*Math.sin(t*5)+.045*Math.sin(s*9))*(1-.38*t)
    blot(u,0,radius,color)
    for(const k of [-1,1]){
     const v=k*(radius+.056+.022*Math.sin(s*7))
     blot(u,v,.027,color)
     if(Math.sin(s*97)>.43)blot(u,v*1.6,.02+.017*Math.cos(8*s),color)
    }
    blot(u,radius*.57,.023,crane?'#8ffce9':'#ffce87')
   }
   ctx.restore()
  }
  show()
 }
 return {draw,clear,splash,fade(opacity){plane.visible=opacity>0;plane.material.opacity=Math.min(1,opacity)}}
}
