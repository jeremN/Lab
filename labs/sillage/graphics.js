// Fixed profiles cap pixel cost. Auto reacts quickly to stalls but only raises
// detail after several smooth seconds, including on 90/120 Hz displays.
export function graphicsProfile(name,constrained){
  let value=name==='eco'?.65:name==='balanced'?.83:name==='high'||name==='film'?1:constrained?.76:.9
  let elapsed=0,frames=0,smooth=0
  return {
    get value(){return value},
    sample(dt){
      if(name!=='auto'||dt<=0||dt>.25)return false
      elapsed+=dt;frames++
      if(elapsed<1)return false
      const average=elapsed/frames,old=value
      elapsed=frames=0
      smooth=average<.019?smooth+1:0
      if(average>.032)value=Math.max(.6,value-.16)
      else if(average>.023)value=Math.max(.6,value-.08)
      else if(smooth>=4){value=Math.min(1,value+.08);smooth=0}
      return value!==old
    }
  }
}
