'use strict'
{ /* Couloirs : trois agents, quatre étapes, un seul temps qui défile sous un trait fixe. */
const K=$('fiche'),S=$('scene'),FIN=30,COUL=['#1f8bff','#8b5cf6','#1aa37f']
const AGENTS=['Chef d’orchestre','Bâtisseuse','Relecteur']
/* Chaque étape : couloir, début, fin, titre, pictogramme. */
const ETAPES=[[0,.2,5.6,'Cadrer la demande','M4 6h16M4 12h10M4 18h13'],[1,8,18.2,'Construire la page','M8 7l-5 5 5 5M16 7l5 5-5 5'],[2,12.6,21.6,'Comparer au dessin','M4 5h10v10H4zM10 9h10v10H10z'],[0,24,29,'Mettre en ligne','M12 4l8 15H4z']]
/* Les passages de relais : départ (étape, instant), arrivée (étape). */
const RELAIS=[[0,5.6,1],[1,12,2],[1,18.2,3],[2,21.6,3]]
const PIX=[[4,9,13,14,12,17,22,14,10],[0,2,4,6,8,11,13,15,18],[0,1,2,3,4,5,6,7,8,11,12,13]]
let t=11,ouvert=false,u=26,L=0,trait=0,avant=0,vu=true,tourne=false,qui=-1
const SVG='http://www.w3.org/2000/svg',cree=(n,a,p)=>{const e=document.createElementNS(SVG,n);for(const k in a)e.setAttribute(k,a[k]);p.append(e);return e}
/* Les signes des agents : des pixels qui s'allument quand l'agent travaille. */
const agents=AGENTS.map((nom,i)=>{
  const b=document.createElement('button');b.className='agent';b.style.setProperty('--i',i);b.style.setProperty('--k',COUL[i]);b.setAttribute('aria-label',nom)
  const s=cree('svg',{viewBox:'0 0 20 20','aria-hidden':'true'},b);const N=i?4:5
  const cases=i===0?[[2,0],[2,1],[0,2],[1,2],[2,2],[3,2],[4,2],[2,3],[2,4]]:i===1?[[0,0],[1,0],[3,0],[0,1],[3,1],[1,2],[2,2],[0,3],[3,3],[2,0]]:[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[2,1],[3,1],[1,2],[2,2],[1,3],[2,3]]
  const p=20/N;cases.forEach(([x,y],j)=>cree('rect',{x:x*p+.7,y:y*p+.7,width:p-1.4,height:p-1.4,rx:1,style:`--d:${(j*7)%10/10}s`},s))
  const n=document.createElement('span');n.textContent=nom;b.append(n);$('agents').append(b);return b})
const barres=ETAPES.map(([c,,,titre,d])=>{const b=document.createElement('div');b.className='barre';b.style.setProperty('--k',COUL[c]);b.style.top=c*44+'px'
  for(const x of['attente','fait']){const e=document.createElement('div');e.className=x;const s=cree('svg',{viewBox:'0 0 24 24','aria-hidden':'true'},e);cree('path',{d},s);const m=document.createElement('span');m.textContent=titre;if(x==='attente')e.setAttribute('aria-hidden','true');e.append(m);b.append(e)}
  $('voies').append(b);return b})
const fils=RELAIS.map(()=>['gris','vif'].map(x=>cree('path',{class:x},$('fils')))),noeuds=RELAIS.map(()=>cree('circle',{r:3.6},$('fils')))
const reperes=Array.from({length:7},(_,i)=>{const e=document.createElement('span');e.className='sec';e.textContent='0:'+String(i*5).padStart(2,'0');$('voies').append(e);return e})
function dessine(){
  const px=s=>trait+(s-t)*u,voie=i=>i*44+18
  reperes.forEach((e,i)=>e.style.transform=`translateX(${px(i*5)}px)`)
  ETAPES.forEach(([c,a,b],i)=>{const e=barres[i],x=px(a),w=(b-a)*u,q=borne((t-a)/(b-a),0,1);e.style.transform=`translateX(${x}px)`;e.style.width=w+'px';e.lastChild.style.clipPath=`inset(0 ${(100-q*100).toFixed(2)}% 0 0 round 8px)`;e.style.setProperty('--q',q*100+'%');e.classList.toggle('enCours',q>0&&q<1);e.classList.toggle('fini',q===1)
    /* Le titre reste lisible tant que sa barre traverse le bord gauche. */
    const g=borne(-x-6,0,Math.max(0,w-(L<400?160:178)));for(const n of e.children)n.style.paddingLeft=10+g+'px'})
  RELAIS.forEach(([de,quand,vers],i)=>{
    const x1=px(quand),y1=voie(ETAPES[de][0])+(quand<ETAPES[de][2]?17:0),x2=px(ETAPES[vers][1]),y2=voie(ETAPES[vers][0]),s=Math.sign(y2-y1),r=9
    const d=quand<ETAPES[de][2]?`M${x1} ${y1}V${y2-s*r}Q${x1} ${y2} ${x1+r} ${y2}H${x2}`:(()=>{const xm=x2-13;return`M${x1} ${y1}H${xm-r}Q${xm} ${y1} ${xm} ${y1+s*r}V${y2-s*r}Q${xm} ${y2} ${xm+Math.min(r,12)} ${y2}H${x2}`})()
    for(const f of fils[i])f.setAttribute('d',d);const q=borne((t-quand)/Math.max(.6,ETAPES[vers][1]-quand),0,1),n=fils[i][1];n.setAttribute('pathLength',100);n.style.strokeDasharray=`${q*100} 200`;n.style.opacity=q?1:0
    noeuds[i].setAttribute('cx',x1);noeuds[i].setAttribute('cy',y1);noeuds[i].classList.toggle('vif',t>=quand)})
  const faits=ETAPES.filter(e=>t>=e[2]).length,relais=RELAIS.filter(r=>t>=ETAPES[r[2]][1]||t>=r[1]&&ETAPES[r[2]][1]-r[1]<2.5).length,p=borne(t/29,0,1)
  $('pc').textContent=Math.round(p*100)+' %';$('jauge').style.setProperty('--p',p*100+'%');$('jauge').setAttribute('aria-valuenow',Math.round(p*100))
  $('sec').textContent=(t|0)+' s';$('relais').textContent=relais+'/4';$('etapes').textContent=faits+'/4'
  const actifs=ETAPES.filter(e=>t>=e[1]&&t<e[2]).map(e=>e[0]);agents.forEach((a,i)=>a.classList.toggle('actif',actifs.includes(i)))
  const n=t>=29?0:actifs.length?actifs[(t/2.4|0)%actifs.length]:0
  if(n!==qui){qui=n;const m=$('nom');m.textContent=t>=29?'Terminé':AGENTS[n];m.classList.remove('change');void m.offsetWidth;m.classList.add('change');$('signe').replaceChildren(agents[n].firstChild.cloneNode(true));$('signe').style.setProperty('--k',COUL[n])}
}
function image(x){if(!vu||calme.matches){tourne=false;return}t+=Math.min(.05,(x-avant)/1000);avant=x;if(t>FIN+2){t=0;qui=-1}dessine();requestAnimationFrame(image)}
const lance=()=>{if(!tourne&&vu&&!calme.matches){tourne=true;avant=performance.now();requestAnimationFrame(image)}}
const bascule=v=>{ouvert=v;K.classList.toggle('ouvert',v);$('tete').setAttribute('aria-expanded',v);$('detail').inert=!v;agents.forEach(a=>a.tabIndex=v?0:-1)}
$('tete').onclick=()=>bascule(!ouvert)
segment($('theme'),m=>S.dataset.theme=m)
/* On peut aussi tirer le temps à la main. */
let tire=null;$('voies').addEventListener('pointerdown',e=>{tire=[e.clientX,t];$('voies').setPointerCapture(e.pointerId);vu=false});$('voies').addEventListener('pointermove',e=>{if(tire){t=borne(tire[1]-(e.clientX-tire[0])/u,0,FIN);dessine()}})
for(const n of['pointerup','pointercancel'])$('voies').addEventListener(n,()=>{if(tire){tire=null;vu=true;setTimeout(lance,30)}})
new IntersectionObserver(e=>{if(!tire){vu=e[0].isIntersecting;lance()}}).observe(S)
surTaille($('voies'),(l)=>{L=l;u=borne(l/18,17,28);trait=l*.6;$('maintenant').style.left=trait+'px';dessine()})
bascule(true);if(calme.matches){t=16;}setTimeout(lance,60)
}
