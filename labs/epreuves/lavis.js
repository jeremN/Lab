// Pigments stables dans le repère du modèle, également exportés en GLB.
function atelier(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function fibres(rune){
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d')
 canvas.width=512;canvas.height=1024
 const rand=atelier(rune?173:41)
 g.fillStyle='white';g.fillRect(0,0,512,1024)
 // Quatre peignes de traits effilés des racines aux pointes.
 for(let j=0;j<4;j++){
  g.save();g.translate(j*128,0)
  g.beginPath();g.rect(0,12,128,1012);g.clip()
  for(let i=0;i<122;i++){
   const x=rand()*128,y=rand()*420-200,w=.35+rand()**4*3.1
   const drift=rand()*8-4,base=y+450+rand()*635
   g.fillStyle=rand()<.37?'#2f101f83':'#78384a3b'
   g.beginPath();g.moveTo(x,y)
   g.bezierCurveTo(x+drift,y+180,x+drift*2,base-260,x,base)
   g.bezierCurveTo(x+drift*2+w,base-260,x+drift+w,y+180,x,y)
   g.fill()
  }
  for(let i=0;i<86;i++){
   const x=rand()*128,y=318+rand()*80+40*Math.cos(x*.084+j)
   g.fillStyle='#fffded8c'
   g.fillRect(x,y,rand()*3,15+rand()*87)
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
  // Lavis sous les mèches, plus marqué sous la frange de Rune.
  for(let i=0;i<14;i++){
   const t=i/13
   wash(.07+.56*t,(rune?.078:.196)+.047*Math.sin(10*t),.046,.18,rune?'#80303642':'#a44b2e31',.24)
  }
  g.restore()
 }
 wash(-.014,-.313,.039,.126,'#fffbd982')
 wash(0,-.459,.114,.046,'#ad3f36b0')
 wash(0,-.516,.066,.081,'#cf796062')
 wash(0,-.716,.122,.046,'#b34c4666')
 wash(-.019,-.79,.16,.069,'#fff4d95e')
 // Une sous-couche granuleuse unique évite le fourmillement à l'animation.
 const area=g.getImageData(0,0,1024,1024)
 for(let i=0;i<area.data.length;i+=4){
  const k=24*(rand()+rand()-1)
  for(let j=0;j<3;j++)area.data[i+j]+=k
 }
 g.putImageData(area,0,0)
 return paper
}
