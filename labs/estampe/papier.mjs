export function sheet(n){
 const length=n*n
 const red=new Float32Array(length),blue=new Float32Array(length),relief=new Float32Array(length),water=new Float32Array(length)
 const buffer=new Float32Array(length)
 function dab(tool,k,f){
  f=Math.max(0,Math.min(1,f))
  if(tool===8||tool===9)relief[k]=Math.max(-.19,Math.min(1.7,relief[k]+(tool===8?.072:-.088)*f))
  else if(tool===10)water[k]=Math.max(water[k],f)
  else if(tool===12){red[k]*=1-f;blue[k]*=1-f;relief[k]*=1-f}
  else{
   water[k]=Math.max(water[k],f*.69)
   if(tool===6||tool===7){
    const channel=tool===6?red:blue
    channel[k]=Math.min(1,channel[k]+.3*f)
   }
  }
 }
 function diffuse(pigment,dt){
  buffer.set(pigment)
  for(let i=n+1;i<length-n-1;i++){
   if(!water[i]||i%n===0||i%n===n-1)continue
   const c=buffer[i],rate=Math.min(.21,dt*1.9)
   if(i%n<n-2){
    const dx=(c-buffer[i+1])*Math.min(water[i],water[i+1])*rate
    pigment[i]-=dx;pigment[i+1]+=dx
   }
   if(i<length-2*n){
    const dz=(c-buffer[i+n])*Math.min(water[i],water[i+n])*rate
    pigment[i]-=dz;pigment[i+n]+=dz
   }
  }
 }
 function step(field,dt,rain){
  for(let i=0;i<length;i++)water[i]=rain?Math.min(1,water[i]+dt*.65):Math.max(0,water[i]-dt*.12)
  for(const p of [field,red,blue])diffuse(p,dt)
 }
 function pack(){return [red,blue,relief].map(a=>Array.from(a,x=>Math.round(x*255)))}
 function unpack(data){
  water.fill(0)
  ;[red,blue,relief].forEach((a,i)=>{
   a.fill(0)
   if(Array.isArray(data?.[i])&&data[i].length===length)a.set(data[i].map(v=>Number.isFinite(v)?Math.max(i===2?-.19:0,Math.min(i===2?1.7:1,v/255)):0))
  })
 }
 return {red,blue,relief,water,step,dab,pack,unpack}
}
