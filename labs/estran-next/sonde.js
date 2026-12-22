'use strict'
window.sandProbe=(()=>{
 const select=$('#sandView'),key=$('#sandKey')
 const tint=new T.Color(),dry=new T.Color(0xffde92),wet=new T.Color(0x146ba7)
 const base=new T.Color(0xf6e6c6),loss=new T.Color(0xc03c27),gain=new T.Color(0x13896e)
 let paint=null
 function reset(){
  key.hidden=true;select.value='';paint=null
 }
 function show(mode){
  reset()
  if(mode==='wet'){
   key.innerHTML='Sec<i style="background:linear-gradient(90deg,#ffde92,#146ba7)"></i>Saturé　×'
   paint=i=>{
    tint.copy(dry).lerp(wet,sea.moisture[i])
    colors.setXYZ(i,tint.r,tint.g,tint.b)
   }
  }else if(mode==='delta'){
   const before=heights.slice()
   key.innerHTML='−3 cm<i style="background:linear-gradient(90deg,#c03c27,#f6e6c6,#13896e)"></i>+3 cm　×'
   paint=i=>{
    const change=heights[i]-before[i]
    tint.copy(base).lerp(change<0?loss:gain,Math.min(1,Math.abs(change)/.03))
    colors.setXYZ(i,tint.r,tint.g,tint.b)
   }
  }
  select.value=mode;key.hidden=!paint
  updateWater();requestDraw()
 }
 select.onchange=()=>show(select.value)
 key.onclick=()=>show('')
 return {reset,get paint(){return paint}}
})()
