'use strict'
{ /* Glose : un bloc de code qu'on se fait expliquer. Un balayage lit les lignes, puis le texte arrive mot à mot, en se mettant au point. */
const S=$('plateau'),B=$('robot'),X=$('glose'),D=$('dedans8'),T=$('texte8'),C=$('code8')
const CODE=['{','  ...,','  "registres": {','    "@nacre": {','      "url": "https://nacre.example/api/composants/{style}/{nom}",','      "entetes": {','        "X-Cle-Licence": "${NACRE_CLE_LICENCE}"','      }','    }','  }','}']
const PHRASES=[['Ce bloc ajoute à ta configuration un registre privé nommé @nacre.',[2,3]],['Quand tu installes un composant, l’outil va le chercher à cette url, en remplaçant {style} et {nom}.',[4]],['Il joint ta clé de licence dans l’en-tête X-Cle-Licence.',[5,6]],['La clé vient de la variable NACRE_CLE_LICENCE : elle n’est donc jamais écrite dans le fichier.',[6]]]
const L=CODE.map(t=>{const d=document.createElement('div');d.textContent=t;C.append(d);return d})
let jeton=0,ouvert=false
const attend=ms=>new Promise(r=>setTimeout(r,ms)),haut=()=>X.style.height=ouvert?D.offsetHeight+'px':'0px'
const eclaire=(l,c='lu')=>L.forEach((d,i)=>d.classList.toggle(c,l.includes(i)))
function bascule(o){const moi=++jeton;ouvert=o;B.setAttribute('aria-expanded',o);B.setAttribute('aria-label',o?'Fermer l’explication':'Expliquer ce code');X.inert=!o;X.classList.toggle('vu',o);eclaire([]);eclaire([],'cite');if(o)explique(moi);else{S.classList.remove('pense');haut()}}
async function explique(moi){T.replaceChildren();S.classList.add('pense');haut();$('dire').textContent='Lecture du code'
  /* La bande couvre trois lignes et déborde des deux bouts : elle entre et sort en douceur. */
  if(!calme.matches){await attend(190);for(let i=0;i<CODE.length+3;i++){if(moi!==jeton)return;eclaire([i,i-1,i-2]);await attend(100)}}
  if(moi!==jeton)return;S.classList.remove('pense');eclaire([])
  const spans=PHRASES.map(([t,l],i)=>{const s=document.createElement('span');s.tabIndex=0;s.className='phrase';const c=()=>eclaire(l,'cite'),f=()=>eclaire([],'cite');s.onpointerenter=c;s.onpointerleave=e=>e.pointerType==='mouse'&&f();s.onfocus=c;s.onblur=f;s.onclick=c;T.append(s,' ');return[s,t.split(' ')]})
  if(calme.matches){for(const[s,m]of spans)s.textContent=m.join(' ');haut()}
  else for(const[s,m]of spans)for(let i=0;i<m.length;i++){if(moi!==jeton)return;const w=document.createElement('i');w.textContent=m[i];if(i)s.append(' ');s.append(w);haut();await attend(48)}
  $('dire').textContent='Explication prête : '+PHRASES.map(p=>p[0]).join(' ')}
B.onclick=()=>bascule(!ouvert)
$('ferme8').onclick=()=>{bascule(false);B.focus({preventScroll:true})}
S.addEventListener('keydown',e=>{if(e.key==='Escape'&&ouvert){bascule(false);B.focus({preventScroll:true})}})
let t=0;const K=$('copie8'),fait=()=>{clearTimeout(t);K.classList.add('fait');$('dire').textContent='Code copié';t=setTimeout(()=>K.classList.remove('fait'),1500)}
const vieux=()=>{const s=getSelection(),r=document.createRange();r.selectNodeContents(C);s.removeAllRanges();s.addRange(r);if(document.execCommand('copy')){s.removeAllRanges();fait()}else $('dire').textContent='La copie est bloquée : le code est sélectionné'}
K.onclick=()=>navigator.clipboard?navigator.clipboard.writeText(CODE.join('\n')).then(fait,vieux):vieux()
segment($('theme'),v=>{S.dataset.theme=v;haut()})
new ResizeObserver(haut).observe(D)
}
