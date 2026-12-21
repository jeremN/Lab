'use strict'
function paintCity(s,buttons){
 const canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
 const W=canvas.clientWidth,H=canvas.clientHeight,k=Math.min(W/408,H/374),d=Math.min(devicePixelRatio,2)
 canvas.width=W*d;canvas.height=H*d
 c.setTransform(k*d,0,0,k*d,W*d/2,H*d/2)
 let seed=183
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const tau=2*Math.PI,point=(r,a)=>[r*Math.sin(a),-r*Math.cos(a)*.86]
 function poly(col,...v){
  c.fillStyle=col;c.beginPath();for(let j=0;j<v.length;j+=2)c.lineTo(v[j],v[j+1]);c.closePath();c.fill()
 }
 function arc(r,a,b,col,l){
  c.beginPath();c.ellipse(0,0,r,r*.86,0,a-Math.PI/2,b-Math.PI/2);c.strokeStyle=col;c.lineWidth=l;c.stroke()
 }
 function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00')
  c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
 }
 function house(x,y,w,h,lit,tower){
  const u=w*.5,b=y-h
  poly('#060c18aa',x-w,y,x+u,y+w,x+w*1.6,y,x,y-w)
  poly(lit?'#a56239':'#354359',x-u,b,x+u,b,x+u,y,x-u,y)
  poly(lit?'#523130':'#1c2638',x+u,b,x+w,b-w*.3,x+w,y-w*.3,x+u,y)
  poly(lit?'#de9853':'#637591',x-u-1,b,x,b-w*.7,x+u+1,b)
  poly(lit?'#87442c':'#3e4d66',x,b-w*.7,x+u,b-w,x+w+1,b-w*.3,x+u+1,b)
  for(let j=b+2;j<y-1;j+=4){
   c.fillStyle=lit?'#ffe096':'#10192d';c.fillRect(x-w*.32,j,w*.2,2);c.fillRect(x+w*.12,j,w*.2,2)
  }
  if(tower)poly('#f1bd72',x-1,b-w*.6,x,b-w*1.7,x+1,b-w*.6)
  if(lit)glow(x,b+3,w*1.1,'#ff912a65')
 }
 glow(0,0,330,'#5f799b99')
 for(let j=0;j<1750;j++){
  const [x,y]=point(139+rand()*380,rand()*tau),h=6+rand()*32
  poly(['#111b31','#18253c','#23314a','#0d1728'][j%4],x-h*.23,y,x,y-h,x+h*.23,y)
 }
 for(let i=0;i<95;i++)glow(...point(155+rand()*135,rand()*tau),20+rand()*85,'#6179ad24')
 for(let i=0;i<115;i++){
  const [x,y]=point(184+rand()*180,rand()*tau)
  c.fillStyle='#ffdda980';c.fillRect(x,y,1.3,1.3)
 }
 arc(95,0,tau,'#182233',119)
 const structures=[]
 s.wards.forEach((ward,i)=>{
  const a=i*tau/6,lit=ward.lit
  const [bx,by]=point(165,a)
  buttons[i].style.left=W/2+bx*k+'px';buttons[i].style.top=H/2+by*k+'px'
  arc(95,a-.5,a+.5,lit?'#644032':'#263149',99)
  for(const r of [47,88,132,142])arc(r,a-.5,a+.5,lit?'#dc995a':'#5c687e',1)
  arc(149,a-.48,a+.48,s.focus===i?'#ffe3a7':'#627088',s.focus===i?2.5:1)
  for(const r of [61,78,101,119,137]){
   const n=Math.floor(r/13)
   for(let j=0;j<n;j++){
    const [x,y]=point(r+rand()*4,a+((j+.5)/n-.5)*.85)
    const tower=j===Math.floor(n/2)&&r===101
    structures.push([x,y,tower?13:5+rand()*4,tower?(ward.shelter?33:22):5+rand()*10,lit,tower])
   }
  }
  for(let r=34;r<140;r+=7)glow(...point(r,a-.52),5,lit?'#ffbf68cc':'#708fbd66')
 })
 structures.sort((a,b)=>a[1]-b[1]).forEach(q=>house(...q))
 s.wards.forEach((w,i)=>{
  const a=i*tau/6
  glow(...point(94,a),67,w.lit?'#ff942952':'#030814c9')
  if(!w.lit)for(let j=0;j<22;j++)glow(...point(55+rand()*100,a+rand()-.5),35,'#0d09284d')
 })
 for(let j=0;j<5;j++)arc(36-j*5,0,tau,'#bb8351',1.8)
 glow(0,0,62,'#ff8b22ae')
 house(0,10,19,43,true,true)
 glow(0,-37,55,'#ffac29c9');glow(0,-37,19,'#fffaaeff')
 poly('#fff6ba',0,-66,6,-36,0,-22,-6,-36)
 for(let i=0;i<65;i++)glow(rand()*50-25,-rand()*84,1.6,'#ffe49cff')
}
