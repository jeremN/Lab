let night=location.hash==='#veillee'
if(!location.hash)try{night=localStorage.getItem('ambre-style')==='veillee'}catch{}
const lanterns=[]
function styleUI(){
 document.body.classList.toggle('night',night)
 const toggle=$('#style')
 toggle.textContent=night?'☀':'☾'
 toggle.title=night?'Retrouver le lac au couchant':'Essayer Veillée'
 toggle.setAttribute('aria-label',toggle.title)
}
function changeStyle(){
 night=!night
 try{localStorage.setItem('ambre-style',night?'veillee':'lac')}catch{}
 history.replaceState(null,'',night?'#veillee':'#lac')
 styleUI();resize()
}
function shape(color,...pts){
 c.beginPath()
 for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1])
 c.closePath();c.fillStyle=color;c.fill()
}
function nightIsland(){
 const mid=W/2
 const sky=c.createRadialGradient(mid,Y,34,mid,Y,Math.max(W,H)*.65)
 sky.addColorStop(0,'#546078');sky.addColorStop(.52,'#29374d');sky.addColorStop(1,'#141e30')
 c.fillStyle=sky;c.fillRect(0,0,W,H)
 for(let i=0;i<160;i++){
  c.save();c.translate(R(W),R(H));c.scale(1,.23);flare(0,0,45+R(120),'#a6bfe4',.038);c.restore()
 }
 c.save();c.translate(mid,Y+30);c.scale(1,.46);shadow(0,0,220);c.restore()
 for(const t of tiles){
  const [x,y]=pos(t)
  for(const s of [-1,1]){
   const neighbor=s===1?tile(t.x+1,t.y):tile(t.x,t.y+1)
   const depth=neighbor?(t.z-neighbor.z)*10:26+t.z*10
   if(depth<=0)continue
   c.save();c.translate(x,y+12);c.transform(s,-.48,0,1,0,0)
   rect(0,-1,25,depth+1,s>0?'#192039':'#30354a')
   for(let j=0;j<25;j++){
    const len=3+R(depth*.85)
    shape(['#627777','#525966','#232939','#839185','#353b49'][R(5)],j,0,j+2,0,j,len)
    rect(j,0,1,1+R(6),['#3b5a44','#596539','#7a884c'][R(3)])
   }
   const mist=c.createLinearGradient(0,0,0,depth+2)
   mist.addColorStop(0,'#15223700');mist.addColorStop(.65,'#1c2a43aa');mist.addColorStop(1,'#465572')
   c.fillStyle=mist;c.fillRect(0,0,25,depth+2);c.restore()
  }
  rhombus(x,y,25.9,['#424e31','#4c5736','#465533','#556038'][R(4)],'#a5b88a55',.5)
  for(let j=0;j<140;j++){
   const a=rand()-.5,b=rand()-.5
   rect(x+24*(a-b),y+11*(a+b),rand()*1.7,.6,['#93a64654','#17292352','#c6bd7450'][R(3)])
  }
  if(t.prop||R(4)===1)for(let j=0;j<7;j++){
   const a=R(18)-9,b=R(9)-4
   rect(x+a,y+b,1,2,'#293721');rect(x+a,y+b-1,1,1,j%2?'#f9d682':'#ccd3ac')
  }
 }
 for(const t of tiles)if(t.prop){
  const [x,y]=pos(t)
  shadow(x+4,y,25)
  if(t.prop!=='tree')flare(x,y,44,'#ffa32c',.66)
 }
}
function paper(x,y,p=1){
 c.save();c.translate(x,y);c.scale(p,p)
 rect(-3,-8,6,9,'#5e301d');rect(-3,-7,6,6,'#ed862f')
 rect(-2,-6,4,5,'#ffe58b');rect(-1,-5,2,4,'#fffada')
 line(-3,-8,2,-8,'#3b2b21');line(-2,-1,2,-1,'#a04e1c')
 c.restore()
}
function hamlet(t){
 const [x,y]=pos(t)
 c.save();c.translate(x,y)
 if(t.prop==='tree'){
  for(const a of [-10,9,0]){
   const h=a?16:27
   rect(a-1,-h,3,h,'#332821')
   for(let j=0;j<38;j++){
    const u=R(18)-9,v=R(13)-7
    oval(a+u,-h+v,3+R(4),3,['#182c27','#344230','#475633','#69753e'][R(3)+(v<0?1:0)])
    rect(a+u-2,-h+v-3,3,1,'#a0a85377')
   }
  }
 }else if(t.prop==='gem'){
  rect(-1,-17,2,18,'#341d18');rect(-6,-18,13,2,'#4e331c')
  paper(4,-8);paper(-4,-6,.76)
 }else{
  const roof=t.prop==='flag'?'#524032':'#2e3735'
  shape('#352320',-15,-16,3,-9,3,6,-15,-2)
  shape('#69402b',3,-9,16,-16,16,-2,3,6)
  for(let i=0;i<4;i++){
   const a=-13+i*4
   rect(a,-12+i*1.6,3,6,i===1?'#ffe89a':'#d18a3d')
   rect(5+i*3,-7-i*1.5,2,7,'#ffcb64')
  }
  for(const h of t.prop==='flag'?[0,-9]:[0]){
   c.save();c.translate(0,h);if(h)c.scale(.77,.85)
   shape('#1d2121',-21,-18,-3,-29,21,-19,3,-7)
   shape(roof,-21,-19,-5,-28,12,-21,3,-9)
   for(let j=0;j<9;j++)line(-18+j*2.6,-18+j*1.1,-5+j*1.9,-27+j*.8,'#97845770')
   line(-20,-18,3,-8,'#ae7543');line(3,-8,19,-18,'#9b6239')
   line(-6,-28,12,-21,'#c59550',2);c.restore()
  }
  paper(-13,-3,.68)
 }
 c.restore()
}
function festival(now){
 if(reduceMotion.matches)now=0
 for(const t of tiles)if(t.prop&&t.prop!=='tree'){
  const [x,y]=pos(t)
  flare(x,y-7,25,'#ff9e26',.45+.06*Math.sin(now*.004+x))
 }
 for(let j=0;j<48;j++){
  const a=j*7.319,b=j*13.4
  const x=W/2+Math.cos(a)*163+Math.cos(now*.0005+b)*6
  const y=Y+Math.sin(b)*106+Math.cos(now*.0006+a)*8
  const f=.5+.5*Math.sin(now*.002+a)
  if(j%3===0)flare(x,y,5,'#fecd47',f*.6)
  rect(x,y,1,1,'rgba(255,235,156,'+f+')')
 }
 if(reduceMotion.matches)return
 for(let j=lanterns.length-1;j>=0;j--){
  const l=lanterns[j],p=(now-l.born)/3300
  if(p>1){lanterns.splice(j,1);continue}
  const [a,b]=pos(l.tile),x=a+Math.sin(p*5+j)*9,y=b-20-p*120
  flare(x,y,24,'#ff9328',.8*(1-p));paper(x,y,1-p*.9)
 }
}
