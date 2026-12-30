// Les galons suivent le patron Blender jusque dans les poses et les exports.
function textile(rune,alt=false){
 const canvas=document.createElement('canvas')
 canvas.width=1024;canvas.height=512
 const g=canvas.getContext('2d')
 g.fillStyle=rune?(alt?'#315272':'#922932'):'#fff6e2'
 g.fillRect(0,0,1024,512)
 function stroke(d,c,w=1){
  g.lineWidth=w;g.strokeStyle=c;g.stroke(new Path2D(d))
 }
 let seed=42
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<14500;i++){
  const x=rand()*1024,y=rand()*512
  g.fillStyle=i%2?'#59203a14':'#fff3bb25'
  g.fillRect(x,y,rand()*3,rand()*11)
 }
 if(rune){
  for(let i=0;i<8;i++){
   g.save();g.translate(128*i,0)
   stroke('M38 0 Q88 310 0 512','#2d132638',19)
   stroke('M51 0 Q94 310 8 512','#ffac5729',10)
   stroke('M0 338 Q32 273 64 338 T128 338 M0 355 Q32 295 64 355 T128 355','#e4a95c',3)
   for(let j=0;j<4;j++){
    g.save();g.translate(16+32*j,393)
    stroke('M0 -34 L15 0 L0 33 L-15 0 Z M0 -22 Q17 1 0 19 Q-17 1 0 -22','#ffce7e',3)
    g.fillStyle='#ffe0a2';g.fillRect(-3,-6,6,12)
    g.restore()
   }
   for(let j=0;j<6;j++){
    g.save();g.translate(96,248);g.rotate(j*Math.PI/3)
    stroke('M0 0 Q-16 -23 0 -46 Q16 -23 0 0','#e1885385',2);g.restore()
   }
   g.restore()
  }
  for(const y of [431,444,495])stroke('M0 '+y+'h1024','#edac5a',5)
  for(const x of [22,34])stroke('M'+x+' 0v512','#eda957',6)
 }else{
  for(const x of [33,52,471,486,927]){
   stroke('M'+x+' 0v512','#8e553589',6)
   g.setLineDash([6,3]);stroke('M'+(x+6)+' 0v512','#fffefc',4);g.setLineDash([])
  }
  for(const y of [22,438,451,478]){
   stroke('M0 '+y+'h1024','#69372492',4)
   g.setLineDash([10,6]);stroke('M0 '+(y+5)+'h1024','#ffe2a6',3);g.setLineDash([])
  }
  for(let j=0;j<18;j++){
   const x=rand()*940,y=rand()*460
   stroke('M'+x+' '+y+' q46 -37 102 -30','#56242a30',8)
  }
 }
 // Réserve blanche pour les pièces hors patron.
 g.fillStyle='#fff';g.fillRect(0,0,24,24)
 const tex=new THREE.CanvasTexture(canvas)
 tex.colorSpace=THREE.SRGBColorSpace
 return tex
}
function patron(person,geometry,ao,raw){
 const n=geometry.attributes.position.count,uv=new Float32Array(2*n)
 const {rune}=person
 for(let i=0;i<n;i++){
  uv[i*2]=.01;uv[i*2+1]=.98
  if(!rune){
   const t=ao[5*n+2*i+1]/255
   if(t>.5){
    uv[i*2]=ao[5*n+2*i]/255
    uv[i*2+1]=1-(t-.519)/.46
   }
  }
 }
 if(rune){
  // Trois anneaux de tissu de 88 x 10 sommets (pèlerine, or, passepoil).
  const start=12080
  if(raw.getUint8(24+start*12+9)!==0xe7)throw Error('Patron de Rune incompatible')
  for(let j=0;j<880;j++){
   const i=start+j
   uv[i*2]=Math.min(j%88,88-j%88)/44
   uv[i*2+1]=1-Math.floor(j/88)/9
   geometry.attributes.color.array.fill(255,i*3,i*3+3)
  }
 }
 geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2))
 person.textiles=[textile(rune)]
}
// Les plis se resserrent au col et suivent les trois couches à l’identique.
function folds(p,v){
 if(!p.rune){
  // Cerclage existant de la veste, 40 sections de 8 sommets.
  for(let i=20644;i<20964;i++){
   v[3*i]+=.051
   v[3*i+1]-=.023
   v[3*i+2]+=.041
  }
  return v
 }
 for(let layer=0;layer<3;layer++)for(let j=0;j<880;j++){
  const i=3*(12080+880*layer+j),a=2*Math.PI*(j%88)/88
  const t=[0,.88,.765][layer]+[1,.081,.025][layer]*Math.floor(j/88)/9
  const d=(.019*Math.sin(a*16+1.6*t)+.014*Math.cos(a*11-.8*t))*Math.sin(t*2.7)
  v[i]+=d*Math.sin(a);v[i+1]-=d*Math.cos(a)
  v[i+2]+=.041*Math.sin(a*6+.5)*t
 }
 return v
}
