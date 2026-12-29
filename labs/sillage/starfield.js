// Bake a faint dust lane once. The camera can orbit without rendering an
// additional volume every frame on small GPUs.
export function starfield(T,violet=false,ember=false){
 const canvas=document.createElement('canvas'),w=canvas.width=1536,h=canvas.height=960
 const ctx=canvas.getContext('2d')
 let seed=3904
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const cloud=document.createElement('canvas'),g=cloud.getContext('2d')
 cloud.width=512;cloud.height=320
 for(let octave=0;octave<7;octave++){
  const n=6<<octave,layer=document.createElement('canvas')
  layer.width=n;layer.height=n
  const c=layer.getContext('2d'),img=c.createImageData(n,n)
  for(let i=0;i<img.data.length;i+=4){
   const f=noise()*255
   img.data.set([f,f,f,255],i)
  }
  c.putImageData(img,0,0)
  g.globalAlpha=1/(1+octave*1.6)
  g.drawImage(layer,0,0,512,320)
 }
 const pixels=g.getImageData(0,0,512,320)
 for(let i=0;i<512*320;i++){
  const x=i%512,y=i>>9,d=(y-(ember?157:265)+x*.47+32*Math.sin(x*.019))/92
  const f=Math.max(0,pixels.data[4*i]/156-.37)**2*Math.exp(-d*d)
  const gas=ember?Math.min(1,Math.pow(f*3,1.2)*Math.exp(-((x-100)**2+(y-115)**2)/28000)):0
  pixels.data.set(ember?[5+245*gas,5+96*gas+19*f,14+39*gas+55*f,255]:violet?[5+68*f,3+31*f,11+84*f,255]:[2+17*f,4+49*f,10+86*f,255],4*i)
 }
 g.putImageData(pixels,0,0);ctx.drawImage(cloud,0,0,w,h)
 for(let i=0;i<2100;i++){
  const x=noise()*w,y=noise()*h,r=noise()**6
  ctx.fillStyle='rgba(202,225,255,'+(.16+.7*r)+')'
  ctx.beginPath();ctx.arc(x,y,.44+r*.81,0,Math.PI*2);ctx.fill()
 }
 const tex=new T.CanvasTexture(canvas)
 tex.colorSpace=T.SRGBColorSpace
 return tex
}
