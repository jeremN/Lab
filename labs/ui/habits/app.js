'use strict'
{ /* Habits : un seul état (pile ouverte, version visée, version agrandie) et quatre feuilles de style qui l'habillent. Aucun style ne connaît les autres. */
const STYLES=[['affiche','Affiche'],['suisse','Suisse'],['machine','Machine'],['verre','Verre']]
/* x : place du cercle sur l'affiche, en pixels. La v3 défait la v2 : elle est identique à l'original. */
let suite=[{id:3,nom:'affiche_FINALE_v3.png',poids:'2,4 Mo',quand:'14:02',mot:'cercle 4 px à droite',x:0},{id:2,nom:'affiche_finale_v2_LA_VRAIE_ok_finale.png',poids:'2,4 Mo',quand:'11:47',mot:'cercle 4 px à gauche',x:-4},{id:1,nom:'affiche_finale.png',poids:'2,3 Mo',quand:'lundi',mot:'l’original',x:0,gris:true}]
let ouverte=false,actif=null,vue=null,mode='tous',ferme=0,neuve=null
const passe=[],mac=/Mac|iPhone|iPad/.test(navigator.platform||''),trouve=id=>suite.find(v=>v.id===id),T=$('tuiles')
const mini=(v,q='')=>`<span class="mini ${v.gris?'gris':''}" style="--dx:${v.x}">${q}<i></i><s></s><em>PNG</em></span>`
T.innerHTML=STYLES.map(([k,n])=>`<section class="tuile" data-h="${k}" aria-label="Habit ${n}"><div class="toile"><div class="boite"><ol class="pile"></ol><div class="pied"><button class="rest"><b class="nb"></b><span class="textr"><span>Versions</span><span></span></span></button><button class="defait" aria-label="Annuler la restauration">${mac?'⌘Z':'Ctrl Z'}</button></div></div></div><div class="grandeur"></div><span class="nomh" aria-hidden="true">${n}</span></section>`).join('')
const tuiles=[...T.children]
/* La version que le bouton du bas restaure : celle qu'on vise, sinon l'original. */
const visee=()=>actif&&actif!==suite[0].id?trouve(actif):suite[suite.length-1]
function rend(){for(const t of tuiles){const b=t.querySelector('.boite'),p=t.querySelector('.pile');b.classList.toggle('ouverte',ouverte);b.style.setProperty('--n',suite.length)
  const la=new Map([...p.children].filter(e=>!e.classList.contains('partie')).map(e=>[+e.dataset.id,e]))
  suite.forEach((v,i)=>{let e=la.get(v.id);la.delete(v.id);if(!e){e=document.createElement('li');e.className='version'+(v.id===neuve?' neuve':'');e.dataset.id=v.id;const q=v.nom.length-13
      e.innerHTML=`<button class="face">${mini(v)}<span class="mots"><span class="nomv"><span>${v.nom.slice(0,q)}</span><span>${v.nom.slice(q)}</span></span><span class="mono meta">${v.poids} · ${v.quand} · <b>T</b> toi</span><span class="mono delta">${v.gris?'':'Δ '}${v.mot}</span></span><span class="droitev"><span class="actuelle">ACTUELLE</span><span class="touchev"><kbd>espace</kbd>Aperçu</span><span class="grandv"><b>v${v.id}</b></span></span></button>`
      i?p.append(e):p.prepend(e);if(v.id===neuve){e.style.setProperty('--i',0);e.getBoundingClientRect();e.classList.remove('neuve')}}
    e.style.setProperty('--i',i);e.classList.toggle('actif',ouverte&&actif===v.id);const f=e.firstChild;f.tabIndex=i&&!ouverte?-1:0;f.setAttribute('aria-label',i||ouverte?`Voir ${v.nom} en grand, ${v.mot}${i?'':', version actuelle'}`:`Ouvrir les ${suite.length} versions`)})
  la.forEach(e=>{e.classList.add('partie');e.firstChild.tabIndex=-1;setTimeout(()=>e.remove(),260)})
  const r=t.querySelector('.rest'),d=t.querySelector('.defait');t.querySelector('.nb').textContent=suite.length;t.querySelector('.textr').lastChild.textContent=`Restaurer v${visee().id} ↗`;r.setAttribute('aria-label',ouverte?`Restaurer la version ${visee().id}`:`Ouvrir les ${suite.length} versions`);r.setAttribute('aria-expanded',ouverte);d.setAttribute('aria-disabled',!passe.length)
  const g=t.querySelector('.grandeur'),i=suite.findIndex(v=>v.id===vue),v=suite[i],av=suite[i+1];g.classList.toggle('la',!!v)
  if(v&&g.dataset.v!=v.id){g.dataset.v=v.id;const o=suite[suite.length-1];g.innerHTML=mini(v,av?`<q style="--dav:${av.x}"></q>`:'')+`<p>${v.nom}<small>${!av?'C’est de là que tout est parti.':v.x===o.x?'Le pointillé montre la version d’avant. Et celle-ci est… identique à l’original.':'Le pointillé montre la version d’avant.'}</small></p>`}
  if(!v)delete g.dataset.v}neuve=null}
const dis=s=>{$('dire').textContent=s}
function ouvre(v){clearTimeout(ferme);if(ouverte===v)return;ouverte=v;if(!v)actif=null;rend()}
function restaure(){const o=visee(),n=Math.max(...suite.map(v=>v.id))+1,de=o.x-suite[0].x;passe.push(suite);if(passe.length>20)passe.shift()
  suite=[{id:n,nom:`affiche_FINALE_v${n}${['_promis','_cette_fois','_ok','_vraiment'][n%4]}.png`,poids:o.poids,quand:'à l’instant',mot:de?`cercle ${Math.abs(de)} px à ${de>0?'droite':'gauche'}`:'aucun changement',x:o.x,gris:o.gris&&false},...suite].slice(0,4);neuve=n;actif=n;rend();dis(`Version ${o.id} restaurée. Elle devient la version ${n}.`)}
function defais(){if(!passe.length)return;suite=passe.pop();if(!trouve(actif))actif=null;if(!trouve(vue))vue=null;rend();dis('Restauration annulée.')}
function regarde(id){vue=id;rend();if(id)dis(trouve(id).nom+', '+trouve(id).mot)}
T.addEventListener('pointerover',e=>{if(e.pointerType==='touch')return;const b=e.target.closest('.boite');if(!b)return;ouvre(true);const v=e.target.closest('.version'),id=v?+v.dataset.id:actif;if(id!==actif){actif=id;rend()}})
T.addEventListener('pointerout',e=>{if(e.pointerType==='touch'||e.relatedTarget?.closest?.('.boite,.grandeur.la'))return;clearTimeout(ferme);ferme=setTimeout(()=>{if(!vue&&!T.querySelector('.boite :focus-visible'))ouvre(false)},260)})
T.addEventListener('focusin',e=>{const v=e.target.closest('.version');if(!e.target.matches(':focus-visible')||!e.target.closest('.boite'))return;ouvre(true);if(v){actif=+v.dataset.id;rend()}})
T.addEventListener('focusout',e=>{if(e.relatedTarget?.closest?.('.boite'))return;clearTimeout(ferme);ferme=setTimeout(()=>{if(!vue&&!T.querySelector('.boite:hover,.boite :focus-visible'))ouvre(false)},260)})
T.addEventListener('click',e=>{if(e.target.closest('.grandeur')){regarde(null);return}
  const v=e.target.closest('.version'),r=e.target.closest('.rest'),d=e.target.closest('.defait');if(d){defais();return}if(!ouverte&&(v||r)){ouvre(true);actif=suite[0].id;rend();return}
  if(v){const id=+v.dataset.id;actif=id;regarde(id)}else if(r)restaure()})
addEventListener('pointerdown',e=>{if(!vue&&ouverte&&!e.target.closest('.boite,.barreh'))ouvre(false)})
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&!e.shiftKey&&e.key.toLowerCase()==='z'){if(passe.length){e.preventDefault();defais()}return}
  if(e.key==='Escape'){if(vue)regarde(null);else ouvre(false);return}
  const hors=e.target===document.body,face=e.target.closest?.('.face');if(e.key===' '&&ouverte&&(vue||actif)&&(hors||face)){e.preventDefault();if(!e.repeat)regarde(vue?null:actif);return}
  if((e.key==='ArrowDown'||e.key==='ArrowUp')&&ouverte&&(hors||face)){e.preventDefault();const i=borne(suite.findIndex(v=>v.id===actif)+(e.key==='ArrowDown'?1:-1),0,suite.length-1);actif=suite[i].id;if(vue)vue=actif;rend();if(face)face.closest('.pile').querySelector(`[data-id="${actif}"] .face`).focus()}})
