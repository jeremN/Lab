'use strict'
{ /* Envoi : on lève le bouton, l'aurore monte avec lui ; au-delà du seuil, lâcher envoie. */
const T=$('ecran'),B=$('leve'),MAX=112,SEUIL=.62
let y=0,v=0,tenu=null,phase='pret',demande=0,avant=0,minuteurs=[]
const pose=()=>{const p=borne(y/MAX,0,1.15);T.style.setProperty('--y',-y.toFixed(1)+'px');T.style.setProperty('--p',p.toFixed(3));const pret=p>=SEUIL;if(T.classList.contains('arme')!==pret){T.classList.toggle('arme',pret);$('mot').textContent=pret?'Lâche pour payer':'Lève pour payer'}}
function image(t){demande=0;const dt=Math.min(.032,(t-avant)/1000);avant=t;v+=(-y*260-v*21)*dt;y+=v*dt;if(Math.abs(y)<.2&&Math.abs(v)<4){y=v=0;pose();return}pose();demande=requestAnimationFrame(image)}
const retombe=()=>{if(calme.matches){y=0;pose();return}avant=performance.now();if(!demande)demande=requestAnimationFrame(image)}
const plus=(ms,f)=>minuteurs.push(setTimeout(f,calme.matches?Math.min(ms,ms>3000?900:0):ms))
function envoie(){
  if(phase!=='pret')return;phase='envoi';cancelAnimationFrame(demande);demande=0;T.classList.add('part');B.disabled=true;$('dire').textContent='Envoi de 1 850 euros à Camille'
  plus(620,()=>{y=v=0;pose();T.classList.add('envoi')})
  plus(3500,()=>{T.classList.add('recu');T.classList.remove('envoi');$('dire').textContent='1 850 euros payés à Camille Aubry'
    const t0=performance.now(),compte=t=>{const q=calme.matches?1:borne((t-t0)/1100,0,1),e=1-Math.pow(1-q,4);$('total').textContent=nombre(Math.round(1850*e));if(q<1)requestAnimationFrame(compte)};requestAnimationFrame(compte)})
  plus(4700,()=>{phase='fini';$('fini').disabled=false;if(document.activeElement===document.body)$('fini').focus({preventScroll:true})})
}
function remet(){minuteurs.forEach(clearTimeout);minuteurs=[];T.classList.add('retour');T.classList.remove('part','envoi','recu');y=v=0;pose();phase='pret';B.disabled=false;$('fini').disabled=true;setTimeout(()=>T.classList.remove('retour'),450);B.focus({preventScroll:true})}
B.addEventListener('pointerdown',e=>{if(phase!=='pret')return;cancelAnimationFrame(demande);demande=0;v=0;tenu=e.clientY+y;B.setPointerCapture(e.pointerId);T.classList.add('tenu')})
B.addEventListener('pointermove',e=>{if(tenu==null)return;const d=tenu-e.clientY;y=d<0?d*.15:d>MAX?MAX+(d-MAX)*.2:d;pose()})
const lache=e=>{if(tenu==null)return;tenu=null;T.classList.remove('tenu');if(e.type==='pointerup'&&y/MAX>=SEUIL)envoie();else retombe()}
B.addEventListener('pointerup',lache);B.addEventListener('pointercancel',lache)
/* Au clavier, Entrée lève le bouton puis envoie. Un simple toucher ne paie pas : il montre le geste. */
B.addEventListener('click',e=>{if(phase!=='pret')return;if(e.detail===0){let q=0;const monte=()=>{q+=.06;y=MAX*.8*Math.min(1,q);pose();if(q<1&&!calme.matches)requestAnimationFrame(monte);else envoie()};monte()}else if(y<8){v=520;retombe()}})
$('fini').onclick=remet;pose()
}
