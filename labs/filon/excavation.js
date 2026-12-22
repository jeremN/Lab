'use strict'
let cut=[]
function plotCut(e){
 const p=[round((e.clientX-w/2)/u+g.x),round((e.clientY-h/2)/u+g.y)]
 gridStroke(drag.last||p,p,(x,y)=>{
  if(near(x,y)>6||rock(x,y)<0)return
  // Include all rock between the emitter and this sample, in beam order.
  const steps=Math.max(1,Math.ceil(near(x,y)*4))
  for(let i=1;i<=steps;i++){
   const a=round(g.x+(x-g.x)*i/steps),b=round(g.y+(y-g.y)*i/steps)
   if(rock(a,b)>=0&&!drag.path.some(([j,k])=>j===a&&k===b))drag.path.push([a,b])
  }
 })
 drag.last=p
}
function drawCut(){
 const path=drag?.path||cut
 c.save()
 c.lineWidth=.035;c.strokeStyle='#8fead95a'
 c.setLineDash([.15,.17])
 c.beginPath();c.arc(0,0,6,0,tau);c.stroke()
 c.setLineDash([])
 c.textAlign='center';c.textBaseline='middle';c.font='bold .38px system-ui'
 for(const [i,[x,y]] of path.entries()){
  const a=x-g.x,b=y-g.y
  c.strokeStyle=i?'#90ffe6':'#ffce80';c.lineWidth=.054
  c.fillStyle='#061320a8';c.fillRect(a-.46,b-.46,.92,.92)
  c.strokeRect(a-.46,b-.46,.92,.92)
  c.fillStyle=c.strokeStyle;c.fillText(i+1,a,b)
 }
 c.restore()
}
