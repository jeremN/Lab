'use strict'
{ /* Modes : une trame de points suit le pointeur et traverse la barre quand le mode change. */
const MODES={recherche:['Recherche','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'],auto:['Automatisation','M4 5h7v5H4zM13 14h7v5h-7zM7.5 10v6.5H13'],creation:['Création','M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z']}
const svg=k=>`<svg viewBox="0 0 24 24"><path d="${MODES[k][1]}"/></svg>`
let mode='auto',ouvert=false,retour=0
const c=$('trame'),x=c.getContext('2d'),PAS=4,B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
let L=0,H=0,C=0,R=0,E,demande=0,vague=null,pt=null
function tour(t){
  demande=0;let vif=false
  if(pt){const[px,py]=pt,r=62;for(let j=0;j<R;j++)for(let i=0;i<C;i++){const d=Math.hypot(i*PAS-px,(j*PAS-py)*1.25);if(d<r)E[j*C+i]=Math.max(E[j*C+i],(1-d/r)**1.3)}pt=null}
  if(vague!=null){const f=(t-vague)/900*(L+260)-130;if(f>L+130)vague=null;else{vif=true;for(let j=0;j<Math.min(R,14);j++)for(let i=0;i<C;i++){const d=Math.abs(i*PAS-f)/120;if(d<1)E[j*C+i]=Math.max(E[j*C+i],(1-d)*.95)}}}
  x.setTransform(c.width/L,0,0,c.width/L,0,0);x.clearRect(0,0,L,H)
  for(let j=0;j<R;j++)for(let i=0;i<C;i++){const k=j*C+i;let e=E[k];if(e<.02)continue
    E[k]=e*.93;vif=true
    const s=(B[(j%4)*4+i%4]+.5)/16;if(e>s*.9){x.globalAlpha=Math.min(1,.12+e*e*1.1);x.fillStyle='#fff';x.fillRect(i*PAS,j*PAS,1.6,1.6)}}
  if(vif)demande=requestAnimationFrame(tour)
}
const reveille=()=>{if(!demande)demande=requestAnimationFrame(tour)}
surTaille($('boite'),(l,h)=>{L=l;H=h;const d=Math.min(devicePixelRatio||1,3);c.width=l*d;c.height=h*d;C=Math.ceil(l/PAS);R=Math.ceil(h/PAS);E=new Float32Array(C*R)})
$('boite').addEventListener('pointermove',e=>{if(calme.matches)return;const r=$('boite').getBoundingClientRect();pt=[e.clientX-r.left,e.clientY-r.top];reveille()})
function dis(t){const e=$('lieu');e.textContent=t;e.style.animation='none';e.offsetWidth;e.style.animation=''}
function menu(o,focus){ouvert=o;$('menu').hidden=!o;$('mode').setAttribute('aria-expanded',o);if(o)$('menu').querySelector('[aria-checked=true]').focus();else if(focus)$('mode').focus()}
function affiche(){$('mode').innerHTML=svg(mode)+'<span>'+MODES[mode][0]+'</span><svg viewBox="0 0 24 24"><path d="M7 10l5 5 5-5"/></svg>'
  $('menu').innerHTML=Object.keys(MODES).map(k=>`<button role="menuitemradio" aria-checked="${k===mode}" value="${k}">${svg(k)}<span>${MODES[k][0]}</span><em>✓</em></button>`).join('')}
$('mode').onclick=()=>menu(!ouvert)
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const neuf=b.value!==mode;mode=b.value;affiche();menu(false,true)
  if(!neuf)return;dis('Passage en mode '+MODES[mode][0].toLowerCase());if(!calme.matches){vague=performance.now();reveille()}
  clearTimeout(retour);retour=setTimeout(()=>dis('Dans l’espace de travail'),2400)})
$('menu').addEventListener('keydown',e=>{const l=[...$('menu').children],d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){l[(l.indexOf(document.activeElement)+d+3)%3].focus();e.preventDefault()}if(e.key==='Escape')menu(false,true);if(e.key==='Tab')menu(false)})
addEventListener('pointerdown',e=>{if(ouvert&&!e.target.closest('#menu,#mode'))menu(false)})
$('plus').onclick=()=>{$('piece').hidden=!$('piece').hidden;$('plus').setAttribute('aria-pressed',!$('piece').hidden)}
affiche()
}