/* espace déclenche aussi un clic sur le bouton visé : on garde un seul des deux. */
addEventListener('keyup',e=>{if(e.key===' '&&e.target.closest?.('.face'))e.preventDefault()})
let px=innerWidth/2,py=200;addEventListener('pointerdown',e=>{px=e.clientX;py=e.clientY},true)
function habille(m){const va=()=>{mode=m;if(m==='tous')delete T.dataset.un;else T.dataset.un=m;tuiles.forEach(t=>t.classList.toggle('la',t.dataset.h===m))}
  if(!document.startViewTransition||calme.matches){va();return}
  const r=Math.hypot(Math.max(px,innerWidth-px),Math.max(py,innerHeight-py));document.startViewTransition(va).ready.then(()=>document.documentElement.animate({clipPath:[`circle(0 at ${px}px ${py}px)`,`circle(${r}px at ${px}px ${py}px)`]},{duration:620,easing:'cubic-bezier(.5,0,.2,1)',pseudoElement:'::view-transition-new(root)'})).catch(()=>{})}
segment($('choix'),habille)
rend()
if(innerWidth<760){const b=$('choix').querySelector('[value=affiche]');for(const o of $('choix').children)o.setAttribute('aria-pressed',o===b);T.dataset.un='affiche';tuiles[0].classList.add('la');mode='affiche'}
}
