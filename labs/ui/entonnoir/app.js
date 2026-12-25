'use strict'
{ /* Entonnoir : trois bandes emboîtées, de la visite à l'abonnement. Un seul ressort porte la ligne et la bulle, pour qu'elles arrivent ensemble. */
const NOMS=['Visite','Inscription','Première note','Collègue invité','Abonné'],SERIES=['Tout le monde','Par une note partagée','Par un collègue'],N=5
const MOIS8={octobre:[[17200,5850,3960,1380,500],[5160,2460,1820,790,290],[1380,960,820,430,205]],novembre:[[18600,7070,5210,2050,780],[6510,3390,2810,1390,582],[1860,1340,1190,740,371]]}
const Z=$('zone8'),SVG=$('trace8'),B=$('bulle8'),D=$('corps8'),bandes=[...SVG.querySelectorAll('.bande')],blancs=$('blancs8'),gris=$('gris8')
let mois='novembre',L=0,H=0,actif=-1,demande=0,avant=0,depuis=0
const part=(a,b)=>{const v=a/b*100;return nombre(v,v<10&&Math.round(v*10)%10?1:0)+' %'}
/* Chaque bande est rapportée à la première étape du mois : on compare des parts, pas des volumes. */
const rapport=m=>MOIS8[m].map(s=>s.map(v=>v/MOIS8[m][0][0]))
let val=rapport(mois),de=val,vers=val,lx=0,vx=0,bx=0,vb=0
const cx=i=>(i+.5)*L/N
/* Plat autour de l'étape, puis une pente douce jusqu'à la suivante. */
function chemin(s){const p=L/N,h=s.map(v=>Math.max(v*H/2,.8)),y=H/2;let a=`M0 ${y-h[0]}`,b='';for(let i=0;i<N;i++){const x=cx(i)+p*.26,z=cx(i)+p*.76,m=(x+z)/2;if(i<N-1)a+=`H${x}C${m} ${y-h[i]} ${m} ${y-h[i+1]} ${z} ${y-h[i+1]}`}a+=`H${L}V${y+h[N-1]}`;for(let i=N-2;i>=0;i--){const x=cx(i)+p*.26,z=cx(i)+p*.76,m=(x+z)/2;b+=`H${z}C${m} ${y+h[i+1]} ${m} ${y+h[i]} ${x} ${y+h[i]}`}return a+b+'H0Z'}
/* Demi-hauteur de la grande bande en x, pour couper la ligne au bon endroit. */
function demi(x){const p=L/N,s=val[0],i=borne(Math.floor(x/p-.5),0,N-2),u=borne((x-cx(i))/p,0,1),q=borne((u-.26)/.5,0,1);let a=0,b=1;for(let k=0;k<14;k++){const t=(a+b)/2,X=1.5*t*(1-t)*(1-t)+1.5*t*t*(1-t)+t*t*t;X<q?a=t:b=t}const t=(a+b)/2;return melange(s[i],s[i+1],t*t*(3-2*t))*H/2}
function dessine(){if(!L)return;val.forEach((s,k)=>bandes[k].setAttribute('d',chemin(s)));let a='',b='';for(let i=0;i<N;i++){const x=cx(i),h=val[0][i]*H/2+2;a+=`M${x} 0V${H/2-h}M${x} ${H/2+h}V${H}`;b+=`M${x} ${H/2-h}V${H/2+h}`}gris.setAttribute('d',a);blancs.setAttribute('d',b)
  const h=demi(lx)+2;$('ligneN').setAttribute('d',`M${lx} 0V${H/2-h}M${lx} ${H/2+h}V${H}`);$('ligneB').setAttribute('d',`M${lx} ${H/2-h}V${H/2+h}`);B.style.transform=`translate(${bx}px,-50%)`}
/* ---- la bulle ---- */
function remplit(i){const m=MOIS8[mois],t=m[0],r=(a,b,c)=>`<div>${c!==undefined?`<i class="s${c}"></i>`:''}<span>${a}</span><b>${b}</b></div>`;D.innerHTML=`<strong>${NOMS[i]}</strong>`+SERIES.map((n,k)=>r(n,nombre(m[k][i]),k)).join('')+(i?'<hr>':'')+(i>1?r('De la première étape',part(t[i],t[0])):'')+(i?r('De l’étape d’avant',part(t[i],t[i-1]))+r('Partis en route',nombre(t[i-1]-t[i])):'')}
function place(i){const l=D.offsetWidth,x=cx(i),libre=innerWidth>700?90:0;let g=x+12;if(g+l>L+libre)g=x-12-l;return borne(g,Math.min(6,L-l-6),Math.max(6,L+libre-l-6))}
function montre(i){if(i===actif)return;const neuf=actif<0;actif=i;remplit(i);[...document.querySelectorAll('.etape')].forEach((e,k)=>e.classList.toggle('ici',k===i))
  const g=place(i);if(neuf){lx=cx(i);bx=g;vx=vb=0;if(!B.classList.contains('vu')){B.style.transition='none';B.style.width='34px';B.style.height='18px';B.offsetWidth;B.style.transition=''}}
  B.style.width=D.offsetWidth+'px';B.style.height=D.offsetHeight+'px';B.classList.add('vu');SVG.classList.add('vise');if(calme.matches){lx=cx(i);bx=g;dessine()}else lance()}
function cache(){if(actif<0)return;actif=-1;B.classList.remove('vu');SVG.classList.remove('vise');document.querySelectorAll('.ici').forEach(e=>e.classList.remove('ici'))}
const phrase=i=>{const m=MOIS8[mois];return`${NOMS[i]} : ${nombre(m[0][i])} personnes, dont ${nombre(m[1][i])} par une note partagée et ${nombre(m[2][i])} par un collègue`+(i?`. ${part(m[0][i],m[0][i-1])} de l’étape d’avant`:'')}
/* ---- un tour d'horloge pour tout le monde ---- */
function tour(m){demande=0;const d=Math.min(.032,(m-avant)/1000);avant=m;let bouge=false
  if(vers!==val){const t=borne((m-depuis)/520,0,1),e=1-Math.pow(1-t,4);val=t<1?de.map((s,k)=>s.map((v,i)=>melange(v,vers[k][i],e))):vers;bouge=t<1}
  if(actif>=0){const gx=cx(actif),gb=place(actif);for(let k=0;k<2;k++){vx+=((gx-lx)*420-vx*34)*d/2;lx+=vx*d/2;vb+=((gb-bx)*420-vb*31)*d/2;bx+=vb*d/2}if(Math.abs(gx-lx)+Math.abs(gb-bx)+Math.abs(vx)/20+Math.abs(vb)/20<.1){lx=gx;bx=gb;vx=vb=0}else bouge=true}
  dessine();if(bouge)lance()}
function lance(){if(!demande){if(performance.now()-avant>100)avant=performance.now();demande=requestAnimationFrame(tour)}}
/* ---- les chiffres roulent, rang par rang ---- */
function defile(e,texte){e.querySelector('.lu8').textContent=texte;const v=e.querySelector('.vu8'),c=[...texte],n=c.length;while(v.children.length>n)v.firstChild.remove();while(v.children.length<n)v.prepend(document.createElement('span'))
  c.forEach((k,i)=>{const s=v.children[i],num=k>='0'&&k<='9';if(!num){s.className='';s.textContent=k;return}if(s.className!=='rouleau'){s.className='rouleau';s.innerHTML='<u>'+'0123456789'.split('').map(q=>`<em>${q}</em>`).join('')+'</u>'}s.firstChild.style.transitionDelay=(n-i)*18+'ms';s.firstChild.style.transform=`translateY(${-k*10}%)`})}
function chiffres(){const m=MOIS8[mois],t=m[0];defile($('taux8'),part(t[4],t[0]));$('quand8').textContent='Abonnés en '+mois;for(let i=0;i<N;i++){defile($('t'+i),nombre(t[i]));defile($('r'+i),part(t[i],t[0]));defile($('m'+i),nombre(m[2][i]))}
  $('table8').innerHTML=`<caption>${mois}</caption><tr><th>Étape</th>${SERIES.map(s=>`<th>${s}</th>`).join('')}</tr>`+NOMS.map((n,i)=>`<tr><th>${n}</th>${m.map(s=>`<td>${nombre(s[i])}</td>`).join('')}</tr>`).join('')}
segment($('mois8'),v=>{mois=v;glisse();chiffres();de=val;vers=rapport(v);depuis=performance.now();if(actif>=0){remplit(actif);B.style.width=D.offsetWidth+'px'}if(calme.matches){val=vers;dessine()}else lance();$('dire').textContent=`${v} : ${part(MOIS8[v][0][4],MOIS8[v][0][0])} d’abonnés`})
function glisse(){const b=$('mois8').querySelector('[aria-pressed=true]'),c=$('curseur8');c.style.width=b.offsetWidth+'px';c.style.transform=`translateX(${b.offsetLeft}px)`}
/* ---- isoler une série ---- */
$('legende8').onclick=e=>{const b=e.target.closest('button');if(!b)return;const s=b.getAttribute('aria-pressed')!=='true';for(const o of $('legende8').children)o.setAttribute('aria-pressed',s&&o===b);SVG.dataset.seul=s?b.value:'';$('dire').textContent=s?b.textContent.trim()+', seul':'Toutes les séries'}
/* ---- viser ---- */
const ou=e=>borne(Math.floor((e.clientX-Z.getBoundingClientRect().left)/Z.clientWidth*N),0,N-1)
Z.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||e.pressure>0)montre(ou(e))});Z.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'){const i=ou(e);montre(i);$('dire').textContent=phrase(i)}})
Z.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')cache()});document.addEventListener('pointerdown',e=>{if(!Z.contains(e.target))cache()})
document.querySelectorAll('.etape').forEach((b,i)=>{b.onfocus=()=>{if(b.matches(':focus-visible')){montre(i);$('dire').textContent=phrase(i)}};b.onclick=()=>montre(i);b.onblur=()=>{if(!Z.matches(':hover'))cache()}
  b.onkeydown=e=>{const k={ArrowRight:i+1,ArrowLeft:i-1}[e.key];if(k!==undefined){e.preventDefault();document.querySelectorAll('.etape')[borne(k,0,N-1)].focus()}else if(e.key==='Escape')cache()}})
surTaille(SVG,(l,h)=>{L=l;H=h;SVG.setAttribute('viewBox',`0 0 ${l} ${h}`);if(actif>=0){lx=cx(actif);bx=place(actif)}glisse();dessine()})
chiffres();document.fonts?.ready.then(glisse)
}
