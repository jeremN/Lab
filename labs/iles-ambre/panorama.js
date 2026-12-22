// Paint the harbour once per tide. All brush positions are seeded by port.
function paintPort(canvas,v){
 const k=v.port,lush=v.coast[k],low=Archipel.ebb(v),lit=k===0&&v.relics===7
 let seed=501+k*871
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const g=canvas.getContext('2d',{willReadFrequently:true}),{sin,cos,PI}=Math
 const w=canvas.clientWidth,h=canvas.clientHeight
 if(!w||!h)return
 const ratio=Math.min(2,devicePixelRatio,Math.sqrt(2300000/(w*h)))
 const key=[w,h,ratio,k,lush,low,lit,v.mail,v.received].join('/')
 if(canvas.dataset.view===key)return
 canvas.width=w*ratio;canvas.height=h*ratio
 const scale=Math.min(canvas.width/526,canvas.height/486)
 g.setTransform(scale,0,0,scale,canvas.width/2-500*scale,canvas.height/2-245*scale)
 const half=canvas.width/scale/2,top=245-canvas.height/scale/2
 const fill=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 const stroke=(c,b,x,y,u,t)=>{g.strokeStyle=c;g.lineWidth=b;g.beginPath();g.moveTo(x,y);g.lineTo(u,t);g.stroke()}
 const poly=(c,...a)=>{g.fillStyle=c;g.beginPath();for(let j=0;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.closePath();g.fill()}
 const spot=(c,x,y,a,b,r=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,r,0,2*PI);g.fill()}
 function wash(a,b,...stops){
  const m=g.createLinearGradient(0,a,0,b)
  stops.forEach((s,i)=>m.addColorStop(i/(stops.length-1),s))
  return m
 }
 const water=low?355:336
 fill(wash(0,320,...(low?['#538998','#f1cb94','#ffebc5']:['#444765','#d78471','#ffc674'])),500-half,top,2*half,520-top*2)
 spot('#fff4bb',622,141,33,33)
 for(let i=0;i<180;i++){
  const x=500+(rng()-.5)*2*half,y=58+rng()*152
  spot('#ffefd037',x,y,rng()*83,1+rng()*6,-.054)
 }
 for(let j=0;j<4;j++){
  const col=['#cba998','#9d9790','#718689','#426c72'][j]
  for(let i=0;i<36;i++){
   const x=500-half+rng()*2*half,y=130+j*38+rng()*65
   poly(col,x-105,360,x-53,y+64,x-11,y+10,x+7,y,x+51,y+78,x+108,360)
   poly('#f7ce9826',x-11,y+10,x+7,y,x+1,y+38,x-25,y+76,x-52,y+114)
  }
  fill(wash(180+j*35,328+j*6,'#ffeabd00','#ffdc9e60'),500-half,120,half*2,240)
 }
 fill(wash(310,510,'#97b6a1','#357e81','#173e51'),500-half,310,half*2,Math.max(300,500-top))
 for(let i=0;i<1300;i++){
  const x=500-half+2*rng()*half,y=310+rng()*(215-top)
  stroke(Math.abs(x-622)<rng()*112?'#ffde8d93':'#dff4bd39',rng()*2,x,y,x+rng()*24,y+.4)
 }
 function bush(x,y,r,shade){
  const colors=shade?['#123f45','#285955','#497059','#889151']:['#35574b','#6c813d','#adb34f','#ead074']
  spot(colors[0],x,y,r,r*.79)
  for(let j=0;j<68;j++){
   const a=rng()*PI*2,t=Math.sqrt(rng()),u=r*t*cos(a),z=r*t*sin(a)
   spot(colors[Math.max(0,Math.min(3,Math.floor(1.38-(z+u*.36)/r*1.6+rng())))],x+u,y+.83*z,r*(.06+rng()*.19),r*.087,-.62+rng()*.6)
  }
 }
 function tree(x,y,h){
  stroke('#453734',h*.048,x,y,x+2,y-h)
  if(k===1){
   for(let j=0;j<17;j++){
    const d=h*(.04+j*.012),t=y-h+j*h*.042
    poly(j%3?'#1c4946':'#426354',x-d,t+d*.52,x,t-d*.7,x+d*.9,t+d*.37,x+1,t+d*.22)
   }
  }else for(let j=0;j<6;j++)bush(x+(rng()-.5)*h*.26,y-h*.47-j*h*.09,h*(.18-j*.016),j<4)
 }
 for(let j=0;j<66;j++){
  let x=190+620*rng()
  tree(x,318,36+rng()*93+Math.abs(x-550)*.19)
 }
 poly('#344947',132,317,242,265,321,269,430,210,542,237,688,260,805,292,871,water,130,water)
 for(let j=0;j<300;j++){
  const x=149+rng()*679,y=286+rng()*(water-284)
  spot(['#b58158','#79544a','#425253','#bb965f','#55634a'][j%5],x,y,4+rng()*18,rng()*8,-.4)
 }
 const roof=['#ab4932','#3f5e67','#31847d'][k]
 function house(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s)
  fill('#8b6045',-42,-77,70,78);fill('#ffe1a0',-14,-76,53,76)
  poly('#f0b976',-14,-74,9,-108,39,-74)
  fill('#573832',-37,-111,10,39);fill('#f5b477',-39,-111,14,4)
  for(let j=0;j<3;j++)fill('#563f39',-12,-70+j*25,48,3)
  for(let j=0;j<4;j++)fill('#604334',-15+j*17,-77,3,77)
  for(let j=0;j<3;j++)for(let m=0;m<2;m++){
   fill('#293f47',-10+j*17,-64+m*25,10,15)
   fill(low?'#f8cb73':'#ffb545',-9+j*17,-62+m*25,7,10)
   fill('#604334',-6+j*17,-63+m*25,1.4,12)
  }
  fill('#483139',6,-22,13,22)
  for(let j=0;j<3;j++)fill('#423339',-39+j*8,-52,5,14)
  poly('#4b3533',-53,-65,-18,-114,12,-114,47,-69,40,-66,10,-103,-14,-65)
  poly(roof,-53,-70,-18,-116,13,-116,-14,-70)
  for(let j=0;j<120;j++){
   const u=rng(),t=rng()
   const X=-50+33*u+(36-8*u)*t,Y=-72-42*u
   stroke(j%3?'#ffcd784e':'#40242e60',1.8,X,Y,X-3,Y+3.6)
  }
  stroke('#ffd881',3,-17,-115,12,-115)
  stroke('#efa557',3,12,-115,46,-70)
  if(k===2)for(let j=-1;j<3;j++)fill('#362e32',j*20-7,0,5,35)
  g.restore()
 }
 for(let i=0;i<8;i++)house(278+i*59,277+24*sin(i*1.34),.6+rng()*.4)
 const x=473
 if(k!==2){
  poly('#815343',x-36,281,x-19,123,x+20,123,x+37,281)
  poly('#ffe1a3',x-11,281,x-5,123,x+20,123,x+37,281)
  for(let j=0;j<6;j++)fill('#c08255',x-21-j*2,143+j*22,46+j*4,2)
  fill('#563736',x-33,121,66,8);fill('#ffd674',x-17,91,36,30)
  for(let i=-1;i<=1;i++)fill('#4a4140',x+i*17,91,3,30)
  poly(roof,x-32,93,x,65,x+32,93)
  stroke('#573a30',2,x,70,x,39);poly('#ce5736',x,40,x+32,47,x,53)
  if(k===1){
   g.save();g.translate(x,155);g.rotate(.48)
   for(let j=0;j<4;j++){
    g.rotate(PI/2);fill('#ffe7ad',4,-86,16,63);fill('#623f34',0,-93,4,94)
    for(let i=0;i<7;i++)fill('#926444',3,-84+i*9,17,1.6)
   }
   spot('#5c382c',0,0,10,10);g.restore()
  }
 }else{
  for(const z of [-1,1]){fill('#726451',x+z*46-9,127,18,151);fill('#d4a774',x+z*46-13,121,26,13)}
  g.strokeStyle='#a88e60';g.lineWidth=20;g.beginPath();g.arc(x,127,46,PI,2*PI);g.stroke()
  for(let j=0;j<8;j++)bush(x-38+j*9,90+9*sin(j),11,true)
 }
 for(let j=0;j<5;j++)house(292+j*103,321-13*(j%2),.98+rng()*.25)
 for(let j=0;j<29;j++)bush(227+512*rng(),309+rng()*13,8+14*rng(),j%2)
 for(let j=0;j<4*lush;j++)tree(240+j%2*481+rng()*45,323,65+rng()*92)
 for(let j=0;j<90*lush;j++){
  const u=186+rng()*620
  stroke(j%3?'#9ca345':'#eee287',1.8,u,water,u+rng()*8-4,water-rng()*(k===2?28:12))
 }
 // Reflect thin slices of the painted shore into the inlet.
 g.save();g.globalAlpha=.32
 const shore=document.createElement('canvas')
 shore.width=canvas.width;shore.height=Math.ceil(104*scale)
 const edge=g.getTransform().f+water*scale
 shore.getContext('2d',{willReadFrequently:true}).drawImage(canvas,0,shore.height-edge)
 for(let j=0;j<102;j+=2){
  const source=shore.height-(2+j)*scale
  if(source>=0)g.drawImage(shore,0,source,canvas.width,2*scale,500-half+sin(j*3)*6,water+j,2*half,2)
 }
 g.restore()
 for(let i=0;i<540;i++){
  const u=130+rng()*772,y=water+rng()*138
  stroke(i%2?'#ffdfa650':'#07445644',rng()*2,u,y,u+1+rng()*16,y+.3)
 }
 for(let i=0;i<22;i++){
  const u=374+i*9
  fill('#6d4937',u,350,8.5,8);fill('#ecac6c',u,349,8,2)
  if(i%5===0)fill('#473531',u,341,5,32)
 }
 for(let i=0;i<4;i++){
  const a=low?386+i*36:458+i*27
  if(low){
   stroke('#e3b479',2,a+3,335,a-11,347)
   stroke('#653927',2,a-8,333,a-13,350)
  }else{
   fill('#aa6137',a-12,336,13,13)
   fill('#f4bf72',a-12,341,13,2)
  }
  fill(['#d77431','#245876','#8e4043','#f3c171'][i],a,331,7,16)
  spot('#ffc981',a+3,328,4,5);fill('#584138',a-3,323,13,3)
  for(const d of [0,5])fill('#2f343d',a+d,346,2,4)
 }
 if(v.received&1<<k){
  stroke('#62473b',2,377,349,377,288)
  poly('#f7cf69',377,288,405,294,377,301)
 }
 g.save();g.translate(0,low?0:-17)
 poly('#49343a',557,392,673,389,650,408,577,406)
 stroke('#ffd789',3,558,394,670,391)
 fill('#553937',603,284,4,108)
 poly('#ffe2ac',610,293,657,374,610,381)
 poly('#cc623e',600,317,600,382,565,377)
 if(v.mail)for(let i=0;i<3;i++)if(v.mail&1<<i)fill('#e19d49',577+i*15,379,13,12)
 g.restore()
 if(lit){
  const light=g.createRadialGradient(x,106,0,x,106,118)
  light.addColorStop(0,'#fffada');light.addColorStop(.24,'#ffb428a8');light.addColorStop(1,'#ffdc5a00')
  fill(light,x-120,-14,240,240)
 }
 for(let i=0;i<(lush>=3?lush*2:0);i++){
  const a=553+rng()*129,b=68+rng()*68
  if(k===2)stroke('#fff7da',3,a-6,b,a+14,b+1)
  if(k===1)spot('#1b657f',a,b,5,3)
  stroke('#483d3a',1.8,a-6,b-3,a,b+1);stroke('#483d3a',1.8,a,b+1,a+8,b-4)
 }
 for(let i=0;i<6500;i++){
  const u=500-half+rng()*half*2,y=top+rng()*(490-2*top)
  stroke(i%2?'#fffbd71c':'#2f22241a',.6+rng(),u,y,u+7*rng(),y-3*rng())
 }
 canvas.dataset.view=key
}
