// Orthographic miniature. Project the furniture once per size and light change.
const layer=document.createElement('canvas')
let stamp=''
export function layout(w,h,u){
 const scale=Math.min(u,w/460)
 return {x:w*.685,y:h*.59,scale,lift:52*scale/u}
}
export function darkRoom(light,hour=new Date().getHours()){
 return light==='night'||light==='auto'&&(hour<7||hour>=20)
}
export function miniature(ctx,w,h,u,night,time){
 const {x,y,scale:s}=layout(w,h,u)
 const key=[w,h,u,night,ctx.canvas.width].join()
 if(stamp!==key){
  stamp=key
  layer.width=ctx.canvas.width;layer.height=ctx.canvas.height
  const c=layer.getContext('2d')
  c.scale(layer.width/w,layer.height/h)
  c.translate(x,y);c.scale(s,s)
  const project=([a,b,d])=>[a+.26*d,-b+.29*d]
  function polygon(vertices,color){
   c.beginPath()
   for(const v of vertices)c.lineTo(...project(v))
   c.closePath();c.fillStyle=color;c.fill()
  }
  function disk(a,b,rx,ry,col,angle=0){
   c.beginPath();c.ellipse(a,b,rx,ry,angle,0,Math.PI*2);c.fillStyle=col;c.fill()
  }
  // Loft rounded horizontal profiles, back faces hidden by the top.
  function block(a,b,d,width,height,depth,r,colors){
   const ring=[]
   for(let j=0;j<4;j++)for(let i=0;i<=6;i++){
    const angle=Math.PI*(j+i/6)/2
    ring.push([a+(j===0||j===3?1:-1)*(width/2-r)+r*Math.cos(angle),b,
     d+(j<2?1:-1)*(depth/2-r)+r*Math.sin(angle)])
   }
   const top=ring.map(([x,y,z])=>[x,y+height,z])
   for(let i=0;i<ring.length;i++){
    const j=(i+1)%ring.length,dx=ring[j][0]-ring[i][0],dz=ring[j][2]-ring[i][2]
    if(dx+.26*dz<0)polygon([ring[i],ring[j],top[j],top[i]],dz>0?colors[2]:colors[1])
   }
   polygon(top,colors[0])
  }
  const wood=['#f6ce8a','#ab6543','#80483a'],cloth=['#88c3ae','#478c83','#346964']
  const velvet=['#aae0c5','#70af9f','#53988f'],gold=['#ffd580','#ef9849','#c17239']
  if(night){
   const glow=c.createRadialGradient(-12,-(h*.31/s+40),0,-12,-(h*.31/s+40),182)
   glow.addColorStop(0,'#ffd99176');glow.addColorStop(1,'#ffd99100')
   c.fillStyle=glow;c.fillRect(-195,-(h*.31/s+40)-182,366,364)
  }
  disk(0,4,125,23,'#5529271c')
  for(const a of [-88,88])for(const d of [-35,35])block(a,0,d,14,23,14,3,wood)
  block(0,17,0,214,21,98,14,cloth)
  block(0,33,-40,211,61,24,10,cloth)
  for(const a of [-45,45]){
   block(a,46,-28,89,50,22,10,velvet)
   disk(a-5,-78,3,3,'#509080')
   block(a,36,8,89,16,84,12,velvet)
  }
  for(const a of [-100,100])block(a,32,1,25,40,104,12,cloth)
  block(56,53,-6,39,34,21,10,gold)
  disk(55,-72,9,9,'#ffde8a')
  for(let i=0;i<5;i++){
   block(-64+i*6,16,50,6,37,2,1,i%2?gold:wood)
  }
  block(55,0,73,71,30,46,2,wood)
  block(55,30,73,75,5,50,2,gold)
  block(55,0,73,11,36,51,1,['#fff2b0','#ffe2a0','#ecce86'])
  // Floating shelf with books and trailing plant.
  const shelf=h*.31/s
  block(17,shelf,0,159,8,28,2,wood)
  for(let i=0;i<5;i++){
   const height=[37,47,45,33,40][i]
   block(-42+i*13,shelf+8,0,12,height,18,1,[gold,velvet,cloth,wood,gold][i])
   block(-42+i*13,shelf+15,0,12,3,19,1,wood)
  }
  block(58,shelf+8,0,35,27,22,8,gold)
  for(let i=0;i<10;i++)disk(58+24*Math.sin(i),-shelf-33-14*Math.cos(i),7,16,i%2?'#458679':'#679e60',i)
  for(let i=0;i<7;i++)disk(86+4*Math.sin(i),-shelf-21+i*8,5,8,'#458679',i%2?.6:-.6)
  if(night){
   c.globalCompositeOperation='source-atop'
   c.fillStyle='#25225258';c.fillRect(-200,-h/s,400,h*2/s)
   c.globalCompositeOperation='source-over'
   for(let i=0;i<9;i++){
    const a=17+(i-4)*18,b=-shelf+8+12*Math.cos((i-4)*.36)
    disk(a,b,6,7,'#ffd97838');disk(a,b,2.7,3.8,'#ffec9e')
   }
  }
 }
 ctx.drawImage(layer,0,0,w,h)
 const ws=Math.min(w/375,h/730,1.8)
 ctx.save();ctx.translate(w*.26,h*.325);ctx.scale(ws,ws)
 if(!night){
  const phase=time%9
  ctx.translate(-28+9*Math.sin(time*1.6),61-34*Math.max(0,Math.sin(phase*2))**3)
  ctx.fillStyle='#263f52'
  ctx.beginPath();ctx.ellipse(0,0,10,7,0,0,7);ctx.fill()
  ctx.beginPath();ctx.arc(7,-6,6,0,7);ctx.fill()
  ctx.fillStyle='#f9b743';ctx.beginPath();ctx.moveTo(12,-7);ctx.lineTo(19,-4);ctx.lineTo(11,-3);ctx.fill()
  ctx.fillStyle='#6797a9';ctx.beginPath();ctx.ellipse(-5,-1,10,4,.3+Math.sin(phase*15)*.6,0,7);ctx.fill()
  ctx.fillStyle='white';ctx.beginPath();ctx.arc(8,-7,1.4,0,7);ctx.fill()
 }
 ctx.restore()
}
