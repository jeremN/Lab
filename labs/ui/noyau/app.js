'use strict'
{ /* Noyau : huit orbes séparées. Un même état les traverse toutes, chacune le joue avec son caractère. */
const NOMS={veille:'Veille',ecoute:'Écoute',reflexion:'Réflexion',outil:'Outil',accord:'Accord',parole:'Réponse',fini:'Fini',pause:'Pause',erreur:'Erreur'},O=[]
for(const[k,v]of Object.entries(orbe.orbes)){const a=document.createElement('a');a.href='../agent/index.html#'+k;a.dataset.k=k;a.setAttribute('aria-label',v.nom+', la brancher sur l’agent');a.innerHTML='<canvas aria-hidden="true"></canvas><span></span>';a.lastChild.textContent=v.nom;$('mur').append(a)
  const o=orbe(a.firstChild,{nom:k,nb:3000,etat:'reflexion',rayon:.4,tire:false});O.push(o);a.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')o.onde()});a.addEventListener('focus',()=>{if(a.matches(':focus-visible'))o.onde()})}
const barre=$('etats'),pastille=$('pastille'),place=()=>{const b=barre.querySelector('[aria-pressed=true]');pastille.style.cssText=`width:${b.offsetWidth}px;height:${b.offsetHeight}px;transform:translate(${b.offsetLeft}px,${b.offsetTop}px)`}
/* l'état se propage d'une orbe à la suivante */
let vague=[];const montre=()=>{const b=barre.querySelector('[aria-pressed=true]');barre.scrollTo({left:b.offsetLeft-barre.clientWidth/2+b.offsetWidth/2,behavior:calme.matches?'auto':'smooth'})}
segment(barre,e=>{place();montre();vague.forEach(clearTimeout);vague=O.map((o,i)=>setTimeout(()=>o.etat(e),calme.matches?0:i*55));$('dire').textContent=NOMS[e]})
surTaille(barre,()=>{place();montre()});document.fonts.ready.then(place)
}
