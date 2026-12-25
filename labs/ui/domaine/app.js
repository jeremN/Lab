'use strict'
{ /* Domaine : une fenêtre d'instructions, trois habillages. Chaque réponse est minuscule : une icône qui tourne, un mot qui change, une couleur qui glisse. */
const S=$('plateau'),A=$('avis8'),V=$('valide'),R=$('relance')
const ETATS={attente:['info','Une fois cette étape finie, touche « Valider le domaine ».','coche','Valider le domaine'],cherche:['rond','Recherche de ton enregistrement…','rond','Validation…'],valide:['cercle','Domaine validé. Tes enregistrements sont en place.','coche','Domaine validé']}
let etat='attente',attente=0,tours=0
const fondu=(e,flou=0)=>calme.matches||e.animate([{opacity:0,filter:`blur(${flou}px)`},{opacity:1,filter:'blur(0)'}],{duration:260,easing:'ease-out'})
const icone=(e,i)=>e.querySelector('use').setAttribute('href','#i-'+i)
function passe(n){if(n===etat)return;etat=n;S.dataset.etat=n;const[ia,ta,ib,tb]=ETATS[n],occupe=n!=='attente';icone(A,ia);$('motAvis8').textContent=ta;fondu($('motAvis8'));if(n!=='cherche')fondu(A.querySelector('svg'));icone(V,ib);$('motV').textContent=tb;fondu($('motV'));V.setAttribute('aria-disabled',occupe)}
V.onclick=()=>{if(etat!=='attente')return;passe('cherche');clearTimeout(attente);attente=setTimeout(()=>passe('valide'),2000)}
R.onclick=()=>{clearTimeout(attente);tours++;R.querySelector('svg').style.rotate=tours*360+'deg';passe('attente')}
/* ---- copier : l'icône devient une coche, puis revient ---- */
for(const b of document.querySelectorAll('.copie')){let t=0;const v=b.previousElementSibling
  const fait=()=>{clearTimeout(t);b.classList.add('fait');$('dire').textContent=v.textContent+' est copié';t=setTimeout(()=>b.classList.remove('fait'),1500)}
  const vieux=()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(v);s.removeAllRanges();s.addRange(r);const ok=document.execCommand('copy');if(ok){s.removeAllRanges();fait()}else $('dire').textContent='La copie est bloquée : le texte est sélectionné'}
  b.onclick=()=>navigator.clipboard?navigator.clipboard.writeText(v.textContent).then(fait,vieux):vieux()}
segment($('theme'),v=>S.dataset.theme=v)
}
