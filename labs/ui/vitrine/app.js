'use strict'
{ /* Vitrine : quatre petites scènes autonomes. Chacune ne tourne que lorsqu'elle est visible. */
const V=$('vitrine'),SVG='http://www.w3.org/2000/svg'
const visibles=new Set(),veille=new IntersectionObserver(l=>l.forEach(e=>e.isIntersecting?visibles.add(e.target):visibles.delete(e.target)))
const cadence=(el,ms,fait)=>{veille.observe(el);let n=0;setInterval(()=>{if(!calme.matches&&!document.hidden&&visibles.has(el)&&!el.dataset.pause)fait(++n)},ms)}
const rejoue=(el,classe)=>{el.classList.remove(classe);void el.getBoundingClientRect();el.classList.add(classe)}
segment($('modes'),m=>V.dataset.theme=m)

/* 1. Le noyau : une entrée s'allume, le signal court jusqu'au centre et repart. */
{
  const T=$('noyau'),g=$('fils'),noeuds=[...T.querySelectorAll('.noeud')],coeur=$('coeur'),marque=$('marque')
  for(let j=0;j<5;j++)for(let i=0;i<5;i++){const d=Math.abs(i-2)+Math.abs(j-2);if((i+j)%2&&d>2||d===4)continue
    const s=[15,11.5,8,5][Math.min(3,d)],r=document.createElementNS(SVG,'rect');for(const[k,v]of Object.entries({x:16+i*17-s/2,y:16+j*17-s/2,width:s,height:s,rx:1}))r.setAttribute(k,v);r.style.setProperty('--d',d);marque.append(r)}
  const fils=new Map()
  for(const b of noeuds)for(const c of['fil','signal']){const p=document.createElementNS(SVG,'path');p.setAttribute('d',b.dataset.d);p.setAttribute('class',c+(b.dataset.sort?' sort':''));p.setAttribute('pathLength',100);g.append(p);if(c==='signal')fils.set(b,p);else b.fil=p}
  let suite=0
  const allume=b=>{
    noeuds.forEach(n=>{n.classList.toggle('vif',n===b);n.fil.classList.toggle('vif',n===b)});rejoue(fils.get(b),'court');clearTimeout(suite)
    if(b.dataset.sort)return
    suite=setTimeout(()=>{rejoue(coeur,'bat');noeuds.filter(n=>n.dataset.sort).forEach(n=>{rejoue(fils.get(n),'court');setTimeout(()=>rejoue(n,'arrive'),620)})},calme.matches?0:680)
  }
  noeuds.forEach(b=>{
    b.addEventListener('pointermove',e=>{const r=b.getBoundingClientRect();b.style.setProperty('--gx',e.clientX-r.left+'px')})
    b.addEventListener('pointerenter',()=>{T.dataset.pause=1;allume(b)});b.addEventListener('focus',()=>{if(b.matches(':focus-visible')){T.dataset.pause=1;allume(b)}});b.onclick=()=>allume(b)
    b.addEventListener('blur',()=>delete T.dataset.pause)
  })
  T.addEventListener('pointerleave',()=>delete T.dataset.pause)
  const entrees=noeuds.filter(b=>!b.dataset.sort),ordre=[5,2,0,6,1,4,3];cadence(T,2600,n=>allume(entrees[ordre[n%7]]));allume(entrees[5])
}
/* 2. Les relectures : la carte du dessus part dans le flou, la suivante prend sa place. */
{
  const T=$('relecture'),cartes=[...T.querySelectorAll('.session')],bouton=$('lire'),temps=$('temps'),barre=$('barre'),FILMS=[[51,292],[106,138],[23,95]]
  let n=0,t=FILMS[0][0],lit=!calme.matches,depuis=0
  const mm=s=>String(s/60|0).padStart(2,'0')+':'+String(s%60|0).padStart(2,'0')
  const affiche=()=>{temps.textContent=mm(t);$('total').textContent=mm(FILMS[n][1]);barre.style.transform=`scaleX(${t/FILMS[n][1]})`}
  const passe=d=>{const a=cartes[n];n=(n+d+3)%3;t=FILMS[n][0];depuis=0;cartes.forEach(c=>{c.classList.toggle('active',c===cartes[n]);c.classList.toggle('partie',c===a)});rejoue($('paquet'),'glisse');affiche()}
  const etat=()=>{bouton.setAttribute('aria-pressed',lit);bouton.setAttribute('aria-label',lit?'Mettre en pause':'Lire');T.classList.toggle('arret',!lit)}
  bouton.onclick=()=>{lit=!lit;etat()};$('avant').onclick=()=>passe(-1);$('apres').onclick=()=>passe(1)
  cadence(T,250,()=>{if(!lit)return;t+=.25;affiche();if((depuis+=.25)>=4.5)passe(1)});affiche();etat()
}
/* 3. La fusion : chaque signalement traverse la trame et rejoint la fiche du dessous. */
{
  const T=$('fusion'),pile=$('pile'),C=$('trame'),c=C.getContext('2d'),compte=$('compte');let total=1270,onde=-9,L=0,H=0,D=1,px=-1,py=0
  const h=hasard(9),bruit=Array.from({length:4000},()=>h())
  const range=()=>[...pile.children].forEach((e,i)=>{e.style.setProperty('--i',i);e.inert=i>0})
  const fond=()=>{
    const e=pile.firstElementChild;if(e.classList.contains('fond'))return;e.classList.add('fond');onde=performance.now()
    ;[...pile.children].slice(1).forEach((x,i)=>x.style.setProperty('--i',i))
    setTimeout(()=>{total+=1+(h()*4|0);roule(compte,nombre(total));rejoue($('fiche'),'recoit')},calme.matches?0:900)
    setTimeout(()=>{e.style.transition='none';e.classList.remove('fond');pile.append(e);range();e.style.opacity=0;void e.offsetWidth;e.style.transition='';e.style.opacity=''},calme.matches?0:820)
  }
  function dessine(t){
    c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,L,H);const pasx=Math.max(6,L/64),nx=Math.floor(L/pasx),ny=Math.floor(H/pasx),clair=V.dataset.theme==='clair';c.fillStyle=clair?'#3c3c3c':'#e6e6e6'
    const f=(t-onde)/1000*1.35
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const b=bruit[(i*37+j*101)%4000],x=(i+.5)*pasx,y=(j+.5)*pasx,v=j/ny
      let a=.12+.5*Math.pow(.5+.5*Math.sin(t/620*(.5+b)+b*40),3)
      const front=Math.exp(-Math.pow((v-f+.25+(b-.5)*.22)*4.2,2))*(f<1.7?1:0);a+=front*.9
      if(px>=0)a+=.75*Math.exp(-((x-px)**2+(y-py)**2)/900)
      c.globalAlpha=Math.min(1,a);const s=pasx*(.17+.24*Math.min(1,front));c.beginPath();c.arc(x,y,s,0,7);c.fill()
    }
  }
  veille.observe(T);const tour=t=>{if(visibles.has(T)&&L)dessine(t);if(!calme.matches)requestAnimationFrame(tour)}
  surTaille(C,(l,h2)=>{L=l;H=h2;D=Math.min(2,devicePixelRatio||1);C.width=l*D;C.height=h2*D;dessine(1200)})
  C.addEventListener('pointermove',e=>{const r=C.getBoundingClientRect();px=e.clientX-r.left;py=e.clientY-r.top});C.addEventListener('pointerleave',()=>px=-1)
  pile.addEventListener('click',fond);range();cadence(T,3200,fond);requestAnimationFrame(tour)
}
/* 4. L'éclaté : une fiche soulevée au-dessus du plan, reliée à ce qui la décide. */
{
  const T=$('eclate'),CAS=[['Le paiement échoue parfois','Haute',2184,.86,3],['Moins d’achats terminés','Moyenne',1270,.62,4],['Logo flou à l’impression','Basse',86,.2,1]]
  let n=1
  const trace=f=>{const p=[];for(let i=0;i<=24;i++){const u=i/24;p.push([u*300,150-(16+f*118*(Math.pow(u,1.7)*.8+u*.2))])}return p}
  let forme=0,demande=0
  const dessine=f=>{const p=trace(f),d='M'+p.map(a=>a.map(v=>v.toFixed(1)).join(' ')).join('L');$('ligne').setAttribute('d',d);$('aire').setAttribute('d',d+'L300 150L0 150Z');for(const c of[$('bout'),$('halo')])c.setAttribute('cy',p[24][1])}
  function va(k){
    n=k;const[titre,,nb,f,qui]=CAS[n];$('titre').textContent=titre;$('prio').textContent=CAS[n][1];document.querySelectorAll('.touches').forEach(e=>roule(e,nombre(nb)))
    T.querySelectorAll('.niveau').forEach((b,i)=>b.setAttribute('aria-pressed',i===n));T.querySelectorAll('.equipe i').forEach((e,i)=>e.classList.toggle('choisi',i===qui));$('qui').textContent=T.querySelectorAll('.equipe i')[qui].textContent
    rejoue(T,'change');cancelAnimationFrame(demande);const a=forme,t0=performance.now()
    const pas=t=>{const q=calme.matches?1:borne((t-t0)/800,0,1);forme=melange(a,f,1-Math.pow(1-q,4));dessine(forme);if(q<1)demande=requestAnimationFrame(pas)};pas(t0)
  }
  T.querySelectorAll('.niveau').forEach((b,i)=>b.onclick=()=>{T.dataset.pause=1;va(i)})
  T.addEventListener('pointermove',e=>{if(calme.matches||e.pointerType!=='mouse')return;const r=T.getBoundingClientRect();T.style.setProperty('--tx',((e.clientX-r.left)/r.width-.5).toFixed(3));T.style.setProperty('--ty',((e.clientY-r.top)/r.height-.5).toFixed(3))})
  T.addEventListener('pointerleave',()=>{T.style.setProperty('--tx',0);T.style.setProperty('--ty',0);delete T.dataset.pause})
  va(1);cadence(T,3400,()=>va((n+1)%3))
}
}
