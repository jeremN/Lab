// Wrap both axes so the maps can tile. Height is inferred from luminance.
export function surface({width:w,height:h,data},mode,gain=4){
 const out=new Uint8ClampedArray(data.length)
 const level=i=>(data[i]*.2126+data[i+1]*.7152+data[i+2]*.0722)/255
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4
  const dx=gain*(level(x?i-4:i+4*(w-1))-level(x<w-1?i+4:i-4*(w-1)))
  const dy=gain*(level(y<h-1?i+4*w:i-4*w*(h-1))-level(y?i-4*w:i+4*w*(h-1)))
  const len=Math.hypot(dx,dy,1)
  if(mode==='normal'){
   out[i]=127.5*(1+dx/len);out[i+1]=127.5*(1+dy/len);out[i+2]=127.5*(1+1/len)
  }else{
   const v=mode==='height'?level(i):Math.min(1,.32+.33*(1-level(i))+.23*(len-1))
   out[i]=out[i+1]=out[i+2]=255*v
  }
  out[i+3]=255
 }
 return out
}
export function audit({xyz,ix,uv}){
 let flat=0,collapsed=0
 for(let i=0;i<ix.length;i+=3){
  const a=ix[i],b=ix[i+1],c=ix[i+2]
  const x=xyz[3*b]-xyz[3*a],y=xyz[3*b+1]-xyz[3*a+1],z=xyz[3*b+2]-xyz[3*a+2]
  const u=xyz[3*c]-xyz[3*a],v=xyz[3*c+1]-xyz[3*a+1],w=xyz[3*c+2]-xyz[3*a+2]
  if(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)<1e-12)flat++
  if(Math.abs((uv[2*b]-uv[2*a])*(uv[2*c+1]-uv[2*a+1])-(uv[2*c]-uv[2*a])*(uv[2*b+1]-uv[2*a+1]))<1e-12)collapsed++
 }
 return {flat,collapsed}
}
