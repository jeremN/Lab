// Pigments stables dans le repère du modèle, également exportés en GLB.
function atelier(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
// Les valeurs sont calculées dans le repère du crâne. Les mèches voisines
// partagent une même lumière même si leurs normales pointent à l'opposé.
function hairTone(rune,x,y,z,seed,side,along,fine){
 const warm=rune?[98,55,72]:[255,196,129]
 const dark=rune?[31,24,44]:[119,65,48]
 const glint=rune?[225,138,152]:[255,243,191]
 const sat=x=>Math.min(1,Math.max(0,x))
 const key=.54+.21*y+.14*z-.14*x
 const shadow=.28*Math.max(0,along-.57)+.26*Math.max(0,-z)
 const ragged=.045*Math.sin(x*31+y*7)+.035*Math.sin(seed*48+side*7)
 const line=(rune?.39:.57)+.11*Math.sin(5*x)+ragged
 // Deux passages de brosse en quinconce, jusque dans le contre-jour de la nuque.
 const back=sat(-z*1.35)
 const wave=.12*Math.sin(4*x-2*y+z)+.055*Math.cos(8*z+3*x)
 const bloom=Math.exp(-(((y-line-back*wave)/(.135+.052*back))**2))
 const bounce=Math.exp(-(((y+.46+wave*1.7)/.24)**2))
 const band=bloom*(1-.41*back)+bounce*(.13+.14*back)
 const tint=sat(key-(rune?.05:.07)-shadow+.21*(seed-.5)-.054*side*side+.06*Math.sin(6*x+2*y))
 const flash=sat((.11+.72*band)*(.39+.61*seed)+.19*Math.max(0,-x-.19)+.085*back*(1+Math.sin(7*x+3*y)))
 const ink=fine?(seed<.23?.62:1.11):1
 return warm.map((w,j)=>{
  const wash=dark[j]+(w-dark[j])*tint
  const paint=wash+(glint[j]-wash)*flash
  return Math.round(255*Math.pow(sat(ink*paint/255),2.2))
 })
}
function fibres(rune){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=1024;canvas.height=1024
 const rand=atelier(rune?173:41)
 g.fillStyle='white';g.fillRect(0,0,1024,1024)
 for(let j=0;j<8;j++){
  g.save();g.translate(j*128,0)
  g.beginPath();g.rect(0,12,128,1012);g.clip()
  function brush(x,y,len,drift,w,c){
   g.fillStyle=c
   g.beginPath();g.moveTo(x,y)
   g.bezierCurveTo(x-drift,y+.23*len,x+drift,y+.75*len,x,y+len)
   g.bezierCurveTo(x+drift+w,y+.75*len,x-drift+w,y+.23*len,x,y)
   g.fill()
  }
  // Lavis de fond, ombres de recouvrement, plume et réserves.
  for(let i=0;i<18;i++)brush(rand()*115,rand()*680-240,520+rand()*780,rand()*22-11,rand()*23+7,'#723b5121')
  for(let i=0;i<48;i++){
   const k=rand()
   brush(rand()*129,rand()*970-220,210+rand()*830,rand()*17-8,1+rand()*3,k<.17?'#3f192996':'#78384a33')
  }
  for(const x of [3,118])brush(x,rand()*290-120,620+rand()*520,6,3+rand()*5,'#37162c93')
  for(let i=0;i<44;i++){
   const x=rand()*128,y=293+rand()*119+42*Math.cos(x*.084+j)
   brush(x,y,rand()*170,1,1+rand()*6,'#fff9e4ce')
  }
  g.restore()
 }
 const tex=new THREE.CanvasTexture(canvas)
 tex.colorSpace=THREE.SRGBColorSpace
 return tex
}

function pigments(rune){
 const paper=document.createElement('canvas'),g=paper.getContext('2d')
 paper.width=paper.height=1024
 const rand=atelier(rune?9:5)
 g.fillStyle=rune?'#ffe6d4':'#ffe0c4';g.fillRect(0,0,1024,1024)
 g.setTransform(480,0,0,-480,512,512)
 function wash(x,y,w,h,tint,angle=0){
  g.save();g.translate(x,y);g.rotate(angle);g.scale(w,h)
  const grad=g.createRadialGradient(0,0,0,0,0,1)
  grad.addColorStop(0,tint);grad.addColorStop(1,tint.slice(0,7)+'00')
  g.fillStyle=grad;g.fillRect(-1,-1,2,2);g.restore()
 }
 wash(0,-.31,.62,.65,'#fff2d88c')
 wash(0,.35,.92,.44,rune?'#72323a99':'#993e284b')
 for(const sign of [-1,1]){
  g.save();g.scale(sign,1)
  wash(.63,-.23,.28,.7,'#ac434437')
  wash(.34,-.065,.31,.16,'#9b393876',.14)
  wash(.32,-.24,.23,.077,'#ae534a72',.02)
  wash(.394,-.287,.237,.073,'#ffd9a8b2',.13)
  wash(.467,-.369,.24,.14,'#dc644d4a',.42)
  wash(.35,-.66,.35,.085,'#a545361d',.68)
  wash(.088,-.306,.059,.19,'#aa40365f',.22)
  wash(.083,-.418,.062,.04,'#fff2da9c')
  for(let i=0;i<120;i++){
   const x=.36+.2*(rand()+rand()-1),y=-.314+.114*(rand()+rand()-1)+.27*(x-.36)
   g.fillStyle=i%4?'#973e3029':'#ffe9c583'
   g.fillRect(x,y,.002+rand()*.005,.003+rand()*.005)
  }
  // Hachures près de la mandibule et touches transparentes sur les pommettes.
  for(let i=0;i<115;i++){
   const x=.09+.51*rand(),y=-1.05+1.68*x*x+.06*rand()
   g.strokeStyle=i%4?'#a6503428':'#69262333'
   g.lineWidth=.002+rand()*.003
   g.beginPath();g.moveTo(x,y);g.lineTo(x+.033,y+.065*rand());g.stroke()
  }
  for(let i=0;i<380;i++){
   const x=.369+.23*(rand()+rand()-1),y=-.3+.11*(rand()+rand()-1)+.21*(x-.35)
   g.fillStyle=i%3?'#ac49331b':'#ffe6b86e'
   g.beginPath();g.ellipse(x,y,.007+.021*rand(),.002+rand()*.004,.6,0,Math.PI*2);g.fill()
  }
  // Lavis sous les mèches, plus marqué sous la frange de Rune.
  for(let i=0;i<14;i++){
   const t=i/13
   wash(.07+.56*t,(rune?.078:.196)+.047*Math.sin(10*t),.046,.18,rune?'#80303642':'#a44b2e31',.24)
  }
  g.restore()
 }
 wash(-.014,rune?-.313:-.343,.039,.126,'#fffbd982')
 wash(0,rune?-.447:-.485,.114,.046,'#ad3f36b0')
 wash(0,-.516,.066,.081,'#cf796062')
 wash(0,rune?-.727:-.765,.122,.046,'#b34c4666')
 wash(-.019,-.79,.16,.069,'#fff4d95e')
 // Une sous-couche granuleuse unique évite le fourmillement à l'animation.
 const area=g.getImageData(0,0,1024,1024)
 for(let i=0;i<area.data.length;i+=4){
  const k=34*(rand()+rand()-1)
  for(let j=0;j<3;j++)area.data[i+j]+=k
 }
 g.putImageData(area,0,0)
 return paper
}
