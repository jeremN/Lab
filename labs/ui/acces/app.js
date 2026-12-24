'use strict'
{ /* Accès : une carte de qui atteint quoi. Le chemin rouge est ouvert à tous ; une règle le referme. */
const S=$('scene'),M=$('monde'),F=$('liens7'),NS='http://www.w3.org/2000/svg'
const P={form:[0,0],admin:[0,100],tous:[0,200],api:[326,26],base:[702,40]},L={form:200,admin:200,tous:200,api:206,base:166}
const REGLES=[['Tout le monde','Ouvert à tout internet'],['Personnes connectées','312 comptes'],['Administration','Toi seulement']]
let regle=0,choix=0,z=1,ox=0,oy=0,ouvert=true,tire=null,glisse=null,pret=false,ajuste=true
const el=k=>$('n-'+k)
/* Un lien arrive par la gauche ; si la carte visée est dessous, il en fait le tour et arrive par la droite. */
/* Chaque lien : départ, ancre, arrivée, ancre, étiquette. Les ancres sont lues dans la page. */
const LIENS=[['form','','api','creer','255 inscriptions'],['admin','','api','modifier','Tout'],['tous','','api','lire',''],['api','lire','base','','']]
const traits=LIENS.map(([a,,b,,mot],i)=>{const g=document.createElementNS(NS,'g'),mk=(n,c)=>{const e=document.createElementNS(NS,n);e.setAttribute('class',c);g.append(e);return e};const o={g,base:mk('path','fond7'),flux:mk('path','flux'),a:mk('circle','bout'),b:mk('circle','bout')};o.a.setAttribute('r',4);o.b.setAttribute('r',4);for(const p of[o.base,o.flux])p.setAttribute('pathLength',100);o.flux.style.animationDelay=-i*.7+'s';o.flux.style.setProperty('--i',i);g.style.setProperty('--i',i);F.append(g)
  if(mot){o.mot=document.createElement('span');o.mot.className='mot7';o.mot.textContent=mot;o.mot.style.setProperty('--i',i);M.append(o.mot)}return o})
const ancre=(k,quoi,droite)=>{const n=el(k),q=quoi&&n.querySelector(`[data-ancre=${quoi}]`),y=q?q.offsetTop+q.offsetHeight/2:Math.min(n.offsetHeight/2,28);return[P[k][0]+(droite?n.offsetWidth:0),P[k][1]+y]}
function trace(){
  for(const k in P)el(k).style.transform=`translate(${P[k][0]}px,${P[k][1]}px)`
  LIENS.forEach(([a,qa,b,qb],i)=>{const[x1,y1]=ancre(a,qa,true),dessous=P[b][0]<x1&&Math.abs(P[b][1]-P[a][1])>120,[x2,y2]=ancre(b,qb,dessous),t=traits[i],q=dessous?-1:1,c=dessous?52:Math.max(20,Math.abs(x2-x1)*.5),d=`M${x1+4} ${y1}C${x1+c} ${y1} ${x2-c*q} ${y2} ${x2-4*q} ${y2}`;t.base.setAttribute('d',d);t.flux.setAttribute('d',d)
    t.a.setAttribute('cx',x1);t.a.setAttribute('cy',y1);t.b.setAttribute('cx',x2);t.b.setAttribute('cy',y2);if(t.mot)t.mot.style.transform=`translate(${(x1+x2)/2}px,${(y1+y2)/2}px) translate(-50%,-50%)`})
}
function vue(){M.style.transform=`translate(${ox}px,${oy}px) scale(${z})`;S.style.backgroundPosition=`${ox}px ${oy}px`;S.style.backgroundSize=`${22*z}px ${22*z}px`;$('zoom').textContent=Math.round(z*100)+' %'}
function zoome(f,cx=S.clientWidth/2,cy=S.clientHeight/2){const a=z;z=borne(z*f,.35,2.2);ox=cx-(cx-ox)*z/a;oy=cy-(cy-oy)*z/a;ajuste=false;vue()}
function etat(){
  ouvert=regle===0;S.classList.toggle('sur',!ouvert);traits[2].g.classList.toggle('ouvert7',ouvert);traits[3].g.classList.toggle('ouvert7',ouvert);traits[2].g.classList.toggle('ferme',!ouvert)
  $('qui').textContent=REGLES[regle][0];$('etat').textContent=ouvert?'1 chemin ouvert':'✓ Aucun chemin ouvert';$('lectures').textContent=ouvert?'4 lectures cette semaine':'0 lecture depuis la règle'
}
/* ---------- la règle ---------- */
const menu=$('regle'),lire=el('api').querySelector('[data-ancre=lire]')
function montre(v){menu.hidden=!v;lire.setAttribute('aria-expanded',v);if(v){choix=regle;peint();const q=menu.querySelectorAll('[role=radio]')[choix];q.focus({preventScroll:true})}}
function peint(){menu.querySelectorAll('[role=radio]').forEach((b,i)=>{b.setAttribute('aria-checked',i===choix);b.tabIndex=i===choix?0:-1;b.querySelector('small').textContent=(i===regle?'Actuel · ':'')+REGLES[i][1].toLowerCase().replace(/^./,c=>i===regle?c:c.toUpperCase())});$('garde').disabled=choix===regle}
menu.addEventListener('click',e=>{const b=e.target.closest('[role=radio]');if(b){choix=[...menu.querySelectorAll('[role=radio]')].indexOf(b);peint()}})
const garde=()=>{if(choix===regle)return;regle=choix;montre(false);etat();$('dire').textContent=ouvert?'Le chemin est de nouveau ouvert':'Règle enregistrée, aucun chemin ouvert';lire.focus({preventScroll:true})}
$('garde').onclick=garde
menu.addEventListener('keydown',e=>{const d={ArrowDown:1,ArrowUp:-1}[e.key];if(d){e.preventDefault();choix=(choix+d+3)%3;peint();menu.querySelectorAll('[role=radio]')[choix].focus()}if(e.key==='Escape'){montre(false);lire.focus()}if(e.key==='Enter'&&choix!==regle&&e.target.closest('[role=radio]')){e.preventDefault();garde()}})
lire.onclick=()=>montre(menu.hidden)
/* ---------- déplacer, zoomer ---------- */
const doigts=new Map();let ecart=0
S.addEventListener('pointerdown',e=>{if(e.target.closest('#regle,.outils7'))return;const n=e.target.closest('.noeud7');doigts.set(e.pointerId,[e.clientX,e.clientY]);if(doigts.size===2){tire=glisse=null;return}
  if(n){if(e.target.closest('button'))return;tire=[n.id.slice(2),e.clientX,e.clientY];n.classList.add('tenu')}else{glisse=[e.clientX,e.clientY];if(!menu.hidden)montre(false)}S.setPointerCapture(e.pointerId)})
S.addEventListener('pointermove',e=>{if(!doigts.has(e.pointerId))return;doigts.set(e.pointerId,[e.clientX,e.clientY])
  if(doigts.size===2){const[a,b]=[...doigts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),r=S.getBoundingClientRect();if(ecart)zoome(d/ecart,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);ecart=d;return}
  if(tire){const[k,x,y]=tire;P[k][0]+=(e.clientX-x)/z;P[k][1]+=(e.clientY-y)/z;tire=[k,e.clientX,e.clientY];trace()}else if(glisse){ox+=e.clientX-glisse[0];oy+=e.clientY-glisse[1];glisse=[e.clientX,e.clientY];ajuste=false;vue()}})
for(const v of['pointerup','pointercancel'])S.addEventListener(v,e=>{doigts.delete(e.pointerId);ecart=0;if(tire)el(tire[0]).classList.remove('tenu');tire=glisse=null})
S.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();const r=S.getBoundingClientRect();zoome(Math.exp(-e.deltaY*.0022),e.clientX-r.left,e.clientY-r.top)},{passive:false})
for(const k in P)el(k).addEventListener('keydown',e=>{if(e.target!==el(k))return;const d={ArrowLeft:[-12,0],ArrowRight:[12,0],ArrowUp:[0,-12],ArrowDown:[0,12]}[e.key];if(d){e.preventDefault();P[k][0]+=d[0];P[k][1]+=d[1];trace()}})
$('zp').onclick=()=>zoome(1.16);$('zm').onclick=()=>zoome(1/1.16);$('zoom').onclick=()=>{ajuste=true;cadre()}
/* Sur un écran étroit la carte se lit de haut en bas : les cartes se rangent autrement. */
function cadre(){const l=S.clientWidth,h=S.clientHeight,etroit=l<560,l0=etroit?488:868,h0=etroit?600:380;if(!ajuste)return;z=Math.min((l-28)/l0,(h-150)/h0,1.16);ox=(l-l0*z)/2;oy=Math.max(84,(h-h0*z)/2);vue()}
surTaille(S,(l,h,premiere)=>{if(premiere&&l<560)Object.assign(P,{form:[0,0],admin:[0,86],tous:[0,172],api:[236,30],base:[276,330]});cadre();trace();if(!pret){pret=true;requestAnimationFrame(()=>S.classList.add('pret'))}})
document.fonts?.ready.then(trace);etat()
}
