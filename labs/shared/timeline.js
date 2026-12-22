// Fixed-rate circular buffer. No allocation between samples.
export function timeline(seconds,fps){
 const capacity=1+Math.ceil(seconds*fps)
 const frames=new Array(capacity)
 let head=0,count=0,next=-Infinity
 return {
  get length(){return count},
  at(i){return count?frames[(head-count+Math.max(0,Math.min(count-1,Math.round(i)))+capacity)%capacity]:null},
  take(time,sample,force=false){
   if(!force&&time+1e-7<next)return
   if(count&&this.at(count-1).time===time)return
   frames[head]={...sample(),time}
   head=(head+1)%capacity;count=Math.min(count+1,capacity)
   next=time+1/fps
  },
  clear(){frames.fill(null);count=head=0;next=-Infinity}
 }
}
