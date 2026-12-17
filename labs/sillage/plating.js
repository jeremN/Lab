// One linear atlas for the deck and flanks. R modulates the alloy and
// roughness, G marks lacquer, B masks the stencilled lettering.
export function plating(T){
 const canvas=document.createElement('canvas')
 canvas.width=1536;canvas.height=768
 const c=canvas.getContext('2d')
 let seed=246
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(x,y,w,h,r)=>{c.fillStyle='rgb('+r+',0,0)';c.fillRect(x,y,w,h)}
 rect(0,0,1536,768,128)
 for(let row=0;row<26;row++){
  const y=row*30
  for(let x=-46;x<1536;){
   const w=Math.round(28+rand()*120)
   rect(x,y,w,30,103+rand()*47)
   rect(x,y,w,1,77);rect(x,y,1,30,47)
   rect(x+1,y+1,1,28,193)
   for(let j=0;j<4;j++)rect(x+3,y+3+j*7,1.3,1.3,48)
   if(rand()<.18){
    rect(x+7,y+6,21,17,64)
    rect(x+8,y+7,19,15,145)
    for(let i=0;i<5;i++)rect(x+11,y+9+i*2.7,12,1.2,45)
   }
   x+=w
  }
 }
 for(let i=0;i<7800;i++)rect(rand()*1536,rand()*768,rand()*22,.55,rand()*255)
 for(const [x,y,w] of [[568,54,32],[478,311,15],[1043,73,11],[575,530,24],[1072,541,17]]){
  c.fillStyle='#82ef00';c.fillRect(x,y,w,58);c.fillRect(x+w+5,y,4,58)
  for(let j=0;j<7;j++)rect(x+3,y+5+j*8,6,2,43)
 }
 c.fillStyle='#8000ff'
 c.font='900 25px monospace'
 c.fillText('R–17',655,87)
 c.font='bold 11px monospace'
 c.fillText('REMPART',655,100)
 c.fillText('R-17',690,578)
 c.fillText('DANGER',309,319)
 c.font='bold 8px monospace'
 for(let i=0;i<6;i++)c.fillText('0'+(i+1),262+155*i,122)
 const tex=new T.CanvasTexture(canvas)
 tex.flipY=false
 tex.anisotropy=4
 return tex
}
