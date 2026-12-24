// Le décor reste dans un calque statique à la résolution de l’écran.
const layer=document.createElement('canvas')
let stamp=''
export function interior(ctx,w,h,light){
 const hour=new Date().getHours()
 const dark=light==='night'||light==='auto'&&(hour<7||hour>=20)
 const key=[w,h,ctx.canvas.width,dark].join()
 if(stamp!==key){
  stamp=key
  layer.width=ctx.canvas.width;layer.height=ctx.canvas.height
  const c=layer.getContext('2d')
  c.scale(layer.width/w,layer.height/h)
  function box(x,y,a,b,r,color){
   c.fillStyle=color;c.beginPath();c.roundRect(x,y,a,b,r);c.fill()
  }
  function disk(x,y,a,b,color,angle=0){
   c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,angle,0,Math.PI*2);c.fill()
  }
  const wall=dark?'#777795':'#f6ead7',floor=dark?'#d1b3a5':'#eec8a0'
  const cream=dark?'#ebd7bd':'#fff9ee',wood=dark?'#895c53':'#bf7950'
  box(0,0,w,h,0,wall)
  box(0,h*.53,w,h*.48,0,floor)
  box(0,h*.512,w,h*.021,0,cream)
  for(let i=1;i<6;i++)box(0,h*(.53+i*.085),w,1,0,'#7c483020')
  disk(w*.49,h*.665,Math.min(w*.49,h*.54),h*.106,cream)
  disk(w*.49,h*.665,Math.min(w*.46,h*.51),h*.093,dark?'#cab3b0':'#f1ded1')
  const s=Math.min(w/375,h/730,1.8)
  c.save();c.translate(w*.26,h*.325);c.scale(s,s)
  box(-69,-80,138,169,63,cream)
  box(-69,-15,138,104,4,cream)
  c.save();c.beginPath();c.roundRect(-60,-71,120,152,[60,60,0,0]);c.clip()
  box(-64,-77,128,165,0,dark?'#262e57':'#9ed4e4')
  disk(-22,-29,18,18,'#ffcc52')
  if(dark){
   disk(-29,-35,16,16,'#262e57')
   for(let i=1;i<=21;i++)disk(i*43%113-56,i*53%117-64,1,1,'#ffefb6')
  }else{
   disk(41,-6,32,8,cream);disk(36,-14,14,12,cream)
  }
  disk(44,78,97,48,dark?'#48456c':'#88b89a',-.23)
  disk(-40,84,86,42,dark?'#343755':'#4c9076',.18)
  box(-3,-74,6,159,0,cream);box(-62,4,124,6,0,cream)
  c.restore()
  box(-79,82,158,10,5,wood)
  c.restore()
  c.save();c.translate(w*.79,h*.565);c.scale(s,s)
  disk(0,0,53,8,'#492c281f')
  for(const [x,y,a] of [[-25,-87,-.68],[25,-81,.76],[7,-103,.18],[-7,-77,-.22]]){
   c.strokeStyle='#35685b';c.lineWidth=3;c.beginPath();c.moveTo(0,-29);c.lineTo(x,y);c.stroke()
   disk(x,y,13,31,x>0?'#377464':'#60967a',a)
  }
  box(-27,-51,54,51,13,wood);box(-32,-56,64,13,5,'#dc9569')
  disk(0,-24,8,8,cream)
  c.restore()
  if(!dark){
   c.fillStyle='#fffbda3d';c.beginPath();c.moveTo(w*.26-61*s,h*.325+90*s)
   c.lineTo(w*.26+61*s,h*.325+90*s);c.lineTo(w*.88,h*.73);c.lineTo(w*.46,h*.73);c.fill()
  }
 }
 document.body.classList.toggle('night',dark)
 ctx.drawImage(layer,0,0,w,h)
}

export function furniture(c,kind,x,y,u,front=false){
 if(!kind)return
 c.save();c.translate(x,y);c.scale(u,u)
 function box(x,y,w,h,r,fill){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=fill;c.fill()
 }
 function oval(x,y,w,h,fill){
  c.fillStyle=fill;c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill()
 }
 const wood='#b67548',honey='#e2a56a'
 if(!front){
  oval(0,kind===4?95:16,97,11,'#3f210f22')
  if(kind===1||kind===3){
   oval(0,1,95,28,kind===1?'#bd5252':wood)
   oval(0,-4,90,23,kind===1?'#f68978':'#ffe6b0')
   oval(-65,-3,6,3,'#ffcec0')
  }
  if(kind===2)box(-78,-67,156,76,6,wood)
  if(kind===4){
   box(-79,79,158,17,8,wood);box(-16,0,32,82,3,honey)
   for(let i=0;i<8;i++)box(-16,i*9+6,32,3,1,wood)
   box(-92,-3,184,19,8,wood);box(-92,-7,184,14,8,'#e3ac6f')
   box(65,7,2,35,0,wood);oval(66,49,10,10,'#ec6051')
  }
 }else if(kind===2){
  box(-80,-47,160,63,4,honey);box(-11,-47,22,63,0,'#f9d8a1')
  box(-85,-52,170,11,3,'#f2bd78')
 }else if(kind===3){
  box(-91,-12,182,32,16,wood)
  for(let i=0;i<3;i++)box(-86,-10+i*10,172,6,3,honey)
 }
 c.restore()
}
