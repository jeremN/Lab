'use strict'
{ /* Filaire : deux calques identiques. Celui du dessus n'apparaît que dans un cercle ; au clic le cercle remplit le cadre, puis le masque s'inverse. */
const S=$('scene'),B=$('bascule')
let x=0,y=0,vx=0,vy=0,r=0,inverse=false,phase='',debut=0,touche=false,demande=0,R=0
const lisse=q=>q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2
const pose=()=>{S.style.setProperty('--x',x.toFixed(1)+'px');S.style.setProperty('--y',y.toFixed(1)+'px');S.style.setProperty('--r',r.toFixed(1)+'px')}
function image(t){
  demande=0;const L=S.clientWidth,H=S.clientHeight
  /* Tant que personne n'a touché, le cercle se promène seul. */
  if(!touche&&!calme.matches){vx=L*(.42+.3*Math.sin(t/1700));vy=H*(.42+.27*Math.sin(t/1130+1))}
  if(calme.matches){x=vx;y=vy}else{x+=(vx-x)*.16;y+=(vy-y)*.16}
  if(phase){
    const plein=Math.hypot(L,H)*2.1,q=calme.matches?1:Math.min(1,(t-debut)/(phase==='emplit'?900:650))
    if(phase==='emplit'){r=melange(R,plein,lisse(q));if(q===1){inverse=!inverse;S.classList.toggle('inverse',inverse);phase='renait';debut=t;r=0;etat()}}
    else{r=R*(1-Math.pow(1-q,3));if(q===1)phase=''}
  }else r=R
  pose()
  if(phase||!calme.matches&&(!touche||Math.abs(vx-x)+Math.abs(vy-y)>.3))lance()
}
const lance=()=>{if(!demande)demande=requestAnimationFrame(image)}
const etat=()=>{B.textContent=inverse?'Revenir au plan':'Révéler la page';$('dire').textContent=inverse?'La page est révélée':'Le plan est affiché'}
const bascule=()=>{if(phase)return;phase='emplit';debut=performance.now();lance()}
S.addEventListener('pointermove',e=>{touche=true;[vx,vy]=point(e);lance()})
let bas=null
S.addEventListener('pointerdown',e=>{touche=true;bas=[e.clientX,e.clientY];[vx,vy]=point(e);lance()})
S.addEventListener('click',e=>{if(!bas||Math.hypot(e.clientX-bas[0],e.clientY-bas[1])<8)bascule()})
B.onclick=bascule
/* Le mot en italique est dessiné tout petit, seuillé, puis agrandi pixel par pixel. */
function pixels(){
  for(const c of S.querySelectorAll('canvas')){
    const g=c.getContext('2d',{willReadFrequently:true}),h=30,mot=c.dataset.mot;g.font=`italic 500 ${h}px Georgia,"Times New Roman",serif`
    const l=Math.ceil(g.measureText(mot).width)+6,H=Math.round(h*1.4),p=Math.max(2,Math.round(6*devicePixelRatio/2));c.width=l;c.height=H
    g.font=`italic 500 ${h}px Georgia,"Times New Roman",serif`;g.fillText(mot,3,h)
    const d=g.getImageData(0,0,l,H).data,on=(i,j)=>i>=0&&j>=0&&i<l&&j<H&&d[(j*l+i)*4+3]>105
    c.width=l*p;c.height=H*p;c.style.width=(l/h)+'em';const plan=c.closest('.plan');g.fillStyle=plan?'#c4c4c4':'#171717'
    for(let j=0;j<H;j++)for(let i=0;i<l;i++)if(on(i,j)){
      if(!plan){g.fillRect(i*p,j*p,p,p);continue}
      if(!on(i-1,j))g.fillRect(i*p,j*p,1,p);if(!on(i+1,j))g.fillRect(i*p+p-1,j*p,1,p);if(!on(i,j-1))g.fillRect(i*p,j*p,p,1);if(!on(i,j+1))g.fillRect(i*p,j*p+p-1,p,1)}
  }
}
pixels()
surTaille(S,(l,h,neuf)=>{R=borne(l*.24,115,230);if(neuf){x=vx=l*.34;y=vy=h*.36}lance()})
}
