'use strict'
{ /* Bouclier : le titre existe en double, net et flou. Deux masques opposés suivent le bord du bouclier. */
const S=$('scene');let x=0,vers=0,demande=0
/* La même transformation déplace le bouclier et, par --x, les deux masques. */
const image=()=>{demande=0;x=calme.matches?vers:x+(vers-x)*.14;if(Math.abs(vers-x)<.1)x=vers;S.style.setProperty('--x',x.toFixed(1)+'px');if(x!==vers)demande=requestAnimationFrame(image)}
const va=v=>{const m=Math.max(40,S.clientWidth*.26);vers=borne(v,-m,m);$('place').value=Math.round(vers/m*100);if(!demande)demande=requestAnimationFrame(image)}
let tenu=null
S.addEventListener('pointerdown',e=>{if(e.target.closest('button,input'))return;tenu=e.clientX-vers;S.setPointerCapture(e.pointerId)})
S.addEventListener('pointermove',e=>{if(tenu!=null)va(e.clientX-tenu)})
for(const n of['pointerup','pointercancel'])S.addEventListener(n,()=>tenu=null)
$('place').addEventListener('input',e=>va(e.target.value/100*Math.max(40,S.clientWidth*.26)))
const rejoue=()=>{va(0);S.classList.remove('joue');S.offsetWidth;S.classList.add('joue')}
segment($('modes'),m=>{S.dataset.theme=m;rejoue()})
$('rejouer').onclick=rejoue
S.classList.add('joue')
}
